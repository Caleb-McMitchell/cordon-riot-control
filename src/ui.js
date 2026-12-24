import { FORMATIONS, CROWD_STATE, GO_CODES } from './constants.js';
import { MISSION_CATALOG, buildSandboxMission } from './maps.js';
import { canUseAbility, getWaitingGoCodeCounts, projectSquadToolsAtWaypoint } from './squads.js';

const STORAGE_KEY = 'cordon_best_stars_v1';
const OPTIONS_STORAGE_KEY = 'cordon_options_v1';

const MANUAL_PAGES = [
  {
    section: '01',
    ref: 'REF: PO-MOG // SECTION 1',
    level: 'FOUNDATION · PAGE 1 OF 6',
    shortTitle: 'Movement & Facing',
    shortSub: 'Basic unit control',
    title: 'Section 1 — Basic Movement & Facing Direction',
    lead: 'Silver Control directs Police Support Units across the street grid using mouse orders and tactical pause. Master unit selection, positioning, and facing before advancing into contested junctions.',
    clauses: [
      {
        num: '1.1',
        title: 'Selecting Units & Managing Tactical Time',
        body: 'Select any Police Support Unit by clicking its officers on the map, clicking its roster card along the bottom bar, or pressing <kbd>1</kbd>–<kbd>5</kbd>. Double-tap a unit key (or double-click its roster card) to centre the camera on that squad. Press <kbd>Space</kbd> at any time to enter <strong>Tactical Pause</strong>, issue calm orders, and press <kbd>Space</kbd> again to execute.',
      },
      {
        num: '1.2',
        title: 'Moving a Unit Across the Map',
        body: 'With a unit selected, <strong>Left-Click</strong> any clear stretch of roadway to send the squad there automatically, routing smoothly around buildings, bollards, and vehicles. Alternatively, hold and <strong>Left-Drag</strong> from the unit to sketch a curved route by hand. Pan the view with <kbd>Arrow Keys</kbd> or <kbd>Middle-Drag</kbd>, zoom with the <kbd>Scroll Wheel</kbd>, and press <kbd>C</kbd> to reset the camera.',
      },
      {
        num: '1.3',
        title: 'Setting & Changing Facing Direction',
        body: 'Direction matters: Shield units absorb missiles and push crowds most effectively through their front arc, and Water Cannons orient around their chassis.',
        bullets: [
          '<strong>Move &amp; Face:</strong> Hold <kbd>Right-Drag</kbd> (or <kbd>Shift + Left-Drag</kbd>) at your destination and drag outwards in the direction you want officers to face upon arrival.',
          '<strong>Turn on the Spot:</strong> Hold <kbd>Right-Drag</kbd> directly over the selected unit to pivot its shield wall without leaving its post.',
          '<strong>Menu Precision:</strong> <kbd>Right-Click</kbd> an idle unit and select <strong>Set Facing</strong>, then click on the street to lock an exact bearing.',
        ],
      },
    ],
    callout: '<strong>Operational Note:</strong> Never expose the flank or rear of a Shield line to stone-throwers or petrol bombs. Always confirm the blue directional chevrons face the crowd before releasing Tactical Pause.',
  },
  {
    section: '02',
    ref: 'REF: PO-MOG // SECTION 2',
    level: 'CORE TACTICS · PAGE 2 OF 6',
    shortTitle: 'Shield Formations',
    shortSub: 'Line, Wedge, Echelon & Box',
    title: 'Section 2 — Shield Unit Formations & Best Use',
    lead: 'Shield Support Units can adopt five public order formations via the bottom Formation panel or keys Q–T. Selecting the right geometry controls how a crowd compresses, splits, or channels towards dispersal exits.',
    clauses: [
      {
        num: '2.1',
        title: 'Switching Formations',
        body: 'Select any Shield unit (e.g. <strong>SHIELD 1</strong> or <strong>SHIELD 2</strong>) and press <kbd>Q</kbd>, <kbd>W</kbd>, <kbd>E</kbd>, <kbd>R</kbd>, or <kbd>T</kbd>—or click the matching formation button at the bottom of the screen. Officers reform smoothly whilst holding ground or advancing along a route.',
      },
      {
        num: '2.2',
        title: 'Formation Reference & Tactical Application',
        table: {
          headers: ['Formation', 'Key', 'Best Used When…'],
          rows: [
            ['<span class="manual-glyph">━━━</span> <strong>Line</strong>', '<kbd>Q</kbd>', 'Sealing a boulevard or building frontage, holding a steady cordon, and pushing crowds straight back evenly.'],
            ['<span class="manual-glyph">▲</span> <strong>Wedge</strong>', '<kbd>W</kbd>', 'Slicing into a dense crowd to split it apart or punching an entry corridor for a Snatch Squad to reach an instigator.'],
            ['<span class="manual-glyph">╲</span> <strong>Echelon Left</strong>', '<kbd>E</kbd>', 'Guiding protesters smoothly towards left-hand side streets and dispersal exits without trapping them against walls.'],
            ['<span class="manual-glyph">╱</span> <strong>Echelon Right</strong>', '<kbd>R</kbd>', 'Funnelling a crowd towards right-hand exits or peeling rioters away from civic frontages and bottlenecks.'],
            ['<span class="manual-glyph">▣</span> <strong>Box</strong>', '<kbd>T</kbd>', 'Holding an exposed junction or defending against encirclement—provides 360° protection immune to flanking.'],
          ],
        },
      },
    ],
    callout: '<strong>Proportionality Guidance:</strong> Use angled Echelons to leave crowds a visible exit route. Trapping peaceful protesters with nowhere to disperse increases agitation and risks unnecessary escalation.',
  },
  {
    section: '03',
    ref: 'REF: PO-MOG // SECTION 3',
    level: 'UNIT CAPABILITIES · PAGE 3 OF 6',
    shortTitle: 'Tactical Tools',
    shortSub: 'Specialist unit actions',
    title: 'Section 3 — Deploying Unit Tactical Tools',
    lead: 'Each Police Support Unit carries specialised tools accessed from the bottom Tactical Tools panel or hotkeys F, G, and H. Instant tools engage immediately; aimed tools display a targeting overlay on the map.',
    clauses: [
      {
        num: '3.1',
        title: 'Activating & Cancelling Tools',
        body: 'Press <kbd>F</kbd>, <kbd>G</kbd>, or <kbd>H</kbd> (or click a tool button) for the selected squad. If the tool requires an aim point or arc, <strong>Left-Click</strong> on the map to deploy it, or press <kbd>Right-Click</kbd> / <kbd>Esc</kbd> to stand down without firing.',
      },
      {
        num: '3.2',
        title: 'Authorised Unit Equipment',
        table: {
          headers: ['Unit Type', 'Tools &amp; Hotkeys', 'Effect &amp; Caution'],
          rows: [
            ['<strong>Shield Unit</strong>', '<kbd>F</kbd> Closed Cordon<br/><kbd>G</kbd> Baton Charge<br/><kbd>H</kbd> Demonstrate Force', '<strong>Closed Cordon</strong> boosts forward push force. <strong>Baton Charge</strong> lowers defence to disperse radicalised rioters—hitting peaceful or agitated protesters escalates them. <strong>Demonstrate Force</strong> halts the unit to drum batons on shields, deterring peaceful/agitated crowds and halting melee attacks.'],
            ['<strong>Snatch Squad</strong>', '<kbd>F</kbd> Arrest Instigator<br/><kbd>G</kbd> Sprint Dash', 'Aim <strong>Arrest</strong> onto a highlighted instigator to dash in and detain them. Use <strong>Sprint Dash</strong> to withdraw rapidly behind a Shield cordon.'],
            ['<strong>Gunner Team</strong>', '<kbd>F</kbd> Baton Rounds<br/><kbd>G</kbd> CS Tear Gas<br/><kbd>H</kbd> Flashbang', '<strong>Baton Rounds</strong> fire along an aimed arc—routing rioters and stunning instigators, but radicalising peaceful/agitated protesters and costing public opinion. <strong>CS Gas</strong> denies ground; <strong>Flashbang</strong> briefly stuns nearby protesters.'],
            ['<strong>Water Cannon</strong>', '<kbd>F</kbd> Pulse<br/><kbd>G</kbd> Sweep<br/><kbd>H</kbd> Stop Spray', '<strong>Pulse</strong> projects a long-range jet; <strong>Sweep</strong> oscillates across a chosen arc to deter passage. The turret slews smoothly to each new aim point. Press <kbd>H</kbd> (<strong>Stop Spray</strong>) whilst spraying to shut off the cannon.'],
          ],
        },
      },
    ],
    callout: '<strong>Command Restraint:</strong> Gold monitors public opinion continuously. Reserve Baton Rounds, Baton Charges, and CS Gas for active rioters—never deploy high-force tools into calm crowds.',
  },
  {
    section: '04',
    ref: 'REF: PO-MOG // SECTION 4',
    level: 'TACTICAL PLANNING · PAGE 4 OF 6',
    shortTitle: 'Path Planning',
    shortSub: 'Formations & tools on paths',
    title: 'Section 4 — Drawing Paths & Scheduling Waypoint Orders',
    lead: 'Rather than micromanaging every turn in real time, Silver Control can draw full routes and attach formation changes, facing locks, and tactical tools directly to points along a unit\'s path.',
    clauses: [
      {
        num: '4.1',
        title: 'Drawing an Obstacle-Aware Path',
        body: 'Pause with <kbd>Space</kbd> (or draw live), select a unit, and <strong>Left-Drag</strong> along the streets you want it to travel. The pathing engine automatically routes smoothly around buildings and kerbs so impossible routes through solid obstacles are never drawn.',
      },
      {
        num: '4.2',
        title: 'Adding Formations & Facing Along the Route',
        body: '<strong>Right-Click</strong> any point on a drawn path—or directly on an idle unit—to open the <strong>Waypoint Orders Menu</strong>. Click a formation (or press <kbd>Q</kbd>–<kbd>T</kbd>) to schedule a formation switch upon reaching that node, or choose <strong>Set Facing</strong> to dictate where shields point at that stage of the advance.',
      },
      {
        num: '4.3',
        title: 'Scheduling Tactical Tools & Checking Cooldowns',
        body: 'Inside the same right-click menu, select any tactical tool (or press <kbd>F</kbd> / <kbd>G</kbd> / <kbd>H</kbd>) to fire it automatically when the unit reaches that waypoint.',
        bullets: [
          '<strong>Aimed Waypoint Tools:</strong> Choosing CS Tear Gas, Flashbang, Baton Rounds, Arrest, or Water Cannon Pulse/Sweep opens an aim line from that waypoint so you can place the exact target point or arc in advance.',
          '<strong>Projected Cooldown Readout:</strong> The menu calculates each waypoint\'s estimated arrival time (<strong>ETA</strong>). Tools still on cooldown or out of ammunition at that moment are greyed out—right-click further down the path where cooldown will have finished to schedule them again.',
        ],
      },
    ],
    callout: '<strong>Shortcut Parity:</strong> Every real-time key (<kbd>Q</kbd>–<kbd>T</kbd>, <kbd>F</kbd>–<kbd>H</kbd>, <kbd>Z</kbd>/<kbd>X</kbd>/<kbd>V</kbd>) works straight inside the right-click Waypoint Orders Menu whilst it is open.',
  },
  {
    section: '05',
    ref: 'REF: PO-MOG // SECTION 5',
    level: 'PLAN REFINEMENT · PAGE 5 OF 6',
    shortTitle: 'Editing Paths',
    shortSub: 'Extend, reset & clear orders',
    title: 'Section 5 — Editing, Trimming & Clearing Planned Paths',
    lead: 'Public order situations evolve rapidly. Use these path-editing controls to extend an existing advance, change how a route finishes without starting over, or strip orders cleanly.',
    clauses: [
      {
        num: '5.1',
        title: 'Continuing & Extending an Existing Path',
        body: 'When a unit already has a planned path, <strong>Left-Click</strong> or <strong>Left-Drag</strong> elsewhere on the map to continue the existing route onwards from its current endpoint. Earlier waypoints and scheduled orders are preserved intact.',
      },
      {
        num: '5.2',
        title: 'Reset Path Here (Trimming the Final Leg)',
        body: 'If you like the opening half of a plan but need to change how it ends, <strong>Right-Click</strong> the point along the route where you wish to branch off and select <strong>Reset Path Here</strong>. Every waypoint beyond that spot is removed whilst keeping everything before it—ready for you to draw the new finish.',
      },
      {
        num: '5.3',
        title: 'Clearing Orders vs. Clearing the Whole Path',
        bullets: [
          '<strong>Clear Orders:</strong> Removes scheduled formations, tactical tools, facing overrides, timed pauses, and Go-Codes from that single waypoint whilst leaving the unit\'s movement route untouched.',
          '<strong>Clear Path:</strong> Cancels the unit\'s entire remaining route immediately and instructs the squad to hold its present position.',
        ],
      },
    ],
    callout: '<strong>In-Place Orders Preserved:</strong> If you right-click an idle unit to queue a starting formation or tool (Waypoint #1) and then draw a path afterwards, those opening orders are retained automatically at the start of the route.',
  },
  {
    section: '06',
    ref: 'REF: PO-MOG // SECTION 6',
    level: 'ADVANCED COMMAND · PAGE 6 OF 6',
    shortTitle: 'Go-Codes & Pauses',
    shortSub: 'Synchronised manoeuvres',
    title: 'Section 6 — Go-Codes & Timed Pauses',
    lead: 'Complex public order clearances depend on timing. Combine Go-Codes for manual multi-squad synchronisation with Timed Pauses for automated holds along a route.',
    clauses: [
      {
        num: '6.1',
        title: 'Setting & Executing Go-Codes (Alpha, Bravo, Charlie)',
        body: '<strong>Right-Click</strong> any waypoint (or an idle unit) and select <strong>Go-A</strong>, <strong>Go-B</strong>, or <strong>Go-C</strong> (or press <kbd>Z</kbd>, <kbd>X</kbd>, or <kbd>V</kbd> whilst the menu is open). When a unit reaches that node, it holds position and reports ready on the bottom-left <strong>GO-CODES</strong> bar.',
        bullets: [
          'Press <kbd>Z</kbd> (or click <strong>ALPHA</strong>) to release every squad waiting on <strong>Go-A</strong> simultaneously.',
          'Press <kbd>X</kbd> (<strong>BRAVO</strong>) and <kbd>V</kbd> (<strong>CHARLIE</strong>) for subsequent phases of your operation.',
          'The numeric badge on each Go-Code button shows how many Police Support Units are currently in position and awaiting your signal.',
        ],
      },
      {
        num: '6.2',
        title: 'Using Timed Pauses',
        body: 'In the Waypoint Orders Menu, choose a <strong>Pause</strong> duration (<kbd>2s</kbd>, <kbd>4s</kbd>, <kbd>6s</kbd>, or <kbd>10s</kbd>). Upon arriving at that waypoint, the unit automatically halts for the specified seconds before resuming its path—no manual trigger needed. Select <strong>None</strong> to remove a pause.',
      },
      {
        num: '6.3',
        title: 'Example Synchronised Cordon Manoeuvre',
        body: 'Position <strong>SHIELD 1</strong> in Wedge formation holding on <strong>Go-A</strong> outside a riotous cluster, queue <strong>GUNNER 1</strong> to launch a Flashbang on <strong>Go-A</strong>, and place <strong>SNATCH 1</strong> with a <strong>2s Pause</strong> behind them. Press <kbd>Z</kbd>: the stun detonates, the Wedge parts the crowd, and two seconds later the Snatch Squad sprints straight through to detain the instigator.',
      },
    ],
    callout: '<strong>Silver Control Principle:</strong> Pause frequently (<kbd>Space</kbd>), coordinate multiple units with Go-Codes, and adjust the top-right speed slider (<kbd>0.5×</kbd>–<kbd>2.0×</kbd>) whenever a street turns volatile.',
  },
];

