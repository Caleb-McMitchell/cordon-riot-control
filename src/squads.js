import {
  WORLD,
  SQUAD_COLORS,
  SQUAD_TYPES,
  FORMATIONS,
  CROWD_STATE,
  getFormationSlots,
} from './constants.js';
import { resolveMapCollision } from './maps.js';

export function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function lerpAngle(a, b, t) {
  const diff = normalizeAngle(b - a);
  return a + diff * Math.min(1, t);
}

export function createSquads(mission) {
  return mission.squads.map((spec, index) => {
    const def = SQUAD_TYPES[spec.type];
    const color = SQUAD_COLORS[index % SQUAD_COLORS.length];
    const formation = spec.formation || def.defaultFormation;
    const slots = getFormationSlots(formation, def.memberCount, def.isVehicle);

    const cos = Math.cos(spec.angle);
    const sin = Math.sin(spec.angle);

    const members = slots.map((slot, mIdx) => ({
      id: `s${index}_m${mIdx}`,
      slotIndex: mIdx,
      x: spec.x + slot.lx * cos - slot.ly * sin,
      y: spec.y + slot.lx * sin + slot.ly * cos,
      vx: 0,
      vy: 0,
      angle: spec.angle + slot.relAngle,
      hp: def.maxHp,
      maxHp: def.maxHp,
      downed: false,
      hitFlash: 0,
      pushAnim: 0,
      walkPhase: mIdx * 1.1,
      batonAnim: 0,
      batonStrikeCooldown: 0,
      arrestingId: null,
      arrestProgress: 0,
    }));

    const abilities = def.abilities.map((ab) => ({
      ...ab,
      cooldownLeft: 0,
      activeLeft: 0,
      ammo: ab.maxAmmo !== undefined ? ab.maxAmmo : Infinity,
    }));

    return {
      id: `squad_${index}`,
      index,
      hotkey: index + 1,
      type: spec.type,
      roleLabel: def.roleLabel,
      callsign: spec.callsign,
      color,
      isVehicle: !!def.isVehicle,
      canChangeFormation: !!def.canChangeFormation,
      baseSpeed: def.baseSpeed,
      formation,
      x: spec.x,
      y: spec.y,
      angle: spec.angle,
      targetAngle: spec.angle,
      customFacingLocked: false,
      path: [],
      members,
      abilities,
      // Snatch squad active target
      arrestTargetId: null,
      // Water cannon active spray state (Pulse / Sweep)
      waterActive: false,
      waterMode: null,
      waterTarget: null,
      waterCenterAngle: spec.angle,
      waterCurrentAngle: spec.angle,
      waterSweepPhase: 0,
      waterSweepHalfAngle: 0.62,
      waterStreamLen: 0,
      // Shield stance active states
      bracing: false,
      batonCharging: false,
      demonstrating: false,
      drumTimer: 0,
      drumPhase: 0,
      downed: false,
    };
  });
}

export function setSquadPath(squad, points, endAngle = null) {
  if (squad.downed || squad.demonstrating) return;
  squad.path = points.map((p) => ({ x: p.x, y: p.y }));
  squad.arrestTargetId = null;
  if (endAngle !== null && !Number.isNaN(endAngle)) {
    squad.targetAngle = endAngle;
    squad.customFacingLocked = true;
  } else if (points.length >= 2) {
    const p1 = points[points.length - 2];
    const p2 = points[points.length - 1];
    if (Math.hypot(p2.x - p1.x, p2.y - p1.y) > 4) {
      squad.targetAngle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
      squad.customFacingLocked = false;
    }
  } else if (points.length === 1) {
    const dx = points[0].x - squad.x;
    const dy = points[0].y - squad.y;
    if (Math.hypot(dx, dy) > 8) {
      squad.targetAngle = Math.atan2(dy, dx);
      squad.customFacingLocked = false;
    }
  }
}

