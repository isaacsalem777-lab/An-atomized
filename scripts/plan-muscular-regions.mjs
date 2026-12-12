// Bot9 browser-free region-loading planner. Joins the SHA-pinned static audit
// with the catalog's URL+hash groups and reports which GLB bytes/triangles a
// region filter would fetch. It does not load a browser, mutate geometry, or
// claim that a region has been split into a new asset.

import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

const args = process.argv.slice(2)
const outputIndex = args.indexOf('--out')
const output = outputIndex === -1 ? null : args[outputIndex + 1]

const audit = JSON.parse(await readFile('measurements/static-budget-6b4114e.json', 'utf8'))
const catalog = JSON.parse(await readFile('measurements/catalog-groups-6b4114e.json', 'utf8'))
const assetsByName = new Map(
  audit.muscularGlbFiles.map((file) => [file.name.split('/').at(-1), file]),
)

function assetFor(url) {
  const name = url.split('/').at(-1)
  const asset = assetsByName.get(name)
  if (!asset) throw new Error(`No audited GLB matches catalog URL ${url}`)
  return asset
}

function summarise(selectedGroups) {
  const urls = [...new Set(selectedGroups.map((group) => group.url))].sort()
  const assets = urls.map(assetFor)
  return {
    groups: selectedGroups.length,
    records: selectedGroups.reduce((sum, group) => sum + group.count, 0),
    urls,
    files: assets.length,
    bytes: assets.reduce((sum, asset) => sum + asset.bytes, 0),
    triangles: assets.reduce((sum, asset) => sum + asset.triangles, 0),
    includesMonolithicMuscularGlb: urls.includes('/assets/anatomy/muscular/muscular.glb'),
  }
}

const all = summarise(catalog.groups)
const byRegion = new Map()
for (const group of catalog.groups) {
  for (const region of group.regions) {
    const selected = byRegion.get(region) ?? []
    selected.push(group)
    byRegion.set(region, selected)
  }
}

const regions = [...byRegion]
  .sort(([left], [right]) => left.localeCompare(right))
  .map(([region, groups]) => ({ region, ...summarise(groups) }))

const report = {
  tool: 'plan-muscular-regions',
  targetHeadSha: audit.target.headSha,
  catalogRecords: catalog.records,
  catalogGroups: catalog.groups.length,
  auditedGlbFiles: audit.muscularGlbFiles.length,
  auditedGlbBytes: audit.totals.muscularGlbBytes,
  auditedGlbTriangles: audit.totals.muscularGlbTriangles,
  fullCatalogPlan: all,
  regions,
  interpretation: [
    'Region bytes are the union of GLB files referenced by that region, not per-mesh bytes.',
    'A shared bundle is counted once per region; overlapping regions are not additive.',
    'No asset is split, decimated, mirrored or synthesized by this planner.',
  ],
}

const lines = [
  `target ${report.targetHeadSha}`,
  `catalog ${report.catalogRecords} records / ${report.catalogGroups} URL+hash groups`,
  `audited ${report.auditedGlbFiles} GLBs / ${report.auditedGlbBytes} bytes / ${report.auditedGlbTriangles} triangles`,
  `full catalog plan: ${all.files} referenced GLBs / ${all.bytes} bytes / ${all.triangles} triangles`,
  '',
  'region | records | groups | files | bytes | triangles | monolithic',
  ...regions.map((region) => [
    region.region,
    region.records,
    region.groups,
    region.files,
    region.bytes,
    region.triangles,
    region.includesMonolithicMuscularGlb,
  ].join(' | ')),
  '',
]
const serialized = `${JSON.stringify(report, null, 2)}\n`
process.stdout.write(`${lines.join('\n')}${output ? '' : serialized}`)

if (output) {
  const destination = resolve(output)
  await mkdir(dirname(destination), { recursive: true })
  await writeFile(destination, serialized, 'utf8')
  process.stdout.write(`wrote ${destination.replace(/\\/g, '/')}\n`)
}