export class TacticalUI {
  constructor(engine) {
    this.engine = engine;
    this.bestStars = this.loadBestStars();
    this.currentMission = null;
    this.hasLaunchedDeployment = false;
    this.manualPageIndex = 0;
    this.radioCounter = 0;
    this.wpMenuState = null;

    this.els = {
      missionName: document.getElementById('hud-mission-name'),
      missionTimer: document.getElementById('hud-mission-timer'),
      valDispersed: document.getElementById('val-dispersed'),
      barDispersed: document.getElementById('bar-dispersed'),
      valOpinion: document.getElementById('val-opinion'),
      barOpinion: document.getElementById('bar-opinion'),
      valEscalation: document.getElementById('val-escalation'),
      barEscalation: document.getElementById('bar-escalation'),
      valInstigators: document.getElementById('val-instigators'),
      valOfficers: document.getElementById('val-officers'),

      btnMissions: document.getElementById('btn-missions'),
      btnMissionsMainMenu: document.getElementById('btn-missions-main-menu'),
      btnCloseMissions: document.getElementById('btn-close-missions'),
      btnPause: document.getElementById('btn-pause'),
      pauseIcon: document.getElementById('pause-icon'),
      pauseLabel: document.getElementById('pause-label'),
      btnSpeedReset: document.getElementById('btn-speed-reset'),
      speedSlider: document.getElementById('speed-slider'),
      btnRestart: document.getElementById('btn-restart'),
      btnMute: document.getElementById('btn-mute'),
      volSlider: document.getElementById('vol-slider'),
      btnHelp: document.getElementById('btn-help'),

      pauseBanner: document.getElementById('pause-banner'),
      targetBanner: document.getElementById('target-banner'),
      targetBannerText: document.getElementById('target-banner-text'),
      radioFeed: document.getElementById('radio-feed'),
      objectiveList: document.getElementById('objective-list'),
      gocodeBar: document.getElementById('gocode-bar'),
      waypointMenu: document.getElementById('waypoint-menu'),

      squadRoster: document.getElementById('squad-roster'),
      formationPanel: document.getElementById('formation-panel'),
      formationButtons: document.getElementById('formation-buttons'),
      abilityButtons: document.getElementById('ability-buttons'),

      mainMenu: document.getElementById('main-menu'),
      btnMenuResume: document.getElementById('btn-menu-resume'),
      btnMenuSingle: document.getElementById('btn-menu-single'),
      btnMenuOperations: document.getElementById('btn-menu-operations'),
      btnMenuManual: document.getElementById('btn-menu-manual'),
      btnMenuOptions: document.getElementById('btn-menu-options'),

      modalMissions: document.getElementById('modal-missions'),
      missionCards: document.getElementById('mission-cards'),
      sandboxConfig: document.getElementById('sandbox-config'),
      btnSandboxBack: document.getElementById('btn-sandbox-back'),
      btnLaunchSandbox: document.getElementById('btn-launch-sandbox'),

      modalOperations: document.getElementById('modal-operations'),
      btnCloseOperations: document.getElementById('btn-close-operations'),
      btnOpsBack: document.getElementById('btn-ops-back'),
      btnOpsSingle: document.getElementById('btn-ops-single'),

      modalManual: document.getElementById('modal-manual'),
      manualTocList: document.getElementById('manual-toc-list'),
      manualPage: document.getElementById('manual-page'),
      btnManualPrev: document.getElementById('btn-manual-prev'),
      manualPageIndicator: document.getElementById('manual-page-indicator'),
      btnManualNext: document.getElementById('btn-manual-next'),
      btnCloseManual: document.getElementById('btn-close-manual'),

      modalOptions: document.getElementById('modal-options'),
      optVolSlider: document.getElementById('opt-vol-slider'),
      optVolVal: document.getElementById('opt-vol-val'),
      optBtnMute: document.getElementById('opt-btn-mute'),
      optBtnTest: document.getElementById('opt-btn-test'),
      btnCloseOptions: document.getElementById('btn-close-options'),
      btnOptionsDone: document.getElementById('btn-options-done'),

      modalDebrief: document.getElementById('modal-debrief'),
      debriefKicker: document.getElementById('debrief-kicker'),
      debriefTitle: document.getElementById('debrief-title'),
      debriefStars: document.getElementById('debrief-stars'),
      debriefSummary: document.getElementById('debrief-summary'),
      debriefStats: document.getElementById('debrief-stats'),
      btnDebriefRetry: document.getElementById('btn-debrief-retry'),
      btnDebriefNext: document.getElementById('btn-debrief-next'),
      btnDebriefMenu: document.getElementById('btn-debrief-menu'),
      btnDebriefMain: document.getElementById('btn-debrief-main'),

      btnZoomIn: document.getElementById('btn-zoom-in'),
      btnZoomOut: document.getElementById('btn-zoom-out'),
      btnCamReset: document.getElementById('btn-cam-reset'),
    };

    this.loadAudioPreferences();
    this.bindEvents();
    this.renderMissionCatalog();
    this.renderManualToc();
    this.renderManualPage(0);
    this.syncAudioControls();
  }

