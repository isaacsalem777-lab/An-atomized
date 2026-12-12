'use strict';

const fs = require('fs');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const path = require('path');

const WORKTREE = 'research-inputs/worktrees/m3-hn-bot1-facial';
const CANDIDATE = 'research-inputs/worktrees/an-atomized-terminal/m3-head-neck-integration';
const REF = 'research-inputs/worktrees/m3-bot1-inventory/docs/integration/M3-BOT1-ANATOMICAL-REFERENCE-INVENTORY.md';
const IDENTITY = 'research-inputs/worktrees/m3-bot1-inventory/M3-IDENTITY-INVENTORY.md';
const RUNTIME = `${CANDIDATE}/docs/m3/runtime-coverage.json`;
const ZINV = `${WORKTREE}/scripts/zanatomy-fbx-inventory.json`;
const TRUNK = `${WORKTREE}/docs/m3/inventory/TRUNK-GEOMETRY-EVIDENCE.json`;
const HN_LEDGER = `${WORKTREE}/docs/m3/inventory/HEAD-NECK-IDENTITY-LEDGER.json`;
const HN_GAP = `${WORKTREE}/docs/m3/inventory/HEAD-NECK-SOURCE-GAP-REPORT.json`;
const AXIOM_MD = 'research-inputs/worktrees/axiom-limb-trunk-order/docs/curriculum/AXIOM-REGIONAL-ORDER-6b4114e.md';
const AXIOM_JSON = 'research-inputs/worktrees/axiom-limb-trunk-order/docs/curriculum/regional-order-6b4114e.json';
const FBX = 'research-inputs/opencode/MuscularSystem100.fbx';
const LICENSE = 'research-inputs/opencode/bot7-7b1228f-apply-check/public/assets/anatomy/muscular/UPSTREAM-LICENSE.txt';
const OUT_JSON = `${WORKTREE}/docs/m3/inventory/LIMB-HAND-FOOT-TORSO-GEOMETRY-EVIDENCE.json`;
const OUT_MD = `${WORKTREE}/docs/m3/inventory/LIMB-HAND-FOOT-TORSO-HEPHESTUS-GEOMETRY-HANDOFF.md`;
const DIRECTIVE = 'ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.';
const PRE_EVIDENCE_HEAD = '81e3394e3a4d8936f9f4f00ec3788b80c3789d1a';
const TARGET_HEAD = '6b4114e439f5afe0b8e941ffa504b0e7b4ded9dd';
const OWNED_BRANCH = 'bot1/facial-anatomy-continuation';

