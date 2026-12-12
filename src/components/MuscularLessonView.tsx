import { readScopedLessonCheckpoint, stableLessonCheckpointKey, writeScopedLessonCheckpoint } from '../muscularLessonResume'
import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { getLessonProgress, type ChallengePhase } from '../progress'

import {
  isEarnedIdentificationResult,
  isMuscularLessonAvailable,
  isMuscularLessonMastered,
  isMuscularPreview,
  readMuscularProgress,
  recordMuscularIdentification,
  type StageResult,
} from '../muscularProgress'
import {
  formatLessonTitle,
  getDiagramUrls,
  getLessonById,
  resolveCompletionPrompt,
  resolveLessonLayer,
  resolveSources,
  type MuscularLessonViewContent,
} from '../data/muscularCurriculumBridge'
import { MUSCULAR_CUMULATIVE_LESSON_ID, muscularCumulativeLesson, muscularCurriculum, muscularProgression } from './muscularCurriculumSource'
import LessonView from './LessonView'
import './MuscularLesson.css'

type Props = {
  lessonId: string
  onReturn: () => void
}

export default function MuscularLessonView({ lessonId, onReturn }: Props) {
  const [phase, setPhase] = useState<ChallengePhase>('challenge')
  const cumulative = lessonId === MUSCULAR_CUMULATIVE_LESSON_ID
  const index = muscularProgression.findIndex(item => item.id === lessonId)
  const progression = muscularProgression[index]
  const lesson = cumulative ? muscularCumulativeLesson : getLessonById(muscularCurriculum, lessonId)
  const preview = isMuscularPreview()
  const ids = progression?.ids ?? []
  const scope = progression
    ? { lessonId, preview, revision: progression.revision, ids: progression.ids }
    : undefined
  const checkpointKey = scope ? stableLessonCheckpointKey(scope) : undefined
  const [savedCheckpoint] = useState(() => scope && progression
    ? readScopedLessonCheckpoint(scope, progression.ids) : undefined)
  const [guidedTyping, setGuidedTyping] = useState(!cumulative && (savedCheckpoint?.guided ?? true))
  const [progress, setProgress] = useState(() => progression && !preview ? readMuscularProgress(progression) : {})
  const [showResult, setShowResult] = useState(isMuscularLessonMastered(progress) && !savedCheckpoint)
  const [unsavedIdentification, setUnsavedIdentification] = useState<StageResult>()

  function finishIdentification(result: StageResult) {
    if (!progression) return
    try {
      setProgress(preview
        ? isEarnedIdentificationResult(result, ids.length) ? { identification: result } : {}
        : recordMuscularIdentification(progression, result))
    } catch {
      setUnsavedIdentification(result)
      setShowResult(true)
      return
    }
    if (scope) writeScopedLessonCheckpoint(scope)
    setShowResult(true)
  }

  function restart() {
    if (scope) writeScopedLessonCheckpoint(scope)
    setUnsavedIdentification(undefined)
    setGuidedTyping(!cumulative)
    setPhase('challenge')
    setShowResult(false)
  }

  const available = preview || isMuscularLessonAvailable(muscularProgression, index)
  const playable = available && ids.length > 0
  const title = formatLessonTitle(lessonId)
  const mastery = isMuscularLessonMastered(progress)
  const identification = unsavedIdentification ?? progress.identification

  if (showResult || !lesson || !playable) {
    return <section className="lesson-view muscular-review-screen" aria-label={title + ' lesson'}>
      <header className="lesson-header">
        <button className="lesson-back" type="button" onClick={onReturn}>
          <ArrowLeft size={16}/> Back to lessons
        </button>
        <h1 className="lesson-title">{title}</h1>
      </header>
      <div className="lesson-body">
        {!playable ? <p role="status">
          {available ? 'Identification content is unavailable for this lesson.' : 'Complete the preceding lessons to unlock this lesson.'}
        </p>
          : <section className="challenge-answer-card muscular-results" aria-labelledby="muscular-result">
            <h2 id="muscular-result">{mastery ? 'Lesson mastered' : 'Lesson results'}</h2>
            {unsavedIdentification && <p role="alert">Progress could not be saved. Check browser storage before retrying.</p>}
            <p>Identification {identification ? identification.correct + ' / ' + identification.total : 'incomplete'}</p>
            {!mastery && !unsavedIdentification && <p>{cumulative ? "Finish identification to complete the assessment." : "Finish identification to unlock the next lesson."}</p>}
            <div className="challenge-actions">
              <button className="primary-button" type="button" onClick={restart}>{mastery ? 'Replay lesson' : 'Try again'}</button>
            </div>
          </section>}
      </div>
    </section>
  }

  const content: MuscularLessonViewContent = {
    objectives: lesson.objectives,
    conceptSections: lesson.conceptSections,
    diagramUrls: getDiagramUrls(lesson),
    sources: resolveSources(muscularCurriculum, lesson.conceptSections),
    practicePrompt: lesson.practicePrompt,
    completionPrompt: resolveCompletionPrompt(muscularCurriculum, lesson.lessonId),
    isolatePrompt: cumulative,
    layer: resolveLessonLayer(lesson.chapterId),
  }

  return (
    <LessonView
      key={guidedTyping ? 'learn' : 'test'}
      guidedTyping={guidedTyping}
      checkpointKey={checkpointKey}
      chapterId={lesson.chapterId}
      lesson={{
        id: lesson.lessonId,
        title,
        description: 'Identify the highlighted muscle, then review its anatomy.',
        structureIds: ids,
        challengeType: lesson.challengeType,
      }}
      phase={phase}
      setPhase={setPhase}
      lessonProgress={getLessonProgress(lesson.chapterId, lesson.lessonId)}
      onComplete={onReturn}
      lessonContent={content}
      onIdentificationComplete={guidedTyping ? () => {
        if (scope) writeScopedLessonCheckpoint(scope, {
          guided: false, index: 0, answer: '', awaitingContinue: false, results: [], wrongAttempts: 0, elapsedMs: 0,
        })
        setGuidedTyping(false)
      } : finishIdentification}
    />
  )
}
