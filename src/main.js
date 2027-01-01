import { GameEngine } from './engine.js';
import { TacticalUI } from './ui.js';
import { MISSION_CATALOG } from './maps.js';

function bootCordon() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;

  let ui = null;
  const engine = new GameEngine(canvas, {
    onMissionLoaded: (state) => ui?.onMissionLoaded(state),
    onHudUpdate: (state, interaction) => ui?.updateHud(state, interaction),
    onRadioMessage: (tag, text, tone) => ui?.pushRadioMessage(tag, text, tone),
    onMissionEnded: (state) => ui?.showDebrief(state),
    onRestartRequested: () => {
      if (ui?.currentMission) ui.launchMission(ui.currentMission);
    },
    onOpenWaypointMenu: (squad, wpIndex, x, y) => ui?.openWaypointMenu(squad, wpIndex, x, y),
    onCloseWaypointMenu: (keepEditing = false) => ui?.closeWaypointMenu(keepEditing),
    onWaypointMenuKey: (code) => ui?.handleWaypointMenuKey(code) || false,
    onOverlayKey: (code) => ui?.handleOverlayKey(code) || false,
    isOverlayOpen: () => ui?.isFullOverlayOpen() || false,
  });

  ui = new TacticalUI(engine);

  // Pre-load Mission 1 on the canvas behind the Main Menu so the simulation is ready immediately
  engine.startMission(MISSION_CATALOG[0]);
  ui.currentMission = MISSION_CATALOG[0];
  engine.audio.setMusicMode('menu');

  // Start Main Menu music straight away when the browser permits autoplay,
  // and keep earliest-gesture unlock listeners active until Web Audio is genuinely running.
  const unlockEvents = ['pointerdown', 'mousedown', 'keydown', 'touchstart', 'click', 'pointermove'];
  const cleanupUnlockListeners = () => {
    for (const evt of unlockEvents) {
      window.removeEventListener(evt, tryUnlockAudio, true);
    }
  };
  const tryUnlockAudio = () => {
    const running = engine.audio.unlock();
    if (running) {
      cleanupUnlockListeners();
    } else if (engine.audio.ctx && typeof engine.audio.ctx.resume === 'function') {
      engine.audio.ctx.resume().then(() => {
        if (engine.audio.ctx && engine.audio.ctx.state === 'running') {
          cleanupUnlockListeners();
        }
      }).catch(() => {});
    }
  };

  if (!engine.audio.unlock()) {
    for (const evt of unlockEvents) {
      window.addEventListener(evt, tryUnlockAudio, true);
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootCordon, { once: true });
} else {
  bootCordon();
}
