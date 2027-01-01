import { WORLD, CROWD_STATE, FORMATIONS } from './constants.js';
import {
  isBlocked,
  resolveMapCollision,
  sampleExitFlow,
  sampleGoalFlow,
  isInExitZone,
  isInProtectedZone,
  hasLineOfSight,
  isSegmentClear,
  findNearestValidPoint,
  findNavPath,
} from './maps.js';
import { normalizeAngle, lerpAngle } from './squads.js';

function getZoneCenter(z) {
  if (z.shape === 'circle') {
    return { x: z.cx, y: z.cy };
  }
  return { x: z.x + z.w * 0.5, y: z.y + z.h * 0.5 };
}

function getNearestProtectedCenter(map, x, y) {
  const zones = map.protectedZones || [];
  if (zones.length === 0) return { x: map.width * 0.25, y: map.height * 0.5 };
  let best = getZoneCenter(zones[0]);
  let bestDist = Infinity;
  for (let i = 0; i < zones.length; i++) {
    const center = getZoneCenter(zones[i]);
    const d = Math.hypot(center.x - x, center.y - y);
    if (d < bestDist) {
      bestDist = d;
      best = center;
    }
  }
  return best;
}

function getNearestExitCenter(map, x, y) {
  const exits = map.exits || [];
  if (exits.length === 0) return { x: map.width * 0.9, y: map.height * 0.5 };
  let best = getZoneCenter(exits[0]);
  let bestDist = Infinity;
  for (let i = 0; i < exits.length; i++) {
    const center = getZoneCenter(exits[i]);
    const d = Math.hypot(center.x - x, center.y - y);
    if (d < bestDist) {
      bestDist = d;
      best = center;
    }
  }
  return best;
}

/**
 * Computes an obstacle-avoiding unit steering vector toward (gx, gy).
 * Uses clear straight-line steering when unobstructed, cached A* waypoints when active,
 * the precomputed O(1) corner-safe goal flow field for protected-zone advances,
 * or budgeted A* pathfinding around cars/buildings when pursuing officers.
 */
function steerAroundObstacles(map, p, gx, gy, dt, useGoalFlow, navBudgetRef) {
  const clearR = WORLD.CROWD_RADIUS + 1.5;
  if (p.navTimer > 0) p.navTimer = Math.max(0, p.navTimer - dt);

  const dx = gx - p.x;
  const dy = gy - p.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return { dx: 0, dy: 0 };

  // Fast path: unobstructed straight line to destination
  if (isSegmentClear(map, p.x, p.y, gx, gy, clearR)) {
    if (p.navPath && p.navPath.length > 0) p.navPath.length = 0;
    return { dx: dx / dist, dy: dy / dist };
  }

  // Follow active A* nav waypoints if present
  if (p.navPath && p.navPath.length > 0) {
    while (p.navPath.length > 0) {
      const wp = p.navPath[0];
      if (Math.hypot(wp.x - p.x, wp.y - p.y) < 18) {
        p.navPath.shift();
      } else {
        break;
      }
    }
    if (p.navPath.length > 0) {
      const wp = p.navPath[0];
      if (p.navTimer > 0 || isSegmentClear(map, p.x, p.y, wp.x, wp.y, WORLD.CROWD_RADIUS + 0.5)) {
        const wdx = wp.x - p.x;
        const wdy = wp.y - p.y;
        const wd = Math.hypot(wdx, wdy) || 1;
        return { dx: wdx / wd, dy: wdy / wd };
      }
      p.navPath.length = 0;
    }
  }

  // O(1) corner-safe flow field around all buildings, cars, containers, and props
  if (useGoalFlow) {
    const flow = sampleGoalFlow(map, p.x, p.y);
    const fLen = Math.hypot(flow.dx, flow.dy);
    if (fLen > 0.1) {
      return { dx: flow.dx / fLen, dy: flow.dy / fLen };
    }
  }

  // Budgeted A* fallback for routing around obstacles toward a moving officer or blocked target
  if (p.navTimer <= 0 && navBudgetRef.remaining > 0) {
    navBudgetRef.remaining--;
    const path = findNavPath(map, p.x, p.y, gx, gy, WORLD.CROWD_RADIUS + 2);
    p.navTimer = 0.65 + p.seed * 0.25;
    if (path && path.length > 0) {
      p.navPath = path;
      const wp = p.navPath[0];
      const wdx = wp.x - p.x;
      const wdy = wp.y - p.y;
      const wd = Math.hypot(wdx, wdy) || 1;
      return { dx: wdx / wd, dy: wdy / wd };
    }
  }

  // Final fallback: direct heading blended with lateral obstacle-avoidance bias
  const ux = dx / dist;
  const uy = dy / dist;
  const side = p.avoidSide || 1;
  const tx = -uy * side;
  const ty = ux * side;
  const bx = ux * 0.72 + tx * 0.69;
  const by = uy * 0.72 + ty * 0.69;
  const bLen = Math.hypot(bx, by) || 1;
  return { dx: bx / bLen, dy: by / bLen };
}

export function createCrowd(map, mission) {
  const cfg = mission.crowdConfig;
  const list = [];
  const total = cfg.total;
  const instigatorCount = cfg.exactCounts
    ? Math.min(cfg.instigators, total)
    : Math.min(cfg.instigators, Math.max(1, Math.floor(total * 0.12)));
  const rioterCount = cfg.exactCounts
    ? Math.min(total - instigatorCount, Math.round(total * cfg.rioterRatio))
    : Math.floor((total - instigatorCount) * cfg.rioterRatio);

  for (let i = 0; i < total; i++) {
    const zone = cfg.spawnZones[i % cfg.spawnZones.length];
    let x = zone.x + zone.w * 0.5;
    let y = zone.y + zone.h * 0.5;

    for (let attempt = 0; attempt < 60; attempt++) {
      const tx = zone.x + Math.random() * zone.w;
      const ty = zone.y + Math.random() * zone.h;
      if (!isBlocked(map, tx, ty, WORLD.CROWD_RADIUS + 4)) {
        const flow = sampleExitFlow(map, tx, ty);
        if (Math.hypot(flow.dx, flow.dy) > 0.05) {
          x = tx;
          y = ty;
          break;
        }
      }
    }

    let state = CROWD_STATE.PEACEFUL;
    let isInstigator = false;
    if (i < instigatorCount) {
      state = CROWD_STATE.INSTIGATOR;
      isInstigator = true;
    } else if (i < instigatorCount + rioterCount) {
      state = CROWD_STATE.RIOTER;
    }

    const rally = getNearestProtectedCenter(map, x, y);

    list.push({
      id: i,
      active: true,
      state,
      isInstigator,
      wasRioter: state === CROWD_STATE.RIOTER,
      x,
      y,
      vx: 0,
      vy: 0,
      angle: Math.atan2(rally.y - y, rally.x - x),
      homeX: x,
      homeY: y,
      anger: state === CROWD_STATE.PEACEFUL ? 8 + Math.random() * 18 : 100,
      panic: 0,
      compliance: 0,
      trappedTime: 0,
      stunTimer: 0,
      wetTimer: 0,
      gasExposure: 0,
      throwCooldown: 2.2 + Math.random() * 6.0,
      rallyPulse: Math.random() * 3.1,
      signAngle: (Math.random() - 0.5) * 0.6,
      signColor: ['#e2e8f0', '#fde68a', '#bae6fd', '#fecaca'][i % 4],
      hasSign: state === CROWD_STATE.PEACEFUL && Math.random() < 0.42,
      walkPhase: Math.random() * Math.PI * 2,
      throwAnim: 0,
      batonHitCooldown: 0,
      intimidatedTimer: 0,
      beingArrested: false,
      navPath: [],
      navTimer: 0,
      stuckCheckTimer: Math.random() * 0.35,
      stuckStrikes: 0,
      lastCheckX: x,
      lastCheckY: y,
      avoidSide: i % 2 === 0 ? 1 : -1,
      seed: Math.random(),
    });
  }

  return list;
}

export function createJournalists(map, mission) {
  const specs = mission.journalists || [];
  if (!Array.isArray(specs) || specs.length === 0) return [];
  const list = [];

  for (let i = 0; i < specs.length; i++) {
    const spec = specs[i];
    const safe = isBlocked(map, spec.x, spec.y, WORLD.CROWD_RADIUS + 4)
      ? findNearestValidPoint(map, spec.x, spec.y, WORLD.CROWD_RADIUS + 4)
      : { x: spec.x, y: spec.y };
    const rally = getNearestProtectedCenter(map, safe.x, safe.y);
    list.push({
      id: i,
      active: true,
      arrested: false,
      isJournalist: true,
      x: safe.x,
      y: safe.y,
      vx: 0,
      vy: 0,
      angle: spec.angle !== undefined ? spec.angle : Math.atan2(rally.y - safe.y, rally.x - safe.x),
      walkPhase: Math.random() * Math.PI * 2,
      stunTimer: 0,
      wetTimer: 0,
      gasExposure: 0,
      beingArrested: false,
      flashTimer: 0,
      flashCooldown: 1.4 + Math.random() * 2.2,
      alertFlashTimer: 0,
      focusX: rally.x,
      focusY: rally.y,
      toolHarmCooldown: 0,
      batonHitCooldown: 0,
      navPath: [],
      repathTimer: 0,
      preferredSide: i % 2 === 0 ? 1 : -1,
      seed: Math.random(),
    });
  }

  return list;
}

export function updateCrowdAndHazards(state, dt) {
  updateProjectiles(state, dt);
  updateGasClouds(state, dt);
  updateFires(state, dt);
  updateParticles(state, dt);
  updateCrowdAgents(state, dt);
  updateJournalists(state, dt);
}

