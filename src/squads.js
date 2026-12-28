import {
  WORLD,
  UNIT_TYPE_COLORS,
  SQUAD_TYPES,
  FORMATIONS,
  CROWD_STATE,
  GO_CODES,
  getFormationSlots,
} from './constants.js';
import { resolveMapCollision, isSegmentClear, findNavPath, hasLineOfSight } from './maps.js';
import { applyToolHitToJournalist } from './crowd.js';

export function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function lerpAngle(a, b, t) {
  const diff = normalizeAngle(b - a);
  return a + diff * Math.min(1, t);
}

function stepAngleTowards(current, target, maxStep) {
  const diff = normalizeAngle(target - current);
  if (Math.abs(diff) <= maxStep) return normalizeAngle(target);
  return normalizeAngle(current + Math.sign(diff) * maxStep);
}

export function createWaypoint(x, y, opts = {}) {
  return {
    x,
    y,
    formation: opts.formation || null,
    facing: opts.facing !== undefined && opts.facing !== null ? opts.facing : null,
    clearFacing: !!opts.clearFacing,
    ability: opts.ability ? { id: opts.ability.id, target: opts.ability.target ? { ...opts.ability.target } : null } : null,
    goCode: opts.goCode || null,
    pauseDuration: opts.pauseDuration || 0,
    _pauseLeft: 0,
    _arrived: false,
    _ordersDone: false,
    _inPlace: !!opts._inPlace,
    _editing: !!opts._editing,
  };
}

export function hasWaypointOrders(wp) {
  if (!wp) return false;
  return !!(
    wp.formation ||
    wp.facing !== null ||
    wp.clearFacing ||
    wp.ability ||
    wp.goCode ||
    wp.pauseDuration > 0
  );
}

