import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const server = await createServer({
  logLevel: 'silent',
  appType: 'custom',
  server: { middlewareMode: true, watch: null },
})

globalThis.window = { location: { search: '?preview=all' } }
Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null } })

try {
  const { default: MuscularLessonList } = await server.ssrLoadModule('/src/components/MuscularLessonList.tsx')

  const lessons = renderToStaticMarkup(createElement(MuscularLessonList, {
    onOpenLesson() {}, onBack() {},
  }))
  assert.match(lessons, /Muscular Atlas/, 'the muscular lesson list offers an atlas entry point')

  delete globalThis.window
  const { default: MuscularAtlas } = await server.ssrLoadModule('/src/components/MuscularAtlas.tsx')
  const { muscularAtlasEntries, matchesMuscularAtlasQuery } = await server.ssrLoadModule('/src/components/muscularAtlasSource.ts')
  const { muscularProgressLessons } = await server.ssrLoadModule('/src/components/muscularCurriculumSource.ts')

  const atlas = renderToStaticMarkup(createElement(MuscularAtlas, { onBack() {} }))
  assert.match(atlas, /Muscular Atlas/)
  assert.match(atlas, /Back to lessons/)
  assert.match(atlas, /Search muscles/)
  assert.match(atlas, /Pectoralis major/)
  assert.match(atlas, /Inferior longitudinal lingual muscle/)

  const studyOnly = muscularAtlasEntries.filter(entry => entry.kind === 'reference')
  const playable = new Set(muscularProgressLessons.flatMap(lesson => lesson.ids))
  const modelEntries = muscularAtlasEntries.filter(entry => entry.kind === 'model')
  const { muscleStructures } = await server.ssrLoadModule('/src/data/muscleAnatomy.ts')
  assert.deepEqual(modelEntries.map(entry => entry.id).sort(),
    muscleStructures.filter(structure => structure.selectable && structure.meshAssociations.length).map(structure => structure.id).sort())
  for (const region of ['Head and Neck', 'Arm', 'Torso', 'Leg', 'Hands', 'Feet']) {
    assert.ok(modelEntries.some(entry => entry.region === region), region + ' has an atlas model')
  }
  assert.equal(new Set(muscularAtlasEntries.map(entry => entry.id)).size, muscularAtlasEntries.length)
  for (const entry of modelEntries) {
    assert.ok(entry.structure.meshAssociations.length, entry.id + ' has a model')
  }

  for (const id of [
    'superior-longitudinal-muscle-of-tongue', 'inferior-longitudinal-muscle-of-tongue',
    'transverse-muscle-of-tongue', 'vertical-muscle-of-tongue',
  ]) {
    const entry = studyOnly.find(item => item.id === id)
    assert.ok(entry, id + ' has a study record')
    assert.ok(entry.facts.innervation.includes('Hypoglossal'))
    assert.deepEqual(entry.identityIds, ['left', 'right'].map(side => 'anatomy:muscle:' + id + ':' + side))
  }
  assert.ok(studyOnly.some(entry => entry.id === 'internal-oblique'))
  const tongue = studyOnly.find(entry => entry.id === 'superior-longitudinal-muscle-of-tongue')
  assert.ok(matchesMuscularAtlasQuery(tongue, 'superior longitudinal muscle of tongue'))
  for (const id of ['helicis-major', 'helicis-minor', 'tragicus', 'antitragicus',
    'transverse-muscle-of-auricle', 'oblique-muscle-of-auricle']) {
    const ear = studyOnly.find(entry => entry.id === id)
    assert.ok(ear?.facts.innervation.includes('facial nerve'), id + ' has sourced motor innervation')
  }
  assert.ok(studyOnly.some(entry => entry.id === 'plantaris'))
  for (const entry of studyOnly) {
    assert.ok(entry.sources.every(source => source.url.startsWith('https://')))
    assert.ok(entry.sources.length >= 2, entry.id + ' links nomenclature and anatomy')
    assert.ok(Object.values(entry.facts).every(value => value.trim()))
    assert.ok(entry.identityIds.every(id => !playable.has(id)), entry.id + ' is never graded')
  }

  const {
    loadMuscularAssets, getMuscularAssociationRecords, disposeMuscularAssetState, clearMuscularAssetCache,
  } = await server.ssrLoadModule('/src/components/muscularViewer.ts')
  const groups = new Map()
  for (const record of getMuscularAssociationRecords()) {
    const url = record.association.url
    if (!groups.has(url)) groups.set(url, [])
    groups.get(url).push(record)
  }
  let fetchedBytes = 0
  let largestBundle = 0
  let associations = 0
  for (const [url, records] of groups) {
    const bytes = await readFile('public' + url)
    fetchedBytes += bytes.byteLength
    largestBundle = Math.max(largestBundle, bytes.byteLength)
    const state = await loadMuscularAssets(new AbortController().signal, {
      records,
      fetch: async requested => {
        assert.equal(requested, url)
        return new Response(bytes, { headers: { 'content-type': 'model/gltf-binary' } })
      },
    })
    assert.equal(state.status, 'ready', url + ': ' + (state.message ?? ''))
    for (const { association } of records) {
      assert.ok(state.meshesBySourceMeshId.has(association.sourceMeshId), association.sourceMeshId)
      associations += 1
    }
    disposeMuscularAssetState(state)
    clearMuscularAssetCache()
  }

  console.log(JSON.stringify({ bundles: groups.size, associations, fetchedBytes, largestBundle }))
  console.log('Muscular Atlas entry point and data verified for ' + modelEntries.length + ' models and ' +
    studyOnly.length + ' source-backed study records.')
} finally {
  await server.close()
}

