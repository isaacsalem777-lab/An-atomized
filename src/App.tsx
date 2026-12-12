import { lazy, Suspense, useState } from 'react'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import TerminalOpening from './components/TerminalOpening'
import ChapterGrid from './components/ChapterGrid'
import { skeletalLessons, type SkeletalLessonId } from './data/skeletalLessons'

const SkeletalChallenge = lazy(() => import('./components/SkullChallenge'))
const MuscularLessonList = lazy(() => import('./components/MuscularLessonList'))
const MuscularLessonView = lazy(() => import('./components/MuscularLessonView'))

type View = 'title' | 'chapter-grid' | 'chapter-lessons' | 'lesson' | 'muscular-lessons' | 'muscular-lesson'

export default function App() {
  const [view, setView] = useState<View>('title')
  const [lessonId, setLessonId] = useState<SkeletalLessonId>('skull')
  const [muscularLessonId, setMuscularLessonId] = useState('')

  if (view === 'title') return <TerminalOpening onEnter={() => setView('chapter-grid')} />

  if (view === 'chapter-grid') {
    return <ChapterGrid
      onChapterSelect={id => {
        if (id === 1) setView('chapter-lessons')
        else if (id === 2) { setMuscularLessonId(''); setView('muscular-lessons') }
      }}
      onBack={() => setView('title')}
    />
  }

  if (view === 'lesson') {
    return (
      <Suspense fallback={<div className="challenge-loading" role="status">Preparing identification…</div>}>
        <SkeletalChallenge key={lessonId} lessonId={lessonId} onReturn={() => setView('chapter-lessons')}/>
      </Suspense>
    )
  }

  if (view === 'muscular-lesson') {
    return (
      <Suspense fallback={<div className="challenge-loading" role="status">Preparing muscular lesson…</div>}>
        <MuscularLessonView
          key={muscularLessonId}
          lessonId={muscularLessonId}
          onReturn={() => setView('muscular-lessons')}
        />
      </Suspense>
    )
  }

  if (view === 'muscular-lessons') {
    return (
      <Suspense fallback={<div className="challenge-loading" role="status">Preparing muscular lessons…</div>}>
        <MuscularLessonList
          onOpenLesson={id => { setMuscularLessonId(id); setView('muscular-lesson') }}
          onBack={() => setView('chapter-grid')}
        />
      </Suspense>
    )
  }

  return (
    <main className="lesson-grid-view" aria-labelledby="lesson-grid-heading">
      <button className="lesson-grid-back" type="button" onClick={() => setView('chapter-grid')} aria-label="Back to chapters">
        <ArrowLeft size={17}/> Chapters
      </button>
      <section className="lesson-grid-hero">
        <div className="lesson-grid-copy">
          <span className="archive-register" aria-hidden="true">/ anatomy.skeletal <span lang="ja">骨格</span></span>
          <h1 id="lesson-grid-heading">Skeleton</h1>
          <div className="lesson-list">
            {skeletalLessons.map((lesson, index) => (
              <button
                key={lesson.id}
                type="button"
                className="lesson-button"
                onClick={() => { setLessonId(lesson.id); setView('lesson') }}
                aria-label={`Open ${lesson.title} lesson`}
              >
                <span className="archive-row-id" aria-hidden="true">{(index + 1).toString(16).toUpperCase().padStart(2, '0')}</span>
                <span className="lesson-title">{lesson.title}</span>
                <ChevronRight size={16} aria-hidden="true"/>
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
