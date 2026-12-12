import type { AnatomyId } from './anatomy'

/**
 * Kilo's dependency-inversion boundary for Bot3's curriculum.
 *
 * This module is intentionally free of Vite APIs so it can be proven with
 * module-level tests. A Vite-only file supplies eager glob results at runtime;
 * when Bot3's file is absent, every helper below degrades to an empty result
 * rather than inventing anatomy content.
 */

export type AnatomyLayer = 'skeleton' | 'muscular' | 'both'

export type MuscularConceptSection = {
  readonly id: string
  readonly title: string
  readonly body: readonly string[]
  readonly sourceIds: readonly string[]
}

export type MuscularSource = {
  readonly id: string
  readonly nativeId: string
  readonly register: string
  readonly title: string
  readonly url: string
  readonly publisher: string
}

export type MuscularLesson = {
  readonly lessonId: string
  readonly chapterId: number
  readonly objectives: readonly string[]
  readonly conceptSections: readonly MuscularConceptSection[]
  readonly structureIds: readonly AnatomyId[]
  readonly practicePrompt: string
  readonly challengeType: string
  readonly diagramRefs?: readonly string[]
}

export type MuscularCurriculumModule = {
  readonly MUSCULAR_LESSONS?: readonly MuscularLesson[]
  readonly MUSCULAR_APP_GUIDANCE?: readonly {
    readonly lessonId: string
    readonly completionPrompt?: string
  }[]
  readonly MUSCULAR_STRUCTURES?: readonly { readonly anatomyId: AnatomyId }[]
  readonly getMuscularLessonContent?: (lessonId: string) => MuscularLesson | undefined
  readonly getAllMuscularStructureIds?: () => readonly AnatomyId[]
  readonly getMuscularSource?: (id: string) => MuscularSource | undefined
}

export type MuscularLessonViewContent = {
  readonly objectives: readonly string[]
  readonly conceptSections: readonly MuscularConceptSection[]
  readonly diagramUrls: readonly string[]
  readonly sources: readonly MuscularSource[]
  readonly practicePrompt?: string
  readonly completionPrompt?: string
  readonly isolatePrompt?: boolean
  readonly layer: AnatomyLayer
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isMuscularLesson(value: unknown): value is MuscularLesson {
  return isRecord(value)
    && typeof value.lessonId === 'string'
    && value.chapterId === 2
    && Array.isArray(value.objectives)
    && Array.isArray(value.conceptSections)
    && Array.isArray(value.structureIds)
    && typeof value.practicePrompt === 'string'
    && typeof value.challengeType === 'string'
}

/** Resolves the optional eager-glob result without importing the Bot3-owned file directly. */
export function resolveMuscularCurriculumModule(
  modules: Readonly<Record<string, unknown>>,
): MuscularCurriculumModule | undefined {
  const entry = Object.entries(modules).find(([key]) => key.endsWith('muscularCurriculum.ts'))
  const candidate = entry?.[1]
  if (!isRecord(candidate)) return undefined
  if (!Array.isArray(candidate.MUSCULAR_LESSONS)) return undefined
  if (typeof candidate.getMuscularLessonContent !== 'function') return undefined
  return candidate as MuscularCurriculumModule
}

/** Chapter 2 lesson list is derived only from Bot3's `MUSCULAR_LESSONS`. */
export function deriveChapter2LessonList(
  curriculum: MuscularCurriculumModule | undefined,
): readonly MuscularLesson[] {
  const lessons = curriculum?.MUSCULAR_LESSONS
  if (!lessons) return []
  return lessons.filter(isMuscularLesson)
}

export function getLessonById(
  curriculum: MuscularCurriculumModule | undefined,
  lessonId: string,
): MuscularLesson | undefined {
  if (!curriculum || !lessonId) return undefined
  const fromLookup = curriculum.getMuscularLessonContent?.(lessonId)
  if (isMuscularLesson(fromLookup) && fromLookup.lessonId === lessonId) return fromLookup
  return deriveChapter2LessonList(curriculum).find(lesson => lesson.lessonId === lessonId)
}

/**
 * The intro lesson has no lesson-specific selectable list; its challenge
 * targets still come from Bot3's registered structures, never from the skull.
 */
export function resolveLessonStructureIds(
  curriculum: MuscularCurriculumModule | undefined,
  lesson: MuscularLesson,
): readonly AnatomyId[] {
  if (lesson.structureIds.length > 0) return lesson.structureIds
  const registered = curriculum?.getAllMuscularStructureIds?.()
  if (registered && registered.length > 0) return registered
  return curriculum?.MUSCULAR_STRUCTURES?.map(structure => structure.anatomyId) ?? []
}

export function formatLessonTitle(lessonId: string): string {
  return lessonId
    .split(/[-_]/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

/** Accepts only reviewed relative refs; never fabricates or rewrites anatomy paths. */
export function formatMuscularDiagramUrl(diagramRef: string): string | undefined {
  const cleaned = diagramRef.trim().replace(/^\.\//, '')
  if (!cleaned || cleaned.includes('\\') || cleaned.startsWith('/')) return undefined
  if (/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(cleaned)) return undefined
  if (cleaned.split('/').some(segment => segment === '' || segment === '.' || segment === '..')) return undefined
  return `/assets/curriculum/${cleaned}`
}

export function getDiagramUrls(lesson: MuscularLesson): readonly string[] {
  const refs = lesson.diagramRefs ?? []
  const urls = refs
    .map(ref => formatMuscularDiagramUrl(ref))
    .filter((url): url is string => Boolean(url))
  return [...new Set(urls)]
}

export function resolveSources(
  curriculum: MuscularCurriculumModule | undefined,
  sections: readonly MuscularConceptSection[],
): readonly MuscularSource[] {
  if (!curriculum?.getMuscularSource) return []
  const ids = [...new Set(sections.flatMap(section => section.sourceIds))]
  return ids
    .map(id => curriculum.getMuscularSource?.(id))
    .filter((source): source is MuscularSource => Boolean(source?.url))
}

export function resolveCompletionPrompt(
  curriculum: MuscularCurriculumModule | undefined,
  lessonId: string,
): string | undefined {
  return curriculum?.MUSCULAR_APP_GUIDANCE?.find(guidance => guidance.lessonId === lessonId)?.completionPrompt
}

/** Bot4 owns the viewer; consumers only request the canonical layer. */
export function resolveLessonLayer(chapterId: number, review = false): AnatomyLayer {
  if (chapterId !== 2) return 'skeleton'
  return review ? 'both' : 'muscular'
}