function updateProjectiles(state, dt) {
  const { projectiles, crowd, squads, gasClouds, fires, particles, map, audio, addFloatingText, pushRadio } = state;

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];
    pr.t += dt / pr.duration;

    if (pr.t >= 1) {
      pr.x = pr.targetX;
      pr.y = pr.targetY;
      resolveProjectileImpact(state, pr);
      projectiles.splice(i, 1);
      continue;
    }

    pr.x = pr.startX + (pr.targetX - pr.startX) * pr.t;
    pr.y = pr.startY + (pr.targetY - pr.startY) * pr.t;
    pr.arcZ = Math.sin(pr.t * Math.PI) * (pr.type === 'baton_round' ? 9 : 38);

    // Trail for tear gas / petrol bomb / baton round
    if (pr.type === 'molotov' && Math.random() < 0.7) {
      particles.push({
        type: 'fire',
        x: pr.x,
        y: pr.y - pr.arcZ * 0.5,
        vx: (Math.random() - 0.5) * 20,
        vy: (Math.random() - 0.5) * 20 - 10,
        life: 0.25,
        maxLife: 0.25,
        size: 3.5,
      });
    } else if (pr.type === 'tear_gas' && Math.random() < 0.5) {
      particles.push({
        type: 'smoke',
        x: pr.x,
        y: pr.y - pr.arcZ * 0.4,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 0.5) * 14,
        life: 0.4,
        maxLife: 0.4,
        size: 4,
      });
    } else if (pr.type === 'baton_round' && Math.random() < 0.65) {
      particles.push({
        type: 'smoke',
        x: pr.x,
        y: pr.y - pr.arcZ * 0.4,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 0.16,
        maxLife: 0.16,
        size: 2.2,
      });
    }
  }
}

function resolveProjectileImpact(state, pr) {
  const { crowd, squads, gasClouds, fires, particles, audio, addFloatingText, pushRadio } = state;

  if (pr.type === 'baton_round') {
    for (let k = 0; k < 5; k++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 16 + Math.random() * 34;
      particles.push({
        type: 'smoke',
        x: pr.targetX,
        y: pr.targetY,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.25,
        maxLife: 0.25,
        size: 2.6,
      });
    }

    const journalists = state.journalists || [];
    let hitJournalist = null;
    if (pr.targetJournalistId !== undefined && pr.targetJournalistId !== null) {
      const cand = journalists.find((j) => j.id === pr.targetJournalistId && j.active);
      if (cand && Math.hypot(cand.x - pr.targetX, cand.y - pr.targetY) <= 34) {
        hitJournalist = cand;
      }
    }

    let hit = null;
    if (!hitJournalist && pr.targetCrowdId !== undefined && pr.targetCrowdId !== null) {
      const cand = crowd.find(
        (p) =>
          p.id === pr.targetCrowdId &&
          p.active &&
          p.state !== CROWD_STATE.ARRESTED
      );
      if (cand && Math.hypot(cand.x - pr.targetX, cand.y - pr.targetY) <= 34) {
        hit = cand;
      }
    }
    if (!hit && !hitJournalist) {
      let bestD = 18;
      for (const p of crowd) {
        if (!p.active || p.state === CROWD_STATE.ARRESTED) continue;
        const d = Math.hypot(p.x - pr.targetX, p.y - pr.targetY);
        if (d < bestD) {
          bestD = d;
          hit = p;
        }
      }
      for (const j of journalists) {
        if (!j.active) continue;
        const d = Math.hypot(j.x - pr.targetX, j.y - pr.targetY);
        if (d < bestD) {
          bestD = d;
          hit = null;
          hitJournalist = j;
        }
      }
    }

    if (hitJournalist) {
      const shotAng = Math.atan2(pr.targetY - pr.startY, pr.targetX - pr.startX);
      applyToolHitToJournalist(
        state,
        hitJournalist,
        'Baton Rounds',
        7,
        6.5,
        Math.cos(shotAng) * 105,
        Math.sin(shotAng) * 105
      );
      return;
    }

    if (hit) {
      const shotAng = Math.atan2(pr.targetY - pr.startY, pr.targetX - pr.startX);
      hit.vx += Math.cos(shotAng) * 105;
      hit.vy += Math.sin(shotAng) * 105;

      if (hit.state === CROWD_STATE.RIOTER) {
        // Radicalised protester hit by baton round -> routed!
        hit.state = CROWD_STATE.DISPERSING;
        hit.panic = 100;
        addFloatingText(hit.x, hit.y - 12, 'ROUTED!', '#38bdf8');
      } else if (hit.state === CROWD_STATE.INSTIGATOR) {
        // Instigator hit by baton round -> stunned!
        hit.stunTimer = Math.max(hit.stunTimer, 5.2);
        hit.panic = Math.min(100, hit.panic + 28);
        addFloatingText(hit.x, hit.y - 12, 'STUNNED!', '#fbbf24');
      } else if (hit.state === CROWD_STATE.PEACEFUL) {
        // Peaceful (blue) or agitated (yellow) protester -> radicalised & PR lost!
        hit.anger = 100;
        hit.state = CROWD_STATE.RIOTER;
        hit.wasRioter = true;
        if (hit.hasSign) {
          hit.hasSign = false;
          state.addDecal?.('sign', hit.x, hit.y, 12, hit.angle + (Math.random() - 0.5), hit.signColor);
        }
        state.stats.radicalized++;
        state.stats.civilianHarm++;
        const obs = checkJournalistObservation(state, hit.x, hit.y, 4, 'Baton Rounds');
        state.publicOpinion = Math.max(0, state.publicOpinion - obs.penalty);
        addFloatingText(hit.x, hit.y - 12, `RADICALISED! -${Math.round(obs.penalty)}% PR`, '#f97316');
        if (!obs.witnessed && state.batonWarnCooldown <= 0) {
          state.batonWarnCooldown = 4.5;
          pushRadio('MEDIA', 'Outrage! Baton round struck a peaceful demonstrator — crowd radicalised!', 'danger');
        }
      }
    }
    return;
  }

  if (pr.type === 'tear_gas') {
    gasClouds.push({
      x: pr.targetX,
      y: pr.targetY,
      radius: 26,
      maxRadius: pr.radius || 86,
      life: 18.0,
      maxLife: 18.0,
      peacefulPenaltyCooldown: 0,
    });
    audio.playGasPop();
    return;
  }

  if (pr.type === 'flashbang') {
    audio.playFlashbang();
    state.addShake?.(7.5);
    state.flashEffects.push({
      x: pr.targetX,
      y: pr.targetY,
      radius: pr.radius || 68,
      life: 0.5,
      maxLife: 0.5,
    });

    let peacefulHit = 0;
    let riotersHit = 0;
    const blastR = pr.radius || 68;
    for (const p of crowd) {
      if (!p.active) continue;
      const d = Math.hypot(p.x - pr.targetX, p.y - pr.targetY);
      if (d < blastR) {
        p.stunTimer = Math.max(p.stunTimer, 4.8);
        if (p.state === CROWD_STATE.PEACEFUL) {
          p.anger += 48;
          peacefulHit++;
        } else if (p.state === CROWD_STATE.RIOTER) {
          p.panic += 42;
          riotersHit++;
        } else if (p.state === CROWD_STATE.INSTIGATOR) {
          riotersHit++;
        }
      }
    }

    // Check journalists caught in flashbang blast -> stunned + opinion penalty
    for (const j of state.journalists || []) {
      if (!j.active) continue;
      if (Math.hypot(j.x - pr.targetX, j.y - pr.targetY) < blastR) {
        applyToolHitToJournalist(state, j, 'Flashbang', 5, 6.5);
      }
    }

    if (peacefulHit >= 2 && peacefulHit > riotersHit) {
      const pen = Math.min(8, peacefulHit * 1.6);
      state.stats.civilianHarm += peacefulHit;
      state.publicOpinion = Math.max(0, state.publicOpinion - pen);
      addFloatingText(pr.targetX, pr.targetY - 14, `FLASHBANG ON PEACEFUL -${Math.round(pen)}% PR`, '#ef4444');
      pushRadio('MEDIA', 'Criticism! Flashbang detonated amongst peaceful demonstrators!', 'danger');
    } else if (riotersHit > 0) {
      addFloatingText(pr.targetX, pr.targetY - 14, `STUNNED ${riotersHit} RIOTERS`, '#fbbf24');
    }
    return;
  }

  if (pr.type === 'molotov') {
    const hazards = state.hazards || [];
    // Standing floodwater prevents petrol bombs from igniting!
    for (let hIdx = 0; hIdx < hazards.length; hIdx++) {
      const hz = hazards[hIdx];
      if (hz.type === 'flood_water' && Math.hypot(pr.targetX - hz.x, pr.targetY - hz.y) < hz.r + 10) {
        audio.playExtinguish();
        addFloatingText(pr.targetX, pr.targetY - 10, 'DOUSED BY FLOODWATER', '#38bdf8');
        return;
      }
    }

    audio.playMolotov();
    state.addShake?.(9.5);
    state.addDecal?.('scorch', pr.targetX, pr.targetY, 34, Math.random() * Math.PI * 2);

    // Check if petrol bomb ignites a flammable fuel spill!
    let ignitedFuel = false;
    for (let hIdx = hazards.length - 1; hIdx >= 0; hIdx--) {
      const hz = hazards[hIdx];
      if (hz.type === 'fuel_spill' && Math.hypot(pr.targetX - hz.x, pr.targetY - hz.y) < hz.r + 30) {
        hazards.splice(hIdx, 1);
        ignitedFuel = true;
        state.addShake?.(13);
        state.addDecal?.('scorch', hz.x, hz.y, hz.r + 10, Math.random() * Math.PI * 2);
        fires.push({
          x: hz.x,
          y: hz.y,
          radius: Math.max(46, Math.round(hz.r * 0.92)),
          intensity: 1.35,
          life: 58,
        });
        addFloatingText(hz.x, hz.y - 14, 'FUEL SPILL IGNITED!', '#fb923c');
        pushRadio('ALERT', 'A petrol bomb ignited a diesel spill — major fire on the carriageway!', 'danger');
      }
    }

    if (!ignitedFuel) {
      fires.push({
        x: pr.targetX,
        y: pr.targetY,
        radius: 36,
        intensity: 1.0,
        life: 32,
      });
      pushRadio('ALERT', 'Petrol bomb impact! Deploy Water Cannon to extinguish the fire!', 'warn');
    }

    for (let k = 0; k < (ignitedFuel ? 22 : 14); k++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 30 + Math.random() * 62;
      particles.push({
        type: 'fire',
        x: pr.targetX,
        y: pr.targetY,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9,
        size: 5 + Math.random() * 4,
      });
    }
    return;
  }

  if (pr.type === 'brick') {
    // Check impact against nearest officer
    for (const squad of squads) {
      if (squad.downed) continue;
      const formDef = FORMATIONS[squad.formation] || FORMATIONS.line;
      for (const m of squad.members) {
        if (m.downed) continue;
        const d = Math.hypot(m.x - pr.targetX, m.y - pr.targetY);
        const hitR = squad.isVehicle ? 26 : 16;
        if (d < hitR) {
          if (squad.isVehicle) {
            audio.playShieldHit();
            return;
          }
          const incomingAngle = Math.atan2(pr.startY - m.y, pr.startX - m.x);
          const angleDiff = Math.abs(normalizeAngle(incomingAngle - m.angle));
          const hasShield = squad.type === 'shield' && !squad.batonCharging;
          const shielded = hasShield && angleDiff <= formDef.shieldArc * 0.55;

          let dmg = squad.batonCharging ? 9.0 : 11;
          if (shielded) {
            dmg = squad.bracing ? 0.5 : 2.2;
            audio.playShieldHit();
            for (let s = 0; s < 4; s++) {
              particles.push({
                type: 'spark',
                x: m.x + Math.cos(m.angle) * 9,
                y: m.y + Math.sin(m.angle) * 9,
                vx: (Math.random() - 0.5) * 90,
                vy: (Math.random() - 0.5) * 90,
                life: 0.22,
                maxLife: 0.22,
                size: 2.5,
              });
            }
          } else {
            audio.playOfficerHit();
            m.hitFlash = 0.35;
          }

          damageOfficer(state, squad, m, dmg);
          return;
        }
      }
    }
  }
}

