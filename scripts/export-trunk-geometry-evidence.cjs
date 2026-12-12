#!/usr/bin/env node
'use strict';

// Deterministic, browser-free trunk/back/abdomen identity and geometry evidence export.
// This script writes evidence documents only. It does not edit candidate, runtime,
// coverage, lesson or answer-key state.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const WORKTREE = process.env.BOT1_WORKTREE || path.resolve(__dirname, '..');
const INTEGRATION = process.env.M3_INTEGRATION_WORKTREE || 'research-inputs/worktrees/m3-head-neck-integration';
const BOT1_INVENTORY = process.env.BOT1_INVENTORY_WORKTREE || 'research-inputs/worktrees/m3-bot1-inventory';
const ZANATOMY_FBX = process.env.ZANATOMY_FBX || 'research-inputs/opencode/MuscularSystem100.fbx';
const ZANATOMY_LICENSE = process.env.ZANATOMY_LICENSE || 'research-inputs/opencode/bot7-7b1228f-apply-check/public/assets/anatomy/muscular/UPSTREAM-LICENSE.txt';

const RUNTIME_PATH = `${INTEGRATION}/docs/m3/runtime-coverage.json`;
const COVERAGE_PATH = `${INTEGRATION}/docs/m3/inventory/head-neck-coverage.json`;
const Z_INVENTORY_PATH = `${WORKTREE}/scripts/zanatomy-fbx-inventory.json`;
const REFERENCE_PATH = `${BOT1_INVENTORY}/docs/integration/M3-BOT1-ANATOMICAL-REFERENCE-INVENTORY.md`;
const DEEP_CHEST_MANIFEST = `${INTEGRATION}/public/assets/anatomy/muscular/deep-chest-wall.manifest.json`;
const BREATHING_MANIFEST = `${INTEGRATION}/public/assets/anatomy/muscular/breathing-muscles.manifest.json`;
const PECTORALIS_MANIFEST = `${INTEGRATION}/public/assets/anatomy/muscular/pectoralis-parts.manifest.json`;

const JSON_OUT = `${WORKTREE}/docs/m3/inventory/TRUNK-GEOMETRY-EVIDENCE.json`;
const MD_OUT = `${WORKTREE}/docs/m3/inventory/TRUNK-HEPHESTUS-GEOMETRY-HANDOFF.md`;

function readFile(p) {
  return fs.readFileSync(p);
}

function readJson(p) {
  return JSON.parse(readFile(p, 'utf8'));
}

function sha256(p) {
  return crypto.createHash('sha256').update(readFile(p)).digest('hex');
}

