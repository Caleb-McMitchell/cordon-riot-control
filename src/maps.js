import { WORLD, SQUAD_TYPES } from './constants.js';

export const MISSION_CATALOG = [
  {
    id: 'boulevard',
    code: 'OP-01',
    title: 'City Hall Cordon',
    subtitle: 'Line & Echelon Fundamentals',
    description:
      'A large protest along Royal Avenue has turned volatile outside City Hall. Hold the steps, funnel peaceful marchers down the north and south side streets using Echelon formations, and detain embedded instigators.',
    intelLevel: 88,
    tags: ['Day Ops', 'Side Exits'],
    mapId: 'boulevard',
    timeOfDay: 'day',
    targetDispersedPct: 82,
    minPublicOpinion: 45,
    wind: { x: 10, y: -4 },
    briefingTip:
      'TIP: Use Echelon (E/R) to guide crowds towards the green side-street exits without trapping them. Avoid hitting peaceful blue protesters!',
    crowdConfig: {
      total: 64,
      rioterRatio: 0.24,
      instigators: 2,
      molotovChance: 0,
      spawnZones: [
        { x: 600, y: 270, w: 460, h: 320 },
      ],
    },
    squads: [
      { type: 'shield', callsign: 'SHIELD 1', x: 350, y: 360, angle: 0, formation: 'line' },
      { type: 'shield', callsign: 'SHIELD 2', x: 350, y: 500, angle: 0, formation: 'line' },
      { type: 'snatch', callsign: 'SNATCH 1', x: 245, y: 430, angle: 0, formation: 'wedge' },
    ],
  },
  {
    id: 'plaza',
    code: 'OP-02',
    title: 'Monument Square',
    subtitle: 'Wedge Splits & Snatch Extraction',
    description:
      'Demonstrators have occupied Monument Square outside the Law Courts. Agitators hidden behind the front ranks are whipping the crowd into a riot. Push into the square with a Wedge, stun pockets with flashbangs, and extract the instigators.',
    intelLevel: 54,
    tags: ['Dusk Ops'],
    mapId: 'plaza',
    timeOfDay: 'dusk',
    targetDispersedPct: 82,
    minPublicOpinion: 45,
    wind: { x: 14, y: 8 },
    briefingTip:
      'TIP: Switch a Shield Squad to Wedge (W) to split the crowd around the fountain, then use a Flashbang (H) near an Instigator and send Snatch 1 to arrest!',
    crowdConfig: {
      total: 84,
      rioterRatio: 0.3,
      instigators: 4,
      molotovChance: 0.05,
      spawnZones: [
        { x: 520, y: 210, w: 440, h: 440 },
      ],
    },
    squads: [
      { type: 'shield', callsign: 'SHIELD 1', x: 250, y: 365, angle: 0, formation: 'line' },
      { type: 'shield', callsign: 'SHIELD 2', x: 250, y: 495, angle: 0, formation: 'wedge' },
      { type: 'snatch', callsign: 'SNATCH 1', x: 165, y: 430, angle: 0, formation: 'wedge' },
      { type: 'grenadier', callsign: 'GUNNER 1', x: 165, y: 335, angle: 0, formation: 'line' },
    ],
  },
  {
    id: 'embassy',
    code: 'OP-03',
    title: 'Station Siege',
    subtitle: 'Full-Spectrum Public Order',
    description:
      'Violent rioters are converging on the District Station along the main road and flanking entries, hurling petrol bombs. Deploy every specialised asset—including the Water Cannon—to extinguish fires, hold the gates, and disperse the crowd.',
    intelLevel: 14,
    tags: ['Night Ops'],
    mapId: 'embassy',
    timeOfDay: 'night',
    targetDispersedPct: 80,
    minPublicOpinion: 40,
    wind: { x: -12, y: 9 },
    briefingTip:
      'TIP: Keep Water Cannon 1 ready on the main road to extinguish petrol bomb fires and break violent surges while Shield squads plug the side entries.',
    crowdConfig: {
      total: 100,
      rioterRatio: 0.42,
      instigators: 5,
      molotovChance: 0.14,
      spawnZones: [
        { x: 240, y: 470, w: 620, h: 260 },
        { x: 860, y: 500, w: 280, h: 210 },
      ],
    },
    squads: [
      { type: 'shield', callsign: 'SHIELD 1', x: 700, y: 315, angle: Math.PI * 0.5, formation: 'line' },
      { type: 'shield', callsign: 'SHIELD 2', x: 1070, y: 335, angle: Math.PI * 0.5, formation: 'line' },
      { type: 'snatch', callsign: 'SNATCH 1', x: 855, y: 240, angle: Math.PI * 0.5, formation: 'wedge' },
      { type: 'grenadier', callsign: 'GUNNER 1', x: 560, y: 245, angle: Math.PI * 0.5, formation: 'line' },
      { type: 'water_cannon', callsign: 'WATER CANNON 1', x: 705, y: 225, angle: Math.PI * 0.5, formation: 'line' },
    ],
  },
];

