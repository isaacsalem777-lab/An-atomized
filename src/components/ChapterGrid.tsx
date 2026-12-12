import type { ReactNode } from 'react'
import { ArrowLeft, ChevronRight, LockKeyhole } from 'lucide-react'

const chapters = [
  { id: 1, title: 'Skeleton', subtitle: 'Bones of the skull, spine, thorax, pelvis, and limbs' },
  { id: 2, title: 'Muscular System', subtitle: 'Muscles that move the skeleton' },
  { id: 3, title: 'Nervous System', subtitle: 'Brain, nerves, and signaling' },
  { id: 4, title: 'Circulatory System', subtitle: 'Heart, blood, and vessels' },
  { id: 5, title: 'Respiratory System', subtitle: 'Lungs and airways' },
  { id: 6, title: 'Digestive System', subtitle: 'From mouth to intestines' },
  { id: 7, title: 'Endocrine System', subtitle: 'Hormones and glands' },
  { id: 8, title: 'Lymphatic System', subtitle: 'Immunity and fluid balance' },
  { id: 9, title: 'Urinary System', subtitle: 'Kidneys and waste removal' },
  { id: 10, title: 'Reproductive System', subtitle: 'Human reproduction' },
] satisfies readonly { readonly id: number; readonly title: string; readonly subtitle: string }[]

type Props = {
  onChapterSelect: (id: number) => void
  onBack: () => void
  quickNav?: ReactNode
}

export default function ChapterGrid({ onChapterSelect, onBack, quickNav }: Props) {
  return (
    <div className="chapter-grid">
      {quickNav && <div className="chapter-quick-nav-wrap">{quickNav}</div>}
      <button className="chapter-back chapter-grid-back" type="button" onClick={onBack} aria-label="Back to title">
        <ArrowLeft size={16}/>
      </button>
      <div className="chapter-header">
        <span className="archive-register" aria-hidden="true"><span lang="ja">索引</span> / <span lang="ru">АРХИВ</span></span>
        <h1>CHAPTERS:</h1>
      </div>
      <div className="chapter-buttons">
        {chapters.map((chapter) => {
          const available = chapter.id === 1 || chapter.id === 2
          return (
            <button
              key={chapter.id}
              type="button"
              className={`chapter-button ${available ? 'chapter-active' : 'chapter-locked'}`}
              onClick={() => {
                if (available) onChapterSelect(chapter.id)
              }}
              disabled={!available}
              aria-disabled={!available}
              aria-label={available ? `Open ${chapter.title}` : `${chapter.title}, not available yet`}
            >
              <span className="archive-row-id" aria-hidden="true">{chapter.id.toString(16).toUpperCase().padStart(2, '0')}</span>
              <div className="chapter-info">
                <span className="chapter-title">{chapter.title}</span>
                {available && <span className="chapter-subtitle">{chapter.subtitle}</span>}
              </div>
              {available
                ? <ChevronRight size={20} aria-hidden="true"/>
                : <span className="chapter-locked-badge"><LockKeyhole size={12} aria-hidden="true"/> Locked</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
