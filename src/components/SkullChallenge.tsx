import { specimenPalette } from './specimenPalette'
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { ArrowLeft, Check, ChevronRight, RotateCcw } from 'lucide-react'
import { anatomyCatalog, type AnatomyId } from '../data/anatomy'
import { normalizeAnatomyAnswer, validateAnatomyAnswer } from '../challengeEngine'
import { getSkeletalChallenge, type SkeletalLessonId } from '../data/skeletalLessons'
import { correctSkullAnswer } from '../data/skullChallenge'
import { recordAttempt } from '../progress'
import { disposeModelResources } from '../utils/disposeModelResources'
import {
  AssetLoader,
  RendererErrorBoundary,
  SkeletonModel,
  type SkeletonAssetState,
  type SkeletonMesh,
} from './Viewport'
import OnScreenKeyboard from './OnScreenKeyboard'
import StructureFeedback from './StructureFeedback'
import { GestureSceneBridge } from '../gestures/GestureSceneBridge'
import { GestureViewportAdapter } from '../gestures/GestureViewportAdapter'
import { useGestureViewerIntegration } from '../gestures/useGestureViewerIntegration'

type Props = {
  onReturn: () => void
  lessonId: SkeletalLessonId
}

type SessionPhase = 'playing' | 'completion-animation' | 'complete'
type Feedback = 'correct' | 'incorrect' | 'empty' | null

const emptyStructureIds: ReadonlySet<AnatomyId> = new Set()
const noOpacityOverrides: Partial<Record<AnatomyId, number>> = {}
const noSelection = (_id: AnatomyId) => {}
const targetColor = specimenPalette.target

function getChallengeMeshes(state: SkeletonAssetState, structureIds: ReadonlySet<AnatomyId>): SkeletonMesh[] {
  if (state.status !== 'ready') return []
  return Array.from(anatomyCatalog.meshAssociationsById.values())
    .filter(({ structure }) => structureIds.has(structure.id))
    .map(({ structure, association }) => {
      const source = state.meshesBySourceId.get(association.sourceMeshId)
      if (!source) throw new Error(`The loaded skeleton is missing challenge mesh "${association.sourceMeshId}".`)
      return { structure, association, source }
    })
}

type BonePreviewProps = {
  model: Extract<SkeletonAssetState, { status: 'ready' }>['model'] | undefined
  meshes: SkeletonMesh[]
  highlight: boolean
  label: string
  caption: string
  previous?: boolean
}

function BonePreview({ model, meshes, highlight, label, caption, previous = false }: BonePreviewProps) {
  const fitMeshes = useMemo(() => meshes.map(mesh => mesh.source), [meshes])
  const highlightIds = useMemo(
    () => highlight ? new Set(meshes.map(mesh => mesh.structure.id)) : emptyStructureIds,
    [highlight, meshes],
  )

  return (
    <section className={`challenge-view-card challenge-preview-view${previous ? ' challenge-previous-view' : ''}`} aria-label={label}>
      <div className="challenge-canvas challenge-preview-canvas three-stage" data-testid={previous ? 'challenge-previous-canvas' : 'challenge-preview-canvas'} data-structure-count={model ? meshes.length : undefined}>
        <div className="challenge-scene-glow" aria-hidden="true"/>
        {model && meshes.length > 0 && <Canvas
          frameloop="demand"
          className="challenge-preview-renderer"
          camera={{ position: [0, 0, 8], fov: 37 }}
          dpr={[1, 1.25]}
          gl={{ antialias: true, alpha: true }}
        >
          <hemisphereLight color={specimenPalette.light} groundColor={specimenPalette.ground} intensity={1.05}/>
          <ambientLight intensity={0.5}/>
          <directionalLight position={[4, 5, 6]} intensity={2.15} color={specimenPalette.light}/>
          <directionalLight position={[-4, 1, 3]} intensity={0.7} color={specimenPalette.rim}/>
          <SkeletonModel
            model={model}
            meshes={meshes}
            fitMeshes={fitMeshes}
            selectedId={null}
            onSelect={noSelection}
            wire={false}
            opacityById={noOpacityOverrides}
            resetKey={0}
            highlightIds={highlightIds}
            highlightColor={targetColor}
            highlightOpacity={0.74}
            interactive={false}
            controlsEnabled={false}
            fitScale={1.12}
          />
        </Canvas>}
      </div>
      <p className="challenge-view-caption">
        <span>{caption}</span>
      </p>
    </section>
  )
}

