/**
 * Bot8 — MYSTERIO: pure parent/subdivision visibility planning.
 *
 * The viewer must never render a whole parent and its independent subdivision
 * meshes at the same time: that duplicates surfaces and makes pointer
 * selection ambiguous. The whole parent is replaced only by a complete set
 * of visible and loaded subdivisions. Otherwise use the whole parent when
 * its mesh is loaded and reserve child-only rendering for child isolation.
 *
 * This module is browser-free and has no three.js or React dependency so the
 * contract can be exercised in Node while the browser grant stays with KILO,
 * JUDGEMAN and ONE ABOVE ALL.
 */

function toSet(values) {
  return values instanceof Set ? new Set(values) : new Set(values ?? [])
}

export function childIdsByParent(records) {
  const map = new Map()
  for (const record of records) {
    const parentId = record?.structure?.parentId
    if (!parentId) continue
    const children = map.get(parentId) ?? []
    if (!children.includes(record.structure.id)) children.push(record.structure.id)
    map.set(parentId, children)
  }
  return map
}

export function planMuscularVisibility({
  records,
  visibleIds,
  loadedSourceIds,
  layer = 'muscular',
}) {
  const visible = toSet(visibleIds)
  const loaded = toSet(loadedSourceIds)
  const shown = layer !== 'skeleton'

  const childrenByParent = childIdsByParent(records)
  const renderableChildrenByParent = new Map()
  const fallbackChildIds = new Set()
  for (const [parentId, childIds] of childrenByParent) {
    if (!visible.has(parentId)) continue
    const children = records.filter(record => childIds.includes(record.structure.id))
    const hasWholeMesh = records.some(record => record.structure.id === parentId && loaded.has(record.association.sourceMeshId))
    if (children.every(record => visible.has(record.structure.id) && loaded.has(record.association.sourceMeshId))) {
      renderableChildrenByParent.set(parentId, children)
    } else if (hasWholeMesh) {
      for (const id of childIds) fallbackChildIds.add(id)
    }
  }

  const suppressedParentIds = new Set(renderableChildrenByParent.keys())
  const intendedRecords = shown
    ? records.filter(record =>
      visible.has(record.structure.id) &&
      !fallbackChildIds.has(record.structure.id) &&
      !suppressedParentIds.has(record.structure.id))
    : []
  const renderedRecords = intendedRecords.filter(record =>
    loaded.has(record.association.sourceMeshId))
  const renderedIds = new Set(renderedRecords.map(record => record.structure.id))
  const requiredSourceIds = new Set(intendedRecords.map(record => record.association.sourceMeshId))
  const ready = !shown || intendedRecords.every(record =>
    loaded.has(record.association.sourceMeshId))

  return {
    childrenByParent,
    renderableChildrenByParent,
    suppressedParentIds,
    intendedRecords,
    renderedRecords,
    renderedIds,
    requiredSourceIds,
    ready,
  }
}

export function sortedIds(ids) {
  return Array.from(ids).sort((left, right) => String(left).localeCompare(String(right)))
}