export const OPERATIONS_CATALOG = [
  {
    id: 'ballykinler_validation',
    code: 'OP-BV',
    title: 'Ballykinler Validation',
    subtitle: 'Public Order Public Safety (POPS) Validation · County Down',
    summary:
      'Complete eight progressive live-actor serials inside the Ballykinler training village under Directing Staff (Gold Control). Master single-section cordons, 360° defence, crowd separation, Snatch extractions, Gunner support, Water Cannon fire suppression, and combined-arms final validation.',
    deployments: [
      {
        id: 'bv_01',
        operationId: 'ballykinler_validation',
        serialNumber: 1,
        code: 'BV-01',
        title: 'Junction Diversion',
        subtitle: 'Echelon Right & Closed Cordon',
        storyLead: 'Day 1 Morning · Ballykinler Training Village',
        description:
          'Ten peaceful marchers advance towards the Restricted Compound. Form Echelon Right (R) at the T-junction and engage Closed Cordon (F) to funnel them cleanly down the East diversion.',
        intelLevel: 96,
        tags: ['Day Ops', 'T-Junction'],
        mapId: 'bk_tjunction',
        timeOfDay: 'day',
        targetDispersedPct: 80,
        minPublicOpinion: 65,
        wind: { x: 6, y: 0 },
        briefingTip:
          'DIRECTING STAFF: Move Shield 1 into the T-junction facing North, form Echelon Right (R), and activate Closed Cordon (F) to redirect the marchers eastwards.',
        trainingObjectives: [
          { id: 'form_ech_r', type: 'formation', formation: 'echelon_right', label: 'Form Echelon Right (R) with Shield 1' },
          { id: 'tool_cordon', type: 'ability', abilityId: 'brace', label: 'Engage Closed Cordon (F) to hold & redirect' },
        ],
        crowdConfig: {
          total: 10,
          rioterRatio: 0,
          instigators: 0,
          exactCounts: true,
          peacefulMarch: true,
          molotovChance: 0,
          spawnZones: [
            { x: 568, y: 72, w: 104, h: 120 },
          ],
        },
        squads: [
          { type: 'shield', callsign: 'SHIELD 1', x: 620, y: 452, angle: -Math.PI * 0.5, formation: 'line' },
        ],
      },
      {
        id: 'bv_02',
        operationId: 'ballykinler_validation',
        serialNumber: 2,
        code: 'BV-02',
        title: 'Square Perimeter',
        subtitle: 'Box Formation & Baton Charge',
        storyLead: 'Day 1 Afternoon · Ballykinler Parade Square',
        description:
          'Directing Staff have encircled Shield 1 in the parade square with ten radicalised rioters closing from every side. Reform into Box / Square (T) and trigger Baton Charge (G) to pacify them.',
        intelLevel: 95,
        tags: ['Day Ops', '360° Defence'],
        mapId: 'bk_square',
        timeOfDay: 'day',
        targetDispersedPct: 80,
        minPublicOpinion: 60,
        wind: { x: 8, y: -3 },
        briefingTip:
          'DIRECTING STAFF: Rioters are closing from all flanks! Press T for Box (Square) perimeter, then engage Baton Charge (G) to break and pacify them.',
        trainingObjectives: [
          { id: 'form_box', type: 'formation', formation: 'box', label: 'Form Box / Square (T) for 360° defence' },
          { id: 'tool_baton', type: 'ability', abilityId: 'baton_charge', label: 'Use Baton Charge (G) to pacify rioters' },
        ],
        crowdConfig: {
          total: 10,
          rioterRatio: 1.0,
          instigators: 0,
          exactCounts: true,
          molotovChance: 0,
          spawnZones: [
            { x: 510, y: 125, w: 160, h: 70 },
            { x: 510, y: 530, w: 160, h: 70 },
            { x: 315, y: 295, w: 75, h: 130 },
            { x: 790, y: 295, w: 75, h: 130 },
          ],
        },
        squads: [
          { type: 'shield', callsign: 'SHIELD 1', x: 590, y: 360, angle: 0, formation: 'line' },
        ],
      },
      {
        id: 'bv_03',
        operationId: 'ballykinler_validation',
        serialNumber: 3,
        code: 'BV-03',
        title: 'Divide & Pacify',
        subtitle: 'Demonstrate Force & Selective Baton Charge',
        storyLead: 'Day 2 Morning · Ballykinler High Street',
        description:
          'Ten peaceful protesters and ten rioters are intermingled on High Street. Use Demonstrate Force (H) on one Shield section to divide them, then Baton Charge (G) with the other to pacify the rioters.',
        intelLevel: 92,
        tags: ['Day Ops', 'Crowd Separation'],
        mapId: 'bk_highstreet',
        timeOfDay: 'day',
        targetDispersedPct: 80,
        minPublicOpinion: 65,
        wind: { x: 8, y: 4 },
        briefingTip:
          'DIRECTING STAFF: Advance one Shield section and press H (Demonstrate Force) to peel away peaceful blue protesters, then send your other Shield section with G (Baton Charge) against the orange rioters.',
        trainingObjectives: [
          { id: 'tool_demo', type: 'ability', abilityId: 'demonstrate_force', label: 'Use Demonstrate Force (H) to divide the crowd' },
          { id: 'tool_baton_other', type: 'ability_other_squad', abilityId: 'baton_charge', otherFrom: 'demonstrate_force', label: 'Use the other Shield unit\'s Baton Charge (G)' },
        ],
        crowdConfig: {
          total: 20,
          rioterRatio: 0.5,
          instigators: 0,
          exactCounts: true,
          molotovChance: 0,
          spawnZones: [
            { x: 640, y: 265, w: 220, h: 250 },
          ],
        },
        squads: [
          { type: 'shield', callsign: 'SHIELD 1', x: 400, y: 325, angle: 0, formation: 'line' },
          { type: 'shield', callsign: 'SHIELD 2', x: 400, y: 455, angle: 0, formation: 'line' },
        ],
      },
      {
        id: 'bv_04',
        operationId: 'ballykinler_validation',
        serialNumber: 4,
        code: 'BV-04',
        title: 'Targeted Extraction',
        subtitle: 'Instigators & Snatch Squad Tactics',
        storyLead: 'Day 2 Afternoon · Ballykinler High Street',
        description:
          'Two megaphone Instigators are inflaming a mixed crowd on High Street. Hold the front with Shield 1 and deploy Snatch 1 (F) to dart in, detain both Instigators, and break the agitation.',
        intelLevel: 88,
        tags: ['Day Ops', 'Snatch Extraction'],
        mapId: 'bk_highstreet',
        timeOfDay: 'day',
        targetDispersedPct: 80,
        minPublicOpinion: 55,
        wind: { x: 10, y: -4 },
        briefingTip:
          'DIRECTING STAFF: Red-ringed Instigators radicalise nearby protesters. Hold the street with Shield 1, then select Snatch 1 (2) and press F + Left-Click an Instigator to extract them.',
        crowdConfig: {
          total: 26,
          rioterRatio: 0.24,
          instigators: 2,
          exactCounts: true,
          molotovChance: 0,
          spawnZones: [
            { x: 620, y: 245, w: 300, h: 290 },
          ],
        },
        squads: [
          { type: 'shield', callsign: 'SHIELD 1', x: 390, y: 390, angle: 0, formation: 'line' },
          { type: 'snatch', callsign: 'SNATCH 1', x: 270, y: 390, angle: 0, formation: 'wedge' },
        ],
      },
      {
        id: 'bv_05',
        operationId: 'ballykinler_validation',
        serialNumber: 5,
        code: 'BV-05',
        title: 'Less-Lethal Support',
        subtitle: 'Introducing the Gunner Team',
        storyLead: 'Day 3 Dusk · Ballykinler Exercise Village',
        description:
          'As light fades, hostile actors hurl missiles from behind the crowd. Gold has attached Gunner 1 alongside Shield 1 and Snatch 1 — deploy Baton Rounds (F), CS Tear Gas (G), and Flashbangs (H) with restraint.',
        intelLevel: 80,
        tags: ['Dusk Ops', 'Gunner Intro'],
        mapId: 'bk_village',
        timeOfDay: 'dusk',
        targetDispersedPct: 80,
        minPublicOpinion: 50,
        wind: { x: 12, y: 5 },
        briefingTip:
          'DIRECTING STAFF: Select Gunner 1 (3) — F fires Baton Rounds along an arc (routs rioters, stuns instigators), G launches drifting CS Tear Gas, and H throws a Flashbang to set up Snatch 1.',
        trainingObjectives: [
          { id: 'tool_gunner', type: 'any_ability', abilityIds: ['baton_rounds', 'tear_gas', 'flashbang'], label: 'Deploy Gunner 1 tactical tool (F / G / H)' },
        ],
        crowdConfig: {
          total: 36,
          rioterRatio: 0.36,
          instigators: 2,
          exactCounts: true,
          molotovChance: 0.03,
          spawnZones: [
            { x: 640, y: 250, w: 380, h: 350 },
          ],
        },
        squads: [
          { type: 'shield', callsign: 'SHIELD 1', x: 400, y: 430, angle: 0, formation: 'line' },
          { type: 'snatch', callsign: 'SNATCH 1', x: 280, y: 490, angle: 0, formation: 'wedge' },
          { type: 'grenadier', callsign: 'GUNNER 1', x: 280, y: 360, angle: 0, formation: 'line' },
        ],
      },
      {
        id: 'bv_06',
        operationId: 'ballykinler_validation',
        serialNumber: 6,
        code: 'BV-06',
        title: 'Escalating Disorder',
        subtitle: 'High-Intensity Rioting & Twin Gunners',
        storyLead: 'Day 3 Night · Ballykinler Exercise Village',
        description:
          'Directing Staff raise the rioting ratio to 65% under night conditions with four Instigators and petrol bombs authorised. Coordinate two Shield sections, Snatch 1, and twin Gunner teams across overlapping arcs.',
        intelLevel: 76,
        tags: ['Night Ops', 'High Rioting'],
        mapId: 'bk_village',
        timeOfDay: 'night',
        targetDispersedPct: 80,
        minPublicOpinion: 45,
        wind: { x: -10, y: 7 },
        briefingTip:
          'DIRECTING STAFF: Majority of the crowd is radicalised (65%)! Coordinate both Gunner teams (F/G/H) with overlapping arcs, protect the flanks with Shield 1 & 2, and extract all four Instigators.',
        crowdConfig: {
          total: 56,
          rioterRatio: 0.65,
          instigators: 4,
          exactCounts: true,
          molotovChance: 0.08,
          spawnZones: [
            { x: 630, y: 240, w: 430, h: 370 },
          ],
        },
        squads: [
          { type: 'shield', callsign: 'SHIELD 1', x: 410, y: 355, angle: 0, formation: 'line' },
          { type: 'shield', callsign: 'SHIELD 2', x: 410, y: 505, angle: 0, formation: 'line' },
          { type: 'snatch', callsign: 'SNATCH 1', x: 285, y: 430, angle: 0, formation: 'wedge' },
          { type: 'grenadier', callsign: 'GUNNER 1', x: 270, y: 325, angle: 0, formation: 'line' },
          { type: 'grenadier', callsign: 'GUNNER 2', x: 270, y: 535, angle: 0, formation: 'line' },
        ],
      },
      {
        id: 'bv_07',
        operationId: 'ballykinler_validation',
        serialNumber: 7,
        code: 'BV-07',
        title: 'Flashpoint Suppression',
        subtitle: 'Introducing the Water Cannon',
        storyLead: 'Day 4 Dusk · Ballykinler Exercise Village',
        description:
          'Five petrol-bomb fires are burning across the village street ahead of a hostile crowd. Deploy Water Cannon 1 using Pulse (F) and Sweep (G) to douse every blaze and deter surges while Shields and Snatch 1 clear the road.',
        intelLevel: 82,
        tags: ['Dusk Ops', 'Water Cannon'],
        mapId: 'bk_village',
        timeOfDay: 'dusk',
        targetDispersedPct: 80,
        minPublicOpinion: 48,
        wind: { x: 10, y: -4 },
        briefingTip:
          'DIRECTING STAFF: Select Water Cannon 1 (4) — use Pulse (F) to douse distant road fires and Sweep (G) to deter surges across the street, then H (Stop Spray) to avoid hitting peaceful protesters.',
        initialFires: [
          { x: 520, y: 295, radius: 34, persistent: true },
          { x: 520, y: 565, radius: 34, persistent: true },
          { x: 645, y: 360, radius: 36, persistent: true },
          { x: 645, y: 505, radius: 36, persistent: true },
          { x: 780, y: 430, radius: 36, persistent: true },
        ],
        trainingObjectives: [
          { id: 'tool_water', type: 'any_ability', abilityIds: ['water_pulse', 'water_sweep'], label: 'Deploy Water Cannon Pulse (F) or Sweep (G)' },
          { id: 'extinguish_fires', type: 'extinguish_fires', count: 5, label: 'Extinguish road fires with Water Cannon' },
        ],
        crowdConfig: {
          total: 44,
          rioterRatio: 0.45,
          instigators: 3,
          exactCounts: true,
          molotovChance: 0.11,
          spawnZones: [
            { x: 855, y: 255, w: 320, h: 350 },
          ],
        },
        squads: [
          { type: 'shield', callsign: 'SHIELD 1', x: 405, y: 340, angle: 0, formation: 'line' },
          { type: 'shield', callsign: 'SHIELD 2', x: 405, y: 520, angle: 0, formation: 'line' },
          { type: 'snatch', callsign: 'SNATCH 1', x: 290, y: 340, angle: 0, formation: 'wedge' },
          { type: 'water_cannon', callsign: 'WATER CANNON 1', x: 305, y: 435, angle: 0, formation: 'line' },
        ],
      },
      {
        id: 'bv_08',
        operationId: 'ballykinler_validation',
        serialNumber: 8,
        isFinalSerial: true,
        code: 'BV-08',
        title: 'Final Validation',
        subtitle: 'Combined-Arms POPS Assessment',
        storyLead: 'Day 4 Night · Ballykinler Exercise Village',
        description:
          'Final POPS Validation assessment. Bring every drill together — coordinate two Shield sections, Snatch 1, Gunner 1, and Water Cannon 1 to extinguish active fires, detain four Instigators, and disperse a volatile nocturnal crowd.',
        intelLevel: 76,
        tags: ['Night Ops', 'Combined Arms'],
        mapId: 'bk_village',
        timeOfDay: 'night',
        targetDispersedPct: 80,
        minPublicOpinion: 45,
        wind: { x: -11, y: 6 },
        briefingTip:
          'FINAL POPS ASSESSMENT: Put everything into practice — douse road fires with Water Cannon 1, hold and funnel with Shields, stun/rout pockets with Gunner 1, and extract all four Instigators with Snatch 1!',
        initialFires: [
          { x: 560, y: 295, radius: 35, persistent: true },
          { x: 560, y: 565, radius: 35, persistent: true },
          { x: 720, y: 430, radius: 36, persistent: true },
        ],
        trainingObjectives: [
          { id: 'final_fires', type: 'extinguish_fires', count: 3, label: 'Suppress road fires with Water Cannon' },
        ],
        crowdConfig: {
          total: 68,
          rioterRatio: 0.58,
          instigators: 4,
          exactCounts: true,
          molotovChance: 0.14,
          spawnZones: [
            { x: 795, y: 250, w: 350, h: 360 },
            { x: 1105, y: 95, w: 120, h: 120 },
            { x: 1105, y: 645, w: 120, h: 120 },
          ],
        },
        squads: [
          { type: 'shield', callsign: 'SHIELD 1', x: 420, y: 340, angle: 0, formation: 'line' },
          { type: 'shield', callsign: 'SHIELD 2', x: 420, y: 520, angle: 0, formation: 'line' },
          { type: 'snatch', callsign: 'SNATCH 1', x: 295, y: 340, angle: 0, formation: 'wedge' },
          { type: 'grenadier', callsign: 'GUNNER 1', x: 295, y: 520, angle: 0, formation: 'line' },
          { type: 'water_cannon', callsign: 'WATER CANNON 1', x: 300, y: 430, angle: 0, formation: 'line' },
        ],
      },
    ],
  },
];

