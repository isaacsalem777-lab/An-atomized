import type {
  AnatomyReference,
  AnatomyReferenceClaimField,
  AnatomyStructure,
  ExternalIdentifier,
  MeshAssociation,
} from './anatomy'
import { createAnatomyId, type AnatomyId } from './anatomyId'
import { createMuscleId, createMuscleProfileId, parseMuscleId, type MuscleLaterality } from './muscleIds'

import batch1Records from '../../docs/m3/inventory/head-neck-batch1-records.json' with { type: 'json' }
import batch2Records from '../../docs/m3/inventory/head-neck-batch2-records.json' with { type: 'json' }
import batch3Records from '../../docs/m3/inventory/head-neck-batch3-records.json' with { type: 'json' }
import batch4Records from '../../docs/m3/inventory/head-neck-batch4-records.json' with { type: 'json' }
import batch5Records from '../../docs/m3/inventory/head-neck-batch5-records.json' with { type: 'json' }
import batch6Records from '../../docs/m3/inventory/head-neck-batch6-records.json' with { type: 'json' }
import batch7Records from '../../docs/m3/inventory/head-neck-batch7-records.json' with { type: 'json' }
import batch8Records from '../../docs/m3/inventory/head-neck-batch8-records.json' with { type: 'json' }
import batch9Records from '../../docs/m3/inventory/head-neck-batch9-records.json' with { type: 'json' }

import batch1Manifest from '../../public/assets/anatomy/muscular/m3-head-neck-batch1.manifest.json' with { type: 'json' }
import batch2Manifest from '../../public/assets/anatomy/muscular/m3-head-neck-batch2.manifest.json' with { type: 'json' }
import batch3Manifest from '../../public/assets/anatomy/muscular/m3-head-neck-batch3.manifest.json' with { type: 'json' }
import batch4Manifest from '../../public/assets/anatomy/muscular/m3-head-neck-batch4.manifest.json' with { type: 'json' }
import batch5Manifest from '../../public/assets/anatomy/muscular/m3-head-neck-batch5.manifest.json' with { type: 'json' }
import batch6Manifest from '../../public/assets/anatomy/muscular/m3-head-neck-batch6.manifest.json' with { type: 'json' }
import batch7Manifest from '../../public/assets/anatomy/muscular/m3-head-neck-batch7.manifest.json' with { type: 'json' }
import batch8Manifest from '../../public/assets/anatomy/muscular/m3-head-neck-batch8.manifest.json' with { type: 'json' }
import batch9Manifest from '../../public/assets/anatomy/muscular/m3-head-neck-batch9.manifest.json' with { type: 'json' }

type SourceReference = {
  readonly id: string
  readonly title: string
  readonly publisher: string
  readonly url: string
  readonly supports: readonly string[]
  readonly reviewStatus: string
}

type SourcedFact = {
  readonly values: readonly string[]
  readonly references: readonly SourceReference[]
}

type SourceRecord = {
  readonly id: string
  readonly name: string
  readonly laterality: MuscleLaterality
  readonly designation: string
  readonly classification: string
  readonly identifiers: {
    readonly ta2?: string
    readonly fma?: string
    readonly ta98?: string
    readonly latin?: string
    readonly aliases?: readonly string[]
    readonly sideSpecificFma?: string | null
    readonly parts?: readonly unknown[]
    readonly ta2Parts?: Readonly<Record<string, string>>
  }
  readonly facts: Readonly<Record<string, SourcedFact>>
  readonly anatomyNotes?: Readonly<Record<string, SourcedFact>>
  readonly notes?: Readonly<Record<string, SourcedFact>>
  readonly subdivisions?: readonly unknown[]
  readonly sourceVerification?: unknown
  readonly license: {
    readonly id: string
    readonly url: string
    readonly credit: string
    readonly files?: readonly string[]
  }
  readonly integration: {
    readonly owner?: string
    readonly lesson?: string
    readonly status: string
    readonly note: string
  }
}

