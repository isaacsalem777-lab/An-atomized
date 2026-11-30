import { BookOpen, CheckCircle2, Lightbulb, MapPin, Target, XCircle } from 'lucide-react'
import type { AnatomyStructure } from '../data/anatomy'
import { getStructureLearningContent } from '../data/learningContent'
import './StructureFeedback.css'

type Props = {
  structure: AnatomyStructure
  /** Additional structures represented by the same answer (e.g. paired left/right bones). */
  relatedStructures?: readonly AnatomyStructure[]
  isCorrect: boolean
  userAnswer?: string
  onDismiss?: () => void
  dismissLabel?: string
}

function uniqueLines(values: Array<string | undefined>): string[] {
  const seen = new Set<string>()
  const lines: string[] = []
  for (const value of values) {
    const trimmed = value?.trim()
    if (!trimmed) continue
    const key = trimmed.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    lines.push(trimmed)
  }
  return lines
}

export default function StructureFeedback({
  structure,
  relatedStructures = [],
  isCorrect,
  userAnswer,
  onDismiss,
  dismissLabel = 'Try again',
}: Props) {
  const content = getStructureLearningContent(structure)
  const allStructures = [structure, ...relatedStructures]
  const locations = uniqueLines(allStructures.map(item => item.location))
  const functions = uniqueLines(allStructures.map(item => item.function))
  const descriptions = uniqueLines(allStructures.map(item => item.description))
  const title = isCorrect ? 'Correct' : 'Not quite. Try again.'
  const Icon = isCorrect ? CheckCircle2 : XCircle
  const showDetails = !isCorrect

  return (
    <div
      className={`structure-feedback ${isCorrect ? 'is-correct' : 'is-incorrect'}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
      aria-label={isCorrect ? `Correct: ${structure.name}` : `Incorrect answer for ${structure.name}`}
    >
      <div className="structure-feedback-header">
        <span className="structure-feedback-icon" aria-hidden="true"><Icon size={18}/></span>
        <div>
          <p className="structure-feedback-status">{title}</p>
          <p className="structure-feedback-name">
            {isCorrect ? structure.name : <>Expected: <strong>{structure.name}</strong></>}
          </p>
        </div>
      </div>

      {!isCorrect && userAnswer?.trim() && (
        <p className="structure-feedback-answer">You answered: <span>{userAnswer.trim()}</span></p>
      )}

      <div className="structure-feedback-section">
        <p className="structure-feedback-label"><Target size={14} aria-hidden="true"/> Learning objective</p>
        <p className="structure-feedback-text">{content.learningObjective}</p>
      </div>

      <div className="structure-feedback-section">
        <p className="structure-feedback-label"><Lightbulb size={14} aria-hidden="true"/> Identification cue</p>
        <p className="structure-feedback-text">{content.identificationCue}</p>
      </div>

      {showDetails && locations.length > 0 && (
        <div className="structure-feedback-section">
          <p className="structure-feedback-label"><MapPin size={14} aria-hidden="true"/> Location</p>
          {locations.map(line => <p key={line} className="structure-feedback-text">{line}</p>)}
        </div>
      )}

      {showDetails && functions.length > 0 && (
        <div className="structure-feedback-section">
          <p className="structure-feedback-label"><BookOpen size={14} aria-hidden="true"/> Function</p>
          {functions.map(line => <p key={line} className="structure-feedback-text">{line}</p>)}
        </div>
      )}

      {showDetails && descriptions.length > 0 && !locations.includes(descriptions[0]) && (
        <div className="structure-feedback-section">
          <p className="structure-feedback-label">Overview</p>
          {descriptions.map(line => <p key={line} className="structure-feedback-text">{line}</p>)}
        </div>
      )}

      {showDetails && content.commonConfusion && (
        <div className="structure-feedback-section">
          <p className="structure-feedback-label">Common confusion</p>
          <p className="structure-feedback-text">{content.commonConfusion}</p>
        </div>
      )}

      {onDismiss && (
        <button type="button" className="structure-feedback-dismiss" onClick={onDismiss}>
          {dismissLabel}
        </button>
      )}
    </div>
  )
}