export function buildSandboxMission(cfg) {
  const baseMap = getMapLayout(cfg.mapId);
  const squads = [];
  const typeCounts = {};
  let idx = 0;

  // Compute safe staging positions near protected zone or west/north side
  const anchors = baseMap.sandboxSpawns;
  const pushSquad = (type) => {
    const pt = anchors[idx % anchors.length];
    const row = Math.floor(idx / anchors.length);
    typeCounts[type] = (typeCounts[type] || 0) + 1;
    const baseLabel = SQUAD_TYPES[type]?.roleLabel || type.toUpperCase();
    squads.push({
      type,
      callsign: `${baseLabel} ${typeCounts[type]}`,
      x: pt.x + row * 48,
      y: pt.y + (row % 2 === 0 ? 0 : 28),
      angle: pt.angle,
      formation: type === 'snatch' ? 'wedge' : 'line',
    });
    idx++;
  };

  for (let i = 0; i < cfg.shieldCount; i++) pushSquad('shield');
  for (let i = 0; i < cfg.snatchCount; i++) pushSquad('snatch');
  for (let i = 0; i < cfg.grenadierCount; i++) pushSquad('grenadier');
  for (let i = 0; i < cfg.waterCount; i++) pushSquad('water_cannon');

  const refMission = MISSION_CATALOG.find((m) => m.mapId === cfg.mapId) || MISSION_CATALOG[0];

  return {
    id: 'sandbox',
    code: 'SANDBOX',
    title: `Sandbox // ${baseMap.name}`,
    subtitle: 'Custom Public Order Exercise',
    description: 'Custom scenario configured for public order training.',
    mapId: cfg.mapId,
    timeOfDay: cfg.timeOfDay || refMission.timeOfDay || 'day',
    targetDispersedPct: 80,
    minPublicOpinion: 35,
    wind: { x: 10, y: 4 },
    briefingTip: 'SANDBOX: Experiment freely with formations, CS gas drift, snatch extractions, and crowd psychology.',
    crowdConfig: {
      total: cfg.crowdTotal,
      rioterRatio: cfg.rioterRatio,
      instigators: cfg.instigators,
      molotovChance: cfg.rioterRatio >= 0.35 ? 0.12 : 0.04,
      spawnZones: refMission.crowdConfig.spawnZones,
    },
    squads: squads.slice(0, 6), // Max 6 squads for clean HUD hotkeys
  };
}

export function getMapLayout(mapId) {
  if (mapId === 'plaza') return createPlazaMap();
  if (mapId === 'embassy') return createEmbassyMap();
  if (mapId === 'bk_tjunction') return createBallykinlerTJunctionMap();
  if (mapId === 'bk_square') return createBallykinlerSquareMap();
  if (mapId === 'bk_highstreet') return createBallykinlerHighStreetMap();
  if (mapId === 'bk_village') return createBallykinlerVillageMap();
  return createBoulevardMap();
}

function createBoulevardMap() {
  const width = 1440;
  const height = 860;
  const buildings = [
    // North blocks with a wide side street exit at x: 640..810 and x: 1120..1270
    { x: 0, y: 0, w: 630, h: 190, label: 'COUNCIL ANNEXE', roofType: 'slate' },
    { x: 820, y: 0, w: 300, h: 190, label: 'COMMERCE HOUSE', roofType: 'concrete' },
    { x: 1270, y: 0, w: 170, h: 190, label: 'LINEN HALL', roofType: 'slate' },
    // South blocks with side street exits
    { x: 0, y: 670, w: 570, h: 190, label: 'CENTRAL LIBRARY', roofType: 'concrete' },
    { x: 760, y: 670, w: 380, h: 190, label: 'ULSTER HALL', roofType: 'slate' },
    { x: 1290, y: 670, w: 150, h: 190, label: 'VICTORIA CHAMBERS', roofType: 'concrete' },
    // City Hall facade on far West
    { x: 0, y: 190, w: 96, h: 480, label: 'CITY HALL', roofType: 'civic' },
  ];

  const props = [
    // Central reservation planters along the road
    { type: 'planter', x: 520, y: 416, w: 86, h: 28 },
    { type: 'planter', x: 930, y: 416, w: 96, h: 28 },
    // Parked PSNI patrol & civilian vehicles by the kerb
    { type: 'car', x: 250, y: 230, w: 54, h: 26, angle: 0, color: '#1e3a5f', police: true },
    { type: 'car', x: 250, y: 604, w: 54, h: 26, angle: 0, color: '#1e3a5f', police: true },
    { type: 'car', x: 1030, y: 235, w: 52, h: 25, angle: 0.08, color: '#475569' },
    { type: 'car', x: 960, y: 605, w: 52, h: 25, angle: -0.05, color: '#334155' },
  ];

  const sidewalks = [
    { x: 96, y: 190, w: 534, h: 36 },
    { x: 820, y: 190, w: 300, h: 36 },
    { x: 1270, y: 190, w: 170, h: 36 },
    { x: 96, y: 634, w: 474, h: 36 },
    { x: 760, y: 634, w: 380, h: 36 },
    { x: 1290, y: 634, w: 150, h: 36 },
    { x: 96, y: 226, w: 66, h: 408 },
  ];

  const crosswalks = [
    { x: 430, y: 226, w: 46, h: 408, vertical: true },
    { x: 1125, y: 226, w: 46, h: 408, vertical: true },
  ];

  const laneLines = [
    { x1: 162, y1: 430, x2: 1440, y2: 430 },
    { x1: 162, y1: 328, x2: 1440, y2: 328, dashed: true },
    { x1: 162, y1: 532, x2: 1440, y2: 532, dashed: true },
  ];

  const protectedZones = [
    { x: 98, y: 230, w: 112, h: 400, label: 'CITY HALL STEPS' },
  ];

  const exits = [
    { id: 'north_1', x: 635, y: 0, w: 180, h: 44, dirX: 0, dirY: -1, label: 'EXIT N-1' },
    { id: 'north_2', x: 1125, y: 0, w: 140, h: 44, dirX: 0, dirY: -1, label: 'EXIT N-2' },
    { id: 'south_1', x: 575, y: 816, w: 180, h: 44, dirX: 0, dirY: 1, label: 'EXIT S-1' },
    { id: 'south_2', x: 1145, y: 816, w: 140, h: 44, dirX: 0, dirY: 1, label: 'EXIT S-2' },
    { id: 'east', x: 1394, y: 226, w: 46, h: 408, dirX: 1, dirY: 0, label: 'EAST EXIT' },
  ];

  const sandboxSpawns = [
    { x: 340, y: 340, angle: 0 },
    { x: 340, y: 520, angle: 0 },
    { x: 250, y: 430, angle: 0 },
    { x: 250, y: 300, angle: 0 },
    { x: 250, y: 560, angle: 0 },
  ];

  const streetlamps = [
    { x: 290, y: 218 }, { x: 560, y: 218 }, { x: 890, y: 218 }, { x: 1090, y: 218 }, { x: 1320, y: 218 },
    { x: 290, y: 642 }, { x: 530, y: 642 }, { x: 840, y: 642 }, { x: 1090, y: 642 }, { x: 1320, y: 642 },
  ];

  const roadDetails = [
    { type: 'manhole', x: 495, y: 365 },
    { type: 'manhole', x: 865, y: 495 },
    { type: 'manhole', x: 1210, y: 365 },
    { type: 'arrow', x: 690, y: 328, angle: Math.PI },
    { type: 'arrow', x: 690, y: 532, angle: 0 },
    { type: 'arrow', x: 1050, y: 328, angle: Math.PI },
    { type: 'arrow', x: 1050, y: 532, angle: 0 },
  ];

  return finalizeMap({
    id: 'boulevard',
    name: 'Royal Avenue',
    width,
    height,
    buildings,
    props,
    sidewalks,
    crosswalks,
    laneLines,
    protectedZones,
    exits,
    sandboxSpawns,
    streetlamps,
    roadDetails,
  });
}

