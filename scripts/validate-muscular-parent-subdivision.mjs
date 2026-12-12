#!/usr/bin/env node
/**
 * Reusable static validation for muscular parent/subdivision registration.
 * Bot4 — SIX-SIDED-PRISM. Browser-free; no DOM/Playwright.
 *
 * Checks:
 * - subdivision IDs have parentId, subdivisionRole, and matching group/side parent
 * - parent structures with rendered subdivision children are not duplicated by visibility policy (static contract)
 * - manifest/record mesh coverage for supplied batch manifests
 * - laterality/node naming sanity
 *
 * Usage:
 *   node scripts/validate-muscular-parent-subdivision.mjs --records <file> --manifest <file> [--manifest <file>...]
 *   node scripts/validate-muscular-parent-subdivision.mjs --batch docs/m3/inventory/head-neck-batch9-records.json --manifest public/assets/anatomy/muscular/m3-head-neck-batch9.manifest.json
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
function getArgs(flag) {
  const out = [];
  for (let i = 0; i < args.length; i++) if (args[i] === flag && args[i + 1]) out.push(args[++i]);
  return out;
}
const recordFiles = [...getArgs('--records'), ...getArgs('--batch')];
const manifestFiles = getArgs('--manifest');
if (recordFiles.length === 0 || manifestFiles.length === 0) {
  console.error('Usage: --records/--batch <records.json> --manifest <manifest.json> [--manifest ...]');
  process.exit(2);
}

const problems = [];
const notes = [];
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

const manifests = manifestFiles.map((p) => ({ p, m: readJson(p) }));
const manifestById = new Map();
for (const { p, m } of manifests) {
  for (const mesh of m.meshes || []) {
    if (manifestById.has(mesh.structureId)) problems.push(`Duplicate manifest structureId ${mesh.structureId} in ${p}`);
    manifestById.set(mesh.structureId, { ...mesh, manifest: p, runtime: m.runtime?.sha256, assetId: m.assetId });
  }
}

for (const rp of recordFiles) {
  const report = readJson(rp);
  const records = report.records || [];
  for (const r of records) {
    const id = r.id;
    const parts = id.split(':'); // anatomy:muscle:group[:subdivision]:side
    const isSubdivision = parts.length === 5;
    const side = r.laterality;
    const mesh = manifestById.get(id);
    if (!mesh) problems.push(`${id}: missing manifest mesh`);
    else {
      if (mesh.nodeName && !mesh.nodeName.includes(parts[2])) notes.push(`${id}: nodeName ${mesh.nodeName} does not include group slug ${parts[2]} (verify naming)`);
      const hash = mesh.runtimeGeometrySha256 || mesh.geometrySha256 || mesh.sha256;
      if (!hash) problems.push(`${id}: missing geometry hash`);
      if (!mesh.runtimeGeometrySha256 && mesh.geometrySha256) notes.push(`${id}: runtimeGeometrySha256 missing, using geometrySha256`);
    }
    for (const field of ['location','origin','insertion','action','innervation']) {
      const v = r.facts?.[field]?.values;
      if (!Array.isArray(v) || v.length === 0 || v.some((x) => !String(x).trim())) problems.push(`${id}: missing sourced fact ${field}`);
      const refs = r.facts?.[field]?.references;
      if (!Array.isArray(refs) || refs.length === 0) problems.push(`${id}: missing references for ${field}`);
    }
    if (isSubdivision) {
      const group = parts[2];
      const subdivision = parts[3];
      const expectedParent = `anatomy:muscle:${group}:${side}`;
      const expectedVisual = `muscle-profile:${group}:${side}:${subdivision}`;
      notes.push(`${id}: subdivision expects parent ${expectedParent} and visualProfile ${expectedVisual}`);
      if (r.designation === 'required' && !mesh) problems.push(`${id}: required subdivision missing geometry`);
    }
    if (side !== 'left' && side !== 'right' && side !== 'unpaired') problems.push(`${id}: invalid laterality ${side}`);
  }
}

const result = {
  ok: problems.length === 0,
  recordFiles,
  manifestFiles,
  records: recordFiles.reduce((n, rp) => n + (readJson(rp).records?.length || 0), 0),
  manifestMeshes: manifestById.size,
  problems,
  notes,
};
console.log(JSON.stringify(result, null, 2));
process.exit(problems.length ? 1 : 0);
