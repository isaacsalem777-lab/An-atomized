/// <reference types="vite/client" />
import {
  resolveMuscularCurriculumModule,
  type MuscularCurriculumModule,
} from '../data/muscularCurriculumBridge'

/**
 * Vite-only optional discovery. The glob is empty on the standalone Codex
 * foundation and resolves Bot3's module unchanged in the integration tree.
 */
const curriculumModules = import.meta.glob<unknown>('../data/muscularCurriculum.ts', { eager: true })

export const muscularCurriculum: MuscularCurriculumModule | undefined =
  resolveMuscularCurriculumModule(curriculumModules)
