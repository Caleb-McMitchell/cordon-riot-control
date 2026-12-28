// Interactive Tactical Briefing system: boot sequence + looping top-down canvas clips
import { SQUAD_TYPES, getFormationSlots } from './constants.js';

export const BRIEFING_MODULES = [
  {
    id: 'movement',
    num: '01',
    shortTitle: 'Move & Face',
    shortSub: 'Basic controls',
    title: '01 // Movement & Facing',
    summary: 'Move units around streets and aim shields towards threats.',
    clips: [
      {
        id: 'move_unit',
        label: 'Move Unit',
        keysHtml: '<kbd>L-Click</kbd> / <kbd>L-Drag</kbd>',
        actionText: 'Click open street to route automatically, or drag to sketch a path.',
        duration: 8.2,
      },
      {
        id: 'set_facing',
        label: 'Set Facing',
        keysHtml: '<kbd>R-Drag</kbd> / <kbd>Shift+Drag</kbd>',
        actionText: 'Drag outwards at a destination—or over a unit—to aim its shields.',
        duration: 8.2,
      },
      {
        id: 'select_pause',
        label: 'Select & Pause',
        keysHtml: '<kbd>1</kbd>–<kbd>5</kbd> · <kbd>Space</kbd>',
        actionText: 'Switch squads with number keys and pause anytime to issue orders.',
        duration: 7.8,
      },
    ],
  },
  {
    id: 'formations',
    num: '02',
    shortTitle: 'Formations',
    shortSub: 'Shield shapes Q–T',
    title: '02 // Shield Formations',
    summary: 'Press Q–T (or click the Formation bar) to reshape a Shield unit.',
    clips: [
      {
        id: 'form_line',
        label: 'Line',
        keysHtml: '<kbd>Q</kbd>',
        actionText: 'Wide shield wall — blocks streets and pushes crowds straight back.',
        duration: 7.6,
      },
      {
        id: 'form_wedge',
        label: 'Wedge',
        keysHtml: '<kbd>W</kbd>',
        actionText: 'V-chevron — slices through dense crowds to split and open gaps.',
        duration: 7.8,
      },
      {
        id: 'form_ech_l',
        label: 'Echelon L',
        keysHtml: '<kbd>E</kbd>',
        actionText: 'Angled left — channels crowds towards left-hand dispersal exits.',
        duration: 7.8,
      },
      {
        id: 'form_ech_r',
        label: 'Echelon R',
        keysHtml: '<kbd>R</kbd>',
        actionText: 'Angled right — funnels crowds towards right-hand dispersal exits.',
        duration: 7.8,
      },
      {
        id: 'form_box',
        label: 'Box',
        keysHtml: '<kbd>T</kbd>',
        actionText: '360° perimeter — immune to flanking when holding an open junction.',
        duration: 7.8,
      },
    ],
  },
  {
    id: 'tools',
    num: '03',
    shortTitle: 'Tactical Tools',
    shortSub: 'Unit equipment F–H',
    title: '03 // Unit Tactical Tools',
    summary: 'Trigger specialist tools with F, G, H — Left-Click map for aimed tools, Esc cancels.',
    clips: [
      {
        id: 'tool_shield',
        label: 'Shield Tools',
        keysHtml: '<kbd>F</kbd> <kbd>G</kbd> <kbd>H</kbd>',
        actionText: 'F Closed Cordon · G Baton Charge · H Demonstrate Force (shield drum).',
        duration: 9.4,
      },
      {
        id: 'tool_snatch',
        label: 'Snatch Arrest',
        keysHtml: '<kbd>F</kbd> + <kbd>L-Click</kbd>',
        actionText: 'Press F and click a highlighted Instigator or Rioter to sprint in and detain.',
        duration: 8.4,
      },
      {
        id: 'tool_gunner',
        label: 'Gunner Tools',
        keysHtml: '<kbd>F</kbd> <kbd>G</kbd> <kbd>H</kbd> + <kbd>L-Click</kbd>',
        actionText: 'F Baton Rounds arc · G CS Tear Gas cloud · H Flashbang stun.',
        duration: 9.6,
      },
      {
        id: 'tool_water',
        label: 'Water Cannon',
        keysHtml: '<kbd>F</kbd> <kbd>G</kbd> + <kbd>L-Click</kbd> · <kbd>H</kbd>',
        actionText: 'F Pulse jet · G Sweep arc (smooth slew) · H Stop Spray when active.',
        duration: 9.4,
      },
    ],
  },
  {
    id: 'pathing',
    num: '04',
    shortTitle: 'Path Orders',
    shortSub: 'Draw & queue orders',
    title: '04 // Drawing Paths & Waypoint Orders',
    summary: 'Draw obstacle-aware paths and right-click any node to attach formations or tools.',
    clips: [
      {
        id: 'path_draw',
        label: 'Draw Path',
        keysHtml: '<kbd>L-Drag</kbd>',
        actionText: 'Drag along streets — routes curve smoothly around buildings automatically.',
        duration: 8.4,
      },
      {
        id: 'path_formation',
        label: 'Queue Formation',
        keysHtml: '<kbd>R-Click Path</kbd> → <kbd>Q</kbd>–<kbd>T</kbd>',
        actionText: 'Right-click any point on the line to switch formation on arrival.',
        duration: 9.4,
      },
      {
        id: 'path_tool',
        label: 'Queue Tool',
        keysHtml: '<kbd>R-Click Path</kbd> → <kbd>F</kbd>–<kbd>H</kbd>',
        actionText: 'Schedule a tool (and aim its target) to deploy automatically at that node.',
        duration: 9.6,
      },
    ],
  },
  {
    id: 'editing',
    num: '05',
    shortTitle: 'Edit Paths',
    shortSub: 'Extend, reset & clear',
    title: '05 // Editing & Clearing Paths',
    summary: 'Extend an active plan, trim from any point, or strip orders cleanly.',
    clips: [
      {
        id: 'edit_continue',
        label: 'Continue Path',
        keysHtml: '<kbd>L-Click</kbd> / <kbd>L-Drag</kbd>',
        actionText: 'Click or drag beyond the route end to extend without losing earlier orders.',
        duration: 8.2,
      },
      {
        id: 'edit_reset_here',
        label: 'Reset Path Here',
        keysHtml: '<kbd>R-Click</kbd> → <strong>Reset Path Here</strong>',
        actionText: 'Trim everything after the selected point so you can redraw the finish.',
        duration: 9.0,
      },
      {
        id: 'edit_clear',
        label: 'Clear Orders / Path',
        keysHtml: '<kbd>R-Click</kbd> → <strong>Clear</strong>',
        actionText: 'Clear Orders strips node actions; Clear Path cancels the entire route.',
        duration: 9.6,
      },
    ],
  },
  {
    id: 'gocodes',
    num: '06',
    shortTitle: 'Go-Codes & Pause',
    shortSub: 'Synchronised timing',
    title: '06 // Go-Codes & Timed Pauses',
    summary: 'Coordinate multi-unit pushes with Go-Codes or hold briefly with Timed Pauses.',
    clips: [
      {
        id: 'gocode_sync',
        label: 'Go-Codes (A / B / C)',
        keysHtml: '<kbd>R-Click</kbd> → <kbd>Z</kbd>/<kbd>X</kbd>/<kbd>V</kbd>',
        actionText: 'Assign Go-A/B/C on a node; press Z, X, or V to launch waiting units together.',
        duration: 10.0,
      },
      {
        id: 'timed_pause',
        label: 'Timed Pause',
        keysHtml: '<kbd>R-Click</kbd> → <strong>2s–10s</strong>',
        actionText: 'Set a timed hold so a squad waits automatically before advancing.',
        duration: 9.2,
      },
    ],
  },
];

const BOOT_SEQUENCE_LINES = [
  { at: 0.05, status: 'OK', text: 'INITIALISING SILVER CONTROL BRIEFING TERMINAL v4.2...' },
  { at: 0.24, status: 'OK', text: 'VERIFYING PUBLIC ORDER COMMAND CLEARANCE...' },
  { at: 0.45, status: 'OK', text: 'LOADING PSU TACTICAL DRILL REELS (6 MODULES / 20 CLIPS)...' },
  { at: 0.68, status: 'OK', text: 'CALIBRATING MOUSE & KEYBOARD INPUT OVERLAYS...' },
  { at: 0.88, status: 'READY', text: 'TACTICAL BRIEFING ONLINE — ENTERING MODULE 01' },
];

function tbLerp(a, b, t) {
  return a + (b - a) * t;
}

