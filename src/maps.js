import { WORLD, SQUAD_TYPES } from './constants.js';

export const MISSION_CATALOG = [
  {
    id: 'market_cross',
    code: 'OP-01',
    difficulty: 1,
    difficultyLabel: 'ROUTINE',
    title: 'Market Street Precinct',
    subtitle: 'Compact Pedestrian Arcade & Stall Lanes',
    description:
      'A daytime march has stalled amongst the covered market stalls north of the Town Hall Arcade. Use the tight shopping lanes to steer peaceful protesters smoothly into the West and East cross-alleys.',
    intelLevel: 94,
    tags: ['Day Ops', 'Compact Lanes'],
    mapId: 'market_cross',
    timeOfDay: 'day',
    targetDispersedPct: 80,
    minPublicOpinion: 55,
    wind: { x: 8, y: -3 },
    briefingTip:
      'TIP: Both Shield sections are angled in Echelon along the stall lanes. Hold Closed Cordon (F) or use Demonstrate Force (H) to steer marchers cleanly into the West and East cross-alleys.',
    crowdConfig: {
      total: 46,
      rioterRatio: 0.12,
      instigators: 0,
      exactCounts: true,
      molotovChance: 0,
      spawnZones: [
        { x: 255, y: 120, w: 650, h: 175 },
      ],
    },
    squads: [
      { type: 'shield', callsign: 'SHIELD 1', x: 425, y: 505, angle: -Math.PI * 0.5, formation: 'echelon_left' },
      { type: 'shield', callsign: 'SHIELD 2', x: 735, y: 505, angle: -Math.PI * 0.5, formation: 'echelon_right' },
    ],
  },
  {
    id: 'boulevard',
    code: 'OP-02',
    difficulty: 1,
    difficultyLabel: 'ROUTINE',
    title: 'City Hall Cordon',
    subtitle: 'Line & Echelon Fundamentals',
    description:
      'A large protest along Royal Avenue has turned volatile outside City Hall. Hold the steps, funnel peaceful marchers down the north and south side streets using Echelon formations, and detain embedded instigators.',
    intelLevel: 88,
    tags: ['Day Ops', 'Dual Carriageway'],
    mapId: 'boulevard',
    timeOfDay: 'day',
    targetDispersedPct: 82,
    minPublicOpinion: 45,
    wind: { x: 10, y: -4 },
    briefingTip:
      'TIP: Shield 1 and 2 begin angled in Echelon on each carriageway to peel crowds towards the green north and south side-street exits. Watch for the Press photographer — force used on peaceful crowds in their line of sight multiplies opinion loss.',
    journalists: [
      { x: 545, y: 265 },
    ],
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
      { type: 'shield', callsign: 'SHIELD 1', x: 350, y: 345, angle: 0, formation: 'echelon_left' },
      { type: 'shield', callsign: 'SHIELD 2', x: 350, y: 515, angle: 0, formation: 'echelon_right' },
      { type: 'snatch', callsign: 'SNATCH 1', x: 245, y: 430, angle: 0, formation: 'wedge' },
    ],
  },
  {
    id: 'campus_quad',
    code: 'OP-03',
    difficulty: 2,
    difficultyLabel: 'MODERATE',
    title: 'University Quadrangle',
    subtitle: 'Grand Courtyard & High Public Scrutiny',
    description:
      'Students have gathered across the manicured quadrangle lawns south of Senate Building under the watchful cameras of two press photographers. Keep public opinion high with disciplined funnelling and surgical Snatch arrests around the central cenotaph.',
    intelLevel: 84,
    tags: ['Day Ops', 'High PR Sensitivity'],
    mapId: 'campus_quad',
    timeOfDay: 'day',
    targetDispersedPct: 82,
    minPublicOpinion: 55,
    wind: { x: 7, y: 6 },
    briefingTip:
      'TIP: Two Press journalists are covering the quadrangle! Use Closed Cordon (F) to push press back safely out of sightlines, or keep baton force strictly off peaceful students while Snatch 1 extracts the instigators.',
    journalists: [
      { x: 245, y: 515 },
      { x: 1035, y: 515 },
    ],
    crowdConfig: {
      total: 72,
      rioterRatio: 0.18,
      instigators: 3,
      exactCounts: true,
      molotovChance: 0,
      spawnZones: [
        { x: 355, y: 615, w: 570, h: 270 },
      ],
    },
    squads: [
      { type: 'shield', callsign: 'SHIELD 1', x: 470, y: 300, angle: Math.PI * 0.5, formation: 'line' },
      { type: 'shield', callsign: 'SHIELD 2', x: 810, y: 300, angle: Math.PI * 0.5, formation: 'line' },
      { type: 'snatch', callsign: 'SNATCH 1', x: 640, y: 245, angle: Math.PI * 0.5, formation: 'wedge' },
    ],
  },
  {
    id: 'river_bridge',
    code: 'OP-04',
    difficulty: 2,
    difficultyLabel: 'MODERATE',
    title: 'Lagan Crossing',
    subtitle: 'Three River Spans & Burst Water Main',
    description:
      'Protesters on the West Bank are attempting to force three crossings over the River Lagan towards the East Quay Civic Centre. Hold the wide northern road bridge, watch the narrow central footbridge and southern lock gate, and use the burst water main floodwater to your advantage.',
    intelLevel: 78,
    tags: ['Day Ops', 'Triple Bridge'],
    mapId: 'river_bridge',
    timeOfDay: 'day',
    targetDispersedPct: 80,
    minPublicOpinion: 48,
    wind: { x: -14, y: -5 },
    briefingTip:
      'TIP: You are defending the EAST bank facing WEST! Shield 1 locks the main road bridge while Shield 2 holds the central footbridge in Box formation to deter southern lock flankers. Floodwater on the west bank slows crowds and douses petrol bombs.',
    crowdConfig: {
      total: 76,
      rioterRatio: 0.28,
      instigators: 2,
      exactCounts: true,
      molotovChance: 0.04,
      spawnZones: [
        { x: 175, y: 185, w: 365, h: 465 },
      ],
    },
    squads: [
      { type: 'shield', callsign: 'SHIELD 1', x: 1090, y: 255, angle: Math.PI, formation: 'line' },
      { type: 'shield', callsign: 'SHIELD 2', x: 1090, y: 500, angle: Math.PI, formation: 'box' },
      { type: 'snatch', callsign: 'SNATCH 1', x: 1265, y: 410, angle: Math.PI, formation: 'wedge' },
      { type: 'grenadier', callsign: 'GUNNER 1', x: 1255, y: 255, angle: Math.PI, formation: 'line' },
    ],
  },
  {
    id: 'plaza',
    code: 'OP-05',
    difficulty: 2,
    difficultyLabel: 'MODERATE',
    title: 'Monument Square',
    subtitle: 'Diagonal Plaza Split & Snatch Extraction',
    description:
      'Demonstrators have occupied the open stone square south-east of the Law Courts with press crews filming around the fountain. Agitators are whipping the crowd into a riot while loose rubble piles feed missiles — split the square cleanly and extract all four instigators.',
    intelLevel: 54,
    tags: ['Dusk Ops', 'Diagonal Plaza'],
    mapId: 'plaza',
    timeOfDay: 'dusk',
    targetDispersedPct: 82,
    minPublicOpinion: 45,
    wind: { x: 12, y: 9 },
    briefingTip:
      'TIP: Shield 2 starts in Wedge facing South-East to cleave the crowd around the fountain. Mind the two Press photographers — avoid Baton Rounds or CS Gas on peaceful crowds in their sightlines.',
    journalists: [
      { x: 645, y: 375 },
      { x: 475, y: 565 },
    ],
    crowdConfig: {
      total: 84,
      rioterRatio: 0.3,
      instigators: 4,
      molotovChance: 0.05,
      spawnZones: [
        { x: 760, y: 585, w: 295, h: 195 },
        { x: 350, y: 625, w: 280, h: 150 },
      ],
    },
    squads: [
      { type: 'shield', callsign: 'SHIELD 1', x: 385, y: 310, angle: 0.62, formation: 'line' },
      { type: 'shield', callsign: 'SHIELD 2', x: 515, y: 425, angle: 0.72, formation: 'wedge' },
      { type: 'snatch', callsign: 'SNATCH 1', x: 270, y: 365, angle: 0.65, formation: 'wedge' },
      { type: 'grenadier', callsign: 'GUNNER 1', x: 295, y: 250, angle: 0.52, formation: 'line' },
    ],
  },
  {
    id: 'rail_concourse',
    code: 'OP-06',
    difficulty: 3,
    difficultyLabel: 'ELEVATED',
    title: 'Central Station Concourse',
    subtitle: 'Southbound Rail Platforms & Bus Interchange',
    description:
      'Disorder has spilled southwards from the city approach into the rail terminus forecourt, stranding commuter buses across the interchange bays ahead of the railway platforms. Protect the ticket barriers and flush instigators hiding behind buses and kiosks.',
    intelLevel: 66,
    tags: ['Dusk Ops', 'Bus Interchange'],
    mapId: 'rail_concourse',
    timeOfDay: 'dusk',
    targetDispersedPct: 80,
    minPublicOpinion: 45,
    wind: { x: 11, y: -7 },
    briefingTip:
      'TIP: Stationary trains seal the south edge. Stranded buses and roadworks break Gunner sightlines — advance Shield 2 in Wedge between the bays and drop Flashbangs (H) behind cover before sending Snatch 1 in.',
    crowdConfig: {
      total: 86,
      rioterRatio: 0.34,
      instigators: 3,
      exactCounts: true,
      molotovChance: 0.06,
      spawnZones: [
        { x: 330, y: 120, w: 900, h: 255 },
      ],
    },
    squads: [
      { type: 'shield', callsign: 'SHIELD 1', x: 530, y: 585, angle: -Math.PI * 0.5, formation: 'line' },
      { type: 'shield', callsign: 'SHIELD 2', x: 1030, y: 585, angle: -Math.PI * 0.5, formation: 'wedge' },
      { type: 'snatch', callsign: 'SNATCH 1', x: 780, y: 635, angle: -Math.PI * 0.5, formation: 'wedge' },
      { type: 'grenadier', callsign: 'GUNNER 1', x: 640, y: 655, angle: -Math.PI * 0.5, formation: 'line' },
    ],
  },
  {
    id: 'stadium_approach',
    code: 'OP-07',
    difficulty: 3,
    difficultyLabel: 'ELEVATED',
    title: 'Matchday Turnstiles',
    subtitle: 'Crush-Barrier Chicanes & Coach Apron',
    description:
      'Post-match disorder has erupted south of the Main Stand turnstiles as rival groups surge northwards through the steel barrier chicanes around a burning flare bin, with matchday press on scene. Hold the concourse and use Water Cannon Sweep down the central spine.',
    intelLevel: 60,
    tags: ['Dusk Ops', 'Barrier Chicanes'],
    mapId: 'stadium_approach',
    timeOfDay: 'dusk',
    targetDispersedPct: 80,
    minPublicOpinion: 45,
    wind: { x: 9, y: 8 },
    briefingTip:
      'TIP: Shield 1 and 2 begin angled in Echelon across the flank chicanes to divert fans into the West and East coach exits. Watch out for the matchday Press photographer near the concourse!',
    journalists: [
      { x: 325, y: 595 },
    ],
    initialFires: [
      { x: 610, y: 635, radius: 34, persistent: false, life: 95 },
    ],
    crowdConfig: {
      total: 94,
      rioterRatio: 0.38,
      instigators: 4,
      exactCounts: true,
      molotovChance: 0.07,
      spawnZones: [
        { x: 265, y: 690, w: 690, h: 255 },
      ],
    },
    squads: [
      { type: 'shield', callsign: 'SHIELD 1', x: 390, y: 375, angle: Math.PI * 0.5, formation: 'echelon_right' },
      { type: 'shield', callsign: 'SHIELD 2', x: 830, y: 375, angle: Math.PI * 0.5, formation: 'echelon_left' },
      { type: 'snatch', callsign: 'SNATCH 1', x: 470, y: 290, angle: Math.PI * 0.5, formation: 'wedge' },
      { type: 'water_cannon', callsign: 'WATER CANNON 1', x: 610, y: 315, angle: Math.PI * 0.5, formation: 'line' },
    ],
  },
  {
    id: 'harbour_quays',
    code: 'OP-08',
    difficulty: 3,
    difficultyLabel: 'ELEVATED',
    title: 'Harbour Container Quays',
    subtitle: 'Peninsula Docks, Cranes & Diesel Slick',
    description:
      'Militant protesters have blockaded the ferry freight peninsula between stacked containers and gantry cranes. Open harbour water seals BOTH the North and West flanks, and a ruptured freight lorry has left a flammable diesel slick across the central dock lane.',
    intelLevel: 48,
    tags: ['Dusk Ops', 'Peninsula Maze'],
    mapId: 'harbour_quays',
    timeOfDay: 'dusk',
    targetDispersedPct: 80,
    minPublicOpinion: 44,
    wind: { x: 12, y: 10 },
    briefingTip:
      'TIP: Harbour water seals both the North and West edges — steer crowds South and East so you do not kettle them! Watch the diesel slick in the middle alley: petrol bombs will ignite it.',
    crowdConfig: {
      total: 88,
      rioterRatio: 0.42,
      instigators: 4,
      exactCounts: true,
      molotovChance: 0.09,
      spawnZones: [
        { x: 810, y: 230, w: 620, h: 485 },
      ],
    },
    squads: [
      { type: 'shield', callsign: 'SHIELD 1', x: 525, y: 415, angle: 0, formation: 'line' },
      { type: 'shield', callsign: 'SHIELD 2', x: 530, y: 640, angle: -0.35, formation: 'echelon_right' },
      { type: 'snatch', callsign: 'SNATCH 1', x: 375, y: 585, angle: 0, formation: 'wedge' },
      { type: 'grenadier', callsign: 'GUNNER 1', x: 375, y: 395, angle: 0, formation: 'line' },
      { type: 'grenadier', callsign: 'GUNNER 2', x: 375, y: 705, angle: -0.25, formation: 'line' },
    ],
  },
  {
    id: 'interface_junction',
    code: 'OP-09',
    difficulty: 4,
    difficultyLabel: 'HIGH',
    title: 'Interface Flashpoint',
    subtitle: 'Horizontal Peace Wall & Three Burning Gates',
    description:
      'Nocturnal disorder has erupted south of the concrete interface wall, with petrol bombs, improvised barricades, and a leaking fuel slick near the east crossing. Hold the three wall openings and protect the northern residential estate.',
    intelLevel: 38,
    tags: ['Night Ops', 'Peace Wall'],
    mapId: 'interface_junction',
    timeOfDay: 'night',
    targetDispersedPct: 80,
    minPublicOpinion: 42,
    wind: { x: -10, y: -6 },
    briefingTip:
      'TIP: Douse the gateway fires and wash away the eastern fuel slick with Water Cannon 1 while Shields seal the crossings. A Press photographer is covering the interface — manage sightlines carefully.',
    journalists: [
      { x: 750, y: 525 },
    ],
    initialFires: [
      { x: 390, y: 525, radius: 34, persistent: false, life: 95 },
      { x: 1110, y: 525, radius: 34, persistent: false, life: 95 },
    ],
    crowdConfig: {
      total: 96,
      rioterRatio: 0.46,
      instigators: 4,
      exactCounts: true,
      molotovChance: 0.12,
      spawnZones: [
        { x: 280, y: 605, w: 940, h: 120 },
      ],
    },
    squads: [
      { type: 'shield', callsign: 'SHIELD 1', x: 390, y: 370, angle: Math.PI * 0.5, formation: 'line' },
      { type: 'shield', callsign: 'SHIELD 2', x: 1110, y: 370, angle: Math.PI * 0.5, formation: 'line' },
      { type: 'snatch', callsign: 'SNATCH 1', x: 750, y: 365, angle: Math.PI * 0.5, formation: 'wedge' },
      { type: 'grenadier', callsign: 'GUNNER 1', x: 560, y: 315, angle: Math.PI * 0.5, formation: 'line' },
      { type: 'water_cannon', callsign: 'WATER CANNON 1', x: 935, y: 335, angle: Math.PI * 0.5, formation: 'line' },
    ],
  },
  {
    id: 'embassy',
    code: 'OP-10',
    difficulty: 4,
    difficultyLabel: 'HIGH',
    title: 'Station Siege',
    subtitle: 'Full-Spectrum Compound Defence',
    description:
      'Violent rioters are converging on the District Station along the main road and flanking entries, hurling petrol bombs from behind improvised street barricades and rubble piles. Deploy every specialised asset to extinguish fires, hold the gates, and disperse the crowd.',
    intelLevel: 14,
    tags: ['Night Ops', 'Compound Siege'],
    mapId: 'embassy',
    timeOfDay: 'night',
    targetDispersedPct: 80,
    minPublicOpinion: 40,
    wind: { x: -12, y: 9 },
    briefingTip:
      'TIP: Keep Water Cannon 1 on the main road to suppress petrol bomb fires and break surges while Shield squads plug the main gate and east entry. Watch for rioters using the west rubble pile.',
    initialFires: [
      { x: 695, y: 455, radius: 34, persistent: false, life: 95 },
    ],
    crowdConfig: {
      total: 100,
      rioterRatio: 0.42,
      instigators: 5,
      molotovChance: 0.14,
      spawnZones: [
        { x: 240, y: 500, w: 600, h: 255 },
        { x: 875, y: 515, w: 280, h: 220 },
      ],
    },
    squads: [
      { type: 'shield', callsign: 'SHIELD 1', x: 700, y: 315, angle: Math.PI * 0.5, formation: 'line' },
      { type: 'shield', callsign: 'SHIELD 2', x: 1070, y: 335, angle: Math.PI * 0.5, formation: 'line' },
      { type: 'snatch', callsign: 'SNATCH 1', x: 855, y: 240, angle: Math.PI * 0.5, formation: 'wedge' },
      { type: 'grenadier', callsign: 'GUNNER 1', x: 615, y: 245, angle: Math.PI * 0.5, formation: 'line' },
      { type: 'water_cannon', callsign: 'WATER CANNON 1', x: 705, y: 225, angle: Math.PI * 0.5, formation: 'line' },
    ],
  },
  {
    id: 'roundabout',
    code: 'OP-11',
    difficulty: 4,
    difficultyLabel: 'HIGH',
    title: 'Five-Points Roundabout',
    subtitle: '360° Radial Hub & Multi-Spoke Encirclement',
    description:
      'Hostile groups are converging down all five arterial spokes onto the central Civic Pavilion inside Five-Points Roundabout. Your units begin encircled on the inner ring — pivot cordons around the hub and break every incoming spoke under poor intelligence.',
    intelLevel: 30,
    tags: ['Night Ops', '360° Radial Hub'],
    mapId: 'roundabout',
    timeOfDay: 'night',
    targetDispersedPct: 80,
    minPublicOpinion: 42,
    wind: { x: -8, y: -11 },
    briefingTip:
      'TIP: The protected Civic Pavilion sits right in the CENTRE of the roundabout! Your squads start facing outwards along the ring road — coordinate Go-Codes and pivot Water Cannon 1 to douse spoke fires.',
    initialFires: [
      { x: 920, y: 560, radius: 34, persistent: false, life: 95 },
      { x: 435, y: 745, radius: 34, persistent: false, life: 95 },
    ],
    crowdConfig: {
      total: 106,
      rioterRatio: 0.5,
      instigators: 5,
      exactCounts: true,
      molotovChance: 0.13,
      spawnZones: [
        { x: 1025, y: 525, w: 235, h: 155 },
        { x: 585, y: 115, w: 190, h: 205 },
        { x: 275, y: 780, w: 180, h: 245 },
        { x: 905, y: 780, w: 180, h: 245 },
      ],
    },
    squads: [
      { type: 'shield', callsign: 'SHIELD 1', x: 825, y: 540, angle: 0, formation: 'line' },
      { type: 'shield', callsign: 'SHIELD 2', x: 680, y: 775, angle: Math.PI * 0.5, formation: 'box' },
      { type: 'snatch', callsign: 'SNATCH 1', x: 680, y: 435, angle: -Math.PI * 0.5, formation: 'wedge' },
      { type: 'grenadier', callsign: 'GUNNER 1', x: 530, y: 580, angle: Math.PI, formation: 'line' },
      { type: 'water_cannon', callsign: 'WATER CANNON 1', x: 810, y: 695, angle: 0.55, formation: 'line' },
    ],
  },
  {
    id: 'industrial_estate',
    code: 'OP-12',
    difficulty: 5,
    difficultyLabel: 'CRITICAL',
    title: 'Depot Blockade',
    subtitle: 'Eastbound Arson Siege & Volatile Fuel Slicks',
    description:
      'Heavy nocturnal rioting has struck the sprawling logistics complex west of the Fuel & Plant Depot, with burning barricades and ruptured tanker diesel slicks across the lorry bays. Command has authorised twin Water Cannons to wash down the fuel spills and break the arson siege.',
    intelLevel: 22,
    tags: ['Night Ops', 'Fuel Hazards'],
    mapId: 'industrial_estate',
    timeOfDay: 'night',
    targetDispersedPct: 80,
    minPublicOpinion: 40,
    wind: { x: 13, y: 5 },
    briefingTip:
      'TIP: Defend the EAST depot facing WEST! Use your twin Water Cannons immediately to extinguish burning barricades AND wash away the purple-orange fuel slicks before petrol bombs turn them into infernos.',
    initialFires: [
      { x: 960, y: 295, radius: 36, persistent: false, life: 110 },
      { x: 880, y: 490, radius: 36, persistent: false, life: 110 },
      { x: 960, y: 685, radius: 36, persistent: false, life: 110 },
    ],
    crowdConfig: {
      total: 114,
      rioterRatio: 0.56,
      instigators: 5,
      exactCounts: true,
      molotovChance: 0.16,
      spawnZones: [
        { x: 195, y: 215, w: 540, h: 550 },
      ],
    },
    squads: [
      { type: 'shield', callsign: 'SHIELD 1', x: 1215, y: 315, angle: Math.PI, formation: 'line' },
      { type: 'shield', callsign: 'SHIELD 2', x: 1215, y: 665, angle: Math.PI, formation: 'line' },
      { type: 'snatch', callsign: 'SNATCH 1', x: 1385, y: 490, angle: Math.PI, formation: 'wedge' },
      { type: 'water_cannon', callsign: 'WATER CANNON 1', x: 1320, y: 385, angle: Math.PI, formation: 'line' },
      { type: 'water_cannon', callsign: 'WATER CANNON 2', x: 1320, y: 595, angle: Math.PI, formation: 'line' },
    ],
  },
  {
    id: 'cathedral_quarter',
    code: 'OP-13',
    difficulty: 5,
    difficultyLabel: 'CRITICAL',
    title: 'Cathedral Quarter Surge',
    subtitle: 'Blind Intel & Four-Axis Historic Quarter',
    description:
      'Severe late-night disorder has engulfed the cobbled alleys around St Anne\'s Cathedral with Gold intelligence completely blind. Rioters are flooding in from four axes behind burning barricades, roadworks, and cobble rubble — hold the South-West Cathedral Steps and restore order.',
    intelLevel: 10,
    tags: ['Night Ops', 'Blind Intel'],
    mapId: 'cathedral_quarter',
    timeOfDay: 'night',
    targetDispersedPct: 80,
    minPublicOpinion: 38,
    wind: { x: -12, y: 9 },
    briefingTip:
      'TIP: Gold Intel is blind — protect the SOUTH-WEST Cathedral Steps against surges from North, North-East, East, and South-East! Pivot Water Cannon 1 from the corner square while Shields seal Donegall St and Waring St.',
    initialFires: [
      { x: 525, y: 520, radius: 35, persistent: false, life: 110 },
      { x: 865, y: 745, radius: 35, persistent: false, life: 110 },
      { x: 965, y: 420, radius: 36, persistent: false, life: 110 },
    ],
    crowdConfig: {
      total: 124,
      rioterRatio: 0.62,
      instigators: 6,
      exactCounts: true,
      molotovChance: 0.17,
      spawnZones: [
        { x: 960, y: 155, w: 390, h: 280 },
        { x: 1055, y: 585, w: 355, h: 315 },
        { x: 325, y: 115, w: 295, h: 215 },
      ],
    },
    squads: [
      { type: 'shield', callsign: 'SHIELD 1', x: 425, y: 690, angle: -Math.PI * 0.5, formation: 'line' },
      { type: 'shield', callsign: 'SHIELD 2', x: 645, y: 855, angle: 0, formation: 'echelon_left' },
      { type: 'snatch', callsign: 'SNATCH 1', x: 355, y: 815, angle: -0.78, formation: 'wedge' },
      { type: 'grenadier', callsign: 'GUNNER 1', x: 485, y: 935, angle: -0.55, formation: 'line' },
      { type: 'water_cannon', callsign: 'WATER CANNON 1', x: 515, y: 795, angle: -0.72, formation: 'line' },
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
  const cappedSquads = squads.slice(0, 6);
  const hasSnatch = cappedSquads.some((s) => s.type === 'snatch');
  const safeInstigators = hasSnatch ? cfg.instigators : 0;

  return {
    id: 'sandbox',
    code: 'SANDBOX',
    title: baseMap.name,
    subtitle: 'Custom Public Order Exercise',
    description: 'Custom scenario configured for public order training.',
    mapId: cfg.mapId,
    timeOfDay: cfg.timeOfDay || refMission.timeOfDay || 'day',
    targetDispersedPct: 80,
    minPublicOpinion: 35,
    wind: refMission.wind || { x: 10, y: 4 },
    briefingTip: hasSnatch
      ? 'SANDBOX: Experiment freely with formations, CS gas drift, snatch extractions, and crowd psychology.'
      : 'SANDBOX: No Snatch Squad assigned — instigators have been omitted so this exercise remains cleanly completable.',
    initialFires: refMission.initialFires || [],
    journalists: refMission.journalists || [],
    crowdConfig: {
      total: cfg.crowdTotal,
      rioterRatio: cfg.rioterRatio,
      instigators: safeInstigators,
      exactCounts: true,
      molotovChance: cfg.rioterRatio >= 0.35 ? 0.12 : 0.04,
      spawnZones: refMission.crowdConfig.spawnZones,
    },
    squads: cappedSquads,
  };
}

export function getMapLayout(mapId) {
  if (mapId === 'plaza') return createPlazaMap();
  if (mapId === 'embassy') return createEmbassyMap();
  if (mapId === 'market_cross') return createMarketCrossMap();
  if (mapId === 'campus_quad') return createCampusQuadMap();
  if (mapId === 'river_bridge') return createRiverBridgeMap();
  if (mapId === 'rail_concourse') return createRailConcourseMap();
  if (mapId === 'stadium_approach') return createStadiumApproachMap();
  if (mapId === 'harbour_quays') return createHarbourQuaysMap();
  if (mapId === 'interface_junction') return createInterfaceJunctionMap();
  if (mapId === 'roundabout') return createRoundaboutMap();
  if (mapId === 'industrial_estate') return createIndustrialEstateMap();
  if (mapId === 'cathedral_quarter') return createCathedralQuarterMap();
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
  const width = 1320;
  const height = 1020;
  const buildings = [
    // Diagonal civic square: Law Courts wrap the North-West corner
    { x: 0, y: 0, w: 410, h: 165, label: 'LAW COURTS NORTH', roofType: 'civic' },
    { x: 0, y: 165, w: 155, h: 300, label: 'COURTS ANNEXE', roofType: 'civic' },
    // Surrounding square blocks framing North-East, South-West, South-East avenues
    { x: 650, y: 0, w: 325, h: 175, label: 'CONCERT HALL', roofType: 'concrete' },
    { x: 1135, y: 0, w: 185, h: 255, label: 'ROYAL CHAMBERS', roofType: 'slate' },
    { x: 0, y: 690, w: 295, h: 330, label: 'EXCHANGE HOUSE', roofType: 'concrete' },
    { x: 1095, y: 765, w: 225, h: 255, label: 'RIVERSIDE HOUSE', roofType: 'slate' },
  ];

  const props = [
    // Grand octagonal monument fountain offset in centre-SE of square
    { type: 'fountain', x: 665, y: 540, r: 62 },
    // Ornamental corner planters & ticket kiosk
    { type: 'planter', x: 435, y: 245, w: 82, h: 24 },
    { type: 'planter', x: 870, y: 265, w: 82, h: 24 },
    { type: 'planter', x: 370, y: 785, w: 82, h: 24 },
    { type: 'kiosk', x: 960, y: 515, w: 54, h: 48 },
    // Street roadworks narrowing the East approach
    { type: 'roadworks', x: 1020, y: 340, w: 72, h: 42 },
    // PSNI patrol vehicles parked along the Courts steps
    { type: 'car', x: 185, y: 225, w: 54, h: 26, angle: 0.45, color: '#1e3a5f', police: true },
    { type: 'car', x: 185, y: 410, w: 54, h: 26, angle: 0.45, color: '#1e3a5f', police: true },
  ];

  const sidewalks = [
    { x: 320, y: 235, w: 690, h: 590, isPlaza: true },
    { x: 155, y: 165, w: 255, h: 50 },
    { x: 155, y: 215, w: 44, h: 250 },
  ];

  const crosswalks = [
    { x: 440, y: 175, w: 180, h: 42, vertical: false },
    { x: 1030, y: 425, w: 42, h: 265, vertical: true },
    { x: 525, y: 840, w: 245, h: 42, vertical: false },
  ];

  const laneLines = [
    { x1: 530, y1: 0, x2: 530, y2: 225 },
    { x1: 1015, y1: 540, x2: 1320, y2: 540 },
    { x1: 685, y1: 830, x2: 685, y2: 1020 },
    { x1: 0, y1: 575, x2: 315, y2: 575 },
  ];

  const protectedZones = [
    { x: 160, y: 170, w: 215, h: 210, label: 'LAW COURTS STEPS' },
  ];

  const exits = [
    { id: 'north', x: 420, y: 0, w: 220, h: 44, dirX: 0, dirY: -1, label: 'NORTH AVE' },
    { id: 'northeast', x: 980, y: 0, w: 150, h: 44, dirX: 0, dirY: -1, label: 'CONCERT LANE' },
    { id: 'west', x: 0, y: 475, w: 44, h: 205, dirX: -1, dirY: 0, label: 'WEST EXIT' },
    { id: 'east', x: 1274, y: 265, w: 46, h: 490, dirX: 1, dirY: 0, label: 'EAST RD' },
    { id: 'south', x: 305, y: 974, w: 780, h: 46, dirX: 0, dirY: 1, label: 'SOUTH RD' },
  ];

  const sandboxSpawns = [
    { x: 385, y: 310, angle: 0.62 },
    { x: 515, y: 425, angle: 0.72 },
    { x: 270, y: 365, angle: 0.65 },
    { x: 295, y: 250, angle: 0.52 },
    { x: 455, y: 315, angle: 0.75 },
  ];

  const streetlamps = [
    { x: 345, y: 255 }, { x: 665, y: 255 }, { x: 985, y: 255 },
    { x: 345, y: 805 }, { x: 665, y: 805 }, { x: 985, y: 805 },
    { x: 665, y: 445 }, { x: 665, y: 635 },
  ];

  const roadDetails = [
    { type: 'manhole', x: 480, y: 540 },
    { type: 'manhole', x: 840, y: 540 },
    { type: 'arrow', x: 1175, y: 480, angle: Math.PI },
    { type: 'arrow', x: 1175, y: 600, angle: 0 },
  ];

  const hazards = [
    { type: 'rubble', x: 885, y: 715, r: 52 },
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
    hazards,
  });
}