function ChallengeSession({ lessonId, onReturn, onRepeat }: Props & { onRepeat: () => void }) {
  const { title, targets } = useMemo(() => getSkeletalChallenge(lessonId), [lessonId])
  const isSkull = lessonId === 'skull'
  const consoleRef = useRef<HTMLElement>(null)
  const [consoleHeight, setConsoleHeight] = useState(0)
  const structureIds = useMemo(() => new Set(targets.flatMap(target => target.structureIds)), [targets])
  const [phase, setPhase] = useState<SessionPhase>('playing')
  const [targetIndex, setTargetIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState<Feedback>(null)
  const [completedCount, setCompletedCount] = useState(0)
  const [assetState, setAssetState] = useState<SkeletonAssetState>({ status: 'idle' })
  const assetStateRef = useRef(assetState)
  assetStateRef.current = assetState
  const [retryVersion, setRetryVersion] = useState(0)
  const [rendererKey, setRendererKey] = useState(0)
  const [webglReady, setWebglReady] = useState(false)
  const [rendererError, setRendererError] = useState<Error | null>(null)
  const [reducedMotion, setReducedMotion] = useState(false)
  const gesture = useGestureViewerIntegration()
  const [attempts, setAttempts] = useState({ correct: 0, incorrect: 0 })
  const [structureResults, setStructureResults] = useState<Map<AnatomyId, 'correct' | 'incorrect'>>(() => new Map())
  const sessionStartedAtRef = useRef<number>(Date.now())
  const completionRecordedRef = useRef(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const updateAssetState = useCallback((state: SkeletonAssetState) => setAssetState(state), [])
  const handleRendererError = useCallback((error: Error) => setRendererError(error), [])
  const currentTarget = targets[targetIndex]
  const nextTarget = targets[targetIndex + 1]
  const previousTarget = targets[targetIndex - 1]
  const visiblePreviousTarget = previousTarget?.hand === currentTarget.hand ? previousTarget : undefined
  const visibleNextTarget = nextTarget?.hand === currentTarget.hand ? nextTarget : undefined
  const handLabel = currentTarget.hand === 'right' ? 'Right hand' : 'Left hand'
  const readyModel = assetState.status === 'ready' ? assetState.model : undefined

  const currentTargetIds = useMemo(() => new Set(currentTarget.structureIds), [currentTarget])
  const nextTargetIds = useMemo(() => new Set(visibleNextTarget?.structureIds ?? []), [visibleNextTarget])
  const currentStructures = useMemo(
    () => currentTarget.structureIds
      .map(id => anatomyCatalog.structuresById.get(id))
      .filter((structure): structure is NonNullable<typeof structure> => Boolean(structure)),
    [currentTarget],
  )
  const primaryStructure = currentStructures[0]
  const relatedStructures = currentStructures.slice(1)
  const visibleStructureIds = useMemo(() => currentTarget.hand
    ? new Set(targets.filter(target => target.hand === currentTarget.hand).flatMap(target => target.structureIds))
    : structureIds, [currentTarget.hand, structureIds, targets])
  const currentMeshes = useMemo(() => getChallengeMeshes(assetState, visibleStructureIds), [assetState, visibleStructureIds])
  const currentFitMeshes = useMemo(() => currentMeshes.map(mesh => mesh.source), [currentMeshes])
  const targetMeshes = useMemo(() => getChallengeMeshes(assetState, currentTargetIds), [assetState, currentTargetIds])
  const previewMeshes = useMemo(
    () => visibleNextTarget ? getChallengeMeshes(assetState, nextTargetIds) : currentMeshes,
    [assetState, currentMeshes, visibleNextTarget, nextTargetIds],
  )

  const previousMeshes = useMemo(
    () => visiblePreviousTarget ? getChallengeMeshes(assetState, new Set(visiblePreviousTarget.structureIds)) : [],
    [assetState, visiblePreviousTarget],
  )

  useEffect(() => () => {
    if (advanceTimer.current !== null) clearTimeout(advanceTimer.current)
    const state = assetStateRef.current
    if (state.status === 'ready') disposeModelResources(state.model)
  }, [])

  useEffect(() => {
    const consoleElement = consoleRef.current
    if (!consoleElement) return
    const measure = () => setConsoleHeight(Math.ceil(consoleElement.getBoundingClientRect().height))
    const observer = new ResizeObserver(measure)
    observer.observe(consoleElement)
    measure()
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (phase === 'playing' && assetState.status === 'ready') inputRef.current?.focus()
  }, [assetState.status, phase, targetIndex])

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setReducedMotion(preference.matches)
    updatePreference()
    preference.addEventListener('change', updatePreference)
    return () => preference.removeEventListener('change', updatePreference)
  }, [])

  useEffect(() => {
    if (phase !== 'completion-animation') return
    const timer = setTimeout(() => setPhase('complete'), 1400)
    return () => clearTimeout(timer)
  }, [phase])

  const submitAnswer = () => {
    if (phase !== 'playing' || assetState.status !== 'ready' || feedback === 'correct') return
    if (!answer.trim()) {
      setFeedback('empty')
      return
    }

    const normalizedAnswer = normalizeAnatomyAnswer(answer)
    const isCorrect = primaryStructure
      ? validateAnatomyAnswer(answer, primaryStructure).isCorrect
      : currentTarget.acceptedAnswers?.has(normalizedAnswer) === true
    const correction = !isCorrect && isSkull ? correctSkullAnswer(answer, currentTarget.answer) : undefined
    if (!isCorrect && !correction) {
      setFeedback('incorrect')
      setAttempts(current => ({ ...current, incorrect: current.incorrect + 1 }))
      setStructureResults(current => {
        const next = new Map(current)
        currentTarget.structureIds.forEach(id => {
          if (next.get(id) !== 'correct') next.set(id, 'incorrect')
        })
        return next
      })
      return
    }

    if (correction) setAnswer(correction)
    setFeedback('correct')
    setCompletedCount(count => count + 1)
    setAttempts(current => ({ ...current, correct: current.correct + 1 }))
    setStructureResults(current => {
      const next = new Map(current)
      currentTarget.structureIds.forEach(id => next.set(id, 'correct'))
      return next
    })
    advanceTimer.current = setTimeout(() => {
      setAnswer('')
      setFeedback(null)
      if (targetIndex === targets.length - 1) {
        if (!completionRecordedRef.current) {
          completionRecordedRef.current = true
          const completedAt = Date.now()
          const durationMs = Math.max(0, completedAt - sessionStartedAtRef.current)
          const finalCorrect = attempts.correct + 1
          const finalIncorrect = attempts.incorrect
          const finalTotal = finalCorrect + finalIncorrect
          const mastery = new Map<AnatomyId, 'correct' | 'incorrect' | 'untested'>()
          targets.forEach(target => {
            target.structureIds.forEach(id => mastery.set(id, 'untested'))
          })
          for (const [id, outcome] of structureResults) mastery.set(id, outcome)
          currentTarget.structureIds.forEach(id => mastery.set(id, 'correct'))
          recordAttempt(1, lessonId, {
            startedAt: sessionStartedAtRef.current,
            completedAt,
            durationMs,
            total: finalTotal,
            correct: finalCorrect,
            incorrect: finalIncorrect,
            accuracy: finalTotal > 0 ? finalCorrect / finalTotal : 1,
            averageTimePerAnswer: finalTotal > 0 ? durationMs / finalTotal : 0,
            structureMastery: mastery,
          })
        }
        setPhase('completion-animation')
      } else {
        setTargetIndex(index => index + 1)
      }
    }, 650)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submitAnswer()
  }

  const retryModel = () => {
    if (rendererError) {
      const state = assetStateRef.current
      if (state.status === 'ready') disposeModelResources(state.model)
      setRendererError(null)
      setWebglReady(false)
      setAssetState({ status: 'idle' })
      setRendererKey(key => key + 1)
    }
    setRetryVersion(version => version + 1)
  }

  const dismissFeedback = () => {
    setAnswer('')
    setFeedback(null)
    inputRef.current?.focus()
  }

  const targetLetterCount = currentTarget.answer.replace(/[^a-z]/gi, '').length
  const targetHighlightIds = phase === 'completion-animation' ? structureIds : phase === 'complete' ? emptyStructureIds : currentTargetIds
  const targetHighlightColor = feedback === 'correct' ? specimenPalette.accepted : targetColor
  const modelFitScale = phase === 'playing' ? 1 : 1.28
  const assetFailure = assetState.status === 'missing' || assetState.status === 'invalid' || assetState.status === 'network-error'
  const modelStatus = rendererError
    ? '3D rendering could not start.'
    : assetFailure
      ? 'The skeleton model could not be loaded.'
      : assetState.status === 'ready'
        ? ''
        : 'Loading and validating the skeleton model…'

  return <section className="skull-challenge skull-challenge--immersive" aria-label={`${title} identification challenge`}>
    <div className="challenge-main-column">
      <div className="challenge-scene-grid">
        <section className="challenge-view-card challenge-current-view" aria-label={`Current ${title.toLowerCase()} target`}>
          <div
            ref={gesture.stageRef}
            className="challenge-canvas challenge-main-canvas three-stage"
            data-testid="challenge-main-canvas"
            data-structure-count={assetState.status === 'ready' ? targetMeshes.length : undefined}
            data-visible-region-count={assetState.status === 'ready' ? currentMeshes.length : undefined}
            data-hand={currentTarget.hand}
          >
            <div className="challenge-scene-glow" aria-hidden="true"/>
            {webglReady && <AssetLoader retryVersion={retryVersion} onStateChange={updateAssetState}/>}
            <RendererErrorBoundary
              key={rendererKey}
              onError={handleRendererError}
              fallback={<div className="challenge-render-error" role="alert">
                <strong>3D rendering is unavailable</strong>
                <p>{rendererError?.message ?? 'The browser could not initialize its 3D renderer.'}</p>
              </div>}
            >
              <Canvas
                camera={{ position: [0, 0, 8], fov: 37 }}
                dpr={[1, 1.5]}
                gl={{ antialias: true, alpha: true }}
                onCreated={() => setWebglReady(true)}
              >
                <hemisphereLight color={specimenPalette.light} groundColor={specimenPalette.ground} intensity={1.05}/>
                <ambientLight intensity={0.5}/>
                <directionalLight position={[4, 5, 6]} intensity={2.15} color={specimenPalette.light}/>
                <directionalLight position={[-4, 1, 3]} intensity={0.7} color={specimenPalette.rim}/>
                <pointLight position={[0, -2, 4]} intensity={0.42} color={specimenPalette.fill}/>
                <GestureSceneBridge
                  bridgeRef={gesture.bridgeRef}
                  visibleStructureIds={visibleStructureIds}
                  reducedMotion={reducedMotion}
                  onFrameMetric={gesture.onFrameMetric}
                />
                {assetState.status === 'ready' && <SkeletonModel
                  model={assetState.model}
                  meshes={currentMeshes}
                  fitMeshes={currentFitMeshes}
                  selectedId={null}
                  gestureHoveredId={gesture.gestureHoveredId}
                  onSelect={noSelection}
                  wire={false}
                  opacityById={noOpacityOverrides}
                  resetKey={0}
                  highlightIds={targetHighlightIds}
                  highlightColor={targetHighlightColor}
                  highlightOpacity={feedback === 'correct' ? 0.88 : 0.68}
                  controlsEnabled
                  autoRotate={phase === 'playing'}
                  pauseAutoRotate={gesture.gesturesEnabled}
                  xrayHighlight
                  fitScale={modelFitScale}
                  viewportInsetBottom={consoleHeight + 36}
                  smoothFit={!reducedMotion}
                />}
              </Canvas>
            </RendererErrorBoundary>
            {webglReady && (
              <GestureViewportAdapter
                stageRef={gesture.stageRef}
                bridgeRef={gesture.bridgeRef}
                enabled={gesture.gesturesEnabled}
                onEnabledChange={gesture.setGesturesEnabled}
                allowSelection={false}
                onSelect={() => {}}
                onHoverChange={gesture.setGestureHoveredId}
                compactTogglePlacement="view-controls"
                metricsRef={gesture.metricsRef}
              />
            )}
            {phase === 'completion-animation' && <div className="challenge-reveal" role="status" aria-live="polite">
              <span>{title.toUpperCase()} COMPLETE</span>
              <strong>All {structureIds.size} {lessonId === 'skull' ? 'cranial and facial structures' : 'structures'} revealed</strong>
            </div>}
            {phase === 'complete' && <div className="challenge-finish-overlay" aria-hidden="true"/>}
            {modelStatus && !assetFailure && !rendererError && (
              <div className="challenge-model-status" role="status">{modelStatus}</div>
            )}
          </div>
        </section>

        <BonePreview
          previous
          model={readyModel}
          meshes={previousMeshes}
          highlight
          label="Previous target preview"
          caption={visiblePreviousTarget ? 'Previous preview' : 'No previous bone'}
        />
        <BonePreview
          model={readyModel}
          meshes={previewMeshes}
          highlight={Boolean(visibleNextTarget)}
          label={visibleNextTarget ? 'Next target preview' : 'Complete region preview'}
          caption={visibleNextTarget ? 'Next preview' : currentTarget.hand ? 'Full hand' : 'Full region'}
        />
      </div>
      <p className="challenge-attribution">
        <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noreferrer">BodyParts3D · © DBCLS · CC BY-SA 2.1 JP</a>
        <span>OrganUI adaptation · adult-male reference model</span>
      </p>
    </div>

    <aside className="challenge-side-column" ref={consoleRef}>
      {phase === 'complete' ? <section className="challenge-complete-card" aria-labelledby="challenge-complete-title">
        <div className="challenge-complete-icon"><Check size={23}/></div>
        <p className="challenge-kicker">SESSION COMPLETE</p>
        <h2 id="challenge-complete-title">{title} Challenge Complete</h2>
        <p>You identified all {completedCount} target names in this challenge.</p>
        <div className="challenge-complete-summary">
          <span>Names identified</span><strong>{completedCount} / {targets.length}</strong>
          <span>Source structures highlighted</span><strong>{structureIds.size}</strong>
        </div>
        <button className="primary-button challenge-action-button" type="button" onClick={onRepeat}><RotateCcw size={17}/> Play again</button>
        <button className="challenge-return-button" type="button" onClick={onReturn}><ArrowLeft size={16}/> Return to lessons</button>
      </section> : <>
        <section className="challenge-answer-card" aria-labelledby="challenge-answer-title">
          <p className="challenge-kicker">TARGET {String(targetIndex + 1).padStart(2, '0')} / {String(targets.length).padStart(2, '0')}</p>
          <h2 id="challenge-answer-title">Name this bone</h2>
          <p className="challenge-answer-instruction">
            {currentTarget.hand ? handLabel : currentTarget.structureIds.length > 1
              ? 'Both left and right bones are highlighted. Enter their shared bone name.'
              : 'Enter the name of the highlighted bone.'}
          </p>

          {(assetFailure || rendererError) && <div className="challenge-model-status challenge-model-status--inline is-error" role="alert">
            <span>{modelStatus}</span>
            {assetFailure && <span className="challenge-model-detail">{assetState.message}</span>}
            <button className="tool-button" type="button" onClick={retryModel}>Retry loading model</button>
          </div>}

          <form onSubmit={handleSubmit} className={`challenge-answer-form ${feedback === 'incorrect' ? 'has-incorrect-answer' : ''} ${feedback === 'correct' ? 'has-correct-answer' : ''}`}>
            <label className="challenge-answer-label" htmlFor="challenge-answer">Your answer</label>
            <div className="challenge-input-wrap">
              <input
                ref={inputRef}
                id="challenge-answer"
                data-testid="challenge-answer"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                value={answer}
                onChange={event => {
                  setAnswer(event.target.value)
                  if (feedback !== 'correct') setFeedback(null)
                }}
                placeholder="Type bone name…"
                disabled={phase !== 'playing' || assetState.status !== 'ready'}
                aria-describedby="challenge-hint challenge-feedback"
              />
              <button className="challenge-submit-button" type="submit" disabled={phase !== 'playing' || assetState.status !== 'ready' || feedback === 'correct'} aria-label="Submit answer">
                <ChevronRight size={19}/>
              </button>
            </div>
            <div className="challenge-hint-row" id="challenge-hint">
              <span>{targetLetterCount} letters</span>
              <span>First letter: <strong>{currentTarget.answer[0]}</strong></span>
            </div>
            <div id="challenge-feedback" role="status" aria-live="polite">
              {feedback === 'correct' && (
                <p className="challenge-feedback feedback-correct">Correct. Moving to the next structure…</p>
              )}
              {feedback === 'incorrect' && primaryStructure && (
                <StructureFeedback
                  structure={primaryStructure}
                  relatedStructures={relatedStructures}
                  isCorrect={false}
                  userAnswer={answer}
                  onDismiss={dismissFeedback}
                  dismissLabel="Try again"
                />
              )}
              {feedback === 'incorrect' && !primaryStructure && (
                <p className="challenge-feedback feedback-incorrect">Not quite. Try again.</p>
              )}
              {feedback === 'empty' && (
                <p className="challenge-feedback feedback-empty">Enter a bone name to continue.</p>
              )}
            </div>
          </form>

          <OnScreenKeyboard
            answer={answer}
            inputRef={inputRef}
            onChange={value => {
              setAnswer(value)
              if (feedback !== 'correct') setFeedback(null)
            }}
            onSubmit={submitAnswer}
          />
        </section>

        <button className="challenge-back-button" type="button" onClick={onReturn}><ArrowLeft size={15}/> Exit challenge</button>
      </>}
    </aside>
  </section>
}

export default function SkeletalChallenge({ lessonId, onReturn }: Props) {
  const [sessionKey, setSessionKey] = useState(0)
  const restart = () => setSessionKey(key => key + 1)

  return <ChallengeSession key={sessionKey} lessonId={lessonId} onReturn={onReturn} onRepeat={restart}/>
}