export function damageOfficer(state, squad, member, amount) {
  if (member.downed || amount <= 0) return;
  member.hp -= amount;
  if (amount >= 5) member.hitFlash = 0.32;
  if (member.hp <= 0) {
    member.hp = 0;
    member.downed = true;
    state.stats.officersDowned++;
    state.addFloatingText(member.x, member.y - 12, 'OFFICER DOWN!', '#ef4444');
    state.pushRadio(squad.callsign, `Officer incapacitated! Pull back or reinforce flanks!`, 'danger');
    state.audio.playOfficerDown();
  }
}

function updateGasClouds(state, dt) {
  const { gasClouds, crowd, squads, mission, addFloatingText, pushRadio } = state;
  const wind = mission.wind || { x: 8, y: 0 };

  for (let i = gasClouds.length - 1; i >= 0; i--) {
    const g = gasClouds[i];
    g.life -= dt;
    if (g.life <= 0) {
      gasClouds.splice(i, 1);
      continue;
    }

    // Expand quickly then drift gently with wind
    g.radius += (g.maxRadius - g.radius) * Math.min(1, dt * 1.7);
    g.x += wind.x * dt * 0.32;
    g.y += wind.y * dt * 0.32;

    if (g.peacefulPenaltyCooldown > 0) g.peacefulPenaltyCooldown -= dt;

    let peacefulAffected = 0;
    for (const p of crowd) {
      if (!p.active) continue;
      const d = Math.hypot(p.x - g.x, p.y - g.y);
      if (d < g.radius) {
        const strength = 1 - d / g.radius;
        p.gasExposure = Math.min(1, p.gasExposure + dt * 1.05);
        // Push away from gas core
        const awayX = (p.x - g.x) / (d || 1);
        const awayY = (p.y - g.y) / (d || 1);
        p.vx += awayX * 40 * strength * dt;
        p.vy += awayY * 40 * strength * dt;

        if (p.state === CROWD_STATE.PEACEFUL) {
          p.anger += dt * (20 + 27 * strength);
          p.panic += dt * 25 * strength;
          peacefulAffected++;
        } else if (p.state === CROWD_STATE.RIOTER) {
          p.panic += dt * (31 + 32 * strength);
        } else if (p.state === CROWD_STATE.INSTIGATOR) {
          p.panic += dt * 13 * strength;
        }
      }
    }

    // Journalists caught inside tear gas cloud are stunned & penalised
    for (const j of state.journalists || []) {
      if (!j.active) continue;
      const d = Math.hypot(j.x - g.x, j.y - g.y);
      if (d < g.radius) {
        const strength = 1 - d / g.radius;
        j.gasExposure = Math.min(1, j.gasExposure + dt * 1.15);
        const awayX = (j.x - g.x) / (d || 1);
        const awayY = (j.y - g.y) / (d || 1);
        applyToolHitToJournalist(
          state,
          j,
          'CS Tear Gas',
          5,
          5.5,
          awayX * 42 * strength * dt,
          awayY * 42 * strength * dt
        );
      }
    }

    if (peacefulAffected >= 2 && g.peacefulPenaltyCooldown <= 0) {
      g.peacefulPenaltyCooldown = 3.6;
      const basePen = Math.min(6, 1.5 + peacefulAffected * 0.65);
      const obs = checkJournalistObservation(state, g.x, g.y, basePen, 'CS Tear Gas');
      state.stats.civilianHarm += Math.min(3, peacefulAffected);
      state.publicOpinion = Math.max(0, state.publicOpinion - obs.penalty);
      addFloatingText(g.x, g.y - 16, `GAS ON PEACEFUL -${Math.round(obs.penalty)}% PR`, '#ef4444');
      if (!obs.witnessed) {
        pushRadio('MEDIA', 'Outrage! Tear gas drifting into peaceful protesters!', 'danger');
      }
    }

    // Gas slows non-grenadier officers slightly without damaging them (gas masks equipped)
    for (const sq of squads) {
      if (sq.downed || sq.isVehicle || sq.type === 'grenadier') continue;
      for (const m of sq.members) {
        if (m.downed) continue;
        if (Math.hypot(m.x - g.x, m.y - g.y) < g.radius * 0.8) {
          m.vx *= 0.82;
          m.vy *= 0.82;
        }
      }
    }
  }
}

function updateFires(state, dt) {
  const { fires, squads, crowd, particles } = state;

  for (let i = fires.length - 1; i >= 0; i--) {
    const f = fires[i];
    if (!f.persistent) {
      f.life -= dt;
      if (f.life <= 0) {
        fires.splice(i, 1);
        continue;
      }
    }

    if (Math.random() < 0.65) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * f.radius * 0.7;
      particles.push({
        type: 'fire',
        x: f.x + Math.cos(a) * r,
        y: f.y + Math.sin(a) * r,
        vx: (Math.random() - 0.5) * 14,
        vy: -14 - Math.random() * 18,
        life: 0.4 + Math.random() * 0.28,
        maxLife: 0.68,
        size: 4 + Math.random() * 4 * f.intensity,
      });
    }

    // Damage foot officers standing in fire
    for (const sq of squads) {
      if (sq.downed || sq.isVehicle) continue;
      for (const m of sq.members) {
        if (m.downed) continue;
        const d = Math.hypot(m.x - f.x, m.y - f.y);
        if (d < f.radius + 6) {
          damageOfficer(state, sq, m, 17 * f.intensity * dt);
        }
      }
    }

    // Repel crowd away from flames
    for (const p of crowd) {
      if (!p.active) continue;
      const d = Math.hypot(p.x - f.x, p.y - f.y);
      if (d < f.radius + 26) {
        const nx = (p.x - f.x) / (d || 1);
        const ny = (p.y - f.y) / (d || 1);
        p.vx += nx * 92 * dt;
        p.vy += ny * 92 * dt;
        if (p.state === CROWD_STATE.PEACEFUL) {
          p.panic += dt * 20;
        }
      }
    }
  }
}

function updateParticles(state, dt) {
  const { particles, flashEffects, floatingTexts } = state;

  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.life -= dt;
    if (pt.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.type === 'spark') {
      pt.vx *= 0.92;
      pt.vy *= 0.92;
    }
  }

  for (let i = flashEffects.length - 1; i >= 0; i--) {
    flashEffects[i].life -= dt;
    if (flashEffects[i].life <= 0) flashEffects.splice(i, 1);
  }

  const drumWaves = state.drumWaves || [];
  for (let i = drumWaves.length - 1; i >= 0; i--) {
    const w = drumWaves[i];
    w.life -= dt;
    if (w.life <= 0) {
      drumWaves.splice(i, 1);
      continue;
    }
    const prog = 1 - w.life / w.maxLife;
    w.radius = 26 + prog * (w.maxRadius - 26);
  }

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.life -= dt;
    ft.y -= 18 * dt;
    if (ft.life <= 0) floatingTexts.splice(i, 1);
  }
}

