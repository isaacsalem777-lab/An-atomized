// Investigate Kilo's 89 BP3D-unmatched Head/Neck rows with FMA ids, BP3D IS-A /
// part-of tables, synonyms and hierarchy, then verify any candidate OBJ mesh.
// This is read-only evidence generation; it never registers runtime geometry.
//
// Usage: node scripts/analyze-bp3d-unmatched.mjs

import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { Box3, Vector3 } from 'three'

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer
      this.onloadend?.()
    })
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = `data:application/octet-stream;base64,${Buffer.from(buffer).toString('base64')}`
      this.onloadend?.()
    })
  }
}

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const cache = 'checkout/-bp3d-cache'
const objDir = path.join(cache, 'isa', 'isa_BP3D_4.0_obj_99')
const kiloRoot = 'research-inputs/worktrees/head-neck-kilo'
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'))
const sha256 = (p) => createHash('sha256').update(readFileSync(p)).digest('hex')

const coverage = readJson(path.join(repoRoot, 'docs/m3/inventory/head-neck-coverage.json'))
const availability = readJson(path.join(repoRoot, 'docs/m3/inventory/head-neck-geometry-availability.json'))
const kiloUnmatched = readJson(path.join(kiloRoot, 'docs/m3/inventory/bp3d-headneck-matches.json')).unmatched
const coverageById = new Map(coverage.entries.map((entry) => [entry.id, entry]))
const availabilityById = new Map(availability.targets.map((target) => [target.id, target]))

const coveredBy = new Map()
const deliveredManifests = [
  ['Bot2 batch 1', path.join(repoRoot, 'public/assets/anatomy/muscular/m3-head-neck-batch1.manifest.json')],
  ['Bot2 batch 2', path.join(repoRoot, 'public/assets/anatomy/muscular/m3-head-neck-batch2.manifest.json')],
  ['Bot2 batch 3', path.join(repoRoot, 'public/assets/anatomy/muscular/m3-head-neck-batch3.manifest.json')],
  ['Bot2 batch 4', path.join(repoRoot, 'public/assets/anatomy/muscular/m3-head-neck-batch4.manifest.json')],
  ['Bot2 batch 5', path.join(repoRoot, 'public/assets/anatomy/muscular/m3-head-neck-batch5.manifest.json')],
  ['Kilo suboccipital/posterior neck', path.join(repoRoot, 'public/assets/anatomy/muscular/suboccipital-posterior-neck.manifest.json')],
  ['Kilo BP3D palate/pharynx', path.join(kiloRoot, 'public/assets/anatomy/muscular/bp3d-palate-pharynx.manifest.json')],
]
for (const [label, file] of deliveredManifests) {
  if (!existsSync(file)) continue
  for (const mesh of readJson(file).meshes) {
    if (!coveredBy.has(mesh.structureId)) coveredBy.set(mesh.structureId, [])
    coveredBy.get(mesh.structureId).push(label)
  }
}

