import React, { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ChevronRight, RotateCcw, Target } from 'lucide-react'
import { anatomyCatalog, type AnatomyId, structures } from '../data/anatomy'
import { getLessonProgress, recordAttempt, type ChallengePhase, type LessonProgress, type LessonStatus } from '../progress'
import {
  validateAnatomyAnswer,
  completeChallengeSession
} from '../challengeEngine'
import Viewport from './Viewport'
import LayeredViewport from './LayeredViewport'
import OnScreenKeyboard from './OnScreenKeyboard'
import type { AnatomyLayer, MuscularLessonViewContent } from '../data/muscularCurriculumBridge'

type LessonViewProps = {
  chapterId: number
  lesson: { id: string; title: string; description: string; structureIds: readonly AnatomyId[]; challengeType: string }
  phase: ChallengePhase
  setPhase: (phase: ChallengePhase) => void
  lessonProgress: LessonProgress | undefined
  onComplete: () => void
  quickNav?: React.ReactNode
  lessonContent?: MuscularLessonViewContent
}

type LessonViewportProps = React.ComponentProps<typeof Viewport> & {
  layer?: AnatomyLayer
  onLayerChange?: (layer: AnatomyLayer) => void
}

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) {
      return (
        <section className="generic-challenge-session" aria-label="Challenge error">
          <div className="challenge-empty">
            <p>Challenge could not be loaded.</p>
            <button className="primary-button" onClick={() => window.location.reload()}>Reload</button>
          </div>
        </section>
      )
    }
    return this.props.children
  }
}

const phaseLabels: Record<ChallengePhase, string> = {
  learn: 'Learn',
  practice: 'Practice',
  challenge: 'Challenge',
  completion: 'Completion',
}

function formatAverageSeconds(averageTimePerAnswerMs: number) {
  return `${(Math.max(0, averageTimePerAnswerMs) / 1000).toFixed(1)}s`
}

