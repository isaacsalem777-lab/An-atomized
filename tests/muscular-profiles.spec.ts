import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { createMuscleId, createMuscleProfileId, EXPANDED_MUSCLE_GROUP_SLUGS, M3_HEAD_NECK_MUSCLE_GROUP_SLUGS, MUSCLE_SIDES, parseMuscleProfileId } from '../src/data/muscleIds'
import { muscleStructures, ROTATOR_CUFF_GROUP_SLUGS } from '../src/data/muscleAnatomy'
import {
  getMuscleVisualProfile,
  muscleVisualProfiles,
  muscleVisualProfilesById,
  requireMuscleVisualProfile,
} from '../src/visual-profiles'

const unpairedProfileGroups = new Set([
  'diaphragm', 'orbicularis-oris', 'transverse-arytenoid', 'transversus-menti',
])
const expectedProfileIds = EXPANDED_MUSCLE_GROUP_SLUGS.flatMap((groupSlug) =>
  (unpairedProfileGroups.has(groupSlug) ? ['unpaired'] as const : MUSCLE_SIDES).map((side) => createMuscleProfileId(groupSlug, side)),
).sort()

test('publishes matching side-specific profiles for parent muscles and subdivisions', () => {
  expect(muscleVisualProfiles).toHaveLength(muscleStructures.length)
  expect(muscleVisualProfiles.filter(({ id }) => !parseMuscleProfileId(id)?.subdivisionSlug).map(({ id }) => id).sort()).toEqual(expectedProfileIds)
  expect(muscleVisualProfilesById.size).toBe(muscleStructures.length)
  expect(muscleStructures.map(({ visualProfileId }) => visualProfileId).sort()).toEqual(muscleVisualProfiles.map(({ id }) => id).sort())

  const geometryBackedHeadNeck = new Set<string>(M3_HEAD_NECK_MUSCLE_GROUP_SLUGS)
  for (const profile of muscleVisualProfiles) {
    const parsed = parseMuscleProfileId(profile.id)
    expect(parsed?.groupSlug).toBe(profile.groupSlug)
    expect(parsed?.side).toBe(profile.side)
    expect(muscleStructures.some(structure => structure.visualProfileId === profile.id)).toBe(true)
    expect(EXPANDED_MUSCLE_GROUP_SLUGS).toContain(profile.groupSlug)
    expect(['matte', 'satin', 'semi-gloss']).toContain(profile.gloss)
    expect(['low', 'medium', 'high']).toContain(profile.subsurfaceFeel)
    expect(profile.tendonAccent.visibleByDefault).toBe(!geometryBackedHeadNeck.has(profile.groupSlug))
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
  expect(getMuscleVisualProfile('muscle-profile:pectoralis-major:left:clavicular')).toBeDefined()
  expect(getMuscleVisualProfile('muscle-profile:pectoralis-major:left:unregistered')).toBeUndefined()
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
  expect(Array.from(new Set(groupSlugs)).sort()).toEqual([...EXPANDED_MUSCLE_GROUP_SLUGS].sort())
  for (const forbidden of [
    'internal-oblique', 'transversus-abdominis', 'teres-major',
  ]) {
    expect(groupSlugs).not.toContain(forbidden)
  }

  for (const group of ['brachialis', 'brachioradialis', 'coracobrachialis']) {
    expect(muscleVisualProfiles.filter(({ groupSlug }) => groupSlug === group).map(({ id }) => id).sort()).toEqual([
      'muscle-profile:' + group + ':left',
      'muscle-profile:' + group + ':right',
    ])
  }

  expect(muscleVisualProfiles
    .filter(({ groupSlug }) => groupSlug.startsWith('gluteus-'))
    .map(({ id }) => id)
    .sort(),
  ).toEqual([
    'muscle-profile:gluteus-maximus:left', 'muscle-profile:gluteus-maximus:right',
    'muscle-profile:gluteus-medius:left', 'muscle-profile:gluteus-medius:right',
    'muscle-profile:gluteus-minimus:left', 'muscle-profile:gluteus-minimus:right',
  ])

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
