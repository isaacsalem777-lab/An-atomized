import { ArrowLeft, ChevronRight } from 'lucide-react'
import {
  deriveChapter2LessonList,
  formatLessonTitle,
} from '../data/muscularCurriculumBridge'
import { muscularCurriculum } from './muscularCurriculumSource'
import './MuscularLesson.css'

type Props = {
  onOpenLesson: (lessonId: string) => void
  onBack: () => void
}

export default function MuscularLessonList({ onOpenLesson, onBack }: Props) {
  const lessons = deriveChapter2LessonList(muscularCurriculum)
  const chapterNumber = lessons[0]?.chapterId ?? 2

  return (
    <main className="lesson-grid-view kilo-muscular-lesson-list" aria-labelledby="lesson-grid-heading">
      <button className="lesson-grid-back" type="button" onClick={onBack} aria-label="Back to chapters">
        <ArrowLeft size={17}/> Chapters
      </button>
      <section className="lesson-grid-hero">
        <div className="lesson-grid-copy">
          <h1 id="lesson-grid-heading">Chapter {String(chapterNumber).padStart(2, '0')}</h1>
          <div className="lesson-list">
            {lessons.map(lesson => {
              const title = formatLessonTitle(lesson.lessonId)
              return (
                <button
                  key={lesson.lessonId}
                  type="button"
                  className="lesson-button"
                  onClick={() => onOpenLesson(lesson.lessonId)}
                  aria-label={`Open ${title} lesson`}
                >
                  <span className="lesson-title">{title}</span>
                  <ChevronRight size={16} aria-hidden="true"/>
                </button>
              )
            })}
            {lessons.length === 0 && (
              <p className="kilo-muscular-unavailable" role="status">Lesson content is unavailable.</p>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