function updateCrowdAgents(state, dt) {
  const { crowd, squads, map, projectiles, mission, addFloatingText, pushRadio } = state;

  // Build spatial hash for fast O(N) crowd separation & instigator aura
  const cell = 34;
  const grid = new Map();
  for (let i = 0; i < crowd.length; i++) {
    const p = crowd[i];
    if (!p.active) continue;
    p.beingArrested = false;
    const key = `${Math.floor(p.x / cell)},${Math.floor(p.y / cell)}`;
    let bucket = grid.get(key);
    if (!bucket) {
      bucket = [];
      grid.set(key, bucket);
    }
    bucket.push(p);
  }

  const hasMultiPZ = map.protectedZones.length > 1;
  const pz0 = map.protectedZones[0];
  const pz0Center = pz0 ? getZoneCenter(pz0) : { x: 150, y: map.height * 0.5 };
  const defaultTargetX = pz0Center.x;
  const defaultTargetY = pz0Center.y;
  const hazards = state.hazards || [];
  const navBudgetRef = { remaining: 6 };

  // Gather active officers list for fast collision checks
  const officerRefs = [];
  for (const sq of squads) {
    if (sq.downed) continue;
    const formDef = FORMATIONS[sq.formation] || FORMATIONS.line;
    for (const m of sq.members) {
      if (!m.downed) {
        officerRefs.push({ squad: sq, member: m, formDef });
      }
    }
  }

  let protectedBreaches = 0;
  let totalActive = 0;
  let totalAngerSum = 0;

  for (let i = 0; i < crowd.length; i++) {
    const p = crowd[i];
    if (!p.active) continue;
    totalActive++;

    const pzCenter = hasMultiPZ ? getNearestProtectedCenter(map, p.x, p.y) : null;
    const targetX = pzCenter ? pzCenter.x : defaultTargetX;
    const targetY = pzCenter ? pzCenter.y : defaultTargetY;

    let hazardSpeedMult = 1.0;
    let onRubble = false;
    for (let hIdx = 0; hIdx < hazards.length; hIdx++) {
      const hz = hazards[hIdx];
      if (Math.hypot(p.x - hz.x, p.y - hz.y) < hz.r) {
        if (hz.type === 'rubble') {
          hazardSpeedMult = 0.68;
          onRubble = true;
        } else if (hz.type === 'flood_water') {
          hazardSpeedMult = 0.76;
        } else if (hz.type === 'fuel_spill') {
          hazardSpeedMult = 0.8;
        }
        break;
      }
    }

    if (p.gasExposure > 0) p.gasExposure = Math.max(0, p.gasExposure - dt * 0.6);
    if (p.wetTimer > 0) p.wetTimer = Math.max(0, p.wetTimer - dt);
    if (p.throwAnim > 0) p.throwAnim = Math.max(0, p.throwAnim - dt);
    if (p.batonHitCooldown > 0) p.batonHitCooldown = Math.max(0, p.batonHitCooldown - dt);
    if (p.intimidatedTimer > 0) p.intimidatedTimer = Math.max(0, p.intimidatedTimer - dt);

    if (p.stunTimer > 0) {
      p.stunTimer = Math.max(0, p.stunTimer - dt);
      p.vx *= 0.85;
      p.vy *= 0.85;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      resolveMapCollision(map, p, WORLD.CROWD_RADIUS);
      totalAngerSum += p.state === CROWD_STATE.PEACEFUL ? p.anger : 100;
      continue;
    }

    // Check if dispersing (or cleanly redirected peaceful) agent reached an Escape Exit
    if (
      (p.state === CROWD_STATE.DISPERSING || (p.state === CROWD_STATE.PEACEFUL && p.compliance >= 20)) &&
      isInExitZone(map, p.x, p.y)
    ) {
      p.active = false;
      state.stats.dispersed++;
      continue;
    }

    // Instigator megaphone aura
    if (p.state === CROWD_STATE.INSTIGATOR) {
      p.rallyPulse += dt;
      if (p.rallyPulse >= 3.1) {
        p.rallyPulse = 0;
        if (Math.random() < 0.35) state.audio.playMegaphone?.();
        // Inflame nearby peaceful protesters and rally rioters
        for (const other of crowd) {
          if (!other.active || other.id === p.id) continue;
          const d = Math.hypot(other.x - p.x, other.y - p.y);
          if (d < 130) {
            if (other.state === CROWD_STATE.PEACEFUL) {
              other.anger = Math.min(100, other.anger + 9.5);
            } else if (other.state === CROWD_STATE.RIOTER) {
              other.panic = Math.max(0, other.panic - 16);
            }
          }
        }
      }
    }

    // State transitions
    if (p.state === CROWD_STATE.PEACEFUL) {
      if (p.anger >= 100) {
        p.state = CROWD_STATE.RIOTER;
        p.wasRioter = true;
        if (p.navPath) p.navPath.length = 0;
        if (p.hasSign) {
          p.hasSign = false;
          state.addDecal?.('sign', p.x, p.y, 12, p.angle + (Math.random() - 0.5), p.signColor);
        }
        state.stats.radicalized++;
        state.publicOpinion = Math.max(0, state.publicOpinion - 1.2);
        if (Math.random() < 0.35) {
          addFloatingText(p.x, p.y - 10, 'RADICALISED!', '#f97316');
        }
      } else if (p.compliance >= 100 || p.panic >= 82) {
        p.state = CROWD_STATE.DISPERSING;
        if (p.navPath) p.navPath.length = 0;
        if (p.hasSign && Math.random() < 0.5) {
          p.hasSign = false;
          state.addDecal?.('sign', p.x, p.y, 12, p.angle + (Math.random() - 0.5), p.signColor);
        }
      } else {
        // Gentle calm down if left alone
        p.anger = Math.max(10, p.anger - dt * 1.0);
      }
    } else if (p.state === CROWD_STATE.RIOTER) {
      if (p.panic >= 100) {
        p.state = CROWD_STATE.DISPERSING;
        if (p.navPath) p.navPath.length = 0;
      } else {
        p.panic = Math.max(0, p.panic - dt * 2.5);
      }
    } else if (p.state === CROWD_STATE.INSTIGATOR) {
      // Instigators rarely flee unless almost nobody is left and heavily panicked
      if (p.panic >= 145) {
        p.state = CROWD_STATE.DISPERSING;
        if (p.navPath) p.navPath.length = 0;
      } else {
        p.panic = Math.max(0, p.panic - dt * 3.5);
      }
    }

    // Desired movement vector based on psychological state
    let ax = 0;
    let ay = 0;
    let maxSpeed = 34;
    let navGoalX = targetX;
    let navGoalY = targetY;
    let headingToExit = false;

    if (p.state === CROWD_STATE.DISPERSING) {
      headingToExit = true;
      hazardSpeedMult = Math.max(hazardSpeedMult, 0.85);
      let dir = null;
      if (p.navPath && p.navPath.length > 0) {
        while (p.navPath.length > 0 && Math.hypot(p.navPath[0].x - p.x, p.navPath[0].y - p.y) < 18) {
          p.navPath.shift();
        }
        if (p.navPath.length > 0) {
          const wp = p.navPath[0];
          const wdx = wp.x - p.x;
          const wdy = wp.y - p.y;
          const wd = Math.hypot(wdx, wdy) || 1;
          dir = { dx: wdx / wd, dy: wdy / wd };
        }
      }
      if (!dir) {
        const flow = sampleExitFlow(map, p.x, p.y);
        const fLen = Math.hypot(flow.dx, flow.dy);
        if (fLen > 0.08) {
          dir = { dx: flow.dx / fLen, dy: flow.dy / fLen };
        } else {
          const ex = getNearestExitCenter(map, p.x, p.y);
          dir = steerAroundObstacles(map, p, ex.x, ex.y, dt, false, navBudgetRef);
        }
      }
      ax += dir.dx * 195;
      ay += dir.dy * 195;
      maxSpeed = 92;
    } else if (p.state === CROWD_STATE.PEACEFUL) {
      const dx = targetX - p.x;
      const dy = targetY - p.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (mission.crowdConfig?.peacefulMarch) {
        if (p.compliance >= 30) {
          headingToExit = true;
          hazardSpeedMult = Math.max(hazardSpeedMult, 0.85);
          let dir = null;
          if (p.navPath && p.navPath.length > 0) {
            while (p.navPath.length > 0 && Math.hypot(p.navPath[0].x - p.x, p.navPath[0].y - p.y) < 18) {
              p.navPath.shift();
            }
            if (p.navPath.length > 0) {
              const wp = p.navPath[0];
              const wdx = wp.x - p.x;
              const wdy = wp.y - p.y;
              const wd = Math.hypot(wdx, wdy) || 1;
              dir = { dx: wdx / wd, dy: wdy / wd };
            }
          }
          if (!dir) {
            const flow = sampleExitFlow(map, p.x, p.y);
            const fLen = Math.hypot(flow.dx, flow.dy);
            if (fLen > 0.08) {
              dir = { dx: flow.dx / fLen, dy: flow.dy / fLen };
            } else {
              const ex = getNearestExitCenter(map, p.x, p.y);
              dir = steerAroundObstacles(map, p, ex.x, ex.y, dt, false, navBudgetRef);
            }
          }
          ax += dir.dx * 148;
          ay += dir.dy * 148;
          maxSpeed = 76;
        } else {
          if (dist > 36) {
            const steer = steerAroundObstacles(map, p, targetX, targetY, dt, true, navBudgetRef);
            ax += steer.dx * 46;
            ay += steer.dy * 46;
          }
          const sway = state.elapsed * 0.65 + p.seed * 20;
          ax += Math.cos(sway) * 5;
          ay += Math.sin(sway * 1.3) * 5;
          maxSpeed = 35;
        }
      } else {
        // Mill around protest zone & gently gravitate toward rally front without charging shields
        if (dist > 280) {
          const steer = steerAroundObstacles(map, p, targetX, targetY, dt, true, navBudgetRef);
          ax += steer.dx * 22;
          ay += steer.dy * 22;
        }
        // Subtle organic sway
        const sway = state.elapsed * 0.65 + p.seed * 20;
        ax += Math.cos(sway) * 10;
        ay += Math.sin(sway * 1.3) * 10;
        maxSpeed = 31;
      }
    } else if (p.state === CROWD_STATE.RIOTER) {
      // Advance aggressively toward protected zone or nearby officers
      let goalX = targetX;
      let goalY = targetY;
      let nearestOff = null;
      let nearestD = 190;

      for (let k = 0; k < officerRefs.length; k++) {
        const ref = officerRefs[k];
        const d = Math.hypot(ref.member.x - p.x, ref.member.y - p.y);
        if (d < nearestD) {
          nearestD = d;
          nearestOff = ref;
        }
      }

      if (nearestOff) {
        goalX = nearestOff.member.x;
        goalY = nearestOff.member.y;
      }
      navGoalX = goalX;
      navGoalY = goalY;

      if (p.intimidatedTimer <= 0) {
        const steer = steerAroundObstacles(map, p, goalX, goalY, dt, !nearestOff, navBudgetRef);
        ax += steer.dx * 68;
        ay += steer.dy * 68;
      }
      maxSpeed = p.intimidatedTimer > 0 ? 36 : 46;

      // Throwing bricks / Molotovs (rubble piles supply loose masonry for faster throwing)
      p.throwCooldown -= dt * (onRubble ? 1.45 : 1.0);
      if (nearestOff && nearestD > 55 && nearestD < 185 && p.throwCooldown <= 0) {
        if (hasLineOfSight(map, p.x, p.y, nearestOff.member.x, nearestOff.member.y)) {
          const isMolotov =
            mission.crowdConfig.molotovChance > 0 &&
            Math.random() < mission.crowdConfig.molotovChance &&
            state.fires.length < 7;
          p.throwCooldown = isMolotov ? 12.0 + Math.random() * 5.5 : 4.6 + Math.random() * 4.8;
          p.throwAnim = 0.48;

          const jitter = isMolotov ? 22 : 16;
          projectiles.push({
            type: isMolotov ? 'molotov' : 'brick',
            fromPolice: false,
            x: p.x,
            y: p.y,
            startX: p.x,
            startY: p.y,
            targetX: nearestOff.member.x + (Math.random() - 0.5) * jitter,
            targetY: nearestOff.member.y + (Math.random() - 0.5) * jitter,
            t: 0,
            duration: Math.max(0.65, nearestD / 170),
            arcZ: 0,
          });
        } else {
          p.throwCooldown = 1.6;
        }
      }
    } else if (p.state === CROWD_STATE.INSTIGATOR) {
      // Stay behind front line (~130px from officers) while staying near rioters
      let closestOff = null;
      let minD = 9999;
      for (let k = 0; k < officerRefs.length; k++) {
        const d = Math.hypot(officerRefs[k].member.x - p.x, officerRefs[k].member.y - p.y);
        if (d < minD) {
          minD = d;
          closestOff = officerRefs[k].member;
        }
      }
      if (closestOff && minD < 125) {
        let awayX = (p.x - closestOff.x) / (minD || 1);
        let awayY = (p.y - closestOff.y) / (minD || 1);
        if (isBlocked(map, p.x + awayX * 20, p.y + awayY * 20, WORLD.CROWD_RADIUS + 2)) {
          const side = p.avoidSide || 1;
          const tanX = -awayY * side;
          const tanY = awayX * side;
          if (!isBlocked(map, p.x + tanX * 20, p.y + tanY * 20, WORLD.CROWD_RADIUS + 2)) {
            awayX = tanX;
            awayY = tanY;
          } else {
            awayX = -tanX;
            awayY = -tanY;
          }
        }
        ax += awayX * 66;
        ay += awayY * 66;
      } else {
        const dist = Math.hypot(targetX - p.x, targetY - p.y) || 1;
        if (dist > 340) {
          const steer = steerAroundObstacles(map, p, targetX, targetY, dt, true, navBudgetRef);
          ax += steer.dx * 30;
          ay += steer.dy * 30;
        }
      }
      maxSpeed = 44;
    }

    const desiredForceMag = Math.hypot(ax, ay);

    // Crowd-to-crowd separation via spatial hash
    const cx = Math.floor(p.x / cell);
    const cy = Math.floor(p.y / cell);
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        const bucket = grid.get(`${cx + ox},${cy + oy}`);
        if (!bucket) continue;
        for (let b = 0; b < bucket.length; b++) {
          const other = bucket[b];
          if (other.id === p.id) continue;
          const dx = p.x - other.x;
          const dy = p.y - other.y;
          const dSq = dx * dx + dy * dy;
          const minDist = WORLD.CROWD_RADIUS * 2.25;
          if (dSq > 0.001 && dSq < minDist * minDist) {
            const d = Math.sqrt(dSq);
            const push = ((minDist - d) / minDist) * 150;
            ax += (dx / d) * push;
            ay += (dy / d) * push;
          }
        }
      }
    }

    // Interaction with Police Officers & Formations (Line, Wedge, Echelon, Box)
    let pushedByShield = false;
    for (let k = 0; k < officerRefs.length; k++) {
      const { squad, member: m, formDef } = officerRefs[k];
      const dx = p.x - m.x;
      const dy = p.y - m.y;
      const dist = Math.hypot(dx, dy) || 0.01;
      const contactDist = squad.isVehicle ? 32 : WORLD.UNIT_RADIUS + WORLD.CROWD_RADIUS + 8;

      if (dist < contactDist + 10) {
        const nx = dx / dist;
        const ny = dy / dist;
        const fx = Math.cos(squad.angle);
        const fy = Math.sin(squad.angle);
        // Right vector of squad
        const rx = -fy;
        const ry = fx;

        const isShield = squad.type === 'shield';
        const batonMode = isShield && squad.batonCharging;
        const pushStrength =
          (isShield ? 185 * formDef.pushMult : squad.isVehicle ? 225 : 105) *
          (squad.bracing ? 2.35 : batonMode ? 0.85 : 1.0);

        if (dist < contactDist + (batonMode ? 7 : 0)) {
          // Baton Charge strike check
          if (
            batonMode &&
            m.batonStrikeCooldown <= 0 &&
            p.batonHitCooldown <= 0 &&
            p.state !== CROWD_STATE.DISPERSING &&
            p.state !== CROWD_STATE.ARRESTED
          ) {
            m.batonAnim = 0.36;
            m.batonStrikeCooldown = 0.58;
            p.batonHitCooldown = 1.45;

            // Sharp baton knockback + impact sparks
            p.vx += nx * 105;
            p.vy += ny * 105;
            state.audio.playBatonHit?.();
            for (let s = 0; s < 4; s++) {
              state.particles.push({
                type: 'spark',
                x: (p.x + m.x) * 0.5,
                y: (p.y + m.y) * 0.5,
                vx: (Math.random() - 0.5) * 80,
                vy: (Math.random() - 0.5) * 80,
                life: 0.24,
                maxLife: 0.24,
                size: 2.3,
              });
            }

            if (p.state === CROWD_STATE.RIOTER) {
              // Orange (radicalised) rioter hit by baton -> immediately disperses!
              p.state = CROWD_STATE.DISPERSING;
              p.panic = 100;
              if (p.navPath) p.navPath.length = 0;
              if (Math.random() < 0.45) {
                addFloatingText(p.x, p.y - 12, 'ROUTED!', '#38bdf8');
              }
            } else if (p.state === CROWD_STATE.PEACEFUL) {
              if (p.anger <= 60) {
                // Blue (peaceful) -> escalates one level to Yellow (agitated)
                p.anger = 74;
                state.stats.civilianHarm++;
                const obs = checkJournalistObservation(state, p.x, p.y, 1.5, 'Baton Charge');
                state.publicOpinion = Math.max(0, state.publicOpinion - obs.penalty);
                if (obs.witnessed || Math.random() < 0.55) {
                  addFloatingText(p.x, p.y - 12, `AGITATED! -${Math.round(obs.penalty)}% PR`, '#fbbf24');
                }
                if (!obs.witnessed && state.batonWarnCooldown <= 0) {
                  state.batonWarnCooldown = 4.5;
                  pushRadio('MEDIA', 'Batons struck peaceful protesters — crowd escalating!', 'warn');
                }
              } else {
                // Yellow (agitated) -> escalates one level to Orange (radicalised rioter)
                p.anger = 100;
                p.state = CROWD_STATE.RIOTER;
                p.wasRioter = true;
                if (p.hasSign) {
                  p.hasSign = false;
                  state.addDecal?.('sign', p.x, p.y, 12, p.angle + (Math.random() - 0.5), p.signColor);
                }
                state.stats.radicalized++;
                state.stats.civilianHarm++;
                const obs = checkJournalistObservation(state, p.x, p.y, 2.5, 'Baton Charge');
                state.publicOpinion = Math.max(0, state.publicOpinion - obs.penalty);
                addFloatingText(p.x, p.y - 12, `RADICALISED! -${Math.round(obs.penalty)}% PR`, '#f97316');
                if (!obs.witnessed && state.batonWarnCooldown <= 0) {
                  state.batonWarnCooldown = 4.5;
                  pushRadio('MEDIA', 'Excessive baton force radicalised demonstrators into rioters!', 'danger');
                }
              }
            } else if (p.state === CROWD_STATE.INSTIGATOR) {
              // Rattles & briefly staggers Instigators
              p.stunTimer = Math.max(p.stunTimer, 1.2);
              p.panic += 24;
            }
          }
        }

        if (dist < contactDist) {
          pushedByShield = true;
          if (isShield && !batonMode && m.pushAnim <= 0.04) {
            m.pushAnim = 0.28;
          }
          const overlap = (contactDist - dist) / contactDist;

          // Base push away from officer + forward shield push
          ax += (nx * 0.65 + fx * 0.55) * pushStrength * (0.65 + overlap);
          ay += (ny * 0.65 + fy * 0.55) * pushStrength * (0.65 + overlap);

          // Formation-specific Wendover physics!
          if (isShield && squad.formation === 'wedge') {
            // Wedge splits crowd strongly to the left or right of squad centerline!
            const sideDot = (p.x - squad.x) * rx + (p.y - squad.y) * ry;
            const sideSign = sideDot >= 0 ? 1 : -1;
            ax += rx * sideSign * 185 * (formDef.splitForce || 1.5);
            ay += ry * sideSign * 185 * (formDef.splitForce || 1.5);
          } else if (isShield && formDef.deflectSide !== 0) {
            // Echelon funnels/herds crowd cleanly along the angled shield face!
            const sideSign = formDef.deflectSide;
            const echelonForce = squad.bracing ? 245 : 190;
            ax += rx * sideSign * echelonForce;
            ay += ry * sideSign * echelonForce;
            // Bonus peaceful compliance when cleanly funnelled by raised shields
            if (!batonMode && p.state === CROWD_STATE.PEACEFUL) {
              p.compliance += dt * (squad.bracing ? 72 : 44);
            }
          }

          // Psychological response to shield contact (skipped when beating with batons)
          if (p.state === CROWD_STATE.PEACEFUL && !batonMode) {
            const flow = sampleExitFlow(map, p.x, p.y);
            // If pushed or deflected by Echelon roughly towards an exit, comply & disperse cleanly!
            const effPushX = isShield && formDef.deflectSide !== 0 ? fx * 0.45 + rx * formDef.deflectSide * 0.89 : fx;
            const effPushY = isShield && formDef.deflectSide !== 0 ? fy * 0.45 + ry * formDef.deflectSide * 0.89 : fy;
            const alignedWithExit = effPushX * flow.dx + effPushY * flow.dy;
            if (alignedWithExit > -0.25) {
              p.compliance += dt * (squad.bracing ? 58 : 30);
            } else {
              // Pushing peaceful crowd away from exits (trapping/kettling!) builds anger
              p.anger += dt * 16;
            }
          } else if (p.state === CROWD_STATE.RIOTER) {
            p.panic += dt * (squad.bracing ? 35 : 14);
            // Rioters deal melee shove damage — halted if intimidated by Demonstrate Force!
            if (!squad.isVehicle && p.intimidatedTimer <= 0) {
              const incomingAngle = Math.atan2(p.y - m.y, p.x - m.x);
              const diff = Math.abs(normalizeAngle(incomingAngle - m.angle));
              const protectedByShield = isShield && !batonMode && diff <= formDef.shieldArc * 0.55;
              const meleeDmg = protectedByShield
                ? (squad.bracing ? 0.35 : 1.55)
                : batonMode
                  ? 6.8
                  : 9.5;
              damageOfficer(state, squad, m, meleeDmg * dt);
            }
          }
        }
      }
    }

    // Deterrence from active Water Cannon Sweep arcs (crowds avoid crossing the swept zone)
    for (let sIdx = 0; sIdx < squads.length; sIdx++) {
      const sq = squads[sIdx];
      if (sq.downed || !sq.isVehicle || !sq.waterActive || !sq.waterValveOpen || sq.waterMode !== 'sweep') continue;
      const truck = sq.members[0];
      if (!truck || truck.downed) continue;

      const sdx = p.x - truck.x;
      const sdy = p.y - truck.y;
      const sDist = Math.hypot(sdx, sdy) || 0.01;
      const sweepLen = sq.waterStreamLen || 280;
      const halfArc = sq.waterSweepHalfAngle || 0.62;

      if (sDist < sweepLen + 38) {
        const angToP = Math.atan2(sdy, sdx);
        const relAng = normalizeAngle(angToP - sq.waterCenterAngle);
        if (Math.abs(relAng) < halfArc + 0.16) {
          const proximity = 1 - Math.min(1, sDist / (sweepLen + 38));
          const radX = sdx / sDist;
          const radY = sdy / sDist;
          // Tangential nudge toward whichever edge of the swept arc is closer
          const sideSign = relAng >= 0 ? 1 : -1;
          const tanX = -radY * sideSign;
          const tanY = radX * sideSign;

          const baseDeter =
            p.state === CROWD_STATE.PEACEFUL
              ? 225
              : p.state === CROWD_STATE.RIOTER
                ? 160
                : 175;
          const strength = baseDeter * (0.55 + proximity * 0.75);
          ax += (radX * 0.78 + tanX * 0.45) * strength;
          ay += (radY * 0.78 + tanY * 0.45) * strength;

          if (p.state === CROWD_STATE.RIOTER) {
            p.panic += dt * 10;
          } else if (p.state === CROWD_STATE.PEACEFUL) {
            p.compliance += dt * 8.5;
          }
        }
      }
    }

    // Demonstrate Force acoustic intimidation (shield drumming)
    for (let sIdx = 0; sIdx < squads.length; sIdx++) {
      const sq = squads[sIdx];
      if (sq.downed || !sq.demonstrating) continue;

      // Measure distance to nearest alive officer in the drumming line
      let bestDist = Infinity;
      let refX = sq.x;
      let refY = sq.y;
      for (let mIdx = 0; mIdx < sq.members.length; mIdx++) {
        const m = sq.members[mIdx];
        if (m.downed) continue;
        const d = Math.hypot(p.x - m.x, p.y - m.y);
        if (d < bestDist) {
          bestDist = d;
          refX = m.x;
          refY = m.y;
        }
      }

      if (bestDist < 230) {
        const nx = (p.x - refX) / (bestDist || 1);
        const ny = (p.y - refY) / (bestDist || 1);
        const prox = 1 - bestDist / 230;

        if (p.state === CROWD_STATE.PEACEFUL) {
          // Peaceful (blue) and Agitated (yellow) protesters are scared off and move away from the noise
          const scarePush = 150 + prox * 110;
          ax += nx * scarePush;
          ay += ny * scarePush;
          p.compliance += dt * (17 + prox * 24);
        } else if (p.state === CROWD_STATE.RIOTER && bestDist < 190) {
          // Radicalised (orange) rioters stop melee attacking and back off slightly from the unit
          p.intimidatedTimer = Math.max(p.intimidatedTimer, 0.55);
          if (bestDist < 118) {
            const backoff = (1 - bestDist / 118) * 140 + 32;
            ax += nx * backoff;
            ay += ny * backoff;
          }
        }
      }
    }

    // Integrate velocity & clamp speed
    maxSpeed *= hazardSpeedMult;
    p.vx += ax * dt;
    p.vy += ay * dt;
    p.vx *= Math.pow(0.16, dt);
    p.vy *= Math.pow(0.16, dt);

    const spd = Math.hypot(p.vx, p.vy);
    if (spd > maxSpeed) {
      p.vx = (p.vx / spd) * maxSpeed;
      p.vy = (p.vy / spd) * maxSpeed;
    }

    const prevX = p.x;
    const prevY = p.y;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (spd > 6) {
      p.walkPhase += spd * dt * 0.22;
    }

    const preResolveX = p.x;
    const preResolveY = p.y;
    const hitWall = resolveMapCollision(map, p, WORLD.CROWD_RADIUS);

    // Smoothly slide around obstacle corners when grazing walls instead of snagging dead
    if (hitWall && !pushedByShield) {
      const pushX = p.x - preResolveX;
      const pushY = p.y - preResolveY;
      const pushLen = Math.hypot(pushX, pushY);
      if (pushLen > 0.001) {
        const wnx = pushX / pushLen;
        const wny = pushY / pushLen;
        // Project velocity onto wall tangent and maintain clean lateral motion around corners
        const vDotN = p.vx * wnx + p.vy * wny;
        if (vDotN < 0) {
          p.vx -= vDotN * wnx;
          p.vy -= vDotN * wny;
        }
        const tanX = -wny;
        const tanY = wnx;
        const desiredTan = ax * tanX + ay * tanY;
        const slideSign = Math.abs(desiredTan) > 4 ? Math.sign(desiredTan) : (p.avoidSide || 1);
        const slideBoost = Math.min(maxSpeed * 0.65, 34);
        p.vx += tanX * slideSign * slideBoost * Math.min(1, dt * 8);
        p.vy += tanY * slideSign * slideBoost * Math.min(1, dt * 8);
      }
    }

    // Periodic stuck detection & A* recovery so protesters never stall on building/car corners
    p.stuckCheckTimer = (p.stuckCheckTimer || 0) + dt;
    if (p.stuckCheckTimer >= 0.45) {
      const movedSinceCheck = Math.hypot(p.x - (p.lastCheckX ?? prevX), p.y - (p.lastCheckY ?? prevY));
      p.lastCheckX = p.x;
      p.lastCheckY = p.y;
      p.stuckCheckTimer = 0;

      if (desiredForceMag > 20 && !pushedByShield && movedSinceCheck < 7.5) {
        p.stuckStrikes = (p.stuckStrikes || 0) + 1;
        p.avoidSide = -(p.avoidSide || 1);

        // Compute an explicit A* route around whichever obstacle is blocking progress
        if (navBudgetRef.remaining > 0) {
          navBudgetRef.remaining--;
          const dest = headingToExit
            ? getNearestExitCenter(map, p.x, p.y)
            : { x: navGoalX, y: navGoalY };
          const path = findNavPath(map, p.x, p.y, dest.x, dest.y, WORLD.CROWD_RADIUS + 2);
          p.navTimer = 0.85;
          if (path && path.length > 0) {
            p.navPath = path;
            const wp = path[0];
            const wdx = wp.x - p.x;
            const wdy = wp.y - p.y;
            const wd = Math.hypot(wdx, wdy) || 1;
            p.vx = (wdx / wd) * Math.min(maxSpeed, 42);
            p.vy = (wdy / wd) * Math.min(maxSpeed, 42);
          }
        }
      } else {
        p.stuckStrikes = 0;
      }
    }

    // Kettling / Trapped check: peaceful protesters crushed between shields & walls get angry!
    if (pushedByShield && hitWall && p.state === CROWD_STATE.PEACEFUL) {
      p.trappedTime += dt;
      if (p.trappedTime > 1.7) {
        p.anger += dt * 32;
      }
    } else if (p.trappedTime > 0) {
      p.trappedTime = Math.max(0, p.trappedTime - dt * 0.6);
    }

    if (spd > 6) {
      p.angle = Math.atan2(p.vy, p.vx);
    }

    // Check if hostile rioters breached the Protected Zone
    if (
      (p.state === CROWD_STATE.RIOTER || p.state === CROWD_STATE.INSTIGATOR) &&
      isInProtectedZone(map, p.x, p.y)
    ) {
      protectedBreaches++;
    }

    totalAngerSum +=
      p.state === CROWD_STATE.DISPERSING
        ? 10
        : p.state === CROWD_STATE.PEACEFUL
          ? p.anger * 0.6
          : 100;
  }

  // Update mission escalation & protected zone breach tracker
  state.escalation = totalActive > 0 ? Math.min(100, totalAngerSum / totalActive) : 0;
  state.breachCount = protectedBreaches;

  if (protectedBreaches >= 4) {
    state.breachTimer += dt;
    if (state.breachWarnCooldown <= 0) {
      state.breachWarnCooldown = 4.5;
      pushRadio('CRITICAL', `${protectedBreaches} rioters breaching the protected perimeter! Push them back!`, 'danger');
    }
  } else {
    state.breachTimer = Math.max(0, state.breachTimer - dt * 0.7);
  }
  if (state.breachWarnCooldown > 0) state.breachWarnCooldown -= dt;
  if (state.batonWarnCooldown > 0) state.batonWarnCooldown -= dt;
  if (state.pressWarnCooldown > 0) state.pressWarnCooldown -= dt;
}