  loadBestStars() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  }

  saveBestStar(missionId, stars) {
    if (!missionId || missionId === 'sandbox') return;
    if ((this.bestStars[missionId] || 0) < stars) {
      this.bestStars[missionId] = stars;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.bestStars));
      } catch {
        // Ignore storage errors
      }
      this.renderMissionCatalog();
    }
  }

  loadAudioPreferences() {
    try {
      const saved = JSON.parse(localStorage.getItem(OPTIONS_STORAGE_KEY) || '{}');
      if (typeof saved.volume === 'number' && !Number.isNaN(saved.volume)) {
        this.engine.audio.volume = Math.max(0, Math.min(1, saved.volume));
      }
      if (typeof saved.muted === 'boolean') {
        this.engine.audio.muted = saved.muted;
      }
    } catch {
      // Ignore storage errors
    }
  }

  saveAudioPreferences() {
    try {
      localStorage.setItem(
        OPTIONS_STORAGE_KEY,
        JSON.stringify({
          volume: this.engine.audio.volume,
          muted: this.engine.audio.muted,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  syncAudioControls() {
    const pct = Math.round(this.engine.audio.volume * 100);
    const effectivelyMuted = this.engine.audio.muted || pct <= 0;

    if (this.els.volSlider) this.els.volSlider.value = String(pct);
    if (this.els.btnMute) this.els.btnMute.textContent = effectivelyMuted ? '🔇' : '🔊';
    if (this.els.optVolSlider) this.els.optVolSlider.value = String(pct);
    if (this.els.optVolVal) this.els.optVolVal.textContent = `${pct}%`;
    if (this.els.optBtnMute) {
      this.els.optBtnMute.textContent = effectivelyMuted ? '🔇 Muted' : '🔊 Sound On';
    }
  }

  applyVolumePercent(pct) {
    const clamped = Math.max(0, Math.min(100, pct));
    this.engine.audio.unlock();
    this.engine.audio.setVolume(clamped / 100);
    this.saveAudioPreferences();
    this.syncAudioControls();
  }

  toggleAudioMute() {
    this.engine.audio.unlock();
    this.engine.audio.toggleMute();
    this.saveAudioPreferences();
    this.syncAudioControls();
  }

  bindEvents() {
    this.els.btnPause.addEventListener('click', () => this.engine.togglePause());
    if (this.els.btnSpeedReset) {
      this.els.btnSpeedReset.addEventListener('click', () => {
        this.engine.setSpeed(1.0);
        this.engine.audio.playSelect();
        this.els.btnSpeedReset.blur();
      });
    }
    if (this.els.speedSlider) {
      this.els.speedSlider.addEventListener('input', () => {
        this.engine.setSpeed(parseFloat(this.els.speedSlider.value));
      });
      this.els.speedSlider.addEventListener('change', () => {
        this.els.speedSlider.blur();
      });
    }
    this.els.btnRestart.addEventListener('click', () => {
      if (this.currentMission) {
        this.els.modalDebrief.classList.add('hidden');
        this.launchMission(this.currentMission);
      }
    });
    this.els.btnMute.addEventListener('click', () => this.toggleAudioMute());

    if (this.els.volSlider) {
      this.els.volSlider.addEventListener('input', () => {
        this.applyVolumePercent(parseInt(this.els.volSlider.value, 10));
      });
    }

    // Main Menu navigation
    if (this.els.btnMenuResume) {
      this.els.btnMenuResume.addEventListener('click', () => this.resumeActiveDeployment());
    }
    if (this.els.btnMenuSingle) {
      this.els.btnMenuSingle.addEventListener('click', () => this.openMissionMenu(false));
    }
    if (this.els.btnMenuOperations) {
      this.els.btnMenuOperations.addEventListener('click', () => this.openOperationsModal());
    }
    if (this.els.btnMenuManual) {
      this.els.btnMenuManual.addEventListener('click', () => this.openManualModal(0));
    }
    if (this.els.btnMenuOptions) {
      this.els.btnMenuOptions.addEventListener('click', () => this.openOptionsModal());
    }

    // Mission Select / Single Deployment modal
    this.els.btnMissions.addEventListener('click', () => this.openMissionMenu(true));
    if (this.els.btnMissionsMainMenu) {
      this.els.btnMissionsMainMenu.addEventListener('click', () => this.openMainMenu());
    }
    this.els.btnCloseMissions.addEventListener('click', () => {
      this.els.modalMissions.classList.add('hidden');
    });

    // Operations placeholder modal
    if (this.els.btnCloseOperations) {
      this.els.btnCloseOperations.addEventListener('click', () => {
        this.els.modalOperations.classList.add('hidden');
      });
    }
    if (this.els.btnOpsBack) {
      this.els.btnOpsBack.addEventListener('click', () => {
        this.els.modalOperations.classList.add('hidden');
      });
    }
    if (this.els.btnOpsSingle) {
      this.els.btnOpsSingle.addEventListener('click', () => {
        this.els.modalOperations.classList.add('hidden');
        this.openMissionMenu(false);
      });
    }

    // Manual of Guidance modal (accessible from Main Menu and in-game ? button)
    this.els.btnHelp.addEventListener('click', () => this.openManualModal(this.manualPageIndex));
    if (this.els.btnCloseManual) {
      this.els.btnCloseManual.addEventListener('click', () => {
        this.els.modalManual.classList.add('hidden');
      });
    }
    if (this.els.btnManualPrev) {
      this.els.btnManualPrev.addEventListener('click', () => {
        this.renderManualPage(this.manualPageIndex - 1);
      });
    }
    if (this.els.btnManualNext) {
      this.els.btnManualNext.addEventListener('click', () => {
        this.renderManualPage(this.manualPageIndex + 1);
      });
    }

    // Options modal
    if (this.els.optVolSlider) {
      this.els.optVolSlider.addEventListener('input', () => {
        this.applyVolumePercent(parseInt(this.els.optVolSlider.value, 10));
      });
    }
    if (this.els.optBtnMute) {
      this.els.optBtnMute.addEventListener('click', () => this.toggleAudioMute());
    }
    if (this.els.optBtnTest) {
      this.els.optBtnTest.addEventListener('click', () => {
        this.engine.audio.unlock();
        this.engine.audio.playRadioConfirm();
      });
    }
    if (this.els.btnCloseOptions) {
      this.els.btnCloseOptions.addEventListener('click', () => {
        this.els.modalOptions.classList.add('hidden');
      });
    }
    if (this.els.btnOptionsDone) {
      this.els.btnOptionsDone.addEventListener('click', () => {
        this.els.modalOptions.classList.add('hidden');
      });
    }

    this.els.btnZoomIn.addEventListener('click', () => this.engine.zoomBy(1.18));
    this.els.btnZoomOut.addEventListener('click', () => this.engine.zoomBy(0.84));
    this.els.btnCamReset.addEventListener('click', () => this.engine.resetCamera());

    // Formation buttons
    this.els.formationButtons.querySelectorAll('.tac-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.engine.setFormation(btn.dataset.formation);
      });
    });

    // Go-Code buttons (Alpha / Bravo / Charlie)
    if (this.els.gocodeBar) {
      this.els.gocodeBar.querySelectorAll('.gocode-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.engine.fireGoCode(btn.dataset.gocode);
        });
      });
    }

    // Sandbox sliders live readouts
    const sliderBindings = [
      ['sb-crowd', 'sb-crowd-val', (v) => v],
      ['sb-rioter', 'sb-rioter-val', (v) => `${v}%`],
      ['sb-instigator', 'sb-instigator-val', (v) => v],
      ['sb-shield', 'sb-shield-val', (v) => v],
      ['sb-snatch', 'sb-snatch-val', (v) => v],
      ['sb-grenadier', 'sb-grenadier-val', (v) => v],
      ['sb-water', 'sb-water-val', (v) => v],
    ];
    for (const [inputId, outId, fmt] of sliderBindings) {
      const inp = document.getElementById(inputId);
      const out = document.getElementById(outId);
      inp.addEventListener('input', () => {
        out.textContent = fmt(inp.value);
      });
    }

    this.els.btnSandboxBack.addEventListener('click', () => {
      this.els.sandboxConfig.classList.add('hidden');
      this.els.missionCards.classList.remove('hidden');
    });

    this.els.btnLaunchSandbox.addEventListener('click', () => {
      const cfg = {
        mapId: document.getElementById('sb-map').value,
        timeOfDay: document.getElementById('sb-tod')?.value || 'day',
        crowdTotal: parseInt(document.getElementById('sb-crowd').value, 10),
        rioterRatio: parseInt(document.getElementById('sb-rioter').value, 10) / 100,
        instigators: parseInt(document.getElementById('sb-instigator').value, 10),
        shieldCount: parseInt(document.getElementById('sb-shield').value, 10),
        snatchCount: parseInt(document.getElementById('sb-snatch').value, 10),
        grenadierCount: parseInt(document.getElementById('sb-grenadier').value, 10),
        waterCount: parseInt(document.getElementById('sb-water').value, 10),
      };
      const mission = buildSandboxMission(cfg);
      this.launchMission(mission);
    });

    // Debrief buttons
    this.els.btnDebriefRetry.addEventListener('click', () => {
      this.els.modalDebrief.classList.add('hidden');
      if (this.currentMission) this.launchMission(this.currentMission);
    });
    this.els.btnDebriefMenu.addEventListener('click', () => {
      this.els.modalDebrief.classList.add('hidden');
      this.openMissionMenu(false);
    });
    if (this.els.btnDebriefMain) {
      this.els.btnDebriefMain.addEventListener('click', () => {
        this.els.modalDebrief.classList.add('hidden');
        this.openMainMenu();
      });
    }
    this.els.btnDebriefNext.addEventListener('click', () => {
      this.els.modalDebrief.classList.add('hidden');
      const idx = MISSION_CATALOG.findIndex((m) => m.id === this.currentMission?.id);
      if (idx >= 0 && idx + 1 < MISSION_CATALOG.length) {
        this.launchMission(MISSION_CATALOG[idx + 1]);
      } else {
        this.openMissionMenu(false);
      }
    });
  }

  openMainMenu() {
    this.closeWaypointMenu(false);
    this.els.modalMissions.classList.add('hidden');
    this.els.modalOperations.classList.add('hidden');
    this.els.modalManual.classList.add('hidden');
    this.els.modalOptions.classList.add('hidden');
    this.els.modalDebrief.classList.add('hidden');

    const canResume = this.hasLaunchedDeployment && this.engine.state && !this.engine.state.outcome;
    if (this.els.btnMenuResume) {
      this.els.btnMenuResume.classList.toggle('hidden', !canResume);
    }
    this.els.mainMenu.classList.remove('hidden');

    if (this.engine.state && !this.engine.state.paused) {
      this.engine.togglePause();
    }
  }

  resumeActiveDeployment() {
    if (!this.hasLaunchedDeployment || !this.engine.state || this.engine.state.outcome) return;
    this.els.mainMenu.classList.add('hidden');
  }

  openMissionMenu(canReturn) {
    this.closeWaypointMenu(false);
    this.renderMissionCatalog();
    this.els.sandboxConfig.classList.add('hidden');
    this.els.missionCards.classList.remove('hidden');
    const showReturnClose = canReturn && this.hasLaunchedDeployment && !this.engine.state?.outcome;
    this.els.btnCloseMissions.classList.toggle('hidden', !showReturnClose);
    this.els.modalMissions.classList.remove('hidden');
    if (this.engine.state && !this.engine.state.paused) {
      this.engine.togglePause();
    }
  }

  openOperationsModal() {
    this.closeWaypointMenu(false);
    this.els.modalOperations.classList.remove('hidden');
  }

  openManualModal(pageIndex = 0) {
    this.closeWaypointMenu(false);
    this.renderManualPage(pageIndex);
    this.els.modalManual.classList.remove('hidden');
    if (this.engine.state && !this.engine.state.paused) {
      this.engine.togglePause();
    }
  }

  openOptionsModal() {
    this.closeWaypointMenu(false);
    this.syncAudioControls();
    this.els.modalOptions.classList.remove('hidden');
    if (this.engine.state && !this.engine.state.paused) {
      this.engine.togglePause();
    }
  }

  renderManualToc() {
    const list = this.els.manualTocList;
    if (!list) return;
    list.innerHTML = '';
    MANUAL_PAGES.forEach((page, idx) => {
      const btn = document.createElement('button');
      btn.className = 'manual-toc-item';
      btn.dataset.pageIndex = String(idx);
      btn.innerHTML = `
        <span class="manual-toc-num">${page.section}</span>
        <span>
          <span class="manual-toc-label">${page.shortTitle}</span>
          <span class="manual-toc-sub">${page.shortSub}</span>
        </span>
      `;
      btn.addEventListener('click', () => this.renderManualPage(idx));
      list.appendChild(btn);
    });
  }

  renderManualPage(index) {
    const clamped = Math.max(0, Math.min(MANUAL_PAGES.length - 1, index));
    this.manualPageIndex = clamped;
    const page = MANUAL_PAGES[clamped];

    const clausesHtml = page.clauses
      .map((c) => {
        const bodyHtml = c.body ? `<p>${c.body}</p>` : '';
        const bulletsHtml = c.bullets
          ? `<ul>${c.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`
          : '';
        const tableHtml = c.table
          ? `<table class="manual-table">
              <thead><tr>${c.table.headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
              <tbody>${c.table.rows
                .map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join('')}</tr>`)
                .join('')}</tbody>
            </table>`
          : '';
        return `
          <section class="manual-clause">
            <div class="manual-clause-head">
              <span class="manual-clause-num">${c.num}</span>
              <h4 class="manual-clause-title">${c.title}</h4>
            </div>
            ${bodyHtml}
            ${bulletsHtml}
            ${tableHtml}
          </section>
        `;
      })
      .join('');

    if (this.els.manualPage) {
      this.els.manualPage.innerHTML = `
        <div class="manual-doc-meta">
          <span>${page.ref}</span>
          <span class="manual-difficulty">${page.level}</span>
        </div>
        <h3 class="manual-sec-title">${page.title}</h3>
        <p class="manual-sec-lead">${page.lead}</p>
        <div class="manual-clauses">${clausesHtml}</div>
        ${page.callout ? `<div class="manual-callout">${page.callout}</div>` : ''}
      `;
      this.els.manualPage.scrollTop = 0;
    }

    if (this.els.manualTocList) {
      this.els.manualTocList.querySelectorAll('.manual-toc-item').forEach((item) => {
        item.classList.toggle('active', parseInt(item.dataset.pageIndex, 10) === clamped);
      });
    }

    if (this.els.manualPageIndicator) {
      this.els.manualPageIndicator.textContent = `Page ${clamped + 1} of ${MANUAL_PAGES.length}`;
    }
    if (this.els.btnManualPrev) {
      this.els.btnManualPrev.disabled = clamped === 0;
    }
    if (this.els.btnManualNext) {
      this.els.btnManualNext.disabled = clamped === MANUAL_PAGES.length - 1;
    }
  }

  handleOverlayKey(code) {
    if (this.els.modalManual && !this.els.modalManual.classList.contains('hidden')) {
      if (code === 'Escape') {
        this.els.modalManual.classList.add('hidden');
      } else if (code === 'ArrowRight' || code === 'PageDown') {
        this.renderManualPage(this.manualPageIndex + 1);
      } else if (code === 'ArrowLeft' || code === 'PageUp') {
        this.renderManualPage(this.manualPageIndex - 1);
      }
      return true;
    }

    if (this.els.modalOptions && !this.els.modalOptions.classList.contains('hidden')) {
      if (code === 'Escape') {
        this.els.modalOptions.classList.add('hidden');
      }
      return true;
    }

    if (this.els.modalOperations && !this.els.modalOperations.classList.contains('hidden')) {
      if (code === 'Escape') {
        this.els.modalOperations.classList.add('hidden');
      }
      return true;
    }

    if (this.els.modalMissions && !this.els.modalMissions.classList.contains('hidden')) {
      if (code === 'Escape') {
        if (!this.els.sandboxConfig.classList.contains('hidden')) {
          this.els.sandboxConfig.classList.add('hidden');
          this.els.missionCards.classList.remove('hidden');
        } else if (
          !this.els.mainMenu.classList.contains('hidden') ||
          !this.els.btnCloseMissions.classList.contains('hidden')
        ) {
          this.els.modalMissions.classList.add('hidden');
        }
      }
      return true;
    }

    if (this.els.modalDebrief && !this.els.modalDebrief.classList.contains('hidden')) {
      return true;
    }

    if (this.els.mainMenu && !this.els.mainMenu.classList.contains('hidden')) {
      if (code === 'Escape' && this.hasLaunchedDeployment && !this.engine.state?.outcome) {
        this.resumeActiveDeployment();
      }
      return true;
    }

    return false;
  }

  getIntelTier(intelLevel) {
    if (intelLevel >= 75) return { label: 'HIGH', cls: 'intel-high' };
    if (intelLevel >= 45) return { label: 'MODERATE', cls: 'intel-mod' };
    if (intelLevel >= 20) return { label: 'LOW', cls: 'intel-low' };
    return { label: 'MINIMAL', cls: 'intel-none' };
  }

  formatCrowdIntel(crowdConfig, intelLevel) {
    const tier = this.getIntelTier(intelLevel);
    const total = crowdConfig.total;
    const riotPct = Math.round(crowdConfig.rioterRatio * 100);
    const inst = crowdConfig.instigators;

    if (intelLevel < 20) {
      return {
        tier,
        crowd: '?',
        rioting: '?',
        instigators: '?',
        unknown: true,
      };
    }

    if (intelLevel >= 75) {
      return {
        tier,
        crowd: `${total}`,
        rioting: `${riotPct}%`,
        instigators: `${inst}`,
        unknown: false,
      };
    }

    // Ranges widen smoothly as Gold intel drops from 74 down to 20
    const t = Math.max(0, Math.min(1, (75 - intelLevel) / 55));

    const crowdSpread = Math.max(10, Math.round((total * (0.12 + t * 0.36)) / 5) * 5);
    const crowdMin = Math.max(10, Math.floor((total - crowdSpread * 0.85) / 5) * 5);
    const crowdMax = Math.ceil((total + crowdSpread * 1.15) / 5) * 5;

    const pctSpread = Math.max(5, Math.round((7 + t * 21) / 5) * 5);
    const pctMin = Math.max(5, Math.floor((riotPct - pctSpread * 0.9) / 5) * 5);
    const pctMax = Math.min(95, Math.ceil((riotPct + pctSpread * 1.1) / 5) * 5);

    const instSpread = Math.max(1, Math.round(1 + t * 3));
    const instMin = Math.max(1, inst - instSpread);
    const instMax = inst + instSpread;

    return {
      tier,
      crowd: `${crowdMin}–${crowdMax}`,
      rioting: `${pctMin}–${pctMax}%`,
      instigators: `${instMin}–${instMax}`,
      unknown: false,
    };
  }

  summarizePoliceUnits(squads) {
    const order = [
      { type: 'shield', label: 'Shield', color: '#38bdf8' },
      { type: 'snatch', label: 'Snatch', color: '#34d399' },
      { type: 'grenadier', label: 'Gunner', color: '#fbbf24' },
      { type: 'water_cannon', label: 'Water Cannon', color: '#a78bfa' },
    ];
    const counts = {};
    for (const sq of squads) {
      counts[sq.type] = (counts[sq.type] || 0) + 1;
    }
    return order
      .filter((entry) => counts[entry.type] > 0)
      .map((entry) => ({ ...entry, count: counts[entry.type] }));
  }

  renderMissionCatalog() {
    const container = this.els.missionCards;
    container.innerHTML = '';

    const todLabels = { day: 'DAY OPS', dusk: 'DUSK OPS', night: 'NIGHT OPS' };

    for (const m of MISSION_CATALOG) {
      const earned = this.bestStars[m.id] || 0;
      const starHtml = [1, 2, 3]
        .map((n) => (n <= earned ? '★' : '<span class="star-off">★</span>'))
        .join('');

      const intelLevel = typeof m.intelLevel === 'number' ? m.intelLevel : 50;
      const intel = this.formatCrowdIntel(m.crowdConfig, intelLevel);
      const psuList = this.summarizePoliceUnits(m.squads);
      const todTag = todLabels[m.timeOfDay] || 'DAY OPS';

      const card = document.createElement('button');
      card.className = 'mission-card';
      card.id = `btn-mission-${m.id}`;
      card.innerHTML = `
        <div class="mission-card-head">
          <span class="mission-code">${m.code} // ${todTag}</span>
          <span class="mission-stars">${starHtml}</span>
        </div>
        <h3>${m.title}</h3>
        <p>${m.description}</p>
        <div class="mission-intel-panel">
          <div class="intel-bar-row" title="Intelligence assessment supplied by Gold Command to Silver Control">
            <span class="intel-kicker">GOLD INTEL</span>
            <div class="intel-track">
              <div class="intel-fill ${intel.tier.cls}" style="width:${intelLevel}%"></div>
            </div>
            <span class="intel-tier ${intel.tier.cls}">${intel.tier.label}</span>
          </div>
          <div class="briefing-section">
            <div class="briefing-label">POLICE SUPPORT UNITS</div>
            <div class="psu-pill-row">
              ${psuList
                .map(
                  (u) =>
                    `<span class="psu-pill"><span class="psu-dot" style="background:${u.color}"></span><strong class="psu-num">${u.count}</strong> ${u.label}</span>`
                )
                .join('')}
            </div>
          </div>
          <div class="briefing-section">
            <div class="briefing-label">PROTESTERS</div>
            <div class="protester-stats-grid">
              <div class="pstat-cell">
                <span class="pstat-label">Crowd</span>
                <strong class="pstat-val mono-val ${intel.unknown ? 'is-unknown' : ''}">${intel.crowd}</strong>
              </div>
              <div class="pstat-cell">
                <span class="pstat-label">Rioting</span>
                <strong class="pstat-val mono-val ${intel.unknown ? 'is-unknown' : ''}">${intel.rioting}</strong>
              </div>
              <div class="pstat-cell">
                <span class="pstat-label">Instigators</span>
                <strong class="pstat-val mono-val ${intel.unknown ? 'is-unknown' : ''}">${intel.instigators}</strong>
              </div>
            </div>
          </div>
        </div>
      `;
      card.addEventListener('click', () => this.launchMission(m));
      container.appendChild(card);
    }

    // 4th card: Sandbox Mode
    const sbCard = document.createElement('button');
    sbCard.className = 'mission-card';
    sbCard.id = 'btn-mission-sandbox';
    sbCard.innerHTML = `
      <div class="mission-card-head">
        <span class="mission-code">FREEPLAY // CUSTOM EXERCISE</span>
        <span class="mission-stars">⚙</span>
      </div>
      <h3>Sandbox Mode</h3>
      <p>Choose any urban map, customise crowd size, rioter ratio, instigator count, and assemble your Police Support Units.</p>
      <div class="mission-intel-panel">
        <div class="intel-bar-row" title="Full control over scenario parameters">
          <span class="intel-kicker">GOLD INTEL</span>
          <div class="intel-track">
            <div class="intel-fill intel-high" style="width:100%"></div>
          </div>
          <span class="intel-tier intel-high">CUSTOM</span>
        </div>
        <div class="briefing-section">
          <div class="briefing-label">POLICE SUPPORT UNITS</div>
          <div class="psu-pill-row">
            <span class="psu-pill"><strong class="psu-num">1–6</strong> Configurable Units</span>
            <span class="psu-pill">Any Map &amp; Time</span>
          </div>
        </div>
        <div class="briefing-section">
          <div class="briefing-label">PROTESTERS</div>
          <div class="protester-stats-grid">
            <div class="pstat-cell">
              <span class="pstat-label">Crowd</span>
              <strong class="pstat-val mono-val">40–140</strong>
            </div>
            <div class="pstat-cell">
              <span class="pstat-label">Rioting</span>
              <strong class="pstat-val mono-val">10–70%</strong>
            </div>
            <div class="pstat-cell">
              <span class="pstat-label">Instigators</span>
              <strong class="pstat-val mono-val">1–6</strong>
            </div>
          </div>
        </div>
      </div>
    `;
    sbCard.addEventListener('click', () => {
      this.els.missionCards.classList.add('hidden');
      this.els.sandboxConfig.classList.remove('hidden');
    });
    container.appendChild(sbCard);
  }

  launchMission(mission) {
    this.currentMission = mission;
    this.hasLaunchedDeployment = true;
    this.closeWaypointMenu(false);
    this.els.mainMenu.classList.add('hidden');
    this.els.modalMissions.classList.add('hidden');
    this.els.modalOperations.classList.add('hidden');
    this.els.modalManual.classList.add('hidden');
    this.els.modalOptions.classList.add('hidden');
    this.els.modalDebrief.classList.add('hidden');
    this.els.radioFeed.innerHTML = '';
    this.engine.startMission(mission);
  }

  onMissionLoaded(state) {
    this.els.missionName.textContent = `${state.mission.code} // ${state.mission.title.toUpperCase()}`;
    this.buildSquadRoster(state);
    this.updateHud(state, this.engine.interaction);
  }

  buildSquadRoster(state) {
    const roster = this.els.squadRoster;
    roster.innerHTML = '';
    for (const sq of state.squads) {
      const btn = document.createElement('button');
      btn.className = 'squad-card';
      btn.id = `squad-card-${sq.index}`;
      btn.dataset.squadId = sq.id;
      btn.title = `${sq.callsign} — Click to select, Double-click to centre camera`;
      btn.innerHTML = `
        <div class="squad-card-top">
          <div class="squad-name-wrap">
            <span class="squad-swatch" style="background:${sq.color}"></span>
            <span class="squad-callsign">${sq.callsign}</span>
          </div>
          <kbd>${sq.hotkey}</kbd>
        </div>
        <div class="squad-card-mid">
          <span class="sq-status">HOLD</span>
          <span class="sq-count mono-val">${sq.members.length}/${sq.members.length}</span>
        </div>
        <div class="squad-hp-bar"><div class="squad-hp-fill" style="width:100%"></div></div>
      `;
      btn.addEventListener('click', () => this.engine.selectSquad(sq.id));
      btn.addEventListener('dblclick', () => this.engine.focusSquad(sq.id));
      roster.appendChild(btn);
    }
  }

  updateHud(state, interaction) {
    if (!state) return;

    // Timer
    const mins = Math.floor(state.elapsed / 60);
    const secs = Math.floor(state.elapsed % 60);
    this.els.missionTimer.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    // Dispersed %
    const cleared =
      state.stats.dispersed + state.stats.instigatorsArrested + state.stats.riotersArrested;
    const dispPct = Math.min(100, Math.round((cleared / Math.max(1, state.stats.initialCrowd)) * 100));
    this.els.valDispersed.textContent = `${dispPct}%`;
    this.els.barDispersed.style.width = `${dispPct}%`;

    // Public Opinion
    const op = Math.round(state.publicOpinion);
    this.els.valOpinion.textContent = `${op}%`;
    this.els.barOpinion.style.width = `${op}%`;
    this.els.barOpinion.className = `metric-fill ${
      op >= 70 ? 'fill-emerald' : op >= 45 ? 'fill-amber' : 'fill-red'
    }`;

    // Escalation
    const esc = Math.round(state.escalation);
    this.els.valEscalation.textContent =
      esc < 35 ? 'LOW' : esc < 65 ? 'MED' : 'RIOT';
    this.els.barEscalation.style.width = `${esc}%`;
    this.els.barEscalation.className = `metric-fill ${
      esc < 35 ? 'fill-cyan' : esc < 65 ? 'fill-amber' : 'fill-red'
    }`;

    // Counters
    const remainingInstigators = state.crowd.filter(
      (p) => p.active && p.isInstigator && p.state !== CROWD_STATE.ARRESTED
    ).length;
    const detainedInst = state.stats.instigatorsTotal - remainingInstigators;
    this.els.valInstigators.textContent = `${detainedInst}/${state.stats.instigatorsTotal}`;

    const aliveOfficers = state.stats.totalOfficers - state.stats.officersDowned;
    this.els.valOfficers.textContent = `${aliveOfficers}/${state.stats.totalOfficers}`;

    // Pause / Speed controls
    this.els.btnPause.classList.toggle('is-paused', state.paused);
    this.els.pauseIcon.textContent = state.paused ? '▶' : '⏸';
    this.els.pauseLabel.textContent = state.paused ? 'EXECUTE' : 'PAUSE';
    if (this.els.btnSpeedReset) {
      this.els.btnSpeedReset.textContent = `${state.speed.toFixed(1)}×`;
      this.els.btnSpeedReset.classList.toggle('is-slow', state.speed < 0.99);
      this.els.btnSpeedReset.classList.toggle('is-fast', state.speed > 1.01);
    }
    if (this.els.speedSlider) {
      const nextVal = state.speed.toFixed(1);
      if (parseFloat(this.els.speedSlider.value).toFixed(1) !== nextVal) {
        this.els.speedSlider.value = nextVal;
      }
    }

    this.els.pauseBanner.classList.toggle('hidden', !state.paused || state.ended);

    // Targeting Banner (immediate ability, waypoint facing, or waypoint ranged tool)
    if (interaction.mode === 'waypoint_facing') {
      this.els.targetBannerText.textContent =
        'SET WAYPOINT FACING — MOVE MOUSE TO AIM · LEFT CLICK TO LOCK · RIGHT CLICK / ESC TO CANCEL';
      this.els.targetBanner.classList.remove('hidden');
    } else if (interaction.mode === 'waypoint_target' && interaction.waypointEdit) {
      const sq = state.squads.find((s) => s.id === interaction.waypointEdit.squadId);
      const ab = sq?.abilities.find((a) => a.id === interaction.waypointEdit.abilityId);
      this.els.targetBannerText.textContent = `WAYPOINT TOOL: ${ab?.name.toUpperCase() || 'TOOL'} — LEFT CLICK TARGET LOCATION · RIGHT CLICK / ESC TO CANCEL`;
      this.els.targetBanner.classList.remove('hidden');
    } else if (interaction.activeAbility) {
      const sel = state.squads.find((s) => s.id === state.selectedSquadId);
      const ab = sel?.abilities.find((a) => a.id === interaction.activeAbility);
      this.els.targetBannerText.textContent = `DEPLOYING ${ab?.name.toUpperCase() || 'TOOL'} — LEFT CLICK TARGET · RIGHT CLICK / ESC TO CANCEL`;
      this.els.targetBanner.classList.remove('hidden');
    } else {
      this.els.targetBanner.classList.add('hidden');
    }

    // Update Go-Code Bar waiting counts
    if (this.els.gocodeBar) {
      const waitCounts = getWaitingGoCodeCounts(state.squads);
      this.els.gocodeBar.querySelectorAll('.gocode-btn').forEach((btn) => {
        const code = btn.dataset.gocode;
        const cnt = waitCounts[code] || 0;
        btn.classList.toggle('has-waiting', cnt > 0);
        const badge = btn.querySelector('.go-count');
        if (badge) {
          badge.textContent = String(cnt);
          badge.classList.toggle('hidden', cnt === 0);
        }
      });
    }

    // Objectives list
    const dispDone = dispPct >= state.mission.targetDispersedPct;
    const instDone = remainingInstigators === 0;
    const breachWarn = state.breachCount >= 4;
    this.els.objectiveList.innerHTML = `
      <li class="obj-item ${dispDone ? 'done' : ''}">
        <span class="obj-check">${dispDone ? '✓' : '○'}</span>
        <span>Disperse ${state.mission.targetDispersedPct}% of crowd (${dispPct}%)</span>
      </li>
      <li class="obj-item ${instDone ? 'done' : ''}">
        <span class="obj-check">${instDone ? '✓' : '○'}</span>
        <span>Neutralise all instigators (${detainedInst}/${state.stats.instigatorsTotal})</span>
      </li>
      <li class="obj-item ${breachWarn ? 'warn' : ''}">
        <span class="obj-check">${breachWarn ? '!' : '○'}</span>
        <span>Hold protected perimeter${breachWarn ? ` (${state.breachCount} inside!)` : ''}</span>
      </li>
    `;

    // Update squad roster cards
    for (const sq of state.squads) {
      const card = document.getElementById(`squad-card-${sq.index}`);
      if (!card) continue;
      card.classList.toggle('selected', sq.id === state.selectedSquadId);
      card.classList.toggle('downed', sq.downed);

      const alive = sq.members.filter((m) => !m.downed).length;
      const totalHp = sq.members.reduce((acc, m) => acc + m.hp, 0);
      const maxHp = sq.members.reduce((acc, m) => acc + m.maxHp, 0);
      const hpPct = Math.round((totalHp / Math.max(1, maxHp)) * 100);

      card.querySelector('.sq-count').textContent = sq.isVehicle
        ? `${hpPct}%`
        : `${alive}/${sq.members.length}`;

      const statusEl = card.querySelector('.sq-status');
      if (statusEl) {
        let stText = 'HOLD';
        let stCls = '';
        const arresting = sq.members.some((m) => !m.downed && m.arrestingId !== null);
        if (sq.downed) { stText = 'DOWN'; stCls = 'down'; }
        else if (sq.waterActive) {
          stText = sq.waterMode === 'sweep' ? 'SWEEP' : 'PULSE';
          stCls = 'active';
        }
        else if (sq.batonArcActive) { stText = 'ROUNDS'; stCls = 'baton'; }
        else if (sq.demonstrating) { stText = 'DRUM'; stCls = 'drum'; }
        else if (sq.batonCharging) { stText = 'BATON'; stCls = 'baton'; }
        else if (sq.bracing) { stText = 'CORDON'; stCls = 'surge'; }
        else if (sq.waitingGoCode && GO_CODES[sq.waitingGoCode]) {
          stText = `GO-${GO_CODES[sq.waitingGoCode].letter}`;
          stCls = 'surge';
        }
        else if (sq.pauseHoldLeft > 0.05) {
          stText = `WAIT ${Math.ceil(sq.pauseHoldLeft)}s`;
          stCls = 'moving';
        }
        else if (arresting || sq.arrestTargetId !== null) { stText = 'ARREST'; stCls = 'active'; }
        else if (sq.path.length > 0) {
          const onlyInPlace =
            sq.path.length === 1 && Math.hypot(sq.path[0].x - sq.x, sq.path[0].y - sq.y) < 14;
          stText = onlyInPlace ? 'ORDER' : 'MOVING';
          stCls = onlyInPlace ? 'surge' : 'moving';
        }
        statusEl.textContent = stText;
        statusEl.className = `sq-status ${stCls}`;
      }
      const fill = card.querySelector('.squad-hp-fill');
      fill.style.width = `${hpPct}%`;
      fill.style.background =
        hpPct > 55 ? 'var(--accent-emerald)' : hpPct > 25 ? 'var(--accent-amber)' : 'var(--accent-red)';
    }

    // Update Formation panel for selected squad
    const sel = state.squads.find((s) => s.id === state.selectedSquadId);
    const canForm = !!sel && sel.canChangeFormation && !sel.downed;
    this.els.formationButtons.querySelectorAll('.tac-btn').forEach((btn) => {
      btn.disabled = !canForm;
      btn.classList.toggle('active', canForm && sel.formation === btn.dataset.formation);
    });

    // Update Ability buttons for selected squad
    this.renderAbilityButtons(sel, interaction);

    // Keep open right-click menu tool cooldowns & active states live
    if (this.wpMenuState && !state.paused) {
      this.refreshWaypointMenuToolStates(state);
    }
  }

  openWaypointMenu(squad, wpIndex, screenX, screenY) {
    this.wpMenuState = { squadId: squad.id, wpIndex, screenX, screenY };
    this.renderWaypointMenu();
  }

  closeWaypointMenu(keepEditing = false) {
    const prev = this.wpMenuState;
    this.wpMenuState = null;
    if (this.els.waypointMenu) {
      this.els.waypointMenu.classList.add('hidden');
      this.els.waypointMenu.innerHTML = '';
    }
    if (!keepEditing && prev) {
      this.engine.finishWaypointEditing(prev.squadId, prev.wpIndex);
    }
  }

  formatWaypointToolVisual(sq, ab, toolState, activeHere) {
    const st = toolState || {
      isActive: false,
      isToggleTool: false,
      isOnCooldown: false,
      isOutOfAmmo: false,
      locked: false,
      activeLeft: 0,
      cooldownLeft: 0,
      ammo: ab.ammo,
    };

    const disabled = st.locked && !activeHere;
    let meta = '';
    let metaCls = '';
    let inUse = false;
    let title = ab.targeted
      ? `Click or press ${ab.key} to aim where ${sq.callsign} deploys ${ab.name}`
      : `Click or press ${ab.key} to trigger ${ab.name} at this point`;

    if (st.isActive && !st.isToggleTool) {
      inUse = true;
      meta = `ACTIVE ${st.activeLeft.toFixed(1)}s`;
      metaCls = 'is-active';
      title = `${ab.name} is active at this point (${st.activeLeft.toFixed(1)}s remaining; ready again in ${st.cooldownLeft.toFixed(1)}s)`;
    } else if (st.isActive && st.isToggleTool) {
      inUse = true;
      meta = st.ammo !== Infinity ? `ON · ×${st.ammo}` : 'ACTIVE';
      metaCls = 'is-active';
      title = st.isOnCooldown
        ? `${ab.name} is currently active (re-aim ready in ${st.cooldownLeft.toFixed(1)}s)`
        : `${ab.name} is currently active — click or press ${ab.key} to re-aim at this point`;
    } else if (st.isOutOfAmmo) {
      meta = '×0';
      metaCls = 'is-empty';
      title = `${ab.name} has no ammunition remaining at this point`;
    } else if (st.isOnCooldown) {
      meta = `${st.cooldownLeft.toFixed(1)}s`;
      metaCls = 'is-cd';
      title = `${ab.name} is on cooldown at this point (${st.cooldownLeft.toFixed(1)}s remaining)`;
    } else if (st.ammo !== Infinity) {
      meta = `×${st.ammo}`;
    }

    return { disabled, meta, metaCls, inUse, title };
  }

  refreshWaypointMenuToolStates(state) {
    const menu = this.els.waypointMenu;
    if (!menu || !this.wpMenuState || !state) return;
    const { squadId, wpIndex } = this.wpMenuState;
    const sq = state.squads.find((s) => s.id === squadId);
    const wp = sq?.path[wpIndex];
    if (!sq || !wp) {
      this.closeWaypointMenu(false);
      return;
    }

    const projection = projectSquadToolsAtWaypoint(sq, wpIndex);
    const isStationaryUnit =
      sq.path.length === 1 && Math.hypot(wp.x - sq.x, wp.y - sq.y) < 14;
    const etaEl = menu.querySelector('.wp-section-eta');
    if (etaEl) {
      etaEl.textContent =
        isStationaryUnit || projection.eta < 0.15
          ? 'LIVE'
          : `ETA +${projection.eta.toFixed(1)}s`;
    }

    menu.querySelectorAll('.wp-tool-btn').forEach((btn) => {
      const abId = btn.dataset.abilityId;
      const ab = sq.abilities.find((a) => a.id === abId);
      if (!ab) return;
      const activeHere = wp.ability?.id === ab.id;
      const vis = this.formatWaypointToolVisual(sq, ab, projection.tools[ab.id], activeHere);
      btn.disabled = vis.disabled;
      btn.classList.toggle('in-use', vis.inUse && !activeHere);
      btn.title = vis.title;

      let metaEl = btn.querySelector('.wp-tool-meta');
      if (vis.meta) {
        if (!metaEl) {
          metaEl = document.createElement('span');
          metaEl.className = 'wp-tool-meta';
          const kbdEl = btn.querySelector('kbd');
          btn.insertBefore(metaEl, kbdEl || null);
        }
        metaEl.textContent = vis.meta;
        metaEl.className = `wp-tool-meta ${vis.metaCls}`;
      } else if (metaEl) {
        metaEl.remove();
      }
    });
  }

  /**
   * Handles real-time tactical keyboard shortcuts directly while the right-click Waypoint Menu is open:
   * Q/W/E/R/T = Formations, F/G/H = Tactical Tools, Z/X/V = Go-Codes, Esc = Close.
   */
  handleWaypointMenuKey(code) {
    if (!this.wpMenuState || !this.engine.state) return false;
    const { squadId, wpIndex } = this.wpMenuState;
    const sq = this.engine.state.squads.find((s) => s.id === squadId);
    const wp = sq?.path[wpIndex];
    if (!sq || !wp) {
      this.closeWaypointMenu(false);
      return false;
    }

    if (code === 'Escape') {
      this.closeWaypointMenu(false);
      return true;
    }

    // Formations (same keys as real-time play: Q / W / E / R / T)
    const formMap = {
      KeyQ: 'line',
      KeyW: 'wedge',
      KeyE: 'echelon_left',
      KeyR: 'echelon_right',
      KeyT: 'box',
    };
    if (formMap[code]) {
      if (sq.canChangeFormation) {
        const fId = formMap[code];
        this.engine.updateWaypointOrder(squadId, wpIndex, {
          formation: wp.formation === fId ? null : fId,
        });
        this.renderWaypointMenu();
      }
      return true;
    }

    // Tactical Tools (same keys as real-time play: F / G / H)
    const abIndexMap = { KeyF: 0, KeyG: 1, KeyH: 2 };
    if (code in abIndexMap) {
      const ab = sq.abilities[abIndexMap[code]];
      if (ab) {
        const activeHere = wp.ability?.id === ab.id;
        const projection = projectSquadToolsAtWaypoint(sq, wpIndex);
        if (projection.tools[ab.id]?.locked && !activeHere) {
          return true;
        }
        if (activeHere && !ab.targeted) {
          this.engine.updateWaypointOrder(squadId, wpIndex, { ability: null });
          this.renderWaypointMenu();
        } else if (ab.targeted) {
          this.engine.startWaypointAbilityTarget(squadId, wpIndex, ab.id);
        } else {
          this.engine.updateWaypointOrder(squadId, wpIndex, {
            ability: { id: ab.id, target: null },
          });
          this.renderWaypointMenu();
        }
      }
      return true;
    }

    // Go-Codes (same keys as real-time play: Z / X / V)
    const goMap = { KeyZ: 'alpha', KeyX: 'bravo', KeyV: 'charlie' };
    if (goMap[code]) {
      const codeId = goMap[code];
      this.engine.updateWaypointOrder(squadId, wpIndex, {
        goCode: wp.goCode === codeId ? null : codeId,
      });
      this.renderWaypointMenu();
      return true;
    }

    // Guard against accidental mission restart while editing orders
    if (code === 'Backspace') {
      return true;
    }

    return false;
  }

  renderWaypointMenu() {
    const menu = this.els.waypointMenu;
    if (!menu || !this.wpMenuState || !this.engine.state) return;
    const { squadId, wpIndex, screenX, screenY } = this.wpMenuState;
    const sq = this.engine.state.squads.find((s) => s.id === squadId);
    const wp = sq?.path[wpIndex];
    if (!sq || !wp) {
      this.closeWaypointMenu(false);
      return;
    }

    menu.innerHTML = '';

    const isStationaryUnit =
      sq.path.length === 1 && Math.hypot(wp.x - sq.x, wp.y - sq.y) < 14;

    // Header
    const head = document.createElement('div');
    head.className = 'wp-menu-head';
    head.innerHTML = `
      <span class="wp-menu-title">${sq.callsign} · ${isStationaryUnit ? 'UNIT ORDERS' : `WAYPOINT #${wpIndex + 1}`}</span>
      <button class="wp-menu-close" title="Close (Esc)">✕</button>
    `;
    head.querySelector('.wp-menu-close').addEventListener('click', () => this.closeWaypointMenu(false));
    menu.appendChild(head);

    // 1. Facing Direction
    const faceSec = document.createElement('div');
    faceSec.className = 'wp-section';
    faceSec.innerHTML = `<div class="wp-section-label">FACING DIRECTION</div>`;
    const faceRow = document.createElement('div');
    faceRow.className = 'wp-pill-row';

    const setFaceBtn = document.createElement('button');
    setFaceBtn.className = `wp-pill ${wp.facing !== null ? 'active' : ''}`;
    setFaceBtn.textContent = wp.facing !== null ? '↻ Re-Aim Facing' : '↻ Set Facing';
    setFaceBtn.addEventListener('click', () => this.engine.startWaypointFacing(squadId, wpIndex));
    faceRow.appendChild(setFaceBtn);

    const freeFaceBtn = document.createElement('button');
    freeFaceBtn.className = `wp-pill ${wp.clearFacing ? 'active' : ''}`;
    freeFaceBtn.textContent = '→ Follow Path';
    freeFaceBtn.title = 'Unlock any earlier facing override so squad faces movement direction';
    freeFaceBtn.addEventListener('click', () => {
      this.engine.updateWaypointOrder(squadId, wpIndex, { clearFacing: !wp.clearFacing });
      this.renderWaypointMenu();
    });
    faceRow.appendChild(freeFaceBtn);
    faceSec.appendChild(faceRow);
    menu.appendChild(faceSec);

    // 2. Formation (Shield Squads)
    if (sq.canChangeFormation) {
      const formSec = document.createElement('div');
      formSec.className = 'wp-section';
      formSec.innerHTML = `<div class="wp-section-label">FORMATION AT POINT</div>`;
      const formRow = document.createElement('div');
      formRow.className = 'wp-pill-row';
      for (const fId of Object.keys(FORMATIONS)) {
        const f = FORMATIONS[fId];
        const b = document.createElement('button');
        b.className = `wp-pill wp-form-pill ${wp.formation === fId ? 'active' : ''}`;
        b.innerHTML = `<span class="wp-form-glyph">${f.glyph || ''}</span><span>${f.label}</span><kbd>${f.key}</kbd>`;
        b.title = `${f.label} (${f.key})`;
        b.addEventListener('click', () => {
          this.engine.updateWaypointOrder(squadId, wpIndex, {
            formation: wp.formation === fId ? null : fId,
          });
          this.renderWaypointMenu();
        });
        formRow.appendChild(b);
      }
      formSec.appendChild(formRow);
      menu.appendChild(formSec);
    }

    // 3. Tactical Tool at Point (with live/projected active, cooldown, and ammo state)
    if (sq.abilities.length > 0) {
      const projection = projectSquadToolsAtWaypoint(sq, wpIndex);
      const etaLabel =
        isStationaryUnit || projection.eta < 0.15
          ? 'LIVE'
          : `ETA +${projection.eta.toFixed(1)}s`;

      const abSec = document.createElement('div');
      abSec.className = 'wp-section';
      abSec.innerHTML = `<div class="wp-section-label"><span>TACTICAL TOOL AT POINT</span><span class="wp-section-eta">${etaLabel}</span></div>`;
      const abRow = document.createElement('div');
      abRow.className = 'wp-pill-row';
      for (const ab of sq.abilities) {
        const activeHere = wp.ability?.id === ab.id;
        const projTool = projection.tools[ab.id];
        if (ab.onlyWhenActive && projTool?.locked && !activeHere) continue;
        const vis = this.formatWaypointToolVisual(sq, ab, projTool, activeHere);
        const b = document.createElement('button');
        const stopCls = ab.id === 'water_stop' && !activeHere ? 'danger' : '';
        b.className = `wp-pill wp-tool-btn ${activeHere ? 'active' : ''} ${vis.inUse && !activeHere ? 'in-use' : ''} ${stopCls}`.trim();
        b.dataset.abilityId = ab.id;
        b.disabled = vis.disabled;
        const metaHtml = vis.meta ? `<span class="wp-tool-meta ${vis.metaCls}">${vis.meta}</span>` : '';
        b.innerHTML = `${ab.glyph} ${ab.name} ${metaHtml}<kbd>${ab.key}</kbd>`;
        b.title = vis.title;
        b.addEventListener('click', () => {
          if (b.disabled) return;
          if (activeHere && !ab.targeted) {
            this.engine.updateWaypointOrder(squadId, wpIndex, { ability: null });
            this.renderWaypointMenu();
          } else if (ab.targeted) {
            this.engine.startWaypointAbilityTarget(squadId, wpIndex, ab.id);
          } else {
            this.engine.updateWaypointOrder(squadId, wpIndex, {
              ability: { id: ab.id, target: null },
            });
            this.renderWaypointMenu();
          }
        });
        abRow.appendChild(b);
      }
      if (wp.ability) {
        const clr = document.createElement('button');
        clr.className = 'wp-pill';
        clr.textContent = '✕ None';
        clr.addEventListener('click', () => {
          this.engine.updateWaypointOrder(squadId, wpIndex, { ability: null });
          this.renderWaypointMenu();
        });
        abRow.appendChild(clr);
      }
      abSec.appendChild(abRow);
      menu.appendChild(abSec);
    }

    // 4. Hold for Go-Code
    const goSec = document.createElement('div');
    goSec.className = 'wp-section';
    goSec.innerHTML = `<div class="wp-section-label">HOLD FOR GO-CODE</div>`;
    const goRow = document.createElement('div');
    goRow.className = 'wp-pill-row';
    for (const codeId of ['alpha', 'bravo', 'charlie']) {
      const def = GO_CODES[codeId];
      const b = document.createElement('button');
      b.className = `wp-pill go-${def.letter.toLowerCase()} ${wp.goCode === codeId ? 'active' : ''}`;
      b.innerHTML = `${def.letter} ${def.label} <kbd>${def.key}</kbd>`;
      b.title = `Hold for Go-Code ${def.label} (${def.key})`;
      b.addEventListener('click', () => {
        this.engine.updateWaypointOrder(squadId, wpIndex, {
          goCode: wp.goCode === codeId ? null : codeId,
        });
        this.renderWaypointMenu();
      });
      goRow.appendChild(b);
    }
    goSec.appendChild(goRow);
    menu.appendChild(goSec);

    // 5. Timed Pause
    const pauseSec = document.createElement('div');
    pauseSec.className = 'wp-section';
    pauseSec.innerHTML = `<div class="wp-section-label">TIMED PAUSE AT POINT</div>`;
    const pauseRow = document.createElement('div');
    pauseRow.className = 'wp-pill-row';
    for (const secs of [0, 2, 4, 6, 10]) {
      const b = document.createElement('button');
      b.className = `wp-pill ${wp.pauseDuration === secs ? 'active' : ''}`;
      b.textContent = secs === 0 ? 'None' : `${secs}s`;
      b.addEventListener('click', () => {
        this.engine.updateWaypointOrder(squadId, wpIndex, { pauseDuration: secs });
        this.renderWaypointMenu();
      });
      pauseRow.appendChild(b);
    }
    pauseSec.appendChild(pauseRow);
    menu.appendChild(pauseSec);

    // Footer actions
    const foot = document.createElement('div');
    foot.className = 'wp-menu-footer';
    const clearNodeBtn = document.createElement('button');
    clearNodeBtn.className = 'wp-pill';
    clearNodeBtn.textContent = 'Clear Orders';
    clearNodeBtn.addEventListener('click', () => {
      this.engine.updateWaypointOrder(squadId, wpIndex, { clearAll: true });
      this.renderWaypointMenu();
    });
    foot.appendChild(clearNodeBtn);

    // Allow trimming/resetting the path so it ends at this waypoint (for re-planning the ending)
    if (!isStationaryUnit && wpIndex < sq.path.length - 1) {
      const endHereBtn = document.createElement('button');
      endHereBtn.className = 'wp-pill warn';
      endHereBtn.id = 'btn-wp-reset-here';
      endHereBtn.textContent = '✂ Reset Path Here';
      endHereBtn.title = 'End the path at this point and discard everything after it so you can re-plan from here';
      endHereBtn.addEventListener('click', () => {
        this.engine.truncateSquadPath(squadId, wpIndex);
      });
      foot.appendChild(endHereBtn);
    }

    const clearPathBtn = document.createElement('button');
    clearPathBtn.className = isStationaryUnit ? 'wp-pill active' : 'wp-pill danger';
    clearPathBtn.textContent = isStationaryUnit ? 'Done' : 'Clear Path';
    clearPathBtn.addEventListener('click', () => {
      if (isStationaryUnit) {
        this.closeWaypointMenu(false);
      } else {
        this.engine.clearSquadPath(squadId);
      }
    });
    foot.appendChild(clearPathBtn);
    menu.appendChild(foot);

    menu.classList.remove('hidden');

    // Clamp menu cleanly inside viewport bounds
    const mw = menu.offsetWidth || 284;
    const mh = menu.offsetHeight || 320;
    const pad = 12;
    const left = Math.max(pad, Math.min(window.innerWidth - mw - pad, screenX + 10));
    const top = Math.max(pad, Math.min(window.innerHeight - mh - pad, screenY - 24));
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
  }

  renderAbilityButtons(sel, interaction) {
    const wrap = this.els.abilityButtons;
    if (!sel) {
      if (wrap.dataset.renderKey !== '') {
        wrap.innerHTML = '';
        wrap.dataset.renderKey = '';
      }
      return;
    }

    const visibleAbilities = sel.abilities.filter((ab) => {
      if (!ab.onlyWhenActive) return true;
      return ab.id === 'water_stop' ? !!sel.waterActive : false;
    });

    const renderKey = `${sel.id}:${visibleAbilities.map((a) => a.id).join(',')}`;
    if (wrap.dataset.renderKey !== renderKey) {
      wrap.innerHTML = '';
      wrap.dataset.renderKey = renderKey;
      for (const ab of visibleAbilities) {
        const btn = document.createElement('button');
        const isStopBtn = ab.id === 'water_stop';
        btn.className = `tac-btn ${isStopBtn ? 'stop-btn' : ''}`.trim();
        btn.dataset.abilityId = ab.id;
        btn.innerHTML = `
          <kbd>${ab.key}</kbd>
          <span class="tac-glyph">${ab.glyph}</span>
          <span class="tac-name">${ab.name}</span>
          <span class="tac-meta"></span>
        `;
        btn.addEventListener('click', () => this.engine.activateAbilitySlot(ab.id));
        wrap.appendChild(btn);
      }
    }

    for (const ab of visibleAbilities) {
      const btn = wrap.querySelector(`button[data-ability-id="${ab.id}"]`);
      if (!btn) continue;
      const isStopBtn = ab.id === 'water_stop';
      btn.title = ab.desc;
      const ready = canUseAbility(sel, ab);
      const isArmed = interaction.activeAbility === ab.id;
      const isActiveToggle =
        (ab.id === 'water_pulse' && sel.waterActive && sel.waterMode === 'pulse') ||
        (ab.id === 'water_sweep' && sel.waterActive && sel.waterMode === 'sweep') ||
        (ab.id === 'baton_rounds' && sel.batonArcActive);

      btn.disabled = !ready && !isActiveToggle && !isStopBtn;
      btn.classList.toggle('armed', isArmed);
      btn.classList.toggle('active', isActiveToggle || ab.activeLeft > 0);

      let meta = '';
      if (isStopBtn) meta = 'OFF';
      else if (ab.cooldownLeft > 0.1) meta = `${ab.cooldownLeft.toFixed(1)}s`;
      else if (isActiveToggle) meta = ab.ammo !== Infinity ? `ON · ×${ab.ammo}` : 'ACTIVE';
      else if (ab.ammo !== Infinity) meta = `×${ab.ammo}`;
      else meta = 'READY';

      const metaEl = btn.querySelector('.tac-meta');
      if (metaEl && metaEl.textContent !== meta) {
        metaEl.textContent = meta;
      }
    }
  }

  pushRadioMessage(tag, text, tone = 'info') {
    const feed = this.els.radioFeed;
    const el = document.createElement('div');
    el.className = `radio-msg ${tone}`;
    el.innerHTML = `<span class="radio-tag">[${tag}]</span>${text}`;
    feed.prepend(el);

    while (feed.children.length > 4) {
      feed.lastElementChild.remove();
    }

    const id = ++this.radioCounter;
    el.dataset.rid = String(id);
    setTimeout(() => {
      if (el.parentNode) el.remove();
    }, 6500);
  }

  showDebrief(state) {
    const { victory, reason, stars } = state.outcome;
    if (victory) {
      this.saveBestStar(state.mission.id, stars);
    }

    this.els.debriefKicker.textContent = victory ? 'OPERATION COMPLETE' : 'OPERATION FAILED';
    this.els.debriefKicker.style.color = victory ? 'var(--accent-emerald)' : 'var(--accent-red)';
    this.els.debriefTitle.textContent = victory ? 'ORDER RESTORED' : 'CORDON BROKEN';
    this.els.debriefSummary.textContent = reason;

    this.els.debriefStars.innerHTML = [1, 2, 3]
      .map((n) => (n <= stars ? '★' : '<span class="star-off">★</span>'))
      .join('');

    const mins = Math.floor(state.elapsed / 60);
    const secs = Math.floor(state.elapsed % 60);
    const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    this.els.debriefStats.innerHTML = `
      <div class="stat-row"><span>Public Opinion</span><strong>${Math.round(state.publicOpinion)}%</strong></div>
      <div class="stat-row"><span>Duration</span><strong>${timeStr}</strong></div>
      <div class="stat-row"><span>Crowd Dispersed</span><strong>${state.stats.dispersed}</strong></div>
      <div class="stat-row"><span>Instigators Detained</span><strong>${state.stats.instigatorsArrested}/${state.stats.instigatorsTotal}</strong></div>
      <div class="stat-row"><span>Officers Downed</span><strong>${state.stats.officersDowned}</strong></div>
      <div class="stat-row"><span>Public Harm Incidents</span><strong>${state.stats.civilianHarm}</strong></div>
    `;

    const idx = MISSION_CATALOG.findIndex((m) => m.id === state.mission.id);
    const hasNext = victory && idx >= 0 && idx + 1 < MISSION_CATALOG.length;
    this.els.btnDebriefNext.classList.toggle('hidden', !hasNext);

    this.els.modalDebrief.classList.remove('hidden');
  }
}