function createPlazaMap() {
  const width = 1440;
  const height = 860;
  const buildings = [
    // Four corner urban blocks framing an open central square
    { x: 0, y: 0, w: 440, h: 205, label: 'NORTH-WEST ARCADE', roofType: 'slate' },
    { x: 960, y: 0, w: 480, h: 205, label: 'CONCERT HALL', roofType: 'concrete' },
    { x: 0, y: 655, w: 440, h: 205, label: 'EXCHANGE HOUSE', roofType: 'concrete' },
    { x: 960, y: 655, w: 480, h: 205, label: 'RIVERSIDE HOUSE', roofType: 'slate' },
    // West Law Courts facade
    { x: 0, y: 205, w: 72, h: 450, label: 'LAW COURTS', roofType: 'civic' },
  ];

  const props = [
    // Central octagonal monument / fountain
    { type: 'fountain', x: 700, y: 430, r: 58 },
    // Corner square stone planters
    { type: 'planter', x: 470, y: 235, w: 76, h: 26 },
    { type: 'planter', x: 855, y: 235, w: 76, h: 26 },
    { type: 'planter', x: 470, y: 598, w: 76, h: 26 },
    { type: 'planter', x: 855, y: 598, w: 76, h: 26 },
    // PSNI vehicles staged West
    { type: 'car', x: 165, y: 255, w: 54, h: 26, angle: 0, color: '#1e3a5f', police: true },
    { type: 'car', x: 165, y: 585, w: 54, h: 26, angle: 0, color: '#1e3a5f', police: true },
  ];

  const sidewalks = [
    { x: 440, y: 205, w: 520, h: 450, isPlaza: true },
    { x: 72, y: 205, w: 368, h: 28 },
    { x: 72, y: 627, w: 368, h: 28 },
  ];

  const crosswalks = [
    { x: 372, y: 233, w: 46, h: 394, vertical: true },
    { x: 985, y: 233, w: 46, h: 394, vertical: true },
  ];

  const laneLines = [
    { x1: 72, y1: 430, x2: 435, y2: 430 },
    { x1: 965, y1: 430, x2: 1440, y2: 430 },
    { x1: 700, y1: 0, x2: 700, y2: 205 },
    { x1: 700, y1: 655, x2: 700, y2: 860 },
  ];

  const protectedZones = [
    { x: 74, y: 245, w: 80, h: 370, label: 'LAW COURTS FRONT' },
  ];

  const exits = [
    { id: 'north', x: 450, y: 0, w: 500, h: 44, dirX: 0, dirY: -1, label: 'NORTH ST EXIT' },
    { id: 'south', x: 450, y: 816, w: 500, h: 44, dirX: 0, dirY: 1, label: 'SOUTH ST EXIT' },
    { id: 'east', x: 1394, y: 215, w: 46, h: 430, dirX: 1, dirY: 0, label: 'EAST RD EXIT' },
  ];

  const sandboxSpawns = [
    { x: 250, y: 350, angle: 0 },
    { x: 250, y: 510, angle: 0 },
    { x: 170, y: 430, angle: 0 },
    { x: 170, y: 330, angle: 0 },
    { x: 170, y: 530, angle: 0 },
  ];

  const streetlamps = [
    { x: 458, y: 222 }, { x: 942, y: 222 }, { x: 458, y: 638 }, { x: 942, y: 638 },
    { x: 280, y: 222 }, { x: 280, y: 638 }, { x: 1180, y: 222 }, { x: 1180, y: 638 },
    { x: 700, y: 325 }, { x: 700, y: 535 },
  ];

  const roadDetails = [
    { type: 'manhole', x: 315, y: 380 },
    { type: 'manhole', x: 1095, y: 485 },
    { type: 'arrow', x: 1180, y: 345, angle: Math.PI },
    { type: 'arrow', x: 1180, y: 515, angle: 0 },
  ];

  return finalizeMap({
    id: 'plaza',
    name: 'Monument Square',
    width,
    height,
    buildings,
    props,
    sidewalks,
    crosswalks,
    laneLines,
    protectedZones,
    exits,
    sandboxSpawns,
    streetlamps,
    roadDetails,
  });
}

function createEmbassyMap() {
  const width = 1440;
  const height = 860;
  const buildings = [
    // District Station Compound on North-East / North-Centre
    { x: 540, y: 0, w: 640, h: 120, label: 'DISTRICT HQ', roofType: 'civic' },
    // Compound perimeter walls with main gate & east entry gap
    { x: 495, y: 0, w: 45, h: 300, label: 'WEST WALL', roofType: 'wall' },
    { x: 1180, y: 0, w: 260, h: 300, label: 'STATION ANNEXE', roofType: 'slate' },
    // West building creating a narrow flank entry
    { x: 0, y: 0, w: 365, h: 330, label: 'VICTORIA HOTEL', roofType: 'concrete' },
    // Centre island building splitting the southern road into main approach + east entry
    { x: 840, y: 340, w: 145, h: 130, label: 'CORNER SHOP', roofType: 'slate' },
    // South-West & South-East buildings framing escape roads
    { x: 0, y: 745, w: 350, h: 115, label: 'BUS STATION', roofType: 'concrete' },
    { x: 1170, y: 745, w: 270, h: 115, label: 'TERRACE ROW', roofType: 'slate' },
  ];

  const props = [
    // Street barriers & planters
    { type: 'planter', x: 580, y: 365, w: 68, h: 22 },
    { type: 'car', x: 560, y: 185, w: 54, h: 26, angle: Math.PI * 0.5, color: '#1e3a5f', police: true },
    { type: 'car', x: 1110, y: 185, w: 54, h: 26, angle: Math.PI * 0.5, color: '#1e3a5f', police: true },
    { type: 'car', x: 250, y: 520, w: 52, h: 25, angle: 0.25, color: '#475569' },
    { type: 'car', x: 1090, y: 560, w: 52, h: 25, angle: -0.15, color: '#334155' },
  ];

  const sidewalks = [
    { x: 540, y: 120, w: 640, h: 180, isPlaza: true },
    { x: 0, y: 330, w: 365, h: 26 },
  ];

  const crosswalks = [
    { x: 540, y: 400, w: 290, h: 42, vertical: false },
    { x: 990, y: 400, w: 185, h: 42, vertical: false },
  ];

  const laneLines = [
    { x1: 0, y1: 585, x2: 1440, y2: 585 },
    { x1: 0, y1: 495, x2: 1440, y2: 495, dashed: true },
    { x1: 690, y1: 300, x2: 690, y2: 860, dashed: true },
  ];

  const protectedZones = [
    { x: 545, y: 124, w: 630, h: 148, label: 'STATION COURTYARD' },
  ];

  const exits = [
    { id: 'west_main', x: 0, y: 360, w: 46, h: 380, dirX: -1, dirY: 0, label: 'WEST EXIT' },
    { id: 'south_main', x: 360, y: 816, w: 800, h: 44, dirX: 0, dirY: 1, label: 'SOUTH RD EXIT' },
    { id: 'east_main', x: 1394, y: 310, w: 46, h: 430, dirX: 1, dirY: 0, label: 'EAST EXIT' },
    { id: 'nw_alley', x: 370, y: 0, w: 120, h: 40, dirX: 0, dirY: -1, label: 'NORTH ENTRY' },
  ];

  const sandboxSpawns = [
    { x: 700, y: 305, angle: Math.PI * 0.5 },
    { x: 1060, y: 320, angle: Math.PI * 0.5 },
    { x: 855, y: 230, angle: Math.PI * 0.5 },
    { x: 585, y: 230, angle: Math.PI * 0.5 },
    { x: 705, y: 215, angle: Math.PI * 0.5 },
  ];

  const streetlamps = [
    { x: 140, y: 348 }, { x: 345, y: 348 }, { x: 550, y: 295 }, { x: 830, y: 295 },
    { x: 1165, y: 295 }, { x: 1320, y: 315 }, { x: 240, y: 730 }, { x: 690, y: 730 },
    { x: 1185, y: 730 }, { x: 430, y: 155 },
  ];

  const roadDetails = [
    { type: 'manhole', x: 455, y: 540 },
    { type: 'manhole', x: 965, y: 635 },
    { type: 'arrow', x: 440, y: 650, angle: 0 },
    { type: 'arrow', x: 1020, y: 535, angle: Math.PI },
  ];

  return finalizeMap({
    id: 'embassy',
    name: 'Station Quarter',
    width,
    height,
    buildings,
    props,
    sidewalks,
    crosswalks,
    laneLines,
    protectedZones,
    exits,
    sandboxSpawns,
    streetlamps,
    roadDetails,
  });
}