type BundleManifestMesh = {
  readonly assetId?: string
  readonly structureId: string
  readonly sourceMeshId?: string
  readonly nodeName?: string
  readonly nodePath?: string
  readonly sourceNodeName?: string
  readonly sourceNodeNames?: readonly string[]
  readonly geometrySha256?: string
  readonly runtimeGeometrySha256?: string
  readonly format?: string
  readonly url?: string
  readonly sha256?: string
}

type BundleManifest = {
  readonly dataset: string
  readonly runtime: { readonly url: string; readonly sha256: string }
  readonly meshes: readonly BundleManifestMesh[]
}

type SourceRecordReport = { readonly records: readonly SourceRecord[] }

const bundles = [
  { name: 'm3-head-neck-batch1', records: (batch1Records as unknown as SourceRecordReport).records, manifest: batch1Manifest as unknown as BundleManifest },
  { name: 'm3-head-neck-batch2', records: (batch2Records as unknown as SourceRecordReport).records, manifest: batch2Manifest as unknown as BundleManifest },
  { name: 'm3-head-neck-batch3', records: (batch3Records as unknown as SourceRecordReport).records, manifest: batch3Manifest as unknown as BundleManifest },
  { name: 'm3-head-neck-batch4', records: (batch4Records as unknown as SourceRecordReport).records, manifest: batch4Manifest as unknown as BundleManifest },
  { name: 'm3-head-neck-batch5', records: (batch5Records as unknown as SourceRecordReport).records, manifest: batch5Manifest as unknown as BundleManifest },
  { name: 'm3-head-neck-batch6', records: (batch6Records as unknown as SourceRecordReport).records, manifest: batch6Manifest as unknown as BundleManifest },
  { name: 'm3-head-neck-batch7', records: (batch7Records as unknown as SourceRecordReport).records, manifest: batch7Manifest as unknown as BundleManifest },
  { name: 'm3-head-neck-batch8', records: (batch8Records as unknown as SourceRecordReport).records, manifest: batch8Manifest as unknown as BundleManifest },
  { name: 'm3-head-neck-batch9', records: (batch9Records as unknown as SourceRecordReport).records, manifest: batch9Manifest as unknown as BundleManifest },
] as const

const FACT_FIELDS = ['location', 'origin', 'insertion', 'action', 'innervation'] as const

// The runtime records assert only the five sourced muscle facts. Nomenclature,
// subdivision and relationship claims stay in sourceNote instead of becoming
// catalog references to claims these whole-muscle structures do not make.
const CLAIM_FIELDS: Readonly<Record<string, AnatomyReferenceClaimField | undefined>> = {
  location: 'location',
  origin: 'origin',
  insertion: 'insertion',
  action: 'action',
  actions: 'action',
  innervation: 'innervation',
}

// These are delivered as whole muscles even where their names end in capitis.
// Laryngeal, pharyngeal and posterior cervical targets are classed as Neck;
// the singular lesson still consumes both Head and Neck source regions.
const NECK_GROUP_SLUGS = new Set([
  'splenius-capitis',
  'splenius-cervicis',
  'palatopharyngeus',
  'posterior-cricoarytenoid',
  'lateral-cricoarytenoid',
  'iliocostalis-cervicis',
  'longissimus-cervicis',
  'spinalis-capitis',
  'spinalis-cervicis',
  'semispinalis-cervicis',
  'cricothyroid',
  'digastric',
  'semispinalis-capitis',
  'levator-veli-palatini',
  'tensor-veli-palatini',
  'uvular-muscle',
  'salpingopharyngeus',
  'oblique-arytenoid',
  'thyroarytenoid',
])

const claimedExternalIds = new Set<string>()

function uniqueStrings(values: readonly string[]): readonly string[] {
  return [...new Set(values.map(value => value.trim()).filter(Boolean))]
}

function baseName(name: string, side: MuscleLaterality): string {
  return name.replace(new RegExp(`\\s+${side}$`), '').trim()
}

