import { CROWD_STATE } from './constants.js';
import { getMapLayout, isBlocked } from './maps.js';
import {
  createSquads,
  updateSquads,
  setSquadPath,
  setSquadFormation,
  triggerSquadAbility,
  canUseAbility,
  getAbility,
} from './squads.js';
import { createCrowd, updateCrowdAndHazards } from './crowd.js';
import { TacticalRenderer } from './renderer.js';
import { TacticalAudio } from './audio.js';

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
      mode: 'idle', // 'idle' | 'draw_path' | 'rotate_facing' | 'pan'
      draftPath: [],
      anchor: null,
      facingAngle: 0,
      dragStartScreen: null,
      panStartCam: null,
      activeAbility: null,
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
    const totalOfficers = squads.reduce((sum, sq) => sum + sq.members.length, 0);
    const totalInstigators = crowd.filter((p) => p.isInstigator).length;

    this.state = {
      mission,
      map,
      squads,
      crowd,
      decals: [],
      projectiles: [],
      gasClouds: [],
      fires: [],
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
      peacefulHarmAccum: 0,
      stats: {
        initialCrowd: crowd.length,
        dispersed: 0,
        instigatorsTotal: totalInstigators,
        instigatorsArrested: 0,
        riotersArrested: 0,
        totalOfficers,
        officersDowned: 0,
        civilianHarm: 0,
        radicalized: 0,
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

    this.interaction.mode = 'idle';
    this.interaction.activeAbility = null;
    this.interaction.draftPath = [];

    this.resetCamera();
    this.callbacks.onMissionLoaded?.(this.state);
    this.callbacks.onRadioMessage?.('BRIEFING', mission.briefingTip, 'info');
    this.callbacks.onHudUpdate?.(this.state, this.interaction);

    if (!this.rafId) {
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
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
    this.camera.zoom = Math.max(this.camera.minZoom, Math.min(1.15, Math.min(zoomX, zoomY)));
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
    this.audio.playSelect();
    this.callbacks.onHudUpdate?.(this.state, this.interaction);
  }

  setFormation(formationId) {
    if (!this.state || this.state.ended) return;
    const sq = this.getSelectedSquad();
    if (!sq) return;
    if (setSquadFormation(sq, formationId)) {
      this.audio.playFormationSwitch();
      this.state.addFloatingText(sq.x, sq.y - 18, `FORMATION: ${formationId.replace('_', ' ').toUpperCase()}`, sq.color);
      this.callbacks.onHudUpdate?.(this.state, this.interaction);
    }
  }

  activateAbilitySlot(abilityId) {
    if (!this.state || this.state.ended) return;
    const sq = this.getSelectedSquad();
    if (!sq) return;
    const ab = getAbility(sq, abilityId);
    if (!ab) return;

    // Toggle off active water cannon mode (Pulse or Sweep) if clicked again
    if (
      (abilityId === 'water_pulse' && sq.waterActive && sq.waterMode === 'pulse' && this.interaction.activeAbility !== 'water_pulse') ||
      (abilityId === 'water_sweep' && sq.waterActive && sq.waterMode === 'sweep' && this.interaction.activeAbility !== 'water_sweep')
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

  toggleSpeed() {
    if (!this.state || this.state.ended) return;
    this.state.speed = this.state.speed === 1.0 ? 1.75 : 1.0;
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
    let bestD = 38;
    for (const sq of this.state.squads) {
      if (sq.downed) continue;
      // Check squad center and all active members
      const dc = Math.hypot(sq.x - wx, sq.y - wy);
      if (dc < bestD) {
        bestD = dc;
        best = sq;
      }
      for (const m of sq.members) {
        if (m.downed) continue;
        const dm = Math.hypot(m.x - wx, m.y - wy);
        if (dm < 26 && dm < bestD) {
          bestD = dm;
          best = sq;
        }
      }
    }
    return best;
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
        this.interaction.mode = 'pan';
        this.interaction.dragStartScreen = { x: e.clientX, y: e.clientY };
        this.interaction.panStartCam = { x: this.camera.x, y: this.camera.y };
        return;
      }

      // Cancel targeting on Right click
      if (e.button === 2 && this.interaction.activeAbility) {
        this.interaction.activeAbility = null;
        this.callbacks.onHudUpdate?.(this.state, this.interaction);
        return;
      }

      // Right-drag OR Shift+Left-drag -> Position & Rotate formation facing
      if (e.button === 2 || (e.button === 0 && e.shiftKey)) {
        const sel = this.getSelectedSquad();
        if (sel && !sel.downed) {
          this.interaction.mode = 'rotate_facing';
          this.interaction.anchor = { x: world.x, y: world.y };
          this.interaction.facingAngle = sel.angle;
        }
        return;
      }

      if (e.button !== 0) return;

      // Active targeted ability deployment
      if (this.interaction.activeAbility) {
        const sel = this.getSelectedSquad();
        if (sel) {
          triggerSquadAbility(this.state, sel, this.interaction.activeAbility, world);
        }
        this.interaction.activeAbility = null;
        this.callbacks.onHudUpdate?.(this.state, this.interaction);
        return;
      }

      // Check if clicking on a squad to select & immediately start drawing path
      const hitSquad = this.findSquadAt(world.x, world.y);
      if (hitSquad) {
        this.state.selectedSquadId = hitSquad.id;
        this.audio.playSelect();
        this.interaction.mode = 'draw_path';
        this.interaction.draftPath = [];
        this.interaction.dragStartScreen = { x: e.clientX, y: e.clientY };
        this.callbacks.onHudUpdate?.(this.state, this.interaction);
        return;
      }

      // Otherwise start drawing a path for currently selected squad
      const sel = this.getSelectedSquad();
      if (sel && !sel.downed) {
        this.interaction.mode = 'draw_path';
        this.interaction.draftPath = [{ x: world.x, y: world.y }];
        this.interaction.dragStartScreen = { x: e.clientX, y: e.clientY };
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.state) return;
      const world = this.screenToWorld(e.clientX, e.clientY);
      this.interaction.mouseWorld = world;

      if (this.interaction.mode === 'pan') {
        const dx = (e.clientX - this.interaction.dragStartScreen.x) / this.camera.zoom;
        const dy = (e.clientY - this.interaction.dragStartScreen.y) / this.camera.zoom;
        this.camera.x = this.interaction.panStartCam.x - dx;
        this.camera.y = this.interaction.panStartCam.y - dy;
        this.clampCamera();
        return;
      }

      if (this.interaction.mode === 'draw_path') {
        const last = this.interaction.draftPath[this.interaction.draftPath.length - 1];
        const ref = last || this.getSelectedSquad();
        if (ref && Math.hypot(world.x - ref.x, world.y - ref.y) >= 22) {
          if (!isBlocked(this.state.map, world.x, world.y, 10)) {
            this.interaction.draftPath.push({ x: world.x, y: world.y });
          }
        }
        return;
      }

      if (this.interaction.mode === 'rotate_facing' && this.interaction.anchor) {
        const dx = world.x - this.interaction.anchor.x;
        const dy = world.y - this.interaction.anchor.y;
        if (Math.hypot(dx, dy) > 8) {
          this.interaction.facingAngle = Math.atan2(dy, dx);
        }
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (!this.state) return;

      if (this.interaction.mode === 'draw_path') {
        const sel = this.getSelectedSquad();
        if (sel && this.interaction.draftPath.length > 0) {
          setSquadPath(sel, this.interaction.draftPath, null);
          this.audio.playRadioConfirm();
        }
      } else if (this.interaction.mode === 'rotate_facing') {
        const sel = this.getSelectedSquad();
        if (sel && this.interaction.anchor) {
          const { anchor, facingAngle } = this.interaction;
          const dist = Math.hypot(anchor.x - sel.x, anchor.y - sel.y);
          if (dist < 22) {
            // Rotate in place
            sel.path = [];
            sel.targetAngle = facingAngle;
            sel.customFacingLocked = true;
          } else {
            setSquadPath(sel, [anchor], facingAngle);
          }
          this.audio.playRadioConfirm();
        }
      }

      this.interaction.mode = 'idle';
      this.interaction.draftPath = [];
      this.interaction.anchor = null;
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
      if (e.target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
      this.keys.add(e.code);

      if (!this.state) return;

      if (e.code === 'Space') {
        e.preventDefault();
        this.togglePause();
      } else if (e.code === 'Tab') {
        e.preventDefault();
        this.toggleSpeed();
      } else if (e.code === 'Escape') {
        this.interaction.activeAbility = null;
        this.callbacks.onHudUpdate?.(this.state, this.interaction);
      } else if (e.code === 'KeyC') {
        this.resetCamera();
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

    // Smooth inertia damping
    const damp = Math.pow(0.002, dt);
    this.camera.vx *= damp;
    this.camera.vy *= damp;
    if (Math.abs(this.camera.vx) > 0.5 || Math.abs(this.camera.vy) > 0.5) {
      this.camera.x += this.camera.vx * dt;
      this.camera.y += this.camera.vy * dt;
      this.clampCamera();
    }

    // Smooth focus glide to squad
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

    // Micro screen-shake decay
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

    // Failure checks
    if (s.publicOpinion <= 5) {
      this.finishMission(false, 'Public opinion collapsed after excessive force on peaceful demonstrators.');
      return;
    }

    if (s.breachTimer >= 10) {
      this.finishMission(false, 'Violent rioters overran and held the protected perimeter.');
      return;
    }

    const activeSquads = s.squads.filter((sq) => !sq.downed).length;
    if (activeSquads === 0 || s.stats.officersDowned >= Math.ceil(s.stats.totalOfficers * 0.5)) {
      this.finishMission(false, 'Too many officers were incapacitated — command ordered a tactical withdrawal.');
      return;
    }

    // Victory check
    if (dispersedPct >= s.mission.targetDispersedPct && remainingInstigators === 0) {
      this.finishMission(true, 'The crowd was cleanly dispersed and all instigators were neutralized.');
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
    } else {
      this.audio.playDefeat();
    }

    s.outcome = { victory, reason, stars };
    this.callbacks.onMissionEnded?.(s);
  }

  loop(now) {
    const rawDt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (this.state) {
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

    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }
}
