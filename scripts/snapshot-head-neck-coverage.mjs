import { readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'

const evidence = name => readFileSync(new URL('../docs/m3/provenance/' + name, import.meta.url), 'utf8')
const inventory = evidence('head-neck-reference-inventory.md')
const amendment = evidence('head-neck-inventory-amendment.md')
const source = JSON.parse(evidence('zanatomy-fbx-inventory.json'))
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')
const rows = new Map()
const add = (group, name, inventoryReference, laterality = ['left', 'right'], part, designation = 'required') => {
  for (const side of laterality) {
    const suffix = part ? group + ':' + part + ':' + side : group + ':' + side
    const id = 'anatomy:muscle:' + suffix
    const parentId = part ? 'anatomy:muscle:' + group + ':' + side : null
    if (rows.has(id)) throw new Error('Duplicate required identity ' + id)
    rows.set(id, { id, name, laterality: side, subdivision: part ?? null, parentId, inventoryReference, designation })
  }
}
const table = section => section.split(/\r?\n/).filter(line => line.startsWith('| ')).map(line => line.split('|').slice(1,-1).map(value => value.trim()))
const base = table(inventory.split('### 5.1 ')[1].split('### 5.2 ')[0])
for (const [name, fma, classification] of base) {
  if (!classification.startsWith('Bilateral')) continue
  const aliases = { 'Scalenus anterior': 'anterior-scalene', 'Scalenus medius': 'middle-scalene', 'Scalenus posterior': 'posterior-scalene' }
  add(aliases[name] ?? slug(name), name, 'Bot1 §5.1 ' + fma, name === 'Orbicularis oris' ? ['unpaired'] : undefined)
}
const amendedRows = table(amendment.split('### 3.1 ')[1].split('### 3.6 ')[0])
for (const [rawName, ta2, , , disposition] of amendedRows) {
  if (disposition !== 'add as whole-muscle row' || ['Serratus posterior inferior','Serratus posterior superior','Sternalis','Transversus thoracis','Psoas minor'].includes(rawName)) continue
  const name = rawName.split(' / ')[0]
  add(slug(name), name, 'DR-031 TA2 ' + ta2, ['Levator glandulae thyroideae', 'Transverse arytenoid', 'Transversus menti'].includes(name) ? ['unpaired'] : undefined)
}
// Bot1.2 ee6b70c supersedes the inherited bilateral inventory rows with one
// anatomy-only unpaired midline identity. The retired side IDs remain migration
// aliases and are not curriculum rows.
for (const retiredId of ['anatomy:muscle:transversus-menti:left', 'anatomy:muscle:transversus-menti:right']) {
  rows.delete(retiredId)
}
rows.set('anatomy:muscle:transversus-menti:unpaired', {
  id: 'anatomy:muscle:transversus-menti:unpaired',
  name: 'Transversus menti',
  laterality: 'unpaired',
  subdivision: null,
  parentId: null,
  inventoryReference: 'DR-031 TA2 2077 — transversus menti muscle; Bot1.2 ee6b70c',
  designation: 'required',
})
for (const [name, fma] of table(inventory.split('### 5.2 ')[1].split('### 5.3 ')[0])) {
  if (['Levator scapulae','Iliocostalis cervicis','Longissimus cervicis','Spinalis capitis','Spinalis cervicis','Semispinalis cervicis'].includes(name)) {
    add(slug(name), name, 'Bot1 §5.2 ' + fma)
  }
}
for (const [parent, part, name, ta2, disposition, sides] of [
  ['lateral-pterygoid','superior','Superior head of lateral pterygoid',2110],
  ['lateral-pterygoid','inferior','Inferior head of lateral pterygoid',2111],
  ['medial-pterygoid','deep','Deep head of medial pterygoid',2114],
  ['medial-pterygoid','superficial','Superficial head of medial pterygoid',2115],
  ['sternocleidomastoid','sternal','Sternal head of sternocleidomastoid',2157],
  ['sternocleidomastoid','clavicular','Clavicular head of sternocleidomastoid',2158],
  ['masseter','superficial','Superficial masseter',2106],
  ['masseter','deep','Deep masseter',2107],
  ['orbicularis-oculi','orbital','Orbital part of orbicularis oculi',2070],
  ['orbicularis-oculi','palpebral','Palpebral part of orbicularis oculi',2067],
  ['orbicularis-oculi','ciliary','Ciliary bundle of orbicularis oculi',2068,'scope-review'],
  ['orbicularis-oculi','deep-palpebral','Deep palpebral part of orbicularis oculi',2069,'scope-review'],
  ['orbicularis-oris','marginal','Marginal part of orbicularis oris',2074,'scope-review',['unpaired']],
  ['orbicularis-oris','labial','Labial part of orbicularis oris',2075,'scope-review',['unpaired']],
  ['nasalis','transverse','Transverse part of nasalis',2063,'scope-review'],
  ['nasalis','alar','Alar part of nasalis',2064,'scope-review'],
  ['occipitofrontalis','frontal','Frontal belly of occipitofrontalis',null,'scope-review'],
  ['occipitofrontalis','occipital','Occipital belly of occipitofrontalis',null,'scope-review'],
  ['digastric','anterior','Anterior belly of digastric',2161,'scope-review'],
  ['digastric','posterior','Posterior belly of digastric',2163,'scope-review'],
  ['omohyoid','superior','Superior belly of omohyoid',2170,'scope-review'],
  ['omohyoid','inferior','Inferior belly of omohyoid',2172,'scope-review'],
]) add(parent, name, ta2 ? 'FIPAT TA2 ' + ta2 : 'Bot1 §5.1', sides, part, disposition)

// TA2 2068 (ciliary bundle) and TA2 2069 (deep palpebral part) are T3
// sub-parts of the palpebral part (TA2 2067), not peers of the whole muscle.
// Correct the generated nearest-parent field to the immediate named parent.
for (const side of ['left', 'right']) {
  for (const part of ['ciliary', 'deep-palpebral']) {
    rows.get(`anatomy:muscle:orbicularis-oculi:${part}:${side}`).parentId =
      `anatomy:muscle:orbicularis-oculi:palpebral:${side}`
  }
}

const server = await createServer({ configFile:false, logLevel:'silent', appType:'custom', server:{ middlewareMode:true,watch:null } })
try {
  const { muscleStructures } = await server.ssrLoadModule('/src/data/muscleAnatomy.ts')
  const { muscularProgressLessons } = await server.ssrLoadModule('/src/components/muscularCurriculumSource.ts')
  const { HEAD_NECK_LESSON_ID } = await server.ssrLoadModule('/src/data/headNeckCurriculum.ts')
  const { getMuscleFact, muscleFactFields } = await server.ssrLoadModule('/src/data/muscularFacts.ts')
  const head = muscularProgressLessons.find(lesson => lesson.id === HEAD_NECK_LESSON_ID)
  if (!head) throw new Error(`Missing singular lesson ${HEAD_NECK_LESSON_ID}`)
  const live = new Map(muscleStructures.map(structure => [structure.id, structure]))
  const entries = Array.from(rows.values(), row => {
    const structure = live.get(row.id)
    const geometry = structure?.meshAssociations.map(mesh => ({ url:mesh.url, node:mesh.nodePath })) ?? []
    const facts = Object.fromEntries(['location',...muscleFactFields].map(field => [
      field, structure ? (getMuscleFact(structure,field)?.references.map(reference => reference.url) ?? []) : [],
    ]))
    const lesson = head.ids.includes(row.id) ? HEAD_NECK_LESSON_ID : row.laterality === 'left' &&
      head.ids.includes(row.id.replace(/:left$/, ':right')) ? HEAD_NECK_LESSON_ID + '-bilateral-context' : null
    const group = row.id.split(':')[2].replaceAll('-','')
    const candidates = source.nodes.filter(node => node.type === 'Mesh' &&
      node.name.toLowerCase().replaceAll('_','').includes(group)).map(node => node.nodePath)
    const issues = []
    if (!geometry.length) issues.push('Missing independently registered geometry')
    if (Object.values(facts).some(sources => !sources.length)) issues.push('Missing sourced educational fields')
    if (!lesson) issues.push('Missing lesson assignment')
    return { ...row, geometry, pinnedSourceCandidates:candidates, facts, lesson, status: issues.length ? 'incomplete' : 'integrated', issues }
  })
  const required = entries.filter(row => row.designation === 'required' || row.designation === 'scope-review')
  const mapped = new Set(entries.map(row => row.id))
  const runtimeOutsideBasis = head.ids.filter(id => !mapped.has(id))
  const snapshot = JSON.stringify({
    basis: { bot1:'ccb37ba', amendment:'e50df5e', terminology:'https://fipat.library.dal.ca/wp-content/uploads/2020/09/FIPAT-TA2-Part-2.pdf' },
    denominatorStatus:'Comprehensive named-subdivision denominator: all enumerated required and scope-review identities are curriculum targets, including unresolved geometry-free rows. QA remains pending.',
    lateralityDiscrepancy:'Orbicularis oris is one midline sphincter per head-neck decisions; TA2 2074 and 2075 are named parts, not bilateral identities.',
    denominator:required.length,
    integrated:required.filter(row => row.status === 'integrated').length,
    incompleteIds:required.filter(row => row.status !== 'integrated').map(row => row.id),
    classificationBasis:{
      transversusMenti:'unpaired continuous midline band (Bot1.2 ee6b70c; TA2 2077; FMA:49080 canonical; FMA:49083/49084 retained only as legacy migration notes)',
      transverseArytenoid:'unpaired (TA2 2205; pinned unsuffixed midline source node; FMA right/left entries are a recorded convention conflict)',
      namedSubdivisions:'22 scope-review rows promoted to unresolved curriculum targets',
      geometryPolicy:'no legitimate identity excluded for missing geometry; no synthetic substitutes',
    },
    runtimeOutsideBasis,
    entries,
  }, null, 2) + '\n'
  if (process.argv.includes('--stdout')) process.stdout.write(snapshot)
  else writeFileSync('docs/m3/inventory/head-neck-coverage.json', snapshot)
} finally {
  await server.close()
}