const PRESS_LOS_RANGE = 320;

/**
 * Checks whether any active, unstunned journalist has clear line of sight to a
 * use-of-force incident against peaceful/agitated protesters. If witnessed,
 * multiplies the Public Opinion penalty, flashes their camera, and triggers a
 * live Silver Control radio warning.
 */
export function checkJournalistObservation(state, x, y, basePenalty, toolLabel) {
  const journalists = state.journalists || [];
  if (journalists.length === 0) {
    return { multiplier: 1, penalty: basePenalty, witnessed: false };
  }

  const observers = [];
  for (let i = 0; i < journalists.length; i++) {
    const j = journalists[i];
    if (!j.active || j.stunTimer > 0 || j.beingArrested) continue;
    const d = Math.hypot(j.x - x, j.y - y);
    if (d <= PRESS_LOS_RANGE && hasLineOfSight(state.map, j.x, j.y, x, y)) {
      observers.push(j);
    }
  }

  if (observers.length === 0) {
    return { multiplier: 1, penalty: basePenalty, witnessed: false };
  }

  const multiplier = observers.length >= 2 ? 2.5 : 2.25;
  const penalty = basePenalty * multiplier;

  for (const j of observers) {
    j.angle = Math.atan2(y - j.y, x - j.x);
    j.focusX = x;
    j.focusY = y;
    j.flashTimer = 0.45;
    j.alertFlashTimer = 2.0;
    j.flashCooldown = 2.2;
  }

  state.audio?.playCameraShutter?.();
  const leadJ = observers[0];
  state.addFloatingText?.(
    leadJ.x,
    leadJ.y - 16,
    `CAUGHT ON CAMERA! ×${multiplier} PR`,
    '#facc15'
  );

  if ((state.pressWarnCooldown || 0) <= 0) {
    state.pressWarnCooldown = 5.5;
    state.pushRadio?.(
      'SILVER',
      `PRESS ALERT: Journalist filming ${toolLabel} on non-violent protesters — Public Opinion penalty multiplied (×${multiplier})!`,
      'danger'
    );
  }

  return { multiplier, penalty, witnessed: true };
}

