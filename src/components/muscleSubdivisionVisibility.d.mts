import type { AnatomyId, MeshAssociationRecord } from '../data/anatomy'

export type MuscularVisibilityPlan = {
  readonly childrenByParent: ReadonlyMap<AnatomyId, readonly AnatomyId[]>
  readonly renderableChildrenByParent: ReadonlyMap<AnatomyId, readonly MeshAssociationRecord[]>
  readonly suppressedParentIds: ReadonlySet<AnatomyId>
  readonly intendedRecords: readonly MeshAssociationRecord[]
  readonly renderedRecords: readonly MeshAssociationRecord[]
  readonly renderedIds: ReadonlySet<AnatomyId>
  readonly requiredSourceIds: ReadonlySet<string>
  readonly ready: boolean
}

export function childIdsByParent(
  records: readonly MeshAssociationRecord[],
): ReadonlyMap<AnatomyId, readonly AnatomyId[]>

export function planMuscularVisibility(options: {
  readonly records: readonly MeshAssociationRecord[]
  readonly visibleIds: ReadonlySet<AnatomyId>
  readonly loadedSourceIds: ReadonlySet<string>
  readonly layer?: 'skeleton' | 'muscular' | 'both'
}): MuscularVisibilityPlan

export function sortedIds(ids: Iterable<AnatomyId>): readonly AnatomyId[]
