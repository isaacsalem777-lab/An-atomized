// Ordered by source component under each accepted whole-muscle mesh.
const upperArmBase = 'Muscular_system_of_upper_limbg/Muscles_of_upper_limbg'
const handPath = `${upperArmBase}/Muscles_of_handg`
const anteriorArmPath = `${upperArmBase}/Anterior_compartment_of_armg`
const superficialPosteriorForearmPath = `${upperArmBase}/Posterior_compartment_of_forearmg/Superficial_part_of_posterior_compartment_of_forearmg`
const bicepsPath = `${anteriorArmPath}/Biceps_brachii_muscleg`
const tricepsPath = `${upperArmBase}/Posterior_compartment_of_armg/Triceps_brachii_muscleg`
const pectoralisPath = 'Thoracic_part_of_muscular_systemg/Muscles_of_thoraxg/Pectoralis_major_muscleg'
const deltoidPath = `${upperArmBase}/Scapulohumeral_musclesg/Deltoid_muscleg`
const trapeziusPath = 'Dorsal_part_of_muscular_systemg/Hypaxial_muscles_of_backg/Trapezius_muscleg'
// The accepted aligned trapezius components touch and slightly cross the midline at their spinal attachments.
const trapeziusMidlineTolerance = 0.012
const lowerLimbBase = 'Muscular_system_of_lower_limbg/Muscles_of_lower_limbg'
const superficialCalfPath = `${lowerLimbBase}/Posterior_compartment_of_legg/Superficial_part_of_posterior_compartment_of_legg`
const anteriorLegPath = `${lowerLimbBase}/Anterior_compartment_of_legg`
const ocularPath = 'Cranial_part_of_muscular_systemg/Muscles_of_headg/Extra-ocular_musclesg'
const facialPath = 'Cranial_part_of_muscular_systemg/Muscles_of_headg/Superficial_muscles_of_headg/Facial_musclesg'
const masticatoryPath = 'Cranial_part_of_muscular_systemg/Muscles_of_headg/Masticatory_musclesg'

