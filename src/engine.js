import { CROWD_STATE } from './constants.js';
import {
  getMapLayout,
  resolveMapCollision,
  isBlocked,
  isSegmentClear,
  findNearestValidPoint,
  findNavPath,
} from './maps.js';
import {
  createSquads,
  createWaypoint,
  hasWaypointOrders,
  updateSquads,
  setSquadPath,
  setSquadFormation,
  triggerSquadAbility,
  triggerGoCode,
  canUseAbility,
  getAbility,
  pointToSegmentProjection,
  evaluateTrainingObjectives,
} from './squads.js';
import { createCrowd, createJournalists, updateCrowdAndHazards } from './crowd.js';
import { TacticalRenderer } from './renderer.js';
import { TacticalAudio } from './audio.js';

function slideToValidPoint(map, x, y, radius = 12) {
  return findNearestValidPoint(map, x, y, radius);
}

function perpendicularDist(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 0.0001) return Math.hypot(p.x - a.x, p.y - a.y);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq));
  return Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
}

function rdpSimplify(points, epsilon = 3.5, map = null, radius = 12) {
  if (points.length <= 2) return points.slice();
  let maxD = 0;
  let maxIdx = 0;
  const first = points[0];
  const last = points[points.length - 1];
  for (let i = 1; i < points.length - 1; i++) {
    const d = perpendicularDist(points[i], first, last);
    if (d > maxD) {
      maxD = d;
      maxIdx = i;
    }
  }
  const segClear = !map || isSegmentClear(map, first.x, first.y, last.x, last.y, radius);
  if (maxD > epsilon || !segClear) {
    const splitIdx = maxIdx > 0 && maxIdx < points.length - 1 ? maxIdx : Math.floor(points.length / 2);
    const left = rdpSimplify(points.slice(0, splitIdx + 1), epsilon, map, radius);
    const right = rdpSimplify(points.slice(splitIdx), epsilon, map, radius);
    return left.slice(0, -1).concat(right);
  }
  return [first, last];
}

export class GameEngine {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.renderer = new TacticalRenderer(canvas);
    this.audio = new TacticalAudio();

    this.state = null;
    this.camera = {
      x: 720,
      y: 430,
      vx: 0,
      vy: 0,
      zoom: 0.9,
      minZoom: 0.55,
      maxZoom: 2.1,
      focusTarget: null,
      shake: 0,
      shakeX: 0,
      shakeY: 0,
    };
    this.keys = new Set();
    this.lastSquadKeyTap = { id: null, time: 0 };

    this.interaction = {
      mode: 'idle', // 'idle' | 'draw_path' | 'rotate_facing' | 'pan' | 'waypoint_facing' | 'waypoint_target'
      draftPath: [],
      draftPrefix: [], // preserved existing waypoints when extending/continuing a path
      liveDetour: null, // live obstacle-routing preview while cursor passes over an obstacle
      anchor: null,
      facingAngle: 0,
      dragStartScreen: null,
      panStartCam: null,
      pendingRightClick: null,
      activeAbility: null,
      waypointEdit: null, // { squadId, wpIndex, abilityId? }
      hoveredPath: null, // { squadId, x, y }
      mouseWorld: null,
    };

    this.lastTime = 0;
    this.rafId = null;
    this.hudTimer = 0;