export default function LessonView({
  chapterId,
  lesson,
  phase,
  setPhase,
  lessonProgress,
  onComplete,
  quickNav,
  lessonContent,
}: LessonViewProps) {
  const [muscularLayer, setMuscularLayer] = useState<AnatomyLayer>(lessonContent?.layer ?? 'muscular')
  useEffect(() => {
    if (lessonContent?.layer) setMuscularLayer(lessonContent.layer)
  }, [lessonContent?.layer])
  const LessonViewport = (lessonContent ? LayeredViewport : Viewport) as React.ComponentType<LessonViewportProps>
  const viewportLayerProps = lessonContent ? { layer: muscularLayer, onLayerChange: setMuscularLayer } : {}

  const structureIds = useMemo(() => {
    if (lesson.structureIds.length > 0) return lesson.structureIds
    return structures
      .filter(s => s.region === 'Skull')
      .map(s => s.id)
  }, [lesson.structureIds])

  const completionRecordedRef = useRef(false)

  const startChallenge = useCallback(() => {
    // A retry from Completion is a new attempt and must be eligible to record.
    completionRecordedRef.current = false
    setPhase('challenge')
  }, [setPhase])

  const startPractice = useCallback(() => {
    setPhase('practice')
  }, [setPhase])

  const startLearn = useCallback(() => {
    setPhase('learn')
  }, [setPhase])
  const handleChallengeComplete = useCallback((result: {
    total: number
    correct: number
    incorrect: number
    durationMs: number
    structureMastery: Map<AnatomyId, 'correct' | 'incorrect' | 'untested'>
  }) => {
    if (completionRecordedRef.current) return
    completionRecordedRef.current = true
    const total = Number.isInteger(result.total) && result.total > 0 ? result.total : 0
    const correct = Number.isInteger(result.correct) && result.correct >= 0 ? Math.min(result.correct, total) : 0
    const incorrect = Number.isInteger(result.incorrect) && result.incorrect >= 0 ? Math.min(result.incorrect, Math.max(0, total - correct)) : Math.max(0, total - correct)
    const completedAt = Date.now()
    const durationMs = Number.isFinite(result.durationMs) && result.durationMs >= 0 ? result.durationMs : 0
    const startedAt = Math.max(0, completedAt - durationMs)
    recordAttempt(chapterId, lesson.id, {
      startedAt,
      completedAt,
      durationMs,
      total,
      correct,
      incorrect,
      accuracy: total > 0 ? correct / total : 0,
      averageTimePerAnswer: total > 0 ? durationMs / total : 0,
      structureMastery: result.structureMastery,
    })
    setPhase('completion')
  }, [chapterId, lesson.id, setPhase])

  return (
    <section className="lesson-view" aria-label={`${lesson.title} lesson`}>
      <header className="lesson-header">
        <button className="lesson-back" onClick={onComplete} aria-label="Back to chapters">
          <ArrowLeft size={16}/> Back to chapters
        </button>
        <div className="lesson-header-content">
          <p className="lesson-kicker">CHAPTER {String(chapterId).padStart(2, '0')} · {lesson.title.toUpperCase()}</p>
          <h1 className="lesson-title">{lesson.title}</h1>
          <p className="lesson-description">{lesson.description}</p>
        </div>
        <div className="lesson-phase-indicator">
          {['learn', 'practice', 'challenge', 'completion'].map((p) => {
            const phaseKey = p as ChallengePhase
            return (
              <span
                key={p}
                className={`lesson-phase-step ${p === phase ? 'is-current' : ''} ${lessonProgress && (p === 'learn' || (p === 'practice' && lessonProgress.status !== 'not-started') || (p === 'challenge' && lessonProgress.status === 'practiced') || (p === 'completion' && lessonProgress.status === 'challenged')) ? 'is-reachable' : ''}`}
              >
                {phaseLabels[phaseKey]}
              </span>
            )
          })}
        </div>
      </header>

      {quickNav && <div className="lesson-quick-nav-wrap">{quickNav}</div>}

      <div className="lesson-body">
        {phase === 'learn' && (
          <LearnPhase
            lesson={lesson}
            structureIds={structureIds}
            onStartPractice={startPractice}
            content={lessonContent}
            LayerViewport={LessonViewport}
            layerProps={viewportLayerProps}
          />
        )}
        {phase === 'practice' && (
          <PracticePhase
            lesson={lesson}
            structureIds={structureIds}
            onStartChallenge={startChallenge}
            onBackToLearn={startLearn}
            content={lessonContent}
            LayerViewport={LessonViewport}
            layerProps={viewportLayerProps}
          />
        )}
        {phase === 'challenge' && (
          <ErrorBoundary>
            <GenericChallengeSession
              chapterId={chapterId}
              lessonId={lesson.id}
              structureIds={structureIds}
              onComplete={handleChallengeComplete}
              onBackToPractice={startLearn}
              content={lessonContent}
              LayerViewport={LessonViewport}
              layerProps={viewportLayerProps}
            />
          </ErrorBoundary>
        )}
        {phase === 'completion' && (
          <CompletionPhase
            lesson={lesson}
            progress={lessonProgress}
            onRetry={startChallenge}
            onBackToChapters={onComplete}
            content={lessonContent}
          />
        )}
      </div>
    </section>
  )
}