/**
 * Applies a tactical tool hit to a journalist: stuns them (taking their camera
 * out of action temporarily) at the cost of a Public Opinion penalty.
 */
export function applyToolHitToJournalist(
  state,
  j,
  toolLabel,
  opinionPenalty,
  stunSeconds,
  knockX = 0,
  knockY = 0
) {
  if (!j || !j.active) return;
  j.vx += knockX;
  j.vy += knockY;
  j.stunTimer = Math.max(j.stunTimer, stunSeconds);
  j.flashTimer = 0;

  if (j.toolHarmCooldown <= 0) {
    j.toolHarmCooldown = 5.5;
    state.publicOpinion = Math.max(0, state.publicOpinion - opinionPenalty);
    state.stats.civilianHarm++;
    state.stats.journalistsHarmed = (state.stats.journalistsHarmed || 0) + 1;
    state.addFloatingText?.(
      j.x,
      j.y - 15,
      `PRESS STUNNED -${opinionPenalty}% PR`,
      '#facc15'
    );
    if ((state.pressWarnCooldown || 0) <= 0) {
      state.pressWarnCooldown = 4.5;
      state.pushRadio?.(
        'SILVER',
        `PRESS INJURED: ${toolLabel} struck a journalist (-${opinionPenalty}% PR) — camera temporarily downed.`,
        'warn'
      );
    }
  }
}