const hashFile = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const git = (cwd, args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
const bilat = stem => [`anatomy:muscle:${stem}:left`, `anatomy:muscle:${stem}:right`];
const pair = base => ({ left: [base + 'l'], right: [base + 'r'] });
const multi = (...bases) => ({ left: bases.map(b => b + 'l'), right: bases.map(b => b + 'r') });
const nodesFromHeads = heads => multi(...heads.map(h => h.nodeBase));
const idsFromHeads = (stem, heads) => [...bilat(stem), ...heads.flatMap(h => bilat(`${stem}:${h.id}`))];

function spec(o) {
  const heads = o.heads || [];
  const nodes = o.nodes || (heads.length ? nodesFromHeads(heads) : o.nodeBase ? pair(o.nodeBase) : { left: [], right: [] });
  const ids = o.ids || (heads.length ? idsFromHeads(o.idStem || o.key, heads) : o.nodeBase || o.idStem || o.key ? bilat(o.idStem || o.key) : []);
  return {
    key: o.key,
    name: o.name,
    region: o.region,
    authoritySection: o.authoritySection,
    fma: o.fma,
    cls: o.cls,
    idStem: o.idStem || o.key,
    proposedIdentityIds: ids,
    nodes,
    readiness: o.readiness || 'geometry-ready-for-extraction',
    note: o.note || '',
    heads: heads.map(h => ({ id: `anatomy:muscle:${o.idStem || o.key}:${h.id}`, label: h.label, nodeBases: [h.nodeBase + 'l', h.nodeBase + 'r'] })),
    groupingMembers: o.groupingMembers || [],
    identityDecisionRequired: o.identityDecisionRequired || false,
    unregisteredGeometryIdentityIds: o.unregisteredGeometryIdentityIds || [],
    exclusions: o.exclusions || [],
  };
}

const bicepsHeads = [
  { id: 'long', label: 'Long head of biceps brachii', nodeBase: 'Long_head_of_biceps_brachii' },
  { id: 'short', label: 'Short head of biceps brachii', nodeBase: 'Short_head_of_biceps_brachii' },
];
const tricepsHeads = [
  { id: 'long', label: 'Long head of triceps brachii', nodeBase: 'Long_head_of_triceps_brachii' },
  { id: 'lateral', label: 'Lateral head of triceps brachii', nodeBase: 'Lateral_head_of_triceps_brachii' },
  { id: 'medial', label: 'Medial head of triceps brachii', nodeBase: 'Medial_head_of_triceps_brachii' },
];
const deltoidParts = [
  { id: 'clavicular', label: 'Clavicular part of deltoid', nodeBase: 'Clavicular_part_of_deltoid_muscle' },
  { id: 'acromial', label: 'Acromial part of deltoid', nodeBase: 'Acromial_part_of_deltoid_muscle' },
  { id: 'scapular-spinal', label: 'Scapular spinal part of deltoid', nodeBase: 'Scapular_spinal_part_of_deltoid_muscle' },
];
const pecMajorParts = [
  { id: 'clavicular', label: 'Clavicular part of pectoralis major', nodeBase: 'Clavicular_head_of_pectoralis_major_muscle' },
  { id: 'sternocostal', label: 'Sternocostal part of pectoralis major', nodeBase: 'Sternocostal_head_of_pectoralis_major_muscle' },
  { id: 'abdominal', label: 'Abdominal part of pectoralis major', nodeBase: '(Abdominal_part_of_pectoralis_major_muscle)' },
];
const bicepsFemorisHeads = [
  { id: 'long', label: 'Long head of biceps femoris', nodeBase: 'Long_head_of_biceps_femoris' },
  { id: 'short', label: 'Short head of biceps femoris', nodeBase: 'Short_head_of_biceps_femoris' },
];
const gastrocnemiusHeads = [
  { id: 'medial', label: 'Medial head of gastrocnemius', nodeBase: 'Medial_head_of_gastrocnemius' },
  { id: 'lateral', label: 'Lateral head of gastrocnemius', nodeBase: 'Lateral_head_of_gastrocnemius' },
];

const specs = [
  // 5.3 upper limb / shoulder / arm / forearm: arm priority first.
  spec({ key: 'pectoralis-major', name: 'Pectoralis major', region: 'arm', authoritySection: '5.3', fma: 'fma9627', cls: 'Bilateral; recognized parts', heads: pecMajorParts, readiness: 'runtime-integrated', unregisteredGeometryIdentityIds: bilat('pectoralis-major:abdominal'), note: 'Whole and clavicular/sternocostal parts are runtime-integrated. The accepted pectoralis-parts manifest also contains abdominal-part meshes, but runtime coverage registers no abdominal-part identities; keep those two IDs open as geometry-backed, unregistered evidence.' }),
  spec({ key: 'deltoid', name: 'Deltoid', region: 'arm', authoritySection: '5.3', fma: 'fma32521', cls: 'Bilateral; recognized parts', heads: deltoidParts, readiness: 'runtime-integrated', note: 'Already runtime-integrated as whole plus clavicular/anterior, acromial/middle and scapular-spinal/posterior parts. Preserve the existing runtime part IDs; do not rename to anterior/middle/posterior.' }),
  spec({ key: 'supraspinatus', name: 'Supraspinatus', region: 'arm', authoritySection: '5.3', fma: 'fma9629', cls: 'Bilateral; rotator cuff member', nodeBase: 'Supraspinatus_muscle', readiness: 'runtime-integrated', note: 'Rotator cuff membership is not a whole identity; keep the four cuff muscles distinct.' }),
  spec({ key: 'infraspinatus', name: 'Infraspinatus', region: 'arm', authoritySection: '5.3', fma: 'fma32546', cls: 'Bilateral; rotator cuff member', nodeBase: 'Infraspinatus_muscle', readiness: 'runtime-integrated', note: 'Independently selectable exact node pair.' }),
  spec({ key: 'teres-minor', name: 'Teres minor', region: 'arm', authoritySection: '5.3', fma: 'fma32550', cls: 'Bilateral; rotator cuff member', nodeBase: 'Teres_minor_muscle', readiness: 'runtime-integrated', note: 'Do not conflate with teres major.' }),
  spec({ key: 'subscapularis', name: 'Subscapularis', region: 'arm', authoritySection: '5.3', fma: 'fma13413', cls: 'Bilateral; rotator cuff member', nodeBase: 'Subscapularis_muscle', readiness: 'runtime-integrated', note: 'Fiber regions are descriptive only.' }),
  spec({ key: 'biceps-brachii', name: 'Biceps brachii', region: 'arm', authoritySection: '5.3', fma: 'fma37670', cls: 'Bilateral; true heads', heads: bicepsHeads, readiness: 'runtime-integrated', note: 'Whole and both true heads are already runtime-integrated.' }),
  spec({ key: 'triceps-brachii', name: 'Triceps brachii', region: 'arm', authoritySection: '5.3', fma: 'fma37688', cls: 'Bilateral; true heads', heads: tricepsHeads, readiness: 'runtime-integrated', note: 'Whole and all three true heads are already runtime-integrated.' }),
  spec({ key: 'teres-major', name: 'Teres major', region: 'arm', authoritySection: '5.3', fma: 'fma32549', cls: 'Bilateral', nodeBase: 'Teres_major_muscle', note: 'Not a rotator cuff member; exact sided meshes exist.' }),
  spec({ key: 'coracobrachialis', name: 'Coracobrachialis', region: 'arm', authoritySection: '5.3', fma: 'fma37664', cls: 'Bilateral', nodeBase: 'Coracobrachialis_muscle', note: 'Pirogoff aponeurosis is not part of this identity.' }),
  spec({ key: 'brachialis', name: 'Brachialis', region: 'arm', authoritySection: '5.3', fma: 'fma37667', cls: 'Bilateral', nodeBase: 'Brachialis_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'brachioradialis', name: 'Brachioradialis', region: 'arm', authoritySection: '5.3', fma: 'fma38485', cls: 'Bilateral', nodeBase: 'Brachioradialis_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'anconeus', name: 'Anconeus', region: 'arm', authoritySection: '5.3', fma: 'fma37704', cls: 'Bilateral', nodeBase: 'Anconeus_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'pronator-teres', name: 'Pronator teres', region: 'arm', authoritySection: '5.3', fma: 'fma38450', cls: 'Bilateral', nodes: multi('Superficial_head_of_pronator_teres', 'Deep_head_of_pronator_teres'), note: 'Whole-muscle identity requires both authored head nodes per side. Do not promote either head alone without a separate granularity decision.' }),
  spec({ key: 'pronator-quadratus', name: 'Pronator quadratus', region: 'arm', authoritySection: '5.3', fma: 'fma38453', cls: 'Bilateral', nodeBase: 'Pronator_quadratus', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'supinator', name: 'Supinator', region: 'arm', authoritySection: '5.3', fma: 'fma38512', cls: 'Bilateral', nodeBase: 'Supinator', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'flexor-carpi-radialis', name: 'Flexor carpi radialis', region: 'arm', authoritySection: '5.3', fma: 'fma38459', cls: 'Bilateral', nodeBase: 'Flexor_carpi_radialis', note: 'Its tendon sheath is excluded.' }),
  spec({ key: 'palmaris-longus', name: 'Palmaris longus', region: 'arm', authoritySection: '5.3', fma: 'fma38462', cls: 'Bilateral', nodeBase: 'Palmaris_longus_muscle', note: 'Exact mesh pair; presence variation is not asserted by the pinned reference inventory.' }),
  spec({ key: 'flexor-carpi-ulnaris', name: 'Flexor carpi ulnaris', region: 'arm', authoritySection: '5.3', fma: 'fma38465', cls: 'Bilateral', nodes: multi('Humeral_head_of_flexor_carpi_ulnaris', 'Ulnar_head_of_flexor_carpi_ulnaris'), note: 'Whole identity requires both authored head nodes per side.' }),
  spec({ key: 'flexor-digitorum-superficialis', name: 'Flexor digitorum superficialis', region: 'arm', authoritySection: '5.3', fma: 'fma38469', cls: 'Bilateral', nodes: multi('Humero-ulnar_head_of_flexor_digitorum_superficialis', 'Radial_head_of_flexor_digitorum_superficialis'), note: 'Whole identity requires both authored head nodes per side; tendon sheaths excluded.' }),
  spec({ key: 'flexor-pollicis-longus', name: 'Flexor pollicis longus', region: 'arm', authoritySection: '5.3', fma: 'fma38481', cls: 'Bilateral', nodeBase: 'Flexor_pollicis_longus', note: 'Exact mesh pair; sheath excluded.' }),
  spec({ key: 'flexor-digitorum-profundus', name: 'Flexor digitorum profundus', region: 'arm', authoritySection: '5.3', fma: 'fma38478', cls: 'Bilateral', nodeBase: 'Flexor_digitorum_profundus', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'extensor-carpi-radialis-longus', name: 'Extensor carpi radialis longus', region: 'arm', authoritySection: '5.3', fma: 'fma38494', cls: 'Bilateral', nodeBase: 'Extensor_carpi_radialis_longus', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'extensor-carpi-radialis-brevis', name: 'Extensor carpi radialis brevis', region: 'arm', authoritySection: '5.3', fma: 'fma38497', cls: 'Bilateral', nodeBase: 'Extensor_carpi_radialis_brevis', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'extensor-digitorum', name: 'Extensor digitorum', region: 'arm', authoritySection: '5.3', fma: 'fma38500', cls: 'Bilateral', nodeBase: 'Extensor_digitorum', note: 'Exact whole-muscle mesh pair; shared tendon sheath excluded.' }),
  spec({ key: 'extensor-digiti-minimi', name: 'Extensor digiti minimi', region: 'arm', authoritySection: '5.3', fma: 'fma38503', cls: 'Bilateral', nodeBase: 'Extensor_digiti_minimi', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'extensor-carpi-ulnaris', name: 'Extensor carpi ulnaris', region: 'arm', authoritySection: '5.3', fma: 'fma38506', cls: 'Bilateral', nodes: multi('Humeral_head_of_extensor_carpi_ulnaris', 'Ulnar_head_of_extensor_carpi_ulnaris'), note: 'Whole identity requires both authored head nodes per side; sheath excluded.' }),
  spec({ key: 'abductor-pollicis-longus', name: 'Abductor pollicis longus', region: 'arm', authoritySection: '5.3', fma: 'fma38515', cls: 'Bilateral', nodeBase: 'Abductor_pollicis_longus', note: 'Exact forearm mesh pair; do not substitute the thumb tendon sheath.' }),
  spec({ key: 'extensor-pollicis-brevis', name: 'Extensor pollicis brevis', region: 'arm', authoritySection: '5.3', fma: 'fma38518', cls: 'Bilateral', nodeBase: 'Extensor_pollicis_brevis', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'extensor-pollicis-longus', name: 'Extensor pollicis longus', region: 'arm', authoritySection: '5.3', fma: 'fma38521', cls: 'Bilateral', nodeBase: 'Extensor_pollicis_longus', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'extensor-indicis', name: 'Extensor indicis', region: 'arm', authoritySection: '5.3', fma: 'fma38524', cls: 'Bilateral', nodeBase: 'Extensor_indicis', note: 'Exact independently selectable left/right meshes.' }),

  // 5.3 hands.
  spec({ key: 'abductor-pollicis-brevis', name: 'Abductor pollicis brevis', region: 'hands', authoritySection: '5.3', fma: 'fma37373', cls: 'Bilateral; thenar grouping member', nodeBase: 'Abductor_pollicis_brevis', note: 'Thenar grouping is not a whole identity; this muscle remains distinct.' }),
  spec({ key: 'opponens-pollicis', name: 'Opponens pollicis', region: 'hands', authoritySection: '5.3', fma: 'fma37379', cls: 'Bilateral; thenar grouping member', nodeBase: 'Opponens_pollicis_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'flexor-pollicis-brevis', name: 'Flexor pollicis brevis', region: 'hands', authoritySection: '5.3', fma: 'fma37378', cls: 'Bilateral; thenar grouping member', nodes: multi('Superficial_head_of_flexor_pollicis_brevis', 'Deep_head_of_flexor_pollicis_brevis'), note: 'Whole identity requires both authored head nodes per side; no separate head IDs are proposed without granularity policy.' }),
  spec({ key: 'adductor-pollicis', name: 'Adductor pollicis', region: 'hands', authoritySection: '5.3', fma: 'fma37380', cls: 'Bilateral; thenar grouping member', nodes: multi('Oblique_head_of_adductor_pollicis', 'Transverse_head_of_adductor_pollicis'), note: 'Whole identity requires both authored head nodes per side.' }),
  spec({ key: 'abductor-digiti-minimi-of-hand', name: 'Abductor digiti minimi of hand', region: 'hands', authoritySection: '5.3', fma: 'fma37382', cls: 'Bilateral; hypothenar grouping member', nodeBase: 'Abductor_digiti_minimi_of_hand', note: 'Hand identity; do not substitute the foot abductor.' }),
  spec({ key: 'flexor-digiti-minimi-brevis-of-hand', name: 'Flexor digiti minimi brevis of hand', region: 'hands', authoritySection: '5.3', fma: 'fma37383', cls: 'Bilateral; hypothenar grouping member', nodeBase: 'Flexor_digiti_minimi_of_hand', note: 'Hand identity; do not substitute the foot muscle.' }),
  spec({ key: 'opponens-digiti-minimi-of-hand', name: 'Opponens digiti minimi of hand', region: 'hands', authoritySection: '5.3', fma: 'fma37384', cls: 'Bilateral; hypothenar grouping member', nodeBase: 'Opponens_digiti_minimi_muscle_of_hand', note: 'Exact independently selectable left/right meshes; preserve the authored node label.' }),
  spec({ key: 'lumbrical-of-hand', name: 'Lumbrical of hand', region: 'hands', authoritySection: '5.3', fma: 'fma37385', cls: 'Segmental bilateral grouping', nodeBase: 'Lumbrical_muscles_of_hand', readiness: 'identity-granularity-required', note: 'One whole-layer grouping mesh per side. Numbered lumbrical identities require a separate granularity policy and independently labelled source.' }),
  spec({ key: 'palmar-interosseous-of-hand', name: 'Palmar interosseous of hand', region: 'hands', authoritySection: '5.3', fma: 'fma37419', cls: 'Segmental bilateral grouping', nodeBase: 'Palmar_interossei_muscles', readiness: 'identity-granularity-required', note: 'Whole-group mesh per side only; no numbered partition is authorized.' }),
  spec({ key: 'dorsal-interosseous-of-hand', name: 'Dorsal interosseous of hand', region: 'hands', authoritySection: '5.3', fma: 'fma37418', cls: 'Segmental bilateral grouping', nodeBase: 'Dorsal_interossei_muscles_of_hand', readiness: 'identity-granularity-required', note: 'Whole-group mesh per side only; no numbered partition is authorized.' }),

  // 5.4 lower limb / hip / thigh / leg.
  spec({ key: 'gluteus-maximus', name: 'Gluteus maximus', region: 'leg', authoritySection: '5.4', fma: 'fma22314', cls: 'Bilateral', nodeBase: 'Gluteus_maximus_muscle', readiness: 'runtime-integrated', note: 'Already runtime-integrated.' }),
  spec({ key: 'gluteus-medius', name: 'Gluteus medius', region: 'leg', authoritySection: '5.4', fma: 'fma22315', cls: 'Bilateral', nodeBase: 'Gluteus_medius_muscle', readiness: 'runtime-integrated', note: 'Already runtime-integrated.' }),
  spec({ key: 'gluteus-minimus', name: 'Gluteus minimus', region: 'leg', authoritySection: '5.4', fma: 'fma22317', cls: 'Bilateral', nodeBase: 'Gluteus_minimus_muscle', readiness: 'runtime-integrated', note: 'Already runtime-integrated.' }),
  spec({ key: 'tensor-fasciae-latae', name: 'Tensor fasciae latae', region: 'leg', authoritySection: '5.4', fma: 'fma22423', cls: 'Bilateral', nodeBase: 'Tensor_fasciae_latae', exclusions: ['Iliotibial_tractl', 'Iliotibial_tractr'], note: 'Exact muscle node pair exists. Iliotibial tract is fascia and is excluded.' }),
  spec({ key: 'piriformis', name: 'Piriformis', region: 'leg', authoritySection: '5.4', fma: 'fma19082', cls: 'Bilateral', nodeBase: 'Piriformis_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'obturator-internus', name: 'Obturator internus', region: 'leg', authoritySection: '5.4', fma: 'fma22298', cls: 'Bilateral', nodeBase: 'Obturator_internus', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'obturator-externus', name: 'Obturator externus', region: 'leg', authoritySection: '5.4', fma: 'fma22299', cls: 'Bilateral', nodeBase: 'Obturator_externus', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'gemellus-superior', name: 'Gemellus superior', region: 'leg', authoritySection: '5.4', fma: 'fma22318', cls: 'Bilateral', nodeBase: 'Superior_gemellus_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'gemellus-inferior', name: 'Gemellus inferior', region: 'leg', authoritySection: '5.4', fma: 'fma22320', cls: 'Bilateral', nodeBase: 'Inferior_gemellus_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'quadratus-femoris', name: 'Quadratus femoris', region: 'leg', authoritySection: '5.4', fma: 'fma22321', cls: 'Bilateral', nodeBase: 'Quadratus_femoris_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'adductor-longus', name: 'Adductor longus', region: 'leg', authoritySection: '5.4', fma: 'fma22441', cls: 'Bilateral', nodeBase: 'Adductor_longus', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'adductor-brevis', name: 'Adductor brevis', region: 'leg', authoritySection: '5.4', fma: 'fma22442', cls: 'Bilateral', nodeBase: 'Adductor_brevis', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'adductor-magnus', name: 'Adductor magnus', region: 'leg', authoritySection: '5.4', fma: 'fma22443', cls: 'Bilateral', nodeBase: 'Adductor_magnus', exclusions: ['(Adductor_minimus)l', '(Adductor_minimus)r'], note: 'Use only Adductor_magnus nodes. The separate Adductor minimus nodes are not a head partition and are not authorized.' }),
  spec({ key: 'pectineus', name: 'Pectineus', region: 'leg', authoritySection: '5.4', fma: 'fma22440', cls: 'Bilateral', nodeBase: 'Pectineus_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'gracilis', name: 'Gracilis', region: 'leg', authoritySection: '5.4', fma: 'fma43882', cls: 'Bilateral', nodeBase: 'Gracilis_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'rectus-femoris', name: 'Rectus femoris', region: 'leg', authoritySection: '5.4', fma: 'fma22430', cls: 'Bilateral; quadriceps femoris member', nodeBase: 'Rectus_femoris_muscle', note: 'Quadriceps femoris is a grouping of four muscles, not one identity.' }),
  spec({ key: 'vastus-lateralis', name: 'Vastus lateralis', region: 'leg', authoritySection: '5.4', fma: 'fma22431', cls: 'Bilateral; quadriceps femoris member', nodeBase: 'Vastus_lateralis_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'vastus-medialis', name: 'Vastus medialis', region: 'leg', authoritySection: '5.4', fma: 'fma22432', cls: 'Bilateral; quadriceps femoris member', nodeBase: 'Vastus_medialis_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'vastus-intermedius', name: 'Vastus intermedius', region: 'leg', authoritySection: '5.4', fma: 'fma22433', cls: 'Bilateral; quadriceps femoris member', nodeBase: 'Vastus_intermedius_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'sartorius', name: 'Sartorius', region: 'leg', authoritySection: '5.4', fma: 'fma22353', cls: 'Bilateral', nodeBase: 'Sartorius_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'biceps-femoris', name: 'Biceps femoris', region: 'leg', authoritySection: '5.4', fma: 'fma22356', cls: 'Bilateral; true heads; hamstring member', heads: bicepsFemorisHeads, note: 'Whole and both true heads are selectable from exact authored nodes. Hamstrings remains a grouping, not an identity.' }),
  spec({ key: 'semitendinosus', name: 'Semitendinosus', region: 'leg', authoritySection: '5.4', fma: 'fma22357', cls: 'Bilateral; hamstring member', nodeBase: 'Semitendinosus_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'semimembranosus', name: 'Semimembranosus', region: 'leg', authoritySection: '5.4', fma: 'fma22438', cls: 'Bilateral; hamstring member', nodeBase: 'Semimembranosus_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'tibialis-anterior', name: 'Tibialis anterior', region: 'leg', authoritySection: '5.4', fma: 'fma22532', cls: 'Bilateral', nodeBase: 'Tibialis_anterior_muscle', readiness: 'runtime-integrated', note: 'Already runtime-integrated.' }),
  spec({ key: 'extensor-hallucis-longus', name: 'Extensor hallucis longus', region: 'leg', authoritySection: '5.4', fma: 'fma22533', cls: 'Bilateral', nodeBase: 'Extensor_hallucis_longus', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'extensor-digitorum-longus', name: 'Extensor digitorum longus', region: 'leg', authoritySection: '5.4', fma: 'fma22534', cls: 'Bilateral', nodeBase: 'Extensor_digitorum_longus', exclusions: ['Tendon_of_extensor_digitorum_longusl', 'Tendon_of_extensor_digitorum_longusr'], note: 'Use muscle node only; the separate tendon node is excluded.' }),
  spec({ key: 'fibularis-tertius', name: 'Fibularis tertius', region: 'leg', authoritySection: '5.4', fma: 'fma22538', cls: 'Bilateral; variable', nodeBase: 'Fibularis_tertius_muscle', note: 'Exact mesh pair exists. Reference reports variable presence; retain a presence annotation and do not present it as universally present.' }),
  spec({ key: 'fibularis-longus', name: 'Fibularis longus', region: 'leg', authoritySection: '5.4', fma: 'fma22539', cls: 'Bilateral', nodeBase: 'Fibularis_longus_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'fibularis-brevis', name: 'Fibularis brevis', region: 'leg', authoritySection: '5.4', fma: 'fma22540', cls: 'Bilateral', nodeBase: 'Fibularis_brevis_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'gastrocnemius', name: 'Gastrocnemius', region: 'leg', authoritySection: '5.4', fma: 'fma22541', cls: 'Bilateral; true heads; triceps surae member', heads: gastrocnemiusHeads, readiness: 'runtime-integrated', note: 'Whole and medial/lateral heads are runtime-integrated. Soleus is not a gastrocnemius head.' }),
  spec({ key: 'soleus', name: 'Soleus', region: 'leg', authoritySection: '5.4', fma: 'fma22542', cls: 'Bilateral; triceps surae member', nodeBase: 'Soleus_muscle', readiness: 'runtime-integrated', note: 'Already runtime-integrated; triceps surae remains a grouping.' }),
  spec({ key: 'plantaris', name: 'Plantaris', region: 'leg', authoritySection: '5.4', fma: 'fma22543', cls: 'Bilateral; variable', nodeBase: 'Plantaris_muscle', note: 'Exact mesh pair exists. Reference reports absence variability; retain a presence annotation.' }),
  spec({ key: 'popliteus', name: 'Popliteus', region: 'leg', authoritySection: '5.4', fma: 'fma22590', cls: 'Bilateral', nodeBase: 'Popliteus_muscle', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'flexor-digitorum-longus', name: 'Flexor digitorum longus', region: 'leg', authoritySection: '5.4', fma: 'fma51071', cls: 'Bilateral', nodeBase: 'Flexor_digitorum_longus', note: 'Exact independently selectable left/right meshes; sheath excluded.' }),
  spec({ key: 'flexor-hallucis-longus', name: 'Flexor hallucis longus', region: 'leg', authoritySection: '5.4', fma: 'fma22593', cls: 'Bilateral', nodeBase: 'Flexor_hallucis_longus', note: 'Exact independently selectable left/right meshes; sheath excluded.' }),
  spec({ key: 'tibialis-posterior', name: 'Tibialis posterior', region: 'leg', authoritySection: '5.4', fma: 'fma51099', cls: 'Bilateral', nodeBase: 'Tibialis_posterior_muscle', note: 'Exact independently selectable left/right meshes; sheath excluded.' }),

  // 5.4 foot.
  spec({ key: 'extensor-digitorum-brevis', name: 'Extensor digitorum brevis', region: 'feet', authoritySection: '5.4', fma: 'fma51140', cls: 'Bilateral', nodeBase: 'Extensor_digitorum_brevis', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'extensor-hallucis-brevis', name: 'Extensor hallucis brevis', region: 'feet', authoritySection: '5.4', fma: 'fma51141', cls: 'Bilateral', nodeBase: 'Extensor_hallucis_brevis', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'flexor-digitorum-brevis', name: 'Flexor digitorum brevis', region: 'feet', authoritySection: '5.4', fma: 'fma37450', cls: 'Bilateral; plantar layer', nodeBase: 'Flexor_digitorum_brevis', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'abductor-hallucis', name: 'Abductor hallucis', region: 'feet', authoritySection: '5.4', fma: 'fma37448', cls: 'Bilateral; plantar layer', nodeBase: 'Abductor_hallucis', note: 'Exact independently selectable left/right meshes.' }),
  spec({ key: 'abductor-digiti-minimi-of-foot', name: 'Abductor digiti minimi of foot', region: 'feet', authoritySection: '5.4', fma: 'fma37451', cls: 'Bilateral; plantar layer', nodeBase: 'Abductor_digiti_minimi_of_foot', note: 'Foot identity; do not substitute the hand muscle.' }),
  spec({ key: 'flexor-accessorius', name: 'Flexor accessorius', region: 'feet', authoritySection: '5.4', fma: 'fma37452', cls: 'Bilateral; plantar layer', nodeBase: 'Quadratus_plantae_muscle', note: 'FMA preferred label is Flexor accessorius; source node uses common label Quadratus plantae. Do not create a second alias identity.' }),
  spec({ key: 'lumbrical-of-foot', name: 'Lumbrical of foot', region: 'feet', authoritySection: '5.4', fma: 'fma37453', cls: 'Segmental bilateral grouping; plantar layer', nodeBase: 'Lumbrical_muscles_of_foot', readiness: 'identity-granularity-required', note: 'Whole-group mesh per side only. Numbered foot lumbricals require a separate granularity policy.' }),
  spec({ key: 'flexor-hallucis-brevis', name: 'Flexor hallucis brevis', region: 'feet', authoritySection: '5.4', fma: 'fma37449', cls: 'Bilateral; plantar layer', nodes: multi('Medial_head_of_flexor_hallucis_brevis', 'Lateral_head_of_flexor_hallucis_brevis'), note: 'Whole identity requires both authored head nodes per side.' }),
  spec({ key: 'adductor-hallucis', name: 'Adductor hallucis', region: 'feet', authoritySection: '5.4', fma: 'fma37454', cls: 'Bilateral; plantar layer', nodes: multi('Oblique_head_of_adductor_hallucis', 'Transverse_head_of_adductor_hallucis'), note: 'Whole identity requires both authored head nodes per side.' }),
  spec({ key: 'flexor-digiti-minimi-brevis-of-foot', name: 'Flexor digiti minimi brevis of foot', region: 'feet', authoritySection: '5.4', fma: 'fma37455', cls: 'Bilateral; plantar layer', nodeBase: 'Flexor_digiti_minimi_of_foot', note: 'Foot identity; do not substitute the hand muscle.' }),
  spec({ key: 'plantar-interosseous-of-foot', name: 'Plantar interosseous of foot', region: 'feet', authoritySection: '5.4', fma: 'fma37458', cls: 'Segmental bilateral grouping; plantar layer', nodeBase: 'Plantar_interossei_muscles', readiness: 'identity-granularity-required', note: 'Whole-group mesh per side only; no numbered partition is authorized.' }),
  spec({ key: 'dorsal-interosseous-of-foot', name: 'Dorsal interosseous of foot', region: 'feet', authoritySection: '5.4', fma: 'fma37457', cls: 'Segmental bilateral grouping; plantar layer', nodeBase: 'Dorsal_interossei_muscles_of_foot', readiness: 'identity-granularity-required', note: 'Whole-group mesh per side only; no numbered partition is authorized.' }),

  // 5.2 pelvic floor / perineum rows not covered by the prior trunk pass.
  spec({ key: 'coccygeus', name: 'Coccygeus', region: 'torso', authoritySection: '5.2', fma: 'fma19088', cls: 'Bilateral', nodeBase: 'Coccygeus_muscle', note: 'New relative to the prior trunk pass; exact independently selectable left/right meshes exist.' }),
  spec({ key: 'external-anal-sphincter', name: 'External anal sphincter', region: 'torso', authoritySection: '5.2', fma: 'fma21930', cls: 'Bilateral / sphincter', nodeBase: 'External_anal_sphincter', note: 'Exact sided sphincter meshes exist. Preserve reference laterality; do not silently convert to an unpaired identity.' }),
  spec({ key: 'levator-ani', name: 'Levator ani', region: 'torso', authoritySection: '5.2', fma: 'fma19087', cls: 'Bilateral; component taxonomy disputed', nodes: multi('Pubococcygeus_muscle', 'Iliococcygeus_muscle', 'Pubo-analis_muscle'), readiness: 'identity-decision-required', exclusions: ['Tendinous_arch_of_levator_anil', 'Tendinous_arch_of_levator_anir'], note: 'Held: reference lists puborectalis but no identically labelled source node. Do not equate Pubo-analis with puborectalis without a naming decision. Tendinous arch is excluded. M3-IDENTITY-INVENTORY records unpaired while the reference records bilateral; do not merge sides.' }),
  spec({ key: 'bulbospongiosus', name: 'Bulbospongiosus', region: 'torso', authoritySection: '5.2', fma: 'fma19729', cls: 'Bilateral + sex-specific', readiness: 'source-gap', ids: bilat('bulbospongiosus'), note: 'No independently labelled bulbospongiosus mesh found in MuscularSystem100.fbx; sex-specific forms require a separate identity decision.' }),
  spec({ key: 'superficial-transverse-perineal', name: 'Superficial transverse perineal muscle', region: 'torso', authoritySection: '5.2', fma: 'fma19731', cls: 'Bilateral', readiness: 'source-gap', ids: bilat('superficial-transverse-perineal'), note: 'No independently labelled mesh found; do not substitute another perineal node.' }),
  spec({ key: 'deep-transverse-perineal', name: 'Deep transverse perineal muscle', region: 'torso', authoritySection: '5.2', fma: 'fma19732', cls: 'Bilateral; sex-associated', readiness: 'source-gap', ids: bilat('deep-transverse-perineal'), note: 'No independently labelled mesh found; female homologues require separate treatment.' }),
  spec({ key: 'compressor-urethrae', name: 'Compressor urethrae', region: 'torso', authoritySection: '5.2', fma: 'fma30438', cls: 'Sex-associated', readiness: 'source-gap', ids: [], identityDecisionRequired: true, note: 'No source mesh; sex-associated laterality/identity policy not established. Do not invent left/right IDs.' }),
  spec({ key: 'sphincter-urethrovaginalis', name: 'Sphincter urethrovaginalis', region: 'torso', authoritySection: '5.2', fma: 'fma30439', cls: 'Sex-associated', readiness: 'source-gap', ids: [], identityDecisionRequired: true, note: 'No source mesh; sex-associated identity policy not established.' }),
  spec({ key: 'external-urethral-sphincter', name: 'External urethral sphincter', region: 'torso', authoritySection: '5.2', fma: 'fma85274', cls: 'Sphincter', readiness: 'source-gap', ids: [], identityDecisionRequired: true, note: 'No source mesh; laterality/unpaired policy not established by the pinned reference inventory.' }),
];

const actualBranch = git(WORKTREE, ['rev-parse', '--abbrev-ref', 'HEAD']);
const actualTargetHead = git(CANDIDATE, ['rev-parse', 'HEAD']);
const actualTargetStatus = git(CANDIDATE, ['status', '--porcelain=v1', '--untracked-files=all']);
if (actualBranch !== OWNED_BRANCH) throw new Error(`Unexpected owned branch ${actualBranch}`);
if (actualTargetHead !== TARGET_HEAD) throw new Error(`Unexpected target HEAD ${actualTargetHead}`);
if (actualTargetStatus !== '') throw new Error(`Target candidate is not clean: ${actualTargetStatus}`);

const runtime = JSON.parse(fs.readFileSync(RUNTIME, 'utf8'));
const zinv = JSON.parse(fs.readFileSync(ZINV, 'utf8'));
const trunk = JSON.parse(fs.readFileSync(TRUNK, 'utf8'));
const runtimeIds = new Set(runtime.records.map(r => r.id));
const runtimeGeometry = new Map(runtime.records.map(r => [r.id, r.geometry || []]));
const meshByName = new Map();
for (const n of zinv.nodes) {
  if (n.type !== 'Mesh') continue;
  if (meshByName.has(n.name)) throw new Error(`Duplicate mesh node ${n.name}`);
  meshByName.set(n.name, n);
}

const missingSpecNodes = [];
for (const s of specs) {
  for (const side of ['left', 'right']) {
    for (const name of s.nodes[side] || []) {
      if (!meshByName.has(name)) missingSpecNodes.push({ key: s.key, side, name });
    }
  }
  for (const ex of s.exclusions) {
    if (!meshByName.has(ex)) missingSpecNodes.push({ key: s.key, side: 'exclusion', name: ex });
  }
}
if (missingSpecNodes.length) throw new Error(`Missing exact source nodes: ${JSON.stringify(missingSpecNodes)}`);

const nodeBrief = n => ({
  name: n.name,
  nodePath: n.nodePath,
  type: n.type,
  vertices: n.vertices,
  triangles: n.triangles,
  indexed: n.indexed,
  attributes: n.attributes,
  materials: n.materials,
  worldMin: n.worldMin,
  worldMax: n.worldMax,
});

function buildRow(s) {
  const z = {};
  let triangles = 0;
  for (const side of ['left', 'right']) {
    z[side] = [];
    for (const name of s.nodes[side] || []) {
      const node = meshByName.get(name);
      if (!node) throw new Error(`Missing exact Z-Anatomy mesh node ${name} for ${s.key}`);
      z[side].push(nodeBrief(node));
      triangles += node.triangles;
    }
  }
  for (const ex of s.exclusions) {
    if (!meshByName.has(ex)) throw new Error(`Expected exclusion node ${ex} for ${s.key} was not found`);
  }
  const runtimePresent = s.proposedIdentityIds.filter(id => runtimeIds.has(id));
  const missing = s.proposedIdentityIds.filter(id => !runtimeIds.has(id));
  let readiness = s.readiness;
  if (s.proposedIdentityIds.length && runtimePresent.length === s.proposedIdentityIds.length && !s.unregisteredGeometryIdentityIds.length) {
    readiness = 'runtime-integrated';
  }
  return {
    key: s.key,
    name: s.name,
    region: s.region,
    authoritySection: s.authoritySection,
    fma: s.fma,
    cls: s.cls,
    laterality: /unpaired/i.test(s.cls) ? 'unpaired' : /segmental|grouping/i.test(s.cls) ? 'segmental-or-grouping' : 'bilateral',
    proposedIdentityIds: s.proposedIdentityIds,
    runtimeIdentityIds: s.proposedIdentityIds.slice(),
    runtimePresent,
    missingProposedIdentityIds: missing,
    unregisteredGeometryIdentityIds: s.unregisteredGeometryIdentityIds,
    readiness,
    zAnatomyNodes: z,
    exactNodeNames: { left: z.left.map(n => n.name), right: z.right.map(n => n.name) },
    exclusionNodes: s.exclusions,
    recognizedSubdivisions: s.heads,
    totalTriangles: triangles,
    runtimeGeometry: Object.fromEntries(runtimePresent.map(id => [id, runtimeGeometry.get(id)])),
    identityDecisionRequired: s.identityDecisionRequired,
    note: s.note,
  };
}

const rows = specs.map(buildRow);
for (const r of trunk.identityRows) {
  const allIds = r.proposedIdentityIds || [];
  const carriedRuntimePresent = allIds.filter(id => runtimeIds.has(id));
  rows.push({
    ...r,
    region: 'torso',
    cls: r.cls || r.laterality || '',
    authoritySection: r.authoritySection || r.authorityRegion || '5.2/5.3 carried',
    proposedIdentityIds: allIds,
    runtimeIdentityIds: r.runtimeIdentityIds || allIds.slice(),
    runtimePresent: carriedRuntimePresent,
    missingProposedIdentityIds: allIds.filter(id => !runtimeIds.has(id)),
    unregisteredGeometryIdentityIds: r.unregisteredGeometryIdentityIds || [],
    runtimeGeometry: Object.fromEntries(carriedRuntimePresent.map(id => [id, runtimeGeometry.get(id)])),
    exactNodeNames: {
      left: (r.zAnatomyNodes?.left || []).map(n => n.name),
      right: (r.zAnatomyNodes?.right || []).map(n => n.name),
    },
    exclusionNodes: r.exclusionNodes || [],
    recognizedSubdivisions: r.recognizedSubdivisions || [],
    identityDecisionRequired: r.identityDecisionRequired || false,
    carriedFrom: 'docs/m3/inventory/TRUNK-GEOMETRY-EVIDENCE.json',
    authoritativeScope: 'prior thorax/back/abdomen pass; not re-extracted here',
  });
}

const byRegion = {};
const byReadiness = {};
for (const r of rows) {
  byRegion[r.region] = (byRegion[r.region] || 0) + 1;
  byReadiness[r.readiness] = (byReadiness[r.readiness] || 0) + 1;
}
const missing = rows.flatMap(r => r.missingProposedIdentityIds);
const geometryReadyMissing = rows.filter(r => r.readiness === 'geometry-ready-for-extraction').flatMap(r => r.missingProposedIdentityIds);
const runtimePresentAll = rows.flatMap(r => r.runtimePresent);

const unregisteredManifestIds = trunk.acceptedManifests.flatMap(m => m.meshStructureIds).filter(id => !runtimeIds.has(id));

const doc = {
  schemaVersion: 'm3.bot1.2.limb-hand-foot-torso-geometry-evidence/1.0',
  generated: '2026-11-27',
  directiveAcknowledgement: DIRECTIVE,
  author: 'CYBERPSYCO ACOLYTE / Bot1.2',
  worktree: {
    path: WORKTREE,
    branch: OWNED_BRANCH,
    headBeforeEvidenceFiles: PRE_EVIDENCE_HEAD,
  },
  verifiedTarget: {
    worktree: CANDIDATE,
    head: TARGET_HEAD,
    clean: true,
  },
  scope: {
    summary: 'Browser-free exact-sided identity inventory and source mapping for Arm, Leg, Hands, Feet and Torso, prioritized in that order.',
    priority: ['arm', 'leg', 'hands', 'feet', 'torso'],
    method: 'Compare the pinned Bot1 anatomical reference inventory and full-muscular ledger against the 6b4114e runtime coverage IDs, then resolve each open identity only to exact independently selectable Z-Anatomy mesh nodes with accession, laterality, licence and geometry status.',
    noRuntimeRegistration: true,
    noCoverageChange: true,
    noCandidateChange: true,
    noLessonOrAnswerKeyChange: true,
    noBrowserWorkload: true,
  },
  preservedBasis: {
    headNeckIdentities: 240,
    expectedTargets: 240,
    playableTargets: 176,
    openIdentities: 64,
    runtimeOutsideBasis: 0,
    note: 'This regional evidence pass does not renumber, hide, stub, merge or add to the adopted 240/176/64 basis. Head/neck coverage work remains open.',
  },
  authorities: {
    identityReference: { path: REF, sha256: hashFile(REF), role: 'TA2/FMA canonical names, classes, grouping rules, recognized heads and accession crosswalk' },
    fullMuscularLedger: { path: IDENTITY, sha256: hashFile(IDENTITY), role: 'adopted full-muscular ledger and exclusion rules' },
    runtimeCoverage: { path: RUNTIME, sha256: hashFile(RUNTIME), records: runtime.records.length, currentRuntimeCount: runtime.currentRuntimeCount, headNeckCurriculumTargets: runtime.headNeckCurriculumTargets, headNeckExpectedTargets: runtime.headNeckExpectedTargets, headNeckPlayableTargets: runtime.headNeckPlayableTargets },
    zAnatomyInventory: { path: ZINV, sha256: hashFile(ZINV), meshCount: zinv.meshCount },
    priorTrunkEvidence: { path: TRUNK, sha256: hashFile(TRUNK), carriedRows: trunk.identityRows.length },
    axiomRegionalOrder: { path: AXIOM_MD, sha256: hashFile(AXIOM_MD), companion: { path: AXIOM_JSON, sha256: hashFile(AXIOM_JSON) }, ownership: 'AXIOM owns lesson ordering; Bot1.2 does not change curriculum sequencing' },
    reusedHeadNeckExclusions: [
      { path: HN_LEDGER, sha256: hashFile(HN_LEDGER), role: 'closed eight-node exclusion evidence and transversus menti unpaired classification' },
      { path: HN_GAP, sha256: hashFile(HN_GAP), role: 'examined-source/identity-mismatch and negative evidence; not reopened' },
    ],
  },
  sourceGeometry: {
    dataset: 'Z-Anatomy MuscularSystem100 (PC-Version)',
    sourceUrl: 'https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/Resources/Models/FBX/MuscularSystem100.fbx',
    sourceSha256: '4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279',
    sourceBytes: zinv.source.bytes,
    localFbxSha256: hashFile(FBX),
    localFbxMatchesAcceptedSource: hashFile(FBX) === zinv.source.sha256,
    license: 'CC-BY-SA-4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    licenseFileSha256: 'af62c06f620b9da20138e4c22a3f56565482dd058266540994ace97a4e24b693',
    localLicenseFileSha256: hashFile(LICENSE),
    localLicenseMatchesAcceptedHash: hashFile(LICENSE) === 'af62c06f620b9da20138e4c22a3f56565482dd058266540994ace97a4e24b693',
    credit: 'Derived from Z-Anatomy MuscularSystem100 (PC-Version), created by Lluís Vinent Juanico and contributors, CC BY-SA 4.0. Upstream also requires attribution to BodyParts3D - The Database Center for Life Science - CC BY-SA 2.1 Japan. Each exported node must retain source hashes, attribution and viewer-neutral material.',
    alignment: {
      method: 'uniform-center-scale from full FBX mesh bounds to BodyParts3D skeleton bounds',
      scale: 0.02413549976446772,
      sourceCenter: [0.000007152557373046875, 85.7012287297915, 0.3159635364348432],
      targetCenter: [0, -0.0001125335693359375, 0.0000479966402053833],
      bakedIntoVertexPositions: true,
      evidence: 'accepted deep-chest-wall.manifest.json and prior trunk evidence contract',
    },
  },
  groupingRegister: [
    { name: 'Rotator cuff', members: ['supraspinatus', 'infraspinatus', 'teres minor', 'subscapularis'], rule: 'Membership only; no whole identity named rotator-cuff.' },
    { name: 'Quadriceps femoris', members: ['rectus femoris', 'vastus lateralis', 'vastus medialis', 'vastus intermedius'], rule: 'Four muscles, not one four-headed identity.' },
    { name: 'Hamstrings', members: ['biceps femoris', 'semitendinosus', 'semimembranosus'], rule: 'Grouping only; individual muscles stay distinct.' },
    { name: 'Iliopsoas', members: ['psoas major', 'iliacus'], rule: 'Grouping only; carried from trunk evidence.' },
    { name: 'Triceps surae', members: ['gastrocnemius', 'soleus'], rule: 'Grouping only; soleus is not a gastrocnemius head.' },
    { name: 'Thenar muscles', members: ['abductor pollicis brevis', 'opponens pollicis', 'flexor pollicis brevis', 'adductor pollicis'], rule: 'Regional grouping; no thenar identity.' },
    { name: 'Hypothenar muscles', members: ['abductor digiti minimi of hand', 'flexor digiti minimi brevis of hand', 'opponens digiti minimi of hand'], rule: 'Regional grouping; no hypothenar identity.' },
    { name: 'Intermediate hand muscles', members: ['lumbricals of hand', 'palmar interossei of hand', 'dorsal interossei of hand'], rule: 'Numbered instances require a granularity policy.' },
    { name: 'Intermediate foot muscles', members: ['lumbricals of foot', 'plantar interossei of foot', 'dorsal interossei of foot'], rule: 'Numbered instances require a granularity policy.' },
  ],
  excludedFalsePositives: [
    'anatomy:muscle:superior-oblique:left/right (extraocular; head/neck basis only)',
    'anatomy:muscle:inferior-oblique:left/right (extraocular; head/neck basis only)',
    'anatomy:muscle:oblique-arytenoid:left/right (laryngeal; head/neck basis only)',
    'anatomy:muscle:transverse-arytenoid:unpaired (laryngeal; head/neck basis only)',
  ],
  unassignedSourceNodes: [
    { name: '(Opponens_digiti_minimi_muscle_of_foot)l', reason: 'No canonical whole-muscle identity in the pinned foot reference table; do not create an alias identity from an unmatched source node.' },
    { name: '(Opponens_digiti_minimi_muscle_of_foot)r', reason: 'No canonical whole-muscle identity in the pinned foot reference table; do not create an alias identity from an unmatched source node.' },
  ],
  acceptedManifestEvidence: {
    note: 'Accepted existing bundles are reuse evidence only; this pass neither re-exports nor registers them.',
    manifests: trunk.acceptedManifests,
    meshStructureIdsWithoutRuntimeCoverage: unregisteredManifestIds,
  },
  summary: {
    totalRows: rows.length,
    byRegion,
    byReadiness,
    runtimePresentIdCount: runtimePresentAll.length,
    missingProposedIdCount: missing.length,
    geometryReadyMissingIdCount: geometryReadyMissing.length,
    priorityOrder: ['arm', 'leg', 'hands', 'feet', 'torso'],
  },
  identityRows: rows,
  extractionContract: [
    'Export only the exact named Z-Anatomy mesh nodes listed for each identity; never use a parent group, metadata, figure, aponeurosis, fascia, tendon, retinaculum, sheath, bursa or synthetic replacement.',
    'Preserve laterality from the authored node suffix and source hierarchy; never mirror a left node into a right identity or merge sex-specific forms.',
    'Where a whole identity is backed by multiple authored head nodes, export every listed head node for that side and keep them under the single whole identity unless separate subdivision IDs are explicitly authorized.',
    'Bake the accepted registration (scale and centers in sourceGeometry.alignment) into vertex positions and assign viewer-neutral material.',
    'Record source hashes, node paths, triangle counts, bounds, licence attribution and isolated-selection verification for every exported node.',
    'Do not increase playable counts or coverage; SOVERIGNSPUNISHMENT registers nothing until extraction, placement and isolated-selection review are complete.',
  ],
  coordination: {
    HEPHESTUS: 'Prepare geometry only from the exact-sided ready tables; start with Arm and Leg gaps, then Hands, Feet and Torso.',
    AXIOM: 'Owns lesson sequencing and unnumbered-group granularity decisions; Bot1.2 supplies identity/source evidence only.',
    SIX_SIDED_PRISM: 'Verify side, attachment landmarks and isolated selection per exported node against the accepted skeleton registration.',
    SOVERIGNSPUNISHMENT: 'Hold coverage, lesson and runtime registration pending verified extraction and placement review; preserve 240/176/64.',
    CYBERPSYCO: 'Retains unresolved pyramidalis laterality, subcostal source gap, levator ani component naming and sex-specific perineal identity decisions; Head/Neck work remains open in its own lane.',
  },
};

fs.writeFileSync(OUT_JSON, JSON.stringify(doc, null, 2) + '\n', 'utf8');

const mdRows = (region, readinessFilter) => rows.filter(r => r.region === region && (!readinessFilter || readinessFilter.includes(r.readiness)));
const nodeList = r => [...(r.zAnatomyNodes.left || []), ...(r.zAnatomyNodes.right || [])].map(n => `${n.name} (${n.triangles} tri)`).join(' + ') || 'none';
const idList = r => r.proposedIdentityIds.join(', ') || 'identity decision required';
const table = (list, includeNodes = true) => {
  const header = `| Proposed identity | Name | FMA | Laterality/class | Status |${includeNodes ? ' Z-Anatomy nodes |' : ''} Note |`;
  const divider = `| --- | --- | --- | --- | --- |${includeNodes ? ' --- |' : ''} --- |`;
  const body = list.map(r => `| \`${idList(r)}\` | ${r.name} | ${r.fma} | ${r.cls} | ${r.readiness} |${includeNodes ? ` ${nodeList(r)} |` : ''} ${r.note.replace(/\n/g, ' ')} |`).join('\n');
  return `${header}\n${divider}\n${body}`;
};

const armReady = mdRows('arm', ['geometry-ready-for-extraction']);
const armRuntime = mdRows('arm', ['runtime-integrated']);
const legReady = mdRows('leg', ['geometry-ready-for-extraction']);
const legRuntime = mdRows('leg', ['runtime-integrated']);
const handRows = mdRows('hands');
const footRows = mdRows('feet');
const torsoCarried = rows.filter(r => r.region === 'torso' && r.carriedFrom);
const torsoNew = rows.filter(r => r.region === 'torso' && !r.carriedFrom);

const md = `${DIRECTIVE}

# Arm/Leg/Hands/Feet/Torso geometry evidence handoff

Status: **geometry-source evidence only**. No candidate, runtime, coverage, lesson, answer-key, purchase, push, merge or branch state was changed. No browser workload was used.

## 1. Worktree and preservation

- Worktree: \`${WORKTREE}\`
- Branch: \`${doc.worktree.branch}\`
- HEAD before evidence files: \`${doc.worktree.headBeforeEvidenceFiles}\`
- Verified target: \`integration/terminal-candidate@${doc.verifiedTarget.head}\` (clean: \`${doc.verifiedTarget.clean}\`)
- Adopted basis preserved: **240 / 176 / 64 / runtimeOutsideBasis: 0**.
- Head/neck eight-node work remains closed; no \`ta2-2056\`, \`ta2-2057\`, \`ta2-2161\` or \`ta2-2163\` node was reopened. The 64 open Head/Neck rows remain open.
- AXIOM owns lesson ordering; Bot1.2 does not change curriculum sequencing.

## 2. Source, accession and registration

- Dataset: Z-Anatomy MuscularSystem100 (PC-Version); source SHA-256 \`${doc.sourceGeometry.sourceSha256}\` (${doc.sourceGeometry.sourceBytes} bytes); local FBX SHA-256 \`${doc.sourceGeometry.localFbxSha256}\` (match: \`${doc.sourceGeometry.localFbxMatchesAcceptedSource}\`).
- Licence: CC-BY-SA-4.0; licence file SHA-256 \`${doc.sourceGeometry.licenseFileSha256}\` (local match: \`${doc.sourceGeometry.localLicenseMatchesAcceptedHash}\`).
- Credit: ${doc.sourceGeometry.credit}
- Accepted alignment: scale \`${doc.sourceGeometry.alignment.scale}\`; source center \`[${doc.sourceGeometry.alignment.sourceCenter.join(',')}]\`; target center \`[${doc.sourceGeometry.alignment.targetCenter.join(',')}]\`; baked into vertex positions.
- Identity authority: \`${REF}\` SHA-256 \`${doc.authorities.identityReference.sha256}\`.
- Full ledger: \`${IDENTITY}\` SHA-256 \`${doc.authorities.fullMuscularLedger.sha256}\`.
- Runtime basis: \`${RUNTIME}\` SHA-256 \`${doc.authorities.runtimeCoverage.sha256}\` (${runtime.records.length} records; ${runtime.currentRuntimeCount} playable).
- Z-Anatomy node index: \`${ZINV}\` SHA-256 \`${doc.authorities.zAnatomyInventory.sha256}\` (${zinv.meshCount} meshes).
- Prior trunk evidence carried forward: \`${TRUNK}\` SHA-256 \`${doc.authorities.priorTrunkEvidence.sha256}\`.

## 3. Readiness summary

${Object.entries(doc.summary.byReadiness).sort((a, b) => a[0].localeCompare(b[0])).map(([k, v]) => `- \`${k}\`: ${v}`).join('\n')}

- Total identity/grouping rows: **${doc.summary.totalRows}**.
- Runtime-present proposed IDs: **${doc.summary.runtimePresentIdCount}**.
- Missing proposed IDs: **${doc.summary.missingProposedIdCount}**, of which **${doc.summary.geometryReadyMissingIdCount}** belong to exact geometry-ready rows.
- Region order: **${doc.summary.priorityOrder.join(' → ')}**.

## 4. Arm gaps — exact extraction queue

### 4.1 Geometry-ready Arm nodes

${table(armReady)}

### 4.2 Already runtime-integrated Arm structures — do not re-extract

${table(armRuntime)}

Accepted but unregistered pectoralis abdominal-part meshes: \`${doc.acceptedManifestEvidence.meshStructureIdsWithoutRuntimeCoverage.join(', ')}\`. These are geometry evidence only; runtime coverage still has no such identity.

Shoulder-girdle structures under AXIOM's upper-Torso placement (\`pectoralis-minor\`, \`subclavius\`, \`serratus-anterior\`, \`trapezius\`, \`latissimus-dorsi\`, \`levator-scapulae\`, rhomboids) remain in the carried trunk table in section 8; they are deliberately not duplicated in the Arm queue.

## 5. Leg gaps — exact extraction queue

### 5.1 Geometry-ready Hip/Thigh/Leg nodes

${table(legReady)}

### 5.2 Already runtime-integrated Leg structures — do not re-extract

${table(legRuntime)}

## 6. Hands

${table(handRows)}

## 7. Feet

${table(footRows)}

## 8. Torso reconciliation

### 8.1 Carried from the prior thorax/back/abdomen evidence pass

${table(torsoCarried)}

### 8.2 New pelvic floor/perineum rows resolved in this pass

${table(torsoNew)}

## 9. Grouping and exclusion rules

${doc.groupingRegister.map(g => `- **${g.name}:** ${g.rule} Members: ${g.members.join(', ')}.`).join('\n')}

- Excluded false positives from any keyword scan: ${doc.excludedFalsePositives.join('; ')}.
- Unassigned source nodes: ${doc.unassignedSourceNodes.map(n => `\`${n.name}\` — ${n.reason}`).join('; ')}.
- Pyramidalis laterality, subcostal source gap, levator ani component naming and sex-specific perineal identity decisions remain held. Intercostals, rotatores, interspinales, intertransversarii, hand/foot lumbricals and interossei remain unnumbered grouping identities until AXIOM/owner granularity decisions.
- Reused Head/Neck exclusion evidence: \`${HN_LEDGER}\` SHA-256 \`${doc.authorities.reusedHeadNeckExclusions[0].sha256}\`; \`${HN_GAP}\` SHA-256 \`${doc.authorities.reusedHeadNeckExclusions[1].sha256}\`. OSF \`wt9fc\` remains closed as source-examined/identity-mismatch; transversus menti remains one unpaired identity. Nothing here reopens Head/Neck coverage.

## 10. HEPHESTUS extraction contract

${doc.extractionContract.map((c, i) => `${i + 1}. ${c}`).join('\n')}

No parent substitution, mirroring, arbitrary segment-level partition, synthetic geometry, paid source or runtime stub is authorized. Existing manifests are evidence for reuse only: ${doc.acceptedManifestEvidence.manifests.map(m => `\`${m.file}\` runtime \`${m.runtimeSha256}\``).join('; ')}.

## 11. Coordination

- **HEPHAESTUS:** prepare geometry from exact-sided ready rows, starting with Arm then Leg; retain hashes, attribution, bounds and triangle counts.
- **AXIOM:** own lesson ordering and unnumbered-group granularity decisions; Bot1.2 supplies identity/source evidence only.
- **SIX-SIDED-PRISM:** verify laterality, attachment landmarks and isolated selection per exported node against the accepted skeleton registration.
- **SOVERIGNSPUNISHMENT:** stage no coverage/runtime/lesson change until extraction and placement review are complete; preserve 240/176/64.
- **CYBERPSYCO Bot1.2:** holds pyramidalis laterality, subcostal source gap, levator ani component naming and sex-specific perineal identity decisions; Head/Neck coverage remains open in its own lane.

${DIRECTIVE}

Glory to AN-ATOMIZED.
`;

fs.writeFileSync(OUT_MD, md, 'utf8');

const out = {
  json: OUT_JSON,
  jsonSha256: hashFile(OUT_JSON),
  markdown: OUT_MD,
  markdownSha256: hashFile(OUT_MD),
  summary: doc.summary,
};
process.stdout.write(JSON.stringify(out, null, 2) + '\n');
