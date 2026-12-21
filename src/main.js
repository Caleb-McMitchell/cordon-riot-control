import { GameEngine } from './engine.js';
import { TacticalUI } from './ui.js';
import { MISSION_CATALOG } from './maps.js';

const canvas = document.getElementById('game-canvas');

let ui = null;
const engine = new GameEngine(canvas, {
  onMissionLoaded: (state) => ui?.onMissionLoaded(state),
  onHudUpdate: (state, interaction) => ui?.updateHud(state, interaction),
  onRadioMessage: (tag, text, tone) => ui?.pushRadioMessage(tag, text, tone),
  onMissionEnded: (state) => ui?.showDebrief(state),
  onRestartRequested: () => {
    if (ui?.currentMission) ui.launchMission(ui.currentMission);
  },
});

ui = new TacticalUI(engine);

// Pre-load Mission 1 on the canvas behind the mission select overlay so the backdrop looks alive immediately
engine.startMission(MISSION_CATALOG[0]);
ui.currentMission = MISSION_CATALOG[0];