export function setSquadFormation(squad, formationId) {
  if (!squad.canChangeFormation || !FORMATIONS[formationId] || squad.downed) return false;
  squad.formation = formationId;
  return true;
}

export function getAbility(squad, abilityId) {
  return squad.abilities.find((a) => a.id === abilityId) || null;
}

export function canUseAbility(squad, ability) {
  if (!ability || squad.downed) return false;
  if (ability.cooldownLeft > 0) return false;
  if (ability.ammo <= 0) return false;
  return true;
}

/**
 * Computes world-space preview positions for all active members of a squad
 * at an arbitrary center (x, y) and facing angle.
 */
export function computeFormationWorldSlots(squad, cx, cy, angle, formationId = squad.formation) {
  const activeCount = Math.max(1, squad.members.filter((m) => !m.downed).length);
  const slots = getFormationSlots(formationId, activeCount, squad.isVehicle);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return slots.map((s) => ({
    x: cx + s.lx * cos - s.ly * sin,
    y: cy + s.lx * sin + s.ly * cos,
    angle: angle + s.relAngle,
  }));
}

export function updateSquads(state, dt) {
  const { squads, map, crowd, audio, addFloatingText, pushRadio } = state;

  for (const squad of squads) {
    // Update ability cooldowns & active timers
    squad.bracing = false;
    squad.batonCharging = false;
    squad.demonstrating = false;
    for (const ab of squad.abilities) {
      if (ab.cooldownLeft > 0) ab.cooldownLeft = Math.max(0, ab.cooldownLeft - dt);
      if (ab.activeLeft > 0) {
        ab.activeLeft = Math.max(0, ab.activeLeft - dt);
        if (ab.id === 'brace' && ab.activeLeft > 0) {
          squad.bracing = true;
        }
        if (ab.id === 'baton_charge' && ab.activeLeft > 0) {
          squad.batonCharging = true;
        }
        if (ab.id === 'demonstrate_force' && ab.activeLeft > 0) {
          squad.demonstrating = true;
        }
      }
    }

    const aliveMembers = squad.members.filter((m) => !m.downed);
    if (aliveMembers.length === 0) {
      squad.downed = true;
      squad.waterActive = false;
      continue;
    }

    // Synchronized shield-drumming cadence during Demonstrate Force
    if (squad.demonstrating) {
      squad.path = [];
      squad.drumPhase += dt * 2.55 * Math.PI * 2;
      squad.drumTimer -= dt;
      if (squad.drumTimer <= 0) {
        squad.drumTimer = 0.42;
        audio.playShieldDrum?.();
        state.drumWaves?.push({
          x: squad.x,
          y: squad.y,
          radius: 26,
          maxRadius: 225,
          life: 0.72,
          maxLife: 0.72,
        });
        for (const m of aliveMembers) {
          m.batonAnim = 0.24;
        }
      }
    } else {
      squad.drumTimer = 0;
    }

    // Snatch Squad dynamic pursuit if arrestTargetId is set
    if (squad.type === 'snatch' && squad.arrestTargetId !== null) {
      const target = crowd.find((p) => p.id === squad.arrestTargetId && p.active && p.state !== CROWD_STATE.ARRESTED);
      if (!target) {
        squad.arrestTargetId = null;
      } else {
        const d = Math.hypot(target.x - squad.x, target.y - squad.y);
        if (d > 22) {
          squad.path = [{ x: target.x, y: target.y }];
          squad.targetAngle = Math.atan2(target.y - squad.y, target.x - squad.x);
        } else {
          squad.path = [];
        }
      }
    }

    const formDef = FORMATIONS[squad.formation] || FORMATIONS.line;
    let speed = squad.baseSpeed * (squad.canChangeFormation ? formDef.speedMult : 1.0);
    if (squad.bracing) speed *= 0.85;
    if (squad.batonCharging) speed *= 1.26;
    if (squad.demonstrating) speed = 0;
    if (squad.waterActive) speed *= 0.45;

    // Move squad anchor along path (disabled while Demonstrate Force holds ground)
    if (squad.path.length > 0 && !squad.demonstrating) {
      const wp = squad.path[0];
      const dx = wp.x - squad.x;
      const dy = wp.y - squad.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 10) {
        squad.path.shift();
      } else {
        const moveAng = Math.atan2(dy, dx);
        // Vehicles rotate more smoothly before driving
        if (squad.isVehicle) {
          const turnRate = 2.6;
          squad.angle = lerpAngle(squad.angle, moveAng, turnRate * dt);
          const align = Math.cos(normalizeAngle(moveAng - squad.angle));
          const step = speed * Math.max(0.25, align) * dt;
          squad.x += Math.cos(moveAng) * Math.min(dist, step);
          squad.y += Math.sin(moveAng) * Math.min(dist, step);
        } else {
          const step = speed * dt;
          squad.x += (dx / dist) * Math.min(dist, step);
          squad.y += (dy / dist) * Math.min(dist, step);
          // Turn toward movement unless close to end with custom facing locked
          if (squad.path.length === 1 && dist < 44 && squad.customFacingLocked) {
            squad.angle = lerpAngle(squad.angle, squad.targetAngle, 6.5 * dt);
          } else {
            squad.angle = lerpAngle(squad.angle, moveAng, 6.0 * dt);
          }
        }
      }
      resolveMapCollision(map, squad, squad.isVehicle ? 22 : 14);
    } else if (!squad.demonstrating) {
      // Smoothly orient into target facing angle when stationary
      squad.angle = lerpAngle(squad.angle, squad.targetAngle, (squad.isVehicle ? 3.2 : 6.5) * dt);
    }

    // Update individual officers toward their formation slots
    const slots = getFormationSlots(squad.formation, aliveMembers.length, squad.isVehicle);
    const cos = Math.cos(squad.angle);
    const sin = Math.sin(squad.angle);

    for (let i = 0; i < aliveMembers.length; i++) {
      const m = aliveMembers[i];
      const slot = slots[i] || slots[0];
      const tx = squad.x + slot.lx * cos - slot.ly * sin;
      const ty = squad.y + slot.lx * sin + slot.ly * cos;

      const dx = tx - m.x;
      const dy = ty - m.y;
      const dist = Math.hypot(dx, dy);
      const catchupSpeed = speed * 1.48;

      if (dist > 1.2 && catchupSpeed > 0) {
        const move = Math.min(dist, catchupSpeed * dt);
        m.vx = (dx / dist) * (move / Math.max(dt, 0.001));
        m.vy = (dy / dist) * (move / Math.max(dt, 0.001));
        m.x += (dx / dist) * move;
        m.y += (dy / dist) * move;
        m.walkPhase += move * 0.24;
      } else {
        m.vx *= 0.5;
        m.vy *= 0.5;
      }

      const desiredAngle = squad.angle + slot.relAngle;
      m.angle = lerpAngle(m.angle, desiredAngle, 8.5 * dt);

      if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - dt);
      if (m.pushAnim > 0) m.pushAnim = Math.max(0, m.pushAnim - dt);
      if (m.batonAnim > 0) m.batonAnim = Math.max(0, m.batonAnim - dt);
      if (m.batonStrikeCooldown > 0) m.batonStrikeCooldown = Math.max(0, m.batonStrikeCooldown - dt);

      resolveMapCollision(map, m, squad.isVehicle ? 20 : WORLD.UNIT_RADIUS);
    }

    // Keep squad anchor loosely centered on members so it doesn't drift far across walls
    let avgX = 0;
    let avgY = 0;
    for (const m of aliveMembers) {
      avgX += m.x;
      avgY += m.y;
    }
    avgX /= aliveMembers.length;
    avgY /= aliveMembers.length;
    if (Math.hypot(avgX - squad.x, avgY - squad.y) > 48) {
      squad.x += (avgX - squad.x) * 3.5 * dt;
      squad.y += (avgY - squad.y) * 3.5 * dt;
    }

    // Snatch Squad arrest interaction (auto-detains nearby Instigators, stunned Rioters, or targeted person)
    if (squad.type === 'snatch') {
      updateSnatchArrest(state, squad, aliveMembers, dt);
    }

    // Water Cannon continuous high-pressure stream
    if (squad.type === 'water_cannon' && squad.waterActive && squad.waterTarget) {
      updateWaterCannonStream(state, squad, aliveMembers[0], dt);
    }
  }
}