function tbLerpAngle(a, b, t) {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function tbClamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function tbSmooth(t) {
  const c = tbClamp01(t);
  return c * c * (3 - 2 * c);
}

function tbSeg(p, start, end) {
  return tbClamp01((p - start) / Math.max(0.0001, end - start));
}

function tbPolyPoint(pts, u) {
  const t = tbClamp01(u);
  if (pts.length === 1) return { x: pts[0].x, y: pts[0].y, angle: 0 };
  const segLens = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    segLens.push(d);
    total += d;
  }
  if (total < 0.001) return { x: pts[0].x, y: pts[0].y, angle: 0 };
  let target = t * total;
  for (let i = 0; i < segLens.length; i++) {
    if (target <= segLens[i] || i === segLens.length - 1) {
      const f = segLens[i] > 0.001 ? tbClamp01(target / segLens[i]) : 0;
      const a = pts[i];
      const b = pts[i + 1];
      return {
        x: tbLerp(a.x, b.x, f),
        y: tbLerp(a.y, b.y, f),
        angle: Math.atan2(b.y - a.y, b.x - a.x),
      };
    }
    target -= segLens[i];
  }
  const last = pts[pts.length - 1];
  return { x: last.x, y: last.y, angle: 0 };
}

export class TacticalBriefingPlayer {
  constructor(els, audio) {
    this.els = els;
    this.audio = audio;
    this.moduleIndex = 0;
    this.clipIndex = 0;
    this.autoCycle = true;
    this.clipElapsed = 0;
    this.isOpen = false;
    this.isBooting = false;
    this.bootElapsed = 0;
    this.bootDuration = 1.65;
    this.bootLinesShown = 0;
    this.rafId = null;
    this.lastTs = 0;

    this.W = 720;
    this.H = 310;

    // Frame-edge audio trackers so animated drill reels emit crisp key, click & menu sounds
    this._prevKeysPressed = new Set();
    this._frameKeysPressed = new Set();
    this._prevMouseButton = 'none';
    this._frameMouseButton = 'none';
    this._prevClickRipple = 0;
    this._frameClickRipple = 0;
    this._prevMenuOpen = false;
    this._frameMenuOpen = false;
    this._prevMenuActiveIdx = -1;
    this._frameMenuActiveIdx = -1;
    this._soundLogCount = 0;
  }

  resetInputSoundState() {
    this._prevKeysPressed.clear();
    this._frameKeysPressed.clear();
    this._prevMouseButton = 'none';
    this._frameMouseButton = 'none';
    this._prevClickRipple = 0;
    this._frameClickRipple = 0;
    this._prevMenuOpen = false;
    this._frameMenuOpen = false;
    this._prevMenuActiveIdx = -1;
    this._frameMenuActiveIdx = -1;
  }

  emitInputSounds() {
    if (!this.audio || !this.isOpen || this.isBooting) return;

    // 1. Newly pressed keyboard keys
    for (const label of this._frameKeysPressed) {
      if (!this._prevKeysPressed.has(label)) {
        this.audio.playBriefingKey?.(label);
        this._soundLogCount++;
      }
    }

    // 2. Mouse left/right button press, ripple trigger, or release
    let clickedThisFrame = false;
    if (
      (this._frameMouseButton === 'left' || this._frameMouseButton === 'right') &&
      this._frameMouseButton !== this._prevMouseButton
    ) {
      this.audio.playBriefingClick?.(this._frameMouseButton);
      this._soundLogCount++;
      clickedThisFrame = true;
    } else if (
      !clickedThisFrame &&
      this._frameClickRipple > 0 &&
      this._frameClickRipple < 0.25 &&
      (this._prevClickRipple === 0 || this._prevClickRipple > 0.65)
    ) {
      this.audio.playBriefingClick?.(this._frameMouseButton === 'right' ? 'right' : 'left');
      this._soundLogCount++;
    } else if (
      (this._prevMouseButton === 'left' || this._prevMouseButton === 'right') &&
      this._frameMouseButton === 'none'
    ) {
      this.audio.playBriefingRelease?.();
    }

    // 3. Context menu open & menu option selection
    if (!this._prevMenuOpen && this._frameMenuOpen) {
      this.audio.playBriefingMenu?.(false);
      this._soundLogCount++;
    } else if (
      this._frameMenuOpen &&
      this._frameMenuActiveIdx >= 0 &&
      this._frameMenuActiveIdx !== this._prevMenuActiveIdx
    ) {
      this.audio.playBriefingMenu?.(true);
      this._soundLogCount++;
    }

    // Commit current frame state as previous
    this._prevKeysPressed = new Set(this._frameKeysPressed);
    this._prevMouseButton = this._frameMouseButton;
    this._prevClickRipple = this._frameClickRipple;
    this._prevMenuOpen = this._frameMenuOpen;
    this._prevMenuActiveIdx = this._frameMenuActiveIdx;
  }

  open(moduleIndex = 0, playBoot = true) {
    this.isOpen = true;
    this.moduleIndex = Math.max(0, Math.min(BRIEFING_MODULES.length - 1, moduleIndex));
    this.clipIndex = 0;
    this.clipElapsed = 0;
    this.autoCycle = true;
    this.resetInputSoundState();

    this.renderSidebar();
    this.renderModuleShell();

    if (playBoot) {
      this.startBootSequence();
    } else {
      this.finishBootImmediately();
    }

    this.startLoop();
  }

