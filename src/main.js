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

  // Unlock Web Audio cleanly on the very first user gesture so the Main Menu theme swells in immediately
  const unlockOnGesture = () => {
    engine.audio.unlock();
    window.removeEventListener('pointerdown', unlockOnGesture, true);
    window.removeEventListener('keydown', unlockOnGesture, true);
  };
  window.addEventListener('pointerdown', unlockOnGesture, true);
  window.addEventListener('keydown', unlockOnGesture, true);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootCordon, { once: true });
} else {
  bootCordon();
}