function updateSnatchArrest(state, squad, aliveMembers, dt) {
  const { crowd, audio, addFloatingText, pushRadio } = state;
  const lead = aliveMembers[0];
  if (!lead) return;

  // Pick arrest candidate: explicit target first, else closest Instigator / stunned Rioter within 40px
  let candidate = null;
  if (squad.arrestTargetId !== null) {
    candidate = crowd.find(
      (p) =>
        p.id === squad.arrestTargetId &&
        p.active &&
        p.state !== CROWD_STATE.ARRESTED &&
        Math.hypot(p.x - lead.x, p.y - lead.y) < 42
    );
  }
  if (!candidate) {
    let bestD = 38;
    for (const p of crowd) {
      if (!p.active || p.state === CROWD_STATE.ARRESTED || p.state === CROWD_STATE.DISPERSING) continue;
      const isValid =
        p.state === CROWD_STATE.INSTIGATOR ||
        (p.state === CROWD_STATE.RIOTER && (p.stunTimer > 0 || p.panic > 45));
      if (!isValid) continue;
      const d = Math.hypot(p.x - squad.x, p.y - squad.y);
      if (d < bestD) {
        bestD = d;
        candidate = p;
      }
    }
  }

  if (!candidate) {
    lead.arrestingId = null;
    lead.arrestProgress = 0;
    return;
  }

  // Pull candidate slightly & advance arrest progress
  candidate.vx *= 0.25;
  candidate.vy *= 0.25;
  candidate.beingArrested = true;

  if (lead.arrestingId !== candidate.id) {
    lead.arrestingId = candidate.id;
    lead.arrestProgress = 0;
  }

  const arrestRate = candidate.stunTimer > 0 ? 1.35 : 0.92;
  lead.arrestProgress += dt * arrestRate;
  lead.batonAnim = 0.25;

  if (lead.arrestProgress >= 1.0) {
    candidate.state = CROWD_STATE.ARRESTED;
    candidate.active = false;
    candidate.beingArrested = false;
    lead.arrestingId = null;
    lead.arrestProgress = 0;
    if (squad.arrestTargetId === candidate.id) {
      squad.arrestTargetId = null;
    }

    audio.playArrest();

    if (candidate.isInstigator) {
      state.stats.instigatorsArrested++;
      state.publicOpinion = Math.min(100, state.publicOpinion + 4);
      addFloatingText(candidate.x, candidate.y - 12, 'INSTIGATOR DETAINED +4% PR', '#34d399');
      pushRadio(
        squad.callsign,
        `Instigator in custody! Nearby crowd morale dropping.`,
        'good'
      );
      // Morale shock to nearby rioters & relief to peaceful protesters
      for (const other of crowd) {
        if (!other.active) continue;
        const d = Math.hypot(other.x - candidate.x, other.y - candidate.y);
        if (d < 200) {
          if (other.state === CROWD_STATE.RIOTER) {
            other.panic += 42 * (1 - d / 200);
          } else if (other.state === CROWD_STATE.PEACEFUL) {
            other.anger = Math.max(0, other.anger - 28);
          }
        }
      }
    } else if (candidate.state === CROWD_STATE.RIOTER || candidate.wasRioter) {
      state.stats.riotersArrested++;
      state.publicOpinion = Math.min(100, state.publicOpinion + 1);
      addFloatingText(candidate.x, candidate.y - 12, 'RIOTER DETAINED', '#38bdf8');
    } else {
      // Arrested a peaceful protester!
      state.stats.civilianHarm++;
      state.publicOpinion = Math.max(0, state.publicOpinion - 7);
      addFloatingText(candidate.x, candidate.y - 12, 'WRONGFUL ARREST -7% PR', '#ef4444');
      pushRadio('COMMAND', 'Watch it! Snatch team detained a peaceful demonstrator!', 'danger');
    }
  }
}