export function createSquads(mission) {
  return mission.squads.map((spec, index) => {
    const def = SQUAD_TYPES[spec.type];
    const color = def.color || UNIT_TYPE_COLORS[spec.type] || '#38bdf8';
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
      arrestingIsJournalist: false,
      arrestProgress: 0,
      navPath: [],
      stuckTimer: 0,
      repathCooldown: 0,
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
      facingOverride: null,
      customFacingLocked: false,
      path: [],
      waitingGoCode: null,
      pauseHoldLeft: 0,
      members,
      abilities,
      // Snatch squad active target & saved planned route / starting post to return to after arrest
      arrestTargetId: null,
      arrestTargetIsJournalist: false,
      arrestReturnPath: null,
      arrestReturnFacing: null,
      arrestReturnIsOrigin: false,
      // Water cannon active spray state (Pulse / Sweep)
      waterActive: false,
      waterValveOpen: false,
      waterMode: null,
      waterTarget: null,
      waterCenterAngle: spec.angle,
      waterCurrentAngle: spec.angle,
      waterSweepPhase: 0,
      waterSweepHalfAngle: 0.62,
      waterStreamLen: 0,
      // Gunner active baton rounds arc of fire
      batonArcActive: false,
      batonArcTarget: null,
      batonArcCenterAngle: spec.angle,
      batonArcHalfAngle: 0.45,
      batonArcRange: 0,
      batonFireTimer: 0,
      batonShooterIdx: 0,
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

export function setSquadPath(squad, points, endAngle = null, preserveExisting = false) {
  if (squad.downed || squad.demonstrating) return;
  squad.path = points.map((p) => {
    if (p && Object.prototype.hasOwnProperty.call(p, 'goCode')) {
      return preserveExisting
        ? { ...p }
        : { ...p, _arrived: false, _ordersDone: false, _pauseLeft: 0 };
    }
    return createWaypoint(p.x, p.y);
  });
  squad.arrestTargetId = null;
  squad.arrestTargetIsJournalist = false;
  if (!preserveExisting) {
    squad.arrestReturnPath = null;
    squad.arrestReturnFacing = null;
    squad.arrestReturnIsOrigin = false;
    squad.facingOverride = null;
    squad.waitingGoCode = null;
    squad.pauseHoldLeft = 0;
  }
  if (endAngle !== null && !Number.isNaN(endAngle) && squad.path.length > 0) {
    squad.path[squad.path.length - 1].facing = endAngle;
    squad.targetAngle = endAngle;
    squad.customFacingLocked = true;
  } else if (squad.path.length >= 1) {
    const endWp = squad.path[squad.path.length - 1];
    let ref = { x: squad.x, y: squad.y };
    for (let i = squad.path.length - 2; i >= 0; i--) {
      const cand = squad.path[i];
      if (Math.hypot(endWp.x - cand.x, endWp.y - cand.y) >= 18) {
        ref = cand;
        break;
      }
      ref = cand;
    }
    const dx = endWp.x - ref.x;
    const dy = endWp.y - ref.y;
    if (Math.hypot(dx, dy) > 6) {
      squad.targetAngle = Math.atan2(dy, dx);
      squad.customFacingLocked = false;
    }
  }
}

export function triggerGoCode(state, codeId) {
  const def = GO_CODES[codeId];
  if (!def) return 0;
  let released = 0;
  for (const sq of state.squads) {
    if (sq.downed) continue;
    if (sq.waitingGoCode === codeId) {
      sq.waitingGoCode = null;
      if (sq.path.length > 0 && sq.path[0].goCode === codeId) {
        sq.path[0].goCode = null;
        // If no pause left either, advance past this waypoint cleanly
        if (sq.path[0]._pauseLeft <= 0) {
          sq.path.shift();
        }
      }
      released++;
      state.addFloatingText(sq.x, sq.y - 20, `GO ${def.letter}!`, def.color);
    }
  }
  if (released > 0) {
    state.audio.playGoCode?.();
    state.pushRadio('COMMAND', `GO-CODE ${def.label} executed — ${released} squad${released > 1 ? 's' : ''} moving!`, 'good');
  } else {
    state.audio.playSelect();
  }
  return released;
}

export function getWaitingGoCodeCounts(squads) {
  const counts = { alpha: 0, bravo: 0, charlie: 0 };
  for (const sq of squads) {
    if (!sq.downed && sq.waitingGoCode && counts[sq.waitingGoCode] !== undefined) {
      counts[sq.waitingGoCode]++;
    }
  }
  return counts;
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

function resumeSnatchPlannedPath(state, squad) {
  if (!squad.arrestReturnPath || squad.arrestReturnPath.length === 0) {
    squad.arrestReturnPath = null;
    squad.arrestReturnFacing = null;
    squad.arrestReturnIsOrigin = false;
    return;
  }
  const remaining = squad.arrestReturnPath;
  squad.arrestReturnPath = null;
  const savedFacing = squad.arrestReturnFacing;
  squad.arrestReturnFacing = null;
  const returningToOrigin = !!squad.arrestReturnIsOrigin;
  squad.arrestReturnIsOrigin = false;

  const nextWp = remaining[0];
  let leadWps = [];
  if (nextWp) {
    const dist = Math.hypot(nextWp.x - squad.x, nextWp.y - squad.y);
    if (dist > 14 && !isSegmentClear(state.map, squad.x, squad.y, nextWp.x, nextWp.y, 12)) {
      const routed = findNavPath(state.map, squad.x, squad.y, nextWp.x, nextWp.y, 12);
      if (routed && routed.length > 1) {
        leadWps = routed.slice(0, -1).map((pt) => createWaypoint(pt.x, pt.y));
      }
    }
  }

  const fullReturn = leadWps.concat(remaining);
  if (returningToOrigin) {
    for (const wp of fullReturn) {
      wp._autoReturn = true;
    }
  }

  squad.path = fullReturn;
  // When returning to starting post, face direction of travel until arrival, then restore original facing
  squad.facingOverride = returningToOrigin ? null : savedFacing;
  const first = squad.path[0];
  if (first && Math.hypot(first.x - squad.x, first.y - squad.y) > 6) {
    squad.targetAngle = Math.atan2(first.y - squad.y, first.x - squad.x);
  }
  state.addFloatingText?.(
    squad.x,
    squad.y - 18,
    returningToOrigin ? 'RETURNING TO POST' : 'RESUMING ROUTE',
    '#34d399'
  );
}

export function evaluateTrainingObjectives(state) {
  const list = state?.mission?.trainingObjectives;
  if (!list || list.length === 0) return [];
  const usedFormations = state.training?.usedFormations || new Set();
  const abilitySquads = state.training?.abilitySquads || {};

  return list.map((obj) => {
    let done = false;
    let label = obj.label;
    if (obj.type === 'formation') {
      done = usedFormations.has(obj.formation);
    } else if (obj.type === 'ability') {
      done = (abilitySquads[obj.abilityId]?.size || 0) > 0;
    } else if (obj.type === 'any_ability') {
      done = (obj.abilityIds || []).some((id) => (abilitySquads[id]?.size || 0) > 0);
    } else if (obj.type === 'ability_other_squad') {
      const used = abilitySquads[obj.abilityId];
      const other = abilitySquads[obj.otherFrom];
      done = !!(
        used &&
        used.size > 0 &&
        other &&
        other.size > 0 &&
        (used.size > 1 || other.size > 1 || [...used].some((sqId) => !other.has(sqId)))
      );
    } else if (obj.type === 'extinguish_fires') {
      const target = Math.max(1, obj.count || 1);
      const extinguished = state.training?.firesExtinguished || 0;
      const shown = Math.min(target, extinguished);
      done = extinguished >= target;
      label = `${obj.label} (${shown}/${target})`;
    }
    return { id: obj.id, label, done };
  });
}

function executeWaypointOrders(state, squad, wp) {
  if (wp._ordersDone) return;
  wp._ordersDone = true;

  if (wp.clearFacing) {
    squad.facingOverride = null;
    squad.customFacingLocked = false;
  }
  if (wp.facing !== null && wp.facing !== undefined) {
    squad.facingOverride = wp.facing;
    squad.targetAngle = wp.facing;
    squad.customFacingLocked = true;
  }
  if (wp.formation && squad.canChangeFormation && FORMATIONS[wp.formation]) {
    if (state.training?.usedFormations) {
      state.training.usedFormations.add(wp.formation);
    }
    if (squad.formation !== wp.formation) {
      squad.formation = wp.formation;
      state.audio.playFormationSwitch();
      state.addFloatingText(squad.x, squad.y - 18, `FORM: ${FORMATIONS[wp.formation].label.toUpperCase()}`, squad.color);
    }
  }
  if (wp.ability && wp.ability.id) {
    const ab = getAbility(squad, wp.ability.id);
    if (ab && canUseAbility(squad, ab)) {
      triggerSquadAbility(state, squad, wp.ability.id, wp.ability.target || null, true);
      if (squad.arrestTargetId !== null) return;
    }
  }
  if (wp.pauseDuration > 0) {
    wp._pauseLeft = wp.pauseDuration;
    squad.pauseHoldLeft = wp.pauseDuration;
  }
  if (wp.goCode && GO_CODES[wp.goCode]) {
    squad.waitingGoCode = wp.goCode;
    const def = GO_CODES[wp.goCode];
    state.addFloatingText(squad.x, squad.y - 20, `HOLD FOR ${def.label}`, def.color);
    state.pushRadio(squad.callsign, `Holding at waypoint — awaiting Go-Code ${def.label} (${def.key}).`, 'info');
  }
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
      squad.waterValveOpen = false;
      squad.batonArcActive = false;
      squad.waitingGoCode = null;
      squad.pauseHoldLeft = 0;
      continue;
    }

    // Synchronized shield-drumming cadence during Demonstrate Force
    if (squad.demonstrating) {
      squad.drumPhase += dt * 1.85 * Math.PI * 2;
      squad.drumTimer -= dt;
      if (squad.drumTimer <= 0) {
        squad.drumTimer = 0.56;
        audio.playShieldDrum?.();
        state.drumWaves?.push({
          x: squad.x,
          y: squad.y,
          radius: 26,
          maxRadius: 225,
          life: 0.95,
          maxLife: 0.95,
        });
        for (const m of aliveMembers) {
          m.batonAnim = 0.28;
        }
      }
    } else {
      squad.drumTimer = 0;
    }

    // Snatch Squad dynamic pursuit if arrestTargetId is set
    if (squad.type === 'snatch' && squad.arrestTargetId !== null) {
      const target = squad.arrestTargetIsJournalist
        ? (state.journalists || []).find((j) => j.id === squad.arrestTargetId && j.active && !j.arrested)
        : crowd.find((p) => p.id === squad.arrestTargetId && p.active && p.state !== CROWD_STATE.ARRESTED);
      if (!target) {
        squad.arrestTargetId = null;
        squad.arrestTargetIsJournalist = false;
        resumeSnatchPlannedPath(state, squad);
      } else {
        const d = Math.hypot(target.x - squad.x, target.y - squad.y);
        if (d > 22) {
          const routed = isSegmentClear(map, squad.x, squad.y, target.x, target.y, 12)
            ? [{ x: target.x, y: target.y }]
            : findNavPath(map, squad.x, squad.y, target.x, target.y, 12);
          if (routed && routed.length > 0) {
            squad.path = routed.map((pt) => createWaypoint(pt.x, pt.y));
            const nextPt = squad.path[0] || target;
            squad.targetAngle = Math.atan2(nextPt.y - squad.y, nextPt.x - squad.x);
            squad.facingOverride = null;
            squad.waitingGoCode = null;
            squad.pauseHoldLeft = 0;
          }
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
    if (squad.batonArcActive) speed *= 0.55;
    if (!squad.isVehicle && state.hazards && state.hazards.length > 0) {
      for (let hIdx = 0; hIdx < state.hazards.length; hIdx++) {
        const hz = state.hazards[hIdx];
        if (Math.hypot(squad.x - hz.x, squad.y - hz.y) < hz.r) {
          if (hz.type === 'rubble') speed *= 0.68;
          else if (hz.type === 'flood_water') speed *= 0.76;
          else if (hz.type === 'fuel_spill') speed *= 0.8;
          break;
        }
      }
    }

    squad.pauseHoldLeft = 0;

    // Move squad anchor along path (disabled while Demonstrate Force holds ground)
    if (squad.path.length > 0 && !squad.demonstrating) {
      const wp = squad.path[0];
      const dx = wp.x - squad.x;
      const dy = wp.y - squad.y;
      const dist = Math.hypot(dx, dy);
      const isOrderNode = hasWaypointOrders(wp) || wp._editing;
      const arriveDist = isOrderNode || squad.path.length === 1 ? 8 : 14;

      if (dist <= arriveDist || wp._arrived) {
        wp._arrived = true;
        // Wait until player finishes editing this waypoint in the context menu
        if (wp._editing) {
          const desired = squad.facingOverride !== null ? squad.facingOverride : squad.targetAngle;
          squad.angle = lerpAngle(squad.angle, desired, (squad.isVehicle ? 2.3 : 4.8) * dt);
        } else {
          if (!wp._ordersDone) {
            executeWaypointOrders(state, squad, wp);
          }

          // Handle timed pause countdown at this waypoint
          if (wp._pauseLeft > 0) {
            wp._pauseLeft = Math.max(0, wp._pauseLeft - dt);
            squad.pauseHoldLeft = wp._pauseLeft;
          }

          // Hold here if waiting on a Go-Code or timer (or if Demonstrate Force just fired!)
          const holding = squad.waitingGoCode !== null || wp._pauseLeft > 0 || squad.demonstrating;
          if (holding) {
            const desired = squad.facingOverride !== null ? squad.facingOverride : squad.targetAngle;
            squad.angle = lerpAngle(squad.angle, desired, (squad.isVehicle ? 2.3 : 4.8) * dt);
          } else if (squad.path[0] === wp) {
            squad.path.shift();
          }
        }
      } else {
        const moveAng = Math.atan2(dy, dx);
        if (squad.isVehicle) {
          const turnRate = 2.0;
          squad.angle = lerpAngle(squad.angle, moveAng, turnRate * dt);
          const align = Math.cos(normalizeAngle(moveAng - squad.angle));
          const step = speed * Math.max(0.28, align) * dt;
          squad.x += Math.cos(moveAng) * Math.min(dist, step);
          squad.y += Math.sin(moveAng) * Math.min(dist, step);
        } else {
          // Consume remaining step smoothly across multiple short curve segments!
          let remaining = speed * dt;
          while (remaining > 0.01 && squad.path.length > 0) {
            const cur = squad.path[0];
            const cdx = cur.x - squad.x;
            const cdy = cur.y - squad.y;
            const cdist = Math.hypot(cdx, cdy);
            const curOrder = hasWaypointOrders(cur) || cur._editing;
            if (cdist <= remaining) {
              squad.x = cur.x;
              squad.y = cur.y;
              remaining -= cdist;
              if (curOrder || squad.path.length === 1) {
                cur._arrived = true;
                if (!cur._editing) {
                  if (!cur._ordersDone) executeWaypointOrders(state, squad, cur);
                  if (
                    squad.waitingGoCode === null &&
                    cur._pauseLeft <= 0 &&
                    !squad.demonstrating &&
                    squad.path[0] === cur
                  ) {
                    squad.path.shift();
                  }
                }
                break;
              } else {
                squad.path.shift();
              }
            } else {
              squad.x += (cdx / cdist) * remaining;
              squad.y += (cdy / cdist) * remaining;
              remaining = 0;
            }
          }

          // Facing direction: honor active mid-path facing override, else smoothly face movement/next node
          if (squad.facingOverride !== null) {
            squad.angle = lerpAngle(squad.angle, squad.facingOverride, 5.0 * dt);
          } else if (squad.path.length === 1 && dist < 44 && squad.path[0].facing !== null) {
            squad.angle = lerpAngle(squad.angle, squad.path[0].facing, 5.0 * dt);
          } else {
            squad.angle = lerpAngle(squad.angle, moveAng, 5.2 * dt);
          }
        }
      }
      const anchorRad = squad.isVehicle ? 22 : 14;
      const anchorHitWall = resolveMapCollision(map, squad, anchorRad);
      // If a squad anchor ever clips an obstacle on its way to path[0], dynamically route around it
      if (anchorHitWall && squad.path.length > 0 && !squad.path[0]._arrived) {
        const nextWp = squad.path[0];
        if (
          Math.hypot(nextWp.x - squad.x, nextWp.y - squad.y) > 26 &&
          !isSegmentClear(map, squad.x, squad.y, nextWp.x, nextWp.y, anchorRad - 1)
        ) {
          const detour = findNavPath(map, squad.x, squad.y, nextWp.x, nextWp.y, anchorRad);
          if (detour && detour.length > 1) {
            const extra = detour.slice(0, -1).map((pt) => createWaypoint(pt.x, pt.y));
            squad.path.splice(0, 0, ...extra);
          }
        }
      }
    } else if (!squad.demonstrating) {
      squad.waitingGoCode = null;
      const desired = squad.facingOverride !== null ? squad.facingOverride : squad.targetAngle;
      squad.angle = lerpAngle(squad.angle, desired, (squad.isVehicle ? 2.3 : 4.8) * dt);
    }

    // Update individual officers toward their formation slots (with Prison Architect-style stuck recovery)
    const slots = getFormationSlots(squad.formation, aliveMembers.length, squad.isVehicle);
    const cos = Math.cos(squad.angle);
    const sin = Math.sin(squad.angle);
    const unitRad = squad.isVehicle ? 20 : WORLD.UNIT_RADIUS;
    const catchupSpeed = (squad.demonstrating ? 0 : Math.max(squad.baseSpeed, speed)) * 1.52;

    for (let i = 0; i < aliveMembers.length; i++) {
      const m = aliveMembers[i];
      if (m.repathCooldown > 0) m.repathCooldown = Math.max(0, m.repathCooldown - dt);

      const slot = slots[i] || slots[0];
      const rawTx = squad.x + slot.lx * cos - slot.ly * sin;
      const rawTy = squad.y + slot.lx * sin + slot.ly * cos;

      // Clamp formation slot to valid ground on the SAME side of any wall as the squad anchor
      const safeSlot = squad.isVehicle
        ? { x: rawTx, y: rawTy }
        : clampSlotToSameSide(map, squad.x, squad.y, rawTx, rawTy, unitRad);
      const tx = safeSlot.x;
      const ty = safeSlot.y;

      const directDx = tx - m.x;
      const directDy = ty - m.y;
      const directDist = Math.hypot(directDx, directDy);
      const prevX = m.x;
      const prevY = m.y;

      let intendedMove = 0;

      if (!squad.isVehicle && catchupSpeed > 0 && m.navPath && m.navPath.length > 0) {
        // Check if corner has been cleared and officer can rejoin formation directly
        if (directDist < 54 && isSegmentClear(map, m.x, m.y, tx, ty, unitRad + 0.5)) {
          m.navPath = [];
          m.stuckTimer = 0;
        } else {
          // Continuously update path if the squad has moved ahead while officer is catching up
          const tail = m.navPath[m.navPath.length - 1];
          if (Math.hypot(tail.x - tx, tail.y - ty) > 42 && m.repathCooldown <= 0) {
            const refreshed = findNavPath(map, m.x, m.y, tx, ty, unitRad + 1.5);
            if (refreshed && refreshed.length > 0) m.navPath = refreshed;
            m.repathCooldown = 0.35;
          }
        }
      }

      if (!squad.isVehicle && catchupSpeed > 0 && m.navPath && m.navPath.length > 0) {
        // Follow autonomous recovery path around obstacle at brisk catch-up speed
        let remaining = catchupSpeed * 1.18 * dt;
        intendedMove = remaining;
        while (remaining > 0.01 && m.navPath.length > 0) {
          const node = m.navPath[0];
          const ndx = node.x - m.x;
          const ndy = node.y - m.y;
          const ndist = Math.hypot(ndx, ndy);
          if (ndist <= Math.max(remaining, 9)) {
            if (ndist <= remaining) {
              m.x = node.x;
              m.y = node.y;
              remaining -= ndist;
              m.walkPhase += ndist * 0.24;
            }
            m.navPath.shift();
          } else {
            m.x += (ndx / ndist) * remaining;
            m.y += (ndy / ndist) * remaining;
            m.walkPhase += remaining * 0.24;
            remaining = 0;
          }
        }
        const navHit = resolveMapCollision(map, m, unitRad);
        const actualMove = Math.hypot(m.x - prevX, m.y - prevY);
        m.vx = (m.x - prevX) / Math.max(dt, 0.001);
        m.vy = (m.y - prevY) / Math.max(dt, 0.001);

        // If still pinched against an edge during recovery, re-route directly to squad centroid
        if (navHit && actualMove < intendedMove * 0.35) {
          m.stuckTimer += dt;
          if (m.stuckTimer >= 0.22 && m.repathCooldown <= 0) {
            const retry = findNavPath(map, m.x, m.y, squad.x, squad.y, unitRad + 1.5);
            if (retry && retry.length > 0) m.navPath = retry;
            m.repathCooldown = 0.35;
            m.stuckTimer = 0;
          }
        } else {
          m.stuckTimer = Math.max(0, m.stuckTimer - dt * 2);
        }
      } else {
        if (directDist > 1.2 && catchupSpeed > 0) {
          const move = Math.min(directDist, catchupSpeed * dt);
          intendedMove = move;
          m.x += (directDx / directDist) * move;
          m.y += (directDy / directDist) * move;
          m.walkPhase += move * 0.24;
        } else {
          m.vx *= 0.5;
          m.vy *= 0.5;
        }

        const hitWall = resolveMapCollision(map, m, unitRad);
        const actualMove = Math.hypot(m.x - prevX, m.y - prevY);
        if (intendedMove > 0) {
          m.vx = (m.x - prevX) / Math.max(dt, 0.001);
          m.vy = (m.y - prevY) / Math.max(dt, 0.001);
        }

        // Stuck detection: officer separated behind a corner or making minimal progress against an obstacle
        if (!squad.isVehicle && catchupSpeed > 0 && directDist > 16) {
          const losBlocked = !isSegmentClear(map, m.x, m.y, tx, ty, unitRad);
          const stalled = hitWall && intendedMove > 0.2 && actualMove < intendedMove * 0.45;
          if (losBlocked || stalled) {
            m.stuckTimer += dt;
            const threshold = losBlocked ? 0.12 : 0.24;
            if (m.stuckTimer >= threshold && m.repathCooldown <= 0) {
              let detour = findNavPath(map, m.x, m.y, tx, ty, unitRad + 1.5);
              // Fallback to squad anchor if slot itself is tight
              if (!detour || (detour.length <= 1 && !isSegmentClear(map, m.x, m.y, tx, ty, unitRad))) {
                detour = findNavPath(map, m.x, m.y, squad.x, squad.y, unitRad + 1.5);
              }
              if (detour && detour.length > 0) m.navPath = detour;
              m.repathCooldown = 0.35;
              m.stuckTimer = 0;
            }
          } else {
            m.stuckTimer = Math.max(0, m.stuckTimer - dt * 2.5);
          }
        } else {
          m.stuckTimer = 0;
        }
      }

      const desiredAngle =
        !squad.isVehicle && m.navPath && m.navPath.length > 0 && Math.hypot(m.vx, m.vy) > 12
          ? Math.atan2(m.vy, m.vx)
          : squad.angle + slot.relAngle;
      m.angle = lerpAngle(m.angle, desiredAngle, 6.0 * dt);

      if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - dt);
      if (m.pushAnim > 0) m.pushAnim = Math.max(0, m.pushAnim - dt);
      if (m.batonAnim > 0) m.batonAnim = Math.max(0, m.batonAnim - dt);
      if (m.batonStrikeCooldown > 0) m.batonStrikeCooldown = Math.max(0, m.batonStrikeCooldown - dt);
    }

    // Keep squad anchor loosely centered on non-rerouting members so a single straggler
    // recovering around a corner never drags the whole unit backward into the wall
    const coherent = aliveMembers.filter((m) => !m.navPath || m.navPath.length === 0);
    const anchorGroup = coherent.length > 0 ? coherent : aliveMembers;
    let avgX = 0;
    let avgY = 0;
    for (const m of anchorGroup) {
      avgX += m.x;
      avgY += m.y;
    }
    avgX /= anchorGroup.length;
    avgY /= anchorGroup.length;
    if (Math.hypot(avgX - squad.x, avgY - squad.y) > 48) {
      squad.x += (avgX - squad.x) * 2.5 * dt;
      squad.y += (avgY - squad.y) * 2.5 * dt;
    }

    // Snatch Squad arrest interaction (auto-detains nearby Instigators, stunned Rioters, or targeted person)
    if (squad.type === 'snatch') {
      updateSnatchArrest(state, squad, aliveMembers, dt);
    }

    // Water Cannon continuous high-pressure stream (or smooth idle turret parking)
    if (squad.type === 'water_cannon') {
      if (squad.waterActive && squad.waterTarget) {
        updateWaterCannonStream(state, squad, aliveMembers[0], dt);
      } else if (aliveMembers[0]) {
        squad.waterCurrentAngle = stepAngleTowards(
          typeof squad.waterCurrentAngle === 'number' ? squad.waterCurrentAngle : aliveMembers[0].angle,
          aliveMembers[0].angle,
          1.45 * dt
        );
        squad.waterCenterAngle = squad.waterCurrentAngle;
      }
    }

    // Gunner active Baton Rounds arc of fire
    if (squad.type === 'grenadier' && squad.batonArcActive) {
      updateGunnerBatonRounds(state, squad, aliveMembers, dt);
    }
  }
}

function clampSlotToSameSide(map, anchorX, anchorY, tx, ty, radius) {
  const pt = { x: tx, y: ty };
  resolveMapCollision(map, pt, radius);
  if (isSegmentClear(map, anchorX, anchorY, pt.x, pt.y, radius * 0.85)) {
    return pt;
  }
  // Pull slot back along the ray toward squad anchor so it stays on the walkable side of the wall
  let lo = 0;
  let hi = 1;
  for (let step = 0; step < 6; step++) {
    const mid = (lo + hi) * 0.5;
    const mx = anchorX + (tx - anchorX) * mid;
    const my = anchorY + (ty - anchorY) * mid;
    if (isSegmentClear(map, anchorX, anchorY, mx, my, radius * 0.9)) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const safe = {
    x: anchorX + (tx - anchorX) * lo,
    y: anchorY + (ty - anchorY) * lo,
  };
  resolveMapCollision(map, safe, radius);
  return safe;
}

function updateSnatchArrest(state, squad, aliveMembers, dt) {
  const { crowd, audio, addFloatingText, pushRadio } = state;
  const lead = aliveMembers[0];
  if (!lead) return;

  // Pick arrest candidate: explicit target first (including targeted journalist), else closest Instigator / stunned Rioter within 38px
  let candidate = null;
  if (squad.arrestTargetId !== null) {
    if (squad.arrestTargetIsJournalist) {
      candidate = (state.journalists || []).find(
        (j) =>
          j.id === squad.arrestTargetId &&
          j.active &&
          !j.arrested &&
          Math.hypot(j.x - lead.x, j.y - lead.y) < 44
      );
    } else {
      candidate = crowd.find(
        (p) =>
          p.id === squad.arrestTargetId &&
          p.active &&
          p.state !== CROWD_STATE.ARRESTED &&
          Math.hypot(p.x - lead.x, p.y - lead.y) < 42
      );
    }
  }
  if (!candidate && !squad.arrestTargetIsJournalist) {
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
    lead.arrestingIsJournalist = false;
    lead.arrestProgress = 0;
    return;
  }

  // Pull candidate slightly & advance arrest progress
  candidate.vx *= 0.25;
  candidate.vy *= 0.25;
  candidate.beingArrested = true;

  const isJ = !!candidate.isJournalist;
  if (lead.arrestingId !== candidate.id || lead.arrestingIsJournalist !== isJ) {
    lead.arrestingId = candidate.id;
    lead.arrestingIsJournalist = isJ;
    lead.arrestProgress = 0;
  }

  const arrestRate = candidate.stunTimer > 0 ? 0.95 : 0.65;
  lead.arrestProgress += dt * arrestRate;
  lead.batonAnim = 0.25;

  if (lead.arrestProgress >= 1.0) {
    if (isJ) {
      candidate.active = false;
      candidate.arrested = true;
      candidate.beingArrested = false;
    } else {
      candidate.state = CROWD_STATE.ARRESTED;
      candidate.active = false;
      candidate.beingArrested = false;
    }
    lead.arrestingId = null;
    lead.arrestingIsJournalist = false;
    lead.arrestProgress = 0;
    if (squad.arrestTargetId === candidate.id && squad.arrestTargetIsJournalist === isJ) {
      squad.arrestTargetId = null;
      squad.arrestTargetIsJournalist = false;
      resumeSnatchPlannedPath(state, squad);
    }

    audio.playArrest();

    if (isJ) {
      state.stats.journalistsArrested = (state.stats.journalistsArrested || 0) + 1;
      state.stats.civilianHarm += 2;
      state.publicOpinion = Math.max(0, state.publicOpinion - 12);
      addFloatingText(candidate.x, candidate.y - 14, 'JOURNALIST ARRESTED -12% PR', '#ef4444');
      pushRadio(
        'SILVER',
        'PRESS DETAINED: Journalist arrested — severe public opinion backlash, press coverage removed from scene.',
        'danger'
      );
    } else if (candidate.isInstigator) {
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
      pushRadio('COMMAND', 'Careful! Snatch squad detained a peaceful demonstrator!', 'danger');
    }
  }
}

function updateWaterCannonStream(state, squad, truck, dt) {
  const { crowd, fires, particles, audio, addFloatingText, pushRadio } = state;
  const dx = squad.waterTarget.x - truck.x;
  const dy = squad.waterTarget.y - truck.y;
  const dist = Math.hypot(dx, dy);
  const desiredCenterAngle = Math.atan2(dy, dx);
  const isSweep = squad.waterMode === 'sweep';

  const desiredLen = isSweep
    ? Math.min(300, Math.max(125, dist))
    : Math.min(370, Math.max(145, dist));

  // Smoothly slew turret centre angle towards target (never snaps)
  const prevCenter =
    typeof squad.waterCenterAngle === 'number' ? squad.waterCenterAngle : truck.angle;
  squad.waterCenterAngle = stepAngleTowards(prevCenter, desiredCenterAngle, 2.0 * dt);

  let desiredAimAngle = desiredCenterAngle;
  if (isSweep && squad.waterValveOpen) {
    const halfArc = squad.waterSweepHalfAngle || 0.62;
    // Begin oscillating once the turret has slewed close to the new sweep sector
    if (Math.abs(normalizeAngle(desiredCenterAngle - squad.waterCenterAngle)) < 0.32) {
      squad.waterSweepPhase += dt * 1.72;
    }
    desiredAimAngle = normalizeAngle(
      squad.waterCenterAngle + Math.sin(squad.waterSweepPhase) * halfArc
    );
  }

  // Smoothly slew live cannon nozzle towards desired aim angle
  const prevCurrent =
    typeof squad.waterCurrentAngle === 'number' ? squad.waterCurrentAngle : truck.angle;
  squad.waterCurrentAngle = stepAngleTowards(prevCurrent, desiredAimAngle, 2.25 * dt);

  // When turning on from off, wait until turret has smoothly slewed onto target before opening valve
  if (!squad.waterValveOpen) {
    if (Math.abs(normalizeAngle(desiredCenterAngle - squad.waterCurrentAngle)) <= 0.16) {
      squad.waterValveOpen = true;
      squad.waterCenterAngle = squad.waterCurrentAngle;
      squad.waterStreamLen = Math.min(desiredLen, 55);
      audio.playWaterStart();
    } else {
      squad.waterStreamLen = 0;
      return;
    }
  }

  // Smoothly ramp stream reach towards target distance
  const prevLen = squad.waterStreamLen > 0 ? squad.waterStreamLen : Math.min(desiredLen, 55);
  const lenDiff = desiredLen - prevLen;
  const maxLenStep = (prevLen < desiredLen ? 340 : 240) * dt;
  squad.waterStreamLen =
    Math.abs(lenDiff) <= maxLenStep ? desiredLen : prevLen + Math.sign(lenDiff) * maxLenStep;

  const aimAngle = squad.waterCurrentAngle;
  const streamLen = squad.waterStreamLen;

  // Emit water jet particles
  if (Math.random() < 0.94) {
    const count = isSweep ? 2 : 3;
    for (let k = 0; k < count; k++) {
      const spread = (Math.random() - 0.5) * (isSweep ? 0.16 : 0.1);
      const spd = (isSweep ? 230 : 280) + Math.random() * 65;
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

  // Extinguish petrol bomb fires along the active stream
  for (let i = fires.length - 1; i >= 0; i--) {
    const f = fires[i];
    const proj = pointToSegmentProjection(f.x, f.y, truck.x, truck.y, endX, endY);
    if (proj.dist < f.radius + 22) {
      f.intensity -= dt * (isSweep ? 0.9 : 1.25);
      if (f.intensity <= 0) {
        fires.splice(i, 1);
        if (state.training) {
          state.training.firesExtinguished = (state.training.firesExtinguished || 0) + 1;
        }
        if (state.stats) {
          state.stats.firesExtinguished = (state.stats.firesExtinguished || 0) + 1;
        }
        state.publicOpinion = Math.min(100, state.publicOpinion + 1.5);
        addFloatingText(f.x, f.y - 10, 'FIRE EXTINGUISHED', '#38bdf8');
        pushRadio(squad.callsign, 'Petrol bomb fire extinguished on the road.', 'good');
        audio.playExtinguish();
      }
    }
  }

  // Wash away flammable fuel spills before petrol bombs ignite them
  if (state.hazards && state.hazards.length > 0) {
    for (let i = state.hazards.length - 1; i >= 0; i--) {
      const hz = state.hazards[i];
      if (hz.type !== 'fuel_spill') continue;
      const proj = pointToSegmentProjection(hz.x, hz.y, truck.x, truck.y, endX, endY);
      if (proj.dist < hz.r + 18) {
        hz.intensity -= dt * (isSweep ? 0.75 : 1.15);
        if (hz.intensity <= 0) {
          state.hazards.splice(i, 1);
          addFloatingText(hz.x, hz.y - 10, 'FUEL SPILL CLEARED', '#38bdf8');
          pushRadio(squad.callsign, 'Fuel spill washed clear from the carriageway.', 'good');
          audio.playExtinguish();
        }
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
      const power = (1 - proj.t * 0.35) * (isSweep ? 175 : 240);
      p.vx += Math.cos(aimAngle) * power * dt;
      p.vy += Math.sin(aimAngle) * power * dt;
      p.wetTimer = 1.8;

      if (p.state === CROWD_STATE.PEACEFUL) {
        p.anger += dt * (isSweep ? 18 : 30);
        hitPeacefulThisTick = true;
      } else if (p.state === CROWD_STATE.RIOTER) {
        p.panic += dt * (isSweep ? 27 : 38);
      } else if (p.state === CROWD_STATE.INSTIGATOR) {
        p.panic += dt * (isSweep ? 13 : 18);
      }
    }
  }

  // Check journalists hit by the Water Cannon spray -> stunned + opinion penalty
  for (const j of state.journalists || []) {
    if (!j.active) continue;
    const proj = pointToSegmentProjection(j.x, j.y, truck.x, truck.y, endX, endY);
    const coneWidth = (isSweep ? 16 : 14) + proj.t * (isSweep ? 26 : 22);
    if (proj.dist < coneWidth) {
      const power = (1 - proj.t * 0.35) * (isSweep ? 175 : 240);
      j.wetTimer = 2.0;
      applyToolHitToJournalist(
        state,
        j,
        'Water Cannon',
        5,
        4.8,
        Math.cos(aimAngle) * power * dt,
        Math.sin(aimAngle) * power * dt
      );
    }
  }

  if (hitPeacefulThisTick) {
    state.peacefulHarmAccum += dt * (isSweep ? 0.45 : 0.7);
    if (state.peacefulHarmAccum > 0.75) {
      state.peacefulHarmAccum = 0;
      state.stats.civilianHarm++;
      state.publicOpinion = Math.max(0, state.publicOpinion - 3.5);
      addFloatingText(endX, endY - 14, 'WATER CANNON ON PEACEFUL -3.5% PR', '#f59e0b');
      pushRadio('MEDIA', 'Backlash! Water cannon spraying peaceful demonstrators!', 'warn');
    }
  }
}

function updateGunnerBatonRounds(state, squad, aliveMembers, dt) {
  const ab = getAbility(squad, 'baton_rounds');
  if (!ab || ab.ammo <= 0) {
    squad.batonArcActive = false;
    squad.batonArcTarget = null;
    squad.batonArcRange = 0;
    return;
  }

  const { crowd, map, projectiles, particles, audio, pushRadio } = state;
  const centerAng = squad.batonArcCenterAngle;
  const halfArc = squad.batonArcHalfAngle || 0.45;
  const maxRange = squad.batonArcRange || ab.range || 320;

  // Gently face gunners towards the selected arc of fire
  squad.angle = lerpAngle(squad.angle, centerAng, Math.min(1, dt * 4.5));
  if (squad.path.length === 0) {
    for (const m of aliveMembers) {
      m.angle = lerpAngle(m.angle, centerAng, Math.min(1, dt * 5.2));
    }
  }

  squad.batonFireTimer -= dt;
  if (squad.batonFireTimer > 0) return;

  // Avoid double-firing at someone who already has a baton round inbound
  const inboundIds = new Set();
  const inboundJournalistIds = new Set();
  for (let i = 0; i < projectiles.length; i++) {
    const pr = projectiles[i];
    if (pr.type === 'baton_round') {
      if (pr.targetCrowdId !== undefined && pr.targetCrowdId !== null) {
        inboundIds.add(pr.targetCrowdId);
      }
      if (pr.targetJournalistId !== undefined && pr.targetJournalistId !== null) {
        inboundJournalistIds.add(pr.targetJournalistId);
      }
    }
  }

  const shooter = aliveMembers[squad.batonShooterIdx % aliveMembers.length];
  let bestTarget = null;
  let bestScore = Infinity;

  for (let i = 0; i < crowd.length; i++) {
    const p = crowd[i];
    if (!p.active || p.state === CROWD_STATE.ARRESTED || p.state === CROWD_STATE.DISPERSING) continue;
    if (p.state === CROWD_STATE.INSTIGATOR && p.stunTimer > 1.5) continue;
    if (inboundIds.has(p.id)) continue;

    const dx = p.x - squad.x;
    const dy = p.y - squad.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 18 || dist > maxRange) continue;

    const ang = Math.atan2(dy, dx);
    if (Math.abs(normalizeAngle(ang - centerAng)) > halfArc) continue;
    if (!hasLineOfSight(map, shooter.x, shooter.y, p.x, p.y)) continue;

    if (dist < bestScore) {
      bestScore = dist;
      bestTarget = p;
    }
  }

  // Journalists inside the selected firing arc can also be struck (stunning them at a PR cost)
  for (const j of state.journalists || []) {
    if (!j.active || j.stunTimer > 1.5 || inboundJournalistIds.has(j.id)) continue;
    const dx = j.x - squad.x;
    const dy = j.y - squad.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 18 || dist > maxRange) continue;
    const ang = Math.atan2(dy, dx);
    if (Math.abs(normalizeAngle(ang - centerAng)) > halfArc) continue;
    if (!hasLineOfSight(map, shooter.x, shooter.y, j.x, j.y)) continue;

    if (dist < bestScore) {
      bestScore = dist;
      bestTarget = j;
    }
  }

  if (!bestTarget) {
    squad.batonFireTimer = 0.14;
    return;
  }

  squad.batonShooterIdx = (squad.batonShooterIdx + 1) % Math.max(1, aliveMembers.length);
  const shotAng = Math.atan2(bestTarget.y - shooter.y, bestTarget.x - shooter.x);
  shooter.angle = shotAng;

  const shotDist = Math.hypot(bestTarget.x - shooter.x, bestTarget.y - shooter.y);
  ab.ammo = Math.max(0, ab.ammo - 1);

  projectiles.push({
    type: 'baton_round',
    fromPolice: true,
    x: shooter.x,
    y: shooter.y,
    startX: shooter.x,
    startY: shooter.y,
    targetX: bestTarget.x,
    targetY: bestTarget.y,
    targetCrowdId: bestTarget.isJournalist ? null : bestTarget.id,
    targetJournalistId: bestTarget.isJournalist ? bestTarget.id : null,
    t: 0,
    duration: Math.max(0.14, Math.min(0.42, shotDist / 640)),
  });

  // Crisp muzzle smoke puff
  for (let k = 0; k < 3; k++) {
    const spread = (Math.random() - 0.5) * 0.45;
    const spd = 28 + Math.random() * 34;
    particles.push({
      type: 'smoke',
      x: shooter.x + Math.cos(shotAng) * 10,
      y: shooter.y + Math.sin(shotAng) * 10,
      vx: Math.cos(shotAng + spread) * spd,
      vy: Math.sin(shotAng + spread) * spd,
      life: 0.24,
      maxLife: 0.24,
      size: 3.2,
    });
  }

  audio.playBatonRound?.();

  // Cadence scales with alive gunners (~0.70s for 3 gunners, ~1.05s for 2, ~1.4s for 1)
  squad.batonFireTimer = Math.max(0.48, 0.95 / Math.max(0.68, aliveMembers.length * 0.45));

  if (ab.ammo <= 0) {
    squad.batonArcActive = false;
    squad.batonArcTarget = null;
    squad.batonArcRange = 0;
    pushRadio(squad.callsign, 'Baton rounds expended — ceasing fire.', 'info');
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

export function triggerSquadAbility(state, squad, abilityId, targetPos = null, fromWaypoint = false) {
  const ok = executeSquadAbility(state, squad, abilityId, targetPos, fromWaypoint);
  if (ok && state?.training?.abilitySquads) {
    const ab = getAbility(squad, abilityId);
    const isToggleOff = ab?.targeted && !targetPos;
    if (!isToggleOff) {
      if (!state.training.abilitySquads[abilityId]) {
        state.training.abilitySquads[abilityId] = new Set();
      }
      state.training.abilitySquads[abilityId].add(squad.id);
    }
  }
  return ok;
}

function executeSquadAbility(state, squad, abilityId, targetPos = null, fromWaypoint = false) {
  const ab = getAbility(squad, abilityId);
  if (!ab) return false;

  // Allow immediate cease-fire toggle-off even while on brief cooldown
  if (abilityId === 'baton_rounds' && !targetPos) {
    squad.batonArcActive = false;
    squad.batonArcTarget = null;
    squad.batonArcRange = 0;
    return true;
  }
  if ((abilityId === 'water_pulse' || abilityId === 'water_sweep') && !targetPos) {
    squad.waterActive = false;
    squad.waterValveOpen = false;
    squad.waterMode = null;
    squad.waterTarget = null;
    squad.waterStreamLen = 0;
    return true;
  }

  if (!canUseAbility(squad, ab)) return false;

  const alive = squad.members.filter((m) => !m.downed);
  if (alive.length === 0) return false;
  const origin = alive[0];

  if (abilityId === 'baton_rounds' && targetPos) {
    const centerAng = Math.atan2(targetPos.y - squad.y, targetPos.x - squad.x);
    const maxR = ab.range || 320;
    const len = Math.min(maxR, Math.max(105, Math.hypot(targetPos.x - squad.x, targetPos.y - squad.y)));
    squad.batonArcActive = true;
    squad.batonArcTarget = { x: targetPos.x, y: targetPos.y };
    squad.batonArcCenterAngle = centerAng;
    squad.batonArcHalfAngle = ab.arcHalfAngle || 0.45;
    squad.batonArcRange = len;
    squad.batonFireTimer = 0.08;
    squad.targetAngle = centerAng;
    ab.cooldownLeft = 0.5;
    state.audio.playRadioConfirm?.();
    state.addFloatingText(squad.x, squad.y - 18, 'BATON ROUNDS ARC', '#fbbf24');
    state.pushRadio(
      squad.callsign,
      'Baton rounds arc of fire set — engaging targets in sector.',
      'warn'
    );
    return true;
  }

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
      'Shields aside — batons out! Watch out for peaceful protesters!',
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
    if (!fromWaypoint) squad.path = [];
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

  if (abilityId === 'water_stop') {
    squad.waterActive = false;
    squad.waterValveOpen = false;
    squad.waterMode = null;
    squad.waterTarget = null;
    squad.waterStreamLen = 0;
    state.audio.playRadioConfirm?.();
    state.addFloatingText(origin.x, origin.y - 24, 'CANNON OFF', '#94a3b8');
    state.pushRadio(squad.callsign, 'Water cannon shut down.', 'info');
    return true;
  }

  if (abilityId === 'water_pulse' || abilityId === 'water_sweep') {
    if (!targetPos) {
      squad.waterActive = false;
      squad.waterValveOpen = false;
      squad.waterMode = null;
      squad.waterTarget = null;
      squad.waterStreamLen = 0;
      return true;
    }
    const wasActive = squad.waterActive && !!squad.waterTarget;
    const prevMode = squad.waterMode;
    const isSweep = abilityId === 'water_sweep';
    const centerAng = Math.atan2(targetPos.y - origin.y, targetPos.x - origin.x);
    const desiredLen = isSweep
      ? Math.min(300, Math.max(125, Math.hypot(targetPos.x - origin.x, targetPos.y - origin.y)))
      : Math.min(370, Math.max(145, Math.hypot(targetPos.x - origin.x, targetPos.y - origin.y)));

    squad.waterActive = true;
    squad.waterMode = isSweep ? 'sweep' : 'pulse';
    squad.waterTarget = { x: targetPos.x, y: targetPos.y };
    squad.waterSweepHalfAngle = ab.sweepHalfAngle || 0.62;

    if (!wasActive) {
      // Never snap from off: keep current resting turret angle and slew smoothly onto target
      const startAng =
        typeof squad.waterCurrentAngle === 'number' ? squad.waterCurrentAngle : origin.angle;
      squad.waterCurrentAngle = startAng;
      squad.waterCenterAngle = startAng;
      squad.waterSweepPhase = 0;
      const alreadyAligned = Math.abs(normalizeAngle(centerAng - startAng)) <= 0.16;
      squad.waterValveOpen = alreadyAligned;
      squad.waterStreamLen = alreadyAligned ? Math.min(desiredLen, 55) : 0;
    } else if (isSweep && prevMode !== 'sweep') {
      // Switching from Pulse -> Sweep preserves current turret angle & slews smoothly into new arc
      squad.waterSweepPhase = 0;
    }
    // When redirecting an already-active Pulse or Sweep, keep waterCenterAngle,
    // waterCurrentAngle, waterValveOpen, and waterStreamLen intact so updateWaterCannonStream slews smoothly.

    ab.cooldownLeft = 0.5;
    if (wasActive) {
      state.audio.playRadioConfirm?.();
      state.addFloatingText(
        origin.x,
        origin.y - 24,
        isSweep ? 'REDIRECTING SWEEP' : 'REDIRECTING PULSE',
        '#38bdf8'
      );
    } else {
      if (squad.waterValveOpen) {
        state.audio.playWaterStart();
      } else {
        state.audio.playRadioConfirm?.();
      }
      if (isSweep) {
        state.addFloatingText(origin.x, origin.y - 24, 'AREA SWEEP ACTIVE', '#38bdf8');
        state.pushRadio(squad.callsign, 'Sweeping water curtain across the arc to deter advances.', 'info');
      } else {
        state.addFloatingText(origin.x, origin.y - 24, 'LONG PULSE ACTIVE', '#38bdf8');
      }
    }
    return true;
  }

  if (abilityId === 'snatch_arrest' && targetPos) {
    // Pick nearest Instigator, Rioter, or directly clicked Journalist near click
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
    for (const j of state.journalists || []) {
      if (!j.active || j.arrested) continue;
      const d = Math.hypot(j.x - targetPos.x, j.y - targetPos.y);
      if (d <= 44 && d * 0.45 < bestD) {
        bestD = d * 0.45;
        best = j;
      }
    }
    if (best) {
      const savedAngle = squad.facingOverride !== null ? squad.facingOverride : squad.angle;
      if (fromWaypoint && squad.path.length > 0) {
        const wp0 = squad.path[0];
        const rest = squad.path.slice(1);
        const keepNode = !!(wp0.pauseDuration > 0 || wp0.goCode);
        if (keepNode) {
          const returnNode = createWaypoint(wp0.x, wp0.y, {
            facing: wp0.facing !== null ? wp0.facing : savedAngle,
            clearFacing: wp0.clearFacing,
            goCode: wp0.goCode,
            pauseDuration: wp0.pauseDuration,
          });
          squad.arrestReturnPath = [returnNode, ...rest];
          squad.arrestReturnIsOrigin = false;
        } else if (rest.length > 0) {
          squad.arrestReturnPath = rest;
          squad.arrestReturnIsOrigin = false;
        } else {
          squad.arrestReturnPath = [
            createWaypoint(wp0.x, wp0.y, {
              facing: wp0.facing !== null ? wp0.facing : savedAngle,
            }),
          ];
          squad.arrestReturnIsOrigin = true;
        }
        squad.arrestReturnFacing = squad.facingOverride;
      } else if (!fromWaypoint) {
        const isInPlaceOnly =
          squad.path.length === 1 &&
          Math.hypot(squad.path[0].x - squad.x, squad.path[0].y - squad.y) <= 16;
        const isAutoReturnOnly =
          squad.path.length > 0 && squad.path.every((wp) => wp._autoReturn);

        if (squad.arrestTargetId !== null && squad.arrestReturnPath && squad.arrestReturnPath.length > 0) {
          // Retargeting mid-arrest: keep the saved return destination/route intact
        } else if (squad.path.length === 0 || isInPlaceOnly || isAutoReturnOnly) {
          const originFacing =
            isInPlaceOnly && squad.path[0].facing !== null ? squad.path[0].facing : savedAngle;
          squad.arrestReturnPath = [createWaypoint(squad.x, squad.y, { facing: originFacing })];
          squad.arrestReturnFacing = squad.facingOverride;
          squad.arrestReturnIsOrigin = true;
        } else {
          squad.arrestReturnPath = null;
          squad.arrestReturnFacing = null;
          squad.arrestReturnIsOrigin = false;
        }
      }

      squad.arrestTargetId = best.id;
      squad.arrestTargetIsJournalist = !!best.isJournalist;
      squad.path = [createWaypoint(best.x, best.y)];
      ab.cooldownLeft = ab.cooldown;
      state.audio.playRadioConfirm();
      state.addFloatingText(
        best.x,
        best.y - 16,
        best.isJournalist ? 'PRESS TARGETED' : 'TARGET LOCKED',
        best.isJournalist ? '#facc15' : '#34d399'
      );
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
      duration: Math.max(0.6, Math.min(1.3, Math.hypot(tx - origin.x, ty - origin.y) / 255)),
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

/**
 * Projects each tactical tool's state (active, cooldown, ammo, availability)
 * when `squad` arrives at `squad.path[wpIndex]`, simulating travel time,
 * formation/stance speed multipliers, timed pauses, and earlier waypoint tool orders.
 */
export function projectSquadToolsAtWaypoint(squad, wpIndex) {
  const toolStates = {};
  for (const ab of squad.abilities) {
    const isToggleOn =
      (ab.id === 'water_pulse' && squad.waterActive && squad.waterMode === 'pulse') ||
      (ab.id === 'water_sweep' && squad.waterActive && squad.waterMode === 'sweep') ||
      (ab.id === 'baton_rounds' && squad.batonArcActive);
    toolStates[ab.id] = {
      id: ab.id,
      cooldownLeft: Math.max(0, ab.cooldownLeft || 0),
      activeLeft: Math.max(0, ab.activeLeft || 0),
      ammo: ab.ammo,
      toggleActive: isToggleOn,
    };
  }

  let curFormation = squad.formation;
  let curX = squad.x;
  let curY = squad.y;
  let eta = 0;

  const advanceTime = (dt) => {
    if (dt <= 0) return;
    eta += dt;
    for (const id of Object.keys(toolStates)) {
      const ts = toolStates[id];
      if (ts.cooldownLeft > 0) ts.cooldownLeft = Math.max(0, ts.cooldownLeft - dt);
      if (ts.activeLeft > 0) ts.activeLeft = Math.max(0, ts.activeLeft - dt);
    }
  };

  const getCurrentSpeed = () => {
    if (toolStates.demonstrate_force?.activeLeft > 0.05) return 0;
    const formDef = FORMATIONS[curFormation] || FORMATIONS.line;
    let speed = squad.baseSpeed * (squad.canChangeFormation ? formDef.speedMult : 1.0);
    if (toolStates.brace?.activeLeft > 0.05) speed *= 0.85;
    if (toolStates.baton_charge?.activeLeft > 0.05) speed *= 1.26;
    if (toolStates.water_pulse?.toggleActive || toolStates.water_sweep?.toggleActive) speed *= 0.45;
    if (toolStates.baton_rounds?.toggleActive) speed *= 0.55;
    return Math.max(10, speed);
  };

  const travelTo = (tx, ty) => {
    let remDist = Math.hypot(tx - curX, ty - curY);
    // Demonstrate Force holds the squad in place until its duration finishes
    if (remDist > 2 && toolStates.demonstrate_force?.activeLeft > 0.05) {
      advanceTime(toolStates.demonstrate_force.activeLeft);
    }
    let guard = 0;
    while (remDist > 0.5 && guard < 160) {
      guard++;
      const spd = getCurrentSpeed();
      if (spd <= 0) break;
      const fullSegTime = remDist / spd;
      let stepDt = Math.min(fullSegTime, 0.5);
      for (const id of ['brace', 'baton_charge', 'demonstrate_force']) {
        const al = toolStates[id]?.activeLeft || 0;
        if (al > 0.01 && al < stepDt) stepDt = al;
      }
      advanceTime(stepDt);
      remDist -= spd * stepDt;
    }
    curX = tx;
    curY = ty;
  };

  const simulatePlannedAbility = (abId) => {
    const ab = squad.abilities.find((a) => a.id === abId);
    const ts = toolStates[abId];
    if (!ab || !ts) return;
    if (ts.cooldownLeft > 0.05) return;
    if (ts.ammo !== Infinity && ts.ammo <= 0) return;

    if (abId === 'brace' || abId === 'baton_charge' || abId === 'demonstrate_force') {
      for (const other of ['brace', 'baton_charge', 'demonstrate_force']) {
        if (other !== abId && toolStates[other]) toolStates[other].activeLeft = 0;
      }
      ts.cooldownLeft = ab.cooldown || 0;
      ts.activeLeft = ab.duration || 0;
    } else if (abId === 'water_pulse' || abId === 'water_sweep') {
      if (toolStates.water_pulse) toolStates.water_pulse.toggleActive = abId === 'water_pulse';
      if (toolStates.water_sweep) toolStates.water_sweep.toggleActive = abId === 'water_sweep';
      ts.cooldownLeft = 0.5;
    } else if (abId === 'water_stop') {
      if (toolStates.water_pulse) toolStates.water_pulse.toggleActive = false;
      if (toolStates.water_sweep) toolStates.water_sweep.toggleActive = false;
    } else if (abId === 'baton_rounds') {
      ts.toggleActive = true;
      ts.cooldownLeft = 0.5;
    } else {
      ts.cooldownLeft = ab.cooldown || 0;
      if (ts.ammo !== Infinity) ts.ammo = Math.max(0, ts.ammo - 1);
    }
  };

  if (wpIndex > 0 && squad.pauseHoldLeft > 0.05) {
    advanceTime(squad.pauseHoldLeft);
  }

  const limit = Math.min(wpIndex, squad.path.length - 1);
  for (let i = 0; i <= limit; i++) {
    const wp = squad.path[i];
    if (!wp) break;

    if (!(i === 0 && wp._arrived)) {
      travelTo(wp.x, wp.y);
    } else {
      curX = wp.x;
      curY = wp.y;
    }

    if (i < limit) {
      if (wp.formation) curFormation = wp.formation;
      if (wp.ability?.id && !wp._ordersDone) {
        simulatePlannedAbility(wp.ability.id);
      }
      if (wp.pauseDuration > 0 && !wp._arrived) {
        advanceTime(wp.pauseDuration);
      }
    }
  }

  const anyWaterOn = !!(
    toolStates.water_pulse?.toggleActive || toolStates.water_sweep?.toggleActive
  );

  const tools = {};
  for (const ab of squad.abilities) {
    const ts = toolStates[ab.id];
    const isToggleTool =
      ab.id === 'water_pulse' || ab.id === 'water_sweep' || ab.id === 'baton_rounds';
    const isActive = ts.activeLeft > 0.1 || ts.toggleActive;
    const isOnCooldown = ts.cooldownLeft > 0.1;
    const isOutOfAmmo = ts.ammo !== Infinity && ts.ammo <= 0;
    const locked =
      ab.id === 'water_stop'
        ? squad.downed || !anyWaterOn
        : squad.downed || isOnCooldown || isOutOfAmmo || (!isToggleTool && isActive);

    tools[ab.id] = {
      ...ts,
      isActive,
      isToggleTool,
      isOnCooldown,
      isOutOfAmmo,
      locked,
    };
  }

  return { eta, tools };
}
