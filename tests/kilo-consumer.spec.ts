import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import {
  deriveChapter2LessonList,
  formatLessonTitle,
  formatMuscularDiagramUrl,
  getDiagramUrls,
  getLessonById,
  resolveCompletionPrompt,
  resolveLessonLayer,
  resolveLessonStructureIds,
  resolveMuscularCurriculumModule,
  resolveSources,
} from '../src/data/muscularCurriculumBridge'

function source(relativePath: string): string {
  return readFileSync(new URL(relativePath, import.meta.url), 'utf8')
}

const fixtureLesson = {
  lessonId: 'fixture-topic',
  chapterId: 2,
  objectives: ['Objective from curriculum'],
  conceptSections: [{
    id: 'fixture-section',
    title: 'Section from curriculum',
    body: ['Body from curriculum'],
    sourceIds: ['GRAPHICS-FIXTURE'],
  }],
  structureIds: [],
  practicePrompt: 'Prompt from curriculum',
  challengeType: 'identification',
  diagramRefs: ['muscular/example.svg', 'muscular/example.svg', '/forbidden.svg'],
} as const

const fixture = resolveMuscularCurriculumModule({
  '../data/muscularCurriculum.ts': {
    MUSCULAR_LESSONS: [fixtureLesson, { ...fixtureLesson, lessonId: 'wrong-chapter', chapterId: 1 }],
    MUSCULAR_APP_GUIDANCE: [{ lessonId: fixtureLesson.lessonId, completionPrompt: 'Prompt from curriculum' }],
    MUSCULAR_STRUCTURES: [{ anatomyId: 'anatomy:muscle:fixture:left' }],
    getMuscularLessonContent: (lessonId: string) => lessonId === fixtureLesson.lessonId ? fixtureLesson : undefined,
    getAllMuscularStructureIds: () => ['anatomy:muscle:fixture:left'],
    getMuscularSource: (id: string) => id === 'GRAPHICS-FIXTURE' ? {
      id,
      nativeId: 'FIXTURE',
      register: 'BOT7-STAGED-MANIFEST',
      title: 'Registered fixture source',
      url: 'https://example.test/source',
      publisher: 'Fixture register',
    } : undefined,
  },
})

test('curriculum adapter resolves optional module shape and degrades when absent', () => {
  expect(resolveMuscularCurriculumModule({})).toBeUndefined()
  expect(resolveMuscularCurriculumModule({
    '../data/muscularCurriculum.ts': { MUSCULAR_LESSONS: [] },
  })).toBeUndefined()
  expect(fixture).toBeTruthy()

  const globSource = source('../src/components/muscularCurriculumSource.ts')
  expect(globSource).toContain("import.meta.glob<unknown>('../data/muscularCurriculum.ts', { eager: true })")
  expect(source('../src/data/muscularCurriculumBridge.ts')).not.toContain('import.meta.glob')
})

test('lesson-by-id integrity comes from the curriculum adapter', () => {
  expect(getLessonById(fixture, fixtureLesson.lessonId)).toBe(fixtureLesson)
  expect(getLessonById(fixture, 'unknown')).toBeUndefined()
  expect(getLessonById(undefined, fixtureLesson.lessonId)).toBeUndefined()
  expect(formatLessonTitle(fixtureLesson.lessonId)).toBe('Fixture Topic')
})

test('chapter 2 lesson list derivation uses only chapter-2 curriculum records', () => {
  expect(deriveChapter2LessonList(undefined)).toEqual([])
  const lessons = deriveChapter2LessonList(fixture)
  expect(lessons.map(lesson => lesson.lessonId)).toEqual([fixtureLesson.lessonId])
  expect(lessons.every(lesson => lesson.chapterId === 2)).toBe(true)
})

test('lesson targets never fall back to skeletal structures', () => {
  expect(resolveLessonStructureIds(fixture, fixtureLesson)).toEqual(['anatomy:muscle:fixture:left'])
  const withoutRegistered = { ...fixtureLesson, structureIds: [] }
  expect(resolveLessonStructureIds(undefined, withoutRegistered)).toEqual([])
})

test('diagramRef formatting is a strict relative-path prefix operation', () => {
  expect(formatMuscularDiagramUrl('muscular/example.svg')).toBe('/assets/curriculum/muscular/example.svg')
  expect(formatMuscularDiagramUrl('./muscular/example.svg')).toBe('/assets/curriculum/muscular/example.svg')
  expect(formatMuscularDiagramUrl('/muscular/example.svg')).toBeUndefined()
  expect(formatMuscularDiagramUrl('muscular/../example.svg')).toBeUndefined()
  expect(formatMuscularDiagramUrl('muscular\\example.svg')).toBeUndefined()
  expect(formatMuscularDiagramUrl('https://example.test/example.svg')).toBeUndefined()
  expect(getDiagramUrls(fixtureLesson)).toEqual(['/assets/curriculum/muscular/example.svg'])
})

test('source metadata is resolved only through getMuscularSource', () => {
  const resolved = resolveSources(fixture, fixtureLesson.conceptSections)
  expect(resolved.map(item => item.id)).toEqual(['GRAPHICS-FIXTURE'])
  expect(resolveSources(undefined, fixtureLesson.conceptSections)).toEqual([])
  expect(resolveCompletionPrompt(fixture, fixtureLesson.lessonId)).toBe('Prompt from curriculum')
})