function findBestFlashpoint(state, j) {
  const { squads, crowd, fires, gasClouds, map } = state;
  const candidates = [];

  // 1. Active police tactical tool flashpoints (Baton Charge, Demonstrate Force, Water Cannon, Baton Rounds)
  for (const sq of squads) {
    if (sq.downed) continue;
    if (sq.batonCharging) {
      candidates.push({ x: sq.x, y: sq.y, priority: 135 });
    } else if (sq.demonstrating) {
      candidates.push({ x: sq.x, y: sq.y, priority: 105 });
    }
    if (sq.waterActive && sq.waterTarget) {
      candidates.push({ x: sq.waterTarget.x, y: sq.waterTarget.y, priority: 118 });
    }
    if (sq.batonArcActive && sq.batonArcTarget) {
      candidates.push({ x: sq.batonArcTarget.x, y: sq.batonArcTarget.y, priority: 118 });
    }
  }

  // 2. Active burning fires
  for (const f of fires) {
    candidates.push({ x: f.x, y: f.y, priority: 108, avoidRadius: f.radius + 32 });
  }

  // 3. Active tear gas clouds (stay outside cloud radius!)
  for (const g of gasClouds) {
    candidates.push({ x: g.x, y: g.y, priority: 98, avoidRadius: g.radius + 34 });
  }

  // 4. Police-crowd contact flashpoints (officers close to active protesters)
  let clashX = 0;
  let clashY = 0;
  let clashCount = 0;
  let rioterX = 0;
  let rioterY = 0;
  let rioterCount = 0;
  let crowdX = 0;
  let crowdY = 0;
  let crowdCount = 0;

  for (let i = 0; i < crowd.length; i++) {
    const p = crowd[i];
    if (!p.active || p.state === CROWD_STATE.DISPERSING) continue;
    crowdX += p.x;
    crowdY += p.y;
    crowdCount++;

    if (p.state === CROWD_STATE.RIOTER || p.state === CROWD_STATE.INSTIGATOR) {
      rioterX += p.x;
      rioterY += p.y;
      rioterCount++;
    }

    // Sample every 2nd active protester for clash proximity to stay O(N) snappy
    if (i % 2 === 0) {
      for (const sq of squads) {
        if (sq.downed) continue;
        if (Math.hypot(sq.x - p.x, sq.y - p.y) < 105) {
          clashX += (sq.x + p.x) * 0.5;
          clashY += (sq.y + p.y) * 0.5;
          clashCount++;
          break;
        }
      }
    }
  }

  if (clashCount > 0) {
    candidates.push({ x: clashX / clashCount, y: clashY / clashCount, priority: 126 });
  }
  if (rioterCount > 0) {
    candidates.push({ x: rioterX / rioterCount, y: rioterY / rioterCount, priority: 84 });
  }
  if (crowdCount > 0) {
    candidates.push({ x: crowdX / crowdCount, y: crowdY / crowdCount, priority: 52 });
  }

  if (candidates.length === 0) {
    const pz = getNearestProtectedCenter(map, j.x, j.y);
    return { x: pz.x, y: pz.y, avoidRadius: 0 };
  }

  let best = candidates[0];
  let bestScore = -Infinity;
  for (const c of candidates) {
    const d = Math.hypot(c.x - j.x, c.y - j.y);
    const losBonus = hasLineOfSight(map, j.x, j.y, c.x, c.y) ? 14 : 0;
    const score = c.priority + losBonus - d * 0.085;
    if (score > bestScore) {
      bestScore = score;
      best = c;
    }
  }
  return best;
}

