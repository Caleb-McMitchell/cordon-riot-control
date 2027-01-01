import { WORLD, CROWD_STATE, CROWD_COLORS, FORMATIONS, GO_CODES } from './constants.js';
import { isSegmentClear } from './maps.js';
import { computeFormationWorldSlots, hasWaypointOrders, lerpAngle } from './squads.js';

function computePolylineEndAngle(points, fallbackAngle, lookback = 24) {
  if (!points || points.length < 2) return fallbackAngle;
  const end = points[points.length - 1];
  let accum = 0;
  let refX = points[0].x;
  let refY = points[0].y;
  let foundRef = false;

  for (let i = points.length - 1; i > 0; i--) {
    const a = points[i];
    const b = points[i - 1];
    const segLen = Math.hypot(a.x - b.x, a.y - b.y);
    if (segLen < 0.001) continue;
    if (accum + segLen >= lookback) {
      const need = lookback - accum;
      const t = need / segLen;
      refX = a.x + (b.x - a.x) * t;
      refY = a.y + (b.y - a.y) * t;
      foundRef = true;
      break;
    }
    accum += segLen;
    refX = b.x;
    refY = b.y;
  }

  const dx = end.x - refX;
  const dy = end.y - refY;
  if ((Math.hypot(dx, dy) > 4 || foundRef) && Math.hypot(dx, dy) > 0.5) {
    return Math.atan2(dy, dx);
  }
  return fallbackAngle;
}

