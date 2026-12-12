import type { AnatomyStructure } from '../data/anatomy'
import { muscleFactFields, getMuscleFact, type MuscleFact } from '../data/muscularFacts'

export function FactSources({ fact }: { fact: MuscleFact }) {
  return <ul className="muscular-fact-sources">
    {fact.references.map(source => (
      <li key={source.id}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>
    ))}
  </ul>
}

export default function MuscularFactPanel({ structure }: { structure: AnatomyStructure }) {
  const facts = muscleFactFields.flatMap(field => {
    const fact = getMuscleFact(structure, field)
    return fact ? [fact] : []
  })
  return <section className="muscular-side-facts" aria-label="Identified muscle anatomy">
    {[facts.slice(0, 2), facts.slice(2)].map((column, index) => (
      <div key={index} className="challenge-answer-card muscular-side-fact-card">
        {index === 0 && <h3>{structure.name}</h3>}
        <dl>
          {column.map(fact => <div key={fact.field}>
            <dt>{fact.field}</dt>
            <dd>{fact.values.join(' · ')}</dd>
          </div>)}
        </dl>
        <details>
          <summary aria-label={`Sources for ${column.map(fact => fact.field).join(', ')}`}>Sources</summary>
          {column.map(fact => <FactSources key={fact.field} fact={fact}/>)}
        </details>
      </div>
    ))}
  </section>
}
