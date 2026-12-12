import type { ComponentType } from 'react'
import Viewport from './Viewport'
import type { AnatomyId } from '../data/anatomy'
import type { AnatomyLayer } from '../data/muscularCurriculumBridge'

type BaseProps = {
  selectedId: AnatomyId | null
  onSelect: (id: AnatomyId | null) => void
  fitStructureIds: ReadonlySet<AnatomyId>
  visibleStructureIds: ReadonlySet<AnatomyId>
  matchedStructureCount: number
  hiddenCount: number
  isolationId: AnatomyId | null
  opacityById: Partial<Record<AnatomyId, number>>
}

type LayeredProps = BaseProps & {
  layer?: AnatomyLayer
  onLayerChange?: (layer: AnatomyLayer) => void
  assessmentIds?: ReadonlySet<AnatomyId>
  onAssessmentReadyChange?: (ready: boolean) => void
  skipSkeleton?: boolean
}

/**
 * Structural adapter: the frozen foundation Viewport has no `layer` prop, so
 * extra props are ignored there. Bot4's additive M2 Viewport receives the
 * canonical prop unchanged when present.
 */
const ViewportWithLayer = Viewport as unknown as ComponentType<LayeredProps>

export default function LayeredViewport({ layer, onLayerChange, ...props }: LayeredProps) {
  return <ViewportWithLayer {...props} layer={layer} onLayerChange={onLayerChange} />
}
