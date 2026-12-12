import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import type { AnatomyId, AnatomyStructure } from '../data/anatomy'
import { muscleFactFields } from '../data/muscularFacts'
import LayeredViewport from './LayeredViewport'
import MuscularFactPanel from './MuscularFactPanel'
import {
  matchesMuscularAtlasQuery,
  muscularAtlasEntries,
  muscularAtlasRegions,
  type MuscularAtlasRegion,
} from './muscularAtlasSource'

const ignoreMeshClick = () => {}

function AtlasModel({ structure }: { structure: AnatomyStructure }) {
  const ids = useMemo(() => new Set<AnatomyId>([structure.id]), [structure.id])

  return <>
    <LayeredViewport
      layer="muscular"
      skipSkeleton
      selectedId={structure.id}
      onSelect={ignoreMeshClick}
      fitStructureIds={ids}
      visibleStructureIds={ids}
      assessmentIds={ids}
      matchedStructureCount={1}
      hiddenCount={0}
      isolationId={structure.id}
      opacityById={{}}
    />
    <a className="kilo-muscular-source" href="/assets/anatomy/muscular/UPSTREAM-ATTRIBUTION.md" target="_blank" rel="noreferrer">
      3D credits · Z-Anatomy and BodyParts3D
    </a>
    <MuscularFactPanel structure={structure} />
  </>
}

export default function MuscularAtlas({ onBack }: { onBack: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => { headingRef.current?.focus() }, [])
  const [query, setQuery] = useState('')
  const [region, setRegion] = useState<MuscularAtlasRegion | ''>('')
  const [selectedId, setSelectedId] = useState('')
  const matches = useMemo(() => muscularAtlasEntries.filter(entry =>
    (!region || entry.region === region) && matchesMuscularAtlasQuery(entry, query),
  ), [query, region])
  const selected = matches.find(entry => entry.id === selectedId)

  return <main className="lesson-grid-view muscular-atlas" aria-labelledby="muscular-atlas-heading">
    <button className="lesson-grid-back" type="button" onClick={onBack}>
      <ArrowLeft size={17} aria-hidden="true" /> Back to lessons
    </button>
    <section className="lesson-grid-hero lesson-grid-copy">
      <h1 id="muscular-atlas-heading" ref={headingRef} tabIndex={-1}>Muscular Atlas</h1>
      <div className="muscular-atlas-controls">
        <label>
          Search muscles
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <label>
          Region
          <select value={region} onChange={event => setRegion(event.target.value as typeof region)}>
            <option value="">All regions</option>
            {muscularAtlasRegions.map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label>
          Muscle
          <select value={selected?.id ?? ''} onChange={event => setSelectedId(event.target.value)} disabled={!matches.length}>
            <option value="">Choose a muscle</option>
            {matches.map(entry => <option key={entry.id} value={entry.id}>
              {entry.name}{entry.kind === 'reference' ? ' · Study reference' : ''}
            </option>)}
          </select>
        </label>
      </div>
      {!matches.length && <p role="status">No muscles match this search.</p>}
      {selected?.kind === 'model' && <AtlasModel structure={selected.structure} />}
      {selected?.kind === 'reference' && <section className="muscular-fact-panel challenge-answer-card">
        <h2>{selected.name}</h2>
        <p>Paired muscle · 3D model pending</p>
        <dl>
          {muscleFactFields.map(field => <div key={field}>
            <dt>{field}</dt>
            <dd>{selected.facts[field]}</dd>
          </div>)}
          {selected.variation && <div><dt>Variation</dt><dd>{selected.variation}</dd></div>}
        </dl>
        <details>
          <summary>Sources</summary>
          <ul className="muscular-fact-sources">
            {selected.sources.map(source => <li key={source.url}>
              <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a>
            </li>)}
          </ul>
        </details>
      </section>}
    </section>
  </main>
}