function createEmbassyMap() {
  const width = 1440;
  const height = 900;
  const buildings = [
    // District Station Compound on North-Centre
    { x: 540, y: 0, w: 640, h: 120, label: 'DISTRICT HQ', roofType: 'civic' },
    // Compound perimeter walls with main gate & east entry gap
    { x: 495, y: 0, w: 45, h: 300, label: 'WEST WALL', roofType: 'wall' },
    { x: 1180, y: 0, w: 260, h: 300, label: 'STATION ANNEXE', roofType: 'slate' },
    // West building creating a narrow flank entry
    { x: 0, y: 0, w: 365, h: 330, label: 'VICTORIA HOTEL', roofType: 'concrete' },
    // Centre island building splitting the southern road into main approach + east entry
    { x: 840, y: 340, w: 145, h: 130, label: 'CORNER SHOP', roofType: 'slate' },
    // South-West & South-East buildings framing escape roads
    { x: 0, y: 785, w: 350, h: 115, label: 'BUS STATION', roofType: 'concrete' },
    { x: 1170, y: 785, w: 270, h: 115, label: 'TERRACE ROW', roofType: 'slate' },
  ];

  const props = [
    { type: 'planter', x: 580, y: 365, w: 68, h: 22 },
    { type: 'barricade', x: 375, y: 435, w: 92, h: 18 },
    { type: 'car', x: 560, y: 185, w: 54, h: 26, angle: Math.PI * 0.5, color: '#1e3a5f', police: true },
    { type: 'car', x: 1110, y: 185, w: 54, h: 26, angle: Math.PI * 0.5, color: '#1e3a5f', police: true },
    { type: 'car', x: 240, y: 545, w: 52, h: 25, angle: 0.25, color: '#475569' },
    { type: 'car', x: 1090, y: 585, w: 52, h: 25, angle: -0.15, color: '#334155' },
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
    { x1: 0, y1: 605, x2: 1440, y2: 605 },
    { x1: 0, y1: 515, x2: 1440, y2: 515, dashed: true },
    { x1: 690, y1: 300, x2: 690, y2: 900, dashed: true },
  ];

  const protectedZones = [
    { x: 545, y: 124, w: 630, h: 148, label: 'STATION COURTYARD' },
  ];

  const exits = [
    { id: 'west_main', x: 0, y: 365, w: 46, h: 410, dirX: -1, dirY: 0, label: 'WEST EXIT' },
    { id: 'south_main', x: 360, y: 856, w: 800, h: 44, dirX: 0, dirY: 1, label: 'SOUTH RD EXIT' },
    { id: 'east_main', x: 1394, y: 310, w: 46, h: 465, dirX: 1, dirY: 0, label: 'EAST EXIT' },
    { id: 'nw_alley', x: 370, y: 0, w: 120, h: 40, dirX: 0, dirY: -1, label: 'NORTH ENTRY' },
  ];

  const sandboxSpawns = [
    { x: 700, y: 315, angle: Math.PI * 0.5 },
    { x: 1070, y: 335, angle: Math.PI * 0.5 },
    { x: 855, y: 240, angle: Math.PI * 0.5 },
    { x: 615, y: 245, angle: Math.PI * 0.5 },
    { x: 705, y: 225, angle: Math.PI * 0.5 },
  ];

  const streetlamps = [
    { x: 140, y: 348 }, { x: 345, y: 348 }, { x: 550, y: 295 }, { x: 830, y: 295 },
    { x: 1165, y: 295 }, { x: 1320, y: 315 }, { x: 240, y: 765 }, { x: 690, y: 765 },
    { x: 1185, y: 765 }, { x: 430, y: 155 },
  ];

  const roadDetails = [
    { type: 'manhole', x: 455, y: 560 },
    { type: 'manhole', x: 965, y: 655 },
    { type: 'arrow', x: 440, y: 670, angle: 0 },
    { type: 'arrow', x: 1020, y: 555, angle: Math.PI },
  ];

  const hazards = [
    { type: 'rubble', x: 420, y: 510, r: 48 },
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
    hazards,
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
    {
      shape: 'circle',
      cx: 590,
      cy: 360,
      r: 64,
      x: 526,
      y: 296,
      w: 128,
      h: 128,
      label: 'INTERSECTION',
    },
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

function createMarketCrossMap() {
  // Compact, intimate pedestrian market precinct (South Town Hall protected, facing North)
  const width = 1160;
  const height = 760;
  const buildings = [
    // West & East shopfronts framing cross-alley exits
    { x: 0, y: 0, w: 185, h: 255, label: 'CORN EXCHANGE', roofType: 'slate' },
    { x: 0, y: 405, w: 185, h: 355, label: 'MARKET HOUSE', roofType: 'concrete' },
    { x: 975, y: 0, w: 185, h: 255, label: 'VICTORIA ARCADE', roofType: 'concrete' },
    { x: 975, y: 405, w: 185, h: 355, label: 'GUILDHALL SHOPS', roofType: 'slate' },
    // South Town Hall facade
    { x: 185, y: 675, w: 790, h: 85, label: 'TOWN HALL', roofType: 'civic' },
  ];

  const props = [
    // Two columns of covered market stalls + central market cross kiosk creating 3 pedestrian lanes
    { type: 'stall', x: 305, y: 315, w: 42, h: 98, color: '#9a3412' },
    { type: 'stall', x: 305, y: 445, w: 42, h: 84, color: '#166534' },
    { type: 'kiosk', x: 545, y: 365, w: 70, h: 52 },
    { type: 'stall', x: 813, y: 315, w: 42, h: 98, color: '#1e40af' },
    { type: 'stall', x: 813, y: 445, w: 42, h: 84, color: '#9a3412' },
    { type: 'planter', x: 520, y: 245, w: 120, h: 22 },
    { type: 'car', x: 225, y: 585, w: 52, h: 24, angle: 0, color: '#1e3a5f', police: true },
    { type: 'car', x: 883, y: 585, w: 52, h: 24, angle: 0, color: '#1e3a5f', police: true },
  ];

  const sidewalks = [
    { x: 185, y: 0, w: 790, h: 675, isPlaza: true },
  ];

  const crosswalks = [
    { x: 215, y: 80, w: 730, h: 34, vertical: false },
  ];

  const laneLines = [];

  const protectedZones = [
    { x: 305, y: 590, w: 550, h: 80, label: 'TOWN HALL ARCADE' },
  ];

  const exits = [
    { id: 'west_alley', x: 0, y: 260, w: 44, h: 140, dirX: -1, dirY: 0, label: 'WEST ALLEY' },
    { id: 'east_alley', x: 1116, y: 260, w: 44, h: 140, dirX: 1, dirY: 0, label: 'EAST ALLEY' },
    { id: 'north_gate', x: 245, y: 0, w: 670, h: 42, dirX: 0, dirY: -1, label: 'MARKET NORTH' },
  ];

  const sandboxSpawns = [
    { x: 425, y: 505, angle: -Math.PI * 0.5 },
    { x: 735, y: 505, angle: -Math.PI * 0.5 },
    { x: 580, y: 530, angle: -Math.PI * 0.5 },
    { x: 425, y: 565, angle: -Math.PI * 0.5 },
    { x: 735, y: 565, angle: -Math.PI * 0.5 },
  ];

  const streetlamps = [
    { x: 220, y: 210 }, { x: 220, y: 455 }, { x: 940, y: 210 }, { x: 940, y: 455 },
    { x: 580, y: 220 }, { x: 580, y: 565 },
  ];

  const roadDetails = [
    { type: 'manhole', x: 445, y: 385 },
    { type: 'manhole', x: 715, y: 385 },
  ];

  const hazards = [
    { type: 'rubble', x: 715, y: 280, r: 40 },
  ];

  return finalizeMap({
    id: 'market_cross',
    name: 'Market Street Precinct',
    width, height, buildings, props, sidewalks, crosswalks, laneLines,
    protectedZones, exits, sandboxSpawns, streetlamps, roadDetails, hazards,
  });
}

function createCampusQuadMap() {
  // Tall grand university quadrangle (North Senate Cloisters protected, 2x2 manicured lawns around cenotaph)
  const width = 1280;
  const height = 1040;
  const buildings = [
    // Senate Building across North edge
    { x: 180, y: 0, w: 920, h: 86, label: 'SENATE BUILDING', roofType: 'civic' },
    // West & East academic wings framing side gates
    { x: 0, y: 0, w: 180, h: 365, label: 'ARCHIVES WEST', roofType: 'slate' },
    { x: 0, y: 570, w: 180, h: 470, label: 'LIBRARY WING', roofType: 'concrete' },
    { x: 1100, y: 0, w: 180, h: 365, label: 'LECTURE HALL', roofType: 'concrete' },
    { x: 1100, y: 570, w: 180, h: 470, label: 'STUDENTS UNION', roofType: 'slate' },
    // Four symmetrical manicured quadrangle lawns framing cross-walkways & central monument
    { x: 300, y: 365, w: 205, h: 120, label: 'NW LAWN', roofType: 'turf' },
    { x: 775, y: 365, w: 205, h: 120, label: 'NE LAWN', roofType: 'turf' },
    { x: 300, y: 635, w: 205, h: 120, label: 'SW LAWN', roofType: 'turf' },
    { x: 775, y: 635, w: 205, h: 120, label: 'SE LAWN', roofType: 'turf' },
  ];

  const props = [
    // Central circular university monument in the heart of the quad
    { type: 'monument', x: 640, y: 560, r: 44 },
    { type: 'planter', x: 255, y: 205, w: 84, h: 22 },
    { type: 'planter', x: 941, y: 205, w: 84, h: 22 },
    { type: 'car', x: 215, y: 120, w: 54, h: 25, angle: 0, color: '#1e3a5f', police: true },
    { type: 'car', x: 1011, y: 120, w: 54, h: 25, angle: 0, color: '#1e3a5f', police: true },
  ];

  const sidewalks = [
    { x: 180, y: 86, w: 920, h: 954, isPlaza: true },
  ];

  const crosswalks = [
    { x: 225, y: 925, w: 830, h: 34, vertical: false },
  ];

  const laneLines = [];

  const protectedZones = [
    { x: 325, y: 90, w: 630, h: 98, label: 'SENATE CLOISTERS' },
  ];

  const exits = [
    { id: 'west_gate', x: 0, y: 372, w: 44, h: 192, dirX: -1, dirY: 0, label: 'BOTANIC GATE' },
    { id: 'east_gate', x: 1236, y: 372, w: 44, h: 192, dirX: 1, dirY: 0, label: 'UNION WALK' },
    { id: 'south_gate', x: 210, y: 996, w: 860, h: 44, dirX: 0, dirY: 1, label: 'UNIVERSITY RD' },
  ];

  const sandboxSpawns = [
    { x: 470, y: 300, angle: Math.PI * 0.5 },
    { x: 810, y: 300, angle: Math.PI * 0.5 },
    { x: 640, y: 245, angle: Math.PI * 0.5 },
    { x: 350, y: 250, angle: Math.PI * 0.5 },
    { x: 930, y: 250, angle: Math.PI * 0.5 },
  ];

  const streetlamps = [
    { x: 270, y: 340 }, { x: 640, y: 340 }, { x: 1010, y: 340 },
    { x: 270, y: 560 }, { x: 1010, y: 560 },
    { x: 270, y: 785 }, { x: 640, y: 785 }, { x: 1010, y: 785 },
  ];

  const roadDetails = [
    { type: 'manhole', x: 640, y: 425 },
    { type: 'manhole', x: 640, y: 705 },
  ];

  const hazards = [];

  return finalizeMap({
    id: 'campus_quad',
    name: 'University Quadrangle',
    width, height, buildings, props, sidewalks, crosswalks, laneLines,
    protectedZones, exits, sandboxSpawns, streetlamps, roadDetails, hazards,
  });
}

function createRiverBridgeMap() {
  // Panoramic wide river valley (1640x820): East Bank Civic Centre protected, facing WEST across THREE bridges!
  const width = 1640;
  const height = 820;
  const buildings = [
    // Wide River Lagan channel sliced by 3 crossings:
    // North Road Bridge (y:165..335), Central Footbridge (y:455..545), Southern Lock Gate (y:675..745)
    { x: 670, y: 0, w: 280, h: 165, label: 'RIVER LAGAN', roofType: 'water' },
    { x: 670, y: 335, w: 280, h: 120, roofType: 'water' },
    { x: 670, y: 545, w: 280, h: 130, label: 'TIDAL WEIR', roofType: 'water' },
    { x: 670, y: 745, w: 280, h: 75, roofType: 'water' },
    // West Bank urban wharf framing West/North/South dispersal routes
    { x: 0, y: 0, w: 325, h: 160, label: 'CUSTOMS WHARF', roofType: 'slate' },
    { x: 0, y: 665, w: 325, h: 155, label: 'WEST MILL', roofType: 'concrete' },
    // East Bank Civic Quarter (defended!)
    { x: 1220, y: 0, w: 420, h: 145, label: 'LAGANSIDE OFFICES', roofType: 'concrete' },
    { x: 1220, y: 675, w: 420, h: 145, label: 'RIVERSIDE HALL', roofType: 'slate' },
    { x: 1545, y: 145, w: 95, h: 530, label: 'EAST QUAY CIVIC', roofType: 'civic' },
  ];

  const props = [
    // Roadworks narrowing the north bridge carriageway shoulder
    { type: 'roadworks', x: 755, y: 180, w: 96, h: 28 },
    // Parked PSNI response vehicles on the East Quay
    { type: 'car', x: 1375, y: 180, w: 54, h: 25, angle: Math.PI, color: '#1e3a5f', police: true },
    { type: 'car', x: 1375, y: 615, w: 54, h: 25, angle: Math.PI, color: '#1e3a5f', police: true },
    // Civilian vehicles stranded on the West Embankment
    { type: 'car', x: 430, y: 215, w: 52, h: 25, angle: 0.08, color: '#475569' },
    { type: 'planter', x: 525, y: 400, w: 72, h: 24 },
  ];

  const sidewalks = [
    // Bridge parapets & footbridge decking
    { x: 670, y: 165, w: 280, h: 16 },
    { x: 670, y: 319, w: 280, h: 16 },
    { x: 670, y: 455, w: 280, h: 90, isPlaza: true },
    { x: 670, y: 675, w: 280, h: 70, isPlaza: true },
    // East & West riverside embankments
    { x: 632, y: 0, w: 38, h: 820 },
    { x: 950, y: 0, w: 38, h: 820 },
    { x: 1490, y: 145, w: 55, h: 530 },
  ];

  const crosswalks = [
    { x: 580, y: 185, w: 38, h: 132, vertical: true },
    { x: 1005, y: 185, w: 38, h: 132, vertical: true },
  ];

  const laneLines = [
    { x1: 0, y1: 255, x2: 1490, y2: 255, dashed: true },
    { x1: 0, y1: 420, x2: 632, y2: 420 },
  ];

  const protectedZones = [
    { x: 1435, y: 205, w: 105, h: 410, label: 'EAST CIVIC STEPS' },
  ];

  const exits = [
    { id: 'west_north', x: 335, y: 0, w: 285, h: 42, dirX: 0, dirY: -1, label: 'WEST QUAY N' },
    { id: 'west_south', x: 335, y: 778, w: 285, h: 42, dirX: 0, dirY: 1, label: 'WEST QUAY S' },
    { id: 'west_road', x: 0, y: 175, w: 46, h: 475, dirX: -1, dirY: 0, label: 'WEST ARTERIAL' },
  ];

  const sandboxSpawns = [
    { x: 1090, y: 255, angle: Math.PI },
    { x: 1090, y: 500, angle: Math.PI },
    { x: 1265, y: 410, angle: Math.PI },
    { x: 1255, y: 255, angle: Math.PI },
    { x: 1125, y: 695, angle: Math.PI },
  ];

  const streetlamps = [
    { x: 650, y: 158 }, { x: 810, y: 172 }, { x: 968, y: 158 },
    { x: 650, y: 342 }, { x: 810, y: 326 }, { x: 968, y: 342 },
    { x: 650, y: 452 }, { x: 968, y: 452 }, { x: 650, y: 672 }, { x: 968, y: 672 },
    { x: 1320, y: 160 }, { x: 1320, y: 660 },
  ];

  const roadDetails = [
    { type: 'arrow', x: 810, y: 230, angle: Math.PI },
    { type: 'arrow', x: 810, y: 280, angle: 0 },
    { type: 'manhole', x: 1170, y: 410 },
    { type: 'manhole', x: 380, y: 410 },
  ];

  const hazards = [
    // Burst water main flooding west bridge approach (slows crowds & douses petrol bombs)
    { type: 'flood_water', x: 540, y: 270, r: 58 },
    { type: 'flood_water', x: 555, y: 540, r: 46 },
  ];

  return finalizeMap({
    id: 'river_bridge',
    name: 'Lagan Crossing',
    width, height, buildings, props, sidewalks, crosswalks, laneLines,
    protectedZones, exits, sandboxSpawns, streetlamps, roadDetails, hazards,
  });
}

function createRailConcourseMap() {
  // Wide southbound rail terminus & bus interchange (1560x940): Railway tracks & stationary trains seal SOUTH edge!
  const width = 1560;
  const height = 940;
  const buildings = [
    // Horizontal sunken commuter railway tracks & platforms along SOUTH edge
    { x: 0, y: 815, w: 1560, h: 125, label: 'RAILWAY PLATFORMS', roofType: 'rail' },
    // West & East station wings framing side busway exits
    { x: 0, y: 0, w: 280, h: 315, label: 'STATION HOTEL', roofType: 'slate' },
    { x: 0, y: 505, w: 280, h: 310, label: 'TICKET HALL W', roofType: 'civic' },
    { x: 1280, y: 0, w: 280, h: 315, label: 'PARCEL DEPOT', roofType: 'concrete' },
    { x: 1280, y: 505, w: 280, h: 310, label: 'SIGNAL HOUSE', roofType: 'civic' },
  ];

  const props = [
    // Stationary commuter train carriages resting right along the South platform face
    { type: 'train', x: 295, y: 782, w: 320, h: 30, color: '#0284c7' },
    { type: 'train', x: 945, y: 782, w: 320, h: 30, color: '#0284c7' },
    // Stranded metro buses angled/staggered across the interchange bays
    { type: 'bus', x: 380, y: 385, w: 96, h: 30, angle: 0, color: '#1d4ed8' },
    { type: 'bus', x: 590, y: 455, w: 96, h: 30, angle: 0, color: '#b91c1c' },
    { type: 'bus', x: 875, y: 455, w: 96, h: 30, angle: 0, color: '#1d4ed8' },
    { type: 'bus', x: 1085, y: 385, w: 96, h: 30, angle: 0, color: '#b91c1c' },
    { type: 'bus', x: 730, y: 270, w: 96, h: 30, angle: 0, color: '#1d4ed8' },
    // Glass concourse ticket kiosks & roadworks
    { type: 'kiosk', x: 748, y: 560, w: 64, h: 42 },
    { type: 'roadworks', x: 425, y: 235, w: 82, h: 36 },
    // PSNI vehicles staged at concourse wings
    { type: 'car', x: 320, y: 695, w: 54, h: 25, angle: 0, color: '#1e3a5f', police: true },
    { type: 'car', x: 1186, y: 695, w: 54, h: 25, angle: 0, color: '#1e3a5f', police: true },
  ];

  const sidewalks = [
    // South ticket concourse apron
    { x: 280, y: 685, w: 1000, h: 130, isPlaza: true },
    { x: 280, y: 0, w: 28, h: 315 },
    { x: 1252, y: 0, w: 28, h: 315 },
  ];

  const crosswalks = [
    { x: 315, y: 620, w: 930, h: 38, vertical: false },
  ];

  const laneLines = [
    { x1: 0, y1: 410, x2: 1560, y2: 410 },
    { x1: 308, y1: 195, x2: 1252, y2: 195, dashed: true },
    { x1: 308, y1: 530, x2: 1252, y2: 530, dashed: true },
  ];

  const protectedZones = [
    { x: 430, y: 698, w: 700, h: 80, label: 'TICKET BARRIERS & PLATFORMS' },
  ];

  const exits = [
    { id: 'north_main', x: 320, y: 0, w: 920, h: 44, dirX: 0, dirY: -1, label: 'CITY APPROACH N' },
    { id: 'west_busway', x: 0, y: 322, w: 46, h: 176, dirX: -1, dirY: 0, label: 'BUSWAY WEST' },
    { id: 'east_busway', x: 1514, y: 322, w: 46, h: 176, dirX: 1, dirY: 0, label: 'BUSWAY EAST' },
  ];

  const sandboxSpawns = [
    { x: 530, y: 585, angle: -Math.PI * 0.5 },
    { x: 1030, y: 585, angle: -Math.PI * 0.5 },
    { x: 780, y: 635, angle: -Math.PI * 0.5 },
    { x: 640, y: 655, angle: -Math.PI * 0.5 },
    { x: 920, y: 655, angle: -Math.PI * 0.5 },
  ];

  const streetlamps = [
    { x: 294, y: 155 }, { x: 294, y: 525 }, { x: 1266, y: 155 }, { x: 1266, y: 525 },
    { x: 560, y: 695 }, { x: 780, y: 695 }, { x: 1000, y: 695 },
  ];

  const roadDetails = [
    { type: 'arrow', x: 185, y: 410, angle: Math.PI },
    { type: 'arrow', x: 1375, y: 410, angle: 0 },
    { type: 'manhole', x: 780, y: 410 },
  ];

  const hazards = [
    { type: 'rubble', x: 1020, y: 290, r: 46 },
  ];

  return finalizeMap({
    id: 'rail_concourse',
    name: 'Central Station Concourse',
    width, height, buildings, props, sidewalks, crosswalks, laneLines,
    protectedZones, exits, sandboxSpawns, streetlamps, roadDetails, hazards,
  });
}

function createStadiumApproachMap() {
  // Tall matchday stadium fan apron (1220x1080): Pitch & Main Stand seal NORTH edge, facing SOUTH!
  const width = 1220;
  const height = 1080;
  const buildings = [
    // Stadium pitch & Main Stand across the entire North edge
    { x: 0, y: 0, w: 1220, h: 82, label: 'STADIUM PITCH', roofType: 'turf' },
    { x: 0, y: 82, w: 1220, h: 56, label: 'MAIN STAND', roofType: 'civic' },
    // West & East stands/coach parks framing flank exits
    { x: 0, y: 138, w: 165, h: 350, label: 'WEST STAND', roofType: 'concrete' },
    { x: 0, y: 700, w: 165, h: 380, label: 'COACH PARK W', roofType: 'slate' },
    { x: 1055, y: 138, w: 165, h: 350, label: 'EAST STAND', roofType: 'concrete' },
    { x: 1055, y: 700, w: 165, h: 380, label: 'COACH PARK E', roofType: 'slate' },
  ];

  const props = [
    // Steel crush-barrier chicanes & turnstile kiosks channelling supporters
    { type: 'barrier', x: 245, y: 455, w: 145, h: 16 },
    { type: 'barrier', x: 830, y: 455, w: 145, h: 16 },
    { type: 'barrier', x: 430, y: 545, w: 115, h: 16 },
    { type: 'barrier', x: 675, y: 545, w: 115, h: 16 },
    { type: 'kiosk', x: 210, y: 270, w: 56, h: 38 },
    { type: 'kiosk', x: 954, y: 270, w: 56, h: 38 },
    // Parked away supporter coaches on South flanks
    { type: 'bus', x: 205, y: 755, w: 30, h: 102, angle: 0, color: '#1d4ed8' },
    { type: 'bus', x: 985, y: 755, w: 30, h: 102, angle: 0, color: '#b91c1c' },
    // PSNI patrol vehicles near Main Stand gates
    { type: 'car', x: 215, y: 175, w: 54, h: 25, angle: Math.PI * 0.5, color: '#1e3a5f', police: true },
    { type: 'car', x: 951, y: 175, w: 54, h: 25, angle: Math.PI * 0.5, color: '#1e3a5f', police: true },
  ];

  const sidewalks = [
    // Concrete stadium turnstile apron
    { x: 165, y: 138, w: 890, h: 430, isPlaza: true },
  ];

  const crosswalks = [
    { x: 200, y: 585, w: 820, h: 36, vertical: false },
  ];

  const laneLines = [
    { x1: 610, y1: 625, x2: 610, y2: 1080 },
    { x1: 0, y1: 595, x2: 165, y2: 595, dashed: true },
    { x1: 1055, y1: 595, x2: 1220, y2: 595, dashed: true },
  ];

  const protectedZones = [
    { x: 280, y: 146, w: 660, h: 92, label: 'MAIN STAND TURNSTILES' },
  ];

  const exits = [
    { id: 'west_coach', x: 0, y: 495, w: 46, h: 198, dirX: -1, dirY: 0, label: 'COACH EXIT W' },
    { id: 'east_coach', x: 1174, y: 495, w: 46, h: 198, dirX: 1, dirY: 0, label: 'COACH EXIT E' },
    { id: 'south_rd', x: 185, y: 1034, w: 850, h: 46, dirX: 0, dirY: 1, label: 'STADIUM WAY S' },
  ];

  const sandboxSpawns = [
    { x: 390, y: 375, angle: Math.PI * 0.5 },
    { x: 830, y: 375, angle: Math.PI * 0.5 },
    { x: 470, y: 290, angle: Math.PI * 0.5 },
    { x: 610, y: 315, angle: Math.PI * 0.5 },
    { x: 750, y: 290, angle: Math.PI * 0.5 },
  ];

  const streetlamps = [
    { x: 182, y: 245 }, { x: 182, y: 455 }, { x: 1038, y: 245 }, { x: 1038, y: 455 },
    { x: 182, y: 740 }, { x: 1038, y: 740 }, { x: 610, y: 475 },
  ];

  const roadDetails = [
    { type: 'arrow', x: 475, y: 865, angle: -Math.PI * 0.5 },
    { type: 'arrow', x: 745, y: 865, angle: Math.PI * 0.5 },
    { type: 'manhole', x: 610, y: 725 },
  ];

  const hazards = [
    // Broken bottles & fan debris near south turnstile choke
    { type: 'rubble', x: 430, y: 690, r: 44 },
    { type: 'rubble', x: 790, y: 690, r: 44 },
  ];

  return finalizeMap({
    id: 'stadium_approach',
    name: 'Matchday Turnstiles',
    width, height, buildings, props, sidewalks, crosswalks, laneLines,
    protectedZones, exits, sandboxSpawns, streetlamps, roadDetails, hazards,
  });
}

function createHarbourQuaysMap() {
  // L-shaped dockside peninsula (1680x920): Deep harbour water seals BOTH North AND West edges!
  const width = 1680;
  const height = 920;
  const buildings = [
    // Open harbour channel wrapping North & West edges (true peninsula — no North or West exits!)
    { x: 0, y: 0, w: 1680, h: 145, label: 'VICTORIA CHANNEL · HARBOUR QUAY', roofType: 'water' },
    { x: 0, y: 145, w: 145, h: 420, label: 'WEST BASIN', roofType: 'water' },
    // South-West Ferry & Customs Terminal
    { x: 0, y: 565, w: 185, h: 355, label: 'FERRY TERMINAL', roofType: 'civic' },
    // South dockland transit sheds framing two wide South exits
    { x: 185, y: 785, w: 420, h: 135, label: 'TRANSIT SHED A', roofType: 'concrete' },
    { x: 830, y: 785, w: 325, h: 135, label: 'BONDED STORE', roofType: 'slate' },
    { x: 1380, y: 785, w: 300, h: 135, label: 'PORT GATEHOUSE', roofType: 'concrete' },
    // Stacked multi-colour freight shipping containers forming asymmetrical dockside alleys
    { x: 640, y: 240, w: 132, h: 46, label: 'FREIGHT', roofType: 'container', color: '#991b1b' },
    { x: 640, y: 455, w: 132, h: 46, label: 'CARGO', roofType: 'container', color: '#1e40af' },
    { x: 920, y: 315, w: 48, h: 135, roofType: 'container', color: '#065f46' },
    { x: 935, y: 565, w: 138, h: 46, label: 'PORT', roofType: 'container', color: '#92400e' },
    { x: 1175, y: 235, w: 134, h: 46, label: 'DOCKS', roofType: 'container', color: '#1e3a8a' },
    { x: 1210, y: 435, w: 48, h: 135, roofType: 'container', color: '#7c2d12' },
    { x: 1410, y: 310, w: 124, h: 46, label: 'EXPORT', roofType: 'container', color: '#065f46' },
  ];

  const props = [
    // Yellow dockside gantry crane bases along the North quay rail
    { type: 'crane', x: 350, y: 170, w: 58, h: 36 },
    { type: 'crane', x: 880, y: 170, w: 58, h: 36 },
    { type: 'crane', x: 1410, y: 170, w: 58, h: 36 },
    // Parked articulated freight lorries
    { type: 'lorry', x: 650, y: 670, w: 122, h: 32, angle: 0, color: '#64748b', cabColor: '#0f172a' },
    { type: 'lorry', x: 1095, y: 660, w: 122, h: 32, angle: 0, color: '#475569', cabColor: '#1e293b' },
    // Quay edge safety barriers & PSNI cars
    { type: 'barrier', x: 520, y: 158, w: 115, h: 12 },
    { type: 'barrier', x: 1040, y: 158, w: 115, h: 12 },
    { type: 'car', x: 255, y: 445, w: 54, h: 25, angle: 0, color: '#1e3a5f', police: true },
    { type: 'car', x: 255, y: 730, w: 54, h: 25, angle: 0, color: '#1e3a5f', police: true },
  ];

  const sidewalks = [
    { x: 145, y: 145, w: 1535, h: 28 },
    { x: 145, y: 173, w: 28, h: 392 },
    { x: 185, y: 758, w: 420, h: 27 },
    { x: 830, y: 758, w: 325, h: 27 },
  ];

  const crosswalks = [
    { x: 465, y: 245, w: 38, h: 495, vertical: true },
  ];

  const laneLines = [
    { x1: 215, y1: 390, x2: 1680, y2: 390, dashed: true },
    { x1: 215, y1: 635, x2: 1680, y2: 635, dashed: true },
  ];

  const protectedZones = [
    { x: 192, y: 540, w: 128, h: 212, label: 'CUSTOMS & FERRY GATE' },
  ];

  const exits = [
    { id: 'south_1', x: 615, y: 874, w: 210, h: 46, dirX: 0, dirY: 1, label: 'DOCK EXIT S-1' },
    { id: 'south_2', x: 1165, y: 874, w: 210, h: 46, dirX: 0, dirY: 1, label: 'DOCK EXIT S-2' },
    { id: 'east', x: 1634, y: 185, w: 46, h: 585, dirX: 1, dirY: 0, label: 'QUAY ROAD EAST' },
  ];

  const sandboxSpawns = [
    { x: 525, y: 415, angle: 0 },
    { x: 530, y: 640, angle: -0.35 },
    { x: 375, y: 585, angle: 0 },
    { x: 375, y: 395, angle: 0 },
    { x: 375, y: 705, angle: -0.25 },
  ];

  const streetlamps = [
    { x: 310, y: 160 }, { x: 750, y: 160 }, { x: 1180, y: 160 }, { x: 1560, y: 160 },
    { x: 380, y: 770 }, { x: 920, y: 770 }, { x: 1460, y: 770 },
  ];

  const roadDetails = [
    { type: 'manhole', x: 560, y: 560 },
    { type: 'manhole', x: 1090, y: 390 },
    { type: 'arrow', x: 1525, y: 495, angle: 0 },
    { type: 'arrow', x: 720, y: 820, angle: Math.PI * 0.5 },
  ];

  const hazards = [
    // Ruptured lorry diesel slick across the central freight lane
    { type: 'fuel_spill', x: 825, y: 430, r: 54 },
  ];

  return finalizeMap({
    id: 'harbour_quays',
    name: 'Harbour Container Quays',
    width, height, buildings, props, sidewalks, crosswalks, laneLines,
    protectedZones, exits, sandboxSpawns, streetlamps, roadDetails, hazards,
  });
}

function createInterfaceJunctionMap() {
  // Horizontal Concrete Peace Wall dividing NORTH residential estate from SOUTH arterial road (1500x960)
  const width = 1500;
  const height = 960;
  const buildings = [
    // Horizontal concrete interface wall with 3 asymmetrical openings:
    // West Vehicle Gate (x:300..480), Central Pedestrian Alley (x:695..805), East Junction Gate (x:1020..1200)
    { x: 0, y: 455, w: 300, h: 40, label: 'INTERFACE WALL W', roofType: 'wall' },
    { x: 480, y: 455, w: 215, h: 40, roofType: 'wall' },
    { x: 805, y: 455, w: 215, h: 40, roofType: 'wall' },
    { x: 1200, y: 455, w: 300, h: 40, label: 'INTERFACE WALL E', roofType: 'wall' },
    // North residential terraces enclosing the defended estate
    { x: 0, y: 0, w: 410, h: 175, label: 'TERRACE WEST', roofType: 'slate' },
    { x: 410, y: 0, w: 680, h: 100, label: 'RESIDENTIAL AVENUE', roofType: 'civic' },
    { x: 1090, y: 0, w: 410, h: 175, label: 'TERRACE EAST', roofType: 'slate' },
    // South arterial corner blocks framing 5 dispersal routes (West, East, South-1, South-2, South-3)
    { x: 0, y: 815, w: 295, h: 145, label: 'CORNER SHOPS', roofType: 'concrete' },
    { x: 525, y: 815, w: 450, h: 145, label: 'OLD MILL BLOCK', roofType: 'slate' },
    { x: 1205, y: 815, w: 295, h: 145, label: 'DEPOT YARD', roofType: 'concrete' },
  ];

  const props = [
    // Improvised rioter wooden/tyre barricades south of the wall
    { type: 'barricade', x: 560, y: 565, w: 105, h: 20 },
    { type: 'barricade', x: 855, y: 565, w: 105, h: 20 },
    // Gate bollard barriers on north lip
    { type: 'barrier', x: 302, y: 432, w: 22, h: 16 },
    { type: 'barrier', x: 456, y: 432, w: 22, h: 16 },
    { type: 'barrier', x: 1022, y: 432, w: 22, h: 16 },
    { type: 'barrier', x: 1176, y: 432, w: 22, h: 16 },
    // PSNI patrol vehicles on residential side + parked civilian cars south
    { type: 'car', x: 250, y: 235, w: 54, h: 25, angle: 0, color: '#1e3a5f', police: true },
    { type: 'car', x: 1196, y: 235, w: 54, h: 25, angle: Math.PI, color: '#1e3a5f', police: true },
    { type: 'car', x: 210, y: 740, w: 52, h: 25, angle: 0.1, color: '#475569' },
    { type: 'car', x: 1235, y: 740, w: 52, h: 25, angle: -0.08, color: '#334155' },
  ];

  const sidewalks = [
    { x: 0, y: 175, w: 410, h: 24 },
    { x: 410, y: 100, w: 680, h: 30 },
    { x: 1090, y: 175, w: 410, h: 24 },
    { x: 0, y: 790, w: 295, h: 25 },
    { x: 525, y: 790, w: 450, h: 25 },
    { x: 1205, y: 790, w: 295, h: 25 },
  ];

  const crosswalks = [
    { x: 315, y: 405, w: 150, h: 36, vertical: false },
    { x: 1035, y: 405, w: 150, h: 36, vertical: false },
  ];

  const laneLines = [
    { x1: 0, y1: 665, x2: 1500, y2: 665 },
    { x1: 390, y1: 195, x2: 390, y2: 960, dashed: true },
    { x1: 1110, y1: 195, x2: 1110, y2: 960, dashed: true },
  ];

  const protectedZones = [
    { x: 430, y: 110, w: 640, h: 115, label: 'NORTH RESIDENTIAL ESTATE' },
  ];

  const exits = [
    { id: 'west_arterial', x: 0, y: 505, w: 46, h: 280, dirX: -1, dirY: 0, label: 'WEST ARTERIAL' },
    { id: 'east_arterial', x: 1454, y: 505, w: 46, h: 280, dirX: 1, dirY: 0, label: 'EAST ARTERIAL' },
    { id: 'south_1', x: 305, y: 916, w: 215, h: 44, dirX: 0, dirY: 1, label: 'MILL ROAD S' },
    { id: 'south_2', x: 985, y: 916, w: 215, h: 44, dirX: 0, dirY: 1, label: 'DEPOT ROAD S' },
  ];

  const sandboxSpawns = [
    { x: 390, y: 370, angle: Math.PI * 0.5 },
    { x: 1110, y: 370, angle: Math.PI * 0.5 },
    { x: 750, y: 365, angle: Math.PI * 0.5 },
    { x: 560, y: 315, angle: Math.PI * 0.5 },
    { x: 935, y: 335, angle: Math.PI * 0.5 },
  ];

  const streetlamps = [
    { x: 280, y: 442 }, { x: 505, y: 442 }, { x: 1000, y: 442 }, { x: 1225, y: 442 },
    { x: 280, y: 510 }, { x: 750, y: 510 }, { x: 1225, y: 510 },
    { x: 240, y: 780 }, { x: 750, y: 780 }, { x: 1260, y: 780 },
  ];

  const roadDetails = [
    { type: 'arrow', x: 165, y: 615, angle: Math.PI },
    { type: 'arrow', x: 1335, y: 615, angle: 0 },
    { type: 'manhole', x: 750, y: 665 },
  ];

  const hazards = [
    { type: 'rubble', x: 750, y: 560, r: 46 },
    { type: 'fuel_spill', x: 1110, y: 615, r: 48 },
  ];

  return finalizeMap({
    id: 'interface_junction',
    name: 'Interface Flashpoint',
    width, height, buildings, props, sidewalks, crosswalks, laneLines,
    protectedZones, exits, sandboxSpawns, streetlamps, roadDetails, hazards,
  });
}

function createRoundaboutMap() {
  // Massive 360° Five-Spoke Radial Roundabout (1360x1160): Protected Civic Pavilion sits RIGHT IN THE CENTRE!
  const width = 1360;
  const height = 1160;
  const buildings = [
    // Five outer corner blocks carving 5 wide radial arterial spokes:
    // North (x:545..815), East (y:445..715), South-East (x:865..1125), South-West (x:235..495), West (y:445..715)
    { x: 0, y: 0, w: 545, h: 445, label: 'CIVIC ANNEX NW', roofType: 'slate' },
    { x: 815, y: 0, w: 545, h: 445, label: 'NORTHERN BANK NE', roofType: 'concrete' },
    { x: 0, y: 715, w: 235, h: 445, label: 'FIRE STATION W', roofType: 'concrete' },
    { x: 495, y: 945, w: 370, h: 215, label: 'EXCHANGE SOUTH', roofType: 'slate' },
    { x: 1125, y: 715, w: 235, h: 445, label: 'CUSTOMS BLOCK E', roofType: 'slate' },
  ];

  const props = [
    // Central stone cenotaph pedestal inside the ring — leaves wide plaza apron around it
    { type: 'monument', x: 680, y: 580, r: 40 },
    // Four curved-ring traffic divider planters framing the circular hub
    { type: 'planter', x: 445, y: 455, w: 68, h: 22 },
    { type: 'planter', x: 847, y: 455, w: 68, h: 22 },
    { type: 'planter', x: 445, y: 695, w: 68, h: 22 },
    { type: 'planter', x: 847, y: 695, w: 68, h: 22 },
    // Stranded bus on the East arterial & roadworks on the West spoke
    { type: 'bus', x: 1095, y: 465, w: 92, h: 28, angle: 0, color: '#1d4ed8' },
    { type: 'roadworks', x: 165, y: 545, w: 72, h: 42 },
    // PSNI command vehicles parked right by the central Civic Pavilion
    { type: 'car', x: 615, y: 515, w: 48, h: 22, angle: -0.4, color: '#1e3a5f', police: true },
    { type: 'car', x: 705, y: 630, w: 48, h: 22, angle: 0.4, color: '#1e3a5f', police: true },
  ];

  const sidewalks = [
    // Central circular/square Civic Pavilion plaza at the heart of the junction
    { x: 575, y: 485, w: 210, h: 190, isPlaza: true },
  ];

  const crosswalks = [
    { x: 565, y: 395, w: 230, h: 36, vertical: false },
    { x: 965, y: 475, w: 36, h: 210, vertical: true },
    { x: 355, y: 475, w: 36, h: 210, vertical: true },
  ];

  const laneLines = [
    { x1: 680, y1: 0, x2: 680, y2: 390 },
    { x1: 0, y1: 580, x2: 350, y2: 580 },
    { x1: 1005, y1: 580, x2: 1360, y2: 580 },
    { x1: 365, y1: 810, x2: 365, y2: 1160, dashed: true },
    { x1: 995, y1: 810, x2: 995, y2: 1160, dashed: true },
  ];

  const protectedZones = [
    { x: 590, y: 500, w: 180, h: 160, label: 'CIVIC PAVILION' },
  ];

  const exits = [
    { id: 'north', x: 555, y: 0, w: 250, h: 44, dirX: 0, dirY: -1, label: 'NORTH ARTERIAL' },
    { id: 'east', x: 1314, y: 455, w: 46, h: 250, dirX: 1, dirY: 0, label: 'EAST ARTERIAL' },
    { id: 'west', x: 0, y: 455, w: 46, h: 250, dirX: -1, dirY: 0, label: 'WEST ARTERIAL' },
    { id: 'south_w', x: 245, y: 1114, w: 240, h: 46, dirX: 0, dirY: 1, label: 'SW ARTERIAL' },
    { id: 'south_e', x: 875, y: 1114, w: 240, h: 46, dirX: 0, dirY: 1, label: 'SE ARTERIAL' },
  ];

  const sandboxSpawns = [
    { x: 825, y: 540, angle: 0 },
    { x: 680, y: 775, angle: Math.PI * 0.5 },
    { x: 680, y: 435, angle: -Math.PI * 0.5 },
    { x: 530, y: 580, angle: Math.PI },
    { x: 810, y: 695, angle: 0.55 },
  ];

  const streetlamps = [
    { x: 560, y: 460 }, { x: 800, y: 460 }, { x: 560, y: 700 }, { x: 800, y: 700 },
    { x: 560, y: 215 }, { x: 800, y: 215 }, { x: 255, y: 460 }, { x: 1105, y: 460 },
    { x: 255, y: 700 }, { x: 1105, y: 700 }, { x: 485, y: 940 }, { x: 875, y: 940 },
  ];

  const roadDetails = [
    { type: 'arrow', x: 680, y: 315, angle: -Math.PI * 0.5 },
    { type: 'arrow', x: 1090, y: 580, angle: 0 },
    { type: 'arrow', x: 280, y: 580, angle: Math.PI },
    { type: 'manhole', x: 495, y: 810 },
    { type: 'manhole', x: 865, y: 810 },
  ];

  const hazards = [
    { type: 'rubble', x: 935, y: 635, r: 48 },
  ];

  return finalizeMap({
    id: 'roundabout',
    name: 'Five-Points Roundabout',
    width, height, buildings, props, sidewalks, crosswalks, laneLines,
    protectedZones, exits, sandboxSpawns, streetlamps, roadDetails, hazards,
  });
}

function createIndustrialEstateMap() {
  // Sprawling heavy-industrial logistics estate (1740x980): Defend FAR EAST Fuel & Plant Depot facing WEST!
  const width = 1740;
  const height = 980;
  const buildings = [
    // Far East Fuel & Plant Depot protected compound
    { x: 1630, y: 170, w: 110, h: 640, label: 'FUEL & PLANT DEPOT', roofType: 'civic' },
    // North & South warehouse bays framing 4 side freight exits + West ring road
    { x: 0, y: 0, w: 300, h: 170, label: 'SECURITY LODGE', roofType: 'concrete' },
    { x: 525, y: 0, w: 435, h: 170, label: 'LOGISTICS BAY N', roofType: 'slate' },
    { x: 1175, y: 0, w: 565, h: 170, label: 'DISTRIBUTION HUB', roofType: 'concrete' },
    { x: 0, y: 810, w: 300, h: 170, label: 'WEIGHBRIDGE', roofType: 'slate' },
    { x: 525, y: 810, w: 435, h: 170, label: 'PLANT HIRE YARD', roofType: 'concrete' },
    { x: 1175, y: 810, w: 565, h: 170, label: 'COLD STORAGE', roofType: 'slate' },
    // Concrete central weighbridge island splitting the loading apron
    { x: 1030, y: 450, w: 115, h: 80, label: 'GATEHOUSE', roofType: 'concrete' },
  ];

  const props = [
    // Articulated fuel tankers & freight lorries parked in the loading bays
    { type: 'lorry', x: 1140, y: 205, w: 132, h: 32, angle: 0, color: '#b45309', cabColor: '#0f172a', tanker: true },
    { type: 'lorry', x: 1140, y: 745, w: 132, h: 32, angle: 0, color: '#b45309', cabColor: '#0f172a', tanker: true },
    { type: 'lorry', x: 645, y: 205, w: 126, h: 32, angle: 0, color: '#475569', cabColor: '#1e293b' },
    { type: 'lorry', x: 645, y: 745, w: 126, h: 32, angle: 0, color: '#64748b', cabColor: '#1e293b' },
    // Improvised rioter barricades west of the active fires
    { type: 'barricade', x: 800, y: 280, w: 22, h: 98 },
    { type: 'barricade', x: 800, y: 602, w: 22, h: 98 },
    // PSNI patrol vehicles near the East depot gate
    { type: 'car', x: 1475, y: 215, w: 54, h: 25, angle: Math.PI, color: '#1e3a5f', police: true },
    { type: 'car', x: 1475, y: 740, w: 54, h: 25, angle: Math.PI, color: '#1e3a5f', police: true },
  ];

  const sidewalks = [
    { x: 1175, y: 170, w: 455, h: 22 },
    { x: 1175, y: 788, w: 455, h: 22 },
    { x: 525, y: 170, w: 435, h: 22 },
    { x: 525, y: 788, w: 435, h: 22 },
    { x: 1585, y: 170, w: 45, h: 640 },
  ];

  const crosswalks = [
    { x: 1185, y: 255, w: 40, h: 470, vertical: true },
  ];

  const laneLines = [
    { x1: 0, y1: 490, x2: 1020, y2: 490 },
    { x1: 0, y1: 350, x2: 1580, y2: 350, dashed: true },
    { x1: 0, y1: 630, x2: 1580, y2: 630, dashed: true },
  ];

  const protectedZones = [
    { x: 1515, y: 245, w: 108, h: 490, label: 'DEPOT MAIN GATE' },
  ];

  const exits = [
    { id: 'north_1', x: 310, y: 0, w: 205, h: 44, dirX: 0, dirY: -1, label: 'FREIGHT EXIT NW' },
    { id: 'north_2', x: 970, y: 0, w: 195, h: 44, dirX: 0, dirY: -1, label: 'ESTATE RD N' },
    { id: 'south_1', x: 310, y: 936, w: 205, h: 44, dirX: 0, dirY: 1, label: 'FREIGHT EXIT SW' },
    { id: 'south_2', x: 970, y: 936, w: 195, h: 44, dirX: 0, dirY: 1, label: 'ESTATE RD S' },
    { id: 'west', x: 0, y: 195, w: 46, h: 590, dirX: -1, dirY: 0, label: 'WEST RING RD' },
  ];

  const sandboxSpawns = [
    { x: 1215, y: 315, angle: Math.PI },
    { x: 1215, y: 665, angle: Math.PI },
    { x: 1385, y: 490, angle: Math.PI },
    { x: 1320, y: 385, angle: Math.PI },
    { x: 1320, y: 595, angle: Math.PI },
  ];

  const streetlamps = [
    { x: 260, y: 185 }, { x: 640, y: 185 }, { x: 960, y: 185 }, { x: 1340, y: 185 }, { x: 1560, y: 185 },
    { x: 260, y: 795 }, { x: 640, y: 795 }, { x: 960, y: 795 }, { x: 1340, y: 795 }, { x: 1560, y: 795 },
  ];

  const roadDetails = [
    { type: 'manhole', x: 560, y: 490 },
    { type: 'manhole', x: 1280, y: 490 },
    { type: 'arrow', x: 245, y: 350, angle: Math.PI },
    { type: 'arrow', x: 245, y: 630, angle: 0 },
  ];

  const hazards = [
    // Volatile diesel slicks leaked from tankers (wash away with twin Water Cannons before petrol bombs ignite them!)
    { type: 'fuel_spill', x: 1090, y: 345, r: 54 },
    { type: 'fuel_spill', x: 1090, y: 635, r: 54 },
    { type: 'fuel_spill', x: 745, y: 490, r: 50 },
  ];

  return finalizeMap({
    id: 'industrial_estate',
    name: 'Depot Blockade',
    width, height, buildings, props, sidewalks, crosswalks, laneLines,
    protectedZones, exits, sandboxSpawns, streetlamps, roadDetails, hazards,
  });
}

function createCathedralQuarterMap() {
  // Grand labyrinthine historic quarter (1600x1120): SOUTH-WEST Corner Cathedral Steps defended against 4-axis nocturnal surge!
  const width = 1600;
  const height = 1120;
  const buildings = [
    // St Anne's Cathedral anchoring the South-West corner
    { x: 0, y: 665, w: 120, h: 455, label: 'CATHEDRAL WEST', roofType: 'civic' },
    { x: 120, y: 1015, w: 465, h: 105, label: 'CATHEDRAL NAVE', roofType: 'civic' },
    // Outer historic Victorian blocks framing 6 narrow cobbled exit lanes
    { x: 0, y: 0, w: 280, h: 465, label: 'ASSEMBLY ROOMS', roofType: 'slate' },
    { x: 645, y: 0, w: 275, h: 245, label: 'OLD EXCHANGE', roofType: 'concrete' },
    { x: 1365, y: 0, w: 235, h: 230, label: 'PRINTWORKS', roofType: 'slate' },
    { x: 1365, y: 445, w: 235, h: 215, label: 'MERCHANT HALL', roofType: 'concrete' },
    { x: 1365, y: 885, w: 235, h: 235, label: 'CUSTOM HOUSE', roofType: 'slate' },
    { x: 830, y: 950, w: 285, h: 170, label: 'ST ANNE ROW', roofType: 'concrete' },
    // Inner quarter island blocks forming authentic cobbled cross-lanes
    { x: 645, y: 445, w: 215, h: 195, label: 'WRITERS BLOCK', roofType: 'slate' },
    { x: 1055, y: 445, w: 145, h: 125, label: 'COBBLE ARCADE', roofType: 'concrete' },
  ];

  const props = [
    // Historic cobbled square fountain & market cross monument
    { type: 'fountain', x: 435, y: 455, r: 44 },
    { type: 'monument', x: 960, y: 745, r: 34 },
    // Roadworks pit choking Hill Street & improvised rioter barricades
    { type: 'roadworks', x: 685, y: 315, w: 86, h: 36 },
    { type: 'barricade', x: 565, y: 430, w: 20, h: 86 },
    { type: 'barricade', x: 915, y: 605, w: 94, h: 20 },
    // Planters & PSNI command vehicles near Cathedral Steps
    { type: 'planter', x: 265, y: 665, w: 72, h: 22 },
    { type: 'car', x: 165, y: 755, w: 54, h: 25, angle: -0.6, color: '#1e3a5f', police: true },
    { type: 'car', x: 285, y: 955, w: 54, h: 25, angle: 0, color: '#1e3a5f', police: true },
    { type: 'car', x: 1225, y: 270, w: 52, h: 25, angle: 0.12, color: '#334155' },
  ];

  const sidewalks = [
    // Historic cobbled Cathedral Square & Writers Square paving
    { x: 120, y: 665, w: 525, h: 350, isPlaza: true },
    { x: 280, y: 345, w: 365, h: 320, isPlaza: true },
  ];

  const crosswalks = [
    { x: 310, y: 630, w: 280, h: 36, vertical: false },
    { x: 645, y: 705, w: 36, h: 235, vertical: true },
  ];

  const laneLines = [
    { x1: 285, y1: 245, x2: 1360, y2: 245, dashed: true },
    { x1: 650, y1: 790, x2: 1600, y2: 790, dashed: true },
    { x1: 455, y1: 0, x2: 455, y2: 340, dashed: true },
  ];

  const protectedZones = [
    { x: 128, y: 815, w: 225, h: 192, label: 'CATHEDRAL STEPS' },
  ];

  const exits = [
    { id: 'north_1', x: 290, y: 0, w: 345, h: 44, dirX: 0, dirY: -1, label: 'DONEGALL ST N' },
    { id: 'north_2', x: 930, y: 0, w: 425, h: 44, dirX: 0, dirY: -1, label: 'HILL ST NORTH' },
    { id: 'east_1', x: 1554, y: 240, w: 46, h: 195, dirX: 1, dirY: 0, label: 'TALBOT ST' },
    { id: 'east_2', x: 1554, y: 670, w: 46, h: 205, dirX: 1, dirY: 0, label: 'WARING ST E' },
    { id: 'south_1', x: 600, y: 1074, w: 220, h: 46, dirX: 0, dirY: 1, label: 'ROYAL AVE S' },
    { id: 'south_2', x: 1125, y: 1074, w: 230, h: 46, dirX: 0, dirY: 1, label: 'CUSTOM SQ S' },
  ];

  const sandboxSpawns = [
    { x: 425, y: 690, angle: -Math.PI * 0.5 },
    { x: 645, y: 855, angle: 0 },
    { x: 355, y: 815, angle: -0.78 },
    { x: 485, y: 935, angle: -0.55 },
    { x: 515, y: 795, angle: -0.72 },
  ];

  const streetlamps = [
    { x: 295, y: 345 }, { x: 625, y: 345 }, { x: 945, y: 260 }, { x: 1345, y: 260 },
    { x: 295, y: 660 }, { x: 625, y: 660 }, { x: 945, y: 660 }, { x: 1345, y: 660 },
    { x: 455, y: 990 }, { x: 840, y: 935 }, { x: 1345, y: 895 },
  ];

  const roadDetails = [
    { type: 'manhole', x: 475, y: 245 },
    { type: 'manhole', x: 1215, y: 790 },
    { type: 'arrow', x: 1245, y: 340, angle: 0 },
    { type: 'arrow', x: 1245, y: 775, angle: 0 },
  ];

  const hazards = [
    { type: 'rubble', x: 485, y: 315, r: 46 },
    { type: 'rubble', x: 1080, y: 680, r: 48 },
    { type: 'fuel_spill', x: 945, y: 355, r: 46 },
  ];

  return finalizeMap({
    id: 'cathedral_quarter',
    name: 'Cathedral Quarter',
    width, height, buildings, props, sidewalks, crosswalks, laneLines,
    protectedZones, exits, sandboxSpawns, streetlamps, roadDetails, hazards,
  });
}

function finalizeMap(map) {
  map.streetlamps = map.streetlamps || [];
  map.roadDetails = map.roadDetails || [];
  map.hazards = map.hazards || [];
  // Build unified solid colliders list
  map.rectObstacles = [
    ...map.buildings.map((b) => ({ x: b.x, y: b.y, w: b.w, h: b.h, kind: 'building' })),
    ...map.props
      .filter((p) => !p.r && p.type !== 'fountain' && p.type !== 'roundabout')
      .map((p) => ({ x: p.x, y: p.y, w: p.w, h: p.h, kind: p.type })),
  ];
  map.circleObstacles = map.props
    .filter((p) => p.r || p.type === 'fountain' || p.type === 'roundabout')
    .map((p) => ({ x: p.x, y: p.y, r: p.r, kind: p.type }));

  // Precompute corner-safe BFS flow fields for dispersing crowds (exits) and advancing crowds (protected zones)
  map.flowField = computeExitFlowField(map);
  map.goalFlowField = computeGoalFlowField(map);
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
 * Computes a corner-safe multi-source flow field leading from any open street tile
 * toward a set of target zones (either Escape Exits or Protected Zones).
 */
function computeZoneFlowField(map, zones, isExit = true) {
  const cell = WORLD.CELL_SIZE;
  const cols = Math.ceil(map.width / cell);
  const rows = Math.ceil(map.height / cell);
  const total = cols * rows;

  const blocked = new Uint8Array(total);
  const dist = new Int32Array(total).fill(999999);
  const dirX = new Float32Array(total);
  const dirY = new Float32Array(total);

  // Use crowd collision radius clearance so narrow gaps cannot trap agents
  const clearance = WORLD.CROWD_RADIUS + 1.5;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = c * cell + cell * 0.5;
      const wy = r * cell + cell * 0.5;
      if (isBlocked(map, wx, wy, clearance)) {
        blocked[r * cols + c] = 1;
      }
    }
  }

  // Min-heap Dijkstra (cardinal = 10, corner-safe diagonal = 14) for smooth natural curves around obstacles
  const heapIdx = [];
  const heapCost = [];
  const pushHeap = (idx, cost) => {
    let i = heapIdx.length;
    heapIdx.push(idx);
    heapCost.push(cost);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heapCost[p] <= cost) break;
      heapIdx[i] = heapIdx[p];
      heapCost[i] = heapCost[p];
      i = p;
    }
    heapIdx[i] = idx;
    heapCost[i] = cost;
  };
  const popHeap = () => {
    const topIdx = heapIdx[0];
    const topCost = heapCost[0];
    const lastIdx = heapIdx.pop();
    const lastCost = heapCost.pop();
    if (heapIdx.length > 0) {
      let i = 0;
      const n = heapIdx.length;
      while (true) {
        let s = i;
        const l = i * 2 + 1;
        const r = l + 1;
        if (l < n && heapCost[l] < lastCost) s = l;
        if (r < n && heapCost[r] < (s === i ? lastCost : heapCost[s])) s = r;
        if (s === i) break;
        heapIdx[i] = heapIdx[s];
        heapCost[i] = heapCost[s];
        i = s;
      }
      heapIdx[i] = lastIdx;
      heapCost[i] = lastCost;
    }
    return [topIdx, topCost];
  };

  for (const z of zones || []) {
    const isCircle = z.shape === 'circle';
    const c0 = Math.max(0, Math.floor(z.x / cell));
    const c1 = Math.min(cols - 1, Math.floor((z.x + z.w) / cell));
    const r0 = Math.max(0, Math.floor(z.y / cell));
    const r1 = Math.min(rows - 1, Math.floor((z.y + z.h) / cell));
    const zcx = isCircle ? z.cx : z.x + z.w * 0.5;
    const zcy = isCircle ? z.cy : z.y + z.h * 0.5;
    let seeded = 0;
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const wx = c * cell + cell * 0.5;
        const wy = r * cell + cell * 0.5;
        if (isCircle && Math.hypot(wx - z.cx, wy - z.cy) > z.r + cell * 0.35) continue;
        const idx = r * cols + c;
        if (!blocked[idx] && dist[idx] !== 0) {
          dist[idx] = 0;
          if (isExit) {
            dirX[idx] = z.dirX || 0;
            dirY[idx] = z.dirY || 0;
          } else {
            const dx = zcx - wx;
            const dy = zcy - wy;
            const len = Math.hypot(dx, dy) || 1;
            dirX[idx] = dx / len;
            dirY[idx] = dy / len;
          }
          pushHeap(idx, 0);
          seeded++;
        }
      }
    }
    if (seeded === 0) {
      const cc = Math.max(0, Math.min(cols - 1, Math.floor(zcx / cell)));
      const cr = Math.max(0, Math.min(rows - 1, Math.floor(zcy / cell)));
      const idx = cr * cols + cc;
      blocked[idx] = 0;
      dist[idx] = 0;
      pushHeap(idx, 0);
    }
  }

  const dirs = [
    [1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10],
    [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14],
  ];

  while (heapIdx.length > 0) {
    const [cur, curD] = popHeap();
    if (curD > dist[cur]) continue;
    const cr = Math.floor(cur / cols);
    const cc = cur % cols;

    for (let k = 0; k < dirs.length; k++) {
      const dc = dirs[k][0];
      const dr = dirs[k][1];
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
      const nIdx = nr * cols + nc;
      if (blocked[nIdx]) continue;
      // Never cut diagonally across an obstacle corner!
      if (dc !== 0 && dr !== 0) {
        if (blocked[cr * cols + nc] || blocked[nr * cols + cc]) continue;
      }
      const nd = curD + dirs[k][2];
      if (nd < dist[nIdx]) {
        dist[nIdx] = nd;
        pushHeap(nIdx, nd);
      }
    }
  }

  // Compute smooth corner-safe gradient vector per open cell (and nudge slightly off adjacent walls)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (blocked[idx] || dist[idx] === 0 || dist[idx] >= 999999) continue;

      let bestD = dist[idx];
      let bestDx = 0;
      let bestDy = 0;
      let gradX = 0;
      let gradY = 0;
      let wallPushX = 0;
      let wallPushY = 0;

      for (let k = 0; k < dirs.length; k++) {
        const dc = dirs[k][0];
        const dr = dirs[k][1];
        const nc = c + dc;
        const nr = r + dr;
        if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
        const nIdx = nr * cols + nc;
        if (blocked[nIdx]) {
          if (k < 4) {
            wallPushX -= dc;
            wallPushY -= dr;
          }
          continue;
        }
        // Corner-safe check for diagonal neighbours
        if (dc !== 0 && dr !== 0) {
          if (blocked[r * cols + nc] || blocked[nr * cols + c]) continue;
        }
        const drop = dist[idx] - dist[nIdx];
        if (drop > 0) {
          const stepLen = dc !== 0 && dr !== 0 ? 1.4142 : 1.0;
          const weight = drop / stepLen;
          gradX += (dc / stepLen) * weight;
          gradY += (dr / stepLen) * weight;
        }
        if (dist[nIdx] < bestD) {
          bestD = dist[nIdx];
          bestDx = dc;
          bestDy = dr;
        }
      }

      let vx = gradX;
      let vy = gradY;
      if (Math.hypot(vx, vy) < 0.05) {
        vx = bestDx;
        vy = bestDy;
      }
      const len = Math.hypot(vx, vy);
      if (len > 0.001) {
        vx /= len;
        vy /= len;
        // Gentle lateral wall clearance so protesters don't scrape building/car corners
        if (wallPushX !== 0 || wallPushY !== 0) {
          const wl = Math.hypot(wallPushX, wallPushY) || 1;
          vx += (wallPushX / wl) * 0.24;
          vy += (wallPushY / wl) * 0.24;
          const nlen = Math.hypot(vx, vy) || 1;
          vx /= nlen;
          vy /= nlen;
        }
        dirX[idx] = vx;
        dirY[idx] = vy;
      }
    }
  }

  return { cell, cols, rows, blocked, dist, dirX, dirY };
}