function createBallykinlerTJunctionMap() {
  const width = 1180;
  const height = 720;
  const buildings = [
    // Solid west wall forming the back of the T-junction (vertical street spans x=555..685, width 130px = 1 Shield section wall-to-wall)
    { x: 0, y: 0, w: 555, h: 360, label: 'TERRACE BLOCK A', roofType: 'slate' },
    { x: 0, y: 360, w: 555, h: 360, label: 'TRAINING VILLAGE WEST', roofType: 'concrete' },
    // North-East and South-East blocks framing the East diversion arm (y=300..490)
    { x: 685, y: 0, w: 495, h: 300, label: 'RANGE CONTROL', roofType: 'civic' },
    { x: 685, y: 490, w: 495, h: 230, label: 'MOCK SHOPS', roofType: 'slate' },
  ];

  const props = [
    { type: 'car', x: 562, y: 536, w: 22, h: 46, angle: 0, color: '#1e3a5f', police: true },
  ];

  const sidewalks = [
    { x: 555, y: 0, w: 14, h: 720 },
    { x: 671, y: 0, w: 14, h: 300 },
    { x: 671, y: 490, w: 14, h: 230 },
    { x: 685, y: 300, w: 495, h: 18 },
    { x: 685, y: 472, w: 495, h: 18 },
  ];

  const crosswalks = [
    { x: 569, y: 248, w: 102, h: 30, vertical: false },
    { x: 705, y: 318, w: 34, h: 154, vertical: true },
  ];

  const laneLines = [
    { x1: 620, y1: 0, x2: 620, y2: 720, dashed: true },
    { x1: 685, y1: 395, x2: 1180, y2: 395, dashed: true },
  ];

  const protectedZones = [
    { x: 569, y: 604, w: 102, h: 94, label: 'RESTRICTED COMPOUND' },
  ];

  const exits = [
    { id: 'east_diversion', x: 1134, y: 318, w: 46, h: 154, dirX: 1, dirY: 0, label: 'DIVERSION EXIT' },
  ];

  const sandboxSpawns = [
    { x: 620, y: 452, angle: -Math.PI * 0.5 },
  ];

  const streetlamps = [
    { x: 562, y: 170 }, { x: 562, y: 520 },
    { x: 678, y: 170 }, { x: 678, y: 520 },
    { x: 940, y: 310 }, { x: 940, y: 480 },
  ];

  const roadDetails = [
    { type: 'arrow', x: 620, y: 185, angle: Math.PI * 0.5 },
    { type: 'arrow', x: 930, y: 395, angle: 0 },
    { type: 'manhole', x: 600, y: 395 },
  ];

  return finalizeMap({
    id: 'bk_tjunction',
    name: 'Ballykinler T-Junction',
    width,
    height,
    buildings,
    props,
    sidewalks,
    crosswalks,
    laneLines,
    protectedZones,
    exits,
    sandboxSpawns,
    streetlamps,
    roadDetails,
  });
}

function createBallykinlerSquareMap() {
  const width = 1180;
  const height = 720;
  const buildings = [
    { x: 0, y: 0, w: 430, h: 145, label: 'DRILL HALL', roofType: 'concrete' },
    { x: 750, y: 0, w: 430, h: 145, label: 'BARRACK BLOCK', roofType: 'slate' },
    { x: 0, y: 575, w: 430, h: 145, label: 'BRIEFING BLOCK', roofType: 'slate' },
    { x: 750, y: 575, w: 430, h: 145, label: 'TRAINING ANNEXE', roofType: 'concrete' },
    { x: 0, y: 145, w: 68, h: 430, label: 'COMMAND POST', roofType: 'civic' },
  ];

  const props = [
    { type: 'planter', x: 410, y: 175, w: 58, h: 20 },
    { type: 'planter', x: 712, y: 175, w: 58, h: 20 },
    { type: 'planter', x: 410, y: 525, w: 58, h: 20 },
    { type: 'planter', x: 712, y: 525, w: 58, h: 20 },
    { type: 'car', x: 185, y: 185, w: 52, h: 25, angle: 0, color: '#1e3a5f', police: true },
    { type: 'car', x: 185, y: 510, w: 52, h: 25, angle: 0, color: '#1e3a5f', police: true },
  ];

  const sidewalks = [
    { x: 350, y: 145, w: 480, h: 430, isPlaza: true },
    { x: 68, y: 145, w: 282, h: 24 },
    { x: 68, y: 551, w: 282, h: 24 },
  ];

  const crosswalks = [
    { x: 295, y: 169, w: 40, h: 382, vertical: true },
    { x: 845, y: 169, w: 40, h: 382, vertical: true },
  ];

  const laneLines = [
    { x1: 68, y1: 360, x2: 345, y2: 360 },
    { x1: 835, y1: 360, x2: 1180, y2: 360 },
    { x1: 590, y1: 0, x2: 590, y2: 145 },
    { x1: 590, y1: 575, x2: 590, y2: 720 },
  ];

  const protectedZones = [
    { x: 72, y: 245, w: 84, h: 230, label: 'COMMAND GATE' },
  ];

  const exits = [
    { id: 'north', x: 438, y: 0, w: 304, h: 42, dirX: 0, dirY: -1, label: 'NORTH EXIT' },
    { id: 'south', x: 438, y: 678, w: 304, h: 42, dirX: 0, dirY: 1, label: 'SOUTH EXIT' },
    { id: 'east', x: 1134, y: 155, w: 46, h: 410, dirX: 1, dirY: 0, label: 'EAST EXIT' },
  ];

  const sandboxSpawns = [
    { x: 590, y: 360, angle: 0 },
  ];

  const streetlamps = [
    { x: 365, y: 162 }, { x: 815, y: 162 }, { x: 365, y: 558 }, { x: 815, y: 558 },
  ];

  const roadDetails = [
    { type: 'manhole', x: 950, y: 360 },
    { type: 'arrow', x: 990, y: 295, angle: Math.PI },
    { type: 'arrow', x: 990, y: 425, angle: 0 },
  ];

  return finalizeMap({
    id: 'bk_square',
    name: 'Ballykinler Parade Square',
    width,
    height,
    buildings,
    props,
    sidewalks,
    crosswalks,
    laneLines,
    protectedZones,
    exits,
    sandboxSpawns,
    streetlamps,
    roadDetails,
  });
}