function updateJournalists(state, dt) {
  const journalists = state.journalists;
  if (!journalists || journalists.length === 0) return;

  const { squads, map, fires, gasClouds, hazards = [] } = state;

  for (let i = 0; i < journalists.length; i++) {
    const j = journalists[i];
    if (!j.active) continue;

    if (j.flashTimer > 0) j.flashTimer = Math.max(0, j.flashTimer - dt);
    if (j.alertFlashTimer > 0) j.alertFlashTimer = Math.max(0, j.alertFlashTimer - dt);
    if (j.flashCooldown > 0) j.flashCooldown = Math.max(0, j.flashCooldown - dt);
    if (j.toolHarmCooldown > 0) j.toolHarmCooldown = Math.max(0, j.toolHarmCooldown - dt);
    if (j.batonHitCooldown > 0) j.batonHitCooldown = Math.max(0, j.batonHitCooldown - dt);
    if (j.wetTimer > 0) j.wetTimer = Math.max(0, j.wetTimer - dt);
    if (j.gasExposure > 0) j.gasExposure = Math.max(0, j.gasExposure - dt * 0.7);
    if (j.repathTimer > 0) j.repathTimer = Math.max(0, j.repathTimer - dt);

    let ax = 0;
    let ay = 0;
    let pushedByClosedCordon = false;

    // Check police interaction:
    // 1. Baton Charge strikes stun & penalise PR.
    // 2. ONLY Shield units in Closed Cordon (squad.bracing) can physically push a journalist!
    for (const sq of squads) {
      if (sq.downed) continue;
      const formDef = FORMATIONS[sq.formation] || FORMATIONS.line;
      const isShield = sq.type === 'shield';
      const fx = Math.cos(sq.angle);
      const fy = Math.sin(sq.angle);
      const rx = -fy;
      const ry = fx;

      for (const m of sq.members) {
        if (m.downed) continue;
        const dx = j.x - m.x;
        const dy = j.y - m.y;
        const dist = Math.hypot(dx, dy) || 0.01;
        const nx = dx / dist;
        const ny = dy / dist;

        // Shield Baton Charge strike on journalist
        if (
          isShield &&
          sq.batonCharging &&
          dist < 34 &&
          m.batonStrikeCooldown <= 0 &&
          j.batonHitCooldown <= 0
        ) {
          m.batonAnim = 0.36;
          m.batonStrikeCooldown = 0.58;
          j.batonHitCooldown = 2.2;
          state.audio?.playBatonHit?.();
          for (let s = 0; s < 4; s++) {
            state.particles.push({
              type: 'spark',
              x: (j.x + m.x) * 0.5,
              y: (j.y + m.y) * 0.5,
              vx: (Math.random() - 0.5) * 80,
              vy: (Math.random() - 0.5) * 80,
              life: 0.24,
              maxLife: 0.24,
              size: 2.3,
            });
          }
          applyToolHitToJournalist(state, j, 'Baton Charge', 6, 6.5, nx * 105, ny * 105);
        }

        // Pushing: journalists CANNOT be pushed by units UNLESS Closed Cordon (sq.bracing) is active!
        if (isShield && sq.bracing && dist < 29) {
          pushedByClosedCordon = true;
          if (m.pushAnim <= 0.04) m.pushAnim = 0.28;
          const overlap = (29 - dist) / 29;
          const pushStrength = 250;
          ax += (nx * 0.65 + fx * 0.55) * pushStrength * (0.7 + overlap);
          ay += (ny * 0.65 + fy * 0.55) * pushStrength * (0.7 + overlap);

          if (sq.formation === 'wedge') {
            const sideDot = (j.x - sq.x) * rx + (j.y - sq.y) * ry;
            const sideSign = sideDot >= 0 ? 1 : -1;
            ax += rx * sideSign * 175;
            ay += ry * sideSign * 175;
          } else if (formDef.deflectSide !== 0) {
            ax += rx * formDef.deflectSide * 225;
            ay += ry * formDef.deflectSide * 225;
          }
        }
      }
    }

    // Stunned journalists cannot move voluntarily or film (but can still be pushed by Closed Cordon)
    if (j.stunTimer > 0) {
      j.stunTimer = Math.max(0, j.stunTimer - dt);
      j.vx += ax * dt;
      j.vy += ay * dt;
      j.vx *= Math.pow(0.14, dt);
      j.vy *= Math.pow(0.14, dt);
      j.x += j.vx * dt;
      j.y += j.vy * dt;
      resolveMapCollision(map, j, WORLD.CROWD_RADIUS);
      continue;
    }

    // Keep clear of active fires & tear gas clouds voluntarily
    for (const f of fires) {
      const dx = j.x - f.x;
      const dy = j.y - f.y;
      const d = Math.hypot(dx, dy) || 1;
      const safeR = f.radius + 38;
      if (d < safeR) {
        const push = (1 - d / safeR) * 150;
        ax += (dx / d) * push;
        ay += (dy / d) * push;
      }
    }
    for (const g of gasClouds) {
      const dx = j.x - g.x;
      const dy = j.y - g.y;
      const d = Math.hypot(dx, dy) || 1;
      const safeR = g.radius + 32;
      if (d < safeR) {
        const push = (1 - d / safeR) * 140;
        ax += (dx / d) * push;
        ay += (dy / d) * push;
      }
    }

    // Soft separation between multiple journalists so they don't stack
    for (let k = 0; k < journalists.length; k++) {
      if (k === i) continue;
      const other = journalists[k];
      if (!other.active) continue;
      const dx = j.x - other.x;
      const dy = j.y - other.y;
      const d = Math.hypot(dx, dy) || 0.01;
      if (d < 36) {
        const f = (36 - d) * 3.8;
        ax += (dx / d) * f;
        ay += (dy / d) * f;
      }
    }

    // Gravitate towards active flashpoints at a clear photographic stand-off distance
    const fp = findBestFlashpoint(state, j);
    j.focusX = fp.x;
    j.focusY = fp.y;

    const toFpX = fp.x - j.x;
    const toFpY = fp.y - j.y;
    const distToFp = Math.hypot(toFpX, toFpY) || 1;
    const hasLosToFp = hasLineOfSight(map, j.x, j.y, fp.x, fp.y);
    const idealDist = Math.max(96, (fp.avoidRadius || 0) + 46);

    if (!pushedByClosedCordon && !j.beingArrested) {
      if (!hasLosToFp || distToFp > idealDist + 24) {
        // Compute vantage point offset slightly laterally from flashpoint
        const angFromFp = Math.atan2(j.y - fp.y, j.x - fp.x) + j.preferredSide * 0.28;
        let goalX = fp.x + Math.cos(angFromFp) * idealDist;
        let goalY = fp.y + Math.sin(angFromFp) * idealDist;
        if (isBlocked(map, goalX, goalY, WORLD.CROWD_RADIUS + 4)) {
          const safe = findNearestValidPoint(map, goalX, goalY, WORLD.CROWD_RADIUS + 4);
          goalX = safe.x;
          goalY = safe.y;
        }

        if (isSegmentClear(map, j.x, j.y, goalX, goalY, WORLD.CROWD_RADIUS + 2)) {
          j.navPath = [];
          const gdx = goalX - j.x;
          const gdy = goalY - j.y;
          const gd = Math.hypot(gdx, gdy) || 1;
          ax += (gdx / gd) * 84;
          ay += (gdy / gd) * 84;
        } else {
          if (j.repathTimer <= 0 || j.navPath.length === 0) {
            j.repathTimer = 1.1;
            const routed = findNavPath(map, j.x, j.y, goalX, goalY, WORLD.CROWD_RADIUS + 3);
            j.navPath = routed && routed.length > 0 ? routed : [{ x: goalX, y: goalY }];
          }
          while (
            j.navPath.length > 1 &&
            Math.hypot(j.navPath[0].x - j.x, j.navPath[0].y - j.y) < 16
          ) {
            j.navPath.shift();
          }
          const wp = j.navPath[0];
          if (wp) {
            const gdx = wp.x - j.x;
            const gdy = wp.y - j.y;
            const gd = Math.hypot(gdx, gdy) || 1;
            ax += (gdx / gd) * 84;
            ay += (gdy / gd) * 84;
          }
        }
      } else if (distToFp < idealDist - 24) {
        // Step back slightly to keep camera framing clean without entering melee
        ax -= (toFpX / distToFp) * 58;
        ay -= (toFpY / distToFp) * 58;
      } else {
        // Subtle lateral photography orbit while filming the flashpoint
        const strafe = Math.sin(state.elapsed * 0.55 + j.seed * 12) * 18;
        const px = -toFpY / distToFp;
        const py = toFpX / distToFp;
        ax += px * strafe;
        ay += py * strafe;
      }
    }

    // Ground hazard slowdown
    let hazardSpeedMult = 1.0;
    for (let hIdx = 0; hIdx < hazards.length; hIdx++) {
      const hz = hazards[hIdx];
      if (Math.hypot(j.x - hz.x, j.y - hz.y) < hz.r) {
        if (hz.type === 'rubble') hazardSpeedMult = 0.72;
        else if (hz.type === 'flood_water') hazardSpeedMult = 0.78;
        else if (hz.type === 'fuel_spill') hazardSpeedMult = 0.82;
        break;
      }
    }

    const maxSpeed = (pushedByClosedCordon ? 72 : 48) * hazardSpeedMult;
    j.vx += ax * dt;
    j.vy += ay * dt;
    j.vx *= Math.pow(0.15, dt);
    j.vy *= Math.pow(0.15, dt);

    const spd = Math.hypot(j.vx, j.vy);
    if (spd > maxSpeed) {
      j.vx = (j.vx / spd) * maxSpeed;
      j.vy = (j.vy / spd) * maxSpeed;
    }

    j.x += j.vx * dt;
    j.y += j.vy * dt;
    if (spd > 5) {
      j.walkPhase += spd * dt * 0.22;
    }

    resolveMapCollision(map, j, WORLD.CROWD_RADIUS);

    // Aim camera directly at the flashpoint when in sight, otherwise face travel direction
    if (hasLosToFp && distToFp <= PRESS_LOS_RANGE) {
      const aimAng = Math.atan2(fp.y - j.y, fp.x - j.x);
      j.angle = lerpAngle(j.angle, aimAng, Math.min(1, dt * 7.0));
      // Snap ambient flash photos while documenting the flashpoint
      if (j.flashCooldown <= 0 && !j.beingArrested) {
        j.flashTimer = 0.28;
        j.flashCooldown = 2.6 + Math.random() * 2.4;
      }
    } else if (spd > 6) {
      j.angle = lerpAngle(j.angle, Math.atan2(j.vy, j.vx), Math.min(1, dt * 6.0));
    }
  }
}
