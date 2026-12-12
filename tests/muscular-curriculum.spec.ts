import { expect, test } from '@playwright/test'
import { createAnatomyId, structures, type AnatomyStructure } from '../src/data/anatomy'
import { getStructureLearningContent } from '../src/data/learningContent'
import { getMuscularLearningContent } from '../src/data/muscularLearningContent'
import {
  MUSCULAR_APP_GUIDANCE,
  MUSCULAR_DIAGRAM_REFS,
  MUSCULAR_LESSONS,
  MUSCULAR_LESSONS_BY_ID,
  MUSCULAR_SOURCES,
  MUSCULAR_STRUCTURES,
  getAllMuscularStructureIds,
  getMuscularLessonContent,
  getMuscularStructureContent,
} from '../src/data/muscularCurriculum'

const EXPECTED_IDS = [
  'anatomy:muscle:pectoralis-major:left',
  'anatomy:muscle:pectoralis-major:right',
  'anatomy:muscle:latissimus-dorsi:left',
  'anatomy:muscle:latissimus-dorsi:right',
  'anatomy:muscle:deltoid:left',
  'anatomy:muscle:deltoid:right',
  'anatomy:muscle:trapezius:left',
  'anatomy:muscle:trapezius:right',
  'anatomy:muscle:supraspinatus:left',
  'anatomy:muscle:supraspinatus:right',
  'anatomy:muscle:infraspinatus:left',
  'anatomy:muscle:infraspinatus:right',
  'anatomy:muscle:teres-minor:left',
  'anatomy:muscle:teres-minor:right',
  'anatomy:muscle:subscapularis:left',
  'anatomy:muscle:subscapularis:right',
  'anatomy:muscle:serratus-anterior:left',
  'anatomy:muscle:serratus-anterior:right',
  'anatomy:muscle:biceps-brachii:left',
  'anatomy:muscle:biceps-brachii:right',
  'anatomy:muscle:triceps-brachii:left',
  'anatomy:muscle:triceps-brachii:right',
  'anatomy:muscle:rectus-abdominis:left',
  'anatomy:muscle:rectus-abdominis:right',
  'anatomy:muscle:external-oblique:left',
  'anatomy:muscle:external-oblique:right',
] as const

const REQUIRED_CONCEPTS = [
  ['skeletal-muscle-organization', 'organization'],
  ['fascicle-fiber-myofibril-sarcomere', 'sarcomere'],
  ['actin-myosin', 'actin'],
  ['atp-and-contraction', 'atp'],
  ['neuromuscular-activation', 'neuromuscular'],
  ['motor-units', 'motor unit'],
  ['origins-insertions-actions', 'insertion'],
] as const

function muscleFixture(id: string, laterality: 'left' | 'right'): AnatomyStructure {
  return {
    id: createAnatomyId(id),
    name: id,
    system: 'Muscular system',
    region: '',
    laterality,
    meshAssociations: [],
  } as AnatomyStructure
}

test('frozen lesson interface and chapter keying are intact', () => {
  expect(MUSCULAR_LESSONS.length).toBeGreaterThan(0)
  for (const lesson of MUSCULAR_LESSONS) {
    expect(typeof lesson.lessonId).toBe('string')
    expect(lesson.chapterId).toBe(2)
    expect(lesson.challengeType).toBe('identification')
    expect(lesson.objectives.length).toBeGreaterThan(0)
    expect(lesson.practicePrompt.length).toBeGreaterThan(10)
    expect(lesson.conceptSections.length).toBeGreaterThan(0)
    expect(getMuscularLessonContent(lesson.lessonId)).toBe(lesson)
  }
  expect(new Set(MUSCULAR_LESSONS.map(lesson => lesson.lessonId)).size).toBe(MUSCULAR_LESSONS.length)
  expect(Object.keys(MUSCULAR_LESSONS_BY_ID).sort()).toEqual(MUSCULAR_LESSONS.map(lesson => lesson.lessonId).sort())
})

test('intro provides exactly the seven required sourced concepts', () => {
  const intro = getMuscularLessonContent('muscular-intro')
  expect(intro).toBeTruthy()
  expect(intro!.conceptSections.map(section => section.id)).toEqual(REQUIRED_CONCEPTS.map(([id]) => id))

  for (const [id, term] of REQUIRED_CONCEPTS) {
    const section = intro!.conceptSections.find(candidate => candidate.id === id)
    expect(section, `${id} missing`).toBeTruthy()
    expect(section!.body.length).toBeGreaterThan(0)
    expect(section!.sourceIds.length).toBeGreaterThan(0)
    expect(`${section!.title} ${section!.body.join(' ')}`.toLowerCase()).toContain(term)
  }
})

test('coverage is exactly 13 paired parents with no subdivisions or stray IDs', () => {
  const ids = [...getAllMuscularStructureIds()]
  expect(ids.slice().sort()).toEqual([...EXPECTED_IDS].sort())
  expect(MUSCULAR_STRUCTURES).toHaveLength(26)
  expect(new Set(ids).size).toBe(26)
  expect(new Set(MUSCULAR_STRUCTURES.map(structure => structure.fmaId)).size).toBe(26)

  for (const id of ids) {
    expect(id).toMatch(/^anatomy:muscle:[a-z]+(?:-[a-z]+)*:(left|right)$/)
    expect(getMuscularStructureContent(id)).toBeTruthy()
  }

  const lessonIds = MUSCULAR_LESSONS.flatMap(lesson => [...lesson.structureIds])
  expect(lessonIds.slice().sort()).toEqual([...EXPECTED_IDS].sort())
  expect(new Set(lessonIds).size).toBe(26)
})