  close() {
    this.isOpen = false;
    this.isBooting = false;
    this.resetInputSoundState();
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  startBootSequence() {
    this.isBooting = true;
    this.bootElapsed = 0;
    this.bootLinesShown = 0;
    if (this.els.bootLog) this.els.bootLog.innerHTML = '';
    if (this.els.bootBarFill) this.els.bootBarFill.style.width = '0%';
    if (this.els.bootPercent) this.els.bootPercent.textContent = '0%';
    if (this.els.bootScreen) this.els.bootScreen.classList.remove('hidden');
    if (this.els.bodyContent) this.els.bodyContent.classList.add('boot-hidden');
    if (this.audio) {
      this.audio.unlock();
      this.audio.playSelect();
    }
  }

  finishBootImmediately() {
    this.isBooting = false;
    this.resetInputSoundState();
    if (this.els.bootScreen) this.els.bootScreen.classList.add('hidden');
    if (this.els.bodyContent) this.els.bodyContent.classList.remove('boot-hidden');
    if (this.audio && this.isOpen) {
      this.audio.playRadioConfirm();
    }
  }

  selectModule(index) {
    const clamped = Math.max(0, Math.min(BRIEFING_MODULES.length - 1, index));
    this.moduleIndex = clamped;
    this.clipIndex = 0;
    this.clipElapsed = 0;
    this.autoCycle = true;
    this.resetInputSoundState();
    this.audio?.playSelect();
    this.renderSidebar();
    this.renderModuleShell();
  }

  selectClip(clipIndex, lockToClip = true) {
    const mod = BRIEFING_MODULES[this.moduleIndex];
    if (!mod) return;
    this.clipIndex = Math.max(0, Math.min(mod.clips.length - 1, clipIndex));
    this.clipElapsed = 0;
    if (lockToClip) this.autoCycle = false;
    this.resetInputSoundState();
    this.audio?.playSelect();
    this.updateActiveClipUI();
  }

  toggleAutoCycle() {
    this.autoCycle = !this.autoCycle;
    this.audio?.playSelect();
    this.updateActiveClipUI();
  }

  renderSidebar() {
    const list = this.els.tocList;
    if (!list) return;
    list.innerHTML = '';
    BRIEFING_MODULES.forEach((mod, idx) => {
      const btn = document.createElement('button');
      btn.className = `briefing-toc-item ${idx === this.moduleIndex ? 'active' : ''}`.trim();
      btn.dataset.moduleIndex = String(idx);
      btn.innerHTML = `
        <span class="briefing-toc-num">${mod.num}</span>
        <span>
          <span class="briefing-toc-label">${mod.shortTitle}</span>
          <span class="briefing-toc-sub">${mod.shortSub}</span>
        </span>
      `;
      btn.addEventListener('click', () => this.selectModule(idx));
      list.appendChild(btn);
    });
  }

  renderModuleShell() {
    const mod = BRIEFING_MODULES[this.moduleIndex];
    if (!mod) return;

    if (this.els.stageTitle) this.els.stageTitle.textContent = mod.title;
    if (this.els.stageSummary) this.els.stageSummary.textContent = mod.summary;

    if (this.els.actionCards) {
      this.els.actionCards.innerHTML = '';
      this.els.actionCards.dataset.count = String(mod.clips.length);
      mod.clips.forEach((clip, idx) => {
        const card = document.createElement('button');
        card.className = 'briefing-action-card';
        card.dataset.clipIndex = String(idx);
        card.innerHTML = `
          <div class="bac-top">
            <span class="bac-label">${clip.label}</span>
            <span class="bac-keys">${clip.keysHtml}</span>
          </div>
          <div class="bac-desc">${clip.actionText}</div>
        `;
        card.addEventListener('click', () => this.selectClip(idx, true));
        this.els.actionCards.appendChild(card);
      });
    }

    if (this.els.pageIndicator) {
      this.els.pageIndicator.textContent = `Module ${this.moduleIndex + 1} of ${BRIEFING_MODULES.length}`;
    }
    if (this.els.btnPrev) this.els.btnPrev.disabled = this.moduleIndex === 0;
    if (this.els.btnNext) this.els.btnNext.disabled = this.moduleIndex === BRIEFING_MODULES.length - 1;

    this.updateActiveClipUI();
  }

  updateActiveClipUI() {
    const mod = BRIEFING_MODULES[this.moduleIndex];
    if (!mod) return;
    const clip = mod.clips[this.clipIndex] || mod.clips[0];

    if (this.els.clipBadge) {
      this.els.clipBadge.textContent = `CLIP ${this.clipIndex + 1}/${mod.clips.length} // ${clip.label.toUpperCase()}`;
    }
    if (this.els.btnAutoCycle) {
      this.els.btnAutoCycle.textContent = this.autoCycle ? '⟳ Auto-Cycle: ON' : '⟳ Loop Clip';
      this.els.btnAutoCycle.classList.toggle('active', this.autoCycle);
    }
    if (this.els.actionCards) {
      this.els.actionCards.querySelectorAll('.briefing-action-card').forEach((card) => {
        card.classList.toggle('active', parseInt(card.dataset.clipIndex, 10) === this.clipIndex);
      });
    }
  }

  startLoop() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.lastTs = performance.now();
    const tick = (now) => {
      if (!this.isOpen) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTs) / 1000));
      this.lastTs = now;

      if (this.isBooting) {
        this.updateBoot(dt);
      } else {
        this.updateClip(dt);
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  updateBoot(dt) {
    this.bootElapsed += dt;
    const p = tbClamp01(this.bootElapsed / this.bootDuration);
    const pct = Math.round(p * 100);

    if (this.els.bootBarFill) this.els.bootBarFill.style.width = `${pct}%`;
    if (this.els.bootPercent) this.els.bootPercent.textContent = `${pct}%`;

    while (
      this.bootLinesShown < BOOT_SEQUENCE_LINES.length &&
      p >= BOOT_SEQUENCE_LINES[this.bootLinesShown].at
    ) {
      const entry = BOOT_SEQUENCE_LINES[this.bootLinesShown];
      this.bootLinesShown++;
      this.audio?.playBriefingBootLine?.(entry.status === 'READY');
      if (this.els.bootLog) {
        const line = document.createElement('div');
        line.className = `boot-line ${entry.status === 'READY' ? 'is-ready' : ''}`.trim();
        line.innerHTML = `<span class="boot-tag">[${entry.status}]</span> <span>${entry.text}</span>`;
        this.els.bootLog.appendChild(line);
      }
    }

    if (p >= 1) {
      this.finishBootImmediately();
    }
  }

  updateClip(dt) {
    const mod = BRIEFING_MODULES[this.moduleIndex];
    if (!mod) return;
    const clip = mod.clips[this.clipIndex] || mod.clips[0];
    this.clipElapsed += dt;

    if (this.clipElapsed >= clip.duration) {
      this.clipElapsed %= clip.duration;
      this.resetInputSoundState();
      if (this.autoCycle && mod.clips.length > 1) {
        this.clipIndex = (this.clipIndex + 1) % mod.clips.length;
        this.updateActiveClipUI();
      }
    }

    const activeClip = mod.clips[this.clipIndex] || mod.clips[0];
    const progress = tbClamp01(this.clipElapsed / activeClip.duration);
    if (this.els.clipProgressFill) {
      this.els.clipProgressFill.style.width = `${(progress * 100).toFixed(1)}%`;
    }

    this.drawFrame(activeClip, progress);
  }

  drawFrame(clip, p) {
    const canvas = this.els.canvas;
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(this.W * dpr);
    const targetH = Math.round(this.H * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    // Reset per-frame input capture buffers before drawing the scene
    this._frameKeysPressed.clear();
    this._frameMouseButton = 'none';
    this._frameClickRipple = 0;
    this._frameMenuOpen = false;
    this._frameMenuActiveIdx = -1;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);

    this.drawStreetBackdrop(ctx);

    let hudCaption = '';
    let activeInput = '';

    switch (clip.id) {
      case 'move_unit':
        ({ hudCaption, activeInput } = this.sceneMoveUnit(ctx, p));
        break;
      case 'set_facing':
        ({ hudCaption, activeInput } = this.sceneSetFacing(ctx, p));
        break;
      case 'select_pause':
        ({ hudCaption, activeInput } = this.sceneSelectPause(ctx, p));
        break;
      case 'form_line':
        ({ hudCaption, activeInput } = this.sceneFormation(ctx, p, 'line', 'Q', 'LINE — WIDE SHIELD WALL'));
        break;
      case 'form_wedge':
        ({ hudCaption, activeInput } = this.sceneFormation(ctx, p, 'wedge', 'W', 'WEDGE — SPLIT CROWD'));
        break;
      case 'form_ech_l':
        ({ hudCaption, activeInput } = this.sceneFormation(ctx, p, 'echelon_left', 'E', 'ECHELON-L — FUNNEL LEFT'));
        break;
      case 'form_ech_r':
        ({ hudCaption, activeInput } = this.sceneFormation(ctx, p, 'echelon_right', 'R', 'ECHELON-R — FUNNEL RIGHT'));
        break;
      case 'form_box':
        ({ hudCaption, activeInput } = this.sceneFormation(ctx, p, 'box', 'T', 'BOX — 360° PERIMETER'));
        break;
      case 'tool_shield':
        ({ hudCaption, activeInput } = this.sceneToolShield(ctx, p));
        break;
      case 'tool_snatch':
        ({ hudCaption, activeInput } = this.sceneToolSnatch(ctx, p));
        break;
      case 'tool_gunner':
        ({ hudCaption, activeInput } = this.sceneToolGunner(ctx, p));
        break;
      case 'tool_water':
        ({ hudCaption, activeInput } = this.sceneToolWater(ctx, p));
        break;
      case 'path_draw':
        ({ hudCaption, activeInput } = this.scenePathDraw(ctx, p));
        break;
      case 'path_formation':
        ({ hudCaption, activeInput } = this.scenePathFormation(ctx, p));
        break;
      case 'path_tool':
        ({ hudCaption, activeInput } = this.scenePathTool(ctx, p));
        break;
      case 'edit_continue':
        ({ hudCaption, activeInput } = this.sceneEditContinue(ctx, p));
        break;
      case 'edit_reset_here':
        ({ hudCaption, activeInput } = this.sceneEditResetHere(ctx, p));
        break;
      case 'edit_clear':
        ({ hudCaption, activeInput } = this.sceneEditClear(ctx, p));
        break;
      case 'gocode_sync':
        ({ hudCaption, activeInput } = this.sceneGoCodeSync(ctx, p));
        break;
      case 'timed_pause':
        ({ hudCaption, activeInput } = this.sceneTimedPause(ctx, p));
        break;
      default:
        break;
    }

    this.drawMonitorChrome(ctx, activeInput, hudCaption);
    ctx.restore();

    // Emit synchronised audio for any key presses, mouse clicks, or menus triggered on this frame
    this.emitInputSounds();
  }

  /* ==================== SHARED DRAWING HELPERS ==================== */

  drawStreetBackdrop(ctx) {
    const { W, H } = this;
    ctx.fillStyle = '#0f1620';
    ctx.fillRect(0, 0, W, H);

    // Top & bottom pavements (clean tactical map schematic)
    ctx.fillStyle = '#182230';
    ctx.fillRect(0, 0, W, 38);
    ctx.fillRect(0, H - 38, W, 38);

    // Subtle kerb edges
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 38);
    ctx.lineTo(W, 38);
    ctx.moveTo(0, H - 38);
    ctx.lineTo(W, H - 38);
    ctx.stroke();

    // Dashed centre road line
    ctx.save();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.11)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([18, 16]);
    ctx.beginPath();
    ctx.moveTo(0, H / 2);
    ctx.lineTo(W, H / 2);
    ctx.stroke();
    ctx.restore();

    // Tactical blueprint grid + subtle intersection ticks
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.045)';
    ctx.lineWidth = 1;
    for (let x = 40; x < W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 40; y < H; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Fine coordinate markers along top margin (stopping clear of top-right input badge)
    ctx.save();
    ctx.fillStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.font = '600 8.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const cols = ['A', 'B', 'C', 'D', 'E', 'F'];
    for (let i = 0; i < cols.length; i++) {
      ctx.fillText(`SEC-${cols[i]}`, 72 + i * 80, 14);
    }
    ctx.restore();
  }

  drawBuilding(ctx, x, y, w, h, label = '') {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.fillRect(x + 4, y + 5, w, h);

    ctx.fillStyle = '#1b2533';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);

    if (label) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.6)';
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x + w / 2, y + h / 2);
    }
    ctx.restore();
  }

  drawExitZone(ctx, x, y, w, h, text) {
    ctx.save();
    ctx.fillStyle = 'rgba(16, 185, 129, 0.15)';
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);
    ctx.setLineDash([]);
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + w / 2, y + h / 2);
    ctx.restore();
  }

  /**
   * Renders units in the exact v1.14.0 clean circle style positioned at the
   * exact live-game getFormationSlots() coordinates & relative angles.
   */
  drawSquad(ctx, x, y, angle, opts = {}) {
    const {
      squadType = 'shield',
      formation = null,
      fromFormation = null,
      morphT = 1,
      color = '#38bdf8',
      callsign = 'SHIELD 1',
      selected = true,
      stowed = false,
      aura = null,
      scale = null,
    } = opts;

    const def = SQUAD_TYPES[squadType] || SQUAD_TYPES.shield;
    const activeForm = formation || def.defaultFormation;
    const count = def.memberCount;
    const hasShield = squadType === 'shield';

    // Tight interlocking spacing (~15.8px in Line) matching the reference screenshot
    const formScale = scale !== null ? scale : squadType === 'shield' ? 0.72 : 0.78;

    const targetSlots = getFormationSlots(activeForm, count, false);
    const startSlots =
      fromFormation && fromFormation !== activeForm
        ? getFormationSlots(fromFormation, count, false)
        : targetSlots;
    const mt = tbSmooth(morphT);

    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    // Precompute exact officer screen positions & enclosing ring
    const officers = [];
    let sumX = 0;
    let sumY = 0;
    let maxY = -Infinity;
    for (let i = 0; i < targetSlots.length; i++) {
      const s0 = startSlots[i] || targetSlots[i];
      const s1 = targetSlots[i];
      const lx = tbLerp(s0.lx, s1.lx, mt) * formScale;
      const ly = tbLerp(s0.ly, s1.ly, mt) * formScale;
      const relAng = tbLerpAngle(s0.relAngle, s1.relAngle, mt);
      const ox = x + lx * cos - ly * sin;
      const oy = y + lx * sin + ly * cos;
      officers.push({ x: ox, y: oy, angle: angle + relAng });
      sumX += ox;
      sumY += oy;
      if (oy > maxY) maxY = oy;
    }

    const cx = officers.length > 0 ? sumX / officers.length : x;
    const cy = officers.length > 0 ? sumY / officers.length : y;
    let ringR = 28;
    for (const o of officers) {
      ringR = Math.max(ringR, Math.hypot(o.x - cx, o.y - cy) + 10);
    }

    ctx.save();

    if (selected) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (aura) {
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR + 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle facing vector matching original clean style
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.moveTo(cx + cos * Math.min(24, ringR * 0.55), cy + sin * Math.min(24, ringR * 0.55));
    ctx.lineTo(cx + cos * Math.max(44, ringR + 2), cy + sin * Math.max(44, ringR + 2));
    ctx.stroke();
    ctx.globalAlpha = 1;

    for (const o of officers) {
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.rotate(o.angle);

      // Shoulders
      ctx.fillStyle = '#0f2922';
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.5, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Helmet / clean circle
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Polycarbonate shield
      if (hasShield) {
        if (stowed) {
          ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(-4, 8);
          ctx.lineTo(5, 8);
          ctx.stroke();
        } else {
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.arc(2.5, 0, 7.8, -0.85, 0.85);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    if (callsign) {
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(11, 16, 23, 0.86)';
      const tw = ctx.measureText(callsign).width + 10;
      const badgeTop = Math.min(this.H - 52, Math.max(maxY + 9, cy + 36));
      ctx.fillRect(cx - tw / 2, badgeTop, tw, 15);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - tw / 2, badgeTop, tw, 15);
      ctx.fillStyle = '#e2e8f0';
      ctx.textBaseline = 'middle';
      ctx.fillText(callsign, cx, badgeTop + 7.5);
    }

    ctx.restore();
  }

  drawWaterCannon(ctx, x, y, bodyAngle, turretAngle, spraying, sprayLen = 175) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(bodyAngle);

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.roundRect(-24, -12, 52, 28, 4);
    ctx.fill();

    // Clean schematic armoured hull (darker navy)
    ctx.fillStyle = '#172554';
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(-26, -14, 52, 28, 4);
    ctx.fill();
    ctx.stroke();

    // Windscreen
    ctx.fillStyle = 'rgba(56, 189, 248, 0.48)';
    ctx.fillRect(14, -10, 7, 20);

    // Blue beacon lights
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(8, -8.5, 2.6, 0, Math.PI * 2);
    ctx.arc(8, 8.5, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Water stream
    if (spraying && sprayLen > 8) {
      const cos = Math.cos(turretAngle);
      const sin = Math.sin(turretAngle);
      const sx = x + cos * 16;
      const sy = y + sin * 16;
      const ex = sx + cos * sprayLen;
      const ey = sy + sin * sprayLen;

      ctx.save();
      const grad = ctx.createLinearGradient(sx, sy, ex, ey);
      grad.addColorStop(0, 'rgba(186, 230, 253, 0.95)');
      grad.addColorStop(0.7, 'rgba(56, 189, 248, 0.72)');
      grad.addColorStop(1, 'rgba(125, 211, 252, 0.08)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(240, 249, 255, 0.9)';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // Mist burst at impact
      ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
      ctx.beginPath();
      ctx.arc(ex, ey, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Turret housing
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turretAngle);
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(4, -2, 13, 4);
    ctx.restore();

    // Clean callsign plate matching foot squads
    ctx.save();
    const label = 'WATER CANNON 1';
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    const tw = ctx.measureText(label).width + 12;
    const badgeY = y + 32;
    ctx.fillStyle = 'rgba(10, 15, 22, 0.9)';
    ctx.beginPath();
    ctx.roundRect(x - tw / 2, badgeY - 7.5, tw, 15, 3);
    ctx.fill();
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, badgeY);
    ctx.restore();
  }

  drawProtester(ctx, x, y, mood = 'peaceful', extra = {}) {
    const colors = {
      peaceful: '#60a5fa',
      agitated: '#fbbf24',
      radicalised: '#f97316',
      instigator: '#ef4444',
    };
    const fill = colors[mood] || '#60a5fa';
    ctx.save();
    if (mood === 'instigator') {
      const pulse = 11 + Math.sin(performance.now() * 0.005) * 3;
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.8)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(x, y, pulse, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = fill;
    ctx.strokeStyle = '#0c1015';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(x, y, mood === 'instigator' ? 6.5 : 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (extra.stunned) {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 9.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawPathLine(ctx, pts, opts = {}) {
    if (!pts || pts.length < 2) return;
    const { color = '#38bdf8', dashed = false, alpha = 0.9 } = opts;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (dashed) ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    ctx.setLineDash([]);

    const end = pts[pts.length - 1];
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(end.x, end.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawWaypointBadge(ctx, x, y, text, bg = '#0ea5e9', fg = '#081018') {
    ctx.save();
    ctx.font = '700 10px "JetBrains Mono", monospace';
    const w = Math.max(20, ctx.measureText(text).width + 10);
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#0c1015';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 24, w, 17, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y - 15.5);
    ctx.restore();
  }

  drawMouseCursor(ctx, x, y, button = 'none', clickRipple = 0) {
    if (button === 'left' || button === 'right') {
      this._frameMouseButton = button;
    }
    if (clickRipple > 0 && clickRipple < 1) {
      this._frameClickRipple = Math.max(this._frameClickRipple, clickRipple);
    }
    ctx.save();
    if (clickRipple > 0 && clickRipple < 1) {
      const col = button === 'right' ? '245, 158, 11' : '56, 189, 248';
      ctx.strokeStyle = `rgba(${col}, ${(1 - clickRipple) * 0.9})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(x, y, 6 + clickRipple * 22, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Crisp pointer arrow
    ctx.translate(x, y);
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#090d14';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 18);
    ctx.lineTo(5, 13.5);
    ctx.lineTo(9.5, 21);
    ctx.lineTo(12.2, 19.6);
    ctx.lineTo(8, 12.4);
    ctx.lineTo(14, 12.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Mini mouse button indicator beside cursor
    if (button === 'left' || button === 'right') {
      ctx.translate(16, 6);
      ctx.fillStyle = 'rgba(13, 19, 28, 0.92)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(0, 0, 14, 20, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = button === 'left' ? '#38bdf8' : '#f59e0b';
      ctx.beginPath();
      if (button === 'left') {
        ctx.roundRect(1.5, 1.5, 5.2, 8, [4, 1, 1, 1]);
      } else {
        ctx.roundRect(7.3, 1.5, 5.2, 8, [1, 4, 1, 1]);
      }
      ctx.fill();
    }
    ctx.restore();
  }

  drawKeyCap(ctx, x, y, label, pressed = false, accent = '#38bdf8') {
    if (pressed) {
      this._frameKeysPressed.add(label);
    }
    ctx.save();
    ctx.font = '700 12px "JetBrains Mono", monospace';
    const w = Math.max(30, ctx.measureText(label).width + 18);
    const h = 28;
    const dy = pressed ? 2 : 0;

    if (!pressed) {
      ctx.fillStyle = '#090e15';
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y - h / 2 + 3, w, h, 5);
      ctx.fill();
    }

    ctx.fillStyle = pressed ? accent : '#1e293b';
    ctx.strokeStyle = pressed ? '#f8fafc' : '#64748b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2 + dy, w, h, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pressed ? '#081018' : '#e2e8f0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y + dy + 0.5);
    ctx.restore();
  }

  drawMiniMenu(ctx, x, y, title, items, activeIdx = -1) {
    this._frameMenuOpen = true;
    this._frameMenuActiveIdx = activeIdx;
    ctx.save();
    const w = 158;
    const rowH = 22;
    const h = 24 + items.length * rowH + 6;
    ctx.fillStyle = 'rgba(13, 19, 28, 0.95)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, x + 9, y + 12);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 21);
    ctx.lineTo(x + w - 6, y + 21);
    ctx.stroke();

    items.forEach((it, idx) => {
      const ry = y + 24 + idx * rowH;
      const isActive = idx === activeIdx;
      if (isActive) {
        ctx.fillStyle = it.warn
          ? 'rgba(245, 158, 11, 0.28)'
          : it.danger
            ? 'rgba(239, 68, 68, 0.28)'
            : 'rgba(56, 189, 248, 0.28)';
        ctx.beginPath();
        ctx.roundRect(x + 5, ry + 1, w - 10, rowH - 2, 4);
        ctx.fill();
      }
      ctx.fillStyle = it.danger ? '#fca5a5' : it.warn ? '#fde68a' : isActive ? '#ffffff' : '#cbd5e1';
      ctx.font = '600 10.5px "Inter", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(it.label, x + 10, ry + rowH / 2);
      if (it.key) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`[${it.key}]`, x + w - 10, ry + rowH / 2);
      }
    });
    ctx.restore();
  }

  drawMonitorChrome(ctx, activeInput, caption) {
    const { W, H } = this;
    ctx.save();

    // Subtle corner registration brackets
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.5;
    const b = 12;
    const corners = [
      [8, 8, 1, 1],
      [W - 8, 8, -1, 1],
      [8, H - 8, 1, -1],
      [W - 8, H - 8, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * b);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * b, cy);
      ctx.stroke();
    }

    // Active input badge (top right)
    if (activeInput) {
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      const tw = ctx.measureText(activeInput).width + 18;
      ctx.fillStyle = 'rgba(10, 17, 26, 0.88)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(W - tw - 16, 12, tw, 22, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7dd3fc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(activeInput, W - tw / 2 - 16, 23);
    }

    // Subtle 10M training scale bar in bottom-right corner
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(W - 64, H - 15);
    ctx.lineTo(W - 64, H - 11);
    ctx.lineTo(W - 24, H - 11);
    ctx.lineTo(W - 24, H - 15);
    ctx.stroke();
    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.font = '600 8px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('10M', W - 44, H - 14);

    // Bottom live caption bar
    if (caption) {
      ctx.font = '600 11.5px "Inter", sans-serif';
      const tw = Math.min(W - 44, ctx.measureText(caption).width + 26);
      ctx.fillStyle = 'rgba(9, 14, 21, 0.88)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(W / 2 - tw / 2, H - 32, tw, 22, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption, W / 2, H - 21);
    }

    ctx.restore();
  }

  /* ==================== MODULE 01 SCENES ==================== */

  sceneMoveUnit(ctx, p) {
    this.drawBuilding(ctx, 308, 126, 94, 58, 'BARRIER');

    const route = [
      { x: 145, y: 155 },
      { x: 255, y: 155 },
      { x: 300, y: 84 },
      { x: 425, y: 84 },
      { x: 545, y: 155 },
    ];

    const clickPhase = tbSeg(p, 0.16, 0.34);
    const moveT = tbSmooth(tbSeg(p, 0.3, 0.86));
    const curX = tbLerp(435, 545, tbSmooth(tbSeg(p, 0.02, 0.16)));
    const curY = tbLerp(215, 155, tbSmooth(tbSeg(p, 0.02, 0.16)));

    if (p >= 0.2) {
      this.drawPathLine(ctx, route, { color: '#38bdf8' });
    }

    const pos = tbPolyPoint(route, moveT);
    this.drawSquad(ctx, pos.x, pos.y, pos.angle, { squadType: 'shield', callsign: 'SHIELD 1' });

    if (p < 0.44) {
      this.drawMouseCursor(ctx, curX, curY, p >= 0.16 && p <= 0.3 ? 'left' : 'none', clickPhase);
    }

    return {
      activeInput: 'L-CLICK STREET',
      hudCaption: p < 0.3 ? 'Left-Click destination street' : 'Squad automatically routes around obstacles',
    };
  }

  sceneSetFacing(ctx, p) {
    const rioters = [
      [510, 74], [540, 86], [568, 72], [525, 108], [556, 114], [585, 98],
    ];
    for (const [rx, ry] of rioters) this.drawProtester(ctx, rx, ry, 'radicalised');

    const sqX = 270;
    const sqY = 175;
    const startAng = 0;
    const endAng = Math.atan2(90 - sqY, 540 - sqX);

    const dragT = tbSmooth(tbSeg(p, 0.18, 0.6));
    const curAng = tbLerp(startAng, endAng, tbSmooth(tbSeg(p, 0.24, 0.74)));

    if (p >= 0.16 && p <= 0.72) {
      const tipX = sqX + Math.cos(tbLerp(0.15, endAng, dragT)) * 125;
      const tipY = sqY + Math.sin(tbLerp(0.15, endAng, dragT)) * 125;
      ctx.save();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(sqX, sqY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      this.drawMouseCursor(ctx, tipX, tipY, 'right', tbSeg(p, 0.16, 0.3));
    } else if (p < 0.16) {
      this.drawMouseCursor(ctx, sqX + 12, sqY + 6, 'none', 0);
    }

    this.drawSquad(ctx, sqX, sqY, curAng, { squadType: 'shield', callsign: 'SHIELD 1' });

    return {
      activeInput: 'R-DRAG TO AIM',
      hudCaption: p < 0.68 ? 'Hold Right-Drag outwards to set facing angle' : 'Shields locked squarely towards threat',
    };
  }

  sceneSelectPause(ctx, p) {
    const selSecond = p >= 0.28;
    const paused = p >= 0.56 && p <= 0.92;

    this.drawSquad(ctx, 210, 155, 0, { squadType: 'shield', callsign: 'SHIELD 1', selected: !selSecond });
    this.drawSquad(ctx, 440, 155, 0, { squadType: 'shield', callsign: 'SHIELD 2', color: '#60a5fa', selected: selSecond });

    this.drawKeyCap(ctx, 130, 66, '1', p >= 0.05 && p < 0.18);
    this.drawKeyCap(ctx, 174, 66, '2', p >= 0.26 && p < 0.4);
    this.drawKeyCap(ctx, 278, 66, 'SPACE', p >= 0.54 && p < 0.68, '#f59e0b');

    if (paused) {
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
      ctx.lineWidth = 3;
      ctx.strokeRect(3, 3, this.W - 6, this.H - 6);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.16)';
      ctx.fillRect(this.W / 2 - 96, 46, 192, 24);
      ctx.fillStyle = '#fde68a';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⏸ TACTICAL PAUSE ACTIVE', this.W / 2, 58);
      ctx.restore();
    }

    return {
      activeInput: paused ? 'SPACE · PAUSED' : 'KEYS 1–5 · SELECT',
      hudCaption: paused ? 'Plan routes safely while paused — press Space to execute' : 'Tap 1–5 to switch Police Support Units',
    };
  }

  /* ==================== MODULE 02 SCENES (FORMATIONS) ==================== */

  sceneFormation(ctx, p, formation, keyLabel, title) {
    const morphT = tbSeg(p, 0.16, 0.36);
    const pushT = tbSmooth(tbSeg(p, 0.34, 0.86));
    const keyPressed = p >= 0.1 && p <= 0.26;

    if (formation === 'echelon_left') {
      this.drawExitZone(ctx, 455, 42, 124, 26, '▲ EXIT LEFT');
    } else if (formation === 'echelon_right') {
      this.drawExitZone(ctx, 455, 242, 124, 26, '▼ EXIT RIGHT');
    }

    let sqX = 220;
    let sqY = 155;
    if (formation !== 'box') {
      sqX = tbLerp(215, 385, pushT);
    } else {
      sqX = 355;
    }

    const seeds = [
      [-1, -46], [14, -28], [4, -10], [18, 10], [2, 28], [16, 46],
      [42, -38], [56, -16], [46, 6], [60, 26], [44, 48], [76, -24], [78, 4], [76, 30],
    ];
    seeds.forEach(([ox, oy], idx) => {
      let cx = 425 + ox;
      let cy = 155 + oy;
      let mood = idx % 3 === 0 ? 'agitated' : 'peaceful';

      if (formation === 'line') {
        cx += pushT * 110;
      } else if (formation === 'wedge') {
        const dir = oy < 0 ? -1 : 1;
        cx += pushT * 40;
        cy += dir * pushT * 52;
      } else if (formation === 'echelon_left') {
        cx += pushT * 52;
        cy -= pushT * 74;
      } else if (formation === 'echelon_right') {
        cx += pushT * 52;
        cy += pushT * 74;
      } else if (formation === 'box') {
        const ang = (idx / seeds.length) * Math.PI * 2 + p * 0.45;
        const rad = 76 + Math.sin(p * 6 + idx) * 4;
        cx = sqX + Math.cos(ang) * rad;
        cy = sqY + Math.sin(ang) * rad;
        mood = 'radicalised';
      }
      this.drawProtester(ctx, cx, cy, mood);
    });

    this.drawSquad(ctx, sqX, sqY, 0, {
      squadType: 'shield',
      fromFormation: 'line',
      formation,
      morphT: formation === 'line' ? 1 : morphT,
      callsign: 'SHIELD 1',
    });

    this.drawKeyCap(ctx, 88, 66, keyLabel, keyPressed);

    return {
      activeInput: `PRESS ${keyLabel}`,
      hudCaption: title,
    };
  }

  /* ==================== MODULE 03 SCENES (TACTICAL TOOLS) ==================== */

  sceneToolShield(ctx, p) {
    const phaseTwo = p >= 0.5;
    const drumWave = phaseTwo ? tbSeg(p, 0.58, 0.94) : 0;
    const surgeT = !phaseTwo ? tbSmooth(tbSeg(p, 0.16, 0.44)) : 0;
    const sqX = phaseTwo ? 280 : tbLerp(210, 280, surgeT);

    const crowd = [
      [370, 115, 'peaceful'], [395, 138, 'agitated'], [375, 162, 'peaceful'],
      [400, 188, 'agitated'], [425, 128, 'radicalised'], [430, 174, 'radicalised'],
    ];
    for (const [cx, cy, mood] of crowd) {
      const push = phaseTwo ? drumWave * (mood === 'radicalised' ? 34 : 92) : surgeT * 55;
      this.drawProtester(ctx, cx + push, cy, mood);
    }

    if (phaseTwo && drumWave > 0) {
      for (let k = 0; k < 2; k++) {
        const r = ((drumWave * 1.25 + k * 0.5) % 1) * 125;
        ctx.save();
        ctx.strokeStyle = `rgba(56, 189, 248, ${1 - r / 125})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(sqX, 155, 34 + r, -1.1, 1.1);
        ctx.stroke();
        ctx.restore();
      }
    }

    this.drawSquad(ctx, sqX, 155, 0, {
      squadType: 'shield',
      callsign: 'SHIELD 1',
      aura: !phaseTwo && p > 0.14 ? 'rgba(245, 158, 11, 0.2)' : null,
    });

    this.drawKeyCap(ctx, 84, 66, 'F', p >= 0.08 && p <= 0.24, '#f59e0b');
    this.drawKeyCap(ctx, 130, 66, 'H', p >= 0.5 && p <= 0.66, '#38bdf8');

    return {
      activeInput: phaseTwo ? 'PRESS H · DEMONSTRATE' : 'PRESS F · CLOSED CORDON',
      hudCaption: phaseTwo
        ? 'H: Drum shields to deter peaceful/agitated protesters & halt melee'
        : 'F: Boost shield push force (G engages Baton Charge)',
    };
  }

  sceneToolSnatch(ctx, p) {
    const instX = 485;
    const instY = 148;
    const dashT = tbSmooth(tbSeg(p, 0.38, 0.78));
    const detained = p >= 0.78;

    const crowd = [[448, 104], [520, 110], [452, 196], [522, 190]];
    for (const [cx, cy] of crowd) this.drawProtester(ctx, cx, cy, 'agitated');

    if (!detained) {
      this.drawProtester(ctx, instX, instY, 'instigator');
    } else {
      this.drawWaypointBadge(ctx, instX, instY + 8, 'DETAINED', '#10b981', '#06130e');
    }

    if (p >= 0.14 && p < 0.44) {
      ctx.save();
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(instX, instY, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      this.drawMouseCursor(ctx, instX, instY, p >= 0.28 && p <= 0.4 ? 'left' : 'none', tbSeg(p, 0.28, 0.44));
    }

    const sqX = tbLerp(195, instX - 24, dashT);
    const sqY = tbLerp(160, instY, dashT);
    this.drawSquad(ctx, sqX, sqY, 0, {
      squadType: 'snatch',
      color: '#34d399',
      callsign: 'SNATCH 1',
    });

    this.drawKeyCap(ctx, 84, 66, 'F', p >= 0.06 && p <= 0.24, '#34d399');

    return {
      activeInput: 'F + L-CLICK INSTIGATOR',
      hudCaption: detained ? 'Instigator extracted & detained' : 'Press F, then Left-Click red Instigator to sprint & arrest',
    };
  }

  sceneToolGunner(ctx, p) {
    const sqX = 180;
    const sqY = 160;
    const phaseGas = p >= 0.54;
    const fireT = tbSeg(p, 0.2, 0.5);
    const gasT = tbSeg(p, 0.66, 0.96);

    const rioters = [[440, 125], [462, 152], [446, 178], [488, 138], [492, 172]];
    for (const [rx, ry] of rioters) {
      const flee = fireT > 0.32 ? tbSmooth(tbSeg(p, 0.32, 0.66)) * 75 : 0;
      this.drawProtester(ctx, rx + flee, ry, 'radicalised');
    }

    if (!phaseGas && p >= 0.16) {
      ctx.save();
      ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sqX, sqY);
      ctx.arc(sqX, sqY, 270, -0.24, 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (fireT > 0.1 && fireT < 0.85) {
        const bx = tbLerp(sqX + 20, 460, fireT);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx - 22, sqY - 4);
        ctx.lineTo(bx, sqY - 6);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (phaseGas && gasT > 0) {
      const gx = 455 + gasT * 38;
      const gy = 152 - gasT * 10;
      const gr = 18 + tbSmooth(gasT) * 44;
      ctx.save();
      ctx.fillStyle = 'rgba(132, 204, 22, 0.32)';
      ctx.strokeStyle = 'rgba(163, 230, 53, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (p >= 0.14 && p <= 0.32) {
      this.drawMouseCursor(ctx, 455, 152, 'left', tbSeg(p, 0.18, 0.32));
    } else if (p >= 0.58 && p <= 0.74) {
      this.drawMouseCursor(ctx, 455, 152, 'left', tbSeg(p, 0.62, 0.74));
    }

    this.drawSquad(ctx, sqX, sqY, 0, {
      squadType: 'grenadier',
      color: '#fbbf24',
      callsign: 'GUNNER 1',
    });

    this.drawKeyCap(ctx, 84, 66, 'F', p >= 0.06 && p <= 0.22, '#fbbf24');
    this.drawKeyCap(ctx, 128, 66, 'G', p >= 0.54 && p <= 0.68, '#84cc16');

    return {
      activeInput: phaseGas ? 'G + L-CLICK · CS GAS' : 'F + L-CLICK · BATON ROUNDS',
      hudCaption: phaseGas ? 'G: Deploy drifting CS Tear Gas (H throws Flashbang)' : 'F: Aim Baton Rounds arc to rout radicalised rioters',
    };
  }

  sceneToolWater(ctx, p) {
    const wcX = 215;
    const wcY = 155;
    const active = p >= 0.18 && p <= 0.8;
    const stopPressed = p >= 0.78 && p <= 0.94;
    const sweepAng = active ? Math.sin((p - 0.18) * 7.6) * 0.44 : 0;

    if (active) {
      ctx.save();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(wcX, wcY);
      ctx.arc(wcX, wcY, 215, -0.46, 0.46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    const crowd = [[435, 105], [452, 134], [442, 162], [455, 194], [478, 148]];
    for (const [cx, cy] of crowd) {
      const push = active ? tbSmooth(tbSeg(p, 0.24, 0.74)) * 68 : 0;
      this.drawProtester(ctx, cx + push, cy, 'radicalised');
    }

    this.drawWaterCannon(ctx, wcX, wcY, 0, sweepAng, active, 200);

    if (p >= 0.1 && p <= 0.28) {
      this.drawMouseCursor(ctx, 430, 155, 'left', tbSeg(p, 0.14, 0.28));
    }

    this.drawKeyCap(ctx, 84, 66, 'G', p >= 0.04 && p <= 0.2, '#38bdf8');
    this.drawKeyCap(ctx, 134, 66, 'H', stopPressed, '#ef4444');

    return {
      activeInput: stopPressed ? 'PRESS H · STOP SPRAY' : 'G + L-CLICK · SWEEP',
      hudCaption: stopPressed ? 'H: Shut off water spray cleanly' : 'G: Sweeps jet back and forth smoothly (F fires Pulse jet)',
    };
  }

  /* ==================== MODULE 04 SCENES (PATH ORDERS) ==================== */

  scenePathDraw(ctx, p) {
    this.drawBuilding(ctx, 290, 118, 128, 76, 'BUILDING');

    const fullPath = [
      { x: 140, y: 165 },
      { x: 248, y: 165 },
      { x: 268, y: 86 },
      { x: 446, y: 86 },
      { x: 472, y: 155 },
      { x: 565, y: 155 },
    ];

    const drawT = tbSmooth(tbSeg(p, 0.08, 0.56));
    const walkT = tbSmooth(tbSeg(p, 0.54, 0.92));

    const partial = [];
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const u = (i / steps) * drawT;
      partial.push(tbPolyPoint(fullPath, u));
    }
    if (partial.length >= 2) this.drawPathLine(ctx, partial);

    const sqPos = tbPolyPoint(fullPath, walkT);
    this.drawSquad(ctx, sqPos.x, sqPos.y, sqPos.angle, { squadType: 'shield', callsign: 'SHIELD 1' });

    if (p <= 0.62) {
      const tip = tbPolyPoint(fullPath, drawT);
      this.drawMouseCursor(ctx, tip.x, tip.y, p >= 0.08 ? 'left' : 'none', 0);
    }

    return {
      activeInput: 'L-DRAG PATH',
      hudCaption: 'Left-Drag along streets — route automatically avoids buildings',
    };
  }

  scenePathFormation(ctx, p) {
    const path = [
      { x: 140, y: 165 },
      { x: 350, y: 165 },
      { x: 565, y: 165 },
    ];
    this.drawPathLine(ctx, path);

    const menuOpen = p >= 0.14 && p <= 0.52;
    const assigned = p >= 0.42;
    const walkT = tbSmooth(tbSeg(p, 0.54, 0.92));
    const sqPos = tbPolyPoint(path, walkT);
    const morphWedge = assigned ? tbSeg(walkT, 0.46, 0.64) : 0;

    if (assigned) {
      this.drawWaypointBadge(ctx, 350, 165, '▲ WEDGE', '#38bdf8', '#081018');
    }

    this.drawSquad(ctx, sqPos.x, sqPos.y, 0, {
      squadType: 'shield',
      fromFormation: 'line',
      formation: 'wedge',
      morphT: morphWedge,
      callsign: 'SHIELD 1',
    });

    if (menuOpen) {
      this.drawMiniMenu(
        ctx,
        366,
        62,
        'WAYPOINT #2 ORDERS',
        [
          { label: '━━━ Line', key: 'Q' },
          { label: '▲ Wedge', key: 'W' },
          { label: '╱ Echelon-L', key: 'E' },
          { label: 'Set Facing', key: '' },
        ],
        p >= 0.32 ? 1 : -1
      );
      this.drawKeyCap(ctx, 560, 88, 'W', p >= 0.34 && p <= 0.48);
    }

    if (p < 0.22) {
      this.drawMouseCursor(ctx, 350, 165, p >= 0.12 ? 'right' : 'none', tbSeg(p, 0.12, 0.22));
    } else if (menuOpen && p < 0.48) {
      this.drawMouseCursor(ctx, 415, 118, p >= 0.34 ? 'left' : 'none', tbSeg(p, 0.34, 0.46));
    }

    return {
      activeInput: menuOpen ? 'R-CLICK PATH → W' : 'AUTO-FORM AT NODE',
      hudCaption: morphWedge > 0.2 ? 'Unit shifts to Wedge automatically on arrival' : 'Right-Click path to schedule a formation change',
    };
  }

  scenePathTool(ctx, p) {
    const path = [
      { x: 145, y: 175 },
      { x: 325, y: 175 },
    ];
    const target = { x: 520, y: 130 };
    this.drawPathLine(ctx, path, { color: '#fbbf24' });

    const menuOpen = p >= 0.14 && p <= 0.38;
    const aiming = p >= 0.38 && p <= 0.6;
    const locked = p >= 0.56;
    const walkT = tbSmooth(tbSeg(p, 0.6, 0.84));
    const deployed = p >= 0.84;

    if (aiming || locked) {
      const aimCurX = aiming ? tbLerp(360, target.x, tbSmooth(tbSeg(p, 0.38, 0.55))) : target.x;
      const aimCurY = aiming ? tbLerp(160, target.y, tbSmooth(tbSeg(p, 0.38, 0.55))) : target.y;
      ctx.save();
      ctx.strokeStyle = '#84cc16';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(325, 175);
      ctx.lineTo(aimCurX, aimCurY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(aimCurX, aimCurY, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (aiming) {
        this.drawMouseCursor(ctx, aimCurX, aimCurY, p >= 0.52 ? 'left' : 'none', tbSeg(p, 0.52, 0.6));
      }
    }

    if (locked) {
      this.drawWaypointBadge(ctx, 325, 175, 'CS GAS', '#84cc16', '#0b1506');
    }

    if (deployed) {
      const gr = 20 + tbSmooth(tbSeg(p, 0.84, 0.98)) * 34;
      ctx.save();
      ctx.fillStyle = 'rgba(132, 204, 22, 0.36)';
      ctx.beginPath();
      ctx.arc(target.x, target.y, gr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const pos = tbPolyPoint(path, walkT);
    this.drawSquad(ctx, pos.x, pos.y, 0, {
      squadType: 'grenadier',
      color: '#fbbf24',
      callsign: 'GUNNER 1',
    });

    if (menuOpen) {
      this.drawMiniMenu(
        ctx,
        342,
        74,
        'WAYPOINT ORDERS',
        [
          { label: 'Baton Rounds', key: 'F' },
          { label: 'CS Tear Gas', key: 'G' },
          { label: 'Flashbang', key: 'H' },
        ],
        p >= 0.26 ? 1 : -1
      );
    }
    if (p < 0.22) {
      this.drawMouseCursor(ctx, 325, 175, p >= 0.12 ? 'right' : 'none', tbSeg(p, 0.12, 0.22));
    }

    return {
      activeInput: aiming ? 'L-CLICK TARGET' : 'R-CLICK PATH → G',
      hudCaption: deployed ? 'CS Gas fires automatically upon arrival' : 'Queue tool on path, then click target location',
    };
  }

  /* ==================== MODULE 05 SCENES (EDITING PATHS) ==================== */

  sceneEditContinue(ctx, p) {
    const basePath = [
      { x: 140, y: 165 },
      { x: 340, y: 165 },
    ];
    const extPath = [
      { x: 340, y: 165 },
      { x: 545, y: 105 },
    ];

    this.drawPathLine(ctx, basePath, { color: '#38bdf8' });
    this.drawWaypointBadge(ctx, 340, 165, '▲ WEDGE', '#38bdf8', '#081018');

    const added = p >= 0.34;
    if (added) {
      const grow = tbSmooth(tbSeg(p, 0.34, 0.68));
      const tip = tbPolyPoint(extPath, grow);
      this.drawPathLine(ctx, [extPath[0], tip], { color: '#34d399' });
    }

    this.drawSquad(ctx, 140, 165, 0, { squadType: 'shield', callsign: 'SHIELD 1' });

    const curX = tbLerp(430, 545, tbSmooth(tbSeg(p, 0.05, 0.32)));
    const curY = tbLerp(160, 105, tbSmooth(tbSeg(p, 0.05, 0.32)));
    if (p <= 0.66) {
      this.drawMouseCursor(ctx, curX, curY, p >= 0.32 && p <= 0.46 ? 'left' : 'none', tbSeg(p, 0.32, 0.46));
    }

    return {
      activeInput: 'L-CLICK TO EXTEND',
      hudCaption: added ? 'Path extended — earlier waypoint orders stay intact' : 'Click ahead on map to continue existing path',
    };
  }

  sceneEditResetHere(ctx, p) {
    const keepPath = [
      { x: 135, y: 165 },
      { x: 345, y: 165 },
    ];
    const oldTail = [
      { x: 345, y: 165 },
      { x: 475, y: 100 },
      { x: 590, y: 100 },
    ];
    const newTail = [
      { x: 345, y: 165 },
      { x: 550, y: 215 },
    ];

    const menuOpen = p >= 0.16 && p <= 0.48;
    const trimmed = p >= 0.46;
    const redrawn = p >= 0.66;

    this.drawPathLine(ctx, keepPath, { color: '#38bdf8' });
    if (!trimmed) {
      this.drawPathLine(ctx, oldTail, { color: '#38bdf8', alpha: menuOpen ? 0.45 : 0.9 });
    }
    if (redrawn) {
      const tip = tbPolyPoint(newTail, tbSmooth(tbSeg(p, 0.66, 0.9)));
      this.drawPathLine(ctx, [newTail[0], tip], { color: '#34d399' });
    }

    this.drawSquad(ctx, 135, 165, 0, { squadType: 'shield', callsign: 'SHIELD 1' });

    if (menuOpen) {
      this.drawMiniMenu(
        ctx,
        362,
        125,
        'WAYPOINT #2',
        [
          { label: 'Reset Path Here', warn: true },
          { label: 'Clear Orders' },
          { label: 'Clear Path', danger: true },
        ],
        p >= 0.32 ? 0 : -1
      );
    }

    if (p < 0.24) {
      this.drawMouseCursor(ctx, 345, 165, p >= 0.14 ? 'right' : 'none', tbSeg(p, 0.14, 0.24));
    } else if (menuOpen && p < 0.46) {
      this.drawMouseCursor(ctx, 415, 160, p >= 0.34 ? 'left' : 'none', tbSeg(p, 0.34, 0.44));
    } else if (p >= 0.62) {
      const tip = tbPolyPoint(newTail, tbSmooth(tbSeg(p, 0.66, 0.9)));
      this.drawMouseCursor(ctx, tip.x, tip.y, 'left', tbSeg(p, 0.64, 0.74));
    }

    return {
      activeInput: 'R-CLICK → RESET HERE',
      hudCaption: redrawn
        ? 'Redraw the new ending without losing the opening plan'
        : trimmed
          ? 'Tail trimmed cleanly at waypoint'
          : 'Right-Click midway and pick Reset Path Here',
    };
  }

  sceneEditClear(ctx, p) {
    const path = [
      { x: 145, y: 165 },
      { x: 350, y: 165 },
      { x: 545, y: 165 },
    ];
    const phaseTwo = p >= 0.52;
    const ordersCleared = p >= 0.32;
    const pathCleared = p >= 0.8;

    if (!pathCleared) {
      this.drawPathLine(ctx, path, { color: '#38bdf8' });
    }
    if (!ordersCleared) {
      this.drawWaypointBadge(ctx, 350, 165, '▲ · 4s', '#38bdf8', '#081018');
    }

    this.drawSquad(ctx, 145, 165, 0, { squadType: 'shield', callsign: 'SHIELD 1' });

    if (!phaseTwo && p >= 0.12 && p <= 0.42) {
      this.drawMiniMenu(
        ctx,
        368,
        82,
        'WAYPOINT #2',
        [
          { label: 'Reset Path Here', warn: true },
          { label: 'Clear Orders' },
          { label: 'Clear Path', danger: true },
        ],
        p >= 0.24 ? 1 : -1
      );
      this.drawMouseCursor(ctx, 420, 140, p >= 0.26 ? 'left' : 'none', tbSeg(p, 0.26, 0.36));
    } else if (phaseTwo && p >= 0.6 && p <= 0.88) {
      this.drawMiniMenu(
        ctx,
        368,
        82,
        'WAYPOINT #2',
        [
          { label: 'Reset Path Here', warn: true },
          { label: 'Clear Orders' },
          { label: 'Clear Path', danger: true },
        ],
        p >= 0.72 ? 2 : -1
      );
      this.drawMouseCursor(ctx, 420, 162, p >= 0.74 ? 'left' : 'none', tbSeg(p, 0.74, 0.84));
    }

    return {
      activeInput: phaseTwo ? 'CLEAR PATH' : 'CLEAR ORDERS',
      hudCaption: pathCleared
        ? 'Clear Path removes the whole route and holds position'
        : ordersCleared
          ? 'Clear Orders strips node actions while keeping the path'
          : 'Right-Click node to clear orders or cancel path',
    };
  }

  /* ==================== MODULE 06 SCENES (GO-CODES & PAUSES) ==================== */

  sceneGoCodeSync(ctx, p) {
    const shPath = [{ x: 135, y: 118 }, { x: 295, y: 118 }, { x: 470, y: 118 }];
    const gnPath = [{ x: 135, y: 205 }, { x: 295, y: 205 }];

    this.drawPathLine(ctx, shPath, { color: '#38bdf8' });
    this.drawPathLine(ctx, gnPath, { color: '#fbbf24' });

    const triggered = p >= 0.56;
    const arriveT = tbSmooth(tbSeg(p, 0.04, 0.34));
    const pushT = tbSmooth(tbSeg(p, 0.58, 0.92));

    const shPos = triggered
      ? tbPolyPoint([shPath[1], shPath[2]], pushT)
      : tbPolyPoint([shPath[0], shPath[1]], arriveT);
    const gnPos = tbPolyPoint(gnPath, arriveT);

    if (!triggered) {
      this.drawWaypointBadge(ctx, 295, 118, arriveT >= 0.98 ? 'WAIT A' : 'GO-A', '#38bdf8', '#081018');
      this.drawWaypointBadge(ctx, 295, 205, arriveT >= 0.98 ? 'WAIT A' : 'GO-A', '#38bdf8', '#081018');
    }

    const crowd = [[500, 102], [522, 126], [505, 148], [534, 112]];
    for (const [cx, cy] of crowd) {
      this.drawProtester(ctx, cx + pushT * 65, cy, 'radicalised', { stunned: triggered && p < 0.85 });
    }

    if (triggered && p < 0.78) {
      const fp = tbSeg(p, 0.56, 0.78);
      ctx.save();
      ctx.fillStyle = `rgba(254, 240, 138, ${(1 - fp) * 0.55})`;
      ctx.beginPath();
      ctx.arc(510, 128, 14 + fp * 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    this.drawSquad(ctx, shPos.x, shPos.y, 0, {
      squadType: 'shield',
      fromFormation: 'line',
      formation: 'wedge',
      morphT: triggered ? tbSeg(p, 0.56, 0.72) : 0,
      callsign: 'SHIELD 1',
      scale: 0.78,
    });
    this.drawSquad(ctx, gnPos.x, gnPos.y, 0, {
      squadType: 'grenadier',
      color: '#fbbf24',
      callsign: 'GUNNER 1',
      scale: 0.82,
    });

    const waiting = arriveT >= 0.96 && !triggered;
    ctx.save();
    ctx.fillStyle = waiting ? 'rgba(56, 189, 248, 0.25)' : 'rgba(15, 20, 28, 0.88)';
    ctx.strokeStyle = waiting ? '#38bdf8' : 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(18, 242, 118, 28, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(34, 256, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#081018';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('A', 34, 256.5);
    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'left';
    ctx.fillText(waiting ? 'ALPHA  2' : 'ALPHA', 48, 256.5);
    ctx.restore();

    this.drawKeyCap(ctx, 162, 256, 'Z', p >= 0.52 && p <= 0.66, '#38bdf8');

    return {
      activeInput: triggered ? 'GO-CODE ALPHA [Z]' : 'HOLDING ON GO-A',
      hudCaption: triggered
        ? 'Both units execute simultaneously on Z!'
        : 'Squads hold at Go-A until Silver Control presses Z (or X / V)',
    };
  }

  sceneTimedPause(ctx, p) {
    const path = [{ x: 145, y: 160 }, { x: 345, y: 160 }, { x: 555, y: 160 }];
    this.drawPathLine(ctx, path, { color: '#34d399' });

    const leg1 = tbSmooth(tbSeg(p, 0.04, 0.28));
    const pauseT = tbSeg(p, 0.28, 0.72);
    const leg2 = tbSmooth(tbSeg(p, 0.72, 0.94));

    const pos =
      p < 0.28
        ? tbPolyPoint([path[0], path[1]], leg1)
        : p <= 0.72
          ? path[1]
          : tbPolyPoint([path[1], path[2]], leg2);

    const secsLeft = Math.max(0, Math.ceil((1 - pauseT) * 4));
    if (p < 0.72) {
      this.drawWaypointBadge(
        ctx,
        345,
        160,
        p >= 0.28 ? `⏱ ${secsLeft}s` : '⏱ 4s',
        '#f59e0b',
        '#140e04'
      );
    }

    if (p >= 0.28 && p <= 0.72) {
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(345, 160, 38, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(345, 160, 38, -Math.PI / 2, -Math.PI / 2 + (1 - pauseT) * Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    this.drawSquad(ctx, pos.x, pos.y, 0, {
      squadType: 'snatch',
      color: '#34d399',
      callsign: 'SNATCH 1',
    });

    return {
      activeInput: p >= 0.28 && p <= 0.72 ? `PAUSING · ${secsLeft}s` : 'TIMED PAUSE (4s)',
      hudCaption:
        p >= 0.72
          ? 'Pause complete — squad automatically resumes advance'
          : 'Right-Click node → pick 2s–10s to hold automatically',
    };
  }
}
