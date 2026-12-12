import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { createServer } from 'vite'

const args = process.argv.slice(2)
const requireAllLessons = args.includes('--require-all-lessons')
const paths = args.filter(arg => arg !== '--require-all-lessons')
if (paths.length > 1 || paths.some(arg => arg.startsWith('--'))) {
  throw new Error('Usage: node scripts/snapshot-m3-coverage.mjs [output path] [--require-all-lessons]')
}
const outputPath = paths[0] ?? 'docs/m3/runtime-coverage.json'
const fipatPart2Sources = new Set([
  'https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf',
  'https://fipat.library.dal.ca/wp-content/uploads/2020/09/FIPAT-TA2-Part-2.pdf',
])

const server = await createServer({
  configFile: false,
  logLevel: 'silent',
  appType: 'custom',
  server: { middlewareMode: true, watch: null },
})

try {
  const { muscleStructures, muscleStructuresById } = await server.ssrLoadModule('/src/data/muscleAnatomy.ts')
  const { muscularCurriculum, muscularProgressLessons } = await server.ssrLoadModule('/src/components/muscularCurriculumSource.ts')
  const { HEAD_NECK_LESSON_ID, HEAD_NECK_REQUIRED_COUNT } = await server.ssrLoadModule('/src/data/headNeckCurriculum.ts')
  const { getMuscleFact, muscleFactFields } = await server.ssrLoadModule('/src/data/muscularFacts.ts')
  const records = muscleStructures.map(structure => ({
    id: structure.id,
    name: structure.name,
    role: structure.subdivisionRole ?? 'whole',
    laterality: structure.laterality,
    parentId: structure.parentId ?? null,
    ontologyIds: structure.externalIds ?? [],
    ta2NameCitations: [...new Set((structure.references ?? []).flatMap(reference => {
      if (reference.reviewStatus !== 'reviewed') return []
      const term = /^FIPAT TA2 · (\d{4})$/.exec(reference.title)?.[1]
      if (!term) return []
      const url = new URL(reference.url)
      return url.origin === 'https://ta2viewer.openanatomy.org' || fipatPart2Sources.has(url.href)
        ? [Number(term)] : []
    }))].sort((a, b) => a - b),
    facts: Object.fromEntries(['location', ...muscleFactFields].map(field => [
      field, getMuscleFact(structure, field)?.references.map(source => source.url) ?? [],
    ])),
    geometry: structure.meshAssociations.map(({ url, nodePath, runtimeSha256 }) => ({ url, nodePath, runtimeSha256 })),
    lessons: muscularProgressLessons.filter(lesson => lesson.ids.includes(structure.id)).map(lesson => lesson.id),
    advancedCoverage: [],
    independentReleaseQA: 'pending',
  }))

  const playable = records.filter(record => record.laterality !== 'left')
  const missing = playable.filter(record => record.lessons.length === 0 || record.geometry.length === 0 ||
    Object.values(record.facts).some(sources => sources.length === 0))
  // These two regional shells predate the singular head/neck lesson and have no
  // reviewed runtime structures; they are recorded, not silently dropped.
  const preexistingEmptyLessons = ['hands', 'feet']
  const unavailableLessons = muscularProgressLessons.filter(lesson => !lesson.ids.length).map(lesson => lesson.id)
  const unresolvedEmptyLessons = unavailableLessons.filter(id => !preexistingEmptyLessons.includes(id))
  const runtimeMeshes = new Set(records.flatMap(record =>
    record.geometry.map(mesh => JSON.stringify([mesh.url, mesh.nodePath]))))
  const assignedTargets = muscularProgressLessons.flatMap(lesson => lesson.ids)
  const lessonAssignments = new Map()
  for (const id of assignedTargets) lessonAssignments.set(id, (lessonAssignments.get(id) ?? 0) + 1)
  const repeatedTargets = [...lessonAssignments]
    .filter(([, count]) => count > 1)
    .map(([id, count]) => ({ id, count }))
  const headNeckLesson = muscularCurriculum.MUSCULAR_LESSONS.find(lesson => lesson.lessonId === HEAD_NECK_LESSON_ID)
  const headNeckProgress = muscularProgressLessons.find(lesson => lesson.id === HEAD_NECK_LESSON_ID)
  const snapshot = {
    status: 'implemented-runtime-only',
    comprehensiveDenominator: null,
    unresolvedInventory: 'docs/m3/inventory',
    currentRuntimeCount: playable.length,
    registeredIdentityCount: records.length,
    uniqueMeshNodes: runtimeMeshes.size,
    sourcedPlayableRecords: playable.filter(record => Object.values(record.facts).every(sources => sources.length > 0)).length,
    lessonCount: muscularProgressLessons.length,
    identificationAssignments: assignedTargets.length,
    advancedItemCount: 0,
    repeatedTargets,
    assessmentSide: 'right and unpaired',
    missingRuntimeCoverage: missing.map(record => record.id),
    unavailableLessons,
    preexistingEmptyLessons: unavailableLessons.filter(id => preexistingEmptyLessons.includes(id)),
    unresolvedEmptyLessons,
    headNeckLessonId: HEAD_NECK_LESSON_ID,
    headNeckCurriculumTargets: headNeckLesson?.structureIds.length ?? 0,
    headNeckExpectedTargets: HEAD_NECK_REQUIRED_COUNT,
    headNeckPlayableTargets: headNeckProgress?.ids.length ?? 0,
    records,
  }
  const lessonMembershipIssues = []
  if (requireAllLessons) {
    const expectedLessonIds = [HEAD_NECK_LESSON_ID, 'arm', 'torso', 'leg', 'hands', 'feet']
    const availableIds = new Set(muscularProgressLessons.filter(lesson => lesson.ids.length).map(lesson => lesson.id))
    for (const id of expectedLessonIds) {
      if (!availableIds.has(id)) lessonMembershipIssues.push({ lessonId: id, reason: 'no scored targets' })
    }
    const catalogMembership = new Map()
    for (const lesson of muscularCurriculum.MUSCULAR_LESSONS) {
      for (const id of lesson.structureIds) {
        const memberships = catalogMembership.get(id) ?? []
        memberships.push(lesson.lessonId)
        catalogMembership.set(id, memberships)
      }
    }
    for (const record of records) {
      const actualMembership = catalogMembership.get(record.id) ?? []
      const lessonId = actualMembership[0]
      const shouldBeScored = lessonId === HEAD_NECK_LESSON_ID || record.laterality !== 'left'
      const scoredAsExpected = shouldBeScored
        ? record.lessons.length === 1 && record.lessons[0] === lessonId
        : record.lessons.length === 0
      if (!muscleStructuresById.get(record.id)?.selectable || !record.geometry.length ||
          Object.values(record.facts).some(sources => sources.length === 0)) {
        lessonMembershipIssues.push({ id: record.id, reason: 'missing selection, geometry or sourced facts' })
      }
      if (actualMembership.length !== 1 || !availableIds.has(lessonId)) {
        lessonMembershipIssues.push({ id: record.id, reason: 'expected membership in one populated lesson', actualMembership })
      } else if (!scoredAsExpected) {
        lessonMembershipIssues.push({ id: record.id, reason: 'scored membership disagrees with the lesson or side', scoredLessons: record.lessons })
      }
    }
    snapshot.lessonMembershipIssues = lessonMembershipIssues
  }
  mkdirSync(dirname(outputPath), { recursive: true })
  writeFileSync(outputPath, `${JSON.stringify(snapshot, null, 2)}\n`)
  console.log(JSON.stringify({
    outputPath,
    currentRuntimeCount: snapshot.currentRuntimeCount,
    registeredIdentityCount: snapshot.registeredIdentityCount,
    headNeckCurriculumTargets: snapshot.headNeckCurriculumTargets,
    headNeckPlayableTargets: snapshot.headNeckPlayableTargets,
    missingRuntimeCoverage: snapshot.missingRuntimeCoverage.length,
    unavailableLessons: snapshot.unavailableLessons.length,
    unresolvedEmptyLessons: snapshot.unresolvedEmptyLessons.length,
    repeatedTargets: snapshot.repeatedTargets.length,
    ...(requireAllLessons ? { lessonMembershipIssues: lessonMembershipIssues.length } : {}),
  }, null, 2))
  if (missing.length || unresolvedEmptyLessons.length || repeatedTargets.length || lessonMembershipIssues.length ||
      snapshot.headNeckCurriculumTargets !== HEAD_NECK_REQUIRED_COUNT) process.exitCode = 1
} finally {
  await server.close()
}