function updateWaterCannonStream(state, squad, truck, dt) {
  const { crowd, fires, particles, audio, addFloatingText, pushRadio } = state;
  const dx = squad.waterTarget.x - truck.x;
  const dy = squad.waterTarget.y - truck.y;
  const dist = Math.hypot(dx, dy);
  const centerAngle = Math.atan2(dy, dx);
  const isSweep = squad.waterMode === 'sweep';

  let aimAngle = centerAngle;
  let streamLen = 0;

  if (isSweep) {
    squad.waterSweepPhase += dt * 2.45;
    const halfArc = squad.waterSweepHalfAngle || 0.62;
    aimAngle = centerAngle + Math.sin(squad.waterSweepPhase) * halfArc;
    streamLen = Math.min(300, Math.max(125, dist));
  } else {
    // Extended high-pressure Pulse reach
    streamLen = Math.min(370, Math.max(145, dist));
  }

  squad.waterCenterAngle = centerAngle;
  squad.waterCurrentAngle = aimAngle;
  squad.waterStreamLen = streamLen;

  // Emit water jet particles
  if (Math.random() < 0.94) {
    const count = isSweep ? 2 : 3;
    for (let k = 0; k < count; k++) {
      const spread = (Math.random() - 0.5) * (isSweep ? 0.16 : 0.1);
      const spd = (isSweep ? 320 : 390) + Math.random() * 90;
      particles.push({
        type: 'water',
        x: truck.x + Math.cos(aimAngle) * 20,
        y: truck.y + Math.sin(aimAngle) * 20,
        vx: Math.cos(aimAngle + spread) * spd,
        vy: Math.sin(aimAngle + spread) * spd,
        life: streamLen / spd,
        maxLife: streamLen / spd,
        size: (isSweep ? 3.4 : 3.8) + Math.random() * 3.4,
      });
    }
  }

  const endX = truck.x + Math.cos(aimAngle) * streamLen;
  const endY = truck.y + Math.sin(aimAngle) * streamLen;

  // Extinguish Molotov fires along the active stream
  for (let i = fires.length - 1; i >= 0; i--) {
    const f = fires[i];
    const proj = pointToSegmentProjection(f.x, f.y, truck.x, truck.y, endX, endY);
    if (proj.dist < f.radius + 22) {
      f.intensity -= dt * (isSweep ? 1.25 : 1.75);
      if (f.intensity <= 0) {
        fires.splice(i, 1);
        state.publicOpinion = Math.min(100, state.publicOpinion + 1.5);
        addFloatingText(f.x, f.y - 10, 'FIRE EXTINGUISHED', '#38bdf8');
        pushRadio(squad.callsign, 'Molotov fire extinguished on the avenue.', 'good');
        audio.playExtinguish();
      }
    }
  }

  if (Math.random() < 0.24) {
    const t = 0.4 + Math.random() * 0.6;
    state.addDecal?.(
      'wet',
      truck.x + Math.cos(aimAngle) * streamLen * t,
      truck.y + Math.sin(aimAngle) * streamLen * t,
      18 + Math.random() * 14,
      aimAngle
    );
  }

  let hitPeacefulThisTick = false;

  for (const p of crowd) {
    if (!p.active) continue;
    const proj = pointToSegmentProjection(p.x, p.y, truck.x, truck.y, endX, endY);
    const coneWidth = (isSweep ? 16 : 14) + proj.t * (isSweep ? 26 : 22);
    if (proj.dist < coneWidth) {
      const power = (1 - proj.t * 0.35) * (isSweep ? 245 : 340);
      p.vx += Math.cos(aimAngle) * power * dt;
      p.vy += Math.sin(aimAngle) * power * dt;
      p.wetTimer = 1.5;

      if (p.state === CROWD_STATE.PEACEFUL) {
        p.anger += dt * (isSweep ? 26 : 42);
        hitPeacefulThisTick = true;
      } else if (p.state === CROWD_STATE.RIOTER) {
        p.panic += dt * (isSweep ? 38 : 54);
      } else if (p.state === CROWD_STATE.INSTIGATOR) {
        p.panic += dt * (isSweep ? 18 : 26);
      }
    }
  }

  if (hitPeacefulThisTick) {
    state.peacefulHarmAccum += dt * (isSweep ? 0.65 : 1.0);
    if (state.peacefulHarmAccum > 0.75) {
      state.peacefulHarmAccum = 0;
      state.stats.civilianHarm++;
      state.publicOpinion = Math.max(0, state.publicOpinion - 3.5);
      addFloatingText(endX, endY - 14, 'WATER CANNON ON PEACEFUL -3.5% PR', '#f59e0b');
      pushRadio('MEDIA', 'Backlash! Water cannon spraying peaceful demonstrators!', 'warn');
    }
  }
}