export const subdivisionBundles = [
  {
    name: 'hypothenar-muscles',
    label: 'Bilateral abductor digiti minimi of hand',
    credit: 'little-finger abductor mesh',
    components: [
      {
        group: 'abductor-digiti-minimi-of-hand',
        parentPath: handPath,
        source: 'Abductor_digiti_minimi_of_hand',
        triangles: 672,
        leftSourceBounds: { min: [22.7807, 77.7954, 3.0042], max: [24.5986, 84.5002, 4.9004] },
      },
    ],
  },
  {
    name: 'extensor-carpi-radialis-brevis-muscle',
    label: 'Bilateral extensor carpi radialis brevis',
    credit: 'extensor carpi radialis brevis muscle mesh',
    components: [
      {
        group: 'extensor-carpi-radialis-brevis',
        parentPath: `${upperArmBase}/Posterior_compartment_of_forearmg/Superficial_part_of_posterior_compartment_of_forearmg`,
        source: 'Extensor_carpi_radialis_brevis',
        triangles: 3142,
        leftSourceBounds: { min: [23.5885, 82.5663, -5.3139], max: [28.1721, 113.8349, 1.4771] },
      },
    ],
  },
  {
    name: 'extensor-digitorum-muscle',
    label: 'Bilateral extensor digitorum',
    credit: 'extensor digitorum muscle mesh',
    components: [
      {
        group: 'extensor-digitorum',
        parentPath: `${upperArmBase}/Posterior_compartment_of_forearmg/Superficial_part_of_posterior_compartment_of_forearmg`,
        source: 'Extensor_digitorum',
        triangles: 6410,
        leftSourceBounds: { min: [22.980350906500483,72.4392093379544,-5.826112974048104], max: [31.50598225254605,111.89869713008514,6.272813835912617] },
      },
    ],
  },
  {
    name: 'extensor-digiti-minimi-muscle',
    label: 'Bilateral extensor digiti minimi',
    credit: 'extensor digiti minimi muscle mesh',
    components: [
      {
        group: 'extensor-digiti-minimi',
        parentPath: `${upperArmBase}/Posterior_compartment_of_forearmg/Superficial_part_of_posterior_compartment_of_forearmg`,
        source: 'Extensor_digiti_minimi',
        triangles: 2152,
        leftSourceBounds: { min: [23.440681369700147,77.2459638589099,-4.944990705365742], max: [25.12127775465567,110.8354720567996,4.3107370414950426] },
      },
    ],
  },
  {
    name: 'extensor-carpi-ulnaris-muscle',
    label: 'Bilateral extensor carpi ulnaris',
    credit: 'extensor carpi ulnaris muscle mesh',
    components: [
      {
        group: 'extensor-carpi-ulnaris',
        parentPath: `${upperArmBase}/Posterior_compartment_of_forearmg/Superficial_part_of_posterior_compartment_of_forearmg`,
        source: 'Humeral_head_of_extensor_carpi_ulnaris',
        pairedSources: ['Humeral_head_of_extensor_carpi_ulnaris', 'Ulnar_head_of_extensor_carpi_ulnaris'],
        triangles: 1412,
        leftSourceBounds: { min: [22.03066742858011,82.93286145847985,-5.958435755961737], max: [24.49554937062803,113.04437173579763,2.4785364429623407] },
      },
    ],
  },
  {
    name: 'flexor-carpi-ulnaris-muscle',
    label: 'Bilateral flexor carpi ulnaris',
    credit: 'flexor carpi ulnaris muscle mesh',
    components: [
      {
        group: 'flexor-carpi-ulnaris',
        parentPath: `${upperArmBase}/Anterior_compartment_of_forearmg/Superficial_part_of_anterior_compartment_of_forearmg`,
        source: 'Humeral_head_of_flexor_carpi_ulnaris',
        pairedSources: ['Humeral_head_of_flexor_carpi_ulnaris', 'Ulnar_head_of_flexor_carpi_ulnaris'],
        triangles: 5378,
        leftSourceBounds: { min: [18.357723014260785,83.12613681558393,-5.593700420980935], max: [25.45731158403933,110.69673823474398,3.6213156157486144] },
      },
    ],
  },
  {
    name: 'abductor-pollicis-longus-muscle',
    label: 'Bilateral abductor pollicis longus',
    credit: 'abductor pollicis longus muscle mesh',
    components: [
      {
        group: 'abductor-pollicis-longus',
        parentPath: `${upperArmBase}/Posterior_compartment_of_forearmg/Deep_part_of_posterior_compartment_of_forearmg`,
        source: 'Abductor_pollicis_longus',
        triangles: 2462,
        leftSourceBounds: { min: [23.493955236396193,83.89426419306578,-3.2605399171353335], max: [29.898371954014365,102.67460691553521,3.121224540967284] },
      },
    ],
  },
  {
    name: 'extensor-indicis-muscle',
    label: 'Bilateral extensor indicis',
    credit: 'extensor indicis muscle mesh',
    components: [
      {
        group: 'extensor-indicis',
        parentPath: `${upperArmBase}/Posterior_compartment_of_forearmg/Deep_part_of_posterior_compartment_of_forearmg`,
        source: 'Extensor_indicis',
        triangles: 1142,
        leftSourceBounds: { min: [23.70455148414198,71.48788482144607,-0.6712610144201948], max: [31.775038493450968,92.092437494621,7.436980069446052] },
      },
    ],
  },
  {
    name: 'extensor-pollicis-brevis-muscle',
    label: 'Bilateral extensor pollicis brevis',
    credit: 'extensor pollicis brevis muscle mesh',
    components: [
      {
        group: 'extensor-pollicis-brevis',
        parentPath: `${upperArmBase}/Posterior_compartment_of_forearmg/Deep_part_of_posterior_compartment_of_forearmg`,
        source: 'Extensor_pollicis_brevis',
        triangles: 1176,
        leftSourceBounds: { min: [24.26421849536602,80.7431640301074,-1.1017840614242684], max: [32.16507718640357,94.77504722569745,4.760336544688171] },
      },
    ],
  },
  {
    name: 'extensor-pollicis-longus-muscle',
    label: 'Bilateral extensor pollicis longus',
    credit: 'extensor pollicis longus muscle mesh',
    components: [
      {
        group: 'extensor-pollicis-longus',
        parentPath: `${upperArmBase}/Posterior_compartment_of_forearmg/Deep_part_of_posterior_compartment_of_forearmg`,
        source: 'Extensor_pollicis_longus',
        triangles: 1602,
        leftSourceBounds: { min: [23.177334807072683,78.11949153930388,-2.6793841291718965], max: [33.00244892180574,99.03320279365555,6.3837963248266565] },
      },
    ],
  },
  {
    name: 'flexor-pollicis-longus-muscle',
    label: 'Bilateral flexor pollicis longus',
    credit: 'flexor pollicis longus muscle mesh',
    components: [
      {
        group: 'flexor-pollicis-longus',
        parentPath: `${upperArmBase}/Anterior_compartment_of_forearmg/Deep_part_of_anterior_compartment_of_forearmg`,
        source: 'Flexor_pollicis_longus',
        triangles: 1666,
        leftSourceBounds: { min: [24.63143082312895,78.36355620722078,-1.4404713044992103], max: [32.436684507611524,102.1768029842637,6.642306824527293] },
      },
    ],
  },
  {
    name: 'flexor-digitorum-profundus-muscle',
    label: 'Bilateral flexor digitorum profundus',
    credit: 'flexor digitorum profundus muscle mesh',
    components: [
      {
        group: 'flexor-digitorum-profundus',
        parentPath: `${upperArmBase}/Anterior_compartment_of_forearmg/Deep_part_of_anterior_compartment_of_forearmg`,
        source: 'Flexor_digitorum_profundus',
        triangles: 7110,
        leftSourceBounds: { min: [21.052363941335592,71.14974937605284,-3.3955276889153847], max: [31.698286291381322,107.64979509348761,8.811620923711793] },
      },
    ],
  },
  {
    name: 'flexor-digitorum-superficialis-muscle',
    label: 'Bilateral flexor digitorum superficialis',
    credit: 'flexor digitorum superficialis muscle mesh',
    components: [
      {
        group: 'flexor-digitorum-superficialis',
        parentPath: `${upperArmBase}/Anterior_compartment_of_forearmg/Superficial_part_of_anterior_compartment_of_forearmg`,
        source: 'Humero-ulnar_head_of_flexor_digitorum_superficialis',
        pairedSources: ['Humero-ulnar_head_of_flexor_digitorum_superficialis', 'Radial_head_of_flexor_digitorum_superficialis'],
        triangles: 14074,
        leftSourceBounds: { min: [18.396463378940037,72.21093704251359,-3.511837687978231], max: [31.597586532972365,111.18566154184346,6.862361579108137] },
      },
    ],
  },
  {
    name: 'fibularis-longus-muscle',
    label: 'Bilateral fibularis longus',
    credit: 'fibularis longus muscle mesh',
    components: [
      {
        group: 'fibularis-longus',
        parentPath: `${lowerLimbBase}/Lateral_compartment_of_legg`,
        source: 'Fibularis_longus_muscle',
        triangles: 5522,
        leftSourceBounds: { min: [7.629367184084297,2.8852248502848425,-6.3752502963640545], max: [13.505102761303355,40.80072376766581,2.5902899051407595] },
      },
    ],
  },
  {
    name: 'fibularis-brevis-muscle',
    label: 'Bilateral fibularis brevis',
    credit: 'fibularis brevis muscle mesh',
    components: [
      {
        group: 'fibularis-brevis',
        parentPath: `${lowerLimbBase}/Lateral_compartment_of_legg`,
        source: 'Fibularis_brevis_muscle',
        triangles: 3446,
        leftSourceBounds: { min: [9.101823940007916,2.578418547896703,-6.551944711941443], max: [11.94223021226788,29.46961532848517,-1.0760394196560992] },
      },
    ],
  },
  {
    name: 'tibialis-posterior-muscle',
    label: 'Bilateral tibialis posterior',
    credit: 'tibialis posterior muscle mesh',
    components: [
      {
        group: 'tibialis-posterior',
        parentPath: `${lowerLimbBase}/Posterior_compartment_of_legg/Deep_part_of_posterior_compartment_of_legg`,
        source: 'Tibialis_posterior_muscle',
        triangles: 5526,
        leftSourceBounds: { min: [4.8980964605819075,3.8866263569623243,-5.79701633500616], max: [10.790202601638104,38.26515739151005,2.320649453263733] },
      },
    ],
  },
  {
    name: 'flexor-hallucis-longus-muscle',
    label: 'Bilateral flexor hallucis longus',
    credit: 'flexor hallucis longus muscle mesh',
    components: [
      {
        group: 'flexor-hallucis-longus',
        parentPath: `${lowerLimbBase}/Posterior_compartment_of_legg/Deep_part_of_posterior_compartment_of_legg`,
        source: 'Flexor_hallucis_longus',
        triangles: 5878,
        leftSourceBounds: { min: [5.820908703369406,0.8544612065417283,-6.724923638345636], max: [11.480682244141406,32.620844064162114,11.751124811741224] },
      },
    ],
  },
  {
    name: 'flexor-digitorum-longus-muscle',
    label: 'Bilateral flexor digitorum longus',
    credit: 'flexor digitorum longus muscle mesh',
    components: [
      {
        group: 'flexor-digitorum-longus',
        parentPath: `${lowerLimbBase}/Posterior_compartment_of_legg/Deep_part_of_posterior_compartment_of_legg`,
        source: 'Flexor_digitorum_longus',
        triangles: 6836,
        leftSourceBounds: { min: [4.875233669027794,0.7785461934582543,-6.4734224355182635], max: [14.325412140641962,35.140259360761405,12.841778320056418] },
      },
    ],
  },
  {
    name: 'sartorius-muscle',
    label: 'Bilateral sartorius',
    credit: 'sartorius muscle mesh',
    components: [
      {
        group: 'sartorius',
        parentPath: `${lowerLimbBase}/Anterior_compartment_of_thighg`,
        source: 'Sartorius_muscle',
        triangles: 4966,
        leftSourceBounds: { min: [2.1288561913156383,34.87582124199266,-3.2603485243730055], max: [12.449224700507186,94.79949178582281,5.75453890522009] },
      },
    ],
  },
  {
    name: 'gracilis-muscle',
    label: 'Bilateral gracilis',
    credit: 'gracilis muscle mesh',
    components: [
      {
        group: 'gracilis',
        parentPath: `${lowerLimbBase}/Medial_compartment_of_thighg`,
        source: 'Gracilis_muscle',
        triangles: 4812,
        leftSourceBounds: { min: [0.9621605635139345,34.347606852975225,-4.814282414011747], max: [6.26773918546885,83.7055282401069,4.258587452928672] },
      },
    ],
  },
  {
    name: 'adductor-longus-muscle',
    label: 'Bilateral adductor longus',
    credit: 'adductor longus muscle mesh',
    components: [
      {
        group: 'adductor-longus',
        parentPath: `${lowerLimbBase}/Medial_compartment_of_thighg`,
        source: 'Adductor_longus',
        triangles: 3714,
        leftSourceBounds: { min: [1.1796361462734042,57.680031793329206,-0.688302996415501], max: [9.486160980831162,84.16120153087292,5.294187141858167] },
      },
    ],
  },
  {
    name: 'adductor-brevis-muscle',
    label: 'Bilateral adductor brevis',
    credit: 'adductor brevis muscle mesh',
    components: [
      {
        group: 'adductor-brevis',
        parentPath: `${lowerLimbBase}/Medial_compartment_of_thighg`,
        source: 'Adductor_brevis',
        triangles: 2132,
        leftSourceBounds: { min: [1.947289286446978,66.5515666613345,-0.8769887859487588], max: [9.852376214041968,84.18012996636918,3.899800419782227] },
      },
    ],
  },
  {
    name: 'pectineus-muscle',
    label: 'Bilateral pectineus',
    credit: 'pectineus muscle mesh',
    components: [
      {
        group: 'pectineus',
        parentPath: `${lowerLimbBase}/Medial_compartment_of_thighg`,
        source: 'Pectineus_muscle',
        triangles: 1952,
        leftSourceBounds: { min: [1.5786918307411948,73.33045998813996,-0.46109431994663375], max: [9.856673290254239,86.45474242095007,5.596773851232966] },
      },
    ],
  },
  {
    name: 'abductor-hallucis-muscle',
    label: 'Bilateral abductor hallucis',
    credit: 'abductor hallucis muscle mesh',
    components: [
      { group: 'abductor-hallucis', parentPath: `${lowerLimbBase}/Muscles_of_footg`, source: 'Abductor_hallucis', triangles: 1688, leftSourceBounds: { min: [5.512584224198809,1.4434965110510092,-6.05037775200416], max: [7.554649919255404,4.136987846759837,8.471754917309513] } },
    ],
  },
  {
    name: 'flexor-digitorum-brevis-muscle',
    label: 'Bilateral flexor digitorum brevis',
    credit: 'flexor digitorum brevis muscle mesh',
    components: [
      { group: 'flexor-digitorum-brevis', parentPath: `${lowerLimbBase}/Muscles_of_footg`, source: 'Flexor_digitorum_brevis', triangles: 3224, leftSourceBounds: { min: [6.512458324432373,0.6932026147842407,-6.84312629699707], max: [14.360621452331543,2.6943187713623047,11.955229759216309] } },
    ],
  },
  {
    name: 'extensor-digitorum-brevis-muscle',
    label: 'Bilateral extensor digitorum brevis',
    credit: 'extensor digitorum brevis muscle mesh',
    components: [
      { group: 'extensor-digitorum-brevis', parentPath: `${lowerLimbBase}/Muscles_of_footg`, source: 'Extensor_digitorum_brevis', triangles: 3184, leftSourceBounds: { min: [9.062305450439453,1.5249909162521362,-3.6840691566467285], max: [13.345866203308105,7.397094249725342,11.72204303741455] } },
    ],
  },
  {
    name: 'extensor-hallucis-brevis-muscle',
    label: 'Bilateral extensor hallucis brevis',
    credit: 'extensor hallucis brevis muscle mesh',
    components: [
      { group: 'extensor-hallucis-brevis', parentPath: `${lowerLimbBase}/Muscles_of_footg`, source: 'Extensor_hallucis_brevis', triangles: 1118, leftSourceBounds: { min: [6.754183292388916,2.714557409286499,-2.969721555709839], max: [10.142302513122559,7.5069427490234375,9.213957786560059] } },
    ],
  },
  {
    name: 'adductor-hallucis-muscle',
    label: 'Bilateral adductor hallucis',
    credit: 'adductor hallucis muscle mesh',
    components: [
      { group: 'adductor-hallucis', parentPath: `${lowerLimbBase}/Muscles_of_footg/Adductor_hallucisg`, source: 'Oblique_head_of_adductor_hallucis', pairedSources: ['Oblique_head_of_adductor_hallucis', 'Transverse_head_of_adductor_hallucis'], triangles: 1270, leftSourceBounds: { min: [7.656583234887366,1.4184746856586372,0.11166220050075601], max: [12.477169278599115,4.42829010060737,7.290929487305427] } },
    ],
  },
  {
    name: 'tensor-fasciae-latae-muscle',
    label: 'Bilateral tensor fasciae latae',
    credit: 'tensor fasciae latae muscle mesh',
    components: [
      { group: 'tensor-fasciae-latae', parentPath: `${lowerLimbBase}/Superficial_gluteal_musclesg`, source: 'Tensor_fasciae_latae', triangles: 1862, leftSourceBounds: { min: [11.295446395874023,80.30785369873047,1.2813397645950317], max: [15.210103034973145,96.4594497680664,4.801804542541504] } },
    ],
  },
  {
    name: 'quadratus-femoris-muscle',
    label: 'Bilateral quadratus femoris',
    credit: 'quadratus femoris muscle mesh',
    components: [
      { group: 'quadratus-femoris', parentPath: `${lowerLimbBase}/Deep_gluteal_musclesg`, source: 'Quadratus_femoris_muscle', triangles: 1646, leftSourceBounds: { min: [5.3947038650512695,79.29766845703125,-3.985445499420166], max: [12.240086555480957,83.86993408203125,-2.373589277267456] } },
    ],
  },
  {
    name: 'piriformis-muscle',
    label: 'Bilateral piriformis',
    credit: 'piriformis muscle mesh',
    components: [
      { group: 'piriformis', parentPath: `${lowerLimbBase}/Deep_gluteal_musclesg`, source: 'Piriformis_muscle', triangles: 1500, leftSourceBounds: { min: [2.3743224143981934,85.61849975585938,-7.405531406402588], max: [13.371637344360352,91.92554473876953,-1.4766623973846436] } },
    ],
  },
  {
    name: 'semitendinosus-muscle',
    label: 'Bilateral semitendinosus',
    credit: 'semitendinosus muscle mesh',
    components: [
      { group: 'semitendinosus', parentPath: `${lowerLimbBase}/Posterior_compartment_of_thighg`, source: 'Semitendinosus_muscle', triangles: 4316, leftSourceBounds: { min: [3.2736754417419434,35.1463737487793,-7.5532917976379395], max: [6.8752264976501465,81.1402587890625,-1.729527235031128] } },
    ],
  },
  {
    name: 'semimembranosus-muscle',
    label: 'Bilateral semimembranosus',
    credit: 'semimembranosus muscle mesh',
    components: [
      { group: 'semimembranosus', parentPath: `${lowerLimbBase}/Posterior_compartment_of_thighg`, source: 'Semimembranosus_muscle', triangles: 7442, leftSourceBounds: { min: [1.4993271827697754,38.53596878051758,-6.919895172119141], max: [7.876737594604492,80.30713653564453,-1.4070950746536255] } },
    ],
  },
  {
    name: 'pectoralis-minor-muscle',
    label: 'Bilateral pectoralis minor',
    credit: 'pectoralis minor muscle mesh',
    components: [
      { group: 'pectoralis-minor', parentPath: 'Thoracic_part_of_muscular_systemg/Muscles_of_thoraxg', source: 'Pectoralis_minor_muscle', triangles: 4142, leftSourceBounds: { min: [7.6404, 126.1386, -1.8766], max: [13.5254, 140.036, 7.6303] } },
    ],
  },
  {
    name: 'rhomboid-major-muscle',
    label: 'Bilateral rhomboid major',
    credit: 'rhomboid major muscle mesh',
    components: [
      { group: 'rhomboid-major', parentPath: 'Dorsal_part_of_muscular_systemg/Hypaxial_muscles_of_backg', source: 'Rhomboid_major_muscle', triangles: 4800, leftSourceBounds: { min: [-0.10157536715269089,125.9238052368164,-11.335042953491211], max: [8.751381874084473,143.93084716796875,-8.241252899169922] }, midlineTolerance: 0.01 },
    ],
  },
  {
    name: 'rhomboid-minor-muscle',
    label: 'Bilateral rhomboid minor',
    credit: 'rhomboid minor muscle mesh',
    components: [
      { group: 'rhomboid-minor', parentPath: 'Dorsal_part_of_muscular_systemg/Hypaxial_muscles_of_backg', source: 'Rhomboid_minor_muscle', triangles: 1494, leftSourceBounds: { min: [-0.11135914921760559,135.9646759033203,-10.241339683532715], max: [6.425832271575928,146.07235717773438,-6.776160717010498] }, midlineTolerance: 0.01 },
    ],
  },
  {
    name: 'serratus-posterior-superior-muscle',
    label: 'Bilateral serratus posterior superior',
    credit: 'serratus posterior superior muscle mesh',
    components: [
      { group: 'serratus-posterior-superior', parentPath: 'Dorsal_part_of_muscular_systemg/Hypaxial_muscles_of_backg', source: 'Serratus_posterior_superior_muscle', triangles: 5518, leftSourceBounds: { min: [-0.15035180747509003,133.81585693359375,-9.375052452087402], max: [10.395944595336914,146.390380859375,-2.735330581665039] }, midlineTolerance: 0.01 },
    ],
  },
  {
    name: 'serratus-posterior-inferior-muscle',
    label: 'Bilateral serratus posterior inferior',
    credit: 'serratus posterior inferior muscle mesh',
    components: [
      { group: 'serratus-posterior-inferior', parentPath: 'Dorsal_part_of_muscular_systemg/Hypaxial_muscles_of_backg', source: 'Serratus_posterior_inferior_muscle', triangles: 8958, leftSourceBounds: { min: [-0.258635938167572,102.16159057617188,-9.480085372924805], max: [11.109626770019531,120.0216293334961,-5.767343521118164] }, midlineTolerance: 0.01 },
    ],
  },
  {
    name: 'subclavius-muscle',
    label: 'Bilateral subclavius',
    credit: 'subclavius muscle mesh',
    components: [
      { group: 'subclavius', parentPath: 'Thoracic_part_of_muscular_systemg/Muscles_of_thoraxg', source: 'Subclavius_muscle', triangles: 794, leftSourceBounds: { min: [2.6977, 138.4926, -1.279], max: [10.1633, 141.267, 4.8799] } },
    ],
  },
  {
    name: 'quadratus-lumborum-muscle',
    label: 'Bilateral quadratus lumborum',
    credit: 'quadratus lumborum muscle mesh',
    components: [
      { group: 'quadratus-lumborum', parentPath: 'Abdominal_part_of_muscular_systemg/Muscles_of_abdomeng', source: 'Quadratus_lumborum_muscle', triangles: 2832, leftSourceBounds: { min: [1.7697, 94.0414, -7.3831], max: [6.9128, 114.6801, -2.8612] } },
    ],
  },
  {
    name: 'iliacus-muscle',
    label: 'Bilateral iliacus',
    credit: 'iliacus muscle mesh',
    components: [
      { group: 'iliacus', parentPath: `${lowerLimbBase}/Iliopsoas_muscleg`, source: 'Iliacus_muscle', triangles: 4354, leftSourceBounds: { min: [6.2592, 77.2177, -3.7421], max: [11.8733, 100.376, 4.88] } },
    ],
  },
  {
    name: 'psoas-major-muscle',
    label: 'Bilateral psoas major',
    credit: 'psoas major muscle mesh',
    components: [
      { group: 'psoas-major', parentPath: `${lowerLimbBase}/Iliopsoas_muscleg`, source: 'Psoas_major', triangles: 5474, leftSourceBounds: { min: [0.8165, 77.5542, -4.105], max: [10.8, 115.5484, 3.7033] } },
    ],
  },
  {
    name: 'coccygeus-muscle',
    label: 'Bilateral coccygeus',
    credit: 'coccygeus muscle mesh',
    components: [
      { group: 'coccygeus', parentPath: 'Pelvic_part_of_muscular_systemg/Muscles_of_pelvisg/Pelvic_diaphragmg', source: 'Coccygeus_muscle', triangles: 1034, leftSourceBounds: { min: [0.2444, 83.6601, -7.7387], max: [4.6748, 87.761, -4.8467] } },
    ],
  },
  {
    name: 'adductor-magnus-muscle',
    label: 'Bilateral adductor magnus',
    credit: 'adductor magnus muscle mesh',
    components: [
      { group: 'adductor-magnus', parentPath: `${lowerLimbBase}/Medial_compartment_of_thighg`, source: 'Adductor_magnus', triangles: 8192, leftSourceBounds: { min: [1.2756547927856445,46.26296615600586,-3.5652499198913574], max: [11.034041404724121,82.03807830810547,1.6776411533355713] } },
    ],
  },
  {
    name: 'extensor-digitorum-longus-muscle',
    label: 'Bilateral extensor digitorum longus',
    credit: 'extensor digitorum longus muscle mesh',
    components: [
      { group: 'extensor-digitorum-longus', parentPath: `${lowerLimbBase}/Anterior_compartment_of_legg`, source: 'Extensor_digitorum_longus', triangles: 3176, leftSourceBounds: { min: [8.720430374145508,9.074457168579102,-4.535637855529785], max: [11.957536697387695,41.868221282958984,-1.2271485328674316] } },
    ],
  },
  {
    name: 'extensor-hallucis-longus-muscle',
    label: 'Bilateral extensor hallucis longus',
    credit: 'extensor hallucis longus muscle mesh',
    components: [
      { group: 'extensor-hallucis-longus', parentPath: `${lowerLimbBase}/Anterior_compartment_of_legg`, source: 'Extensor_hallucis_longus', triangles: 2362, leftSourceBounds: { min: [6.8883, 2.3879, -4.1528], max: [11.1604, 30.4383, 10.0211] } },
    ],
  },
  {
    name: 'fibularis-tertius-muscle',
    label: 'Bilateral fibularis tertius',
    credit: 'fibularis tertius muscle mesh',
    components: [
      { group: 'fibularis-tertius', parentPath: `${lowerLimbBase}/Anterior_compartment_of_legg`, source: 'Fibularis_tertius_muscle', triangles: 586, leftSourceBounds: { min: [9.265, 3.245, -4.1571], max: [11.8105, 15.5304, 1.3717] } },
    ],
  },
  {
    name: 'popliteus-muscle',
    label: 'Bilateral popliteus',
    credit: 'popliteus muscle mesh',
    components: [
      { group: 'popliteus', parentPath: `${lowerLimbBase}/Posterior_compartment_of_legg/Deep_part_of_posterior_compartment_of_legg`, source: 'Popliteus_muscle', triangles: 1132, leftSourceBounds: { min: [5.7878, 33.9945, -6.269], max: [11.7055, 46.509, -2.6153] } },
    ],
  },
  {
    name: 'plantaris-muscle',
    label: 'Bilateral plantaris',
    credit: 'plantaris muscle mesh',
    components: [
      { group: 'plantaris', parentPath: `${lowerLimbBase}/Posterior_compartment_of_legg/Superficial_part_of_posterior_compartment_of_legg`, source: 'Plantaris_muscle', triangles: 4698, leftSourceBounds: { min: [4.9712, 2.815, -8.5291], max: [10.4613, 51.0486, -0.5632] } },
    ],
  },
  {
    name: 'internal-oblique-muscle',
    label: 'Bilateral internal abdominal oblique',
    credit: 'internal abdominal oblique muscle mesh',
    components: [
      { group: 'internal-oblique', parentPath: 'Abdominal_part_of_muscular_systemg/Muscles_of_abdomeng', source: 'Internal_abdominal_oblique_muscle', triangles: 28869, leftSourceBounds: { min: [0.2881, 84.9906, -5.3271], max: [12.742, 124.1615, 12.2145] } },
    ],
  },
  {
    name: 'transversus-abdominis-muscle',
    label: 'Bilateral transversus abdominis',
    credit: 'transversus abdominis muscle mesh',
    components: [
      { group: 'transversus-abdominis', parentPath: 'Abdominal_part_of_muscular_systemg/Muscles_of_abdomeng', source: 'Transversus_abdominis_muscle', triangles: 34328, leftSourceBounds: { min: [0.3542, 84.1103, -6.3347], max: [13.3016, 126.222, 10.4086] } },
    ],
  },
  {
    name: 'longissimus-thoracis-muscle',
    label: 'Bilateral longissimus thoracis',
    credit: 'longissimus thoracis muscle mesh',
    components: [
      // The pinned mesh crosses the aligned midline by 0.004018 at most.
      { group: 'longissimus-thoracis', parentPath: 'Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Erector_spinaeg/Longissimus_musclesg', source: 'Longissimus_thoracis_muscle', triangles: 9652, leftSourceBounds: { min: [-0.1665, 90.0826, -10.176], max: [7.0421, 144.906, -2.8011] }, midlineTolerance: 0.0041 },
    ],
  },
  {
    name: 'iliocostalis-lumborum-muscle',
    label: 'Bilateral iliocostalis lumborum',
    credit: 'iliocostalis lumborum muscle mesh',
    components: [
      { group: 'iliocostalis-lumborum', parentPath: 'Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Erector_spinaeg/Iliocostalis_musclesg', source: 'Iliocostalis_lumborum_muscle', triangles: 10038, leftSourceBounds: { min: [1.0074, 88.3646, -9.4983], max: [10.4634, 127.3936, -4.7472] } },
    ],
  },
  {
    name: 'palmaris-longus-muscle',
    label: 'Bilateral palmaris longus',
    credit: 'palmaris longus muscle mesh',
    components: [
      {
        group: 'palmaris-longus',
        parentPath: `${upperArmBase}/Anterior_compartment_of_forearmg/Superficial_part_of_anterior_compartment_of_forearmg`,
        source: 'Palmaris_longus_muscle',
        triangles: 4374,
        leftSourceBounds: { min: [18.4992, 78.1272, -3.0956], max: [30.0168, 111.261, 4.9639] },
      },
    ],
  },
  {
    name: 'flexor-carpi-radialis-muscle',
    label: 'Bilateral flexor carpi radialis',
    credit: 'flexor carpi radialis muscle mesh',
    components: [
      {
        group: 'flexor-carpi-radialis',
        parentPath: `${upperArmBase}/Anterior_compartment_of_forearmg/Superficial_part_of_anterior_compartment_of_forearmg`,
        source: 'Flexor_carpi_radialis',
        triangles: 1666,
        leftSourceBounds: { min: [19.041, 83.0468, -3.1555], max: [28.1042, 111.6305, 3.6071] },
      },
    ],
  },
  {
    name: 'extensor-carpi-radialis-longus-muscle',
    label: 'Bilateral extensor carpi radialis longus',
    credit: 'extensor carpi radialis longus muscle mesh',
    components: [
      {
        group: 'extensor-carpi-radialis-longus',
        parentPath: `${upperArmBase}/Posterior_compartment_of_forearmg/Superficial_part_of_posterior_compartment_of_forearmg`,
        source: 'Extensor_carpi_radialis_longus',
        triangles: 3706,
        leftSourceBounds: { min: [22.7267, 82.8836, -5.0203], max: [28.7007, 116.1962, 2.0046] },
      },
    ],
  },
  {
    name: 'pronator-quadratus-muscle',
    label: 'Bilateral pronator quadratus',
    credit: 'pronator quadratus muscle mesh',
    components: [
      {
        group: 'pronator-quadratus',
        parentPath: `${upperArmBase}/Anterior_compartment_of_forearmg/Deep_part_of_anterior_compartment_of_forearmg`,
        source: 'Pronator_quadratus',
        triangles: 1020,
        leftSourceBounds: { min: [23.4075, 87.111, 0.0697], max: [28.0717, 92.3249, 2.5373] },
      },
    ],
  },
  {
    name: 'anconeus-muscle',
    label: 'Bilateral anconeus',
    credit: 'anconeus muscle mesh',
    components: [
      {
        group: 'anconeus',
        parentPath: superficialPosteriorForearmPath,
        source: 'Anconeus_muscle',
        triangles: 1442,
        leftSourceBounds: { min: [21.3131, 101.5199, -6.1825], max: [23.6931, 111.9828, -3.5619] },
      },
    ],
  },
  {
    name: 'arm-flexors',
    label: 'Brachialis, brachioradialis, and coracobrachialis',
    credit: 'arm or forearm muscle mesh',
    components: [
      {
        group: 'brachialis',
        parentPath: anteriorArmPath,
        source: 'Brachialis_muscle',
        triangles: 3478,
        leftSourceBounds: { min: [18.1993, 105.219, -4.2252], max: [24.2889, 128.4492, -1.5104] },
      },
      {
        group: 'brachioradialis',
        parentPath: superficialPosteriorForearmPath,
        source: 'Brachioradialis_muscle',
        triangles: 7312,
        leftSourceBounds: { min: [21.4982, 86.0403, -4.7273], max: [28.9798, 120.9477, 2.2081] },
      },
      {
        group: 'coracobrachialis',
        parentPath: anteriorArmPath,
        source: 'Coracobrachialis_muscle',
        triangles: 1160,
        leftSourceBounds: { min: [13.4844, 123.298, -3.5921], max: [19.5671, 139.1714, -0.0899] },
      },
    ],
  },
  {
    name: 'upper-arm-heads',
    label: 'Separate upper-arm heads',
    credit: 'biceps and triceps head',
    components: [
      { group: 'biceps-brachii', subdivision: 'long', parentPath: bicepsPath, source: 'Long_head_of_biceps_brachii', triangles: 3218 },
      { group: 'biceps-brachii', subdivision: 'short', parentPath: bicepsPath, source: 'Short_head_of_biceps_brachii', triangles: 2696 },
      { group: 'triceps-brachii', subdivision: 'long', parentPath: tricepsPath, source: 'Long_head_of_triceps_brachii', triangles: 3950 },
      { group: 'triceps-brachii', subdivision: 'medial', parentPath: tricepsPath, source: 'Medial_head_of_triceps_brachii', triangles: 2686 },
      { group: 'triceps-brachii', subdivision: 'lateral', parentPath: tricepsPath, source: 'Lateral_head_of_triceps_brachii', triangles: 3628 },
    ],
  },
  {
    name: 'pectoralis-parts',
    label: 'Separate pectoralis major parts',
    credit: 'pectoralis major part',
    components: [
      { group: 'pectoralis-major', subdivision: 'clavicular', parentPath: pectoralisPath, source: 'Clavicular_head_of_pectoralis_major_muscle', triangles: 850 },
      { group: 'pectoralis-major', subdivision: 'sternocostal', parentPath: pectoralisPath, source: 'Sternocostal_head_of_pectoralis_major_muscle', triangles: 3222 },
      { group: 'pectoralis-major', subdivision: 'abdominal', parentPath: pectoralisPath, source: '(Abdominal_part_of_pectoralis_major_muscle)', triangles: 1508 },
    ],
  },
  {
    name: 'shoulder-back-parts',
    label: 'Separate deltoid and trapezius parts',
    credit: 'deltoid and trapezius part',
    components: [
      { group: 'deltoid', subdivision: 'acromial', parentPath: deltoidPath, source: 'Acromial_part_of_deltoid_muscle', triangles: 2964 },
      { group: 'deltoid', subdivision: 'clavicular', parentPath: deltoidPath, source: 'Clavicular_part_of_deltoid_muscle', triangles: 2902 },
      { group: 'deltoid', subdivision: 'scapular-spinal', parentPath: deltoidPath, source: 'Scapular_spinal_part_of_deltoid_muscle', triangles: 4378 },
      { group: 'trapezius', subdivision: 'ascending', parentPath: trapeziusPath, source: 'Ascending_part_of_trapezius_muscle', triangles: 4596, midlineTolerance: trapeziusMidlineTolerance },
      { group: 'trapezius', subdivision: 'descending', parentPath: trapeziusPath, source: 'Descending_part_of_trapezius_muscle', triangles: 6760, midlineTolerance: trapeziusMidlineTolerance },
      { group: 'trapezius', subdivision: 'transverse', parentPath: trapeziusPath, source: 'Transverse_part_of_trapezius_muscle', triangles: 2992, midlineTolerance: trapeziusMidlineTolerance },
    ],
  },
  {
    name: 'gastrocnemius',
    label: 'Gastrocnemius heads and whole-muscle unions',
    credit: 'gastrocnemius head',
    aggregateParents: ['gastrocnemius'],
    components: [
      {
        group: 'gastrocnemius',
        subdivision: 'medial',
        parentPath: superficialCalfPath,
        source: 'Medial_head_of_gastrocnemius',
        triangles: 6462,
        leftSourceBounds: { min: [3.4753, 20.6476, -10.4086], max: [8.59, 50.6128, -1.8083] },
      },
      {
        group: 'gastrocnemius',
        subdivision: 'lateral',
        parentPath: superficialCalfPath,
        source: 'Lateral_head_of_gastrocnemius',
        triangles: 4908,
        leftSourceBounds: { min: [8.0509, 22.0102, -10.6422], max: [13.4608, 48.9423, -2.8515] },
      },
    ],
  },
  {
    name: 'lower-leg-muscles',
    label: 'Soleus and tibialis anterior',
    credit: 'soleus and tibialis anterior',
    components: [
      {
        group: 'soleus',
        parentPath: superficialCalfPath,
        source: 'Soleus_muscle',
        triangles: 6774,
        leftSourceBounds: { min: [4.3684, 13.3756, -7.9003], max: [12.8817, 40.9509, -2.3759] },
      },
      {
        group: 'tibialis-anterior',
        parentPath: anteriorLegPath,
        source: 'Tibialis_anterior_muscle',
        triangles: 3526,
        leftSourceBounds: { min: [5.6674, 4.2257, -3.4879], max: [11.7489, 41.1118, 3.8796] },
      },
    ],
  },
  {
    name: 'jaw-muscles',
    label: 'Jaw muscles and independent subdivisions',
    credit: 'masticatory muscle and subdivision',
    aggregateParents: ['masseter', 'lateral-pterygoid'],
    components: [
      {
        group: 'temporalis',
        parentPath: masticatoryPath,
        source: 'Temporalis_muscle',
        triangles: 10260,
        leftSourceBounds: { min: [3.7761, 154.6024, -5.0531], max: [7.6833, 166.1988, 6.3378] },
      },
      {
        group: 'medial-pterygoid',
        parentPath: masticatoryPath,
        source: 'Medial_pterygoid_muscle',
        triangles: 496,
        leftSourceBounds: { min: [1.4518, 152.685, 1.1267], max: [3.7, 157.6067, 4.1931] },
      },
      {
        group: 'masseter',
        subdivision: 'superficial',
        parentPath: masticatoryPath,
        source: 'Superficial_part_of_masseter',
        triangles: 1404,
        leftSourceBounds: { min: [3.6126, 151.2201, 1.7181], max: [6.2701, 157.4327, 5.6677] },
      },
      {
        group: 'masseter',
        subdivision: 'deep',
        parentPath: masticatoryPath,
        source: 'Deep_part_of_masseter',
        triangles: 994,
        leftSourceBounds: { min: [3.4775, 151.3407, 0.9497], max: [6.181, 157.8892, 4.4109] },
      },
      {
        group: 'lateral-pterygoid',
        subdivision: 'superior',
        parentPath: masticatoryPath,
        source: 'Superior_head_of_lateral_pterygoid_muscle',
        triangles: 226,
        leftSourceBounds: { min: [2.1715, 156.9324, 1.0061], max: [4.2951, 158.4065, 3.2434] },
      },
      {
        group: 'lateral-pterygoid',
        subdivision: 'inferior',
        parentPath: masticatoryPath,
        source: 'Inferior_head_of_lateral_pterygoid_muscle',
        triangles: 326,
        leftSourceBounds: { min: [2.5448, 155.5078, 0.7776], max: [4.3101, 157.7605, 3.0626] },
      },
    ],
  },
  {
    name: 'eye-movement',
    label: 'Extraocular rectus and oblique muscles',
    credit: 'extraocular muscle',
    components: [
      { group: 'inferior-rectus', parentPath: ocularPath, source: 'Inferior_rectus_muscle', triangles: 1736,
        leftSourceBounds: { min: [1.3395, 157.6502, 3.0913], max: [3.5609, 159.8302, 7.2361] } },
      { group: 'superior-rectus', parentPath: ocularPath, source: 'Superior_rectus_muscle', triangles: 1284,
        leftSourceBounds: { min: [1.3909, 159.8355, 3.2845], max: [3.6805, 160.4812, 7.3452] } },
      { group: 'medial-rectus', parentPath: ocularPath, source: 'Medial_rectus_muscle', triangles: 1252,
        leftSourceBounds: { min: [1.2536, 158.4946, 3.2819], max: [2.2546, 160.1522, 7.322] } },
      { group: 'lateral-rectus', parentPath: ocularPath, source: 'Lateral_rectus_muscle', triangles: 1600,
        leftSourceBounds: { min: [1.7669, 158.5667, 3.0927], max: [4.4114, 160.2133, 7.0702] } },
      { group: 'superior-oblique', parentPath: ocularPath, source: 'Superior_oblique_muscle', triangles: 1750,
        leftSourceBounds: { min: [1.2637, 159.5417, 3.3888], max: [4.0568, 160.7299, 7.7169] } },
      { group: 'inferior-oblique', parentPath: ocularPath, source: 'Inferior_oblique_muscle', triangles: 1148,
        leftSourceBounds: { min: [1.3868, 157.5537, 5.263], max: [4.3256, 159.1702, 7.8676] } },
    ],
  },
  {
    name: 'upper-eyelid-elevation',
    label: 'Bilateral levator palpebrae superioris',
    credit: 'levator palpebrae superioris muscle',
    components: [{
      group: 'levator-palpebrae-superioris',
      parentPath: ocularPath,
      source: 'Levator_palpebrae_superioris',
      triangles: 2152,
      leftSourceBounds: { min: [1.3158, 159.3402, 3.1255], max: [4.3300, 160.9250, 7.7304] },
    }],
  },
  {
    name: 'eyelid-muscles',
    label: 'Orbicularis oculi and independent parts',
    credit: 'eyelid muscle and parts',
    aggregateParents: ['orbicularis-oculi'],
    components: [
      {
        group: 'orbicularis-oculi',
        subdivision: 'orbital',
        parentPath: facialPath,
        source: 'Orbital_part_of_orbicularis_oculi',
        triangles: 2390,
        leftSourceBounds: { min: [0.9089, 156.7415, 5.5502], max: [5.3366, 161.7129, 8.6863] },
      },
      {
        group: 'orbicularis-oculi',
        subdivision: 'palpebral',
        parentPath: facialPath,
        source: 'Palpebral_part_of_orbicularis_oculi',
        triangles: 830,
        leftSourceBounds: { min: [1.2751, 157.9200, 6.3658], max: [4.6372, 160.3380, 8.0910] },
      },
    ],
  },
  {
    name: 'gluteal-muscles',
    label: 'Bilateral gluteus maximus, medius and minimus',
    credit: 'gluteal muscle',
    components: [
      { group: 'gluteus-maximus', source: 'Gluteus_maximus_muscle', triangles: 3326,
        leftSourceBounds: { min: [0.1356, 70.9715, -11.1927], max: [14.6762, 97.9202, -1.4898] } },
      { group: 'gluteus-medius', source: 'Gluteus_medius_muscle', triangles: 5176,
        leftSourceBounds: { min: [6.0727, 82.9137, -6.97], max: [14.983, 99.7165, 2.1907] } },
      { group: 'gluteus-minimus', source: 'Gluteus_minimus_muscle', triangles: 6250,
        leftSourceBounds: { min: [6.7518, 83.375, -3.953], max: [15.0344, 96.8252, 2.1244] } },
    ].map(component => ({
      ...component,
      parentPath: 'Muscular_system_of_lower_limbg/Muscles_of_lower_limbg/Superficial_gluteal_musclesg',
    })),
  },
  {
    name: 'face-and-posterior-neck',
    label: 'Bilateral facial and posterior neck muscles',
    credit: 'face and posterior neck muscle',
    components: [
      { group: 'corrugator-supercilii', source: 'Corrugator_supercilii', triangles: 278,
        parentPath: facialPath,
        leftSourceBounds: { min: [0.8907, 160.2062, 7.6981], max: [3.1557, 162.104, 8.4013] } },
      { group: 'levator-anguli-oris', source: 'Levator_anguli_oris', triangles: 330,
        parentPath: facialPath,
        leftSourceBounds: { min: [1.2009, 154.2447, 6.786], max: [2.9055, 156.2497, 8.3439] } },
      { group: 'levator-labii-superioris', source: 'Levator_labii_superioris', triangles: 540,
        parentPath: facialPath,
        leftSourceBounds: { min: [1.1839, 154.7311, 6.9007], max: [3.8828, 157.6248, 8.3882] } },
      { group: 'nasalis', source: 'Nasalis_muscle', triangles: 704,
        parentPath: facialPath,
        leftSourceBounds: { min: [0.1605, 156.3182, 7.8291], max: [1.4857, 160.3501, 10.009] } },
      { group: 'levator-scapulae', source: 'Levator_scapulae', triangles: 3082,
        parentPath: 'Dorsal_part_of_muscular_systemg/Hypaxial_muscles_of_backg',
        leftSourceBounds: { min: [2.5239, 138.6559, -9.5323], max: [8.6685, 153.9426, -0.9453] } },
      { group: 'longissimus-capitis', source: 'Longissimus_capitis_muscle', triangles: 1574,
        parentPath: 'Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Erector_spinaeg/Longissimus_musclesg',
        leftSourceBounds: { min: [2.5184, 141.2852, -6.7475], max: [6.0437, 157.0055, -1.5261] } },
    ],
  },
  {
    name: 'superficial-face-and-neck',
    label: 'Bilateral mentalis, procerus and platysma',
    credit: 'superficial face or neck muscle',
    components: [
      { group: 'mentalis', source: 'Mentalis_muscle', triangles: 166,
        parentPath: facialPath,
        leftSourceBounds: { min: [0.0785, 149.8094, 7.5349], max: [1.4478, 151.2851, 8.2432] } },
      { group: 'procerus', source: 'Procerus_muscle', triangles: 546,
        parentPath: facialPath,
        leftSourceBounds: { min: [0.0042, 159.3775, 8.3363], max: [2.3253, 163.0315, 8.945] } },
      { group: 'platysma', source: 'Platysma', triangles: 6548,
        parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg',
        leftSourceBounds: { min: [-0.2679, 139.9264, -4.0848], max: [14.1203, 154.1392, 8.366] }, midlineTolerance: 0.007 },
    ],
  },
  {
    name: 'tongue-and-pharynx',
    label: 'Bilateral genioglossus, hyoglossus and stylopharyngeus',
    credit: 'tongue or pharyngeal muscle',
    components: [
      { group: 'genioglossus', source: 'Genioglossus_muscle', triangles: 3746,
        parentPath: 'Cranial_part_of_muscular_systemg/Muscles_of_headg/Muscles_of_tongueg',
        leftSourceBounds: { min: [0.1233, 149.9533, 3.1283], max: [0.8841, 153.5677, 7.8853] } },
      { group: 'hyoglossus', source: 'Hyoglossus_muscle', triangles: 1424,
        parentPath: 'Cranial_part_of_muscular_systemg/Muscles_of_headg/Muscles_of_tongueg',
        leftSourceBounds: { min: [0.5148, 149.8525, 3.354], max: [1.3023, 152.3859, 6.4253] } },
      { group: 'stylopharyngeus', source: 'Stylopharyngeus_muscle', triangles: 9478,
        parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg/Pharyngeal_musclesg',
        leftSourceBounds: { min: [1.2635, 149.0701, -0.5166], max: [4.0383, 155.7394, 1.9135] } },
    ],
  },
  {
    name: 'swallowing-muscles',
    label: 'Bilateral digastric, omohyoid and pharyngeal constrictors',
    credit: 'swallowing muscle',
    components: [
      { group: 'digastric', source: 'Anterior_belly_of_digastric_muscle', triangles: 1896,
        parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg/Suprahyoid_musclesg/Digastric_muscleg',
        leftSourceBounds: { min: [0.3282, 149.9076, -2.594], max: [5.8887, 156.6747, 6.9554] }, pairedSources: ['Anterior_belly_of_digastric_muscle', 'Posterior_belly_of_digastric_muscle', 'Intermediate_tendon_of_digastric_muscle'] },
      { group: 'omohyoid', source: 'Omohyoid_muscle', triangles: 2706,
        parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg/Infrahyoid_musclesg',
        leftSourceBounds: { min: [1.2367, 139.1419, -5.9776], max: [10.3158, 149.7979, 3.3706] } },
      { group: 'superior-pharyngeal-constrictor', source: 'Superior_pharyngeal_constrictor', triangles: 5334,
        parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg/Pharyngeal_musclesg',
        leftSourceBounds: { min: [0.0653, 152.0942, 0.585], max: [3.3641, 157.4559, 3.8529] } },
      { group: 'middle-pharyngeal-constrictor', source: 'Middle_pharyngeal_constrictor', triangles: 2948,
        parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg/Pharyngeal_musclesg',
        leftSourceBounds: { min: [0.0422, 149.947, 0.2112], max: [1.9201, 154.5234, 3.3685] } },
      { group: 'inferior-pharyngeal-constrictor', source: 'Inferior_pharyngeal_constrictor', triangles: 3696,
        parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg/Pharyngeal_musclesg',
        leftSourceBounds: { min: [0.0592, 146.0069, -0.3702], max: [2.2616, 152.5159, 1.0639] } },
    ],
  },
  {
    name: 'hyoid-muscles',
    label: 'Bilateral suprahyoid and infrahyoid muscles',
    credit: 'hyoid muscle',
    components: [
      { group: 'mylohyoid', source: 'Mylohyoid_muscle', triangles: 1122,
        parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg/Suprahyoid_musclesg',
        leftSourceBounds: { min: [0.0037, 149.8197, 3.462], max: [2.6952, 152.618, 7.2404] } },
      { group: 'stylohyoid', source: 'Stylohyoid_muscle', triangles: 694,
        parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg/Suprahyoid_musclesg',
        leftSourceBounds: { min: [0.9794, 149.8959, -0.6609], max: [4.1407, 156.1732, 3.4178] } },
      { group: 'geniohyoid', source: 'Geniohyoid_muscle', triangles: 530,
        parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg/Suprahyoid_musclesg',
        leftSourceBounds: { min: [0.0068, 150.0681, 2.9766], max: [1.1311, 151.0818, 6.9825] } },
      { group: 'sternohyoid', source: 'Sternohyoid_muscle', triangles: 1394,
        parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg/Infrahyoid_musclesg',
        leftSourceBounds: { min: [0.3616, 138.9438, 1.8161], max: [2.7413, 149.7543, 3.6799] } },
      { group: 'sternothyroid', source: 'Sternothyroid_muscle', triangles: 1088,
        parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg/Infrahyoid_musclesg',
        leftSourceBounds: { min: [0.4183, 138.1287, 0.8229], max: [2.2452, 148.0066, 3.8169] } },
      { group: 'thyrohyoid', source: 'Thyrohyoid_muscle', triangles: 700,
        parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg/Infrahyoid_musclesg',
        leftSourceBounds: { min: [0.7529, 146.6529, 0.71], max: [1.9808, 149.7372, 3.2127] } },
    ],
  },
  {
    name: 'lateral-neck-muscles',
    label: 'Bilateral sternocleidomastoid and scalenes',
    credit: 'lateral neck muscle',
    components: [
      {
        "group": "sternocleidomastoid",
        "source": "Sternocleidomastoid_muscle",
        "triangles": 4952,
        "leftSourceBounds": {
          "min": [
            0.3684,
            138.1715,
            -4.9297
          ],
          "max": [
            6.1432,
            157.5435,
            6.4375
          ]
        }
      },
      {
        "group": "anterior-scalene",
        "source": "Scalenus_anterior_muscle",
        "triangles": 1386,
        "leftSourceBounds": {
          "min": [
            2.0613,
            141.0751,
            -1.039
          ],
          "max": [
            5.4935,
            149.3575,
            0.8442
          ]
        }
      },
      {
        "group": "middle-scalene",
        "source": "Scalenus_medius_muscle",
        "triangles": 2078,
        "leftSourceBounds": {
          "min": [
            2.397,
            141.9478,
            -2.6666
          ],
          "max": [
            5.419,
            151.8656,
            -0.1645
          ]
        }
      },
      {
        "group": "posterior-scalene",
        "source": "Scalenus_posterior_muscle",
        "triangles": 1326,
        "leftSourceBounds": {
          "min": [
            2.561,
            142.3789,
            -3.9758
          ],
          "max": [
            6.9817,
            147.7379,
            -1.227
          ]
        }
      }
    ].map(component => ({
      ...component,
      parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg',
    })),
  },
  {
    name: 'deep-neck-flexors',
    label: 'Bilateral prevertebral neck flexors',
    credit: 'prevertebral neck muscle',
    components: [
      {
        group: 'longus-colli',
        parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg',
        source: 'Longus_colli_muscle',
        triangles: 6294,
        leftSourceBounds: { min: [0.1284, 138.752, -2.937], max: [2.607, 154.4937, 0.4749] },
      },
      {
        group: 'longus-capitis',
        parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg',
        source: 'Longus_capitis_muscle',
        triangles: 1980,
        leftSourceBounds: { min: [0.2265, 145.9009, -1.0965], max: [2.6592, 156.9063, 0.6663] },
      },
    ],
  },
  {
    name: 'deep-chest-wall',
    label: 'Bilateral transversus thoracis',
    credit: 'transversus thoracis muscle',
    components: [{
      group: 'transversus-thoracis',
      parentPath: 'Thoracic_part_of_muscular_systemg/Muscles_of_thoraxg',
      source: 'Transversus_thoracis_muscle',
      triangles: 1670,
      leftSourceBounds: { min: [0.2727, 120.8055, 5.4516], max: [8.82, 135.7074, 10.5016] },
    }],
  },
  {
    name: 'breathing-muscles',
    label: 'Unpaired diaphragm',
    credit: 'diaphragm muscle',
    components: [{
      group: 'diaphragm',
      parentPath: 'Thoracic_part_of_muscular_systemg',
      source: 'Diaphragm',
      unpaired: true,
      sourceNames: ['Diaphragm'],
      triangles: 38868,
      fullSourceBounds: { min: [-12.5807, 104.2253, -6.6992], max: [12.4966, 126.2145, 10.0941] },
    }],
  },
  {
    name: 'lip-closure',
    label: 'Unpaired orbicularis oris',
    credit: 'orbicularis oris source halves',
    components: [{
      group: 'orbicularis-oris',
      parentPath: facialPath,
      source: 'Orbicularis_oris_muscle',
      unpaired: true,
      triangles: 3760,
      leftSourceBounds: { min: [0.0038, 150.8688, 6.7516], max: [3.2143, 155.4082, 9.5121] },
    }],
  },
  {
    name: 'lower-face-expression',
    label: 'Bilateral lower-face expression muscles',
    credit: 'lower-face expression muscle',
    components: [
      { group: 'depressor-anguli-oris', source: 'Depressor_anguli_oris', triangles: 594,
        leftSourceBounds: { min: [1.1716, 149.7996, 5.0712], max: [3.6051, 153.9646, 7.4688] } },
      { group: 'depressor-labii-inferioris', source: 'Depressor_labii_inferioris', triangles: 832,
        leftSourceBounds: { min: [0.0562, 150.0342, 5.8365], max: [3.116, 152.9845, 8.5631] } },
      { group: 'risorius', source: 'Risorius_muscle', triangles: 592,
        leftSourceBounds: { min: [2.8694, 151.5047, 4.3845], max: [4.8419, 154.221, 7.1367] } },
    ].map(component => ({ ...component, parentPath: facialPath })),
  },
  {
    name: 'facial-expression',
    label: 'Cheek and smile muscles',
    credit: 'facial expression muscle',
    components: [
      {
        group: 'zygomaticus-major',
        parentPath: facialPath,
        source: 'Zygomaticus_major_muscle',
        triangles: 798,
        leftSourceBounds: { min: [2.6094, 152.4329, 5.035], max: [5.5477, 157.8859, 7.5994] },
      },
      {
        group: 'zygomaticus-minor',
        parentPath: facialPath,
        source: 'Zygomaticus_minor_muscle',
        triangles: 432,
        leftSourceBounds: { min: [1.2737, 154.6676, 6.0047], max: [5.0343, 157.7315, 8.4663] },
      },
      {
        group: 'buccinator',
        parentPath: facialPath,
        source: 'Bucinator',
        triangles: 884,
        leftSourceBounds: { min: [2.0879, 151.4717, 4.2101], max: [3.5856, 155.1027, 7.1011] },
      },
    ],
  },
  {
    name: 'transverse-arytenoid',
    label: 'Unpaired transverse arytenoid',
    credit: 'transverse arytenoid muscle',
    components: [{
      group: 'transverse-arytenoid',
      parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg/Laryngeal_musclesg',
      source: 'Transverse_arytenoid_muscle',
      sourceNames: ['Transverse_arytenoid_muscle'],
      unpaired: true,
      triangles: 1822,
      fullSourceBounds: { min: [-0.8004, 147.3222, 0.4262], max: [0.6677, 147.9448, 0.7319] },
    }],
  },
  {
    name: 'suboccipital-posterior-neck',
    label: 'Bilateral suboccipital and posterior neck muscles',
    credit: 'suboccipital or posterior neck muscle',
    components: [
      { group: 'spinalis-capitis', source: 'Spinalis_capitis_muscle', triangles: 2560,
        parentPath: 'Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Erector_spinaeg/Spinalis_musclesg',
        leftSourceBounds: { min: [0.2814, 144.9056, -7.9382], max: [4.4311, 157.3156, -2.474] } },
      { group: 'rectus-capitis-anterior', source: 'Rectus_anterior_capitis_muscle', triangles: 396,
        parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg',
        leftSourceBounds: { min: [0.3203, 154.5543, -0.6188], max: [2.8178, 156.5899, 0.05] } },
      { group: 'rectus-capitis-lateralis', source: 'Rectus_lateralis_capitis_muscle', triangles: 360,
        parentPath: 'Cervical_part_of_muscular_systemg/Muscles_of_neckg',
        leftSourceBounds: { min: [2.9518, 154.0932, -2.5362], max: [4.1772, 156.2233, -0.7973] } },
      { group: 'rectus-capitis-posterior-major', source: 'Rectus_posterior_major_capitis_muscle', triangles: 788,
        parentPath: 'Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Suboccipital_musclesg',
        leftSourceBounds: { min: [0.0258, 151.4466, -6.1548], max: [3.5554, 156.1081, -3.625] } },
      { group: 'rectus-capitis-posterior-minor', source: 'Rectus_posterior_minor_capitis_muscle', triangles: 432,
        parentPath: 'Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Suboccipital_musclesg',
        leftSourceBounds: { min: [0.0041, 153.8516, -6.8573], max: [2.368, 156.4499, -4.3278] } },
      { group: 'obliquus-capitis-superior', source: 'Obliquus_superior_capitis_muscle', triangles: 654,
        parentPath: 'Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Suboccipital_musclesg',
        leftSourceBounds: { min: [2.8441, 154.1161, -6.549], max: [4.2771, 156.41, -1.566] } },
      { group: 'obliquus-capitis-inferior', source: 'Obliquus_inferior_capitis_muscle', triangles: 540,
        parentPath: 'Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Suboccipital_musclesg',
        leftSourceBounds: { min: [0.2917, 151.0324, -5.171], max: [4.1592, 154.1808, -1.3938] } },
    ],
  },
]