const rows = (file) => readFileSync(file, 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map((line) => line.split('\t'))
const isaParts = rows(path.join(cache, 'isa_parts_list_e.txt'))
const partofParts = rows(path.join(cache, 'partof_parts_list_e.txt'))
const isaElements = rows(path.join(cache, 'isa_element_parts.txt'))
const partofElements = rows(path.join(cache, 'partof_element_parts.txt'))
const isaHierarchy = rows(path.join(cache, 'isa_inclusion_relation_list.txt'))
const partofHierarchy = rows(path.join(cache, 'partof_inclusion_relation_list.txt'))

const children = { isa: new Map(), partof: new Map() }
const parents = { isa: new Map(), partof: new Map() }
for (const [kind, table] of [['isa', isaHierarchy], ['partof', partofHierarchy]]) {
  for (const [pid, , cid] of table) {
    if (!children[kind].has(pid)) children[kind].set(pid, [])
    if (!parents[kind].has(cid)) parents[kind].set(cid, [])
    children[kind].get(pid).push(cid)
    parents[kind].get(cid).push(pid)
  }
}

const concepts = new Map()
for (const [kind, table] of [['isa', isaParts], ['partof', partofParts]]) {
  for (const [fma, bp, name] of table) {
    const key = `${kind}:${fma}`
    if (!concepts.has(key)) concepts.set(key, { kind, fma, bp, name, names: new Set([name]), sides: new Set() })
    concepts.get(key).names.add(name)
  }
}
const elements = new Map()
for (const [kind, table] of [['isa', isaElements], ['partof', partofElements]]) {
  for (const [fma, name, objId] of table) {
    const obj = `${objId}.obj`
    const key = `${kind}:${fma}:${obj}`
    if (!elements.has(key)) elements.set(key, { kind, fma, name, obj, exists: existsSync(path.join(objDir, obj)) })
  }
}
const objectsByFma = new Map()
for (const element of elements.values()) {
  const key = `${element.kind}:${element.fma}`
  if (!objectsByFma.has(key)) objectsByFma.set(key, [])
  objectsByFma.get(key).push(element)
}

const SYNONYMS = {
  cricoarytenoid: 'crico arytenoid',
  thyroarytenoid: 'thyro arytenoid',
  arytenoid: 'arytenoid',
  lingual: 'tongue',
  musculus: 'muscle',
  nasolabialis: 'nasolabialis',
  levatornasolabialis: 'levator nasolabialis',
}
const STOP = new Set(['muscle', 'muscles', 'musculus', 'of', 'the', 'a', 'and'])
const STRUCTURE_STOP = new Set([...STOP, 'part', 'parts', 'head', 'heads', 'belly', 'bellies'])
const SIDE_TOKENS = { left: 'left', right: 'right' }
const normalize = (value) => String(value ?? '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ')
  .trim()
  .split(/\s+/)
  .filter(Boolean)
  .flatMap((token) => (SYNONYMS[token] ?? token).split(/\s+/))
  .join(' ')
const tokensFor = (value, stop = STOP) => normalize(value).split(' ').filter((token) => !stop.has(token))
const hasSide = (value, side) => tokensFor(value).includes(SIDE_TOKENS[side])

const aliasesFor = (entry) => {
  const aliases = new Set([entry.name])
  const reference = entry.inventoryReference ?? ''
  const fma = reference.toLowerCase().match(/fma(\d+)/)?.[1]
  if (fma) aliases.add(`FMA${fma}`)
  const ta2Text = reference.match(/TA2\s+\d+\s+[—-]\s+(.+)$/)?.[1]
  if (ta2Text) aliases.add(ta2Text.trim())
  if (entry.id.includes('levator-labii-superioris-alaeque-nasi')) aliases.add('levator nasolabialis')
  if (entry.subdivision) aliases.add(`${entry.subdivision} ${entry.name}`)
  return [...aliases]
}

const identityFor = (entry, concept, alias) => {
  const wantSide = entry.laterality === 'left' || entry.laterality === 'right' ? entry.laterality : null
  const wantSideTokens = wantSide ? [wantSide] : []
  const conceptSide = hasSide(concept.name, 'left') ? 'left' : hasSide(concept.name, 'right') ? 'right' : null
  if (wantSide && conceptSide && conceptSide !== wantSide) return null
  const conceptTokens = tokensFor(concept.name)
  const looseWant = tokensFor(alias, STRUCTURE_STOP)
  const strictWant = tokensFor(alias, STOP)
  const strictConcept = tokensFor(concept.name, STOP)
  const sameLoose = looseWant.length > 0 && looseWant.every((token) => conceptTokens.includes(token))
  const sameStrict = strictWant.length > 0 && strictWant.sort().join(' ') === strictConcept.sort().join(' ')
  if (!sameLoose) return null
  if (sameStrict) return 'exact'
  if (wantSide && conceptSide === wantSide) return 'side-specific-whole'
  if (entry.subdivision && !strictConcept.some((token) => STRUCTURE_STOP.has(token))) return 'parent-only-not-target'
  return 'synonym-or-hierarchy'
}

const collectCandidates = (entry) => {
  const aliasList = aliasesFor(entry)
  const fma = (entry.inventoryReference ?? '').toLowerCase().match(/fma(\d+)/)?.[1]
  const candidates = []
  const seen = new Set()
  const add = (concept, alias, evidence, identity) => {
    if (!concept || !identity) return
    const key = `${concept.kind}:${concept.fma}:${alias}:${evidence}`
    if (seen.has(key)) return
    seen.add(key)
    const objects = objectsByFma.get(`${concept.kind}:${concept.fma}`) ?? []
    candidates.push({
      fma: concept.fma,
      bp: concept.bp,
      name: concept.name,
      kind: concept.kind,
      alias,
      evidence,
      identity,
      objects: objects.map((object) => ({ obj: object.obj, exists: object.exists })),
    })
  }
  if (fma) {
    for (const concept of concepts.values()) {
      if (concept.fma === fma) add(concept, `FMA${fma}`, 'inventory-fma', identityFor(entry, concept, `FMA${fma}`))
    }
  }
  for (const concept of concepts.values()) {
    for (const alias of aliasList) {
      if (/^FMA\d+$/i.test(alias)) continue
      add(concept, alias, 'normalized-name-synonym', identityFor(entry, concept, alias))
    }
  }
  // Hierarchical fallback: descendants/ancestors whose names match an alias.
  for (const [kind, table] of [['isa', isaHierarchy], ['partof', partofHierarchy]]) {
    for (const alias of aliasList) {
      if (/^FMA\d+$/i.test(alias)) continue
      for (const [pid, , cid] of table) {
        for (const fid of [pid, cid]) {
          const concept = concepts.get(`${kind}:${fid}`)
          if (concept && tokensFor(alias).every((token) => tokensFor(concept.name).includes(token))) {
            add(concept, alias, `${kind}-hierarchy`, identityFor(entry, concept, alias))
          }
        }
      }
    }
  }
  return candidates
}

// Kilo's validated transform: full BP3D bounds -> app skeleton bounds, Z-up->Y-up.
let gmin = [Infinity, Infinity, Infinity]
let gmax = [-Infinity, -Infinity, -Infinity]
for (const file of readdirSync(objDir).filter((name) => name.endsWith('.obj'))) {
  for (const line of readFileSync(path.join(objDir, file), 'utf8').split('\n')) {
    if (line[0] !== 'v' || line[1] !== ' ') continue
    const point = line.slice(2).trim().split(/\s+/).map(Number)
    for (let i = 0; i < 3; i++) {
      if (point[i] < gmin[i]) gmin[i] = point[i]
      if (point[i] > gmax[i]) gmax[i] = point[i]
    }
  }
}
const gcenter = gmin.map((value, index) => (value + gmax[index]) / 2)
const skeletonPath = path.join(repoRoot, 'public/assets/anatomy/bodyparts3d/skeleton-3.0/skeleton.glb')
const skeletonBuffer = readFileSync(skeletonPath)
const skeleton = await new Promise((resolve, reject) => {
  new GLTFLoader().parse(skeletonBuffer.buffer.slice(skeletonBuffer.byteOffset, skeletonBuffer.byteOffset + skeletonBuffer.byteLength), '', resolve, reject)
})
const skeletonBox = new Box3().setFromObject(skeleton.scene)
const skeletonSize = skeletonBox.getSize(new Vector3())
const scale = skeletonSize.y / (gmax[2] - gmin[2])
const headMinY = skeletonBox.min.y + skeletonSize.y * 0.7
const transform = (x, y, z) => [(x - gcenter[0]) * scale, (z - gcenter[2]) * scale, -(y - gcenter[1]) * scale]

const verifyObject = (entry, object, allowCrossingMidline = false) => {
  if (!object.exists) return { obj: object.obj, pass: false, reasons: ['obj-not-in-extracted-cache'] }
  const group = new OBJLoader().parse(readFileSync(path.join(objDir, object.obj), 'utf8'))
  group.updateMatrixWorld(true)
  const meshes = []
  group.traverse((node) => { if (node.isMesh && node.geometry?.attributes?.position) meshes.push(node) })
  if (!meshes.length) return { obj: object.obj, pass: false, reasons: ['no-mesh-primitive'] }
  const reasons = []
  let triangles = 0
  let boundsMin = [Infinity, Infinity, Infinity]
  let boundsMax = [-Infinity, -Infinity, -Infinity]
  for (const mesh of meshes) {
    const position = mesh.geometry.attributes.position
    const index = mesh.geometry.index
    triangles += (index ? index.count : position.count) / 3
    for (let i = 0; i < position.count; i++) {
      const point = transform(position.getX(i), position.getY(i), position.getZ(i))
      if (!point.every(Number.isFinite)) { reasons.push('non-finite-position'); break }
      for (let axis = 0; axis < 3; axis++) {
        boundsMin[axis] = Math.min(boundsMin[axis], point[axis])
        boundsMax[axis] = Math.max(boundsMax[axis], point[axis])
      }
    }
  }
  const center = boundsMin.map((value, index) => (value + boundsMax[index]) / 2)
  const contained = skeletonBox.clone().expandByScalar(0.02).containsPoint(new Vector3(...center))
  const sideOk = entry.laterality === 'left' ? center[0] > 0.002
    : entry.laterality === 'right' ? center[0] < -0.002
      : Math.abs(center[0]) < 0.01
  const sideWaivedByAnatomy = allowCrossingMidline && entry.laterality !== 'unpaired' && !sideOk
  const head = center[1] > headMinY
  if (!Number.isFinite(triangles) || triangles < 4) reasons.push('degenerate-triangle-count')
  if (!contained) reasons.push('centroid-outside-skeleton')
  if (!sideOk && !sideWaivedByAnatomy) reasons.push('laterality-centroid-mismatch')
  if (!head) reasons.push('centroid-outside-head-region')
  return {
    obj: object.obj,
    pass: reasons.length === 0,
    reasons,
    triangles,
    boundsMin: boundsMin.map((value) => +value.toFixed(5)),
    boundsMax: boundsMax.map((value) => +value.toFixed(5)),
    centroid: center.map((value) => +value.toFixed(5)),
    contained,
    side: sideWaivedByAnatomy ? null : sideOk,
    sideWaivedByAnatomy,
    head,
  }
}

const buildResult = (id) => {
  const entry = coverageById.get(id)
  const availabilityEntry = availabilityById.get(id)
  // Oblique arytenoid fibres cross the midline, so a centroid-side test is not
  // anatomically valid; BP3D's side-labelled concept supplies laterality.
  const allowCrossingMidline = id.includes('oblique-arytenoid')
  const candidates = entry ? collectCandidates(entry) : []
  const verified = candidates.flatMap((candidate) => candidate.objects.map((object) => ({ candidate, mesh: verifyObject(entry, object, allowCrossingMidline) })))
  const acceptable = verified.filter(({ candidate, mesh }) => {
    if (!mesh.pass) return false
    if (entry?.laterality === 'unpaired') return candidate.identity === 'exact'
    if (candidate.identity !== 'side-specific-whole') return false
    return hasSide(candidate.name, entry.laterality)
  })
  const covered = coveredBy.get(id) ?? []
  const inRequired = coverage.incompleteIds.includes(id)
  const bp3dMeshVerified = acceptable.length > 0
  let status
  if (covered.length) status = 'already-delivered'
  else if (bp3dMeshVerified && inRequired) status = 'bp3d-mesh-verified'
  else if (!inRequired) status = 'outside-required-denominator'
  else if (candidates.length) status = 'ontology-only-no-usable-mesh'
  else status = 'no-bp3d-ontology-match'
  return {
    id,
    name: entry?.name ?? null,
    laterality: entry?.laterality ?? availabilityEntry?.laterality ?? null,
    subdivision: entry?.subdivision ?? null,
    designation: availabilityEntry?.designation ?? entry?.designation ?? null,
    inRequiredDenominator: inRequired,
    alreadyDeliveredBy: covered,
    bp3dMeshVerified,
    status,
    aliases: entry ? aliasesFor(entry) : [],
    candidates,
    meshVerifications: verified.map(({ candidate, mesh }) => ({
      fma: candidate.fma,
      bp: candidate.bp,
      conceptName: candidate.name,
      identity: candidate.identity,
      evidence: candidate.evidence,
      ...mesh,
    })),
    acceptableGeometry: acceptable.map(({ candidate, mesh }) => ({ fma: candidate.fma, bp: candidate.bp, conceptName: candidate.name, obj: mesh.obj, identity: candidate.identity, centroid: mesh.centroid, triangles: mesh.triangles })),
  }
}

const results = kiloUnmatched.map(buildResult)
// Required rows outside Kilo's absent list (for example the pinned-source
// part-proxy rows) are also checked so BP3D can replace an invalid proxy.
const extraIds = coverage.incompleteIds.filter((id) => !kiloUnmatched.includes(id))
const extraResults = extraIds.map(buildResult)

const report = {
  generatedBy: 'scripts/analyze-bp3d-unmatched.mjs',
  purpose: 'Independent BP3D 4.0 ontology + actual-mesh investigation of Kilo\'s 89 unmatched Head/Neck rows; evidence only, no runtime registration.',
  inputs: {
    kiloHandoff: `${kiloRoot}/docs/m3/bp3d-bot2-handoff.md`,
    kiloUnmatched: `${kiloRoot}/docs/m3/inventory/bp3d-headneck-matches.json`,
    cache: cache,
    ontologyTables: ['isa_parts_list_e.txt', 'isa_element_parts.txt', 'isa_inclusion_relation_list.txt', 'partof_parts_list_e.txt', 'partof_element_parts.txt', 'partof_inclusion_relation_list.txt'],
    ontologySha256: Object.fromEntries(['isa_parts_list_e.txt', 'isa_element_parts.txt', 'isa_inclusion_relation_list.txt', 'partof_parts_list_e.txt', 'partof_element_parts.txt', 'partof_inclusion_relation_list.txt'].map((file) => [file, sha256(path.join(cache, file))])),
  },
  alignment: {
    method: 'Kilo build-bp3d-palate-glb.mjs: full BP3D bounds center + uniform scale to app skeleton bounds, Z-up->Y-up',
    scale: +scale.toFixed(12),
    globalMin: gmin.map((value) => +value.toFixed(4)),
    globalMax: gmax.map((value) => +value.toFixed(4)),
    headMinY: +headMinY.toFixed(6),
  },
  totals: {
    investigated: results.length,
    bp3dMeshVerified: results.filter((result) => result.bp3dMeshVerified).length,
    newlyResolvable: results.filter((result) => result.bp3dMeshVerified && result.status === 'bp3d-mesh-verified').length,
    alreadyDelivered: results.filter((result) => result.alreadyDeliveredBy.length > 0).length,
    outsideRequiredDenominator: results.filter((result) => result.status === 'outside-required-denominator').length,
    ontologyOnlyNoUsableMesh: results.filter((result) => result.status === 'ontology-only-no-usable-mesh').length,
    noOntologyMatch: results.filter((result) => result.status === 'no-bp3d-ontology-match').length,
    extraRequiredOutsideKiloAbsent: extraResults.length,
    extraNewlyResolvable: extraResults.filter((result) => result.status === 'bp3d-mesh-verified').length,
  },
  results,
  extraRequiredResults: extraResults,
}
writeFileSync(path.join(repoRoot, 'docs/m3/inventory/bp3d-unmatched-analysis.json'), `${JSON.stringify(report, null, 2)}\n`)

const markdown = [
  '# BodyParts3D 4.0 investigation of the remaining 89 unmatched rows',
  '',
  `Generated by \`scripts/analyze-bp3d-unmatched.mjs\`. Alignment reuses Kilo's validated transform (scale ${report.alignment.scale}, head Y > ${report.alignment.headMinY}). No ontology hit is accepted without an actual mesh check.`,
  '',
  '| Measure | Count |',
  '|---|---:|',
  `| Investigated rows | ${report.totals.investigated} |`,
  `| BP3D mesh-verified rows (including duplicates) | ${report.totals.bp3dMeshVerified} |`,
  `| Newly resolvable required rows | ${report.totals.newlyResolvable} |`,
  `| Already delivered by Bot2/Kilo bundles | ${report.totals.alreadyDelivered} |`,
  `| Outside current required denominator | ${report.totals.outsideRequiredDenominator} |`,
  `| Ontology hit but no usable mesh | ${report.totals.ontologyOnlyNoUsableMesh} |`,
  `| No BP3D ontology match | ${report.totals.noOntologyMatch} |`,
  `| Extra required rows outside Kilo's absent list | ${report.totals.extraRequiredOutsideKiloAbsent} |`,
  `| Extra newly resolvable required rows | ${report.totals.extraNewlyResolvable} |`,
  '',
  '## Mesh-verified candidates',
  '',
  'Deduplicated by target ID below; the JSON retains the per-source rows and duplicate evidence.',
  '',
  ...[...new Map([...results, ...extraResults].filter((result) => result.bp3dMeshVerified).map((result) => [result.id, result])).values()].map((result) =>
    `- \`${result.id}\`: ${result.acceptableGeometry.filter((geometry, index, all) => all.findIndex((other) => other.obj === geometry.obj) === index).slice(0, 2).map((geometry) => `${geometry.conceptName} / ${geometry.obj} (${geometry.identity}, ${geometry.triangles} triangles, centroid ${geometry.centroid.join(',')})`).join('; ')}`),
  '',
  '## Still unresolved in the required denominator',
  '',
  ...[...new Map([...results, ...extraResults].filter((result) => result.inRequiredDenominator && !result.alreadyDeliveredBy.length && result.status !== 'bp3d-mesh-verified').map((result) => [result.id, result])).values()].map((result) => `- \`${result.id}\` — ${result.status}`),
  '',
]
writeFileSync(path.join(repoRoot, 'docs/m3/M3-BOT2-BP3D-UNMATCHED-ANALYSIS.md'), markdown.join('\n'))
console.log(JSON.stringify(report.totals, null, 2))
console.log('Newly resolvable:', [...results, ...extraResults].filter((result) => result.status === 'bp3d-mesh-verified').map((result) => result.id).join(', ') || 'none')