export class TacticalRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this._dragGhostAngle = null;
    this._dragGhostSquadId = null;
    this.asphaltPatterns = {
      day: this.createAsphaltPattern('#262d37', 0.036, 0.08),
      dusk: this.createAsphaltPattern('#1d222c', 0.03, 0.09),
      night: this.createAsphaltPattern('#151a22', 0.024, 0.1),
    };
  }

  createAsphaltPattern(baseColor, lightAlpha, darkAlpha) {
    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 96;
    const g = c.getContext('2d');
    g.fillStyle = baseColor;
    g.fillRect(0, 0, 96, 96);
    for (let i = 0; i < 280; i++) {
      const x = Math.random() * 96;
      const y = Math.random() * 96;
      g.fillStyle =
        Math.random() > 0.5
          ? `rgba(255,255,255,${lightAlpha})`
          : `rgba(0,0,0,${darkAlpha})`;
      g.fillRect(x, y, 2, 2);
    }
    return this.ctx.createPattern(c, 'repeat');
  }

  render(state, camera, interaction) {
    const ctx = this.ctx;
    const dpr = window.devicePixelRatio || 1;
    const viewW = this.canvas.width / dpr;
    const viewH = this.canvas.height / dpr;
    const tod = state.mission.timeOfDay || 'day';

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Background clear
    ctx.fillStyle = tod === 'day' ? '#121820' : tod === 'dusk' ? '#0f131b' : '#090d12';
    ctx.fillRect(0, 0, viewW, viewH);

    // Apply camera transform + subtle micro-screen-shake
    const sx = camera.shakeX || 0;
    const sy = camera.shakeY || 0;
    ctx.translate(viewW * 0.5 + sx, viewH * 0.5 + sy);
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(-camera.x, -camera.y);

    this.drawMapEnvironment(ctx, state, tod);
    this.drawDecals(ctx, state);
    this.drawHazards(ctx, state, tod);
    this.drawZonesAndExits(ctx, state);
    this.drawFires(ctx, state);
    this.drawDrumWaves(ctx, state);
    this.drawPathsAndPreviews(ctx, state, interaction);
    this.drawCrowd(ctx, state);
    this.drawJournalists(ctx, state);
    this.drawSquads(ctx, state);
    this.drawProjectiles(ctx, state);
    this.drawParticles(ctx, state);
    this.drawGasClouds(ctx, state);
    this.drawAtmosphereLighting(ctx, state, tod);
    this.drawFlashEffects(ctx, state);
    this.drawTargetingOverlay(ctx, state, interaction);
    this.drawFloatingTexts(ctx, state);

    ctx.restore();

    // Subtle tactical pause frame around screen edges
    if (state.paused && !state.ended) {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, viewW - 4, viewH - 4);
      ctx.restore();
    }
  }

  drawMapEnvironment(ctx, state, tod) {
    const { map, elapsed } = state;
    const isDay = tod === 'day';

    // Base asphalt surface
    ctx.fillStyle = this.asphaltPatterns[tod] || '#1b2028';
    ctx.fillRect(0, 0, map.width, map.height);

    // Sidewalks & civic plaza pavers
    for (const sw of map.sidewalks) {
      if (isDay) {
        ctx.fillStyle = sw.isPlaza ? '#394352' : '#333c4a';
      } else if (tod === 'dusk') {
        ctx.fillStyle = sw.isPlaza ? '#2d3442' : '#282f3b';
      } else {
        ctx.fillStyle = sw.isPlaza ? '#232933' : '#1f252e';
      }
      ctx.fillRect(sw.x, sw.y, sw.w, sw.h);

      if (sw.isPlaza) {
        ctx.strokeStyle = isDay ? 'rgba(226, 232, 240, 0.1)' : 'rgba(148, 163, 184, 0.07)';
        ctx.lineWidth = 1;
        const step = 32;
        ctx.beginPath();
        for (let x = sw.x; x <= sw.x + sw.w; x += step) {
          ctx.moveTo(x, sw.y);
          ctx.lineTo(x, sw.y + sw.h);
        }
        for (let y = sw.y; y <= sw.y + sw.h; y += step) {
          ctx.moveTo(sw.x, y);
          ctx.lineTo(sw.x + sw.w, y);
        }
        ctx.stroke();
      }

      // Curb edge
      ctx.strokeStyle = isDay ? 'rgba(226, 232, 240, 0.24)' : 'rgba(203, 213, 225, 0.15)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sw.x + 0.5, sw.y + 0.5, sw.w - 1, sw.h - 1);
    }

    // Road lane markings
    for (const line of map.laneLines) {
      ctx.save();
      ctx.beginPath();
      if (line.dashed) {
        ctx.setLineDash([18, 18]);
        ctx.strokeStyle = isDay ? 'rgba(226, 232, 240, 0.3)' : 'rgba(203, 213, 225, 0.2)';
        ctx.lineWidth = 2;
      } else {
        ctx.strokeStyle = isDay ? 'rgba(245, 158, 11, 0.45)' : 'rgba(245, 158, 11, 0.32)';
        ctx.lineWidth = 2.5;
      }
      ctx.moveTo(line.x1, line.y1);
      ctx.lineTo(line.x2, line.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Subtle urban road details (manhole covers & painted lane arrows)
    for (const d of map.roadDetails || []) {
      if (d.type === 'manhole') {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
        ctx.beginPath();
        ctx.arc(d.x, d.y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
        ctx.lineWidth = 1;
        ctx.stroke();
      } else if (d.type === 'arrow') {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.angle);
        ctx.fillStyle = isDay ? 'rgba(226, 232, 240, 0.14)' : 'rgba(203, 213, 225, 0.09)';
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(2, -7);
        ctx.lineTo(2, -3);
        ctx.lineTo(-14, -3);
        ctx.lineTo(-14, 3);
        ctx.lineTo(2, 3);
        ctx.lineTo(2, 7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // Crosswalks
    ctx.fillStyle = isDay ? 'rgba(226, 232, 240, 0.28)' : 'rgba(226, 232, 240, 0.18)';
    for (const cw of map.crosswalks) {
      if (cw.vertical) {
        for (let y = cw.y + 8; y < cw.y + cw.h - 10; y += 18) {
          ctx.fillRect(cw.x, y, cw.w, 9);
        }
      } else {
        for (let x = cw.x + 8; x < cw.x + cw.w - 10; x += 18) {
          ctx.fillRect(x, cw.y, 9, cw.h);
        }
      }
    }

    // Street props (planters, cars, fountains)
    for (const p of map.props) {
      if (p.type === 'planter') {
        ctx.fillStyle = 'rgba(0,0,0,0.38)';
        ctx.fillRect(p.x + 4, p.y + 5, p.w, p.h);
        ctx.fillStyle = isDay ? '#475569' : '#3b4452';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = isDay ? '#22543d' : '#1f4434';
        ctx.fillRect(p.x + 4, p.y + 4, p.w - 8, p.h - 8);
        ctx.fillStyle = isDay ? '#2f6f4e' : '#2a5a44';
        const bushes = Math.max(2, Math.floor(p.w / 28));
        for (let i = 0; i < bushes; i++) {
          const bx = p.x + ((i + 0.5) * p.w) / bushes;
          const by = p.y + p.h * 0.5;
          ctx.beginPath();
          ctx.arc(bx, by, Math.min(11, p.h * 0.42), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (p.type === 'fountain') {
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath();
        ctx.arc(p.x + 7, p.y + 8, p.r + 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#163850';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r - 8, 0, Math.PI * 2);
        ctx.fill();
        const rip = ((elapsed * 16) % (p.r - 16)) + 8;
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.28)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rip, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.stroke();
      } else if (p.type === 'car') {
        ctx.save();
        ctx.translate(p.x + p.w * 0.5, p.y + p.h * 0.5);
        ctx.rotate(p.angle || 0);
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(-p.w * 0.5 + 3, -p.h * 0.5 + 4, p.w, p.h);
        ctx.fillStyle = p.color || '#334155';
        roundRect(ctx, -p.w * 0.5, -p.h * 0.5, p.w, p.h, 5);
        ctx.fill();
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-p.w * 0.22, -p.h * 0.36, p.w * 0.44, p.h * 0.72);
        ctx.fillStyle = p.police ? '#e2e8f0' : p.color;
        ctx.fillRect(-p.w * 0.12, -p.h * 0.32, p.w * 0.24, p.h * 0.64);
        if (p.police) {
          const redOn = Math.floor(elapsed * 5.5) % 2 === 0;
          ctx.fillStyle = redOn ? '#ef4444' : '#3b82f6';
          ctx.fillRect(-3, -7, 6, 6);
          ctx.fillStyle = redOn ? '#3b82f6' : '#ef4444';
          ctx.fillRect(-3, 1, 6, 6);
        }
        ctx.restore();
      } else if (p.type === 'bus') {
        ctx.save();
        ctx.translate(p.x + p.w * 0.5, p.y + p.h * 0.5);
        ctx.rotate(p.angle || 0);
        ctx.fillStyle = 'rgba(0,0,0,0.48)';
        ctx.fillRect(-p.w * 0.5 + 4, -p.h * 0.5 + 5, p.w, p.h);
        ctx.fillStyle = p.color || '#1d4ed8';
        roundRect(ctx, -p.w * 0.5, -p.h * 0.5, p.w, p.h, 5);
        ctx.fill();
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // Windscreen & roof pods
        ctx.fillStyle = '#0f172a';
        if (p.w >= p.h) {
          ctx.fillRect(p.w * 0.34, -p.h * 0.42, p.w * 0.12, p.h * 0.84);
          ctx.fillStyle = 'rgba(226, 232, 240, 0.22)';
          ctx.fillRect(-p.w * 0.28, -p.h * 0.3, p.w * 0.22, p.h * 0.6);
          ctx.fillRect(p.w * 0.02, -p.h * 0.3, p.w * 0.2, p.h * 0.6);
        } else {
          ctx.fillRect(-p.w * 0.42, p.h * 0.34, p.w * 0.84, p.h * 0.12);
          ctx.fillStyle = 'rgba(226, 232, 240, 0.22)';
          ctx.fillRect(-p.w * 0.3, -p.h * 0.28, p.w * 0.6, p.h * 0.22);
          ctx.fillRect(-p.w * 0.3, p.h * 0.02, p.w * 0.6, p.h * 0.2);
        }
        ctx.restore();
      } else if (p.type === 'stall') {
        ctx.fillStyle = 'rgba(0,0,0,0.38)';
        ctx.fillRect(p.x + 4, p.y + 5, p.w, p.h);
        ctx.fillStyle = p.color || (isDay ? '#9a3412' : '#7c2d12');
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = 'rgba(248, 250, 252, 0.16)';
        const stripes = Math.max(3, Math.floor(p.w / 14));
        const sw = p.w / stripes;
        for (let s = 0; s < stripes; s += 2) {
          ctx.fillRect(p.x + s * sw, p.y, sw, p.h);
        }
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.32)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);
      } else if (p.type === 'barrier') {
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.fillRect(p.x + 2, p.y + 3, p.w, p.h);
        ctx.fillStyle = isDay ? '#64748b' : '#475569';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
      } else if (p.type === 'roundabout') {
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath();
        ctx.arc(p.x + 6, p.y + 7, p.r + 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isDay ? '#475569' : '#334155';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.32)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = isDay ? '#1e4633' : '#163325';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r - 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isDay ? '#64748b' : '#475569';
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(14, p.r * 0.24), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (p.type === 'lorry') {
        ctx.save();
        ctx.translate(p.x + p.w * 0.5, p.y + p.h * 0.5);
        ctx.rotate(p.angle || 0);
        ctx.fillStyle = 'rgba(0,0,0,0.48)';
        ctx.fillRect(-p.w * 0.5 + 4, -p.h * 0.5 + 5, p.w, p.h);
        const horiz = p.w >= p.h;
        if (horiz) {
          // Trailer body
          ctx.fillStyle = p.color || '#64748b';
          roundRect(ctx, -p.w * 0.5, -p.h * 0.5, p.w * 0.76, p.h, 3);
          ctx.fill();
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          // Hazard chevron stripe if fuel tanker
          if (p.tanker) {
            ctx.fillStyle = 'rgba(245, 158, 11, 0.72)';
            ctx.fillRect(-p.w * 0.44, -3, p.w * 0.64, 6);
          }
          // Tractor cab
          ctx.fillStyle = p.cabColor || '#1e293b';
          roundRect(ctx, p.w * 0.28, -p.h * 0.46, p.w * 0.22, p.h * 0.92, 4);
          ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(p.w * 0.41, -p.h * 0.38, p.w * 0.07, p.h * 0.76);
        } else {
          ctx.fillStyle = p.color || '#64748b';
          roundRect(ctx, -p.w * 0.5, -p.h * 0.5, p.w, p.h * 0.76, 3);
          ctx.fill();
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          if (p.tanker) {
            ctx.fillStyle = 'rgba(245, 158, 11, 0.72)';
            ctx.fillRect(-3, -p.h * 0.44, 6, p.h * 0.64);
          }
          ctx.fillStyle = p.cabColor || '#1e293b';
          roundRect(ctx, -p.w * 0.46, p.h * 0.28, p.w * 0.92, p.h * 0.22, 4);
          ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(-p.w * 0.38, p.h * 0.41, p.w * 0.76, p.h * 0.07);
        }
        ctx.restore();
      } else if (p.type === 'crane') {
        ctx.fillStyle = 'rgba(0,0,0,0.48)';
        ctx.fillRect(p.x + 5, p.y + 6, p.w, p.h);
        ctx.fillStyle = isDay ? '#b45309' : '#92400e';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
        // Steel cross-truss diagonal lines
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(p.x + 3, p.y + 3);
        ctx.lineTo(p.x + p.w - 3, p.y + p.h - 3);
        ctx.moveTo(p.x + p.w - 3, p.y + 3);
        ctx.lineTo(p.x + 3, p.y + p.h - 3);
        ctx.stroke();
      } else if (p.type === 'train') {
        ctx.fillStyle = 'rgba(0,0,0,0.48)';
        ctx.fillRect(p.x + 4, p.y + 5, p.w, p.h);
        ctx.fillStyle = p.color || '#0284c7';
        roundRect(ctx, p.x, p.y, p.w, p.h, 6);
        ctx.fill();
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // Roof air-con pods & stripe
        ctx.fillStyle = 'rgba(248, 250, 252, 0.25)';
        const pods = Math.max(2, Math.floor(p.w / 62));
        for (let k = 0; k < pods; k++) {
          ctx.fillRect(p.x + 14 + k * (p.w / pods), p.y + p.h * 0.28, 28, p.h * 0.44);
        }
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(p.x + 4, p.y + 5, 10, p.h - 10);
        ctx.fillRect(p.x + p.w - 14, p.y + 5, 10, p.h - 10);
      } else if (p.type === 'monument') {
        if (p.r) {
          ctx.fillStyle = 'rgba(0,0,0,0.42)';
          ctx.beginPath();
          ctx.arc(p.x + 5, p.y + 6, p.r + 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = isDay ? '#64748b' : '#475569';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.42)';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.fillStyle = isDay ? '#94a3b8' : '#64748b';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.58, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(6, p.r * 0.22), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(0,0,0,0.42)';
          ctx.fillRect(p.x + 5, p.y + 6, p.w, p.h);
          ctx.fillStyle = isDay ? '#64748b' : '#475569';
          ctx.fillRect(p.x, p.y, p.w, p.h);
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.4)';
          ctx.lineWidth = 1.6;
          ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(p.x + 8, p.y + 8, p.w - 16, p.h - 16);
        }
      } else if (p.type === 'barricade') {
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.fillRect(p.x + 3, p.y + 4, p.w, p.h);
        ctx.fillStyle = '#44403c';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        // Jagged timber planks & stacked tyres
        ctx.fillStyle = '#78350f';
        ctx.fillRect(p.x + 2, p.y + 2, p.w - 4, p.h - 4);
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
        ctx.setLineDash([]);
      } else if (p.type === 'roadworks') {
        ctx.fillStyle = 'rgba(0,0,0,0.36)';
        ctx.fillRect(p.x + 3, p.y + 4, p.w, p.h);
        ctx.fillStyle = '#1c1917';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        // Excavation soil interior + red/white hoarding border
        ctx.fillStyle = '#292524';
        ctx.fillRect(p.x + 6, p.y + 6, p.w - 12, p.h - 12);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.4;
        ctx.strokeRect(p.x + 1.5, p.y + 1.5, p.w - 3, p.h - 3);
        ctx.strokeStyle = '#f8fafc';
        ctx.setLineDash([8, 8]);
        ctx.strokeRect(p.x + 1.5, p.y + 1.5, p.w - 3, p.h - 3);
        ctx.setLineDash([]);
        // Blinking amber roadwork corner beacons
        const blink = Math.floor(elapsed * 3.5) % 2 === 0;
        ctx.fillStyle = blink ? '#fbbf24' : '#78350f';
        const corners = [
          [p.x + 3, p.y + 3],
          [p.x + p.w - 3, p.y + 3],
          [p.x + 3, p.y + p.h - 3],
          [p.x + p.w - 3, p.y + p.h - 3],
        ];
        for (const [cx, cy] of corners) {
          ctx.beginPath();
          ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (p.type === 'kiosk') {
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(p.x + 4, p.y + 5, p.w, p.h);
        ctx.fillStyle = isDay ? '#334155' : '#1e293b';
        roundRect(ctx, p.x, p.y, p.w, p.h, 4);
        ctx.fill();
        ctx.fillStyle = isDay ? 'rgba(125, 211, 252, 0.25)' : 'rgba(56, 189, 248, 0.18)';
        ctx.fillRect(p.x + 4, p.y + 4, p.w - 8, p.h - 8);
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.5)';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
      }
    }

    // Streetlamp fixture poles
    for (const lamp of map.streetlamps || []) {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.arc(lamp.x + 2, lamp.y + 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(lamp.x, lamp.y, 3.6, 0, Math.PI * 2);
      ctx.fill();
      if (tod !== 'day') {
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.arc(lamp.x, lamp.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Buildings & environmental blockades (water, turf, rail, containers)
    const shadX = tod === 'dusk' ? 14 : 10;
    const shadY = tod === 'dusk' ? 12 : 10;
    for (const b of map.buildings) {
      if (b.roofType === 'water') {
        ctx.fillStyle = isDay ? '#0e2d45' : tod === 'dusk' ? '#0b2236' : '#071726';
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = isDay ? 'rgba(125, 211, 252, 0.14)' : 'rgba(56, 189, 248, 0.1)';
        ctx.lineWidth = 1.2;
        const drift = (elapsed * 10) % 28;
        ctx.beginPath();
        for (let wy = b.y + 18; wy < b.y + b.h - 10; wy += 24) {
          for (let wx = b.x + 12 + ((wy % 48) === 0 ? drift : -drift * 0.6); wx < b.x + b.w - 28; wx += 44) {
            ctx.moveTo(wx, wy);
            ctx.lineTo(wx + 18, wy);
          }
        }
        ctx.stroke();
        ctx.strokeStyle = isDay ? 'rgba(148, 163, 184, 0.45)' : 'rgba(148, 163, 184, 0.3)';
        ctx.lineWidth = 3;
        ctx.strokeRect(b.x + 1.5, b.y + 1.5, b.w - 3, b.h - 3);
      } else if (b.roofType === 'turf') {
        ctx.fillStyle = isDay ? '#1b4332' : tod === 'dusk' ? '#163528' : '#10281e';
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.fillStyle = isDay ? 'rgba(52, 211, 153, 0.06)' : 'rgba(52, 211, 153, 0.04)';
        for (let sx = b.x; sx < b.x + b.w; sx += 36) {
          ctx.fillRect(sx, b.y, 18, b.h);
        }
        ctx.strokeStyle = isDay ? 'rgba(203, 213, 225, 0.38)' : 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 2;
        ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
      } else if (b.roofType === 'rail') {
        ctx.fillStyle = isDay ? '#1c222b' : '#141920';
        ctx.fillRect(b.x, b.y, b.w, b.h);
        if (b.w >= b.h) {
          // Horizontal sleepers & twin steel rails
          ctx.fillStyle = 'rgba(71, 85, 105, 0.42)';
          for (let rx = b.x + 8; rx < b.x + b.w - 8; rx += 14) {
            ctx.fillRect(rx, b.y + 12, 3, b.h - 24);
          }
          ctx.strokeStyle = isDay ? 'rgba(148, 163, 184, 0.55)' : 'rgba(148, 163, 184, 0.35)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          const tracks = Math.max(1, Math.floor(b.h / 48));
          for (let t = 0; t < tracks; t++) {
            const ty = b.y + ((t + 0.5) * b.h) / tracks;
            ctx.moveTo(b.x, ty - 8);
            ctx.lineTo(b.x + b.w, ty - 8);
            ctx.moveTo(b.x, ty + 8);
            ctx.lineTo(b.x + b.w, ty + 8);
          }
          ctx.stroke();
        } else {
          // Vertical sleepers & steel rails
          ctx.fillStyle = 'rgba(71, 85, 105, 0.42)';
          for (let ry = b.y + 8; ry < b.y + b.h - 8; ry += 14) {
            ctx.fillRect(b.x + 12, ry, b.w - 24, 3);
          }
          ctx.strokeStyle = isDay ? 'rgba(148, 163, 184, 0.55)' : 'rgba(148, 163, 184, 0.35)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          const tracks = Math.max(1, Math.floor(b.w / 48));
          for (let t = 0; t < tracks; t++) {
            const tx = b.x + ((t + 0.5) * b.w) / tracks;
            ctx.moveTo(tx - 8, b.y);
            ctx.lineTo(tx - 8, b.y + b.h);
            ctx.moveTo(tx + 8, b.y);
            ctx.lineTo(tx + 8, b.y + b.h);
          }
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
        ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
      } else if (b.roofType === 'container') {
        ctx.fillStyle = tod === 'day' ? 'rgba(0, 0, 0, 0.38)' : 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(b.x + 6, b.y + 7, b.w, b.h);
        ctx.fillStyle = b.color || (isDay ? '#7c2d12' : '#5c220e');
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (b.w >= b.h) {
          for (let rx = b.x + 8; rx < b.x + b.w - 4; rx += 9) {
            ctx.moveTo(rx, b.y + 2);
            ctx.lineTo(rx, b.y + b.h - 2);
          }
        } else {
          for (let ry = b.y + 8; ry < b.y + b.h - 4; ry += 9) {
            ctx.moveTo(b.x + 2, ry);
            ctx.lineTo(b.x + b.w - 2, ry);
          }
        }
        ctx.stroke();
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(b.x + 0.75, b.y + 0.75, b.w - 1.5, b.h - 1.5);
      } else {
        ctx.fillStyle = tod === 'day' ? 'rgba(0, 0, 0, 0.36)' : 'rgba(0, 0, 0, 0.48)';
        ctx.fillRect(b.x + shadX, b.y + shadY, b.w, b.h);

        if (b.roofType === 'civic') ctx.fillStyle = isDay ? '#2e3b4e' : '#222b38';
        else if (b.roofType === 'wall') ctx.fillStyle = isDay ? '#425064' : '#313c4d';
        else if (b.roofType === 'concrete') ctx.fillStyle = isDay ? '#28313f' : '#1d242f';
        else ctx.fillStyle = isDay ? '#222b38' : '#181f29';
        ctx.fillRect(b.x, b.y, b.w, b.h);

        ctx.strokeStyle = isDay ? 'rgba(148, 163, 184, 0.3)' : 'rgba(148, 163, 184, 0.2)';
        ctx.lineWidth = 2;
        ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);

        if (b.w > 90 && b.h > 80) {
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
          ctx.lineWidth = 1;
          ctx.strokeRect(b.x + 10, b.y + 10, b.w - 20, b.h - 20);

          ctx.fillStyle = isDay ? '#354154' : '#283242';
          ctx.fillRect(b.x + 20, b.y + 20, 26, 18);
          ctx.strokeStyle = 'rgba(148,163,184,0.18)';
          ctx.strokeRect(b.x + 20, b.y + 20, 26, 18);
        }
      }

      if (b.label && b.w > 64) {
        ctx.save();
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillStyle =
          b.roofType === 'water'
            ? 'rgba(186, 230, 253, 0.42)'
            : b.roofType === 'turf'
              ? 'rgba(167, 243, 208, 0.42)'
              : isDay
                ? 'rgba(203, 213, 225, 0.42)'
                : 'rgba(148, 163, 184, 0.35)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.label, b.x + b.w * 0.5, b.y + b.h * 0.5);
        ctx.restore();
      }
    }

    // Wind & Time-of-Day indicator in top-right map edge
    const wind = state.mission.wind;
    if (wind) {
      const wx = map.width - 78;
      const wy = 44;
      const ang = Math.atan2(wind.y, wind.x);
      ctx.save();
      ctx.translate(wx, wy);
      ctx.fillStyle = 'rgba(15, 21, 29, 0.78)';
      roundRect(ctx, -46, -20, 92, 40, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
      ctx.stroke();
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'center';
      ctx.fillText(`WIND · ${tod.toUpperCase()}`, 0, -6);
      ctx.translate(0, 8);
      ctx.rotate(ang);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(14, 0);
      ctx.lineTo(8, -5);
      ctx.moveTo(14, 0);
      ctx.lineTo(8, 5);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawDecals(ctx, state) {
    const decals = state.decals || [];
    for (let i = 0; i < decals.length; i++) {
      const d = decals[i];
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.angle || 0);
      if (d.type === 'scorch') {
        const grad = ctx.createRadialGradient(0, 0, 3, 0, 0, d.size);
        grad.addColorStop(0, 'rgba(9, 10, 12, 0.78)');
        grad.addColorStop(0.6, 'rgba(24, 24, 27, 0.45)');
        grad.addColorStop(1, 'rgba(24, 24, 27, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, d.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.type === 'wet') {
        const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, d.size);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
        grad.addColorStop(0.65, 'rgba(14, 165, 233, 0.08)');
        grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, d.size * 1.25, d.size * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.type === 'sign') {
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = '#78716c';
        ctx.fillRect(-7, -1, 14, 2);
        ctx.fillStyle = d.color || '#e2e8f0';
        ctx.fillRect(0, -6, 9, 12);
        ctx.fillStyle = '#334155';
        ctx.fillRect(2, -3, 5, 1.5);
        ctx.fillRect(2, 1, 5, 1.5);
      }
      ctx.restore();
    }
  }

  drawHazards(ctx, state, tod) {
    const hazards = state.hazards || [];
    if (hazards.length === 0) return;
    const { elapsed } = state;
    const isDay = tod === 'day';

    for (let i = 0; i < hazards.length; i++) {
      const hz = hazards[i];
      ctx.save();
      ctx.translate(hz.x, hz.y);

      if (hz.type === 'rubble') {
        const grad = ctx.createRadialGradient(0, 0, hz.r * 0.15, 0, 0, hz.r);
        grad.addColorStop(0, 'rgba(120, 113, 108, 0.42)');
        grad.addColorStop(0.75, 'rgba(87, 83, 78, 0.24)');
        grad.addColorStop(1, 'rgba(87, 83, 78, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, hz.r, 0, Math.PI * 2);
        ctx.fill();

        for (let k = 0; k < 14; k++) {
          const ang = k * 2.39996 + hz.x * 0.01;
          const dist = hz.r * (0.18 + ((k * 37) % 100) / 145);
          const rx = Math.cos(ang) * dist;
          const ry = Math.sin(ang) * dist;
          ctx.fillStyle = k % 3 === 0 ? '#b45309' : k % 2 === 0 ? '#78716c' : '#a8a29e';
          ctx.fillRect(rx - 3, ry - 2, 6, 4);
        }

        ctx.strokeStyle = 'rgba(245, 158, 11, 0.34)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, hz.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(253, 230, 138, 0.72)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('RUBBLE', 0, hz.r + 9);
      } else if (hz.type === 'fuel_spill') {
        const alpha = Math.max(0.25, hz.intensity ?? 1);
        const grad = ctx.createRadialGradient(0, 0, hz.r * 0.1, 0, 0, hz.r);
        grad.addColorStop(0, `rgba(17, 24, 39, ${(0.82 * alpha).toFixed(2)})`);
        grad.addColorStop(0.5, `rgba(88, 28, 135, ${(0.42 * alpha).toFixed(2)})`);
        grad.addColorStop(0.8, `rgba(14, 116, 144, ${(0.28 * alpha).toFixed(2)})`);
        grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, hz.r * 1.12, hz.r * 0.86, 0.25, 0, Math.PI * 2);
        ctx.fill();

        const pulse = 0.45 + 0.3 * Math.sin(elapsed * 4.2 + i);
        ctx.strokeStyle = `rgba(249, 115, 22, ${(pulse * alpha).toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.ellipse(0, 0, hz.r * 1.05, hz.r * 0.8, 0.25, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        ctx.fillStyle = `rgba(251, 146, 60, ${(0.88 * alpha).toFixed(2)})`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('FUEL SLICK', 0, 0);
      } else if (hz.type === 'flood_water') {
        const grad = ctx.createRadialGradient(0, 0, hz.r * 0.15, 0, 0, hz.r);
        grad.addColorStop(0, isDay ? 'rgba(14, 116, 144, 0.44)' : 'rgba(12, 74, 110, 0.48)');
        grad.addColorStop(0.75, 'rgba(56, 189, 248, 0.2)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, hz.r * 1.15, hz.r * 0.85, -0.18, 0, Math.PI * 2);
        ctx.fill();

        const rip = ((elapsed * 14 + i * 19) % Math.max(12, hz.r * 0.72)) + 6;
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.28)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, rip * 1.1, rip * 0.8, -0.18, 0, Math.PI * 2);
        ctx.stroke();

        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(125, 211, 252, 0.76)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('FLOODWATER', 0, hz.r * 0.85 + 9);
      }

      ctx.restore();
    }
  }

  drawZonesAndExits(ctx, state) {
    const { map, elapsed, breachCount, breachTimer } = state;

    for (const ex of map.exits) {
      const pulse = 0.22 + 0.12 * Math.sin(elapsed * 3.2);
      ctx.fillStyle = `rgba(16, 185, 129, ${pulse * 0.55})`;
      ctx.fillRect(ex.x, ex.y, ex.w, ex.h);

      ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      ctx.strokeRect(ex.x + 1, ex.y + 1, ex.w - 2, ex.h - 2);
      ctx.setLineDash([]);

      const cx = ex.x + ex.w * 0.5;
      const cy = ex.y + ex.h * 0.5;
      const ang = Math.atan2(ex.dirY, ex.dirX);
      const isHorizExit = ex.dirX !== 0;

      const chevX = cx;
      const chevY = isHorizExit ? cy + 16 : cy + (ex.dirY < 0 ? -7 : 7);

      ctx.save();
      ctx.translate(chevX, chevY);
      ctx.rotate(ang);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.2;
      const slide = (elapsed * 18) % 12;
      for (let k = -1; k <= 1; k++) {
        const ox = k * 10 + slide - 6;
        ctx.beginPath();
        ctx.moveTo(ox - 5, -6);
        ctx.lineTo(ox + 2, 0);
        ctx.lineTo(ox - 5, 6);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#6ee7b7';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (isHorizExit) {
        const lx = ex.dirX < 0 ? ex.x + ex.w + 34 : ex.x - 34;
        ctx.fillText(ex.label, lx, cy);
      } else {
        const ly = ex.dirY < 0 ? ex.y + ex.h + 12 : ex.y - 12;
        ctx.fillText(ex.label, cx, ly);
      }
      ctx.restore();
    }

    for (const pz of map.protectedZones) {
      const underAttack = breachCount >= 4;
      const flash = underAttack ? 0.3 + 0.25 * Math.sin(elapsed * 9) : 0.12;
      const isCircle = pz.shape === 'circle';
      ctx.fillStyle = underAttack
        ? `rgba(239, 68, 68, ${flash})`
        : 'rgba(56, 189, 248, 0.08)';
      ctx.strokeStyle = underAttack ? '#ef4444' : 'rgba(56, 189, 248, 0.58)';
      ctx.lineWidth = underAttack ? 2.5 : 1.6;
      ctx.setLineDash([8, 6]);

      if (isCircle) {
        ctx.beginPath();
        ctx.arc(pz.cx, pz.cy, pz.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillRect(pz.x, pz.y, pz.w, pz.h);
        ctx.strokeRect(pz.x, pz.y, pz.w, pz.h);
      }
      ctx.setLineDash([]);

      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillStyle = underAttack ? '#fca5a5' : 'rgba(125, 211, 252, 0.85)';
      ctx.textAlign = 'center';
      if (isCircle) {
        ctx.fillText(pz.label, pz.cx, pz.cy - pz.r - 8);
      } else {
        ctx.fillText(pz.label, pz.x + pz.w * 0.5, pz.y + 16);
      }

      if (breachTimer > 0.2) {
        const ratio = Math.min(1, breachTimer / 10);
        const bw = isCircle ? Math.min(110, pz.r * 1.6) : Math.min(140, pz.w - 16);
        const bx = isCircle ? pz.cx - bw * 0.5 : pz.x + (pz.w - bw) * 0.5;
        const by = isCircle ? pz.cy + pz.r + 8 : pz.y + 26;
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(bx, by, bw, 7);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(bx, by, bw * ratio, 7);
      }
    }
  }

  drawPathsAndPreviews(ctx, state, interaction) {
    const { squads, selectedSquadId, elapsed } = state;

    for (const sq of squads) {
      if (sq.downed) continue;
      const isSel = sq.id === selectedSquadId;

      if (sq.arrestReturnPath && sq.arrestReturnPath.length > 0) {
        ctx.save();
        ctx.strokeStyle = isSel ? hexWithAlpha(sq.color, 0.52) : hexWithAlpha(sq.color, 0.25);
        ctx.lineWidth = isSel ? 2.0 : 1.4;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        const startPt = sq.path.length > 0 ? sq.path[sq.path.length - 1] : { x: sq.x, y: sq.y };
        ctx.moveTo(startPt.x, startPt.y);
        for (const rwp of sq.arrestReturnPath) {
          ctx.lineTo(rwp.x, rwp.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        const endR = sq.arrestReturnPath[sq.arrestReturnPath.length - 1];
        ctx.fillStyle = isSel ? hexWithAlpha(sq.color, 0.7) : hexWithAlpha(sq.color, 0.35);
        ctx.beginPath();
        ctx.arc(endR.x, endR.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (sq.path.length > 0) {
        ctx.save();
        ctx.strokeStyle = isSel ? sq.color : hexWithAlpha(sq.color, 0.45);
        ctx.lineWidth = isSel ? 2.6 : 1.8;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(sq.x, sq.y);
        for (const wp of sq.path) {
          ctx.lineTo(wp.x, wp.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Walk the path tracking effective formation & facing so ghosts preview accurately
        let activeForm = sq.formation;
        let lastFacing = sq.facingOverride;
        let prevPt = { x: sq.x, y: sq.y };

        for (let i = 0; i < sq.path.length; i++) {
          const wp = sq.path[i];
          const isLast = i === sq.path.length - 1;
          if (wp.formation) activeForm = wp.formation;
          if (wp.clearFacing) lastFacing = null;
          if (wp.facing !== null && wp.facing !== undefined) lastFacing = wp.facing;

          // Ranged ability planned target preview line & area
          if (wp.ability && wp.ability.target) {
            const ab = sq.abilities.find((a) => a.id === wp.ability.id);
            const t = wp.ability.target;
            ctx.save();
            ctx.strokeStyle = isSel ? 'rgba(251, 191, 36, 0.72)' : 'rgba(251, 191, 36, 0.28)';
            ctx.lineWidth = 1.6;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(wp.x, wp.y);
            ctx.lineTo(t.x, t.y);
            ctx.stroke();
            ctx.setLineDash([]);

            if (ab?.id === 'water_sweep' || ab?.id === 'baton_rounds') {
              const isBaton = ab.id === 'baton_rounds';
              const ang = Math.atan2(t.y - wp.y, t.x - wp.x);
              const minLen = isBaton ? 105 : 125;
              const len = Math.min(ab.range || 300, Math.max(minLen, Math.hypot(t.x - wp.x, t.y - wp.y)));
              const halfArc = isBaton ? (ab.arcHalfAngle || 0.45) : (ab.sweepHalfAngle || 0.62);
              ctx.fillStyle = isBaton
                ? (isSel ? 'rgba(245, 158, 11, 0.14)' : 'rgba(245, 158, 11, 0.05)')
                : (isSel ? 'rgba(56, 189, 248, 0.12)' : 'rgba(56, 189, 248, 0.04)');
              ctx.strokeStyle = isBaton
                ? (isSel ? 'rgba(245, 158, 11, 0.72)' : 'rgba(245, 158, 11, 0.3)')
                : (isSel ? 'rgba(56, 189, 248, 0.6)' : 'rgba(56, 189, 248, 0.25)');
              ctx.beginPath();
              ctx.moveTo(wp.x, wp.y);
              ctx.arc(wp.x, wp.y, len, ang - halfArc, ang + halfArc);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            } else {
              const rad = ab?.radius || 20;
              ctx.fillStyle = isSel ? 'rgba(251, 191, 36, 0.12)' : 'rgba(251, 191, 36, 0.04)';
              ctx.strokeStyle = isSel ? 'rgba(251, 191, 36, 0.65)' : 'rgba(251, 191, 36, 0.28)';
              ctx.beginPath();
              ctx.arc(t.x, t.y, rad, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              if (ab?.glyph) {
                ctx.font = '700 11px sans-serif';
                ctx.fillStyle = '#fde68a';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(ab.glyph, t.x, t.y);
              }
            }
            ctx.restore();
          }

          // Mid-path or in-place facing indicator cone
          const isInPlaceNode = Math.hypot(wp.x - sq.x, wp.y - sq.y) < 14;
          if (wp.facing !== null && wp.facing !== undefined && (!isLast || isInPlaceNode)) {
            ctx.save();
            ctx.translate(wp.x, wp.y);
            ctx.rotate(wp.facing);
            ctx.fillStyle = isSel ? 'rgba(253, 224, 71, 0.16)' : 'rgba(253, 224, 71, 0.08)';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, 34, -0.52, 0.52);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(30, 0);
            ctx.lineTo(23, -5);
            ctx.moveTo(30, 0);
            ctx.lineTo(23, 5);
            ctx.stroke();
            ctx.restore();
          }

          // Order badges right on the waypoint node
          if (hasWaypointOrders(wp)) {
            this.drawWaypointOrderBadges(ctx, sq, wp, i === 0, isSel, elapsed);
          }

          // Final destination formation ghost (skip stale ghost for squad currently dragging a new path)
          if (isLast && !(isSel && interaction.mode === 'draw_path')) {
            const pathChain = [{ x: sq.x, y: sq.y }, ...sq.path];
            const moveAng = computePolylineEndAngle(pathChain, sq.angle, 24);
            const ghostAng = lastFacing !== null ? lastFacing : moveAng;
            this.drawFormationGhost(ctx, sq, wp.x, wp.y, ghostAng, isSel ? 0.52 : 0.22, activeForm);
          }

          prevPt = wp;
        }
        ctx.restore();
      }
    }

    // Hover highlight dot when mouse hovers over any editable path
    if (interaction.hoveredPath && interaction.mode === 'idle') {
      const hp = interaction.hoveredPath;
      ctx.save();
      ctx.strokeStyle = '#fde68a';
      ctx.fillStyle = 'rgba(253, 230, 138, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hp.x, hp.y, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(12, 16, 21, 0.85)';
      ctx.textAlign = 'center';
      ctx.fillText('R-CLICK: ORDERS', hp.x + 1, hp.y - 13);
      ctx.fillStyle = '#fde68a';
      ctx.fillText('R-CLICK: ORDERS', hp.x, hp.y - 14);
      ctx.restore();
    }

    const sel = squads.find((s) => s.id === selectedSquadId);
    if (sel && !sel.downed && interaction.mode === 'draw_path') {
      ctx.save();
      const prefix = interaction.draftPrefix || [];
      const draft = interaction.draftPath || [];
      const detour = interaction.liveDetour || [];
      const baseLast =
        draft[draft.length - 1] || prefix[prefix.length - 1] || { x: sel.x, y: sel.y };
      const rad = sel.isVehicle ? 20 : 12;
      const mw = interaction.mouseWorld;
      const livePt =
        detour.length === 0 &&
        mw &&
        isSegmentClear(state.map, baseLast.x, baseLast.y, mw.x, mw.y, rad)
          ? mw
          : null;

      ctx.strokeStyle = sel.color;
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(sel.x, sel.y);
      for (const pt of prefix) ctx.lineTo(pt.x, pt.y);
      for (const pt of draft) ctx.lineTo(pt.x, pt.y);
      for (const pt of detour) ctx.lineTo(pt.x, pt.y);
      if (livePt) ctx.lineTo(livePt.x, livePt.y);
      ctx.stroke();
      ctx.setLineDash([]);

      const chain = [{ x: sel.x, y: sel.y }, ...prefix, ...draft, ...detour];
      if (livePt) chain.push(livePt);
      const end = chain.length > 1 ? chain[chain.length - 1] : null;
      if (end) {
        let previewForm = sel.formation;
        let lockedFacing = sel.facingOverride;
        for (const pwp of prefix) {
          if (pwp.formation) previewForm = pwp.formation;
          if (pwp.clearFacing) lockedFacing = null;
          if (pwp.facing !== null && pwp.facing !== undefined) lockedFacing = pwp.facing;
        }

        const rawAng =
          lockedFacing !== null
            ? lockedFacing
            : computePolylineEndAngle(chain, sel.angle, 24);

        if (this._dragGhostAngle === null || this._dragGhostSquadId !== sel.id) {
          this._dragGhostAngle = rawAng;
          this._dragGhostSquadId = sel.id;
        } else {
          this._dragGhostAngle = lerpAngle(this._dragGhostAngle, rawAng, 0.35);
        }

        this.drawFormationGhost(ctx, sel, end.x, end.y, this._dragGhostAngle, 0.78, previewForm);
      }
      ctx.restore();
    } else {
      this._dragGhostAngle = null;
      this._dragGhostSquadId = null;
    }

    if (
      sel &&
      !sel.downed &&
      (interaction.mode === 'rotate_facing' || interaction.mode === 'waypoint_facing') &&
      interaction.anchor
    ) {
      ctx.save();
      const { anchor, facingAngle } = interaction;
      if (interaction.mode === 'rotate_facing') {
        ctx.strokeStyle = hexWithAlpha(sel.color, 0.65);
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(sel.x, sel.y);
        ctx.lineTo(anchor.x, anchor.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Bright golden facing arrow & vision cone
      ctx.save();
      ctx.translate(anchor.x, anchor.y);
      ctx.rotate(facingAngle);
      ctx.fillStyle = 'rgba(253, 224, 71, 0.16)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 52, -0.58, 0.58);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(anchor.x, anchor.y);
      ctx.lineTo(anchor.x + Math.cos(facingAngle) * 50, anchor.y + Math.sin(facingAngle) * 50);
      ctx.stroke();

      // Determine formation active at this waypoint
      let formId = sel.formation;
      if (interaction.mode === 'waypoint_facing' && interaction.waypointEdit) {
        for (let k = 0; k <= interaction.waypointEdit.wpIndex; k++) {
          if (sel.path[k]?.formation) formId = sel.path[k].formation;
        }
      }
      this.drawFormationGhost(ctx, sel, anchor.x, anchor.y, facingAngle, 0.9, formId);
      ctx.restore();
    }
  }

  drawWaypointOrderBadges(ctx, sq, wp, isCurrent, isSel, elapsed) {
    ctx.save();
    // Base node dot
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = isSel ? sq.color : hexWithAlpha(sq.color, 0.6);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wp.x, wp.y, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Go-Code badge (bold A/B/C circle, pulses when squad is actively holding there)
    if (wp.goCode && GO_CODES[wp.goCode]) {
      const def = GO_CODES[wp.goCode];
      const waitingHere = isCurrent && sq.waitingGoCode === wp.goCode;
      if (waitingHere) {
        const pr = 12 + ((elapsed * 26) % 16);
        const pa = Math.max(0, 1 - (pr - 12) / 16) * 0.7;
        ctx.strokeStyle = hexWithAlpha(def.color, pa);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(wp.x, wp.y, pr, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = def.color;
      ctx.beginPath();
      ctx.arc(wp.x, wp.y, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0c1015';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#0c1015';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(def.letter, wp.x, wp.y + 0.5);
    }

    // Compact stacked order tags above the waypoint
    const tags = [];
    if (wp.formation && FORMATIONS[wp.formation]) {
      tags.push({ text: FORMATIONS[wp.formation].label.toUpperCase(), color: sq.color });
    }
    if (wp.ability && wp.ability.id) {
      const ab = sq.abilities.find((a) => a.id === wp.ability.id);
      if (ab) tags.push({ text: `${ab.glyph} ${ab.name.toUpperCase()}`, color: '#fbbf24' });
    }
    if (wp.pauseDuration > 0) {
      const secs = isCurrent && wp._pauseLeft > 0 ? `${wp._pauseLeft.toFixed(1)}s` : `${wp.pauseDuration}s`;
      tags.push({ text: `⏱ ${secs}`, color: '#cbd5e1' });
      if (isCurrent && wp._pauseLeft > 0) {
        const frac = wp._pauseLeft / wp.pauseDuration;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(wp.x, wp.y, 13, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * frac);
        ctx.stroke();
      }
    }

    if (tags.length > 0) {
      ctx.font = '700 8.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      let oy = wp.y - 16;
      for (const tag of tags) {
        const tw = ctx.measureText(tag.text).width + 8;
        ctx.fillStyle = 'rgba(12, 16, 22, 0.9)';
        roundRect(ctx, wp.x - tw * 0.5, oy - 7, tw, 13, 3);
        ctx.fill();
        ctx.strokeStyle = hexWithAlpha(tag.color, 0.75);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = tag.color;
        ctx.fillText(tag.text, wp.x, oy - 0.5);
        oy -= 15;
      }
    }
    ctx.restore();
  }

  drawFormationGhost(ctx, squad, cx, cy, angle, alpha = 0.5, formationId = squad.formation) {
    const slots = computeFormationWorldSlots(squad, cx, cy, angle, formationId);
    ctx.save();
    ctx.globalAlpha = alpha;

    ctx.strokeStyle = squad.color;
    ctx.lineWidth = 1.6;
    const tipX = cx + Math.cos(angle) * 34;
    const tipY = cy + Math.sin(angle) * 34;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    for (const s of slots) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      if (squad.isVehicle) {
        ctx.strokeStyle = squad.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(-26, -14, 52, 28);
      } else {
        ctx.fillStyle = hexWithAlpha(squad.color, 0.35);
        ctx.strokeStyle = squad.color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (squad.type === 'shield') {
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, 0, 10, -0.75, 0.75);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  drawCrowd(ctx, state) {
    const { crowd, elapsed, squads } = state;

    for (let i = 0; i < crowd.length; i++) {
      const p = crowd[i];
      if (!p.active) continue;

      ctx.save();
      ctx.translate(p.x, p.y);

      // Instigator pulsing megaphone radar ring
      if (p.state === CROWD_STATE.INSTIGATOR) {
        const pulseR = 14 + ((elapsed * 42 + p.id * 9) % 42);
        const pulseA = Math.max(0, 1 - (pulseR - 14) / 42) * 0.55;
        ctx.strokeStyle = `rgba(239, 68, 68, ${pulseA})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Agitation halo on peaceful protesters nearing radicalization
      if (p.state === CROWD_STATE.PEACEFUL && p.anger > 45) {
        ctx.strokeStyle = `rgba(245, 158, 11, ${(p.anger - 45) / 55})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.rotate(p.angle);

      const stride = Math.sin(p.walkPhase || 0);
      const bobX = stride * 0.9;
      const armSwing = stride * 2.4;

      // Ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.beginPath();
      ctx.ellipse(1.5, 2.5, 6.8, 8.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Jacket color by state
      let jacket = CROWD_COLORS.peaceful;
      if (p.state === CROWD_STATE.INSTIGATOR) jacket = CROWD_COLORS.instigator;
      else if (p.state === CROWD_STATE.RIOTER) jacket = CROWD_COLORS.rioter;
      else if (p.state === CROWD_STATE.DISPERSING) jacket = CROWD_COLORS.dispersing;
      else if (p.anger > 60) jacket = CROWD_COLORS.agitated;

      // Animated arms
      ctx.strokeStyle = jacket;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      // Left arm
      ctx.beginPath();
      ctx.moveTo(0, -6.2);
      if (p.gasExposure > 0.25 || p.stunTimer > 0) {
        // Shielding eyes/coughing posture
        ctx.lineTo(4.5, -3.5);
      } else {
        ctx.lineTo(3.5 + armSwing, -6.8);
      }
      ctx.stroke();

      // Right arm (wind-up throw, megaphone, or placard hold)
      ctx.beginPath();
      ctx.moveTo(0, 6.2);
      if (p.throwAnim > 0) {
        const thrust = Math.sin((p.throwAnim / 0.42) * Math.PI);
        ctx.lineTo(5 + thrust * 5.5, 4.2);
      } else if (p.state === CROWD_STATE.INSTIGATOR) {
        ctx.lineTo(5.8, 3.8);
      } else if (p.gasExposure > 0.25 || p.stunTimer > 0) {
        ctx.lineTo(4.5, 3.5);
      } else {
        ctx.lineTo(3.5 - armSwing, 6.8);
      }
      ctx.stroke();

      // Torso / shoulders
      ctx.fillStyle = jacket;
      ctx.beginPath();
      ctx.ellipse(bobX, 0, 5.4, 7.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Head / hood
      ctx.fillStyle = p.state === CROWD_STATE.RIOTER ? '#1e293b' : '#d6b49c';
      ctx.beginPath();
      ctx.arc(1.2 + bobX, 0, 3.8, 0, Math.PI * 2);
      ctx.fill();

      // Hair / beanie detail on peaceful protesters
      if (p.state === CROWD_STATE.PEACEFUL || p.state === CROWD_STATE.DISPERSING) {
        ctx.fillStyle = p.seed > 0.5 ? '#334155' : '#573d2c';
        ctx.beginPath();
        ctx.arc(0.4 + bobX, 0, 3.5, Math.PI * 0.65, Math.PI * 1.35);
        ctx.fill();
      }

      // Megaphone cone on Instigator
      if (p.state === CROWD_STATE.INSTIGATOR) {
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(6, 3.5);
        ctx.lineTo(12, 1.2);
        ctx.lineTo(12, 6.2);
        ctx.closePath();
        ctx.fill();
      }

      // Waving protest placard sign
      if (p.hasSign && p.state === CROWD_STATE.PEACEFUL) {
        const wave = Math.sin(elapsed * 4.2 + p.id) * 0.18;
        ctx.save();
        ctx.rotate(p.signAngle + wave);
        ctx.fillStyle = p.signColor || '#e2e8f0';
        ctx.fillRect(5.2, -7.5, 3.8, 15);
        ctx.fillStyle = '#334155';
        ctx.fillRect(6.2, -4.5, 1.6, 9);
        ctx.restore();
      }

      ctx.restore();

      if (p.stunTimer > 0) {
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 11, elapsed * 5, elapsed * 5 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (p.state === CROWD_STATE.INSTIGATOR) {
        ctx.save();
        ctx.translate(p.x, p.y - 14);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(0, 5);
        ctx.lineTo(-5, -2);
        ctx.lineTo(0, -7);
        ctx.lineTo(5, -2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fef2f2';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Arrest progress ring
    for (const sq of squads) {
      if (sq.type !== 'snatch' || sq.downed) continue;
      const lead = sq.members.find((m) => !m.downed);
      if (!lead || lead.arrestingId === null || lead.arrestProgress <= 0) continue;
      const target = lead.arrestingIsJournalist
        ? (state.journalists || []).find((j) => j.id === lead.arrestingId)
        : crowd.find((p) => p.id === lead.arrestingId);
      if (!target) continue;

      ctx.save();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(target.x, target.y, 15, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = lead.arrestingIsJournalist ? '#facc15' : '#34d399';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(
        target.x,
        target.y,
        15,
        -Math.PI * 0.5,
        -Math.PI * 0.5 + Math.PI * 2 * lead.arrestProgress
      );
      ctx.stroke();
      ctx.restore();
    }
  }

  drawJournalists(ctx, state) {
    const journalists = state.journalists;
    if (!journalists || journalists.length === 0) return;
    const { elapsed } = state;

    for (let i = 0; i < journalists.length; i++) {
      const j = journalists[i];
      if (!j.active) continue;

      const isStunned = j.stunTimer > 0;
      const isAlert = j.alertFlashTimer > 0 && !isStunned;

      ctx.save();
      ctx.translate(j.x, j.y);

      // Subtle camera observation wedge when actively filming
      if (!isStunned) {
        ctx.save();
        ctx.rotate(j.angle);
        const coneLen = isAlert ? 92 : 66;
        const halfSpread = 0.38;
        const coneGrad = ctx.createRadialGradient(8, 0, 4, 8, 0, coneLen);
        coneGrad.addColorStop(0, isAlert ? 'rgba(250, 204, 21, 0.34)' : 'rgba(217, 249, 157, 0.16)');
        coneGrad.addColorStop(1, 'rgba(217, 249, 157, 0)');
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.arc(8, 0, coneLen, -halfSpread, halfSpread);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Subtle neutral-observer ground halo
      ctx.strokeStyle = isAlert
        ? 'rgba(250, 204, 21, 0.85)'
        : isStunned
          ? 'rgba(251, 191, 36, 0.45)'
          : 'rgba(190, 242, 100, 0.55)';
      ctx.lineWidth = isAlert ? 2.0 : 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(j.angle);

      const stride = Math.sin(j.walkPhase || 0);
      const bobX = stride * 0.85;

      // Ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath();
      ctx.ellipse(1.5, 2.5, 7.0, 8.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Dark slate sleeves reaching forward to hold the point-and-shoot camera (or shielding eyes if stunned)
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -6.2);
      if (isStunned) {
        ctx.lineTo(4.2, -3.2);
      } else {
        ctx.lineTo(6.2, -2.5);
      }
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, 6.2);
      if (isStunned) {
        ctx.lineTo(4.2, 3.2);
      } else {
        ctx.lineTo(6.2, 2.5);
      }
      ctx.stroke();

      // Distinct High-Vis Press Vest torso (bright lime-yellow with crisp reflective silver strips)
      ctx.fillStyle = '#bef264';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(bobX, 0, 5.6, 8.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Reflective silver high-vis shoulder bands
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(bobX - 2.6, -5.6);
      ctx.lineTo(bobX + 2.6, -5.6);
      ctx.moveTo(bobX - 2.6, 5.6);
      ctx.lineTo(bobX + 2.6, 5.6);
      ctx.stroke();

      // Head & dark hair
      ctx.fillStyle = '#d6b49c';
      ctx.beginPath();
      ctx.arc(1.1 + bobX, 0, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(0.3 + bobX, 0, 3.5, Math.PI * 0.62, Math.PI * 1.38);
      ctx.fill();

      // Point-and-shoot camera held forward
      if (!isStunned) {
        // Camera body
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 0.8;
        ctx.fillRect(5.6, -3.8, 4.2, 7.6);
        ctx.strokeRect(5.6, -3.8, 4.2, 7.6);
        // Compact lens barrel + cyan lens glint
        ctx.fillStyle = '#334155';
        ctx.fillRect(9.5, -1.8, 2.1, 3.6);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(10.8, -1.1, 0.9, 2.2);
        // Flash emitter window on top-right of camera body
        ctx.fillStyle = j.flashTimer > 0 ? '#ffffff' : '#fef08a';
        ctx.fillRect(8.4, 1.8, 1.5, 1.5);
      }

      // Active point-and-shoot camera flash burst!
      if (j.flashTimer > 0 && !isStunned) {
        const fRatio = Math.min(1, j.flashTimer / 0.35);
        // Wide directional flash light cone
        const fCone = ctx.createRadialGradient(11, 1.5, 2, 11, 1.5, 86);
        fCone.addColorStop(0, `rgba(255, 255, 255, ${0.95 * fRatio})`);
        fCone.addColorStop(0.28, `rgba(254, 249, 195, ${0.58 * fRatio})`);
        fCone.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = fCone;
        ctx.beginPath();
        ctx.moveTo(10, 1.5);
        ctx.arc(10, 1.5, 86, -0.68, 0.68);
        ctx.closePath();
        ctx.fill();

        // Crisp starburst glint right at the camera flash emitter
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, fRatio * 1.2)})`;
        ctx.beginPath();
        ctx.arc(11.2, 1.5, 4.5 + fRatio * 5.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(255, 255, 255, ${0.9 * fRatio})`;
        ctx.lineWidth = 1.6;
        const ray = 9 + fRatio * 9;
        ctx.beginPath();
        ctx.moveTo(11.2 - ray * 0.4, 1.5);
        ctx.lineTo(11.2 + ray, 1.5);
        ctx.moveTo(11.2, 1.5 - ray * 0.75);
        ctx.lineTo(11.2, 1.5 + ray * 0.75);
        ctx.stroke();
      }

      ctx.restore();

      // Stun indicator ring when stunned by tactical tools
      if (isStunned) {
        ctx.save();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(j.x, j.y, 12, elapsed * 5, elapsed * 5 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Crisp world-aligned overhead PRESS micro-badge
      ctx.save();
      const label = isStunned ? 'STUNNED' : isAlert ? 'FILMING!' : 'PRESS';
      ctx.font = '700 8px "JetBrains Mono", monospace';
      const tw = ctx.measureText(label).width;
      const bw = tw + 8;
      const bh = 12;
      const bx = j.x - bw * 0.5;
      const by = j.y - 23;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      roundRect(ctx, bx, by, bw, bh, 3);
      ctx.fill();
      ctx.strokeStyle = isAlert ? '#facc15' : isStunned ? '#f59e0b' : '#bef264';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = isAlert ? '#fde047' : isStunned ? '#fbbf24' : '#d9f99d';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, j.x, by + bh * 0.5 + 0.5);
      ctx.restore();
    }
  }

  drawSquads(ctx, state) {
    const { squads, selectedSquadId, elapsed } = state;

    for (const sq of squads) {
      const isSel = sq.id === selectedSquadId;
      const formDef = FORMATIONS[sq.formation] || FORMATIONS.line;

      // Active Gunner Baton Rounds arc-of-fire sector overlay
      if (!sq.downed && sq.batonArcActive && sq.batonArcRange > 0) {
        const ang = sq.batonArcCenterAngle;
        const halfArc = sq.batonArcHalfAngle || 0.45;
        const len = sq.batonArcRange;
        ctx.save();
        ctx.fillStyle = isSel ? 'rgba(245, 158, 11, 0.13)' : 'rgba(245, 158, 11, 0.08)';
        ctx.beginPath();
        ctx.moveTo(sq.x, sq.y);
        ctx.arc(sq.x, sq.y, len, ang - halfArc, ang + halfArc);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = isSel ? 'rgba(251, 191, 36, 0.62)' : 'rgba(251, 191, 36, 0.36)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(sq.x, sq.y);
        ctx.arc(sq.x, sq.y, len, ang - halfArc, ang + halfArc);
        ctx.closePath();
        ctx.stroke();

        ctx.strokeStyle = 'rgba(253, 224, 71, 0.28)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sq.x, sq.y);
        ctx.lineTo(sq.x + Math.cos(ang) * len, sq.y + Math.sin(ang) * len);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      for (const m of sq.members) {
        if (m.downed) {
          ctx.save();
          ctx.translate(m.x, m.y);
          ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
          ctx.beginPath();
          ctx.arc(0, 0, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-4, -4);
          ctx.lineTo(4, 4);
          ctx.moveTo(4, -4);
          ctx.lineTo(-4, 4);
          ctx.stroke();
          ctx.restore();
          continue;
        }

        if (sq.isVehicle) {
          this.drawWaterCannon(ctx, sq, m, isSel, elapsed);
        } else {
          this.drawFootOfficer(ctx, sq, m, isSel, formDef);
        }
      }

      if (!sq.downed) {
        const alive = sq.members.filter((m) => !m.downed);
        if (alive.length > 0) {
          let cx = 0;
          let cy = 0;
          for (const m of alive) {
            cx += m.x;
            cy += m.y;
          }
          cx /= alive.length;
          cy /= alive.length;

          ctx.save();
          const label = sq.canChangeFormation
            ? `${sq.hotkey}·${sq.callsign} [${FORMATIONS[sq.formation].label.toUpperCase()}]`
            : `${sq.hotkey}·${sq.callsign}`;
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          const tw = ctx.measureText(label).width + 10;
          const by = cy - (sq.isVehicle ? 34 : 26);
          ctx.fillStyle = isSel ? 'rgba(14, 24, 38, 0.92)' : 'rgba(14, 19, 27, 0.72)';
          roundRect(ctx, cx - tw * 0.5, by - 9, tw, 16, 4);
          ctx.fill();
          ctx.strokeStyle = isSel ? sq.color : 'rgba(148, 163, 184, 0.28)';
          ctx.lineWidth = isSel ? 1.5 : 1;
          ctx.stroke();

          ctx.fillStyle = isSel ? '#f8fafc' : '#cbd5e1';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, cx, by - 1);
          ctx.restore();
        }
      }
    }
  }

  drawFootOfficer(ctx, sq, m, isSel, formDef) {
    ctx.save();
    ctx.translate(m.x, m.y);

    // Diegetic shield coverage arc (or amber baton strike reach arc when shields are stowed)
    if (isSel && sq.type === 'shield') {
      ctx.save();
      ctx.rotate(m.angle);
      if (sq.batonCharging) {
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.42)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, 26, -0.95, 0.95);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        const halfArc = Math.min(Math.PI, formDef.shieldArc * 0.55);
        ctx.fillStyle = sq.bracing
          ? 'rgba(56, 189, 248, 0.15)'
          : 'rgba(56, 189, 248, 0.08)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 26, -halfArc, halfArc);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, 26, -halfArc, halfArc);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (isSel) {
      ctx.strokeStyle = sq.batonCharging ? 'rgba(245, 158, 11, 0.7)' : hexWithAlpha(sq.color, 0.55);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.rotate(m.angle);

    const stride = Math.sin(m.walkPhase || 0);
    const bobX = stride * 0.85;
    const lunge = m.pushAnim > 0 ? Math.sin((m.pushAnim / 0.24) * Math.PI) * 3.2 : 0;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.44)';
    ctx.beginPath();
    ctx.ellipse(2 + bobX, 2.5, 7.2, 9.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tactical armored arms
    ctx.strokeStyle = '#1e334d';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (sq.type === 'shield' && sq.batonCharging) {
      // Left arm holds shield down at side; right arm reaches forward with baton
      ctx.moveTo(bobX, -7);
      ctx.lineTo(-1 + bobX, -9.2);
      ctx.moveTo(bobX, 7);
      ctx.lineTo(6.5 + bobX, 5.2);
    } else {
      ctx.moveTo(bobX, -7);
      ctx.lineTo(5 + lunge, -5.8);
      ctx.moveTo(bobX, 7);
      ctx.lineTo(5 + lunge * 0.6, 5.5);
    }
    ctx.stroke();

    // Tactical armor shoulders
    ctx.fillStyle = m.hitFlash > 0 ? '#ef4444' : '#16253a';
    ctx.strokeStyle = sq.batonCharging ? '#f59e0b' : sq.color;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(bobX, 0, 6.2, 9.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Riot helmet + polycarbonate visor highlight
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(1.2 + bobX, 0, 4.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.strokeStyle = sq.batonCharging ? '#fde68a' : '#93c5fd';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(1.8 + bobX, 0, 3.6, -0.65, 0.65);
    ctx.stroke();

    // Equipment silhouette + active animation
    if (sq.type === 'shield') {
      if (sq.batonCharging) {
        // Shield stowed parallel along the officer's left side
        ctx.save();
        ctx.translate(-0.5 + bobX, -10.5);
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.78)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-7.5, 0);
        ctx.lineTo(6.5, 0);
        ctx.stroke();
        ctx.restore();

        // Tactical baton raised & swinging from right hand
        const swingProg = m.batonAnim > 0 ? 1 - m.batonAnim / 0.34 : 0;
        const swingAngle =
          m.batonAnim > 0
            ? -1.05 + Math.sin(swingProg * Math.PI) * 1.95
            : -0.25 + stride * 0.18;

        ctx.save();
        ctx.translate(5.5 + bobX, 5.2);
        ctx.rotate(swingAngle);

        // Motion trail arc on active swing
        if (m.batonAnim > 0.06) {
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 11.5, -0.75, 0.15);
          ctx.stroke();
        }

        // Baton shaft
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(13, 0);
        ctx.stroke();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(5, 0);
        ctx.lineTo(13, 0);
        ctx.stroke();
        ctx.restore();
      } else {
        // Curved polycarbonate riot shield held in front
        const drumImpact = sq.demonstrating && m.batonAnim > 0 ? Math.sin((m.batonAnim / 0.24) * Math.PI) : 0;
        const shieldOffset = 2.5 + lunge + drumImpact * 1.4;

        ctx.strokeStyle = sq.demonstrating
          ? `rgba(125, 211, 252, ${0.28 + drumImpact * 0.4})`
          : 'rgba(186, 230, 253, 0.22)';
        ctx.lineWidth = sq.demonstrating ? 6.2 : 5.5;
        ctx.beginPath();
        ctx.arc(shieldOffset, 0, 10.6, -0.82, 0.82);
        ctx.stroke();

        ctx.strokeStyle = sq.bracing || sq.demonstrating ? '#7dd3fc' : '#e2e8f0';
        ctx.lineWidth = sq.bracing ? 4.0 : 2.8;
        ctx.beginPath();
        ctx.arc(shieldOffset, 0, 10.6, -0.82, 0.82);
        ctx.stroke();

        if (sq.bracing) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.arc(shieldOffset, 0, 12.2, -0.82, 0.82);
          ctx.stroke();
        }

        // Baton tapping rhythmically against the raised shield during Demonstrate Force
        if (sq.demonstrating) {
          ctx.save();
          ctx.translate(4.5 + bobX, 6.2);
          ctx.rotate(-0.95 + drumImpact * 0.65);
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(10.5, 0);
          ctx.stroke();
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(4.5, 0);
          ctx.lineTo(10.5, 0);
          ctx.stroke();
          ctx.restore();
        }
      }
    } else if (sq.type === 'grenadier') {
      // 40mm rotary launcher
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(3, 3.5);
      ctx.lineTo(14.5, 3.5);
      ctx.stroke();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(10, 3.5);
      ctx.lineTo(14.5, 3.5);
      ctx.stroke();
    } else if (sq.type === 'snatch') {
      // Swinging tactical baton
      const swing = m.batonAnim > 0 ? Math.sin(m.batonAnim * 28) * 0.65 : 0;
      ctx.save();
      ctx.translate(4.5, 5.2);
      ctx.rotate(swing);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(9, 1.5);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    if (m.hp < m.maxHp) {
      const ratio = m.hp / m.maxHp;
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(m.x - 9, m.y + 11, 18, 3);
      ctx.fillStyle = ratio > 0.5 ? '#10b981' : ratio > 0.25 ? '#f59e0b' : '#ef4444';
      ctx.fillRect(m.x - 9, m.y + 11, 18 * ratio, 3);
    }
  }

  drawWaterCannon(ctx, sq, truck, isSel, elapsed) {
    ctx.save();
    ctx.translate(truck.x, truck.y);

    if (isSel) {
      ctx.strokeStyle = hexWithAlpha(sq.color, 0.7);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 33, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.rotate(truck.angle);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    roundRect(ctx, -26 + 4, -14 + 5, 52, 28, 5);
    ctx.fill();

    // Heavy tire treads peeking slightly
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-20, -16, 11, 32);
    ctx.fillRect(8, -16, 11, 32);

    // Armored chassis (darker navy livery)
    ctx.fillStyle = '#172554';
    roundRect(ctx, -26, -14, 52, 28, 5);
    ctx.fill();
    ctx.strokeStyle = isSel ? '#3b82f6' : sq.color;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // White tactical roof stripe & water tank hatches
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-20, -11, 26, 22);
    ctx.fillStyle = '#172554';
    ctx.fillRect(-17, -8, 20, 16);
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(-11, 0, 4, 0, Math.PI * 2);
    ctx.fill();

    // Armored windshield
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(10, -10, 10, 20);

    // Headlight lenses
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(24, -10, 2.5, 4.5);
    ctx.fillRect(24, 5.5, 2.5, 4.5);

    // Flashing blue beacon
    const on = Math.floor(elapsed * 7) % 2 === 0;
    ctx.fillStyle = on ? '#38bdf8' : '#1d4ed8';
    ctx.beginPath();
    ctx.arc(6, -6, 2.8, 0, Math.PI * 2);
    ctx.arc(6, 6, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Front bulldozer ram
    ctx.fillStyle = '#64748b';
    ctx.fillRect(26, -14, 4, 28);

    ctx.restore();

    const isSweep = sq.waterActive && sq.waterMode === 'sweep';
    const turretAngle =
      typeof sq.waterCurrentAngle === 'number'
        ? sq.waterCurrentAngle
        : truck.angle;

    // Subtle dashed aim cue while turret smoothly slews from off to initial target
    if (sq.waterActive && sq.waterTarget && !sq.waterValveOpen) {
      const targetAng = Math.atan2(sq.waterTarget.y - truck.y, sq.waterTarget.x - truck.x);
      const targetDist = isSweep
        ? Math.min(300, Math.max(125, Math.hypot(sq.waterTarget.x - truck.x, sq.waterTarget.y - truck.y)))
        : Math.min(370, Math.max(145, Math.hypot(sq.waterTarget.x - truck.x, sq.waterTarget.y - truck.y)));
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(truck.x, truck.y);
      ctx.lineTo(truck.x + Math.cos(targetAng) * targetDist, truck.y + Math.sin(targetAng) * targetDist);
      ctx.stroke();
      if (isSweep) {
        const halfArc = sq.waterSweepHalfAngle || 0.62;
        ctx.beginPath();
        ctx.arc(truck.x, truck.y, targetDist, targetAng - halfArc, targetAng + halfArc);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Diegetic swept deterrence zone fan on the street while Sweep is actively spraying
    if (isSweep && sq.waterTarget && sq.waterValveOpen) {
      const sweepLen = sq.waterStreamLen || 280;
      const halfArc = sq.waterSweepHalfAngle || 0.62;
      const center = sq.waterCenterAngle;
      ctx.save();
      ctx.translate(truck.x, truck.y);
      const fanGrad = ctx.createRadialGradient(0, 0, 22, 0, 0, sweepLen);
      fanGrad.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
      fanGrad.addColorStop(0.75, 'rgba(56, 189, 248, 0.08)');
      fanGrad.addColorStop(1, 'rgba(56, 189, 248, 0.02)');
      ctx.fillStyle = fanGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, sweepLen, center - halfArc, center + halfArc);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(125, 211, 252, 0.38)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, sweepLen, center - halfArc, center + halfArc);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(truck.x, truck.y);
    ctx.rotate(turretAngle);
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(0, 0, 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(19, 0);
    ctx.stroke();
    ctx.restore();

    if (sq.waterActive && sq.waterTarget && sq.waterValveOpen) {
      const dist =
        sq.waterStreamLen ||
        (isSweep
          ? Math.min(300, Math.max(125, Math.hypot(sq.waterTarget.x - truck.x, sq.waterTarget.y - truck.y)))
          : Math.min(370, Math.max(145, Math.hypot(sq.waterTarget.x - truck.x, sq.waterTarget.y - truck.y))));
      const sx = truck.x + Math.cos(turretAngle) * 18;
      const sy = truck.y + Math.sin(turretAngle) * 18;
      const ex = truck.x + Math.cos(turretAngle) * dist;
      const ey = truck.y + Math.sin(turretAngle) * dist;

      const grad = ctx.createLinearGradient(truck.x, truck.y, ex, ey);
      grad.addColorStop(0, 'rgba(224, 242, 254, 0.94)');
      grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.52)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0.08)');

      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = isSweep ? 9.5 : 11.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // Bright high-pressure foam core for Pulse
      if (!isSweep) {
        ctx.strokeStyle = 'rgba(240, 249, 255, 0.65)';
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(truck.x + Math.cos(turretAngle) * dist * 0.85, truck.y + Math.sin(turretAngle) * dist * 0.85);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawAtmosphereLighting(ctx, state, tod) {
    if (tod === 'day') return;
    const { map, squads, fires, elapsed } = state;

    ctx.save();

    // Dusk or Night ambient wash
    if (tod === 'dusk') {
      ctx.fillStyle = 'rgba(28, 22, 48, 0.16)';
      ctx.fillRect(0, 0, map.width, map.height);
    } else if (tod === 'night') {
      ctx.fillStyle = 'rgba(6, 11, 22, 0.34)';
      ctx.fillRect(0, 0, map.width, map.height);
    }

    // Additive light pools (streetlamps, police strobes, Water Truck headlights, Molotov firelight)
    ctx.globalCompositeOperation = 'lighter';

    // Warm streetlamp pools
    const lampAlpha = tod === 'night' ? 0.22 : 0.11;
    const lampR = tod === 'night' ? 125 : 95;
    for (const lamp of map.streetlamps || []) {
      const g = ctx.createRadialGradient(lamp.x, lamp.y, 4, lamp.x, lamp.y, lampR);
      g.addColorStop(0, `rgba(253, 224, 150, ${lampAlpha})`);
      g.addColorStop(0.5, `rgba(245, 178, 82, ${lampAlpha * 0.42})`);
      g.addColorStop(1, 'rgba(245, 178, 82, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lamp.x, lamp.y, lampR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dynamic red/blue police cruiser strobe reflections on asphalt
    const redPhase = Math.floor(elapsed * 5.5) % 2 === 0;
    const strobeAlpha = tod === 'night' ? 0.24 : 0.12;
    for (const p of map.props) {
      if (p.type === 'car' && p.police) {
        const cx = p.x + p.w * 0.5;
        const cy = p.y + p.h * 0.5;
        const r = 82;
        const col = redPhase ? `rgba(239, 68, 68, ${strobeAlpha})` : `rgba(59, 130, 246, ${strobeAlpha})`;
        const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
        g.addColorStop(0, col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Water Truck twin headlight cones & blue beacon glow
    for (const sq of squads) {
      if (!sq.isVehicle || sq.downed) continue;
      const truck = sq.members[0];
      if (!truck || truck.downed) continue;

      ctx.save();
      ctx.translate(truck.x, truck.y);
      ctx.rotate(truck.angle);
      const beamLen = tod === 'night' ? 210 : 140;
      const beamAlpha = tod === 'night' ? 0.28 : 0.14;
      const grad = ctx.createLinearGradient(24, 0, 24 + beamLen, 0);
      grad.addColorStop(0, `rgba(254, 249, 195, ${beamAlpha})`);
      grad.addColorStop(1, 'rgba(254, 249, 195, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(24, -10);
      ctx.lineTo(24 + beamLen, -54);
      ctx.lineTo(24 + beamLen, 54);
      ctx.lineTo(24, 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Flickering Molotov firelight
    for (const f of fires) {
      const flk = 0.9 + 0.14 * Math.sin(elapsed * 16 + f.x);
      const r = f.radius * 3.2 * flk;
      const g = ctx.createRadialGradient(f.x, f.y, 4, f.x, f.y, r);
      g.addColorStop(0, 'rgba(251, 146, 60, 0.32)');
      g.addColorStop(0.55, 'rgba(234, 88, 12, 0.12)');
      g.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawProjectiles(ctx, state) {
    for (const pr of state.projectiles) {
      const lift = pr.arcZ || 0;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(pr.x, pr.y + 4, 4, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(pr.x, pr.y - lift * 0.65);
      if (pr.type === 'baton_round') {
        const ang = Math.atan2(pr.targetY - pr.startY, pr.targetX - pr.startX);
        ctx.rotate(ang);
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(-2, 0);
        ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-3.5, -1.8, 7, 3.6);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-3.5, -1.8, 2.2, 3.6);
      } else if (pr.type === 'tear_gas') {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(-4, -2.5, 8, 5);
        ctx.fillStyle = '#10b981';
        ctx.fillRect(-1, -2.5, 2, 5);
      } else if (pr.type === 'flashbang') {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (pr.type === 'molotov') {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#b45309';
        ctx.fillRect(-3, -2, 6, 4);
      }
      ctx.restore();
    }
  }

  drawFires(ctx, state) {
    const { fires, elapsed } = state;
    for (const f of fires) {
      const flicker = 0.88 + 0.14 * Math.sin(elapsed * 14 + f.x);
      const r = f.radius * f.intensity * flicker;
      const grad = ctx.createRadialGradient(f.x, f.y, 4, f.x, f.y, r);
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
      grad.addColorStop(0.45, 'rgba(249, 115, 22, 0.68)');
      grad.addColorStop(0.85, 'rgba(220, 38, 38, 0.25)');
      grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawDrumWaves(ctx, state) {
    const waves = state.drumWaves || [];
    for (let i = 0; i < waves.length; i++) {
      const w = waves[i];
      const alpha = Math.max(0, w.life / w.maxLife);
      ctx.save();
      ctx.strokeStyle = `rgba(125, 211, 252, ${alpha * 0.52})`;
      ctx.lineWidth = 1.6 + alpha * 2.2;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawGasClouds(ctx, state) {
    const { gasClouds, elapsed } = state;
    for (const g of gasClouds) {
      const fade = Math.min(1, g.life / 3);
      ctx.save();
      ctx.globalAlpha = fade * 0.65;

      const grad = ctx.createRadialGradient(g.x, g.y, 8, g.x, g.y, g.radius);
      grad.addColorStop(0, 'rgba(226, 232, 240, 0.78)');
      grad.addColorStop(0.55, 'rgba(203, 213, 225, 0.45)');
      grad.addColorStop(1, 'rgba(148, 163, 184, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.radius, 0, Math.PI * 2);
      ctx.fill();

      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + elapsed * 0.22;
        const ox = Math.cos(a) * g.radius * 0.36;
        const oy = Math.sin(a) * g.radius * 0.36;
        ctx.fillStyle = 'rgba(226, 232, 240, 0.22)';
        ctx.beginPath();
        ctx.arc(g.x + ox, g.y + oy, g.radius * 0.48, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = fade * 0.55;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.radius * 0.92, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  drawParticles(ctx, state) {
    for (const pt of state.particles) {
      const a = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      if (pt.type === 'water') ctx.fillStyle = '#bae6fd';
      else if (pt.type === 'fire') ctx.fillStyle = a > 0.5 ? '#fde047' : '#f97316';
      else if (pt.type === 'smoke') ctx.fillStyle = '#cbd5e1';
      else ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawFlashEffects(ctx, state) {
    for (const fl of state.flashEffects) {
      const ratio = fl.life / fl.maxLife;
      ctx.save();
      ctx.globalAlpha = ratio * 0.85;
      const grad = ctx.createRadialGradient(fl.x, fl.y, 4, fl.x, fl.y, fl.radius * (1.2 - ratio * 0.2));
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.5, 'rgba(254, 240, 138, 0.7)');
      grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, fl.radius * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawTargetingOverlay(ctx, state, interaction) {
    if (!interaction.mouseWorld) return;

    let originX = 0;
    let originY = 0;
    let ab = null;

    if (interaction.mode === 'waypoint_target' && interaction.waypointEdit) {
      const sq = state.squads.find((s) => s.id === interaction.waypointEdit.squadId);
      const wp = sq?.path[interaction.waypointEdit.wpIndex];
      if (!sq || !wp) return;
      ab = sq.abilities.find((a) => a.id === interaction.waypointEdit.abilityId);
      if (!ab) return;
      originX = wp.x;
      originY = wp.y;
    } else if (interaction.activeAbility) {
      const sel = state.squads.find((s) => s.id === state.selectedSquadId);
      if (!sel || sel.downed) return;
      ab = sel.abilities.find((a) => a.id === interaction.activeAbility);
      if (!ab) return;
      originX = sel.x;
      originY = sel.y;
    } else {
      return;
    }

    const mx = interaction.mouseWorld.x;
    const my = interaction.mouseWorld.y;
    const maxR = ab.range || 300;
    const dist = Math.hypot(mx - originX, my - originY);
    let tx = mx;
    let ty = my;
    if (dist > maxR) {
      const ang = Math.atan2(my - originY, mx - originX);
      tx = originX + Math.cos(ang) * maxR;
      ty = originY + Math.sin(ang) * maxR;
    }

    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(originX, originY, maxR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    if (ab.id === 'water_sweep' || ab.id === 'baton_rounds') {
      const isBaton = ab.id === 'baton_rounds';
      const ang = Math.atan2(ty - originY, tx - originX);
      const minLen = isBaton ? 105 : 125;
      const len = Math.min(maxR, Math.max(minLen, Math.hypot(tx - originX, ty - originY)));
      const halfArc = isBaton ? (ab.arcHalfAngle || 0.45) : (ab.sweepHalfAngle || 0.62);

      ctx.fillStyle = isBaton ? 'rgba(245, 158, 11, 0.17)' : 'rgba(56, 189, 248, 0.16)';
      ctx.strokeStyle = isBaton ? '#fbbf24' : '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.arc(originX, originY, len, ang - halfArc, ang + halfArc);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = isBaton ? 'rgba(253, 224, 71, 0.72)' : 'rgba(186, 230, 253, 0.7)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(originX + Math.cos(ang) * len, originY + Math.sin(ang) * len);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      return;
    }

    const isWater = ab.id === 'water_pulse';
    ctx.strokeStyle = isWater ? 'rgba(56, 189, 248, 0.85)' : 'rgba(245, 158, 11, 0.7)';
    ctx.lineWidth = isWater ? 2.4 : 1.8;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    const r = ab.radius || 28;
    ctx.fillStyle =
      ab.id === 'tear_gas'
        ? 'rgba(203, 213, 225, 0.16)'
        : isWater
          ? 'rgba(56, 189, 248, 0.18)'
          : 'rgba(245, 158, 11, 0.18)';
    ctx.strokeStyle = isWater ? '#38bdf8' : '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(tx, ty, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(tx - 8, ty);
    ctx.lineTo(tx + 8, ty);
    ctx.moveTo(tx, ty - 8);
    ctx.lineTo(tx, ty + 8);
    ctx.stroke();
    ctx.restore();
  }

  drawFloatingTexts(ctx, state) {
    for (const ft of state.floatingTexts) {
      const alpha = Math.min(1, ft.life / 0.6);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(8, 12, 18, 0.85)';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function hexWithAlpha(hex, alpha) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
