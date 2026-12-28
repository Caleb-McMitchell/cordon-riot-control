// Core simulation constants, unit archetypes, and formation geometries

export const WORLD = {
  CELL_SIZE: 28,
  UNIT_RADIUS: 8.5,
  CROWD_RADIUS: 7.2,
  VEHICLE_HALF_LEN: 26,
  VEHICLE_HALF_WID: 14,
};

export const UNIT_TYPE_COLORS = {
  shield: '#38bdf8', // Blue — Shield PSU
  snatch: '#34d399', // Green — Snatch Squad
  grenadier: '#fbbf24', // Yellow — Gunner Team
  water_cannon: '#1d4ed8', // Darker Navy — Water Cannon
};

export const SQUAD_COLORS = [
  UNIT_TYPE_COLORS.shield,
  UNIT_TYPE_COLORS.snatch,
  UNIT_TYPE_COLORS.grenadier,
  UNIT_TYPE_COLORS.water_cannon,
];

export const GO_CODES = {
  alpha: { id: 'alpha', letter: 'A', label: 'ALPHA', key: 'Z', color: '#38bdf8' },
  bravo: { id: 'bravo', letter: 'B', label: 'BRAVO', key: 'X', color: '#f59e0b' },
  charlie: { id: 'charlie', letter: 'C', label: 'CHARLIE', key: 'V', color: '#10b981' },
};

export const FORMATIONS = {
  line: {
    id: 'line',
    label: 'Line',
    glyph: '━━━',
    key: 'Q',
    speedMult: 0.88,
    pushMult: 1.4,
    deflectSide: 0,
    shieldArc: Math.PI * 0.72,
    description: 'Interlocking shield wall — blocks roads and pushes straight back.',
  },
  wedge: {
    id: 'wedge',
    label: 'Wedge',
    glyph: '▲',
    key: 'W',
    speedMult: 1.0,
    pushMult: 1.55,
    deflectSide: 0,
    splitForce: 1.65,
    shieldArc: Math.PI * 0.8,
    description: 'V-chevron — pushes through dense crowds to split them apart.',
  },
  echelon_left: {
    id: 'echelon_left',
    label: 'Ech-L',
    glyph: '╱',
    key: 'E',
    speedMult: 0.9,
    pushMult: 1.25,
    deflectSide: -1,
    shieldArc: Math.PI * 0.75,
    description: 'Angled left — guides crowds towards left-hand side exits.',
  },
  echelon_right: {
    id: 'echelon_right',
    label: 'Ech-R',
    glyph: '╲',
    key: 'R',
    speedMult: 0.9,
    pushMult: 1.25,
    deflectSide: 1,
    shieldArc: Math.PI * 0.75,
    description: 'Angled right — guides crowds towards right-hand side exits.',
  },
  box: {
    id: 'box',
    label: 'Box',
    glyph: '▣',
    key: 'T',
    speedMult: 0.65,
    pushMult: 1.2,
    deflectSide: 0,
    shieldArc: Math.PI * 2,
    description: '360° perimeter — immune to flanking, holds ground under pressure.',
  },
};