function computeExitFlowField(map) {
  return computeZoneFlowField(map, map.exits, true);
}

function computeGoalFlowField(map) {
  return computeZoneFlowField(map, map.protectedZones, false);
}

function sampleFlowField(ff, x, y) {
  if (!ff) return { dx: 0, dy: 0, dist: 999999 };
  const c = Math.max(0, Math.min(ff.cols - 1, Math.floor(x / ff.cell)));
  const r = Math.max(0, Math.min(ff.rows - 1, Math.floor(y / ff.cell)));
  const idx = r * ff.cols + c;
  if (!ff.blocked[idx] && (ff.dirX[idx] !== 0 || ff.dirY[idx] !== 0)) {
    return { dx: ff.dirX[idx], dy: ff.dirY[idx], dist: ff.dist[idx] };
  }
  // Edge recovery: if agent grazed a blocked margin cell, steer smoothly to the closest open flow cell
  let bestScore = Infinity;
  let bestWx = x;
  let bestWy = y;
  let bestDist = 999999;
  for (let rad = 1; rad <= 3; rad++) {
    for (let dr = -rad; dr <= rad; dr++) {
      for (let dc = -rad; dc <= rad; dc++) {
        if (Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
        const nc = c + dc;
        const nr = r + dr;
        if (nc < 0 || nr < 0 || nc >= ff.cols || nr >= ff.rows) continue;
        const nIdx = nr * ff.cols + nc;
        if (ff.blocked[nIdx] || ff.dist[nIdx] >= 999999) continue;
        const wx = nc * ff.cell + ff.cell * 0.5;
        const wy = nr * ff.cell + ff.cell * 0.5;
        const score = Math.hypot(wx - x, wy - y) + ff.dist[nIdx] * 0.35;
        if (score < bestScore) {
          bestScore = score;
          bestWx = wx;
          bestWy = wy;
          bestDist = ff.dist[nIdx];
        }
      }
    }
    if (bestScore < Infinity) break;
  }
  if (bestScore < Infinity) {
    const dx = bestWx - x;
    const dy = bestWy - y;
    const len = Math.hypot(dx, dy) || 1;
    return { dx: dx / len, dy: dy / len, dist: bestDist };
  }
  return { dx: 0, dy: 0, dist: 999999 };
}

export function sampleExitFlow(map, x, y) {
  return sampleFlowField(map.flowField, x, y);
}

export function sampleGoalFlow(map, x, y) {
  return sampleFlowField(map.goalFlowField, x, y);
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
    if (z.shape === 'circle') {
      if (Math.hypot(x - z.cx, y - z.cy) <= z.r) {
        return z;
      }
    } else if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
      return z;
    }
  }
  return null;
}
