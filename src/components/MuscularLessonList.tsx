import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import {
  deriveChapter2LessonList,
  formatLessonTitle,
} from '../data/muscularCurriculumBridge'
import { muscularCumulativeLesson, muscularCurriculum, muscularProgression } from './muscularCurriculumSource'
import { getMuscularLessonAvailability, isMuscularPreview } from '../muscularProgress'
import './MuscularLesson.css'

const MuscularAtlas = lazy(() => import('./MuscularAtlas'))

type Props = {
  onOpenLesson: (lessonId: string) => void
  onBack: () => void
}

export default function MuscularLessonList({ onOpenLesson, onBack }: Props) {
  const [showAtlas, setShowAtlas] = useState(false)
  const atlasLauncher = useRef<HTMLButtonElement>(null)
  const restoreAtlasFocus = useRef(false)
  useEffect(() => {
    if (showAtlas || !restoreAtlasFocus.current) return
    atlasLauncher.current?.focus()
    restoreAtlasFocus.current = false
  }, [showAtlas])

  function returnFromAtlas() {
    restoreAtlasFocus.current = true
    setShowAtlas(false)
  }

  const regionalLessons = deriveChapter2LessonList(muscularCurriculum)
  const preview = isMuscularPreview()

  if (showAtlas) return <Suspense fallback={<p role="status">Loading atlas…</p>}>
    <MuscularAtlas onBack={returnFromAtlas} />
  </Suspense>

  return (
    <main className="lesson-grid-view" aria-labelledby="lesson-grid-heading">
      <button className="lesson-grid-back" type="button" onClick={onBack} aria-label="Back to chapters">
        <ArrowLeft size={17}/> Chapters
      </button>
      <section className="lesson-grid-hero">
        <div className="lesson-grid-copy">
          <span className="archive-register" aria-hidden="true">/ anatomy.muscular <span lang="ru">МЫШЦЫ</span></span>
          <h1 id="lesson-grid-heading">Muscular System</h1>
          <button className="lesson-grid-back muscular-atlas-link" type="button" ref={atlasLauncher} onClick={() => setShowAtlas(true)}>
            Muscular Atlas <ChevronRight size={16} aria-hidden="true" />
          </button>
          <div className="lesson-list">
            {[...regionalLessons, muscularCumulativeLesson].map((lesson, index) => {
              const title = formatLessonTitle(lesson.lessonId)
              const { status, available } = getMuscularLessonAvailability(muscularProgression, index, preview)
              return (
                <button
                  key={lesson.lessonId}
                  type="button"
                  className="lesson-button"
                  disabled={!available}
                  onClick={() => onOpenLesson(lesson.lessonId)}
                  aria-label={available ? `Open ${title} lesson${status === 'mastered' ? ' — mastered' : ''}` : `${title} lesson — ${status === 'locked' ? 'locked' : 'coming soon'}${status === 'mastered' ? ' — mastered' : ''}`}
                >
                  <span className="archive-row-id" aria-hidden="true">{(index + 1).toString(16).toUpperCase().padStart(2, '0')}</span>
                  <span className="lesson-title">{title}</span>
                  {!available ? <span className="muscular-lesson-status">{status === 'locked' ? 'Locked' : 'Coming soon'}</span> : status === 'mastered' ? <span className="muscular-lesson-status">Mastered</span> : <ChevronRight size={16} aria-hidden="true"/>}
                </button>
              )
            })}
            {regionalLessons.length === 0 && (
              <p className="kilo-muscular-unavailable" role="status">Lesson content is unavailable.</p>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