function createBallykinlerHighStreetMap() {
  const width = 1320;
  const height = 780;
  const buildings = [
    { x: 0, y: 0, w: 560, h: 175, label: 'MOCK SHOPS NORTH', roofType: 'slate' },
    { x: 740, y: 0, w: 270, h: 175, label: 'POST OFFICE', roofType: 'concrete' },
    { x: 1150, y: 0, w: 170, h: 175, label: 'CORNER PUB', roofType: 'slate' },
    { x: 0, y: 605, w: 560, h: 175, label: 'MOCK TERRACES', roofType: 'concrete' },
    { x: 740, y: 605, w: 270, h: 175, label: 'COMMUNITY HALL', roofType: 'slate' },
    { x: 1150, y: 605, w: 170, h: 175, label: 'MARKET ROW', roofType: 'concrete' },
    { x: 0, y: 175, w: 86, h: 430, label: 'MOCK STATION', roofType: 'civic' },
  ];

  const props = [
    { type: 'planter', x: 960, y: 378, w: 68, h: 24 },
    { type: 'car', x: 220, y: 210, w: 54, h: 25, angle: 0, color: '#1e3a5f', police: true },
    { type: 'car', x: 220, y: 545, w: 54, h: 25, angle: 0, color: '#1e3a5f', police: true },
  ];

  const sidewalks = [
    { x: 86, y: 175, w: 474, h: 30 },
    { x: 740, y: 175, w: 270, h: 30 },
    { x: 1150, y: 175, w: 170, h: 30 },
    { x: 86, y: 575, w: 474, h: 30 },
    { x: 740, y: 575, w: 270, h: 30 },
    { x: 1150, y: 575, w: 170, h: 30 },
    { x: 86, y: 205, w: 58, h: 370 },
  ];

  const crosswalks = [
    { x: 470, y: 205, w: 42, h: 370, vertical: true },
    { x: 1055, y: 205, w: 42, h: 370, vertical: true },
  ];

  const laneLines = [
    { x1: 144, y1: 390, x2: 1320, y2: 390 },
    { x1: 144, y1: 298, x2: 1320, y2: 298, dashed: true },
    { x1: 144, y1: 482, x2: 1320, y2: 482, dashed: true },
  ];

  const protectedZones = [
    { x: 88, y: 215, w: 96, h: 350, label: 'MOCK STATION FRONT' },
  ];

  const exits = [
    { id: 'north_1', x: 565, y: 0, w: 170, h: 42, dirX: 0, dirY: -1, label: 'NORTH EXIT 1' },
    { id: 'north_2', x: 1015, y: 0, w: 130, h: 42, dirX: 0, dirY: -1, label: 'NORTH EXIT 2' },
    { id: 'south_1', x: 565, y: 738, w: 170, h: 42, dirX: 0, dirY: 1, label: 'SOUTH EXIT 1' },
    { id: 'south_2', x: 1015, y: 738, w: 130, h: 42, dirX: 0, dirY: 1, label: 'SOUTH EXIT 2' },
    { id: 'east', x: 1274, y: 210, w: 46, h: 360, dirX: 1, dirY: 0, label: 'EAST EXIT' },
  ];

  const sandboxSpawns = [
    { x: 400, y: 325, angle: 0 },
    { x: 400, y: 455, angle: 0 },
    { x: 270, y: 390, angle: 0 },
  ];

  const streetlamps = [
    { x: 310, y: 198 }, { x: 530, y: 198 }, { x: 845, y: 198 }, { x: 1175, y: 198 },
    { x: 310, y: 582 }, { x: 530, y: 582 }, { x: 845, y: 582 }, { x: 1175, y: 582 },
  ];

  const roadDetails = [
    { type: 'manhole', x: 645, y: 345 },
    { type: 'arrow', x: 850, y: 298, angle: Math.PI },
    { type: 'arrow', x: 850, y: 482, angle: 0 },
  ];

  return finalizeMap({
    id: 'bk_highstreet',
    name: 'Ballykinler High Street',
    width,
    height,
    buildings,
    props,
    sidewalks,
    crosswalks,
    laneLines,
    protectedZones,
    exits,
    sandboxSpawns,
    streetlamps,
    roadDetails,
  });
}

function createBallykinlerVillageMap() {
  const width = 1440;
  const height = 860;
  const buildings = [
    { x: 0, y: 0, w: 540, h: 185, label: 'VILLAGE HALL', roofType: 'slate' },
    { x: 730, y: 0, w: 350, h: 185, label: 'BANK TERRACE', roofType: 'concrete' },
    { x: 1245, y: 0, w: 195, h: 185, label: 'NORTH GATEHOUSE', roofType: 'slate' },
    { x: 0, y: 675, w: 540, h: 185, label: 'PETROL RANGE ROW', roofType: 'concrete' },
    { x: 730, y: 675, w: 350, h: 185, label: 'DEPOT BLOCK', roofType: 'slate' },
    { x: 1245, y: 675, w: 195, h: 185, label: 'SOUTH GATEHOUSE', roofType: 'concrete' },
    { x: 0, y: 185, w: 92, h: 490, label: 'SILVER CONTROL HQ', roofType: 'civic' },
  ];

  const props = [
    { type: 'planter', x: 525, y: 416, w: 72, h: 26 },
    { type: 'car', x: 200, y: 230, w: 54, h: 26, angle: 0, color: '#1e3a5f', police: true },
    { type: 'car', x: 200, y: 604, w: 54, h: 26, angle: 0, color: '#1e3a5f', police: true },
    { type: 'car', x: 1110, y: 235, w: 52, h: 25, angle: 0.08, color: '#475569' },
    { type: 'car', x: 1110, y: 600, w: 52, h: 25, angle: -0.06, color: '#334155' },
  ];

  const sidewalks = [
    { x: 92, y: 185, w: 448, h: 34 },
    { x: 730, y: 185, w: 350, h: 34 },
    { x: 1245, y: 185, w: 195, h: 34 },
    { x: 92, y: 641, w: 448, h: 34 },
    { x: 730, y: 641, w: 350, h: 34 },
    { x: 1245, y: 641, w: 195, h: 34 },
    { x: 92, y: 219, w: 62, h: 422 },
  ];

  const crosswalks = [
    { x: 455, y: 219, w: 44, h: 422, vertical: true },
    { x: 1095, y: 219, w: 44, h: 422, vertical: true },
  ];

  const laneLines = [
    { x1: 154, y1: 430, x2: 1440, y2: 430 },
    { x1: 154, y1: 326, x2: 1440, y2: 326, dashed: true },
    { x1: 154, y1: 534, x2: 1440, y2: 534, dashed: true },
  ];

  const protectedZones = [
    { x: 96, y: 225, w: 108, h: 410, label: 'HQ COMPOUND GATE' },
  ];

  const exits = [
    { id: 'north_1', x: 545, y: 0, w: 180, h: 44, dirX: 0, dirY: -1, label: 'EXIT N-1' },
    { id: 'north_2', x: 1085, y: 0, w: 155, h: 44, dirX: 0, dirY: -1, label: 'EXIT N-2' },
    { id: 'south_1', x: 545, y: 816, w: 180, h: 44, dirX: 0, dirY: 1, label: 'EXIT S-1' },
    { id: 'south_2', x: 1085, y: 816, w: 155, h: 44, dirX: 0, dirY: 1, label: 'EXIT S-2' },
    { id: 'east', x: 1394, y: 220, w: 46, h: 420, dirX: 1, dirY: 0, label: 'EAST EXIT' },
  ];

  const sandboxSpawns = [
    { x: 410, y: 355, angle: 0 },
    { x: 410, y: 505, angle: 0 },
    { x: 285, y: 430, angle: 0 },
    { x: 270, y: 325, angle: 0 },
    { x: 270, y: 535, angle: 0 },
  ];

  const streetlamps = [
    { x: 285, y: 212 }, { x: 515, y: 212 }, { x: 775, y: 212 }, { x: 1030, y: 212 }, { x: 1295, y: 212 },
    { x: 285, y: 648 }, { x: 515, y: 648 }, { x: 775, y: 648 }, { x: 1030, y: 648 }, { x: 1295, y: 648 },
  ];

  const roadDetails = [
    { type: 'manhole', x: 645, y: 365 },
    { type: 'manhole', x: 960, y: 495 },
    { type: 'arrow', x: 700, y: 326, angle: Math.PI },
    { type: 'arrow', x: 700, y: 534, angle: 0 },
    { type: 'arrow', x: 1015, y: 326, angle: Math.PI },
    { type: 'arrow', x: 1015, y: 534, angle: 0 },
  ];

  return finalizeMap({
    id: 'bk_village',
    name: 'Ballykinler Exercise Village',
    width,
    height,
    buildings,
    props,
    sidewalks,
    crosswalks,
    laneLines,
    protectedZones,
    exits,
    sandboxSpawns,
    streetlamps,
    roadDetails,
  });
}

function finalizeMap(map) {
  map.streetlamps = map.streetlamps || [];
  map.roadDetails = map.roadDetails || [];
  // Build unified solid colliders list
  map.rectObstacles = [
    ...map.buildings.map((b) => ({ x: b.x, y: b.y, w: b.w, h: b.h, kind: 'building' })),
    ...map.props
      .filter((p) => p.type !== 'fountain')
      .map((p) => ({ x: p.x, y: p.y, w: p.w, h: p.h, kind: p.type })),
  ];
  map.circleObstacles = map.props
    .filter((p) => p.type === 'fountain')
    .map((p) => ({ x: p.x, y: p.y, r: p.r, kind: 'fountain' }));

  // Precompute BFS exit flow field for dispersing crowds
  map.flowField = computeExitFlowField(map);
  return map;
}

/**
 * Checks whether a point (with margin) is inside any solid map obstacle.
 */
export function isBlocked(map, x, y, radius = 6) {
  if (x < radius || y < radius || x > map.width - radius || y > map.height - radius) {
    return true;
  }
  for (let i = 0; i < map.rectObstacles.length; i++) {
    const r = map.rectObstacles[i];
    if (
      x + radius > r.x &&
      x - radius < r.x + r.w &&
      y + radius > r.y &&
      y - radius < r.y + r.h
    ) {
      return true;
    }
  }
  for (let i = 0; i < map.circleObstacles.length; i++) {
    const c = map.circleObstacles[i];
    const dx = x - c.x;
    const dy = y - c.y;
    const minD = c.r + radius;
    if (dx * dx + dy * dy < minD * minD) return true;
  }
  return false;
}