test('layer selection is skeletal by default and muscular for chapter 2', () => {
  expect(resolveLessonLayer(1)).toBe('skeleton')
  expect(resolveLessonLayer(3)).toBe('skeleton')
  expect(resolveLessonLayer(2)).toBe('muscular')
  expect(resolveLessonLayer(2, true)).toBe('both')
  const wrapper = source('../src/components/LayeredViewport.tsx')
  expect(wrapper).toContain('layer={layer}')
  expect(wrapper).not.toContain('data-muscular')
})

test('App lazy-loads the entire chapter 2 path away from the title entry', () => {
  const app = source('../src/App.tsx')
  expect(app).toContain("const MuscularLessonList = lazy(() => import('./components/MuscularLessonList'))")
  expect(app).toContain("const MuscularLessonView = lazy(() => import('./components/MuscularLessonView'))")
  expect(app).not.toMatch(/^import\s+MuscularLesson(?:List|View)\s+from/m)
  expect(app).not.toContain("from './components/LessonView'")
  expect(app).not.toContain("from './components/Viewport'")
  expect(app).not.toContain("from './components/muscularCurriculumSource'")
  expect(app).not.toMatch(/from ['"](?:three|@react-three\/[^'"]+)['"]/)
  expect(app.match(/<Suspense/g)).toHaveLength(3)

  expect(source('../src/components/MuscularLessonList.tsx')).toContain("from './muscularCurriculumSource'")
  const lessonViewSource = source('../src/components/MuscularLessonView.tsx')
  expect(lessonViewSource).toContain("from './muscularCurriculumSource'")
  expect(lessonViewSource).toContain("from './LessonView'")
})

test('Bot4 layer is controlled through the muscular lesson viewport contract', () => {
  const lessonView = source('../src/components/LessonView.tsx')
  expect(lessonView).toContain("useState<AnatomyLayer>(lessonContent?.layer ?? 'muscular')")
  expect(lessonView).toContain('if (lessonContent?.layer) setMuscularLayer(lessonContent.layer)')
  expect(lessonView).toContain('const viewportLayerProps = lessonContent ? { layer: muscularLayer, onLayerChange: setMuscularLayer } : {}')
  expect(lessonView).not.toContain('{ layer: lessonContent.layer }')

  const wrapper = source('../src/components/LayeredViewport.tsx')
  expect(wrapper).toContain('onLayerChange?: (layer: AnatomyLayer) => void')
  expect(wrapper).toContain('onLayerChange={onLayerChange}')
  expect(wrapper).not.toContain('data-muscular')
})

test('App and LessonView contain no hardcoded anatomy content or diagram paths', () => {
  const patchedFiles = [
    '../src/App.tsx',
    '../src/components/LessonView.tsx',
    '../src/components/MuscularLessonList.tsx',
    '../src/components/MuscularLesson.css',
    '../src/styles.css',
  ]
  for (const relativePath of patchedFiles) {
    expect(source(relativePath), relativePath).not.toMatch(/anatomy:muscle|muscular-intro|pectoralis|deltoid|trapezius/i)
  }
  // The frozen stylesheet already owns non-muscular curriculum art; this patch
  // must not introduce a curriculum path into its own consumer files.
  for (const relativePath of patchedFiles.filter(path => path !== '../src/styles.css')) {
    expect(source(relativePath), relativePath).not.toContain('/assets/curriculum/')
  }
})

test('chapter 1 identity and direct identification semantics are preserved', () => {
  const app = source('../src/App.tsx')
  expect(app).toContain("const SkeletalChallenge = lazy(() => import('./components/SkullChallenge'))")
  expect(app).toContain("if (id === 1) setView('chapter-lessons')")
  expect(app).toContain('<SkeletalChallenge key={lessonId} lessonId={lessonId} onReturn={() => setView(\'chapter-lessons\')}/>')
  expect(app).toContain("<TerminalOpening onEnter={() => setView('chapter-grid')} />")
  const opening = source('../src/components/TerminalOpening.tsx')
  expect(opening.match(/className="terminal-command"/g)).toHaveLength(1)
  expect(opening).not.toContain('/assets/visual/title-skull.webp')
  expect(app).not.toContain('Atlas')

  const chapterGrid = source('../src/components/ChapterGrid.tsx')
  expect(chapterGrid).toContain('const available = chapter.id === 1 || chapter.id === 2')

  const lessonView = source('../src/components/LessonView.tsx')
  expect(lessonView).toContain('completeChallengeSession(')
  expect(lessonView).toContain('recordAttempt(')
  expect(lessonView).toContain('accuracy: total > 0 ? correct / total : 0')
  expect(lessonView).toContain('durationMs')
  expect(source('../src/progress.ts')).toContain('const STORAGE_KEY = PROGRESS_STORAGE_KEY')
  expect(source('../src/muscularProgress.ts')).toContain("const PROGRESS_STORAGE_KEY = 'an-atomized-progress'")
})

test('scoped Playwright config has no server, browser, or port binding', () => {
  const config = source('../playwright.kilo.config.ts')
  expect(config).toContain("testMatch: '**/kilo-consumer.spec.ts'")
  expect(config).not.toMatch(/webServer|baseURL|strictPort|4173/i)
  expect(config).not.toMatch(/\bport\s*:/i)
})