export const SQUAD_TYPES = {
  shield: {
    id: 'shield',
    roleLabel: 'SHIELD',
    color: UNIT_TYPE_COLORS.shield,
    memberCount: 6,
    baseSpeed: 45,
    maxHp: 120,
    canChangeFormation: true,
    defaultFormation: 'line',
    abilities: [
      {
        id: 'brace',
        name: 'Closed Cordon',
        key: 'F',
        glyph: '⛨',
        targeted: false,
        cooldown: 14,
        duration: 6.0,
        desc: 'Interlock shields tightly — massive +130% push force & impact resistance for 6s.',
      },
      {
        id: 'baton_charge',
        name: 'Baton Charge',
        key: 'G',
        glyph: '⚔',
        targeted: false,
        cooldown: 15,
        duration: 7.0,
        desc: 'Stow shields to the side (lower defence) & strike with batons — disperses orange rioters, but escalates blue/yellow protesters by one level.',
      },
      {
        id: 'demonstrate_force',
        name: 'Demonstrate Force',
        key: 'H',
        glyph: '◎',
        targeted: false,
        cooldown: 16,
        duration: 7.5,
        radius: 225,
        desc: 'Hold ground (cannot move) and drum batons on shields — drives back blue/yellow protesters and forces orange rioters to step back and halt melee attacks.',
      },
    ],
  },
  snatch: {
    id: 'snatch',
    roleLabel: 'SNATCH',
    color: UNIT_TYPE_COLORS.snatch,
    memberCount: 4,
    baseSpeed: 68,
    maxHp: 85,
    canChangeFormation: false,
    defaultFormation: 'wedge',
    abilities: [
      {
        id: 'snatch_arrest',
        name: 'Arrest Target',
        key: 'F',
        glyph: '⛓',
        targeted: true,
        range: 340,
        cooldown: 6.5,
        desc: 'Sprint directly to a targeted Instigator or Rioter to detain & extract them.',
      },
    ],
  },
  grenadier: {
    id: 'grenadier',
    roleLabel: 'GUNNER',
    color: UNIT_TYPE_COLORS.grenadier,
    memberCount: 3,
    baseSpeed: 53,
    maxHp: 80,
    canChangeFormation: false,
    defaultFormation: 'line',
    abilities: [
      {
        id: 'baton_rounds',
        name: 'Baton Rounds',
        key: 'F',
        glyph: '✛',
        targeted: true,
        range: 320,
        arcHalfAngle: 0.45,
        cooldown: 1.0,
        maxAmmo: 18,
        desc: 'Select an arc of fire for baton rounds — routs radicalised rioters and stuns instigators, but radicalises peaceful/agitated protesters and costs Public Opinion. Click again to cease fire.',
      },
      {
        id: 'tear_gas',
        name: 'Tear Gas',
        key: 'G',
        glyph: '☁',
        targeted: true,
        range: 340,
        radius: 86,
        cooldown: 11,
        maxAmmo: 5,
        desc: 'CS gas cloud (18s) — clears rioters quickly, but gassing peaceful crowds severely damages Public Opinion.',
      },
      {
        id: 'flashbang',
        name: 'Flashbang',
        key: 'H',
        glyph: '✦',
        targeted: true,
        range: 300,
        radius: 68,
        cooldown: 9,
        maxAmmo: 6,
        desc: 'Stuns nearby crowd for 4.8s — ideal set-up for a Snatch Squad extraction.',
      },
    ],
  },
  water_cannon: {
    id: 'water_cannon',
    roleLabel: 'WATER CANNON',
    color: UNIT_TYPE_COLORS.water_cannon,
    memberCount: 1,
    baseSpeed: 50,
    maxHp: 320,
    isVehicle: true,
    canChangeFormation: false,
    defaultFormation: 'line',
    abilities: [
      {
        id: 'water_pulse',
        name: 'Pulse',
        key: 'F',
        glyph: '≈',
        targeted: true,
        range: 370,
        cooldown: 1.0,
        desc: 'Long-range concentrated high-pressure water pulse — drives back surges & extinguishes distant petrol bomb fires. Select again to smoothly redirect.',
      },
      {
        id: 'water_sweep',
        name: 'Sweep',
        key: 'G',
        glyph: '◠',
        targeted: true,
        range: 300,
        sweepHalfAngle: 0.62,
        cooldown: 1.2,
        desc: 'Sweeps the water cannon from side to side across a wide arc, deterring crowds from crossing the zone. Select again to smoothly redirect.',
      },
      {
        id: 'water_stop',
        name: 'Stop Spray',
        key: 'H',
        glyph: '⏹',
        targeted: false,
        onlyWhenActive: true,
        cooldown: 0,
        desc: 'Shut off the water cannon immediately.',
      },
    ],
  },
};

export const CROWD_STATE = {
  PEACEFUL: 'peaceful',
  RIOTER: 'rioter',
  INSTIGATOR: 'instigator',
  DISPERSING: 'dispersing',
  ARRESTED: 'arrested',
};

export const CROWD_COLORS = {
  peaceful: '#60a5fa',
  agitated: '#fbbf24',
  rioter: '#f97316',
  instigator: '#ef4444',
  dispersing: '#94a3b8',
};

/**
 * Returns local-space (forward = +x, right = +y) offsets & relative facing
 * for each officer in a squad formation.
 */
export function getFormationSlots(formationId, count, isVehicle = false) {
  if (isVehicle || count === 1) {
    return [{ lx: 0, ly: 0, relAngle: 0 }];
  }

  const spacing = 22;
  const slots = [];

  if (formationId === 'line') {
    const half = (count - 1) / 2;
    for (let i = 0; i < count; i++) {
      slots.push({ lx: 0, ly: (i - half) * spacing, relAngle: 0 });
    }
    return slots;
  }

  if (formationId === 'wedge') {
    // Tip officer(s) forward, flanks swept backward in V
    slots.push({ lx: 18, ly: 0, relAngle: 0 });
    let rank = 1;
    let placed = 1;
    while (placed < count) {
      if (placed < count) {
        slots.push({
          lx: 18 - rank * 16,
          ly: -rank * 18,
          relAngle: -0.35,
        });
        placed++;
      }
      if (placed < count) {
        slots.push({
          lx: 18 - rank * 16,
          ly: rank * 18,
          relAngle: 0.35,
        });
        placed++;
      }
      rank++;
    }
    return slots;
  }

  if (formationId === 'echelon_left' || formationId === 'echelon_right') {
    const dir = formationId === 'echelon_left' ? -1 : 1;
    const half = (count - 1) / 2;
    for (let i = 0; i < count; i++) {
      const idx = i - half;
      // Diagonal line tilted 38 degrees so crowd slides toward the dir side
      slots.push({
        lx: -idx * dir * 15,
        ly: idx * 18,
        relAngle: dir * 0.42,
      });
    }
    return slots;
  }

  if (formationId === 'box') {
    const radius = count <= 4 ? 17 : 23;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      slots.push({
        lx: Math.cos(a) * radius,
        ly: Math.sin(a) * radius,
        relAngle: a,
      });
    }
    return slots;
  }

  return getFormationSlots('line', count, false);
}