export function pointToSegmentProjection(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
  const cx = ax + abx * t;
  const cy = ay + aby * t;
  return { t, cx, cy, dist: Math.hypot(px - cx, py - cy) };
}

export function triggerSquadAbility(state, squad, abilityId, targetPos = null) {
  const ab = getAbility(squad, abilityId);
  if (!canUseAbility(squad, ab)) return false;

  const alive = squad.members.filter((m) => !m.downed);
  if (alive.length === 0) return false;
  const origin = alive[0];

  if (abilityId === 'brace') {
    const batonAb = getAbility(squad, 'baton_charge');
    if (batonAb) batonAb.activeLeft = 0;
    const demoAb = getAbility(squad, 'demonstrate_force');
    if (demoAb) demoAb.activeLeft = 0;
    squad.batonCharging = false;
    squad.demonstrating = false;
    ab.cooldownLeft = ab.cooldown;
    ab.activeLeft = ab.duration;
    squad.bracing = true;
    state.audio.playShieldBrace();
    state.addFloatingText(squad.x, squad.y - 16, 'CLOSED CORDON!', '#38bdf8');
    return true;
  }

  if (abilityId === 'baton_charge') {
    const braceAb = getAbility(squad, 'brace');
    if (braceAb) braceAb.activeLeft = 0;
    const demoAb = getAbility(squad, 'demonstrate_force');
    if (demoAb) demoAb.activeLeft = 0;
    squad.bracing = false;
    squad.demonstrating = false;
    ab.cooldownLeft = ab.cooldown;
    ab.activeLeft = ab.duration;
    squad.batonCharging = true;
    state.audio.playBatonCharge?.();
    state.addFloatingText(squad.x, squad.y - 16, 'BATON CHARGE!', '#f59e0b');
    state.pushRadio(
      squad.callsign,
      'Shields aside — batons out! Watch for peaceful protesters!',
      'warn'
    );
    return true;
  }

  if (abilityId === 'demonstrate_force') {
    const braceAb = getAbility(squad, 'brace');
    if (braceAb) braceAb.activeLeft = 0;
    const batonAb = getAbility(squad, 'baton_charge');
    if (batonAb) batonAb.activeLeft = 0;
    squad.bracing = false;
    squad.batonCharging = false;
    squad.path = [];
    ab.cooldownLeft = ab.cooldown;
    ab.activeLeft = ab.duration;
    squad.demonstrating = true;
    squad.drumTimer = 0.02;
    state.addFloatingText(squad.x, squad.y - 16, 'DEMONSTRATE FORCE!', '#7dd3fc');
    state.pushRadio(
      squad.callsign,
      'Holding position — drumming shields to intimidate the crowd!',
      'info'
    );
    return true;
  }

  if (abilityId === 'water_pulse' || abilityId === 'water_sweep') {
    if (!targetPos) {
      squad.waterActive = false;
      squad.waterMode = null;
      squad.waterTarget = null;
      squad.waterStreamLen = 0;
      return true;
    }
    const isSweep = abilityId === 'water_sweep';
    const centerAng = Math.atan2(targetPos.y - origin.y, targetPos.x - origin.x);
    squad.waterActive = true;
    squad.waterMode = isSweep ? 'sweep' : 'pulse';
    squad.waterTarget = { x: targetPos.x, y: targetPos.y };
    squad.waterCenterAngle = centerAng;
    squad.waterCurrentAngle = centerAng;
    squad.waterSweepPhase = 0;
    squad.waterSweepHalfAngle = ab.sweepHalfAngle || 0.62;
    squad.waterStreamLen = isSweep
      ? Math.min(300, Math.max(125, Math.hypot(targetPos.x - origin.x, targetPos.y - origin.y)))
      : Math.min(370, Math.max(145, Math.hypot(targetPos.x - origin.x, targetPos.y - origin.y)));
    ab.cooldownLeft = 0.5;
    state.audio.playWaterStart();
    if (isSweep) {
      state.addFloatingText(origin.x, origin.y - 24, 'AREA SWEEP ACTIVE', '#38bdf8');
      state.pushRadio(squad.callsign, 'Sweeping water curtain across the arc to deter advances.', 'info');
    } else {
      state.addFloatingText(origin.x, origin.y - 24, 'LONG PULSE ACTIVE', '#38bdf8');
    }
    return true;
  }

  if (abilityId === 'snatch_arrest' && targetPos) {
    // Pick nearest Instigator or Rioter near click
    let best = null;
    let bestD = 75;
    for (const p of state.crowd) {
      if (!p.active || p.state === CROWD_STATE.ARRESTED) continue;
      const d = Math.hypot(p.x - targetPos.x, p.y - targetPos.y);
      const priority = p.state === CROWD_STATE.INSTIGATOR ? 0.55 : 1.0;
      if (d * priority < bestD) {
        bestD = d * priority;
        best = p;
      }
    }
    if (best) {
      squad.arrestTargetId = best.id;
      squad.path = [{ x: best.x, y: best.y }];
      ab.cooldownLeft = ab.cooldown;
      state.audio.playRadioConfirm();
      state.addFloatingText(best.x, best.y - 16, 'TARGET LOCKED', '#34d399');
      return true;
    } else {
      state.addFloatingText(targetPos.x, targetPos.y - 10, 'NO TARGET NEAR CLICK', '#f59e0b');
      return false;
    }
  }

  if ((abilityId === 'tear_gas' || abilityId === 'flashbang') && targetPos) {
    const dist = Math.hypot(targetPos.x - squad.x, targetPos.y - squad.y);
    const maxR = ab.range || 320;
    let tx = targetPos.x;
    let ty = targetPos.y;
    if (dist > maxR) {
      const ang = Math.atan2(ty - squad.y, tx - squad.x);
      tx = squad.x + Math.cos(ang) * maxR;
      ty = squad.y + Math.sin(ang) * maxR;
    }

    ab.cooldownLeft = ab.cooldown;
    ab.ammo = Math.max(0, ab.ammo - 1);

    state.projectiles.push({
      type: abilityId,
      fromPolice: true,
      x: origin.x,
      y: origin.y,
      startX: origin.x,
      startY: origin.y,
      targetX: tx,
      targetY: ty,
      t: 0,
      duration: Math.max(0.45, Math.min(0.95, Math.hypot(tx - origin.x, ty - origin.y) / 360)),
      radius: ab.radius,
    });

    state.audio.playLauncher();
    state.pushRadio(
      squad.callsign,
      abilityId === 'tear_gas' ? 'CS tear gas canister away!' : 'Flashbang out — cover eyes!',
      'info'
    );
    return true;
  }

  return false;
}
