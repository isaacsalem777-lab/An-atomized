import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { getLessonProgress, type ChallengePhase } from '../progress'
import {
  formatLessonTitle,
  getDiagramUrls,
  getLessonById,
  resolveCompletionPrompt,
  resolveLessonLayer,
  resolveLessonStructureIds,
  resolveSources,
  type MuscularLessonViewContent,
} from '../data/muscularCurriculumBridge'
import { muscularCurriculum } from './muscularCurriculumSource'
import LessonView from './LessonView'
import './MuscularLesson.css'

type Props = {
  lessonId: string
  onReturn: () => void
}

export default function MuscularLessonView({ lessonId, onReturn }: Props) {
  const [phase, setPhase] = useState<ChallengePhase>('learn')
  const lesson = getLessonById(muscularCurriculum, lessonId)

  if (!lesson) {
    return (
      <section className="lesson-view" aria-label="Lesson content unavailable">
        <div className="kilo-muscular-unavailable">
          <p>Lesson content is unavailable.</p>
          <button className="challenge-return-button" type="button" onClick={onReturn}>
            <ArrowLeft size={16}/> Back to chapters
          </button>
        </div>
      </section>
    )
  }

  const content: MuscularLessonViewContent = {
    objectives: lesson.objectives,
    conceptSections: lesson.conceptSections,
    diagramUrls: getDiagramUrls(lesson),
    sources: resolveSources(muscularCurriculum, lesson.conceptSections),
    practicePrompt: lesson.practicePrompt,
    completionPrompt: resolveCompletionPrompt(muscularCurriculum, lesson.lessonId),
    layer: resolveLessonLayer(lesson.chapterId),
  }

  return (
    <LessonView
      chapterId={lesson.chapterId}
      lesson={{
        id: lesson.lessonId,
        title: formatLessonTitle(lesson.lessonId),
        description: lesson.objectives[0] ?? lesson.practicePrompt,
        structureIds: resolveLessonStructureIds(muscularCurriculum, lesson),
        challengeType: lesson.challengeType,
      }}
      phase={phase}
      setPhase={setPhase}
      lessonProgress={getLessonProgress(lesson.chapterId, lesson.lessonId)}
      onComplete={onReturn}
      lessonContent={content}
    />
  )
}
