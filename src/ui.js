import { FORMATIONS, CROWD_STATE, GO_CODES, UNIT_TYPE_COLORS } from './constants.js';
import { MISSION_CATALOG, OPERATIONS_CATALOG, buildSandboxMission } from './maps.js';
import {
  canUseAbility,
  evaluateTrainingObjectives,
  getWaitingGoCodeCounts,
  projectSquadToolsAtWaypoint,
} from './squads.js';
import { TacticalBriefingPlayer } from './briefing.js';

const STORAGE_KEY = 'cordon_best_stars_v1';
const OPTIONS_STORAGE_KEY = 'cordon_options_v1';

export class TacticalUI {
  constructor(engine) {
    this.engine = engine;
    this.bestStars = this.loadBestStars();
    this.currentMission = null;
    this.hasLaunchedDeployment = false;
    this.radioCounter = 0;
    this.wpMenuState = null;
    this.missionDifficultyFilter = 'all';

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
      btnMenuBriefing: document.getElementById('btn-menu-briefing'),
      btnMenuOptions: document.getElementById('btn-menu-options'),

      modalMissions: document.getElementById('modal-missions'),
      btnOpenSandbox: document.getElementById('btn-open-sandbox'),
      missionToolbar: document.getElementById('mission-toolbar'),
      missionFilterBar: document.getElementById('mission-filter-bar'),
      missionCards: document.getElementById('mission-cards'),
      sandboxConfig: document.getElementById('sandbox-config'),
      btnSandboxBack: document.getElementById('btn-sandbox-back'),
      btnLaunchSandbox: document.getElementById('btn-launch-sandbox'),

      modalOperations: document.getElementById('modal-operations'),
      btnOpsMainMenu: document.getElementById('btn-ops-main-menu'),
      btnCloseOperations: document.getElementById('btn-close-operations'),
      opsCampaignBanner: document.getElementById('ops-campaign-banner'),
      opsDeploymentsGrid: document.getElementById('ops-deployments-grid'),

      modalBriefing: document.getElementById('modal-briefing'),
      briefingBoot: document.getElementById('briefing-boot'),
      briefingBootLog: document.getElementById('briefing-boot-log'),
      briefingBootBarFill: document.getElementById('briefing-boot-bar-fill'),
      briefingBootPercent: document.getElementById('briefing-boot-percent'),
      btnBriefingSkip: document.getElementById('btn-briefing-skip'),
      briefingContent: document.getElementById('briefing-content'),
      briefingTocList: document.getElementById('briefing-toc-list'),
      briefingStageTitle: document.getElementById('briefing-stage-title'),
      briefingStageSummary: document.getElementById('briefing-stage-summary'),
      btnBriefingAutoCycle: document.getElementById('btn-briefing-autocycle'),
      briefingClipBadge: document.getElementById('briefing-clip-badge'),
      briefingCanvas: document.getElementById('briefing-canvas'),
      briefingClipProgress: document.getElementById('briefing-clip-progress'),
      briefingActionCards: document.getElementById('briefing-action-cards'),
      btnBriefingPrev: document.getElementById('btn-briefing-prev'),
      briefingPageIndicator: document.getElementById('briefing-page-indicator'),
      btnBriefingNext: document.getElementById('btn-briefing-next'),
      btnCloseBriefing: document.getElementById('btn-close-briefing'),

      modalOptions: document.getElementById('modal-options'),
      optVolSlider: document.getElementById('opt-vol-slider'),
      optVolVal: document.getElementById('opt-vol-val'),
      optMusicSlider: document.getElementById('opt-music-slider'),
      optMusicVal: document.getElementById('opt-music-val'),
      optSfxSlider: document.getElementById('opt-sfx-slider'),
      optSfxVal: document.getElementById('opt-sfx-val'),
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

    this.briefing = new TacticalBriefingPlayer(
      {
        bootScreen: this.els.briefingBoot,
        bootLog: this.els.briefingBootLog,
        bootBarFill: this.els.briefingBootBarFill,
        bootPercent: this.els.briefingBootPercent,
        bodyContent: this.els.briefingContent,
        tocList: this.els.briefingTocList,
        stageTitle: this.els.briefingStageTitle,
        stageSummary: this.els.briefingStageSummary,
        btnAutoCycle: this.els.btnBriefingAutoCycle,
        clipBadge: this.els.briefingClipBadge,
        canvas: this.els.briefingCanvas,
        clipProgressFill: this.els.briefingClipProgress,
        actionCards: this.els.briefingActionCards,
        btnPrev: this.els.btnBriefingPrev,
        pageIndicator: this.els.briefingPageIndicator,
        btnNext: this.els.btnBriefingNext,
      },
      this.engine.audio
    );

    this.loadAudioPreferences();
    this.bindEvents();
    this.renderMissionCatalog();
    this.renderOperationsCatalog();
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
      this.renderOperationsCatalog();
    }
  }

  loadAudioPreferences() {
    try {
      const saved = JSON.parse(localStorage.getItem(OPTIONS_STORAGE_KEY) || '{}');
      if (typeof saved.volume === 'number' && !Number.isNaN(saved.volume)) {
        this.engine.audio.volume = Math.max(0, Math.min(1, saved.volume));
      }
      if (typeof saved.musicVolume === 'number' && !Number.isNaN(saved.musicVolume)) {
        this.engine.audio.musicVolume = Math.max(0, Math.min(1, saved.musicVolume));
      }
      if (typeof saved.sfxVolume === 'number' && !Number.isNaN(saved.sfxVolume)) {
        this.engine.audio.sfxVolume = Math.max(0, Math.min(1, saved.sfxVolume));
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
          musicVolume: this.engine.audio.musicVolume,
          sfxVolume: this.engine.audio.sfxVolume,
          muted: this.engine.audio.muted,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  syncAudioControls() {
    const pct = Math.round(this.engine.audio.volume * 100);
    const musicPct = Math.round(this.engine.audio.musicVolume * 100);
    const sfxPct = Math.round(this.engine.audio.sfxVolume * 100);
    const effectivelyMuted = this.engine.audio.muted || pct <= 0;

    if (this.els.volSlider) this.els.volSlider.value = String(pct);
    if (this.els.btnMute) this.els.btnMute.textContent = effectivelyMuted ? '🔇' : '🔊';
    if (this.els.optVolSlider) this.els.optVolSlider.value = String(pct);
    if (this.els.optVolVal) this.els.optVolVal.textContent = `${pct}%`;
    if (this.els.optMusicSlider) this.els.optMusicSlider.value = String(musicPct);
    if (this.els.optMusicVal) this.els.optMusicVal.textContent = `${musicPct}%`;
    if (this.els.optSfxSlider) this.els.optSfxSlider.value = String(sfxPct);
    if (this.els.optSfxVal) this.els.optSfxVal.textContent = `${sfxPct}%`;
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

  applyMusicVolumePercent(pct) {
    const clamped = Math.max(0, Math.min(100, pct));
    this.engine.audio.unlock();
    this.engine.audio.setMusicVolume(clamped / 100);
    this.saveAudioPreferences();
    this.syncAudioControls();
  }

  applySfxVolumePercent(pct) {
    const clamped = Math.max(0, Math.min(100, pct));
    this.engine.audio.unlock();
    this.engine.audio.setSfxVolume(clamped / 100);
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

    // Main Menu navigation + tactile hover click
    if (this.els.mainMenu) {
      this.els.mainMenu.querySelectorAll('.menu-btn').forEach((btn) => {
        btn.addEventListener('mouseenter', () => {
          this.engine.audio.playMenuHover();
        });
        btn.addEventListener('focus', () => {
          this.engine.audio.playMenuHover();
        });
      });
    }
    if (this.els.btnMenuResume) {
      this.els.btnMenuResume.addEventListener('click', () => this.resumeActiveDeployment());
    }
    if (this.els.btnMenuSingle) {
      this.els.btnMenuSingle.addEventListener('click', () => this.openMissionMenu(false));
    }
    if (this.els.btnMenuOperations) {
      this.els.btnMenuOperations.addEventListener('click', () => this.openOperationsModal(false));
    }
    if (this.els.btnMenuBriefing) {
      this.els.btnMenuBriefing.addEventListener('click', () => this.openBriefingModal(0, true));
    }
    if (this.els.btnMenuOptions) {
      this.els.btnMenuOptions.addEventListener('click', () => this.openOptionsModal());
    }

    // Mission Select / Operations quick button in top bar
    this.els.btnMissions.addEventListener('click', () => {
      if (this.currentMission?.operationId) {
        this.openOperationsModal(true);
      } else {
        this.openMissionMenu(true);
      }
    });
    if (this.els.btnMissionsMainMenu) {
      this.els.btnMissionsMainMenu.addEventListener('click', () => this.openMainMenu());
    }
    this.els.btnCloseMissions.addEventListener('click', () => {
      this.els.modalMissions.classList.add('hidden');
    });

    // Operations campaign modal
    if (this.els.btnOpsMainMenu) {
      this.els.btnOpsMainMenu.addEventListener('click', () => this.openMainMenu());
    }
    if (this.els.btnCloseOperations) {
      this.els.btnCloseOperations.addEventListener('click', () => {
        this.els.modalOperations.classList.add('hidden');
      });
    }

    // Tactical Briefing modal (accessible from Main Menu and in-game ? button)
    this.els.btnHelp.addEventListener('click', () =>
      this.openBriefingModal(this.briefing.moduleIndex, true)
    );
    if (this.els.btnCloseBriefing) {
      this.els.btnCloseBriefing.addEventListener('click', () => this.closeBriefingModal());
    }
    if (this.els.btnBriefingSkip) {
      this.els.btnBriefingSkip.addEventListener('click', () => this.briefing.finishBootImmediately());
    }
    if (this.els.btnBriefingAutoCycle) {
      this.els.btnBriefingAutoCycle.addEventListener('click', () => this.briefing.toggleAutoCycle());
    }
    if (this.els.btnBriefingPrev) {
      this.els.btnBriefingPrev.addEventListener('click', () => {
        this.briefing.selectModule(this.briefing.moduleIndex - 1);
      });
    }
    if (this.els.btnBriefingNext) {
      this.els.btnBriefingNext.addEventListener('click', () => {
        this.briefing.selectModule(this.briefing.moduleIndex + 1);
      });
    }

    // Options modal
    if (this.els.optVolSlider) {
      this.els.optVolSlider.addEventListener('input', () => {
        this.applyVolumePercent(parseInt(this.els.optVolSlider.value, 10));
      });
    }
    if (this.els.optMusicSlider) {
      this.els.optMusicSlider.addEventListener('input', () => {
        this.applyMusicVolumePercent(parseInt(this.els.optMusicSlider.value, 10));
      });
    }
    if (this.els.optSfxSlider) {
      this.els.optSfxSlider.addEventListener('input', () => {
        this.applySfxVolumePercent(parseInt(this.els.optSfxSlider.value, 10));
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

    if (this.els.btnOpenSandbox) {
      this.els.btnOpenSandbox.addEventListener('click', () => this.openSandboxConfig());
    }
    if (this.els.missionFilterBar) {
      this.els.missionFilterBar.querySelectorAll('.filter-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.missionDifficultyFilter = btn.dataset.diff || 'all';
          this.els.missionFilterBar.querySelectorAll('.filter-pill').forEach((b) => {
            b.classList.toggle('active', b === btn);
          });
          this.renderMissionCatalog();
          this.resetMissionScroll();
        });
      });
    }
    this.setupMissionScroll();

    this.els.btnSandboxBack.addEventListener('click', () => {
      this.els.sandboxConfig.classList.add('hidden');
      this.els.missionCards.classList.remove('hidden');
      if (this.els.missionToolbar) this.els.missionToolbar.classList.remove('hidden');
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

    // Debrief buttons — debrief music continues until one of these buttons is pressed, then fades out smoothly
    this.els.btnDebriefRetry.addEventListener('click', () => {
      this.els.modalDebrief.classList.add('hidden');
      if (this.currentMission) {
        this.launchMission(this.currentMission);
      } else {
        this.engine.audio.fadeOutDebriefTo('menu', 0.9);
      }
    });
    this.els.btnDebriefMenu.addEventListener('click', () => {
      this.els.modalDebrief.classList.add('hidden');
      this.engine.audio.fadeOutDebriefTo('menu', 0.9);
      if (this.currentMission?.operationId) {
        this.openOperationsModal(false);
      } else {
        this.openMissionMenu(false);
      }
    });
    if (this.els.btnDebriefMain) {
      this.els.btnDebriefMain.addEventListener('click', () => {
        this.els.modalDebrief.classList.add('hidden');
        this.openMainMenu();
      });
    }
    this.els.btnDebriefNext.addEventListener('click', () => {
      this.els.modalDebrief.classList.add('hidden');
      const op = this.getOperationForMission(this.currentMission);
      if (op) {
        const idx = op.deployments.findIndex((m) => m.id === this.currentMission?.id);
        if (idx >= 0 && idx + 1 < op.deployments.length) {
          this.launchMission(op.deployments[idx + 1]);
          return;
        }
        this.engine.audio.fadeOutDebriefTo('menu', 0.9);
        this.openOperationsModal(false);
        return;
      }
      const idx = MISSION_CATALOG.findIndex((m) => m.id === this.currentMission?.id);
      if (idx >= 0 && idx + 1 < MISSION_CATALOG.length) {
        this.launchMission(MISSION_CATALOG[idx + 1]);
      } else {
        this.engine.audio.fadeOutDebriefTo('menu', 0.9);
        this.openMissionMenu(false);
      }
    });
  }

  getOperationForMission(mission) {
    if (!mission?.operationId) return null;
    return OPERATIONS_CATALOG.find((op) => op.id === mission.operationId) || null;
  }

  openMainMenu() {
    this.closeWaypointMenu(false);
    this.closeBriefingModal();
    this.els.modalMissions.classList.add('hidden');
    this.els.modalOperations.classList.add('hidden');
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
    this.engine.audio.setMusicMode('menu');
  }

  resumeActiveDeployment() {
    if (!this.hasLaunchedDeployment || !this.engine.state || this.engine.state.outcome) return;
    this.els.mainMenu.classList.add('hidden');
    this.engine.audio.unlock();
    this.engine.audio.setMusicMode('game');
  }

  openSandboxConfig() {
    if (this.els.missionToolbar) this.els.missionToolbar.classList.add('hidden');
    this.els.missionCards.classList.add('hidden');
    this.els.sandboxConfig.classList.remove('hidden');
  }

  openMissionMenu(canReturn) {
    this.closeWaypointMenu(false);
    this.renderMissionCatalog();
    this.resetMissionScroll();
    this.els.sandboxConfig.classList.add('hidden');
    if (this.els.missionToolbar) this.els.missionToolbar.classList.remove('hidden');
    this.els.missionCards.classList.remove('hidden');
    const showReturnClose = canReturn && this.hasLaunchedDeployment && !this.engine.state?.outcome;
    this.els.btnCloseMissions.classList.toggle('hidden', !showReturnClose);
    this.els.modalMissions.classList.remove('hidden');
    if (this.engine.state && !this.engine.state.paused) {
      this.engine.togglePause();
    }
  }

  isFullOverlayOpen() {
    const isVisible = (el) => Boolean(el && !el.classList.contains('hidden'));
    return (
      isVisible(this.els.mainMenu) ||
      isVisible(this.els.modalMissions) ||
      isVisible(this.els.modalOperations) ||
      isVisible(this.els.modalBriefing) ||
      isVisible(this.els.modalOptions)
    );
  }

  setupMissionScroll() {
    this.missionScrollState = {
      rafId: null,
      target: 0,
      lastTs: 0,
      scrollingTimer: null,
    };

    const modal = this.els.modalMissions;
    const grid = this.els.missionCards;
    if (!modal || !grid) return;

    const markScrolling = () => {
      grid.classList.add('is-scrolling');
      if (this.missionScrollState.scrollingTimer !== null) {
        clearTimeout(this.missionScrollState.scrollingTimer);
      }
      this.missionScrollState.scrollingTimer = setTimeout(() => {
        this.missionScrollState.scrollingTimer = null;
        grid.classList.remove('is-scrolling');
      }, 115);
    };

    const stopEase = () => {
      if (this.missionScrollState.rafId !== null) {
        cancelAnimationFrame(this.missionScrollState.rafId);
        this.missionScrollState.rafId = null;
      }
      this.missionScrollState.target = grid.scrollTop;
    };

    // Never fight direct scrollbar thumb drags or touch gestures
    grid.addEventListener('pointerdown', stopEase, { passive: true });
    grid.addEventListener('touchstart', stopEase, { passive: true });

    modal.addEventListener(
      'wheel',
      (e) => {
        if (modal.classList.contains('hidden') || grid.classList.contains('hidden')) return;
        const maxScroll = Math.max(0, grid.scrollHeight - grid.clientHeight);
        if (maxScroll <= 1) return;

        // Ignore horizontal-only gestures
        if (Math.abs(e.deltaY) < 0.01) return;
        e.preventDefault();

        let deltaPx = e.deltaY;
        if (e.deltaMode === 1) {
          deltaPx *= 38;
        } else if (e.deltaMode === 2) {
          deltaPx *= grid.clientHeight * 0.85;
        }

        const isPrecisionTrackpad = e.deltaMode === 0 && Math.abs(e.deltaY) < 42;
        markScrolling();

        if (isPrecisionTrackpad) {
          // 1:1 immediate response for high-frequency precision trackpads
          stopEase();
          const next = Math.max(0, Math.min(maxScroll, grid.scrollTop + deltaPx));
          grid.scrollTop = next;
          this.missionScrollState.target = next;
          return;
        }

        // Snappy smooth momentum ease for stepped mouse wheels (works anywhere over the modal)
        this.smoothScrollMissionsBy(deltaPx * 1.15);
      },
      { passive: false }
    );
  }

  smoothScrollMissionsBy(deltaPx) {
    const grid = this.els.missionCards;
    if (!grid || !this.missionScrollState) return;
    const maxScroll = Math.max(0, grid.scrollHeight - grid.clientHeight);
    if (maxScroll <= 1) return;

    const st = this.missionScrollState;
    const base = st.rafId !== null ? st.target : grid.scrollTop;
    st.target = Math.max(0, Math.min(maxScroll, base + deltaPx));

    grid.classList.add('is-scrolling');
    if (st.scrollingTimer !== null) clearTimeout(st.scrollingTimer);
    st.scrollingTimer = setTimeout(() => {
      st.scrollingTimer = null;
      grid.classList.remove('is-scrolling');
    }, 140);

    if (st.rafId === null) {
      st.lastTs = performance.now();
      const step = (ts) => {
        const dt = Math.min(0.05, Math.max(0.001, (ts - st.lastTs) / 1000));
        st.lastTs = ts;
        const diff = st.target - grid.scrollTop;
        if (Math.abs(diff) <= 0.6) {
          grid.scrollTop = st.target;
          st.rafId = null;
          return;
        }
        const factor = 1 - Math.exp(-18 * dt);
        grid.scrollTop += diff * factor;
        st.rafId = requestAnimationFrame(step);
      };
      st.rafId = requestAnimationFrame(step);
    }
  }

  resetMissionScroll() {
    const grid = this.els.missionCards;
    if (this.missionScrollState) {
      if (this.missionScrollState.rafId !== null) {
        cancelAnimationFrame(this.missionScrollState.rafId);
        this.missionScrollState.rafId = null;
      }
      this.missionScrollState.target = 0;
    }
    if (grid) {
      grid.scrollTop = 0;
      grid.classList.remove('is-scrolling');
    }
  }

  openOperationsModal(canReturn = false) {
    this.closeWaypointMenu(false);
    this.renderOperationsCatalog();
    const mainMenuVisible = !this.els.mainMenu.classList.contains('hidden');
    const showClose =
      mainMenuVisible ||
      (canReturn && this.hasLaunchedDeployment && !this.engine.state?.outcome);
    if (this.els.btnCloseOperations) {
      this.els.btnCloseOperations.classList.toggle('hidden', !showClose);
    }
    this.els.modalOperations.classList.remove('hidden');
    if (this.engine.state && !this.engine.state.paused) {
      this.engine.togglePause();
    }
  }

  openBriefingModal(moduleIndex = 0, playBoot = true) {
    this.closeWaypointMenu(false);
    this.els.modalBriefing.classList.remove('hidden');
    this.engine.audio.setMusicDucked(true);
    this.briefing.open(moduleIndex, playBoot);
    if (this.engine.state && !this.engine.state.paused) {
      this.engine.togglePause();
    }
  }

  closeBriefingModal() {
    if (this.briefing) this.briefing.close();
    if (this.els.modalBriefing) this.els.modalBriefing.classList.add('hidden');
    this.engine.audio.setMusicDucked(false);
  }

  openOptionsModal() {
    this.closeWaypointMenu(false);
    this.syncAudioControls();
    this.els.modalOptions.classList.remove('hidden');
    if (this.engine.state && !this.engine.state.paused) {
      this.engine.togglePause();
    }
  }

  handleOverlayKey(code) {
    if (this.els.modalBriefing && !this.els.modalBriefing.classList.contains('hidden')) {
      if (code === 'Escape') {
        this.closeBriefingModal();
      } else if (this.briefing.isBooting && (code === 'Space' || code === 'Enter')) {
        this.briefing.finishBootImmediately();
      } else if (!this.briefing.isBooting && (code === 'ArrowRight' || code === 'PageDown')) {
        this.briefing.selectModule(this.briefing.moduleIndex + 1);
      } else if (!this.briefing.isBooting && (code === 'ArrowLeft' || code === 'PageUp')) {
        this.briefing.selectModule(this.briefing.moduleIndex - 1);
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
      if (
        code === 'Escape' &&
        (!this.els.mainMenu.classList.contains('hidden') ||
          !this.els.btnCloseOperations.classList.contains('hidden'))
      ) {
        this.els.modalOperations.classList.add('hidden');
      }
      return true;
    }

    if (this.els.modalMissions && !this.els.modalMissions.classList.contains('hidden')) {
      if (code === 'Escape') {
        if (!this.els.sandboxConfig.classList.contains('hidden')) {
          this.els.sandboxConfig.classList.add('hidden');
          if (this.els.missionToolbar) this.els.missionToolbar.classList.remove('hidden');
          this.els.missionCards.classList.remove('hidden');
        } else if (
          !this.els.mainMenu.classList.contains('hidden') ||
          !this.els.btnCloseMissions.classList.contains('hidden')
        ) {
          this.els.modalMissions.classList.add('hidden');
        }
      } else if (this.els.missionCards && !this.els.missionCards.classList.contains('hidden')) {
        const vh = this.els.missionCards.clientHeight || 480;
        if (code === 'ArrowDown') {
          this.smoothScrollMissionsBy(190);
        } else if (code === 'ArrowUp') {
          this.smoothScrollMissionsBy(-190);
        } else if (code === 'PageDown') {
          this.smoothScrollMissionsBy(vh * 0.82);
        } else if (code === 'PageUp') {
          this.smoothScrollMissionsBy(-vh * 0.82);
        } else if (code === 'Home') {
          this.smoothScrollMissionsBy(-this.els.missionCards.scrollHeight);
        } else if (code === 'End') {
          this.smoothScrollMissionsBy(this.els.missionCards.scrollHeight);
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

  formatCrowdIntel(crowdConfig, intelLevel, pressCount = 0) {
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
        press: '?',
        pressHighlight: false,
        unknown: true,
      };
    }

    if (intelLevel >= 75) {
      return {
        tier,
        crowd: `${total}`,
        rioting: `${riotPct}%`,
        instigators: `${inst}`,
        press: `${pressCount}`,
        pressHighlight: pressCount > 0,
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

    let pressText;
    let pressHighlight = false;
    if (intelLevel >= 45) {
      if (pressCount === 0) {
        pressText = intelLevel >= 62 ? '0' : '0–1';
      } else {
        pressText = `${Math.max(1, pressCount - 1)}–${pressCount + 1}`;
        pressHighlight = true;
      }
    } else {
      pressText = `${Math.max(0, pressCount - 1)}–${pressCount + 2}`;
      pressHighlight = pressCount > 0;
    }

    return {
      tier,
      crowd: `${crowdMin}–${crowdMax}`,
      rioting: `${pctMin}–${pctMax}%`,
      instigators: `${instMin}–${instMax}`,
      press: pressText,
      pressHighlight,
      unknown: false,
    };
  }

  summarizePoliceUnits(squads) {
    const order = [
      { type: 'shield', label: 'Shield', color: UNIT_TYPE_COLORS.shield },
      { type: 'snatch', label: 'Snatch', color: UNIT_TYPE_COLORS.snatch },
      { type: 'grenadier', label: 'Gunner', color: UNIT_TYPE_COLORS.grenadier },
      { type: 'water_cannon', label: 'Water Cannon', color: UNIT_TYPE_COLORS.water_cannon },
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
    const filter = this.missionDifficultyFilter || 'all';
    const filteredMissions =
      filter === 'all'
        ? MISSION_CATALOG
        : MISSION_CATALOG.filter((m) => String(m.difficulty || 1) === String(filter));

    for (const m of filteredMissions) {
      const earned = this.bestStars[m.id] || 0;
      const starHtml = [1, 2, 3]
        .map((n) => (n <= earned ? '★' : '<span class="star-off">★</span>'))
        .join('');

      const intelLevel = typeof m.intelLevel === 'number' ? m.intelLevel : 50;
      const pressCount = Array.isArray(m.journalists) ? m.journalists.length : 0;
      const intel = this.formatCrowdIntel(m.crowdConfig, intelLevel, pressCount);
      const psuList = this.summarizePoliceUnits(m.squads);
      const todTag = todLabels[m.timeOfDay] || 'DAY OPS';
      const diffNum = m.difficulty || 1;
      const diffLabel = m.difficultyLabel || 'ROUTINE';

      const card = document.createElement('button');
      card.className = 'mission-card';
      card.id = `btn-mission-${m.id}`;
      card.innerHTML = `
        <div class="mission-card-head">
          <div class="mission-head-left">
            <span class="mission-code">${m.code} // ${todTag}</span>
            <span class="diff-pill diff-${diffNum}">${diffLabel}</span>
          </div>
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
            <div class="briefing-label">PROTESTERS &amp; PRESS</div>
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
              <div class="pstat-cell" title="Neutral press photographers estimated on scene by Gold Intel">
                <span class="pstat-label">Press</span>
                <strong class="pstat-val mono-val ${intel.unknown ? 'is-unknown' : intel.pressHighlight ? 'is-press' : ''}">${intel.press}</strong>
              </div>
            </div>
          </div>
        </div>
      `;
      card.addEventListener('click', () => this.launchMission(m));
      container.appendChild(card);
    }

    if (filter === 'all') {
      const sbCard = document.createElement('button');
      sbCard.className = 'mission-card';
      sbCard.id = 'btn-mission-sandbox';
      sbCard.innerHTML = `
        <div class="mission-card-head">
          <div class="mission-head-left">
            <span class="mission-code">FREEPLAY // CUSTOM EXERCISE</span>
          </div>
          <span class="mission-stars">⚙</span>
        </div>
        <h3>Sandbox Mode</h3>
        <p>Choose any of the 13 urban maps, customise crowd size, rioter ratio, instigator count, and assemble your Police Support Units.</p>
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
              <span class="psu-pill">All 13 Maps &amp; Times</span>
            </div>
          </div>
          <div class="briefing-section">
            <div class="briefing-label">PROTESTERS &amp; PRESS</div>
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
                <strong class="pstat-val mono-val">0–6</strong>
              </div>
              <div class="pstat-cell">
                <span class="pstat-label">Press</span>
                <strong class="pstat-val mono-val">0–2</strong>
              </div>
            </div>
          </div>
        </div>
      `;
      sbCard.addEventListener('click', () => this.openSandboxConfig());
      container.appendChild(sbCard);
    }
  }

  renderOperationsCatalog() {
    const banner = this.els.opsCampaignBanner;
    const grid = this.els.opsDeploymentsGrid;
    if (!banner || !grid) return;

    const op = OPERATIONS_CATALOG[0];
    if (!op) return;

    const totalSerials = op.deployments.length;
    let completedCount = 0;
    let totalStars = 0;
    let nextSerial = null;

    for (const dep of op.deployments) {
      const earned = this.bestStars[dep.id] || 0;
      if (earned > 0) {
        completedCount++;
        totalStars += earned;
      } else if (!nextSerial) {
        nextSerial = dep;
      }
    }

    const ctaMission = nextSerial || op.deployments[0];
    const ctaLabel =
      completedCount === 0
        ? `START ${ctaMission.code} →`
        : nextSerial
          ? `DEPLOY ${nextSerial.code} →`
          : `REPLAY ${ctaMission.code} →`;
    const pct = Math.round((completedCount / Math.max(1, totalSerials)) * 100);

    banner.innerHTML = `
      <div class="ops-banner-main">
        <div class="ops-banner-top">
          <span class="ops-banner-code">${op.code}</span>
          <span class="ops-banner-title">${op.title}</span>
          <span class="ops-banner-sub">${op.subtitle}</span>
        </div>
        <div class="ops-banner-desc">${op.summary}</div>
      </div>
      <div class="ops-banner-progress">
        <div class="ops-prog-meta">
          <span>${completedCount}/${totalSerials} SERIALS PASSED</span>
          <span>★ ${totalStars}/${totalSerials * 3}</span>
        </div>
        <div class="ops-prog-track">
          <div class="ops-prog-fill" style="width:${pct}%"></div>
        </div>
        <button id="btn-ops-deploy-next" class="primary-btn ops-banner-cta">${ctaLabel}</button>
      </div>
    `;
    const ctaBtn = banner.querySelector('#btn-ops-deploy-next');
    if (ctaBtn) {
      ctaBtn.addEventListener('click', () => this.launchMission(ctaMission));
    }

    const todLabels = { day: 'DAY OPS', dusk: 'DUSK OPS', night: 'NIGHT OPS' };
    grid.innerHTML = '';

    for (const m of op.deployments) {
      const earned = this.bestStars[m.id] || 0;
      const isDone = earned > 0;
      const isNext = nextSerial?.id === m.id;
      const intelLevel = typeof m.intelLevel === 'number' ? m.intelLevel : 80;
      const intel = this.formatCrowdIntel(m.crowdConfig, intelLevel);
      const psuList = this.summarizePoliceUnits(m.squads);
      const todTag = todLabels[m.timeOfDay] || 'DAY OPS';

      let badgeHtml = '';
      if (isDone) {
        const stars = [1, 2, 3]
          .map((n) => (n <= earned ? '★' : '<span class="star-off">★</span>'))
          .join('');
        badgeHtml = `<span class="ops-card-badge badge-done">${stars}</span>`;
      } else if (isNext) {
        badgeHtml = `<span class="ops-card-badge badge-next">NEXT SERIAL</span>`;
      } else {
        badgeHtml = `<span class="ops-card-badge">SERIAL ${m.serialNumber}</span>`;
      }

      const card = document.createElement('button');
      card.className = `ops-deploy-card ${isNext ? 'is-next' : ''} ${isDone ? 'is-done' : ''}`.trim();
      card.id = `btn-op-${m.id}`;
      card.innerHTML = `
        <div class="ops-card-head">
          <span class="ops-card-code">${m.code} // ${todTag}</span>
          ${badgeHtml}
        </div>
        <div class="ops-card-title">${m.title}</div>
        <div class="ops-card-story">${m.storyLead}</div>
        <div class="ops-card-desc">${m.description}</div>
        <div class="ops-card-meta">
          <div class="psu-pill-row">
            ${psuList
              .map(
                (u) =>
                  `<span class="psu-pill"><span class="psu-dot" style="background:${u.color}"></span><strong class="psu-num">${u.count}</strong> ${u.label}</span>`
              )
              .join('')}
          </div>
          <div class="ops-crowd-line">
            <span>CROWD <strong>${intel.crowd}</strong></span>
            <span>RIOTING <strong>${intel.rioting}</strong></span>
            <span>INSTIGATORS <strong>${intel.instigators}</strong></span>
          </div>
        </div>
      `;
      card.addEventListener('click', () => this.launchMission(m));
      grid.appendChild(card);
    }
  }

  launchMission(mission) {
    this.currentMission = mission;
    this.hasLaunchedDeployment = true;
    this.closeWaypointMenu(false);
    this.closeBriefingModal();
    this.els.mainMenu.classList.add('hidden');
    this.els.modalMissions.classList.add('hidden');
    this.els.modalOperations.classList.add('hidden');
    this.els.modalOptions.classList.add('hidden');
    this.els.modalDebrief.classList.add('hidden');
    this.els.radioFeed.innerHTML = '';
    this.engine.startMission(mission);
    this.engine.audio.unlock();
    this.engine.audio.setMusicMode('game');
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
    const trainingItems = evaluateTrainingObjectives(state);
    const trainingHtml = trainingItems
      .map(
        (item) => `
        <li class="obj-item ${item.done ? 'done' : ''}">
          <span class="obj-check">${item.done ? '✓' : '○'}</span>
          <span>${item.label}</span>
        </li>`
      )
      .join('');

    const dispDone = dispPct >= state.mission.targetDispersedPct;
    const hasInstigators = state.stats.instigatorsTotal > 0;
    const instDone = remainingInstigators === 0;
    const breachWarn = state.breachCount >= 4;
    this.els.objectiveList.innerHTML = `
      ${trainingHtml}
      <li class="obj-item ${dispDone ? 'done' : ''}">
        <span class="obj-check">${dispDone ? '✓' : '○'}</span>
        <span>Disperse ${state.mission.targetDispersedPct}% of crowd (${dispPct}%)</span>
      </li>
      ${
        hasInstigators
          ? `<li class="obj-item ${instDone ? 'done' : ''}">
              <span class="obj-check">${instDone ? '✓' : '○'}</span>
              <span>Neutralise all instigators (${detainedInst}/${state.stats.instigatorsTotal})</span>
            </li>`
          : ''
      }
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

    const op = this.getOperationForMission(state.mission);
    const opIdx = op ? op.deployments.findIndex((m) => m.id === state.mission.id) : -1;
    const isFinalOpSerial = op && opIdx === op.deployments.length - 1;

    if (op) {
      this.els.debriefKicker.textContent = victory
        ? isFinalOpSerial
          ? `${op.title.toUpperCase()} // COMPLETE`
          : `${op.title.toUpperCase()} // SERIAL ${state.mission.serialNumber} PASSED`
        : `${op.title.toUpperCase()} // SERIAL FAILED`;
      this.els.debriefTitle.textContent = victory
        ? isFinalOpSerial
          ? 'POPS VALIDATION COMPLETE'
          : 'SERIAL VALIDATED'
        : 'SERIAL FAILED';
    } else {
      this.els.debriefKicker.textContent = victory ? 'OPERATION COMPLETE' : 'OPERATION FAILED';
      this.els.debriefTitle.textContent = victory ? 'ORDER RESTORED' : 'CORDON BROKEN';
    }
    this.els.debriefKicker.style.color = victory ? 'var(--accent-emerald)' : 'var(--accent-red)';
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

    let hasNext = false;
    if (op) {
      hasNext = victory && opIdx >= 0 && opIdx + 1 < op.deployments.length;
      this.els.btnDebriefNext.textContent = 'NEXT SERIAL →';
      this.els.btnDebriefMenu.textContent = 'OPERATIONS';
    } else {
      const idx = MISSION_CATALOG.findIndex((m) => m.id === state.mission.id);
      hasNext = victory && idx >= 0 && idx + 1 < MISSION_CATALOG.length;
      this.els.btnDebriefNext.textContent = 'NEXT OPERATION →';
      this.els.btnDebriefMenu.textContent = 'DEPLOYMENTS';
    }
    this.els.btnDebriefNext.classList.toggle('hidden', !hasNext);

    this.els.modalDebrief.classList.remove('hidden');
  }
}