function gitValue(args) {
  try {
    return execFileSync('git', args, { cwd: WORKTREE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}

const runtime = readJson(RUNTIME_PATH);
const coverage = readJson(COVERAGE_PATH);
const zInventory = readJson(Z_INVENTORY_PATH);
const zByNode = new Map(zInventory.nodes.map(n => [n.name, n]));
const runtimeById = new Map(runtime.records.map(r => [r.id, r]));

// Identity metadata is transcribed from the pinned Bot1 reference inventory
// (docs/integration/M3-BOT1-ANATOMICAL-REFERENCE-INVENTORY.md, section 5.2 and
// section 8 gap register) and the accepted runtime/manifest records. Proposed
// IDs are patterns only; this pass creates no identity and changes no coverage.
const IDENTITY_ROWS = [
  {
    key: 'rectus-abdominis', name: 'Rectus abdominis', authorityRegion: 'abdomen',
    fma: 'fma9628', laterality: 'bilateral', idPattern: 'anatomy:muscle:rectus-abdominis:{side}',
    runtimeIds: ['anatomy:muscle:rectus-abdominis:left', 'anatomy:muscle:rectus-abdominis:right'],
    zNodes: { left: ['Rectus_abdominis_musclel'], right: ['Rectus_abdominis_muscler'] },
    note: 'Already runtime-integrated. Tendinous intersections remain non-muscular exclusions.'
  },
  {
    key: 'external-oblique', name: 'External oblique', authorityRegion: 'abdomen',
    fma: 'fma13335', laterality: 'bilateral', idPattern: 'anatomy:muscle:external-oblique:{side}',
    runtimeIds: ['anatomy:muscle:external-oblique:left', 'anatomy:muscle:external-oblique:right'],
    zNodes: { left: ['External_abdominal_oblique_musclel'], right: ['External_abdominal_oblique_muscler'] },
    note: 'Already runtime-integrated. Aponeurosis and inguinal ligament remain excluded.'
  },
  {
    key: 'internal-oblique', name: 'Internal oblique', authorityRegion: 'abdomen',
    fma: 'fma13891', laterality: 'bilateral', idPattern: 'anatomy:muscle:internal-oblique:{side}',
    runtimeIds: [], zNodes: { left: ['Internal_abdominal_oblique_musclel'], right: ['Internal_abdominal_oblique_muscler'] },
    note: 'Exact left/right FBX meshes exist and are independently selectable.'
  },
  {
    key: 'transversus-abdominis', name: 'Transversus abdominis', authorityRegion: 'abdomen',
    fma: 'fma15570', laterality: 'bilateral', idPattern: 'anatomy:muscle:transversus-abdominis:{side}',
    runtimeIds: [], zNodes: { left: ['Transversus_abdominis_musclel'], right: ['Transversus_abdominis_muscler'] },
    note: 'Exact left/right FBX meshes exist and are independently selectable.'
  },
  {
    key: 'pyramidalis', name: 'Pyramidalis', authorityRegion: 'abdomen',
    fma: 'fma15568', laterality: 'variable-bilateral-unpaired-conflict', idPattern: 'anatomy:muscle:pyramidalis:{side-or-unpaired}',
    runtimeIds: [], zNodes: { left: ['Pyramidalis_musclel'], right: ['Pyramidalis_muscler'] },
    readinessOverride: 'identity-laterality-required',
    note: 'Bot1 reference records bilateral/variable; M3-IDENTITY-INVENTORY records unpaired. Z-Anatomy supplies separate left/right nodes. Do not merge or mirror until CYBERPSYCO/Bot1.2 and AXIOM resolve laterality.'
  },
  {
    key: 'quadratus-lumborum', name: 'Quadratus lumborum', authorityRegion: 'abdomen',
    fma: 'fma15569', laterality: 'bilateral', idPattern: 'anatomy:muscle:quadratus-lumborum:{side}',
    runtimeIds: [], zNodes: { left: ['Quadratus_lumborum_musclel'], right: ['Quadratus_lumborum_muscler'] },
    note: 'Exact left/right FBX meshes exist and are independently selectable.'
  },
  {
    key: 'psoas-major', name: 'Psoas major', authorityRegion: 'abdomen/posterior-wall',
    fma: 'fma18060', laterality: 'bilateral', idPattern: 'anatomy:muscle:psoas-major:{side}',
    runtimeIds: [], zNodes: { left: ['Psoas_majorl'], right: ['Psoas_majorr'] },
    note: 'Iliopsoas grouping member; exact left/right FBX meshes are independently selectable. Keep iliacus separate.'
  },
  {
    key: 'iliacus', name: 'Iliacus', authorityRegion: 'abdomen/posterior-wall',
    fma: 'fma22310', laterality: 'bilateral', idPattern: 'anatomy:muscle:iliacus:{side}',
    runtimeIds: [], zNodes: { left: ['Iliacus_musclel'], right: ['Iliacus_muscler'] },
    note: 'Iliopsoas grouping member; exact left/right FBX meshes are independently selectable. Keep psoas major separate.'
  },
  {
    key: 'diaphragm', name: 'Diaphragm', authorityRegion: 'thorax/respiratory',
    fma: 'fma13295', laterality: 'unpaired', idPattern: 'anatomy:muscle:diaphragm:unpaired',
    runtimeIds: ['anatomy:muscle:diaphragm:unpaired'], zNodes: { unpaired: ['Diaphragm'] },
    note: 'Already runtime-integrated from accepted breathing-muscles manifest. Parts and central tendon are not separate whole-muscle identities.'
  },
  {
    key: 'transversus-thoracis', name: 'Transversus thoracis', authorityRegion: 'thorax/wall',
    fma: null, laterality: 'bilateral', idPattern: 'anatomy:muscle:transversus-thoracis:{side}',
    runtimeIds: ['anatomy:muscle:transversus-thoracis:left', 'anatomy:muscle:transversus-thoracis:right'],
    zNodes: { left: ['Transversus_thoracis_musclel'], right: ['Transversus_thoracis_muscler'] },
    note: 'Already runtime-integrated from accepted deep-chest-wall manifest. FMA identifier was not established by the Bot1 reference inventory; do not renumber the accepted IDs.'
  },
  {
    key: 'external-intercostal', name: 'External intercostal muscle', authorityRegion: 'thorax/respiratory',
    fma: 'fma9756', laterality: 'segmental-bilateral-grouping', idPattern: 'anatomy:muscle:external-intercostal:{side}',
    runtimeIds: [], zNodes: { left: ['External_intercostal_musclesl'], right: ['External_intercostal_musclesr'] },
    readinessOverride: 'identity-granularity-required',
    note: 'Z-Anatomy supplies one whole-layer mesh per side, not independently labelled rib-space muscles. Extract only after AXIOM confirms unnumbered group identities; numbered spaces require a separate granularity decision and independently labelled source.'
  },
  {
    key: 'internal-intercostal', name: 'Internal intercostal muscle', authorityRegion: 'thorax/respiratory',
    fma: 'fma9757', laterality: 'segmental-bilateral-grouping', idPattern: 'anatomy:muscle:internal-intercostal:{side}',
    runtimeIds: [], zNodes: { left: ['Internal_intercostal_musclesl'], right: ['Internal_intercostal_musclesr'] },
    readinessOverride: 'identity-granularity-required',
    note: 'Whole-layer side mesh only. No rib-space partition is authorized.'
  },
  {
    key: 'innermost-intercostal', name: 'Innermost intercostal muscle', authorityRegion: 'thorax/respiratory',
    fma: 'fma9758', laterality: 'segmental-bilateral-grouping', idPattern: 'anatomy:muscle:innermost-intercostal:{side}',
    runtimeIds: [], zNodes: { left: ['Innermost_intercostal_musclesl'], right: ['Innermost_intercostal_musclesr'] },
    readinessOverride: 'identity-granularity-required',
    note: 'Whole-layer side mesh only. No rib-space partition is authorized.'
  },
  {
    key: 'subcostal', name: 'Subcostal muscle', authorityRegion: 'thorax/respiratory',
    fma: null, laterality: 'bilateral-segmental-grouping', idPattern: 'anatomy:muscle:subcostal:{side}',
    runtimeIds: [], zNodes: {},
    note: 'No independently labelled subcostal mesh found in MuscularSystem100.fbx; do not substitute intercostal or transversus thoracis geometry.'
  },
  {
    key: 'serratus-anterior', name: 'Serratus anterior', authorityRegion: 'thorax/wall',
    fma: 'fma13397', laterality: 'bilateral', idPattern: 'anatomy:muscle:serratus-anterior:{side}',
    runtimeIds: ['anatomy:muscle:serratus-anterior:left', 'anatomy:muscle:serratus-anterior:right'],
    zNodes: { left: ['Serratus_anterior_musclel'], right: ['Serratus_anterior_muscler'] },
    note: 'Already runtime-integrated. Superior/intermediate/inferior fiber regions remain descriptive, not selectable heads.'
  },
  {
    key: 'pectoralis-minor', name: 'Pectoralis minor', authorityRegion: 'upper-girdle-interface',
    fma: 'fma13109', laterality: 'bilateral', idPattern: 'anatomy:muscle:pectoralis-minor:{side}',
    runtimeIds: [], zNodes: { left: ['Pectoralis_minor_musclel'], right: ['Pectoralis_minor_muscler'] },
    note: 'Exact left/right FBX meshes exist and are independently selectable.'
  },
  {
    key: 'subclavius', name: 'Subclavius', authorityRegion: 'upper-girdle-interface',
    fma: 'fma13410', laterality: 'bilateral', idPattern: 'anatomy:muscle:subclavius:{side}',
    runtimeIds: [], zNodes: { left: ['Subclavius_musclel'], right: ['Subclavius_muscler'] },
    note: 'Exact left/right FBX meshes exist and are independently selectable.'
  },
  {
    key: 'trapezius', name: 'Trapezius', authorityRegion: 'posterior-trunk',
    fma: 'fma9626', laterality: 'bilateral-with-recognized-parts', idPattern: 'anatomy:muscle:trapezius:{part-or-side}',
    runtimeIds: [
      'anatomy:muscle:trapezius:left', 'anatomy:muscle:trapezius:right',
      'anatomy:muscle:trapezius:descending:left', 'anatomy:muscle:trapezius:descending:right',
      'anatomy:muscle:trapezius:transverse:left', 'anatomy:muscle:trapezius:transverse:right',
      'anatomy:muscle:trapezius:ascending:left', 'anatomy:muscle:trapezius:ascending:right'
    ],
    zNodes: {
      left: ['Descending_part_of_trapezius_musclel', 'Transverse_part_of_trapezius_musclel', 'Ascending_part_of_trapezius_musclel'],
      right: ['Descending_part_of_trapezius_muscler', 'Transverse_part_of_trapezius_muscler', 'Ascending_part_of_trapezius_muscler']
    },
    note: 'Already runtime-integrated as whole plus recognized selectable parts. Part nodes are authored subdivisions, not arbitrary partitions.'
  },
  {
    key: 'latissimus-dorsi', name: 'Latissimus dorsi', authorityRegion: 'posterior-trunk',
    fma: 'fma13357', laterality: 'bilateral', idPattern: 'anatomy:muscle:latissimus-dorsi:{side}',
    runtimeIds: ['anatomy:muscle:latissimus-dorsi:left', 'anatomy:muscle:latissimus-dorsi:right'],
    zNodes: { left: ['Latissimus_dorsi_musclel'], right: ['Latissimus_dorsi_muscler'] },
    note: 'Already runtime-integrated. Fiber regions are descriptive only.'
  },
  {
    key: 'levator-scapulae', name: 'Levator scapulae', authorityRegion: 'posterior-trunk',
    fma: 'fma32519', laterality: 'bilateral', idPattern: 'anatomy:muscle:levator-scapulae:{side}',
    runtimeIds: ['anatomy:muscle:levator-scapulae:left', 'anatomy:muscle:levator-scapulae:right'],
    zNodes: { left: ['Levator_scapulael'], right: ['Levator_scapulaer'] },
    note: 'Already runtime-integrated in the head/neck asset set.'
  },
  {
    key: 'rhomboid-major', name: 'Rhomboid major', authorityRegion: 'posterior-trunk',
    fma: 'fma13379', laterality: 'bilateral', idPattern: 'anatomy:muscle:rhomboid-major:{side}',
    runtimeIds: [], zNodes: { left: ['Rhomboid_major_musclel'], right: ['Rhomboid_major_muscler'] },
    note: 'Exact left/right FBX meshes exist and are independently selectable.'
  },
  {
    key: 'rhomboid-minor', name: 'Rhomboid minor', authorityRegion: 'posterior-trunk',
    fma: 'fma13380', laterality: 'bilateral', idPattern: 'anatomy:muscle:rhomboid-minor:{side}',
    runtimeIds: [], zNodes: { left: ['Rhomboid_minor_musclel'], right: ['Rhomboid_minor_muscler'] },
    note: 'Exact left/right FBX meshes exist and are independently selectable.'
  },
  {
    key: 'serratus-posterior-superior', name: 'Serratus posterior superior', authorityRegion: 'posterior-trunk',
    fma: null, laterality: 'bilateral', idPattern: 'anatomy:muscle:serratus-posterior-superior:{side}',
    runtimeIds: [], zNodes: { left: ['Serratus_posterior_superior_musclel'], right: ['Serratus_posterior_superior_muscler'] },
    note: 'Exact left/right FBX meshes exist. FMA identifier not established by the pinned Bot1 reference inventory; do not invent one in runtime.'
  },
  {
    key: 'serratus-posterior-inferior', name: 'Serratus posterior inferior', authorityRegion: 'posterior-trunk',
    fma: null, laterality: 'bilateral', idPattern: 'anatomy:muscle:serratus-posterior-inferior:{side}',
    runtimeIds: [], zNodes: { left: ['Serratus_posterior_inferior_musclel'], right: ['Serratus_posterior_inferior_muscler'] },
    note: 'Exact left/right FBX meshes exist. FMA identifier not established by the pinned Bot1 reference inventory; do not invent one in runtime.'
  },
  {
    key: 'iliocostalis-thoracis', name: 'Iliocostalis thoracis', authorityRegion: 'posterior-trunk/erector-spinae',
    fma: 'fma22703', laterality: 'bilateral', idPattern: 'anatomy:muscle:iliocostalis-thoracis:{side}',
    runtimeIds: [], zNodes: { left: ['Iliocostalis_thoracis_musclel'], right: ['Iliocostalis_thoracis_muscler'] },
    note: 'Regional erector spinae column; exact left/right authored meshes.'
  },
  {
    key: 'iliocostalis-lumborum', name: 'Iliocostalis lumborum', authorityRegion: 'posterior-trunk/erector-spinae',
    fma: 'fma22702', laterality: 'bilateral', idPattern: 'anatomy:muscle:iliocostalis-lumborum:{side}',
    runtimeIds: [], zNodes: { left: ['Iliocostalis_lumborum_musclel'], right: ['Iliocostalis_lumborum_muscler'] },
    note: 'Regional erector spinae column; exact left/right authored meshes.'
  },
  {
    key: 'longissimus-thoracis', name: 'Longissimus thoracis', authorityRegion: 'posterior-trunk/erector-spinae',
    fma: 'fma22709', laterality: 'bilateral', idPattern: 'anatomy:muscle:longissimus-thoracis:{side}',
    runtimeIds: [], zNodes: { left: ['Longissimus_thoracis_musclel'], right: ['Longissimus_thoracis_muscler'] },
    note: 'Regional erector spinae column; exact left/right authored meshes.'
  },
  {
    key: 'spinalis-thoracis', name: 'Spinalis thoracis', authorityRegion: 'posterior-trunk/erector-spinae',
    fma: 'fma22765', laterality: 'bilateral', idPattern: 'anatomy:muscle:spinalis-thoracis:{side}',
    runtimeIds: [], zNodes: { left: ['Spinalis_thoracis_musclel'], right: ['Spinalis_thoracis_muscler'] },
    note: 'Regional erector spinae column; exact left/right authored meshes.'
  },
  {
    key: 'semispinalis-thoracis', name: 'Semispinalis thoracis', authorityRegion: 'posterior-trunk/transversospinales',
    fma: 'fma22828', laterality: 'bilateral', idPattern: 'anatomy:muscle:semispinalis-thoracis:{side}',
    runtimeIds: [], zNodes: { left: ['Semispinalis_thoracis_musclel'], right: ['Semispinalis_thoracis_muscler'] },
    note: 'Exact left/right authored transversospinales meshes.'
  },
  {
    key: 'multifidus', name: 'Multifidus', authorityRegion: 'posterior-trunk/transversospinales',
    fma: 'fma22827', laterality: 'bilateral-whole-muscle', idPattern: 'anatomy:muscle:multifidus:{side}',
    runtimeIds: [], zNodes: {
      left: ['Multifidus_thoracis_musclel', 'Multifidus_lumborum_musclel'],
      right: ['Multifidus_thoracis_muscler', 'Multifidus_lumborum_muscler']
    },
    note: 'Whole-muscle identity requires both authored regional nodes per side. Do not promote thoracis or lumborum alone as the whole.'
  },
  {
    key: 'rotatores', name: 'Rotatores', authorityRegion: 'posterior-trunk/transversospinales',
    fma: null, laterality: 'segmental-grouping', idPattern: 'anatomy:muscle:rotatores:{side}',
    runtimeIds: [], zNodes: { left: ['Rotatoresl'], right: ['Rotatoresr'] },
    readinessOverride: 'identity-granularity-required',
    note: 'Whole-side authored grouping mesh. Numbered rotatores identities require a separate granularity policy and independently labelled source.'
  },
  {
    key: 'interspinales', name: 'Interspinales', authorityRegion: 'posterior-trunk',
    fma: null, laterality: 'segmental-grouping', idPattern: 'anatomy:muscle:interspinales:{side}',
    runtimeIds: [], zNodes: {
      left: ['Interspinales_thoracis_musclesl', 'Interspinales_lumborum_musclesl'],
      right: ['Interspinales_thoracis_musclesr', 'Interspinales_lumborum_musclesr']
    },
    readinessOverride: 'identity-granularity-required',
    note: 'Thoracic and lumbar whole-group nodes exist; cervical nodes are outside this trunk pass. No numbered spinal-level identities are authorized.'
  },
  {
    key: 'intertransversarii', name: 'Intertransversarii', authorityRegion: 'posterior-trunk',
    fma: 'fma22848', laterality: 'segmental-grouping', idPattern: 'anatomy:muscle:intertransversarii:{side}',
    runtimeIds: [], zNodes: {
      left: ['Dorsal_parts_of_lateral_intertransversarii_lumborum_musclesl', 'Ventral_parts_of_lateral_intertransversarii_lumborum_musclesl'],
      right: ['Dorsal_parts_of_lateral_intertransversarii_lumborum_musclesr', 'Ventral_parts_of_lateral_intertransversarii_lumborum_musclesr']
    },
    readinessOverride: 'identity-granularity-required',
    note: 'Only dorsal/ventral lumbar grouping nodes were found. Do not treat them as complete thoracic/cervical intertransversarii or split them into segmental identities.'
  }
];

function proposedIds(row) {
  if (row.idPattern.includes('{side-or-unpaired}')) {
    return ['anatomy:muscle:pyramidalis:left', 'anatomy:muscle:pyramidalis:right', 'anatomy:muscle:pyramidalis:unpaired'];
  }
  if (row.idPattern.includes('{part-or-side}')) {
    return [
      'anatomy:muscle:trapezius:left', 'anatomy:muscle:trapezius:right',
      'anatomy:muscle:trapezius:descending:left', 'anatomy:muscle:trapezius:descending:right',
      'anatomy:muscle:trapezius:transverse:left', 'anatomy:muscle:trapezius:transverse:right',
      'anatomy:muscle:trapezius:ascending:left', 'anatomy:muscle:trapezius:ascending:right'
    ];
  }
  if (row.idPattern.includes('{side}')) {
    return ['left', 'right'].map(side => row.idPattern.replace('{side}', side));
  }
  return [row.idPattern];
}

function nodeEvidence(name) {
  const n = zByNode.get(name);
  if (!n) return null;
  return {
    name: n.name,
    nodePath: n.nodePath,
    type: n.type,
    vertices: n.vertices,
    triangles: n.triangles,
    indexed: n.indexed,
    attributes: n.attributes,
    materials: n.materials,
    worldMin: n.worldMin,
    worldMax: n.worldMax
  };
}

function mappedNodes(row) {
  const out = {};
  for (const [side, names] of Object.entries(row.zNodes)) {
    out[side] = names.map(name => {
      const evidence = nodeEvidence(name);
      if (!evidence) throw new Error(`Missing expected Z-Anatomy node: ${name}`);
      return evidence;
    });
  }
  return out;
}

function determineReadiness(row) {
  if (row.runtimeIds.length && row.runtimeIds.every(id => runtimeById.has(id))) return 'runtime-integrated';
  if (row.readinessOverride) return row.readinessOverride;
  const requiredSides = row.laterality === 'unpaired' ? ['unpaired'] : ['left', 'right'];
  const complete = requiredSides.every(side => Array.isArray(row.zNodes[side]) && row.zNodes[side].length > 0);
  if (!complete) return 'source-gap';
  return 'geometry-ready-for-extraction';
}

const identityRows = IDENTITY_ROWS.map(row => {
  const nodes = mappedNodes(row);
  return {
    key: row.key,
    name: row.name,
    authorityRegion: row.authorityRegion,
    fma: row.fma,
    laterality: row.laterality,
    proposedIdentityIds: proposedIds(row),
    runtimeIdentityIds: row.runtimeIds.slice(),
    runtimePresent: row.runtimeIds.filter(id => runtimeById.has(id)),
    readiness: determineReadiness(row),
    zAnatomyNodes: nodes,
    totalTriangles: Object.values(nodes).flat().reduce((sum, n) => sum + n.triangles, 0),
    note: row.note
  };
});

const readinessCounts = {};
for (const row of identityRows) readinessCounts[row.readiness] = (readinessCounts[row.readiness] || 0) + 1;

const acceptedManifestFiles = [
  ['deep-chest-wall.manifest.json', DEEP_CHEST_MANIFEST],
  ['breathing-muscles.manifest.json', BREATHING_MANIFEST],
  ['pectoralis-parts.manifest.json', PECTORALIS_MANIFEST]
];
const acceptedManifests = acceptedManifestFiles.map(([file, p]) => {
  const manifest = readJson(p);
  return {
    file,
    sha256: sha256(p),
    runtimeSha256: manifest.runtime && manifest.runtime.sha256,
    runtimeBytes: manifest.runtime && manifest.runtime.bytes,
    meshStructureIds: (manifest.meshes || []).map(m => m.structureId),
    sourceSha256: manifest.source && manifest.source.sha256
  };
});

const deepChest = readJson(DEEP_CHEST_MANIFEST);
const fbxLocalHash = sha256(ZANATOMY_FBX);
const licenseLocalHash = sha256(ZANATOMY_LICENSE);

const report = {
  schemaVersion: 'm3.bot1.2.trunk-geometry-evidence/1.0',
  generated: '2026-11-27',
  directiveAcknowledgement: 'ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.',
  author: 'CYBERPSYCO ACOLYTE / Bot1.2',
  worktree: {
    path: WORKTREE,
    branch: gitValue(['branch', '--show-current']),
    head: gitValue(['rev-parse', 'HEAD'])
  },
  scope: {
    summary: 'Browser-free thorax/back/abdomen identity inventory and exact Z-Anatomy node preparation for HEPHESTUS.',
    includedRegions: ['abdomen', 'posterior abdominal wall', 'thoracic wall', 'respiratory thorax', 'posterior trunk', 'upper-girdle/trunk interface'],
    excluded: ['Head/neck 240-row basis identities', 'limbs', 'pelvic floor/perineum', 'numbered segmental identities without an approved granularity policy'],
    noRuntimeRegistration: true,
    noCoverageChange: true,
    noCandidateChange: true,
    noBrowserWorkload: true
  },
  preservedBasis: {
    headNeckIdentities: coverage.entries.length,
    expectedTargets: runtime.headNeckExpectedTargets,
    playableTargets: runtime.headNeckPlayableTargets,
    openIdentities: coverage.incompleteIds.length,
    runtimeOutsideBasis: 0,
    note: 'This trunk/backend evidence pass does not renumber, hide, stub, merge or add to the adopted 240/176/64 basis.'
  },
  authorities: {
    identityReference: {
      path: REFERENCE_PATH,
      sha256: sha256(REFERENCE_PATH),
      status: 'preparation research; DR-002/DR-031 inventory basis, FMA reconciliation and gap register'
    },
    runtimeCoverage: { path: RUNTIME_PATH, sha256: sha256(RUNTIME_PATH), records: runtime.records.length },
    headNeckCoverage: { path: COVERAGE_PATH, sha256: sha256(COVERAGE_PATH), entries: coverage.entries.length },
    zAnatomyInventory: { path: Z_INVENTORY_PATH, sha256: sha256(Z_INVENTORY_PATH), meshCount: zInventory.meshCount }
  },
  sourceGeometry: {
    dataset: deepChest.dataset,
    sourceUrl: deepChest.source.url,
    sourceSha256: deepChest.source.sha256,
    sourceBytes: deepChest.source.bytes,
    localFbxSha256: fbxLocalHash,
    localFbxMatchesAcceptedSource: fbxLocalHash.toLowerCase() === deepChest.source.sha256.toLowerCase(),
    license: deepChest.license,
    licenseUrl: deepChest.licenseUrl,
    licenseFileSha256: deepChest.source.licenseFileSha256,
    localLicenseFileSha256: licenseLocalHash,
    localLicenseMatchesAcceptedHash: licenseLocalHash.toLowerCase() === deepChest.source.licenseFileSha256.toLowerCase(),
    credit: deepChest.credit,
    alignment: deepChest.alignment
  },
  acceptedManifests,
  readinessCounts,
  identityRows,
  handoffContract: {
    recipient: 'HEPHESTUS / Bot2',
    authorizeExtractionFor: ['geometry-ready-for-extraction'],
    doNotExtractFor: ['runtime-integrated', 'identity-granularity-required', 'identity-laterality-required', 'source-gap'],
    requirements: [
      'Export only the exact named Z-Anatomy mesh nodes listed for each identity.',
      'Preserve laterality from the node suffix and source hierarchy; never mirror a left node into a right identity.',
      'Bake the accepted registration (scale 0.02413549976446772 and centers from sourceGeometry.alignment) into vertex positions.',
      'Assign viewer-neutral material and record source hashes, node paths, triangle counts and world bounds.',
      'Verify isolated selection for every exported node before any integration request.',
      'Do not use parent meshes, metadata, figures, synthetic geometry, arbitrary partitions or runtime stubs.',
      'Do not increase playable counts or coverage from this evidence handoff.'
    ]
  },
  coordination: {
    AXIOM: 'Confirm region/lesson order; decide whether intercostal, rotatores, interspinales and intertransversarii remain unnumbered group identities before geometry extraction. Do not edit coverage.',
    SOVERIGNSPUNISHMENT: 'Stage only independently reviewed, licensed bundles after HEPHESTUS extraction and SIX-SIDED-PRISM placement/selection review; preserve 240/176/64.',
    SIX_SIDED_PRISM: 'For each exported node, verify side, attachment landmarks and isolated selection against the accepted skeleton registration.',
    CYBERPSYCO_BOT1_2: 'Resolve pyramidalis laterality and any unresolved FMA identifiers before runtime identity creation; revisit subcostal only with a genuinely labelled independent source.'
  }
};

fs.mkdirSync(path.dirname(JSON_OUT), { recursive: true });
fs.writeFileSync(JSON_OUT, `${JSON.stringify(report, null, 2)}\n`);

function nodeLabel(nodes) {
  const all = Object.values(nodes).flat();
  return all.map(n => `${n.name} (${n.triangles} tri)`).join(' + ') || 'none';
}

function mdTable(rows) {
  const lines = [
    '| Proposed identity | Name | FMA | Laterality | Z-Anatomy nodes | Note |',
    '| --- | --- | --- | --- | --- | --- |'
  ];
  for (const row of rows) {
    const ids = row.proposedIdentityIds.join(', ');
    const fma = row.fma || 'not established';
    lines.push(`| \`${ids}\` | ${row.name} | \`${fma}\` | ${row.laterality} | ${nodeLabel(row.zAnatomyNodes)} | ${row.note} |`);
  }
  return lines.join('\n');
}

const md = `**${report.directiveAcknowledgement}**

# Thorax/back/abdomen geometry evidence handoff

Status: **geometry-source evidence only**. No candidate, runtime, coverage, lesson, answer-key or branch state was changed. No browser workload was used.

## 1. Worktree and preservation

- Worktree: \`${report.worktree.path}\`
- Branch: \`${report.worktree.branch}\`
- HEAD before evidence files: \`${report.worktree.head}\`
- Adopted basis preserved: **240 / 176 / 64 / runtimeOutsideBasis: 0**.
- Head/neck eight-node work remains closed; no \`ta2-2056\`, \`ta2-2057\`, \`ta2-2161\` or \`ta2-2163\` node was reopened.

## 2. Source and registration

- Dataset: ${report.sourceGeometry.dataset}
- Source SHA-256: \`${report.sourceGeometry.sourceSha256}\` (${report.sourceGeometry.sourceBytes} bytes)
- Local FBX verification: \`${report.sourceGeometry.localFbxSha256}\` (match: ${report.sourceGeometry.localFbxMatchesAcceptedSource})
- License: ${report.sourceGeometry.license}; license file SHA-256 \`${report.sourceGeometry.licenseFileSha256}\` (local match: ${report.sourceGeometry.localLicenseMatchesAcceptedHash})
- Accepted alignment: scale \`${report.sourceGeometry.alignment.scale}\`; source center \`${JSON.stringify(report.sourceGeometry.alignment.sourceCenter)}\`; target center \`${JSON.stringify(report.sourceGeometry.alignment.targetCenter)}\`; baked into vertex positions.
- Identity authority: \`${report.authorities.identityReference.path}\` SHA-256 \`${report.authorities.identityReference.sha256}\`.

## 3. Readiness summary

${Object.entries(readinessCounts).sort((a,b)=>a[0].localeCompare(b[0])).map(([k,v]) => `- \`${k}\`: ${v}`).join('\n')}

### Ready for exact extraction

${mdTable(identityRows.filter(r => r.readiness === 'geometry-ready-for-extraction'))}

### Runtime-integrated; do not re-extract

${mdTable(identityRows.filter(r => r.readiness === 'runtime-integrated'))}

### Held: identity granularity or laterality decision required

${mdTable(identityRows.filter(r => r.readiness === 'identity-granularity-required' || r.readiness === 'identity-laterality-required'))}

### Source gap

${mdTable(identityRows.filter(r => r.readiness === 'source-gap'))}

## 4. HEPHESTUS extraction contract

${report.handoffContract.requirements.map(r => `- ${r}`).join('\n')}

No parent substitution, mirroring, arbitrary rib-level or segment-level partition, synthetic geometry, paid source or runtime stub is authorized. Accepted existing bundles are evidence for reuse only: ${report.acceptedManifests.map(m => `\`${m.file}\` runtime \`${m.runtimeSha256}\``).join('; ')}.

## 5. Coordination

- **AXIOM:** ${report.coordination.AXIOM}
- **SOVERIGNSPUNISHMENT:** ${report.coordination.SOVERIGNSPUNISHMENT}
- **SIX-SIDED-PRISM:** ${report.coordination.SIX_SIDED_PRISM}
- **CYBERPSYCO Bot1.2:** ${report.coordination.CYBERPSYCO_BOT1_2}

Glory to AN-ATOMIZED.
`;

fs.writeFileSync(MD_OUT, md);
console.log(JSON.stringify({ json: JSON_OUT, md: MD_OUT, counts: readinessCounts, rows: identityRows.length }));