function LearnPhase({
  lesson,
  structureIds,
  onStartPractice,
  content,
  LayerViewport,
  layerProps,
}: {
  lesson: { title: string; description: string }
  structureIds: readonly AnatomyId[]
  onStartPractice: () => void
  content?: MuscularLessonViewContent
  LayerViewport: React.ComponentType<LessonViewportProps>
  layerProps: { layer?: AnatomyLayer }
}) {
  const structuresForLesson = useMemo(() => {
    return structureIds.map(id => anatomyCatalog.structuresById.get(id)).filter((s): s is NonNullable<typeof s> => Boolean(s))
  }, [structureIds])

  return (
    <div className="learn-phase">
      <div className="learn-content">
        <p className="lesson-kicker">LEARN</p>
        <h2>{lesson.title}</h2>
        <p className="lesson-description">{lesson.description}</p>
        {content && (
          <div className="kilo-muscular-learn-sections">
            {content.objectives.length > 0 && (
              <section className="kilo-muscular-objectives">
                <h3>Objectives</h3>
                <ul>{content.objectives.map(objective => <li key={objective}>{objective}</li>)}</ul>
              </section>
            )}
            {content.conceptSections.map(section => (
              <section key={section.id} className="kilo-muscular-concept">
                <h3>{section.title}</h3>
                {section.body.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              </section>
            ))}
            {content.diagramUrls.length > 0 && (
              <section className="kilo-muscular-diagrams">
                <h3>Curriculum diagrams</h3>
                {content.diagramUrls.map(url => (
                  <figure key={url} className="kilo-muscular-diagram">
                    <img src={url} alt="Curriculum diagram" loading="lazy"/>
                    <span>{url}</span>
                  </figure>
                ))}
              </section>
            )}
            {content.sources.length > 0 && (
              <section className="kilo-muscular-sources">
                <h3>Sources</h3>
                {content.sources.map(source => (
                  <a
                    key={source.id}
                    className="kilo-muscular-source"
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {source.title}
                    <small>{source.publisher}</small>
                  </a>
                ))}
              </section>
            )}
          </div>
        )}
        <div className="learn-structure-list">
          {structuresForLesson.map(structure => (
            <div key={structure.id} className="learn-structure-card">
              <div className="learn-structure-info">
                <span className="learn-structure-name">{structure.name}</span>
                <span className="learn-structure-region">{structure.region} · {structure.laterality}</span>
              </div>
              {structure.description && <p className="learn-structure-description">{structure.description}</p>}
            </div>
          ))}
        </div>
        <button className="primary-button" onClick={onStartPractice}>
          <span>Start Practice</span><ChevronRight size={17}/>
        </button>
      </div>
      <div className="learn-preview">
        <p className="learn-preview-label">3D Preview</p>
        <LayerViewport
          {...layerProps}
          selectedId={null}
          onSelect={() => {}}
          fitStructureIds={new Set(structureIds)}
          visibleStructureIds={new Set(structureIds)}
          matchedStructureCount={structureIds.length}
          hiddenCount={0}
          isolationId={null}
          opacityById={{}}
        />
      </div>
    </div>
  )
}

function PracticePhase({
  lesson,
  structureIds,
  onStartChallenge,
  onBackToLearn,
  content,
  LayerViewport,
  layerProps,
}: {
  lesson: { title: string }
  structureIds: readonly AnatomyId[]
  onStartChallenge: () => void
  onBackToLearn: () => void
  content?: MuscularLessonViewContent
  LayerViewport: React.ComponentType<LessonViewportProps>
  layerProps: { layer?: AnatomyLayer }
}) {
  return (
    <div className="practice-phase">
      <div className="practice-header">
        <h2>Practice identification</h2>
        <p>{content?.practicePrompt ?? 'Identify each highlighted structure. Hints are available during practice.'}</p>
      </div>
      <div className="practice-body">
        <div className="practice-viewport">
          <LayerViewport
            {...layerProps}
            selectedId={null}
            onSelect={() => {}}
            fitStructureIds={new Set(structureIds)}
            visibleStructureIds={new Set(structureIds)}
            matchedStructureCount={structureIds.length}
            hiddenCount={0}
            isolationId={null}
            opacityById={{}}
          />
        </div>
        <div className="practice-controls">
          <button className="challenge-back-button" onClick={onBackToLearn}>
            <ArrowLeft size={15}/> Back
          </button>
          <button className="primary-button challenge-start-button" onClick={onStartChallenge}>
            <Target size={17}/> Start Challenge
          </button>
        </div>
      </div>
    </div>
  )
}

function CompletionPhase({
  lesson,
  progress,
  onRetry,
  onBackToChapters,
  content,
}: {
  lesson: { title: string }
  progress: LessonProgress | undefined
  onRetry: () => void
  onBackToChapters: () => void
  content?: MuscularLessonViewContent
}) {
  const best = progress?.bestAttempt
  return (
    <div className="completion-phase">
      <div className="completion-header">
        <div className="completion-icon">
          {best && best.accuracy === 1 ? <RotateCcw size={28}/> : <Target size={28}/>}
        </div>
        <h2>Lesson Review</h2>
        <p>{content?.completionPrompt ?? `${lesson.title} — ${progress?.status.replace('-', ' ')}`}</p>
      </div>
      {best && (
        <div className="completion-results">
          <div className="completion-stat">
            <span className="completion-stat-value">{Math.round(best.accuracy * 100)}%</span>
            <span className="completion-stat-label">Accuracy</span>
          </div>
          <div className="completion-stat">
            <span className="completion-stat-value">{best.correct}/{best.total}</span>
            <span className="completion-stat-label">Correct answers</span>
          </div>
          <div className="completion-stat">
            <span className="completion-stat-value">{best.incorrect}</span>
            <span className="completion-stat-label">Incorrect answers</span>
          </div>
          <div className="completion-stat">
            <span className="completion-stat-value">{formatAverageSeconds(best.averageTimePerAnswer)}</span>
            <span className="completion-stat-label">Avg per answer</span>
          </div>
          <div className="completion-stat">
            <span className="completion-stat-value">{progress.attemptCount}</span>
            <span className="completion-stat-label">Attempts</span>
          </div>
        </div>
      )}
      <div className="completion-actions">
        {best && best.accuracy < 1 ? (
          <button className="primary-button challenge-action-button" onClick={onRetry}>
            <RotateCcw size={17}/> Try again
          </button>
        ) : null}
        <button className="challenge-return-button" onClick={onBackToChapters}>
          <ArrowLeft size={16}/> Back to chapters
        </button>
      </div>
    </div>
  )
}

function GenericChallengeSession({
  chapterId,
  lessonId,
  structureIds,
  onComplete,
  onBackToPractice,
  content,
  LayerViewport,
  layerProps,
}: {
  chapterId: number
  lessonId: string
  structureIds: readonly AnatomyId[]
  onComplete: (result: {
    total: number
    correct: number
    incorrect: number
    durationMs: number
    structureMastery: Map<AnatomyId, 'correct' | 'incorrect' | 'untested'>
  }) => void
  onBackToPractice: () => void
  content?: MuscularLessonViewContent
  LayerViewport: React.ComponentType<LessonViewportProps>
  layerProps: { layer?: AnatomyLayer }
}) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | 'empty' | null>(null)
  const [statusMessage, setStatusMessage] = useState('')
  const [awaitingContinue, setAwaitingContinue] = useState(false)
  const [results, setResults] = useState<Array<{
    structureId: AnatomyId
    originalAnswer: string
    normalizedAnswer: string
    expectedName: string
    correct: boolean
    durationMs: number
  }>>([])
  const resultsRef = useRef<typeof results>([])
  const [startTime, setStartTime] = useState<number | null>(null)
  const [showAnswer, setShowAnswer] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const sessionStartedAtRef = useRef<number>(Date.now())
  const completionRecordedRef = useRef(false)

  const skullStructureIds = structures.filter(s => s.region === 'Skull').map(s => s.id)
  const effectiveStructureIds = content
    ? structureIds
    : structureIds.length > 0 ? structureIds : (skullStructureIds.length > 0 ? skullStructureIds : structures.map(s => s.id))
  const currentStructureId = effectiveStructureIds[currentIndex]
  const currentStructure = currentStructureId ? anatomyCatalog.structuresById.get(currentStructureId) : undefined
  const isLast = currentIndex >= effectiveStructureIds.length - 1

  const nextStructure = useCallback(() => {
    if (!awaitingContinue) return

    const completedResults = resultsRef.current
    if (isLast) {
      if (completionRecordedRef.current) return
      completionRecordedRef.current = true
      const challengeResults = completedResults.map(r => {
        const structure = anatomyCatalog.structuresById.get(r.structureId)
        return {
          structureId: r.structureId,
          structureName: structure?.name ?? r.expectedName,
          originalAnswer: r.originalAnswer,
          normalizedAnswer: r.normalizedAnswer,
          expectedName: r.expectedName,
          isCorrect: r.correct,
          responseTimeMs: r.durationMs,
        }
      })

      const sessionResult = completeChallengeSession(challengeResults)
      const masteryMap = new Map(sessionResult.structureMastery)
      const completedAt = Date.now()
      const durationMs = Math.max(0, completedAt - sessionStartedAtRef.current)
      onComplete({
        total: sessionResult.total,
        correct: sessionResult.correct,
        incorrect: sessionResult.incorrect,
        durationMs,
        structureMastery: masteryMap,
      })
      return
    }

    const nextIndex = currentIndex + 1
    const nextStructureId = effectiveStructureIds[nextIndex]
    const nextName = anatomyCatalog.structuresById.get(nextStructureId)?.name ?? 'the next structure'
    setCurrentIndex(nextIndex)
    setAnswer('')
    setFeedback(null)
    setShowAnswer(false)
    setAwaitingContinue(false)
    setStartTime(Date.now())
    setStatusMessage(`Structure ${nextIndex + 1} of ${effectiveStructureIds.length}: ${nextName}`)
  }, [awaitingContinue, currentIndex, effectiveStructureIds, isLast, onComplete])

  const submitAnswer = useCallback(() => {
    if (awaitingContinue) return

    if (!currentStructure || !answer.trim()) {
      setFeedback('empty')
      setStatusMessage('Enter a structure name to continue.')
      return
    }

    const validation = validateAnatomyAnswer(answer, currentStructure)
    const resultTime = startTime ? Date.now() - startTime : 0
    const newResult = {
      structureId: currentStructureId,
      originalAnswer: answer,
      normalizedAnswer: validation.normalizedAnswer,
      expectedName: currentStructure.name,
      correct: validation.isCorrect,
      durationMs: resultTime,
    }
    const nextResults = [...resultsRef.current, newResult]
    resultsRef.current = nextResults
    setResults(nextResults)
    setFeedback(validation.isCorrect ? 'correct' : 'incorrect')
    setAwaitingContinue(true)

    const nextAction = isLast
      ? 'Choose Continue to finish the lesson.'
      : 'Choose Continue for the next structure.'
    setStatusMessage(validation.isCorrect
      ? `Correct. ${nextAction}`
      : `Not quite. The answer is ${currentStructure.name}. ${nextAction}`)
  }, [answer, awaitingContinue, currentStructure, currentStructureId, isLast, startTime])

  useEffect(() => {
    if (startTime === null) setStartTime(Date.now())
  }, [startTime])

  if (!currentStructure || effectiveStructureIds.length === 0) {
    return (
      <section className="generic-challenge-session" aria-label="Anatomy identification challenge">
        <div className="challenge-empty">
          <p>No structures available for this lesson.</p>
          <button className="primary-button" onClick={onBackToPractice}>Back</button>
        </div>
      </section>
    )
  }

  return (
    <section className="generic-challenge-session" aria-label="Anatomy identification challenge">
      <header className="challenge-progress-header">
        <div>
          <p className="challenge-kicker">IDENTIFICATION SESSION</p>
          <h2>{content ? 'Name the highlighted structure' : 'Name the highlighted bone'}</h2>
        </div>
        <span className="challenge-stage-count">
          {String(currentIndex + 1).padStart(2, '0')} / {String(effectiveStructureIds.length).padStart(2, '0')}
        </span>
      </header>

      <div
        className="challenge-progress-track"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={effectiveStructureIds.length}
        aria-valuenow={currentIndex + 1}
        aria-valuetext={`Structure ${currentIndex + 1} of ${effectiveStructureIds.length}: ${currentStructure.name}`}
      >
        {effectiveStructureIds.map((id, index) => (
          <span
            key={id}
            className={`challenge-progress-segment ${index < currentIndex ? (results[index]?.correct ? 'is-complete' : 'is-incorrect') : ''} ${index === currentIndex ? 'is-current' : ''}`}
            aria-hidden="true"
          />
        ))}
      </div>

      <div className="challenge-scene-grid">
        <section className="challenge-view-card challenge-current-view" aria-label="Current identification target">
          <div className="challenge-view-heading">
            <span className="challenge-view-index">{String(currentIndex + 1).padStart(2, '0')}</span>
            <span>IDENTIFY THE HIGHLIGHTED STRUCTURE</span>
          </div>
          <div className="challenge-canvas challenge-main-canvas three-stage">
            <LayerViewport
              {...layerProps}
              selectedId={null}
              onSelect={() => {}}
              fitStructureIds={new Set([currentStructureId])}
              visibleStructureIds={new Set(effectiveStructureIds)}
              matchedStructureCount={effectiveStructureIds.length}
              hiddenCount={0}
              isolationId={currentStructureId}
              opacityById={{}}
            />
          </div>
          <p className="challenge-view-caption">
            <span>Structure {currentIndex + 1} of {effectiveStructureIds.length}</span>
            <span>Type the anatomical name</span>
          </p>
        </section>
      </div>

      <section className="challenge-answer-card" aria-labelledby="challenge-answer-title">
        <div className="challenge-question-mark"><Target size={18}/></div>
        <h2 id="challenge-answer-title">What is this structure?</h2>
        <p className="challenge-answer-instruction">
          Type the anatomical name of the highlighted structure.
        </p>

        <form
          className={`challenge-answer-form ${feedback === 'incorrect' ? 'has-incorrect-answer' : ''} ${feedback === 'correct' ? 'has-correct-answer' : ''}`}
          onSubmit={(event: FormEvent<HTMLFormElement>) => {
            event.preventDefault()
            submitAnswer()
          }}
        >
          <label className="challenge-answer-label" htmlFor="challenge-answer">Your answer</label>
          <div className="challenge-input-wrap">
            <input
              ref={inputRef}
              id="challenge-answer"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={answer}
              onChange={event => {
                setAnswer(event.target.value)
                if (feedback !== null) setFeedback(null)
              }}
              placeholder="Type structure name…"
              disabled={awaitingContinue}
              aria-describedby="challenge-feedback"
            />
            <button className="challenge-submit-button" type="submit" disabled={awaitingContinue} aria-label="Submit answer">
              <ChevronRight size={19}/>
            </button>
          </div>
          <p className={`challenge-feedback ${feedback ? `feedback-${feedback}` : ''}`} id="challenge-feedback" role="status" aria-live="polite">
            {statusMessage || ' '}
          </p>
        </form>

        <OnScreenKeyboard
          answer={answer}
          inputRef={inputRef}
          onChange={value => {
            if (awaitingContinue) return
            setAnswer(value)
            if (feedback !== null) setFeedback(null)
          }}
          onSubmit={submitAnswer}
        />
        <p className="challenge-keyboard-note">Use your keyboard or tap the keys above.</p>

        <div className="challenge-actions">
          {awaitingContinue && <button className="primary-button challenge-continue-button" type="button" onClick={nextStructure}>
            Continue <ChevronRight size={17}/>
          </button>}
          <button className="challenge-back-button" type="button" onClick={onBackToPractice}>
            <ArrowLeft size={15}/> Back to practice
          </button>
        </div>
      </section>
    </section>
  )
}