    this.bindInput();
    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());
    if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
      this._resizeObserver = new ResizeObserver(() => this.handleResize());
      this._resizeObserver.observe(this.canvas.parentElement);
    }
  }

  startMission(mission) {
    const map = getMapLayout(mission.mapId);
    const squads = createSquads(mission);
    const crowd = createCrowd(map, mission);
    const journalists = createJournalists(map, mission);
    const totalOfficers = squads.reduce((sum, sq) => sum + sq.members.length, 0);
    const totalInstigators = crowd.filter((p) => p.isInstigator).length;

    const initialFires = (mission.initialFires || []).map((f) => ({
      x: f.x,
      y: f.y,
      radius: f.radius || 35,
      intensity: 1.0,
      life: f.persistent ? 9999 : f.life || 60,
      persistent: !!f.persistent,
    }));
    const initialDecals = initialFires.map((f) => ({
      type: 'scorch',
      x: f.x,
      y: f.y,
      size: f.radius || 35,
      angle: ((f.x * 13 + f.y * 7) % 628) / 100,
      color: null,
    }));

    const initialHazards = (map.hazards || []).map((h) => ({
      ...h,
      intensity: 1.0,
    }));

    this.state = {
      mission,
      map,
      squads,
      crowd,
      journalists,
      decals: initialDecals,
      hazards: initialHazards,
      projectiles: [],
      gasClouds: [],
      fires: initialFires,
      particles: [],
      flashEffects: [],
      drumWaves: [],
      floatingTexts: [],
      selectedSquadId: squads[0]?.id || null,
      paused: true,
      speed: 1.0,
      elapsed: 0,
      ended: false,
      outcome: null,
      publicOpinion: 88,
      escalation: 20,
      breachCount: 0,
      breachTimer: 0,
      breachWarnCooldown: 0,
      batonWarnCooldown: 0,
      pressWarnCooldown: 0,
      peacefulHarmAccum: 0,
      training: {
        usedFormations: new Set(),
        abilitySquads: {},
        firesExtinguished: 0,
      },
      trainingPromptSent: false,
      stats: {
        initialCrowd: crowd.length,
        dispersed: 0,
        instigatorsTotal: totalInstigators,
        instigatorsArrested: 0,
        riotersArrested: 0,
        journalistsTotal: journalists.length,
        journalistsArrested: 0,
        journalistsHarmed: 0,
        totalOfficers,
        officersDowned: 0,
        civilianHarm: 0,
        radicalized: 0,
        firesExtinguished: 0,
      },
      audio: this.audio,
      addDecal: (type, x, y, size, angle = 0, color = null) => {
        if (!this.state) return;
        this.state.decals.push({ type, x, y, size, angle, color });
        if (this.state.decals.length > 130) {
          this.state.decals.shift();
        }
      },
      addShake: (amount) => {
        this.camera.shake = Math.min(14, Math.max(this.camera.shake, amount));
      },
      addFloatingText: (x, y, text, color = '#e2e8f0') => {
        if (!this.state) return;
        this.state.floatingTexts.push({ x, y, text, color, life: 1.8 });
      },
      pushRadio: (tag, text, tone = 'info') => {
        this.callbacks.onRadioMessage?.(tag, text, tone);
      },
    };

    this.cancelInteractions();
    this.resetCamera();
    this.callbacks.onMissionLoaded?.(this.state);
    this.callbacks.onRadioMessage?.('BRIEFING', mission.briefingTip, 'info');
    this.callbacks.onHudUpdate?.(this.state, this.interaction);

    if (!this.rafId) {
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
  }

  cancelInteractions() {
    this.interaction.mode = 'idle';
    this.interaction.activeAbility = null;
    this.interaction.waypointEdit = null;
    this.interaction.draftPath = [];
    this.interaction.draftPrefix = [];
    this.interaction.liveDetour = null;
    this.interaction.anchor = null;
    this.interaction.pendingRightClick = null;
    this.clearAllEditingFlags();
    this.callbacks.onCloseWaypointMenu?.(false);
  }

  clearAllEditingFlags() {
    if (!this.state) return;
    for (const sq of this.state.squads) {
      for (let i = sq.path.length - 1; i >= 0; i--) {
        const wp = sq.path[i];
        wp._editing = false;
        if (wp._inPlace && !hasWaypointOrders(wp)) {
          sq.path.splice(i, 1);
        }
      }
    }
  }

  finishWaypointEditing(squadId, wpIndex) {
    if (!this.state) return;
    const sq = this.state.squads.find((s) => s.id === squadId);
    const wp = sq?.path[wpIndex];
    if (!wp) return;
    wp._editing = false;
    if (wp._inPlace && !hasWaypointOrders(wp)) {
      sq.path.splice(wpIndex, 1);
    }
    this.callbacks.onHudUpdate?.(this.state, this.interaction);
  }

  ensureInPlaceWaypoint(squad) {
    if (squad.path.length > 0 && Math.hypot(squad.path[0].x - squad.x, squad.path[0].y - squad.y) < 14) {
      squad.path[0]._editing = true;
      return 0;
    }
    const wp = createWaypoint(squad.x, squad.y, { _inPlace: true, _editing: true });
    squad.path.unshift(wp);
    return 0;
  }

  handleResize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) {
      requestAnimationFrame(() => this.handleResize());
      return;
    }
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    if (this.state) {
      this.resetCamera();
    }
  }

  resetCamera() {
    if (!this.state) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const map = this.state.map;
    const padX = 28;
    const padY = 28;
    const zoomX = (rect.width - padX) / map.width;
    const zoomY = (rect.height - padY) / map.height;
    const fitZoom = Math.min(zoomX, zoomY);
    this.camera.minZoom = Math.max(0.36, Math.min(0.55, fitZoom * 0.88));
    this.camera.zoom = Math.max(this.camera.minZoom, Math.min(1.15, fitZoom));
    this.camera.x = map.width * 0.5;
    this.camera.y = map.height * 0.5;
    this.camera.vx = 0;
    this.camera.vy = 0;
    this.camera.focusTarget = null;
  }

  focusSquad(squadId) {
    if (!this.state) return;
    const sq = this.state.squads.find((s) => s.id === squadId);
    if (!sq) return;
    this.camera.focusTarget = { x: sq.x, y: sq.y };
  }

  zoomBy(factor, clientX = null, clientY = null) {
    const prevZoom = this.camera.zoom;
    const nextZoom = Math.max(this.camera.minZoom, Math.min(this.camera.maxZoom, prevZoom * factor));
    if (Math.abs(nextZoom - prevZoom) < 0.0001) return;

    if (clientX !== null && clientY !== null) {
      const before = this.screenToWorld(clientX, clientY);
      this.camera.zoom = nextZoom;
      const after = this.screenToWorld(clientX, clientY);
      this.camera.x += before.x - after.x;
      this.camera.y += before.y - after.y;
      this.camera.focusTarget = null;
    } else {
      this.camera.zoom = nextZoom;
    }
    this.clampCamera();
  }

  screenToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const wx = (sx - rect.width * 0.5) / this.camera.zoom + this.camera.x;
    const wy = (sy - rect.height * 0.5) / this.camera.zoom + this.camera.y;
    return { x: wx, y: wy };
  }

  selectSquad(squadId) {
    if (!this.state) return;
    const sq = this.state.squads.find((s) => s.id === squadId);
    if (!sq) return;
    this.state.selectedSquadId = sq.id;
    this.interaction.activeAbility = null;
    this.interaction.waypointEdit = null;
    this.interaction.mode = 'idle';
    this.callbacks.onCloseWaypointMenu?.(false);
    this.audio.playSelect();
    this.callbacks.onHudUpdate?.(this.state, this.interaction);
  }

  setFormation(formationId) {
    if (!this.state || this.state.ended) return;
    const sq = this.getSelectedSquad();
    if (!sq) return;
    if (setSquadFormation(sq, formationId)) {
      if (this.state.training?.usedFormations) {
        this.state.training.usedFormations.add(formationId);
      }
      this.audio.playFormationSwitch();
      this.state.addFloatingText(sq.x, sq.y - 18, `FORMATION: ${formationId.replace('_', ' ').toUpperCase()}`, sq.color);
      this.callbacks.onHudUpdate?.(this.state, this.interaction);
    }
  }

  fireGoCode(codeId) {
    if (!this.state || this.state.ended) return;
    this.audio.unlock();
    triggerGoCode(this.state, codeId);
    this.callbacks.onHudUpdate?.(this.state, this.interaction);
  }

  // ==================== WAYPOINT PLANNING API ====================
  startWaypointFacing(squadId, wpIndex) {
    if (!this.state) return;
    const sq = this.state.squads.find((s) => s.id === squadId);
    if (!sq || !sq.path[wpIndex]) return;
    const wp = sq.path[wpIndex];
    wp._editing = true;
    this.state.selectedSquadId = sq.id;
    this.interaction.activeAbility = null;
    this.interaction.mode = 'waypoint_facing';
    this.interaction.waypointEdit = { squadId, wpIndex };
    this.interaction.anchor = { x: wp.x, y: wp.y };
    this.interaction.facingAngle = wp.facing !== null ? wp.facing : sq.angle;
    this.callbacks.onCloseWaypointMenu?.(true);
    this.audio.playSelect();
    this.callbacks.onHudUpdate?.(this.state, this.interaction);
  }

  startWaypointAbilityTarget(squadId, wpIndex, abilityId) {
    if (!this.state) return;
    const sq = this.state.squads.find((s) => s.id === squadId);
    if (!sq || !sq.path[wpIndex]) return;
    sq.path[wpIndex]._editing = true;
    this.state.selectedSquadId = sq.id;
    this.interaction.activeAbility = null;
    this.interaction.mode = 'waypoint_target';
    this.interaction.waypointEdit = { squadId, wpIndex, abilityId };
    this.callbacks.onCloseWaypointMenu?.(true);
    this.audio.playSelect();
    this.callbacks.onHudUpdate?.(this.state, this.interaction);
  }

  updateWaypointOrder(squadId, wpIndex, patch) {
    if (!this.state) return;
    const sq = this.state.squads.find((s) => s.id === squadId);
    if (!sq || !sq.path[wpIndex]) return;
    const wp = sq.path[wpIndex];

    if (patch.clearAll) {
      wp.formation = null;
      wp.facing = null;
      wp.clearFacing = false;
      wp.ability = null;
      wp.goCode = null;
      wp.pauseDuration = 0;
      wp._pauseLeft = 0;
      if (wpIndex === 0 && sq.waitingGoCode) sq.waitingGoCode = null;
    } else {
      if ('formation' in patch) wp.formation = patch.formation;
      if ('facing' in patch) {
        wp.facing = patch.facing;
        wp.clearFacing = false;
      }
      if ('clearFacing' in patch) {
        wp.clearFacing = !!patch.clearFacing;
        if (wp.clearFacing) wp.facing = null;
      }
      if ('ability' in patch) wp.ability = patch.ability;
      if ('goCode' in patch) {
        wp.goCode = patch.goCode;
        if (wpIndex === 0 && !patch.goCode) sq.waitingGoCode = null;
      }
      if ('pauseDuration' in patch) {
        wp.pauseDuration = patch.pauseDuration;
        if (wp._arrived) wp._pauseLeft = patch.pauseDuration;
      }
    }

    this.audio.playRadioConfirm();
    this.callbacks.onHudUpdate?.(this.state, this.interaction);
  }

  clearSquadPath(squadId) {
    if (!this.state) return;
    const sq = this.state.squads.find((s) => s.id === squadId);
    if (!sq) return;
    sq.path = [];
    sq.arrestTargetId = null;
    sq.arrestTargetIsJournalist = false;
    sq.arrestReturnPath = null;
    sq.arrestReturnFacing = null;
    sq.arrestReturnIsOrigin = false;
    sq.waitingGoCode = null;
    sq.pauseHoldLeft = 0;
    sq.facingOverride = null;
    this.callbacks.onCloseWaypointMenu?.(false);
    this.audio.playSelect();
    this.callbacks.onHudUpdate?.(this.state, this.interaction);
  }

  /**
   * Truncates a squad's path so it ends cleanly at wpIndex, preserving all earlier
   * waypoints and orders so the player can re-plan the ending from that point.
   */
  truncateSquadPath(squadId, wpIndex) {
    if (!this.state) return;
    const sq = this.state.squads.find((s) => s.id === squadId);
    if (!sq || wpIndex < 0 || wpIndex >= sq.path.length) return;
    sq.path = sq.path.slice(0, wpIndex + 1);
    const endWp = sq.path[wpIndex];
    if (endWp) {
      endWp._editing = false;
      if (endWp.facing !== null && endWp.facing !== undefined) {
        sq.targetAngle = endWp.facing;
        sq.customFacingLocked = true;
      } else {
        const prev = wpIndex > 0 ? sq.path[wpIndex - 1] : sq;
        if (Math.hypot(endWp.x - prev.x, endWp.y - prev.y) > 4) {
          sq.targetAngle = Math.atan2(endWp.y - prev.y, endWp.x - prev.x);
          sq.customFacingLocked = false;
        }
      }
    }
    this.callbacks.onCloseWaypointMenu?.(false);
    this.audio.playRadioConfirm();
    this.state.addFloatingText(endWp.x, endWp.y - 16, 'PATH RESET HERE', sq.color);
    this.callbacks.onHudUpdate?.(this.state, this.interaction);
  }

  activateAbilitySlot(abilityId) {
    if (!this.state || this.state.ended) return;
    const sq = this.getSelectedSquad();
    if (!sq) return;
    const ab = getAbility(sq, abilityId);
    if (!ab) return;

    this.callbacks.onCloseWaypointMenu?.();
    this.interaction.waypointEdit = null;
    this.interaction.mode = 'idle';

    // Dedicated Water Cannon shut-off button (only valid while spraying)
    if (abilityId === 'water_stop') {
      if (!sq.waterActive) return;
      triggerSquadAbility(this.state, sq, 'water_stop', null);
      this.interaction.activeAbility = null;
      this.callbacks.onHudUpdate?.(this.state, this.interaction);
      return;
    }

    // Toggle off active Gunner Baton Rounds arc if clicked again
    if (
      abilityId === 'baton_rounds' &&
      sq.batonArcActive &&
      this.interaction.activeAbility !== 'baton_rounds'
    ) {
      triggerSquadAbility(this.state, sq, abilityId, null);
      this.interaction.activeAbility = null;
      this.callbacks.onHudUpdate?.(this.state, this.interaction);
      return;
    }

    if (!canUseAbility(sq, ab)) return;

    if (!ab.targeted) {
      triggerSquadAbility(this.state, sq, abilityId, null);
      this.interaction.activeAbility = null;
    } else {
      this.interaction.activeAbility =
        this.interaction.activeAbility === abilityId ? null : abilityId;
      this.audio.playSelect();
    }
    this.callbacks.onHudUpdate?.(this.state, this.interaction);
  }

  togglePause() {
    if (!this.state || this.state.ended) return;
    this.state.paused = !this.state.paused;
    this.audio.playPauseToggle(this.state.paused);
    this.callbacks.onHudUpdate?.(this.state, this.interaction);
  }

  setSpeed(value) {
    if (!this.state || this.state.ended) return;
    const clamped = Math.max(0.5, Math.min(2.0, Math.round(Number(value) * 10) / 10));
    if (Number.isNaN(clamped)) return;
    this.state.speed = clamped;
    this.callbacks.onHudUpdate?.(this.state, this.interaction);
  }

  toggleSpeed() {
    if (!this.state || this.state.ended) return;
    const presets = [0.5, 1.0, 1.5, 2.0];
    const next = presets.find((p) => p > this.state.speed + 0.01) ?? presets[0];
    this.state.speed = next;
    this.audio.playSelect();
    this.callbacks.onHudUpdate?.(this.state, this.interaction);
  }

  getSelectedSquad() {
    if (!this.state) return null;
    return this.state.squads.find((s) => s.id === this.state.selectedSquadId) || null;
  }

  findSquadAt(wx, wy) {
    if (!this.state) return null;
    let best = null;
    let bestD = 36;
    for (const sq of this.state.squads) {
      if (sq.downed) continue;
      const dc = Math.hypot(sq.x - wx, sq.y - wy);
      if (dc < bestD) {
        bestD = dc;
        best = sq;
      }
      for (const m of sq.members) {
        if (m.downed) continue;
        const dm = Math.hypot(m.x - wx, m.y - wy);
        if (dm < 24 && dm < bestD) {
          bestD = dm;
          best = sq;
        }
      }
    }
    return best;
  }

  /**
   * Finds the closest point on ANY active squad's drawn path within hit threshold.
   * Returns { squad, isVertex, wpIndex, insertIndex, x, y, dist } or null.
   */
  findPathHit(wx, wy, maxScreenPx = 18) {
    if (!this.state) return null;
    const maxDist = maxScreenPx / Math.max(0.5, this.camera.zoom);
    let best = null;

    // Prioritize currently selected squad slightly on tie
    const ordered = [...this.state.squads].sort((a, b) =>
      a.id === this.state.selectedSquadId ? -1 : b.id === this.state.selectedSquadId ? 1 : 0
    );

    for (const sq of ordered) {
      if (sq.downed || sq.path.length === 0) continue;

      // 1. Check existing waypoint vertices first (easier to re-edit an existing node)
      for (let i = 0; i < sq.path.length; i++) {
        const wp = sq.path[i];
        const d = Math.hypot(wx - wp.x, wy - wp.y);
        const vertexBias = d * 0.78;
        if (d <= maxDist && (!best || vertexBias < best.score)) {
          best = {
            squad: sq,
            isVertex: true,
            wpIndex: i,
            insertIndex: i,
            x: wp.x,
            y: wp.y,
            dist: d,
            score: vertexBias,
          };
        }
      }

      // 2. Check all path segments (starting from squad anchor -> path[0], then path[i] -> path[i+1])
      let prevX = sq.x;
      let prevY = sq.y;
      for (let i = 0; i < sq.path.length; i++) {
        const cur = sq.path[i];
        const proj = pointToSegmentProjection(wx, wy, prevX, prevY, cur.x, cur.y);
        if (proj.dist <= maxDist && (!best || proj.dist < best.score)) {
          best = {
            squad: sq,
            isVertex: false,
            wpIndex: i,
            insertIndex: i,
            x: proj.cx,
            y: proj.cy,
            dist: proj.dist,
            score: proj.dist,
          };
        }
        prevX = cur.x;
        prevY = cur.y;
      }
    }

    return best;
  }

  ensureWaypointAtHit(hit) {
    if (hit.isVertex) return hit.wpIndex;
    const wp = createWaypoint(hit.x, hit.y);
    hit.squad.path.splice(hit.insertIndex, 0, wp);
    return hit.insertIndex;
  }

  bindInput() {
    const c = this.canvas;

    c.addEventListener('contextmenu', (e) => e.preventDefault());

    c.addEventListener('mousedown', (e) => {
      if (!this.state || this.state.ended) return;
      this.audio.unlock();
      const world = this.screenToWorld(e.clientX, e.clientY);
      this.interaction.mouseWorld = world;

      // Middle mouse -> Pan camera
      if (e.button === 1) {
        this.callbacks.onCloseWaypointMenu?.(false);
        this.interaction.mode = 'pan';
        this.interaction.dragStartScreen = { x: e.clientX, y: e.clientY };
        this.interaction.panStartCam = { x: this.camera.x, y: this.camera.y };
        return;
      }

      // Right-click handling
      if (e.button === 2) {
        // Cancel any active ability/waypoint aim mode first
        if (
          this.interaction.activeAbility ||
          this.interaction.mode === 'waypoint_facing' ||
          this.interaction.mode === 'waypoint_target'
        ) {
          this.cancelInteractions();
          this.callbacks.onHudUpdate?.(this.state, this.interaction);
          return;
        }

        this.callbacks.onCloseWaypointMenu?.(false);

        const pathHit = this.findPathHit(world.x, world.y, 18);
        const squadHit = this.findSquadAt(world.x, world.y);
        this.interaction.pendingRightClick = {
          hit: pathHit,
          squadHit,
          screenX: e.clientX,
          screenY: e.clientY,
          world,
          dragged: false,
        };
        this.interaction.dragStartScreen = { x: e.clientX, y: e.clientY };
        return;
      }

      if (e.button !== 0) return;

      // Left-click closes open waypoint menu (unless we're confirming waypoint_facing / waypoint_target)
      if (this.interaction.mode !== 'waypoint_facing' && this.interaction.mode !== 'waypoint_target') {
        this.callbacks.onCloseWaypointMenu?.(false);
      }

      // Confirm waypoint facing angle
      if (this.interaction.mode === 'waypoint_facing' && this.interaction.waypointEdit) {
        const { squadId, wpIndex } = this.interaction.waypointEdit;
        this.updateWaypointOrder(squadId, wpIndex, { facing: this.interaction.facingAngle });
        this.finishWaypointEditing(squadId, wpIndex);
        this.interaction.mode = 'idle';
        this.interaction.waypointEdit = null;
        this.interaction.anchor = null;
        this.callbacks.onHudUpdate?.(this.state, this.interaction);
        return;
      }

      // Confirm waypoint ranged ability target
      if (this.interaction.mode === 'waypoint_target' && this.interaction.waypointEdit) {
        const { squadId, wpIndex, abilityId } = this.interaction.waypointEdit;
        const sq = this.state.squads.find((s) => s.id === squadId);
        const wp = sq?.path[wpIndex];
        const ab = sq ? getAbility(sq, abilityId) : null;
        if (sq && wp && ab) {
          const maxR = ab.range || 320;
          const dist = Math.hypot(world.x - wp.x, world.y - wp.y);
          let tx = world.x;
          let ty = world.y;
          if (dist > maxR) {
            const ang = Math.atan2(world.y - wp.y, world.x - wp.x);
            tx = wp.x + Math.cos(ang) * maxR;
            ty = wp.y + Math.sin(ang) * maxR;
          }
          this.updateWaypointOrder(squadId, wpIndex, {
            ability: { id: abilityId, target: { x: tx, y: ty } },
          });
        }
        this.finishWaypointEditing(squadId, wpIndex);
        this.interaction.mode = 'idle';
        this.interaction.waypointEdit = null;
        this.callbacks.onHudUpdate?.(this.state, this.interaction);
        return;
      }

      // Shift+Left-drag -> quick Position & Rotate formation facing
      if (e.shiftKey) {
        const sel = this.getSelectedSquad();
        if (sel && !sel.downed && !sel.demonstrating) {
          this.interaction.mode = 'rotate_facing';
          this.interaction.anchor = slideToValidPoint(this.state.map, world.x, world.y, sel.isVehicle ? 20 : 12);
          this.interaction.facingAngle = sel.angle;
        }
        return;
      }

      // Active targeted ability deployment (immediate use)
      if (this.interaction.activeAbility) {
        const sel = this.getSelectedSquad();
        if (sel) {
          triggerSquadAbility(this.state, sel, this.interaction.activeAbility, world);
        }
        this.interaction.activeAbility = null;
        this.callbacks.onHudUpdate?.(this.state, this.interaction);
        return;
      }

      // 1. Check if clicking directly on a squad -> select & start path (preserving any in-place unit orders!)
      const hitSquad = this.findSquadAt(world.x, world.y);
      if (hitSquad) {
        this.state.selectedSquadId = hitSquad.id;
        this.audio.playSelect();
        if (!hitSquad.demonstrating) {
          const firstWp = hitSquad.path[0];
          const keepInPlaceOrder =
            firstWp &&
            hasWaypointOrders(firstWp) &&
            Math.hypot(firstWp.x - hitSquad.x, firstWp.y - hitSquad.y) < 16;
          this.interaction.mode = 'draw_path';
          this.interaction.draftPrefix = keepInPlaceOrder ? [firstWp] : [];
          this.interaction.draftPath = [];
          this.interaction.liveDetour = null;
          this.interaction.dragStartScreen = { x: e.clientX, y: e.clientY };
        }
        this.callbacks.onHudUpdate?.(this.state, this.interaction);
        return;
      }

      // 2. Check if clicking on the end/middle of an existing path -> continue/branch seamlessly!
      const pathHit = this.findPathHit(world.x, world.y, 18);
      if (pathHit && !pathHit.squad.demonstrating) {
        const sq = pathHit.squad;
        this.state.selectedSquadId = sq.id;
        const rad = sq.isVehicle ? 20 : 12;
        const startPt = slideToValidPoint(this.state.map, pathHit.x, pathHit.y, rad);
        if (startPt) {
          this.interaction.mode = 'draw_path';
          const keepCount = pathHit.isVertex ? pathHit.wpIndex + 1 : pathHit.insertIndex;
          this.interaction.draftPrefix = sq.path.slice(0, keepCount);
          this.interaction.draftPath = [startPt];
          this.interaction.liveDetour = null;
          this.interaction.dragStartScreen = { x: e.clientX, y: e.clientY };
        }
        this.callbacks.onHudUpdate?.(this.state, this.interaction);
        return;
      }

      // 3. Clicking/dragging elsewhere on the map continues the selected squad's existing plan
      //    (or starts a new one if none exists), routing cleanly around obstacles and rejecting impossible paths.
      const sel = this.getSelectedSquad();
      if (sel && !sel.downed && !sel.demonstrating) {
        const map = this.state.map;
        const rad = sel.isVehicle ? 20 : 12;
        const pt = slideToValidPoint(map, world.x, world.y, rad);
        if (!pt) return;

        const hasExisting = sel.path.length > 0;
        const origin = hasExisting ? sel.path[sel.path.length - 1] : sel;
        const initial = isSegmentClear(map, origin.x, origin.y, pt.x, pt.y, rad)
          ? [pt]
          : findNavPath(map, origin.x, origin.y, pt.x, pt.y, rad);

        if (!initial || initial.length === 0) {
          return; // Never start an impossible path through obstacles
        }

        this.interaction.mode = 'draw_path';
        this.interaction.draftPrefix = hasExisting ? sel.path.slice() : [];
        this.interaction.draftPath = initial;
        this.interaction.liveDetour = null;
        this.interaction.dragStartScreen = { x: e.clientX, y: e.clientY };
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.state) return;
      const world = this.screenToWorld(e.clientX, e.clientY);
      this.interaction.mouseWorld = world;

      // Handle right-click drag transition (> 8px drag transitions to quick facing rotation!)
      if (this.interaction.pendingRightClick) {
        const prc = this.interaction.pendingRightClick;
        const dragDist = Math.hypot(e.clientX - prc.screenX, e.clientY - prc.screenY);
        if (dragDist >= 8) {
          prc.dragged = true;
          if (prc.hit) {
            // Right-drag directly on a path sets mid-path facing right at that point!
            const sq = prc.hit.squad;
            this.state.selectedSquadId = sq.id;
            const wpIdx = this.ensureWaypointAtHit(prc.hit);
            const wp = sq.path[wpIdx];
            wp._editing = true;
            this.interaction.mode = 'waypoint_facing';
            this.interaction.waypointEdit = { squadId: sq.id, wpIndex: wpIdx, fromDrag: true };
            this.interaction.anchor = { x: wp.x, y: wp.y };
            this.interaction.facingAngle = Math.atan2(world.y - wp.y, world.x - wp.x);
          } else if (prc.squadHit && !prc.squadHit.downed && !prc.squadHit.demonstrating) {
            // Right-drag directly on a unit rotates that unit's facing in place!
            const sq = prc.squadHit;
            this.state.selectedSquadId = sq.id;
            this.interaction.mode = 'rotate_facing';
            this.interaction.anchor = { x: sq.x, y: sq.y };
            this.interaction.facingAngle = Math.atan2(world.y - sq.y, world.x - sq.x);
          } else {
            // Right-drag on open ground -> position & rotate squad facing
            const sel = this.getSelectedSquad();
            if (sel && !sel.downed && !sel.demonstrating) {
              const validAnchor = slideToValidPoint(
                this.state.map,
                prc.world.x,
                prc.world.y,
                sel.isVehicle ? 20 : 12
              );
              if (validAnchor) {
                this.interaction.mode = 'rotate_facing';
                this.interaction.anchor = validAnchor;
                this.interaction.facingAngle = Math.atan2(
                  world.y - validAnchor.y,
                  world.x - validAnchor.x
                );
              }
            }
          }
          this.interaction.pendingRightClick = null;
        }
        return;
      }

      if (this.interaction.mode === 'pan') {
        const dx = (e.clientX - this.interaction.dragStartScreen.x) / this.camera.zoom;
        const dy = (e.clientY - this.interaction.dragStartScreen.y) / this.camera.zoom;
        this.camera.x = this.interaction.panStartCam.x - dx;
        this.camera.y = this.interaction.panStartCam.y - dy;
        this.clampCamera();
        return;
      }

      if (this.interaction.mode === 'draw_path') {
        const sel = this.getSelectedSquad();
        if (!sel) return;
        const map = this.state.map;
        const rad = sel.isVehicle ? 20 : 12;
        const target = slideToValidPoint(map, world.x, world.y, rad);
        if (!target) {
          this.interaction.liveDetour = null;
          return;
        }
        const last =
          this.interaction.draftPath[this.interaction.draftPath.length - 1] ||
          this.interaction.draftPrefix[this.interaction.draftPrefix.length - 1] ||
          sel;
        if (Math.hypot(target.x - last.x, target.y - last.y) < 6) {
          this.interaction.liveDetour = null;
          return;
        }

        if (isSegmentClear(map, last.x, last.y, target.x, target.y, rad)) {
          this.interaction.liveDetour = null;
          this.interaction.draftPath.push(target);
        } else if (isBlocked(map, world.x, world.y, rad)) {
          // Cursor is inside a building/obstacle (including edge buildings):
          // only preview a strictly valid obstacle-avoiding route along walkable streets
          const detour = findNavPath(map, last.x, last.y, target.x, target.y, rad);
          this.interaction.liveDetour = detour && detour.length > 0 ? detour : null;
        } else {
          // Cursor is on open ground on the other side of an obstacle: commit verified detour around it!
          const detour = findNavPath(map, last.x, last.y, target.x, target.y, rad);
          if (detour && detour.length > 0) {
            for (const dpt of detour) {
              const curLast =
                this.interaction.draftPath[this.interaction.draftPath.length - 1] ||
                this.interaction.draftPrefix[this.interaction.draftPrefix.length - 1] ||
                sel;
              if (Math.hypot(dpt.x - curLast.x, dpt.y - curLast.y) >= 3) {
                this.interaction.draftPath.push(dpt);
              }
            }
          }
          this.interaction.liveDetour = null;
        }
        return;
      }

      if (
        (this.interaction.mode === 'rotate_facing' || this.interaction.mode === 'waypoint_facing') &&
        this.interaction.anchor
      ) {
        const dx = world.x - this.interaction.anchor.x;
        const dy = world.y - this.interaction.anchor.y;
        if (Math.hypot(dx, dy) > 6) {
          this.interaction.facingAngle = Math.atan2(dy, dx);
        }
        return;
      }

      // Passive hover feedback over drawn paths
      if (this.interaction.mode === 'idle' && !this.interaction.activeAbility) {
        const hit = this.findPathHit(world.x, world.y, 14);
        this.interaction.hoveredPath = hit ? { squadId: hit.squad.id, x: hit.x, y: hit.y } : null;
      } else {
        this.interaction.hoveredPath = null;
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (!this.state) return;

      // Right-click tap (no drag) -> open Door Kickers Waypoint Context Menu (on path OR directly on unit!)
      if (e.button === 2 && this.interaction.pendingRightClick) {
        const prc = this.interaction.pendingRightClick;
        this.interaction.pendingRightClick = null;

        const preferUnit =
          prc.squadHit &&
          (!prc.hit ||
            (prc.hit.squad.id !== prc.squadHit.id && prc.hit.dist > 10) ||
            prc.hit.dist > 14);

        if (preferUnit) {
          const sq = prc.squadHit;
          this.state.selectedSquadId = sq.id;
          const wpIndex = this.ensureInPlaceWaypoint(sq);
          this.audio.playSelect();
          this.callbacks.onOpenWaypointMenu?.(sq, wpIndex, prc.screenX, prc.screenY);
          this.callbacks.onHudUpdate?.(this.state, this.interaction);
        } else if (prc.hit) {
          const sq = prc.hit.squad;
          this.state.selectedSquadId = sq.id;
          const wpIndex = this.ensureWaypointAtHit(prc.hit);
          if (sq.path[wpIndex]) sq.path[wpIndex]._editing = true;
          this.audio.playSelect();
          this.callbacks.onOpenWaypointMenu?.(sq, wpIndex, prc.screenX, prc.screenY);
          this.callbacks.onHudUpdate?.(this.state, this.interaction);
        }
        return;
      }

      if (this.interaction.mode === 'draw_path') {
        const sel = this.getSelectedSquad();
        if (sel && !sel.demonstrating) {
          const map = this.state.map;
          const rad = sel.isVehicle ? 20 : 12;

          // Commit any live obstacle detour preview if user released while cursor was over an obstacle
          if (this.interaction.liveDetour && this.interaction.liveDetour.length > 0) {
            for (const dpt of this.interaction.liveDetour) {
              const prev =
                this.interaction.draftPath[this.interaction.draftPath.length - 1] ||
                this.interaction.draftPrefix[this.interaction.draftPrefix.length - 1] ||
                sel;
              if (Math.hypot(dpt.x - prev.x, dpt.y - prev.y) > 3) {
                this.interaction.draftPath.push(dpt);
              }
            }
            this.interaction.liveDetour = null;
          } else if (this.interaction.mouseWorld && this.interaction.draftPath.length > 0) {
            // Append final exact valid cursor point (only if an obstacle-free route exists!)
            const endPt = slideToValidPoint(
              map,
              this.interaction.mouseWorld.x,
              this.interaction.mouseWorld.y,
              rad
            );
            const prev = this.interaction.draftPath[this.interaction.draftPath.length - 1];
            if (endPt && Math.hypot(endPt.x - prev.x, endPt.y - prev.y) > 3) {
              if (isSegmentClear(map, prev.x, prev.y, endPt.x, endPt.y, rad)) {
                this.interaction.draftPath.push(endPt);
              } else {
                const tailDetour = findNavPath(map, prev.x, prev.y, endPt.x, endPt.y, rad);
                if (tailDetour && tailDetour.length > 0) {
                  for (const dpt of tailDetour) this.interaction.draftPath.push(dpt);
                }
              }
            }
          }

          if (this.interaction.draftPath.length > 0) {
            // Ensure first segment from origin -> draftPath[0] never cuts through an obstacle
            const origin =
              this.interaction.draftPrefix[this.interaction.draftPrefix.length - 1] || sel;
            let rawDraft = this.interaction.draftPath;
            if (!isSegmentClear(map, origin.x, origin.y, rawDraft[0].x, rawDraft[0].y, rad)) {
              const lead = findNavPath(map, origin.x, origin.y, rawDraft[0].x, rawDraft[0].y, rad);
              rawDraft = lead && lead.length > 0 ? lead.slice(0, -1).concat(rawDraft) : [];
            }

            if (rawDraft.length > 0) {
              const simplified = rdpSimplify(rawDraft, 3.5, map, rad);
              // Final strict guard: drop any segment that cannot be walked cleanly around obstacles
              const safePts = [];
              let prevPt = origin;
              const checkRad = Math.max(5, rad - 1.5);
              for (const pt of simplified) {
                if (isBlocked(map, pt.x, pt.y, checkRad)) break;
                if (!isSegmentClear(map, prevPt.x, prevPt.y, pt.x, pt.y, checkRad)) {
                  const fix = findNavPath(map, prevPt.x, prevPt.y, pt.x, pt.y, rad);
                  if (!fix || fix.length === 0) break;
                  for (const fpt of fix) {
                    safePts.push(fpt);
                    prevPt = fpt;
                  }
                } else {
                  safePts.push(pt);
                  prevPt = pt;
                }
              }

              if (safePts.length > 0) {
                const newWps = safePts.map((pt) => createWaypoint(pt.x, pt.y));
                const combined = this.interaction.draftPrefix.concat(newWps);
                const preserve = this.interaction.draftPrefix.length > 0;
                setSquadPath(sel, combined, null, preserve);
                this.audio.playRadioConfirm();
              }
            }
          }
        }
      } else if (this.interaction.mode === 'rotate_facing') {
        const sel = this.getSelectedSquad();
        if (sel && this.interaction.anchor && !sel.demonstrating) {
          const { anchor, facingAngle } = this.interaction;
          const dist = Math.hypot(anchor.x - sel.x, anchor.y - sel.y);
          const firstWp = sel.path[0];
          const hasInPlaceOrder =
            firstWp &&
            hasWaypointOrders(firstWp) &&
            Math.hypot(firstWp.x - sel.x, firstWp.y - sel.y) < 16;

          if (dist < 22) {
            if (hasInPlaceOrder) {
              firstWp.facing = facingAngle;
              firstWp.clearFacing = false;
              sel.path = [firstWp];
            } else {
              sel.path = [];
            }
            sel.targetAngle = facingAngle;
            sel.facingOverride = facingAngle;
            sel.customFacingLocked = true;
            this.audio.playRadioConfirm();
          } else {
            const rad = sel.isVehicle ? 20 : 12;
            const routed = findNavPath(this.state.map, sel.x, sel.y, anchor.x, anchor.y, rad);
            if (routed && routed.length > 0) {
              const wps = routed.map((pt, idx) =>
                createWaypoint(pt.x, pt.y, idx === routed.length - 1 ? { facing: facingAngle } : {})
              );
              const combined = hasInPlaceOrder ? [firstWp, ...wps] : wps;
              setSquadPath(sel, combined, facingAngle, hasInPlaceOrder);
              this.audio.playRadioConfirm();
            }
          }
        }
      } else if (
        this.interaction.mode === 'waypoint_facing' &&
        this.interaction.waypointEdit?.fromDrag
      ) {
        const { squadId, wpIndex } = this.interaction.waypointEdit;
        this.updateWaypointOrder(squadId, wpIndex, { facing: this.interaction.facingAngle });
        this.finishWaypointEditing(squadId, wpIndex);
        this.interaction.waypointEdit = null;
        this.interaction.anchor = null;
        this.interaction.mode = 'idle';
        this.callbacks.onHudUpdate?.(this.state, this.interaction);
        return;
      } else if (this.interaction.mode === 'waypoint_facing' || this.interaction.mode === 'waypoint_target') {
        // Stay in click-to-confirm waypoint mode until left-clicked!
        return;
      }

      this.interaction.mode = 'idle';
      this.interaction.draftPath = [];
      this.interaction.draftPrefix = [];
      this.interaction.liveDetour = null;
      this.interaction.anchor = null;
      this.callbacks.onHudUpdate?.(this.state, this.interaction);
    });

    c.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.12 : 0.89;
        this.zoomBy(factor, e.clientX, e.clientY);
      },
      { passive: false }
    );

    window.addEventListener('keydown', (e) => {
      if (
        e.target &&
        ((e.target.tagName === 'INPUT' && e.target.type !== 'range') ||
          e.target.tagName === 'SELECT' ||
          e.target.tagName === 'TEXTAREA')
      ) {
        return;
      }
      if (this.callbacks.onOverlayKey?.(e.code)) {
        e.preventDefault();
        return;
      }

      this.keys.add(e.code);

      if (!this.state) return;

      // When the right-click Waypoint Editor is open, route real-time hotkeys directly to it!
      if (this.callbacks.onWaypointMenuKey?.(e.code)) {
        e.preventDefault();
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        this.togglePause();
      } else if (e.code === 'Tab') {
        e.preventDefault();
        this.toggleSpeed();
      } else if (e.code === 'Escape') {
        this.cancelInteractions();
        this.callbacks.onHudUpdate?.(this.state, this.interaction);
      } else if (e.code === 'KeyC') {
        this.resetCamera();
      } else if (e.code === 'KeyZ') {
        this.fireGoCode('alpha');
      } else if (e.code === 'KeyX') {
        this.fireGoCode('bravo');
      } else if (e.code === 'KeyV') {
        this.fireGoCode('charlie');
      } else if (e.code.startsWith('Digit')) {
        const idx = parseInt(e.code.replace('Digit', ''), 10) - 1;
        if (idx >= 0 && idx < this.state.squads.length) {
          const sqId = this.state.squads[idx].id;
          const now = performance.now();
          if (this.lastSquadKeyTap.id === sqId && now - this.lastSquadKeyTap.time < 340) {
            this.focusSquad(sqId);
          }
          this.lastSquadKeyTap = { id: sqId, time: now };
          this.selectSquad(sqId);
        }
      } else if (e.code === 'KeyQ') {
        this.setFormation('line');
      } else if (e.code === 'KeyW') {
        this.setFormation('wedge');
      } else if (e.code === 'KeyE') {
        this.setFormation('echelon_left');
      } else if (e.code === 'KeyR') {
        this.setFormation('echelon_right');
      } else if (e.code === 'KeyT') {
        this.setFormation('box');
      } else if (e.code === 'KeyF') {
        const sel = this.getSelectedSquad();
        if (sel && sel.abilities[0]) {
          this.activateAbilitySlot(sel.abilities[0].id);
        }
      } else if (e.code === 'KeyG') {
        const sel = this.getSelectedSquad();
        if (sel && sel.abilities[1]) {
          this.activateAbilitySlot(sel.abilities[1].id);
        }
      } else if (e.code === 'KeyH') {
        const sel = this.getSelectedSquad();
        if (sel && sel.abilities[2]) {
          this.activateAbilitySlot(sel.abilities[2].id);
        }
      } else if (e.code === 'Backspace') {
        e.preventDefault();
        this.callbacks.onRestartRequested?.();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });
  }

  clampCamera() {
    if (!this.state) return;
    const m = this.state.map;
    this.camera.x = Math.max(0, Math.min(m.width, this.camera.x));
    this.camera.y = Math.max(0, Math.min(m.height, this.camera.y));
  }

  updateCameraPan(dt) {
    const panAccel = 2100 / this.camera.zoom;
    let ix = 0;
    let iy = 0;
    if (this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('ArrowRight')) ix += 1;
    if (this.keys.has('ArrowUp')) iy -= 1;
    if (this.keys.has('ArrowDown')) iy += 1;

    if (ix !== 0 || iy !== 0) {
      this.camera.focusTarget = null;
      this.camera.vx += ix * panAccel * dt;
      this.camera.vy += iy * panAccel * dt;
    }

    const damp = Math.pow(0.002, dt);
    this.camera.vx *= damp;
    this.camera.vy *= damp;
    if (Math.abs(this.camera.vx) > 0.5 || Math.abs(this.camera.vy) > 0.5) {
      this.camera.x += this.camera.vx * dt;
      this.camera.y += this.camera.vy * dt;
      this.clampCamera();
    }

    if (this.camera.focusTarget) {
      const dx = this.camera.focusTarget.x - this.camera.x;
      const dy = this.camera.focusTarget.y - this.camera.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) {
        this.camera.x = this.camera.focusTarget.x;
        this.camera.y = this.camera.focusTarget.y;
        this.camera.focusTarget = null;
      } else {
        const t = Math.min(1, dt * 8.5);
        this.camera.x += dx * t;
        this.camera.y += dy * t;
      }
      this.clampCamera();
    }

    if (this.camera.shake > 0.1) {
      this.camera.shakeX = (Math.random() - 0.5) * 2 * this.camera.shake;
      this.camera.shakeY = (Math.random() - 0.5) * 2 * this.camera.shake;
      this.camera.shake *= Math.pow(0.004, dt);
    } else {
      this.camera.shake = 0;
      this.camera.shakeX = 0;
      this.camera.shakeY = 0;
    }
  }

  checkWinLoss() {
    const s = this.state;
    if (s.ended) return;

    const totalInitial = Math.max(1, s.stats.initialCrowd);
    const cleared = s.stats.dispersed + s.stats.instigatorsArrested + s.stats.riotersArrested;
    const dispersedPct = (cleared / totalInitial) * 100;
    const remainingInstigators = s.crowd.filter(
      (p) => p.active && p.isInstigator && p.state !== CROWD_STATE.ARRESTED
    ).length;

    if (s.publicOpinion <= 5) {
      this.finishMission(false, 'Public opinion collapsed after excessive force against peaceful demonstrators.');
      return;
    }

    if (s.breachTimer >= 10) {
      this.finishMission(false, 'Violent rioters overran and held the protected perimeter.');
      return;
    }

    const activeSquads = s.squads.filter((sq) => !sq.downed).length;
    if (activeSquads === 0 || s.stats.officersDowned >= Math.ceil(s.stats.totalOfficers * 0.5)) {
      this.finishMission(false, 'Too many officers were incapacitated — Command ordered a tactical withdrawal.');
      return;
    }

    if (dispersedPct >= s.mission.targetDispersedPct && remainingInstigators === 0) {
      const trainingList = evaluateTrainingObjectives(s);
      const pending = trainingList.filter((t) => !t.done);
      if (pending.length === 0) {
        let msg = 'The crowd was cleanly dispersed and all instigators were neutralised.';
        if (s.mission.operationId === 'ballykinler_validation') {
          msg = s.mission.isFinalSerial
            ? 'Ballykinler POPS Validation complete! All eight serials passed — Silver Control is certified for full operational deployment.'
            : `Serial ${s.mission.serialNumber} validated by Directing Staff. Proceed to the next Ballykinler training serial.`;
        }
        this.finishMission(true, msg);
      } else if (!s.trainingPromptSent) {
        s.trainingPromptSent = true;
        s.pushRadio(
          'GOLD DS',
          `Crowd cleared — complete remaining drill step to sign off: ${pending[0].label}.`,
          'warn'
        );
      }
    }
  }

  finishMission(victory, reason) {
    const s = this.state;
    s.ended = true;
    s.paused = true;

    let stars = 0;
    if (victory) {
      stars = 1;
      if (s.publicOpinion >= 70 && s.stats.officersDowned <= 1) stars = 2;
      if (s.publicOpinion >= 80 && s.stats.officersDowned === 0 && s.stats.civilianHarm <= 3) stars = 3;
      this.audio.playVictory();
      this.audio.setMusicMode('victory', { fadeInSeconds: 2.0 });
    } else {
      this.audio.playDefeat();
      this.audio.setMusicMode('defeat', { fadeInSeconds: 1.6 });
    }

    s.outcome = { victory, reason, stars };
    this.callbacks.onMissionEnded?.(s);
  }

  loop(now) {
    const rawDt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (this.state) {
      const overlayOpen = Boolean(this.callbacks.isOverlayOpen?.());

      if (overlayOpen) {
        // Avoid 60fps background canvas redraws & HUD churn while browsing menus/modals
        if (!this._overlayAmbienceSilenced) {
          this.audio.updateAmbience(this.state);
          this._overlayAmbienceSilenced = true;
        }
      } else {
        this._overlayAmbienceSilenced = false;
        this.updateCameraPan(rawDt);

        if (!this.state.paused && !this.state.ended) {
          const dt = rawDt * this.state.speed;
          this.state.elapsed += dt;
          updateSquads(this.state, dt);
          updateCrowdAndHazards(this.state, dt);
          this.checkWinLoss();
        }

        this.audio.updateAmbience(this.state);
        this.renderer.render(this.state, this.camera, this.interaction);

        this.hudTimer += rawDt;
        if (this.hudTimer >= 0.14) {
          this.hudTimer = 0;
          this.callbacks.onHudUpdate?.(this.state, this.interaction);
        }
      }
    }

    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }
}
