import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { createMuscleId, createMuscleProfileId, MUSCLE_GROUP_SLUGS, MUSCLE_SIDES, parseMuscleProfileId } from '../src/data/muscleIds'
import { muscleStructures, ROTATOR_CUFF_GROUP_SLUGS } from '../src/data/muscleAnatomy'
import {
  getMuscleVisualProfile,
  muscleVisualProfiles,
  muscleVisualProfilesById,
  requireMuscleVisualProfile,
} from '../src/visual-profiles'

const expectedProfileIds = MUSCLE_GROUP_SLUGS.flatMap((groupSlug) =>
  MUSCLE_SIDES.map((side) => createMuscleProfileId(groupSlug, side)),
).sort()

test('publishes exactly 26 deterministic side-specific visual profiles', () => {
  expect(muscleVisualProfiles).toHaveLength(26)
  expect(muscleVisualProfiles.map(({ id }) => id).sort()).toEqual(expectedProfileIds)
  expect(muscleVisualProfilesById.size).toBe(26)
  expect(muscleStructures.map(({ visualProfileId }) => visualProfileId).sort()).toEqual(expectedProfileIds)

  for (const profile of muscleVisualProfiles) {
    const parsed = parseMuscleProfileId(profile.id)
    expect(parsed?.groupSlug).toBe(profile.groupSlug)
    expect(parsed?.side).toBe(profile.side)
    expect(parsed?.subdivisionSlug).toBeUndefined()
    expect(MUSCLE_GROUP_SLUGS).toContain(profile.groupSlug)
    expect(['matte', 'satin', 'semi-gloss']).toContain(profile.gloss)
    expect(['low', 'medium', 'high']).toContain(profile.subsurfaceFeel)
    expect(profile.tendonAccent.visibleByDefault).toBe(true)
  }
})

test('resolves profiles only by explicit ID, never by display name or guessed subdivision', () => {
  for (const structure of muscleStructures) {
    if (!structure.visualProfileId) throw new Error(`Missing profile ID on ${structure.id}`)
    const profile = requireMuscleVisualProfile(structure.visualProfileId)
    expect(profile.id).toBe(structure.visualProfileId)
    expect(profile.groupSlug).toBe(createMuscleId(profile.groupSlug, profile.side).split(':')[2])
    expect(getMuscleVisualProfile(structure.visualProfileId)).toBe(profile)
  }

  expect(getMuscleVisualProfile('Pectoralis major')).toBeUndefined()
  expect(getMuscleVisualProfile('pectoralis-major:left')).toBeUndefined()
  expect(getMuscleVisualProfile('muscle-profile:Pectoralis-major:left')).toBeUndefined()
  expect(getMuscleVisualProfile('muscle-profile:pectoralis-major:left:clavicular')).toBeUndefined()
  expect(getMuscleVisualProfile('muscle-profile:pectoralis-major:clavicular:left')).toBeUndefined()
  expect(parseMuscleProfileId('muscle-profile:pectoralis-major:clavicular:left')).toBeUndefined()
  expect(() => requireMuscleVisualProfile('muscle-profile:unknown:left')).toThrow('Unknown muscle visual profile')
})

test('carries material intent only and no wrong-muscle or rotator-cuff group profiles', () => {
  const expectedKeys = [
    'baseColorFamily', 'fiberDirectionHint', 'gloss', 'id', 'side', 'subsurfaceFeel', 'tendonAccent', 'groupSlug',
  ].sort()
  for (const profile of muscleVisualProfiles) {
    expect(Object.keys(profile).sort()).toEqual(expectedKeys)
    expect(Object.keys(profile.tendonAccent).sort()).toEqual(['colorFamily', 'visibleByDefault'])
    expect(profile.baseColorFamily).toMatch(/^[a-z-]+$/)
    expect(profile.fiberDirectionHint).toMatch(/^[a-z0-9-]+$/)
  }

  const groupSlugs = muscleVisualProfiles.map(({ groupSlug }) => groupSlug)
  expect(new Set(groupSlugs).size).toBe(13)
  for (const forbidden of [
    'masseter', 'temporalis', 'pterygoid', 'brachialis', 'internal-oblique', 'transversus-abdominis',
    'gluteus-maximus', 'gluteus-medius', 'gastrocnemius', 'soleus', 'teres-major',
  ]) {
    expect(groupSlugs).not.toContain(forbidden)
  }

  expect(muscleVisualProfiles.filter(({ groupSlug }) =>
    (ROTATOR_CUFF_GROUP_SLUGS as readonly string[]).includes(groupSlug),
  )).toHaveLength(8)
})

test('keeps the data layer free of Three.js, name-based lookup, and self-reference defects', () => {
  const profileSource = readFileSync(new URL('../src/visual-profiles.ts', import.meta.url), 'utf8')
  const anatomySource = readFileSync(new URL('../src/data/anatomy.ts', import.meta.url), 'utf8')

  for (const source of [profileSource, anatomySource]) {
    expect(source).not.toMatch(/from ['"]three['"]/)
    expect(source).not.toContain('THREE.')
    expect(source).not.toContain('MeshStandardMaterial')
    expect(source).not.toContain('MeshPhysicalMaterial')
  }
  expect(profileSource).not.toContain('toLowerCase')
  expect(profileSource).not.toContain('visualProfileToConfig')
  expect(profileSource).not.toContain('getMuscleGroup(')
})
