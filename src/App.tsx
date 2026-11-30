import { lazy, Suspense, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react'
import ChapterGrid from './components/ChapterGrid'
import { skeletalLessons, type SkeletalLessonId } from './data/skeletalLessons'

const SkeletalChallenge = lazy(() => import('./components/SkullChallenge'))
const MuscularLessonList = lazy(() => import('./components/MuscularLessonList'))
const MuscularLessonView = lazy(() => import('./components/MuscularLessonView'))

type View = 'title' | 'chapter-grid' | 'chapter-lessons' | 'lesson' | 'muscular-lessons' | 'muscular-lesson'

const titleTelemetry = [
  '0x2A :: 0110 [+] 73 // 0F',
  '[] 1B 0101 :: A9 -- 11',
  '1100 :: >_ 2C // 1001',
  'D4 0111 [] 0xFF :: 37',
  '1010 -- 6E :: 0100 //',
  '>_ 0B [] 0011 :: 0x13',
  '7C :: 1011 // 0E [] 10',
  '0110 [+] A4 -- 0xFE',
  '0D // 1100 :: 6B [_]',
  '[] 0101 4F :: >_ 001',
  '2D :: 0x10 1110 // 8A',
  '0100 :: A1 [] 1001 --',
]

export default function App() {
  const [view, setView] = useState<View>('title')
  const [lessonId, setLessonId] = useState<SkeletalLessonId>('skull')
  const [muscularLessonId, setMuscularLessonId] = useState('')

  if (view === 'title') return (
    <main className="title-screen" aria-labelledby="title-screen-heading">
      <div className="title-telemetry" aria-hidden="true">
        {titleTelemetry.map((column, index) => (
          <span key={column} style={{ animationDelay: `-${index * 2.3}s`, animationDuration: `${13 + index % 5 * 2}s` }}>
            {column}
          </span>
        ))}
      </div>
      <section className="title-hero">
        <div className="title-copy">
          <h1 id="title-screen-heading" aria-label="AN-ATOMIZED">
            <span className="title-word">AN</span><span className="title-hyphen">-</span><span className="title-word">AT</span><span className="title-o-wrap"><span className="title-o">O</span><span className="title-atom"><span className="nucleus"/><span className="orbit orbit-1"/><span className="orbit orbit-2"/><span className="orbit orbit-3"/><span className="electron e1"/><span className="electron e2"/><span className="electron e3"/></span></span><span className="title-word">MIZED</span>
          </h1>
          <div className="title-start-group">
            <button className="title-start-button" aria-label="Start" onClick={() => setView('chapter-grid')}>
              <span>Initialize</span><ArrowRight size={20} strokeWidth={1.8}/>
            </button>
          </div>
        </div>
        <figure className="title-specimen">
          <img src="/assets/visual/title-skull.webp" width="760" height="760" alt="Three-quarter view of a human skull"/>
          <figcaption><a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noreferrer">BodyParts3D · DBCLS · CC BY-SA 2.1 JP</a></figcaption>
        </figure>
      </section>
    </main>
  )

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
          <h1 id="lesson-grid-heading">Skeleton</h1>
          <div className="lesson-list">
            {skeletalLessons.map(lesson => (
              <button
                key={lesson.id}
                type="button"
                className="lesson-button"
                onClick={() => { setLessonId(lesson.id); setView('lesson') }}
                aria-label={`Open ${lesson.title} lesson`}
              >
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