/**
 * Pushes a circular entity cleanly out of any rect/circle obstacle and map bounds.
 */
export function resolveMapCollision(map, entity, radius) {
  let hitWall = false;
  const minX = radius;
  const minY = radius;
  const maxX = map.width - radius;
  const maxY = map.height - radius;

  if (entity.x < minX) { entity.x = minX; hitWall = true; }
  if (entity.y < minY) { entity.y = minY; hitWall = true; }
  if (entity.x > maxX) { entity.x = maxX; hitWall = true; }
  if (entity.y > maxY) { entity.y = maxY; hitWall = true; }

  for (let pass = 0; pass < 2; pass++) {
    let anyPassHit = false;
    for (let i = 0; i < map.rectObstacles.length; i++) {
      const r = map.rectObstacles[i];
      const cx = Math.max(r.x, Math.min(entity.x, r.x + r.w));
      const cy = Math.max(r.y, Math.min(entity.y, r.y + r.h));
      const dx = entity.x - cx;
      const dy = entity.y - cy;
      const distSq = dx * dx + dy * dy;
      if (distSq < radius * radius) {
        hitWall = true;
        anyPassHit = true;
        if (distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const overlap = radius - dist;
          entity.x += (dx / dist) * overlap;
          entity.y += (dy / dist) * overlap;
        } else {
          // Inside rectangle: push out toward nearest IN-BOUNDS edge (never behind edge-flush map buildings)
          const left = r.x - radius >= minX ? Math.abs(entity.x - r.x) : Infinity;
          const right = r.x + r.w + radius <= maxX ? Math.abs(r.x + r.w - entity.x) : Infinity;
          const top = r.y - radius >= minY ? Math.abs(entity.y - r.y) : Infinity;
          const bottom = r.y + r.h + radius <= maxY ? Math.abs(r.y + r.h - entity.y) : Infinity;
          const m = Math.min(left, right, top, bottom);
          if (m !== Infinity) {
            if (m === left) entity.x = r.x - radius;
            else if (m === right) entity.x = r.x + r.w + radius;
            else if (m === top) entity.y = r.y - radius;
            else entity.y = r.y + r.h + radius;
          }
        }
      }
    }

    for (let i = 0; i < map.circleObstacles.length; i++) {
      const c = map.circleObstacles[i];
      const dx = entity.x - c.x;
      const dy = entity.y - c.y;
      const distSq = dx * dx + dy * dy;
      const minD = c.r + radius;
      if (distSq < minD * minD) {
        hitWall = true;
        anyPassHit = true;
        const dist = Math.sqrt(distSq) || 0.01;
        const overlap = minD - dist;
        entity.x += (dx / dist) * overlap;
        entity.y += (dy / dist) * overlap;
      }
    }

    if (entity.x < minX) { entity.x = minX; hitWall = true; }
    if (entity.y < minY) { entity.y = minY; hitWall = true; }
    if (entity.x > maxX) { entity.x = maxX; hitWall = true; }
    if (entity.y > maxY) { entity.y = maxY; hitWall = true; }
    if (!anyPassHit) break;
  }
  return hitWall;
}

/**
 * Checks if a line segment intersects any solid building (used for projectiles & LOS).
 */
export function hasLineOfSight(map, x1, y1, x2, y2) {
  const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 22);
  if (steps <= 1) return true;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    for (let j = 0; j < map.buildings.length; j++) {
      const b = map.buildings[j];
      if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Checks if a straight movement segment from (x1,y1) to (x2,y2) is free of all solid
 * map obstacles (buildings, planters, vehicles, fountain) for an entity of given radius.
 */
export function isSegmentClear(map, x1, y1, x2, y2, radius = 12) {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  if (dist < 1) return !isBlocked(map, x2, y2, radius);
  // Fixed 3px step guarantees strict monotonicity in radius (no sample-phase corner misses)
  const steps = Math.ceil(dist / 3);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    if (isBlocked(map, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, radius)) {
      return false;
    }
  }
  return true;
}

function getNavGrid(map, radius) {
  if (!map._navGrids) map._navGrids = {};
  const tier = radius <= 10.5 ? 10 : radius <= 16.5 ? 14 : 22;
  if (map._navGrids[tier]) return map._navGrids[tier];

  const cell = 16;
  const cols = Math.ceil(map.width / cell);
  const rows = Math.ceil(map.height / cell);
  const total = cols * rows;
  const blocked = new Uint8Array(total);
  const penalty = new Float32Array(total);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = c * cell + cell * 0.5;
      const wy = r * cell + cell * 0.5;
      if (isBlocked(map, wx, wy, tier)) {
        blocked[r * cols + c] = 1;
      }
    }
  }

  // Slight wall-proximity cost keeps routed paths smoothly clear of corners
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (blocked[idx]) continue;
      let nearWall = false;
      for (let dr = -1; dr <= 1 && !nearWall; dr++) {
        for (let dc = -1; dc <= 1 && !nearWall; dc++) {
          if (dc === 0 && dr === 0) continue;
          const nc = c + dc;
          const nr = r + dr;
          if (nc < 0 || nr < 0 || nc >= cols || nr >= rows || blocked[nr * cols + nc]) {
            nearWall = true;
          }
        }
      }
      penalty[idx] = nearWall ? 0.45 : 0;
    }
  }

  const grid = { cell, cols, rows, total, blocked, penalty, tier };
  map._navGrids[tier] = grid;
  return grid;
}

function findNearestWalkableCell(grid, c0, r0) {
  const { cols, rows, blocked } = grid;
  const clampC = Math.max(0, Math.min(cols - 1, c0));
  const clampR = Math.max(0, Math.min(rows - 1, r0));
  if (!blocked[clampR * cols + clampC]) return { c: clampC, r: clampR };

  const maxRad = Math.max(cols, rows);
  let best = null;
  let bestD = Infinity;
  for (let rad = 1; rad <= maxRad; rad++) {
    for (let dr = -rad; dr <= rad; dr++) {
      for (let dc = -rad; dc <= rad; dc++) {
        if (Math.abs(dc) !== rad && Math.abs(dr) !== rad) continue;
        const nc = clampC + dc;
        const nr = clampR + dr;
        if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
        if (blocked[nr * cols + nc]) continue;
        const d = dc * dc + dr * dr;
        if (d < bestD) {
          bestD = d;
          best = { c: nc, r: nr };
        }
      }
    }
    if (best) return best;
  }
  return null;
}

/**
 * Finds the nearest guaranteed walkable, in-bounds point to (x, y) for an entity of given radius.
 * Never returns a point trapped inside an edge building or outside map bounds.
 */
export function findNearestValidPoint(map, x, y, radius = 12) {
  const cx = Math.max(radius, Math.min(map.width - radius, x));
  const cy = Math.max(radius, Math.min(map.height - radius, y));
  if (!isBlocked(map, cx, cy, radius)) {
    return { x: cx, y: cy };
  }

  const pt = { x: cx, y: cy };
  resolveMapCollision(map, pt, radius);
  if (!isBlocked(map, pt.x, pt.y, radius)) {
    return pt;
  }

  // Deep inside a corner/multi-building block: snap to nearest unblocked nav cell across full map
  const grid = getNavGrid(map, radius);
  const cell = findNearestWalkableCell(grid, Math.floor(cx / grid.cell), Math.floor(cy / grid.cell));
  if (!cell) return null;
  return {
    x: cell.c * grid.cell + grid.cell * 0.5,
    y: cell.r * grid.cell + grid.cell * 0.5,
  };
}

/**
 * Computes a guaranteed obstacle-avoiding waypoint path from (startX,startY) to (goalX,goalY)
 * using 8-directional A* + greedy line-of-sight string-pulling.
 * Returns an array of { x, y } waypoints (excluding start, ending at valid goal),
 * or null if no obstacle-free path exists (never falls back to drawing through obstacles).
 */