test('all 26 structures have sourced, reviewed per-fact content', () => {
  const sourceIds = new Set(MUSCULAR_SOURCES.map(source => source.id))
  for (const structure of MUSCULAR_STRUCTURES) {
    expect(structure.facts.map(fact => fact.id)).toEqual([
      `${structure.groupId}:${structure.laterality}:identity`,
      `${structure.groupId}:${structure.laterality}:location`,
      `${structure.groupId}:${structure.laterality}:origin`,
      `${structure.groupId}:${structure.laterality}:insertion`,
      `${structure.groupId}:${structure.laterality}:actions`,
      `${structure.groupId}:${structure.laterality}:innervation`,
      `${structure.groupId}:${structure.laterality}:common-confusion`,
    ])

    for (const fact of structure.facts) {
      expect(fact.body.length).toBeGreaterThan(10)
      expect(fact.sourceIds.length).toBeGreaterThan(0)
      for (const sourceId of fact.sourceIds) expect(sourceIds.has(sourceId)).toBe(true)
    }

    const content = getMuscularLearningContent(structure.anatomyId)
    expect(content, `${structure.anatomyId} adapter content`).toBeTruthy()
    expect(content!.reviewed).toBe(true)
    expect(content!.sourceIds!.length).toBeGreaterThan(0)
    expect(content!.conceptSections!.length).toBe(structure.facts.length)
  }
})

test('source register is unique, HTTPS, namespaced, and covers every displayed fact', () => {
  const sourceIds = MUSCULAR_SOURCES.map(source => source.id)
  expect(new Set(sourceIds).size).toBe(sourceIds.length)
  expect(new Set(MUSCULAR_SOURCES.map(source => `${source.register}:${source.nativeId}`)).size).toBe(MUSCULAR_SOURCES.length)

  for (const source of MUSCULAR_SOURCES) {
    expect(source.id).toMatch(/^(ANATOMY|GRAPHICS)-S\d+$/)
    expect(source.url).toMatch(/^https:\/\//)
    expect(source.title.length).toBeGreaterThan(5)
  }

  const registered = new Set(sourceIds)
  for (const lesson of MUSCULAR_LESSONS) {
    for (const section of lesson.conceptSections) {
      expect(section.body.length).toBeGreaterThan(0)
      expect(section.sourceIds.length).toBeGreaterThan(0)
      for (const sourceId of section.sourceIds) expect(registered.has(sourceId)).toBe(true)
    }
  }
})

test('every diagramRef resolves to a reviewed Bot7 staged manifest path', () => {
  const stagedPaths = new Set(MUSCULAR_DIAGRAM_REFS)
  expect(MUSCULAR_DIAGRAM_REFS.length).toBe(16)
  expect(stagedPaths.size).toBe(16)
  for (const path of stagedPaths) expect(path).toMatch(/^muscular\/[a-z-]+\.svg$/)

  for (const lesson of MUSCULAR_LESSONS) {
    expect(new Set(lesson.diagramRefs).size).toBe(lesson.diagramRefs.length)
    for (const ref of lesson.diagramRefs) expect(stagedPaths.has(ref), `${lesson.lessonId} missing ${ref}`).toBe(true)
  }
})

test('app guidance is separate from textbook facts', () => {
  expect(MUSCULAR_APP_GUIDANCE.map(guidance => guidance.lessonId)).toEqual(MUSCULAR_LESSONS.map(lesson => lesson.lessonId))
  for (const guidance of MUSCULAR_APP_GUIDANCE) {
    expect(Object.keys(guidance)).not.toContain('sourceIds')
    expect(Object.keys(guidance)).not.toContain('conceptSections')
    expect(guidance.completionPrompt.length).toBeGreaterThan(5)
  }
})

test('getStructureLearningContent adapter is additive and never replaces skeletal curriculum', () => {
  const frontal = structures.find(structure => structure.id === 'anatomy:bone:frontal')
  expect(frontal).toBeTruthy()
  const skeletal = getStructureLearningContent(frontal!)
  expect(skeletal.learningObjective).toBe('Identify the frontal bone as the forehead bone forming the anterior cranial vault and superior orbit.')
  expect(skeletal.sourceIds).toBeUndefined()
  expect(skeletal.conceptSections).toBeUndefined()

  for (const id of EXPECTED_IDS) {
    const side = id.endsWith(':left') ? 'left' : 'right'
    const content = getStructureLearningContent(muscleFixture(id, side))
    expect(content.reviewed).toBe(true)
    expect(content.sourceIds!.length).toBeGreaterThan(0)
    expect(content.conceptSections!.length).toBeGreaterThan(0)
  }
})

test('unreviewed muscle IDs receive no fabricated fallback anatomy', () => {
  const content = getStructureLearningContent(muscleFixture('anatomy:muscle:unreviewed:left', 'left'))
  expect(content.reviewed).toBe(false)
  expect(content.sourceIds).toEqual([])
  expect(content.conceptSections).toEqual([])
  expect(content.learningObjective).toContain('No reviewed')
  expect(content.identificationCue).toContain('Do not infer')
})