function externalIdsFor(record: SourceRecord): readonly ExternalIdentifier[] {
  const ids: ExternalIdentifier[] = []
  const add = (system: string, identifier: string | undefined) => {
    if (!identifier) return
    const key = `${system}\u0000${identifier}`
    if (claimedExternalIds.has(key)) return
    claimedExternalIds.add(key)
    ids.push({ system, identifier })
  }

  // FMA side instances are unique; the term-level TA2/FMA/TA98 IDs are shared by
  // both sides, so the left record claims the term IDs and the source note keeps
  // the complete identifier set for both sides.
  add('FMA', record.identifiers.sideSpecificFma ?? undefined)
  add('TA2', record.identifiers.ta2)
  add('FMA', record.identifiers.fma)
  add('TA98', record.identifiers.ta98)
  return ids
}

function referencesFor(bundle: string, record: SourceRecord): readonly AnatomyReference[] {
  // Only the sourced Batch 9 belly records assert selectable subdivision and
  // parent relationships. Older bundles may mention relationships in evidence
  // without an AnatomyStructure relationship claim, so their supports stay
  // filtered by the base claim map.
  const claimFields: Readonly<Record<string, AnatomyReferenceClaimField | undefined>> =
    parseMuscleId(record.id)?.subdivisionSlug
      ? { ...CLAIM_FIELDS, relationship: 'relationship', subdivision: 'subdivision' }
      : CLAIM_FIELDS
  const byId = new Map<string, {
    readonly reference: Omit<AnatomyReference, 'id' | 'supports' | 'reviewStatus'>
    readonly supports: Set<AnatomyReferenceClaimField>
    readonly secondary: boolean
  }>()

  const factGroups = [
    record.facts,
    record.anatomyNotes ?? {},
    record.notes ?? {},
  ]
  for (const group of factGroups) {
    for (const fact of Object.values(group)) {
      for (const source of fact.references ?? []) {
        if (source.reviewStatus !== 'reviewed' && source.reviewStatus !== 'reviewed-secondary') continue
        if (!/^https:\/\//.test(source.url)) continue
        const supports = uniqueStrings(source.supports ?? [])
          .map(field => claimFields[field])
          .filter((field): field is AnatomyReferenceClaimField => Boolean(field))
        if (supports.length === 0) continue
        const key = `${source.id}`
        const existing = byId.get(key)
        if (existing) {
          supports.forEach(field => existing.supports.add(field))
          continue
        }
        byId.set(key, {
          reference: {
            title: source.title + (source.reviewStatus === 'reviewed-secondary'
              ? ' [source record: reviewed-secondary]'
              : ''),
            publisher: source.publisher,
            url: source.url,
          },
          supports: new Set(supports),
          secondary: source.reviewStatus === 'reviewed-secondary',
        })
      }
    }
  }

  return [...byId].map(([sourceId, entry]) => ({
    id: `m3-head-neck:${bundle}:${record.id}:${sourceId}`,
    ...entry.reference,
    supports: [...entry.supports],
    reviewStatus: 'reviewed' as const,
  }))
}

function meshAssociationFor(
  bundle: (typeof bundles)[number],
  record: SourceRecord,
): MeshAssociation {
  const mesh = bundle.manifest.meshes.find(candidate => candidate.structureId === record.id)
  if (!mesh) throw new Error(`M3 head/neck manifest "${bundle.name}" is missing "${record.id}".`)
  const sourceMeshId = mesh.sourceMeshId ?? mesh.nodeName ?? mesh.sourceNodeName ?? mesh.nodePath
  if (!sourceMeshId) throw new Error(`M3 head/neck mesh "${record.id}" has no selectable source mesh ID.`)
  return {
    id: mesh.assetId || `${bundle.name}:${sourceMeshId}`,
    source: bundle.manifest.dataset,
    sourceMeshId,
    format: (mesh.format ?? 'glb') as MeshAssociation['format'],
    url: mesh.url ?? bundle.manifest.runtime.url,
    nodePath: mesh.nodePath ?? mesh.nodeName ?? sourceMeshId,
    sha256: mesh.sha256 ?? mesh.runtimeGeometrySha256 ?? mesh.geometrySha256,
    runtimeSha256: bundle.manifest.runtime.sha256,
  }
}

function sourceNoteFor(bundle: (typeof bundles)[number], record: SourceRecord): string {
  const geometry = bundle.manifest.meshes.find(mesh => mesh.structureId === record.id)
  return JSON.stringify({
    bundle: bundle.name,
    classification: record.classification,
    designation: record.designation,
    identifiers: record.identifiers,
    sourceGeometry: geometry ? {
      sourceNodeNames: (geometry as unknown as { sourceNodeNames?: readonly string[] }).sourceNodeNames,
      sourceNodePaths: (geometry as unknown as { sourceNodePaths?: readonly string[] }).sourceNodePaths,
      sourceObjs: (geometry as unknown as { sourceObjs?: readonly unknown[] }).sourceObjs,
      runtimeGeometrySha256: (geometry as unknown as { runtimeGeometrySha256?: string }).runtimeGeometrySha256,
    } : undefined,
    license: record.license,
    anatomyNotes: record.anatomyNotes ?? record.notes ?? {},
    sourceVerification: record.sourceVerification ?? null,
    integration: record.integration,
  })
}

function structureFor(bundle: (typeof bundles)[number], record: SourceRecord): AnatomyStructure {
  const parsed = parseMuscleId(record.id)
  if (!parsed || parsed.side !== record.laterality) {
    throw new Error(`M3 head/neck ID/laterality mismatch: "${record.id}".`)
  }
  const { groupSlug: slug, subdivisionSlug: subdivision, side } = parsed
  const id = createAnatomyId(createMuscleId(slug, side, subdivision))
  if (id !== record.id) throw new Error(`M3 head/neck ID mismatch: "${record.id}" vs "${id}".`)
  const parentId = subdivision
    ? createAnatomyId(createMuscleId(slug, side))
    : undefined
  const facts = Object.fromEntries(FACT_FIELDS.map(field => {
    const fact = record.facts[field]
    if (!fact?.values?.length || fact.values.some(value => !value.trim())) {
      throw new Error(`M3 head/neck record "${record.id}" has no sourced value for "${field}".`)
    }
    return [field, fact.values]
  })) as Readonly<Record<(typeof FACT_FIELDS)[number], readonly string[]>>

  return {
    id,
    name: record.name,
    sourceName: `${record.identifiers.latin ?? baseName(record.name, side)} · ${record.classification}`,
    system: 'Muscular',
    region: NECK_GROUP_SLUGS.has(slug) ? 'Neck' : 'Head',
    subgroup: 'Bot2 geometry-backed M3 head/neck',
    laterality: side,
    parentId,
    relationships: parentId ? [{ type: 'subdivision-of', targetId: parentId }] : undefined,
    subdivisionRole: subdivision ? 'selectable-head' : undefined,
    aliases: uniqueStrings([baseName(record.name, side), ...(record.identifiers.aliases ?? [])]),
    externalIds: externalIdsFor(record),
    meshAssociations: [meshAssociationFor(bundle, record)],
    location: facts.location[0],
    origin: facts.origin[0],
    insertion: facts.insertion[0],
    actions: { primary: facts.action },
    innervation: facts.innervation[0],
    references: referencesFor(bundle.name, record),
    sourceNote: sourceNoteFor(bundle, record),
    selectable: true,
    visualProfileId: createMuscleProfileId(slug, side, subdivision),
    assetReadiness: 'available',
  } satisfies AnatomyStructure
}

function buildStructures(): readonly AnatomyStructure[] {
  const structures: AnatomyStructure[] = []
  const seen = new Set<AnatomyId>()
  for (const bundle of bundles) {
    if (bundle.manifest.meshes.length !== bundle.records.length) {
      throw new Error(
        `M3 head/neck bundle "${bundle.name}" has ${bundle.manifest.meshes.length} meshes for ${bundle.records.length} records.`,
      )
    }
    for (const record of bundle.records) {
      const structure = structureFor(bundle, record)
      if (seen.has(structure.id)) throw new Error(`Duplicate M3 head/neck ID "${structure.id}".`)
      seen.add(structure.id)
      structures.push(structure)
    }
  }
  return structures
}

export const m3HeadNeckStructures: readonly AnatomyStructure[] = buildStructures()

export const M3_HEAD_NECK_ASSOCIATION_IDS: readonly string[] = m3HeadNeckStructures.flatMap(
  structure => structure.meshAssociations.map(association => association.id),
)