export function findNavPath(map, startX, startY, goalX, goalY, radius = 12) {
  const startPt = findNearestValidPoint(map, startX, startY, radius);
  const goalPt = findNearestValidPoint(map, goalX, goalY, radius);
  if (!startPt || !goalPt) return null;

  const sx = startPt.x;
  const sy = startPt.y;
  const gx = goalPt.x;
  const gy = goalPt.y;

  if (Math.hypot(gx - sx, gy - sy) < 4) {
    return isBlocked(map, gx, gy, radius) ? null : [{ x: gx, y: gy }];
  }

  // Fast path: straight line is completely clear
  if (isSegmentClear(map, sx, sy, gx, gy, radius)) {
    return [{ x: gx, y: gy }];
  }

  const grid = getNavGrid(map, radius);
  const { cell, cols, rows, total, blocked, penalty } = grid;

  const sc = findNearestWalkableCell(grid, Math.floor(sx / cell), Math.floor(sy / cell));
  const gc = findNearestWalkableCell(grid, Math.floor(gx / cell), Math.floor(gy / cell));
  if (!sc || !gc) return null;

  const startIdx = sc.r * cols + sc.c;
  const goalIdx = gc.r * cols + gc.c;
  if (startIdx === goalIdx) {
    return isSegmentClear(map, sx, sy, gx, gy, Math.max(5, radius - 1)) ? [{ x: gx, y: gy }] : null;
  }

  const gScore = new Float32Array(total).fill(1e9);
  const parent = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);

  // Min-heap storing [fScore, cellIdx] packed in parallel arrays
  const heapIdx = [];
  const heapF = [];
  const pushHeap = (idx, f) => {
    let i = heapIdx.length;
    heapIdx.push(idx);
    heapF.push(f);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heapF[p] <= heapF[i]) break;
      const ti = heapIdx[p]; heapIdx[p] = heapIdx[i]; heapIdx[i] = ti;
      const tf = heapF[p]; heapF[p] = heapF[i]; heapF[i] = tf;
      i = p;
    }
  };
  const popHeap = () => {
    const top = heapIdx[0];
    const lastI = heapIdx.pop();
    const lastF = heapF.pop();
    if (heapIdx.length > 0) {
      heapIdx[0] = lastI;
      heapF[0] = lastF;
      let i = 0;
      const n = heapIdx.length;
      while (true) {
        const l = i * 2 + 1;
        const r = l + 1;
        let s = i;
        if (l < n && heapF[l] < heapF[s]) s = l;
        if (r < n && heapF[r] < heapF[s]) s = r;
        if (s === i) break;
        const ti = heapIdx[s]; heapIdx[s] = heapIdx[i]; heapIdx[i] = ti;
        const tf = heapF[s]; heapF[s] = heapF[i]; heapF[i] = tf;
        i = s;
      }
    }
    return top;
  };

  const heuristic = (c, r) => {
    const dx = Math.abs(c - gc.c);
    const dy = Math.abs(r - gc.r);
    return Math.max(dx, dy) + 0.41421356 * Math.min(dx, dy);
  };

  gScore[startIdx] = 0;
  pushHeap(startIdx, heuristic(sc.c, sc.r));

  const dirs = [
    [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
    [1, 1, 1.41421356], [1, -1, 1.41421356], [-1, 1, 1.41421356], [-1, -1, 1.41421356],
  ];

  let found = false;
  while (heapIdx.length > 0) {
    const cur = popHeap();
    if (closed[cur]) continue;
    closed[cur] = 1;
    if (cur === goalIdx) {
      found = true;
      break;
    }

    const cr = Math.floor(cur / cols);
    const cc = cur % cols;
    const curG = gScore[cur];

    for (let k = 0; k < 8; k++) {
      const dc = dirs[k][0];
      const dr = dirs[k][1];
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
      const nIdx = nr * cols + nc;
      if (closed[nIdx] || blocked[nIdx]) continue;
      // Prevent diagonal corner-cutting across obstacle corners
      if (dc !== 0 && dr !== 0) {
        if (blocked[cr * cols + nc] || blocked[nr * cols + cc]) continue;
      }
      const ng = curG + dirs[k][2] + penalty[nIdx];
      if (ng < gScore[nIdx]) {
        gScore[nIdx] = ng;
        parent[nIdx] = cur;
        pushHeap(nIdx, ng + heuristic(nc, nr));
      }
    }
  }

  if (!found) {
    return null;
  }

  // Reconstruct cell chain
  const chain = [];
  let trace = goalIdx;
  while (trace !== -1) {
    const tr = Math.floor(trace / cols);
    const tc = trace % cols;
    chain.push({ x: tc * cell + cell * 0.5, y: tr * cell + cell * 0.5 });
    trace = parent[trace];
  }
  chain.reverse();

  // Only include exact start/goal endpoints if they have clear LOS to their adjacent nav cell
  const losRadius = Math.max(6, radius - 1);
  const raw = [];
  if (isSegmentClear(map, sx, sy, chain[0].x, chain[0].y, losRadius)) {
    raw.push({ x: sx, y: sy });
  }
  for (const pt of chain) raw.push(pt);
  const lastChain = chain[chain.length - 1];
  if (isSegmentClear(map, lastChain.x, lastChain.y, gx, gy, losRadius)) {
    raw.push({ x: gx, y: gy });
  }

  if (raw.length < 2) {
    return [{ x: lastChain.x, y: lastChain.y }];
  }

  // Greedy line-of-sight string-pulling to eliminate grid stair-stepping
  const smoothed = [raw[0]];
  let anchorIdx = 0;
  while (anchorIdx < raw.length - 1) {
    let farIdx = anchorIdx + 1;
    for (let j = raw.length - 1; j > anchorIdx + 1; j--) {
      if (isSegmentClear(map, raw[anchorIdx].x, raw[anchorIdx].y, raw[j].x, raw[j].y, losRadius)) {
        farIdx = j;
        break;
      }
    }
    smoothed.push(raw[farIdx]);
    anchorIdx = farIdx;
  }

  // Exclude exact start point if it matches sx,sy; keep all forward waypoints
  const startMatches = Math.hypot(smoothed[0].x - sx, smoothed[0].y - sy) < 1;
  const out = startMatches ? smoothed.slice(1) : smoothed;
  if (out.length === 0) return null;

  // Final strict safety verification: reject any path that still clips an obstacle
  let prev = { x: sx, y: sy };
  const verifyRadius = Math.max(5, radius - 1.5);
  for (const pt of out) {
    if (isBlocked(map, pt.x, pt.y, verifyRadius)) return null;
    if (!isSegmentClear(map, prev.x, prev.y, pt.x, pt.y, verifyRadius)) return null;
    prev = pt;
  }
  return out;
}

/**
 * Computes a multi-source BFS flow field leading from any open street tile
 * toward the nearest Escape Exit.
 */
function computeExitFlowField(map) {
  const cell = WORLD.CELL_SIZE;
  const cols = Math.ceil(map.width / cell);
  const rows = Math.ceil(map.height / cell);
  const total = cols * rows;

  const blocked = new Uint8Array(total);
  const dist = new Int32Array(total).fill(999999);
  const dirX = new Float32Array(total);
  const dirY = new Float32Array(total);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = c * cell + cell * 0.5;
      const wy = r * cell + cell * 0.5;
      if (isBlocked(map, wx, wy, 5)) {
        blocked[r * cols + c] = 1;
      }
    }
  }

  const queue = [];
  let head = 0;

  // Seed exit zones
  for (const ex of map.exits) {
    const c0 = Math.max(0, Math.floor(ex.x / cell));
    const c1 = Math.min(cols - 1, Math.floor((ex.x + ex.w) / cell));
    const r0 = Math.max(0, Math.floor(ex.y / cell));
    const r1 = Math.min(rows - 1, Math.floor((ex.y + ex.h) / cell));
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const idx = r * cols + c;
        if (!blocked[idx] && dist[idx] !== 0) {
          dist[idx] = 0;
          dirX[idx] = ex.dirX;
          dirY[idx] = ex.dirY;
          queue.push(idx);
        }
      }
    }
  }

  const dirs = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [1, 1], [1, -1], [-1, 1], [-1, -1],
  ];

  while (head < queue.length) {
    const cur = queue[head++];
    const cr = Math.floor(cur / cols);
    const cc = cur % cols;
    const curD = dist[cur];

    for (let k = 0; k < 4; k++) {
      const nc = cc + dirs[k][0];
      const nr = cr + dirs[k][1];
      if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
      const nIdx = nr * cols + nc;
      if (blocked[nIdx] || dist[nIdx] <= curD + 1) continue;
      dist[nIdx] = curD + 1;
      queue.push(nIdx);
    }
  }

  // Compute smooth gradient vector per cell
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (blocked[idx] || dist[idx] === 0) continue;
      let bestD = dist[idx];
      let bx = 0;
      let by = 0;
      for (let k = 0; k < dirs.length; k++) {
        const nc = c + dirs[k][0];
        const nr = r + dirs[k][1];
        if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
        const nIdx = nr * cols + nc;
        if (!blocked[nIdx] && dist[nIdx] < bestD) {
          bestD = dist[nIdx];
          bx = dirs[k][0];
          by = dirs[k][1];
        }
      }
      const len = Math.hypot(bx, by) || 1;
      dirX[idx] = bx / len;
      dirY[idx] = by / len;
    }
  }

  return { cell, cols, rows, dist, dirX, dirY };
}

export function sampleExitFlow(map, x, y) {
  const ff = map.flowField;
  const c = Math.max(0, Math.min(ff.cols - 1, Math.floor(x / ff.cell)));
  const r = Math.max(0, Math.min(ff.rows - 1, Math.floor(y / ff.cell)));
  const idx = r * ff.cols + c;
  return { dx: ff.dirX[idx], dy: ff.dirY[idx], dist: ff.dist[idx] };
}

export function isInExitZone(map, x, y) {
  for (let i = 0; i < map.exits.length; i++) {
    const ex = map.exits[i];
    if (x >= ex.x && x <= ex.x + ex.w && y >= ex.y && y <= ex.y + ex.h) {
      return ex;
    }
  }
  return null;
}

export function isInProtectedZone(map, x, y) {
  for (let i = 0; i < map.protectedZones.length; i++) {
    const z = map.protectedZones[i];
    if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
      return z;
    }
  }
  return null;
}
