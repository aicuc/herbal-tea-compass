/**
 * GuanCao (观草) — High-DPI Interactive Celestial Four-Qi, Five-Flavors,
 * 24-Solar-Term & Three-Jiao Teapot Alchemy Compass Canvas Engine.
 * Zero external dependencies. Supports Xuan-Paper Day Mode & Night Lantern Tea Mode.
 */

import { SOLAR_TERMS } from '../data/solar-terms.js';

const THEMES = {
  xuan: {
    bgInner: '#fbf6ea',
    bgOuter: '#efe4cc',
    ringFill: '#f5ecd9',
    ringAlt: '#ede0c6',
    ink: '#22302a',
    inkMuted: '#5b685f',
    inkFaint: 'rgba(34, 48, 42, 0.16)',
    borderGold: 'rgba(176, 132, 56, 0.42)',
    cinnabar: '#c0392b',
    cinnabarSoft: 'rgba(192, 57, 43, 0.18)',
    celadon: '#287271',
    celadonSoft: 'rgba(40, 114, 113, 0.18)',
    amber: '#c58b2a',
    amberSoft: 'rgba(197, 139, 42, 0.20)',
    moss: '#5c7a4e',
    harmonyFill: 'rgba(65, 136, 102, 0.22)',
    vesselBody: 'rgba(227, 238, 232, 0.86)',
    vesselStroke: '#486b66',
    nodeBg: '#fcf8ef'
  },
  night: {
    bgInner: '#231d17',
    bgOuter: '#16120e',
    ringFill: '#1e1914',
    ringAlt: '#272019',
    ink: '#efe6d5',
    inkMuted: '#b3a58f',
    inkFaint: 'rgba(239, 230, 213, 0.15)',
    borderGold: 'rgba(226, 168, 75, 0.42)',
    cinnabar: '#e55c49',
    cinnabarSoft: 'rgba(229, 92, 73, 0.24)',
    celadon: '#48aba7',
    celadonSoft: 'rgba(72, 171, 167, 0.24)',
    amber: '#e2a84b',
    amberSoft: 'rgba(226, 168, 75, 0.24)',
    moss: '#7ca869',
    harmonyFill: 'rgba(84, 173, 133, 0.25)',
    vesselBody: 'rgba(45, 56, 53, 0.88)',
    vesselStroke: '#73aba3',
    nodeBg: '#28211a'
  }
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function hexToRgb(hex) {
  const clean = String(hex || '#d8a348').replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const n = Number.parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function jiaoColor(score, palette) {
  if (score >= 1.55) {
    const a = clamp((score - 1.0) / 2.6, 0.25, 0.72);
    return palette === THEMES.night ? `rgba(232, 90, 70, ${a})` : `rgba(192, 57, 43, ${a})`;
  }
  if (score <= -1.25) {
    const a = clamp((Math.abs(score) - 0.8) / 2.6, 0.22, 0.65);
    return palette === THEMES.night ? `rgba(72, 171, 167, ${a})` : `rgba(40, 114, 113, ${a})`;
  }
  return palette === THEMES.night ? 'rgba(226, 168, 75, 0.30)' : 'rgba(92, 140, 102, 0.26)';
}

export class HerbalCompassCanvas {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.theme = options.theme === 'night' ? 'night' : 'xuan';
    this.lang = options.lang === 'en' ? 'en' : 'zh';
    this.onSelectSolarTerm = options.onSelectSolarTerm || null;
    this.onSelectHerbNode = options.onSelectHerbNode || null;

    this.evaluation = null;
    this.hoveredHerbId = null;
    this.hoveredTermId = null;
    this.herbHitNodes = [];
    this.termHitSectors = [];

    // Smooth physics state
    this.anim = {
      qi: 0,
      moist: 0,
      lift: 0,
      upper: 0,
      middle: 0,
      lower: 0,
      flavors: { sour: 0.2, bitter: 0.2, sweet: 0.2, pungent: 0.2, salty: 0.2 },
      soupRgb: { r: 222, g: 196, b: 145 },
      pulse: 0
    };

    // Botanical Qi essence particles
    this.particles = Array.from({ length: 34 }, (_, idx) => ({
      seed: idx / 34,
      xOff: (Math.sin(idx * 17.3) * 0.5 + 0.5) * 2 - 1,
      yPhase: (idx * 0.137) % 1,
      size: 1.7 + (idx % 4) * 0.75
    }));

    this._rafId = null;
    this._destroyed = false;
    this._lastTs = 0;

    this._bindEvents();
    this.resize();
    this._startLoop();
  }

  _bindEvents() {
    this._onPointerMove = (e) => {
      const pt = this._eventToLocal(e);
      if (!pt) return;

      let hitHerb = null;
      for (const node of this.herbHitNodes) {
        const dx = pt.x - node.x;
        const dy = pt.y - node.y;
        if (dx * dx + dy * dy <= node.r * node.r) {
          hitHerb = node.id;
          break;
        }
      }

      let hitTerm = null;
      if (!hitHerb && this.center) {
        const dx = pt.x - this.center.x;
        const dy = pt.y - this.center.y;
        const dist = Math.hypot(dx, dy);
        if (dist >= this.radius * 0.80 && dist <= this.radius * 0.97) {
          let ang = Math.atan2(dy, dx) + Math.PI / 2;
          if (ang < 0) ang += Math.PI * 2;
          const sectorIdx = Math.floor((ang / (Math.PI * 2)) * 24) % 24;
          hitTerm = SOLAR_TERMS[sectorIdx]?.id || null;
        }
      }

      this.hoveredHerbId = hitHerb;
      this.hoveredTermId = hitTerm;
      this.canvas.style.cursor = hitHerb || hitTerm ? 'pointer' : 'default';
    };

    this._onPointerLeave = () => {
      this.hoveredHerbId = null;
      this.hoveredTermId = null;
      this.canvas.style.cursor = 'default';
    };

    this._onClick = (e) => {
      this._onPointerMove(e);
      if (this.hoveredHerbId && this.onSelectHerbNode) {
        this.onSelectHerbNode(this.hoveredHerbId);
      } else if (this.hoveredTermId && this.onSelectSolarTerm) {
        this.onSelectSolarTerm(this.hoveredTermId);
      }
    };

    this._resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => this.resize())
        : null;

    this.canvas.addEventListener('mousemove', this._onPointerMove);
    this.canvas.addEventListener('mouseleave', this._onPointerLeave);
    this.canvas.addEventListener('click', this._onClick);
    if (this._resizeObserver && this.canvas.parentElement) {
      this._resizeObserver.observe(this.canvas.parentElement);
    }
  }

  _eventToLocal(e) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  resize() {
    if (this._destroyed) return;
    const parent = this.canvas.parentElement;
    const rect = parent ? parent.getBoundingClientRect() : this.canvas.getBoundingClientRect();
    const cssW = Math.max(280, Math.floor(rect.width || 520));
    const cssH = Math.max(280, Math.floor(rect.height || 520));
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    if (this.canvas.width !== Math.floor(cssW * dpr) || this.canvas.height !== Math.floor(cssH * dpr)) {
      this.canvas.width = Math.floor(cssW * dpr);
      this.canvas.height = Math.floor(cssH * dpr);
      this.canvas.style.width = `${cssW}px`;
      this.canvas.style.height = `${cssH}px`;
    }
    this.width = cssW;
    this.height = cssH;
    this.dpr = dpr;
    this.center = { x: cssW / 2, y: cssH / 2 };
    this.radius = Math.min(cssW, cssH) * 0.475;
  }

  setTheme(theme) {
    this.theme = theme === 'night' ? 'night' : 'xuan';
  }

  setLang(lang) {
    this.lang = lang === 'en' ? 'en' : 'zh';
  }

  setEvaluation(evaluation, immediate = false) {
    this.evaluation = evaluation;
    if (immediate && evaluation) {
      this.anim.qi = evaluation.qiScore;
      this.anim.moist = evaluation.moistDryScore;
      this.anim.lift = evaluation.liftSinkScore;
      this.anim.upper = evaluation.jiaoState.upper;
      this.anim.middle = evaluation.jiaoState.middle;
      this.anim.lower = evaluation.jiaoState.lower;
      this.anim.flavors = { ...evaluation.flavors };
      this.anim.soupRgb = hexToRgb(evaluation.soupColor);
    }
  }

  _startLoop() {
    const step = (ts) => {
      if (this._destroyed) return;
      const dt = Math.min(0.05, (ts - (this._lastTs || ts)) / 1000 || 0.016);
      this._lastTs = ts;
      this._updatePhysics(dt);
      this._render();
      this._rafId = window.requestAnimationFrame(step);
    };
    this._rafId = window.requestAnimationFrame(step);
  }

  _updatePhysics(dt) {
    this.anim.pulse = (this.anim.pulse + dt * 1.45) % (Math.PI * 2);
    if (!this.evaluation) return;
    const ev = this.evaluation;
    const ease = clamp(dt * 7.5, 0.05, 0.35);

    this.anim.qi = lerp(this.anim.qi, ev.qiScore, ease);
    this.anim.moist = lerp(this.anim.moist, ev.moistDryScore, ease);
    this.anim.lift = lerp(this.anim.lift, ev.liftSinkScore, ease);
    this.anim.upper = lerp(this.anim.upper, ev.jiaoState.upper, ease);
    this.anim.middle = lerp(this.anim.middle, ev.jiaoState.middle, ease);
    this.anim.lower = lerp(this.anim.lower, ev.jiaoState.lower, ease);

    for (const k of ['sour', 'bitter', 'sweet', 'pungent', 'salty']) {
      this.anim.flavors[k] = lerp(this.anim.flavors[k], ev.flavors[k] ?? 0.2, ease);
    }

    const targetRgb = hexToRgb(ev.soupColor);
    this.anim.soupRgb.r = lerp(this.anim.soupRgb.r, targetRgb.r, ease);
    this.anim.soupRgb.g = lerp(this.anim.soupRgb.g, targetRgb.g, ease);
    this.anim.soupRgb.b = lerp(this.anim.soupRgb.b, targetRgb.b, ease);
  }

  _render() {
    const { ctx, width, height, dpr, center, radius } = this;
    if (!ctx || !width || !height) return;
    const pal = THEMES[this.theme];
    const ev = this.evaluation;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    // 1. Ambient radial Xuan / Tea-house backdrop disc
    const bgGrad = ctx.createRadialGradient(
      center.x,
      center.y,
      radius * 0.08,
      center.x,
      center.y,
      radius * 1.02
    );
    bgGrad.addColorStop(0, pal.bgInner);
    bgGrad.addColorStop(1, pal.bgOuter);
    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    ctx.arc(center.x, center.y, radius * 0.99, 0, Math.PI * 2);
    ctx.fill();

    // Classical double hairline astrolabe rim
    ctx.strokeStyle = pal.borderGold;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(center.x, center.y, radius * 0.985, 0, Math.PI * 2);
    ctx.stroke();

    // 2. Outer Ring: 24 Solar Terms Wheel (二十四节气)
    this._drawSolarTermsRing(ctx, center, radius, pal, ev);

    // 3. Upper & Lower Gauge Arcs: Four-Qi Thermal (-5..+5) & Moist-Dry (-5..+5)
    this._drawThermalAndMoistGauges(ctx, center, radius, pal, ev);

    // 4. Middle Ring: Wu Xing Five-Flavors Pentagon Radar
    this._drawFiveFlavorsPentagon(ctx, center, radius, pal);

    // 5. Inner Core: Three-Jiao Body Meridian Silhouette + Celadon Teapot + Qi Particles
    this._drawInnerThreeJiaoAndPot(ctx, center, radius, pal, ev);

    // 6. Orbiting Herb Medallions + Qi Conduit Threads
    this._drawOrbitingHerbs(ctx, center, radius, pal, ev);

    // 7. Four-Qi Compass Needle Overlay (drawn crisp above inner rings)
    this._drawFourQiNeedle(ctx, center, radius, pal, ev);

    // 8. Hover Tooltip if hovering a botanical node or solar term
    this._drawHoverTooltip(ctx, pal, ev);

    ctx.restore();
  }

  _drawSolarTermsRing(ctx, center, r, pal, ev) {
    const rOuter = r * 0.965;
    const rInner = r * 0.815;
    const activeTermId = ev?.solarTerm?.id || 'daxue';
    const slice = (Math.PI * 2) / 24;

    const seasonTint = {
      spring: this.theme === 'night' ? 'rgba(92, 152, 110, 0.16)' : 'rgba(92, 122, 78, 0.11)',
      summer: this.theme === 'night' ? 'rgba(216, 94, 72, 0.16)' : 'rgba(192, 57, 43, 0.10)',
      autumn: this.theme === 'night' ? 'rgba(226, 168, 75, 0.16)' : 'rgba(197, 139, 42, 0.12)',
      winter: this.theme === 'night' ? 'rgba(72, 171, 167, 0.17)' : 'rgba(40, 114, 113, 0.12)'
    };

    for (let i = 0; i < 24; i++) {
      const term = SOLAR_TERMS[i];
      const a0 = -Math.PI / 2 + i * slice;
      const a1 = a0 + slice;
      const aMid = (a0 + a1) / 2;
      const isActive = term.id === activeTermId;
      const isHovered = term.id === this.hoveredTermId;

      ctx.beginPath();
      ctx.arc(center.x, center.y, rOuter, a0, a1);
      ctx.arc(center.x, center.y, rInner, a1, a0, true);
      ctx.closePath();

      if (isActive) {
        ctx.fillStyle = pal.cinnabar;
      } else if (isHovered) {
        ctx.fillStyle = pal.amberSoft;
      } else {
        ctx.fillStyle = seasonTint[term.season] || pal.ringFill;
      }
      ctx.fill();

      ctx.strokeStyle = pal.inkFaint;
      ctx.lineWidth = 0.75;
      ctx.stroke();

      // Label rotated tangentially
      const tx = center.x + Math.cos(aMid) * ((rOuter + rInner) * 0.5);
      const ty = center.y + Math.sin(aMid) * ((rOuter + rInner) * 0.5);
      ctx.save();
      ctx.translate(tx, ty);
      let rot = aMid + Math.PI / 2;
      if (rot > Math.PI / 2 && rot < (Math.PI * 3) / 2) {
        rot += Math.PI;
      }
      ctx.rotate(rot);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isActive ? '#fff8ec' : pal.ink;
      const fontSize = clamp(Math.round(r * 0.043), 9, 13);
      ctx.font = `${isActive ? '700' : '500'} ${fontSize}px "Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif`;
      ctx.fillText(this.lang === 'en' ? term.zh : term.zh, 0, 0);
      ctx.restore();
    }

    ctx.strokeStyle = pal.borderGold;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(center.x, center.y, rInner, 0, Math.PI * 2);
    ctx.stroke();
  }

  _drawThermalAndMoistGauges(ctx, center, r, pal, ev) {
    const rGauge = r * 0.725;
    const deg = (d) => (d * Math.PI) / 180;

    // TOP ARC: Four-Qi Thermal Scale (-146° to -34°)
    const tStart = deg(-146);
    const tEnd = deg(-34);

    // Track gradient (Cool Celadon -> Neutral -> Warm Cinnabar)
    const grad = ctx.createLinearGradient(center.x - rGauge, center.y, center.x + rGauge, center.y);
    grad.addColorStop(0, pal.celadon);
    grad.addColorStop(0.5, pal.amber);
    grad.addColorStop(1, pal.cinnabar);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = pal.inkFaint;
    ctx.lineWidth = r * 0.042;
    ctx.beginPath();
    ctx.arc(center.x, center.y, rGauge, tStart, tEnd);
    ctx.stroke();

    // Constitution ideal sweet-spot band on top arc!
    if (ev?.constitution?.idealQiRange) {
      const [minIdeal, maxIdeal] = ev.constitution.idealQiRange;
      const mapQiToAng = (q) => lerp(tStart, tEnd, clamp((q + 5) / 10, 0, 1));
      ctx.strokeStyle = pal.harmonyFill;
      ctx.lineWidth = r * 0.064;
      ctx.beginPath();
      ctx.arc(center.x, center.y, rGauge, mapQiToAng(minIdeal), mapQiToAng(maxIdeal));
      ctx.stroke();
    }

    ctx.strokeStyle = grad;
    ctx.lineWidth = r * 0.020;
    ctx.beginPath();
    ctx.arc(center.x, center.y, rGauge, tStart, tEnd);
    ctx.stroke();

    // Scale labels along Top Arc
    const qiMarks = [
      { q: -5, zh: '大寒 -5', en: 'Cold -5' },
      { q: -2.5, zh: '微寒', en: 'Cool' },
      { q: 0, zh: '平 0', en: 'Neutral 0' },
      { q: 2.5, zh: '微温', en: 'Warm' },
      { q: 5, zh: '大热 +5', en: 'Hot +5' }
    ];
    const labelFont = clamp(Math.round(r * 0.036), 8, 11);
    ctx.font = `600 ${labelFont}px "PingFang SC", "Hiragino Sans GB", Georgia, serif`;
    ctx.fillStyle = pal.inkMuted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const m of qiMarks) {
      const a = lerp(tStart, tEnd, (m.q + 5) / 10);
      const lx = center.x + Math.cos(a) * (r * 0.772);
      const ly = center.y + Math.sin(a) * (r * 0.772);
      ctx.fillText(this.lang === 'en' ? m.en : m.zh, lx, ly);
    }

    // BOTTOM ARC: Moistening (-5) <-> Drying/Damp-Draining (+5)
    const bLeft = deg(142);
    const bRight = deg(38);

    ctx.strokeStyle = pal.inkFaint;
    ctx.lineWidth = r * 0.030;
    ctx.beginPath();
    ctx.arc(center.x, center.y, rGauge, bRight, bLeft);
    ctx.stroke();

    const moistGrad = ctx.createLinearGradient(center.x - rGauge, center.y, center.x + rGauge, center.y);
    moistGrad.addColorStop(0, pal.celadon);
    moistGrad.addColorStop(0.5, pal.moss);
    moistGrad.addColorStop(1, pal.amber);
    ctx.strokeStyle = moistGrad;
    ctx.lineWidth = r * 0.015;
    ctx.beginPath();
    ctx.arc(center.x, center.y, rGauge, bRight, bLeft);
    ctx.stroke();

    // Moist/Dry diamond marker
    const moistFrac = clamp((this.anim.moist + 5) / 10, 0, 1);
    const moistAng = lerp(bLeft, bRight, moistFrac);
    const mx = center.x + Math.cos(moistAng) * rGauge;
    const my = center.y + Math.sin(moistAng) * rGauge;

    ctx.fillStyle = pal.amber;
    ctx.strokeStyle = pal.bgInner;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(mx, my, r * 0.024, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const bottomLabels = [
      { ang: deg(138), zh: '滋阴润燥', en: 'Moistening' },
      { ang: deg(90), zh: '润燥得宜', en: 'Balanced Dew' },
      { ang: deg(42), zh: '温燥化湿', en: 'Damp-Drying' }
    ];
    for (const bl of bottomLabels) {
      const lx = center.x + Math.cos(bl.ang) * (r * 0.770);
      const ly = center.y + Math.sin(bl.ang) * (r * 0.770);
      ctx.fillStyle = pal.inkMuted;
      ctx.fillText(this.lang === 'en' ? bl.en : bl.zh, lx, ly);
    }

    ctx.restore();
  }

  _drawFiveFlavorsPentagon(ctx, center, r, pal) {
    const rMax = r * 0.535;
    const rMin = r * 0.405;
    const axes = [
      { key: 'bitter', zh: '苦·火', en: 'Bitter', ang: -Math.PI / 2 },
      { key: 'sweet', zh: '甘·土', en: 'Sweet', ang: -Math.PI / 2 + (Math.PI * 2) / 5 },
      { key: 'pungent', zh: '辛·金', en: 'Pungent', ang: -Math.PI / 2 + (Math.PI * 4) / 5 },
      { key: 'salty', zh: '咸·水', en: 'Salty', ang: -Math.PI / 2 + (Math.PI * 6) / 5 },
      { key: 'sour', zh: '酸·木', en: 'Sour', ang: -Math.PI / 2 + (Math.PI * 8) / 5 }
    ];

    ctx.save();
    // Concentric pentagon webs
    for (const step of [0.45, 0.72, 1.0]) {
      const rr = lerp(rMin, rMax, step);
      ctx.beginPath();
      axes.forEach((ax, idx) => {
        const px = center.x + Math.cos(ax.ang) * rr;
        const py = center.y + Math.sin(ax.ang) * rr;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.strokeStyle = pal.inkFaint;
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }

    // Active Five-Flavor polygon
    ctx.beginPath();
    axes.forEach((ax, idx) => {
      const val = clamp(this.anim.flavors[ax.key] ?? 0.2, 0.08, 1);
      const rr = lerp(rMin * 0.96, rMax, val);
      const px = center.x + Math.cos(ax.ang) * rr;
      const py = center.y + Math.sin(ax.ang) * rr;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = pal.amberSoft;
    ctx.fill();
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Axis labels
    const fontSz = clamp(Math.round(r * 0.036), 8, 11);
    ctx.font = `600 ${fontSz}px "Songti SC", "STSong", Georgia, serif`;
    ctx.fillStyle = pal.inkMuted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const ax of axes) {
      const lx = center.x + Math.cos(ax.ang) * (rMax + r * 0.042);
      const ly = center.y + Math.sin(ax.ang) * (rMax + r * 0.042);
      ctx.fillText(this.lang === 'en' ? ax.en : ax.zh, lx, ly);
    }
    ctx.restore();
  }

  _drawInnerThreeJiaoAndPot(ctx, center, r, pal, ev) {
    const coreR = r * 0.385;

    ctx.save();
    // Inner sanctuary medallion
    ctx.beginPath();
    ctx.arc(center.x, center.y, coreR, 0, Math.PI * 2);
    ctx.fillStyle = pal.ringFill;
    ctx.fill();
    ctx.strokeStyle = pal.borderGold;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Clip to inner medallion for soup waves & Qi particles
    ctx.save();
    ctx.beginPath();
    ctx.arc(center.x, center.y, coreR - 2, 0, Math.PI * 2);
    ctx.clip();

    // Brewed Tea Soup meniscus glow in lower chamber of inner medallion
    const { r: sr, g: sg, b: sb } = this.anim.soupRgb;
    const soupTopY = center.y + coreR * 0.20;
    const soupGrad = ctx.createLinearGradient(center.x, soupTopY, center.x, center.y + coreR);
    soupGrad.addColorStop(0, `rgba(${Math.round(sr)}, ${Math.round(sg)}, ${Math.round(sb)}, 0.24)`);
    soupGrad.addColorStop(1, `rgba(${Math.round(sr)}, ${Math.round(sg)}, ${Math.round(sb)}, 0.56)`);
    ctx.fillStyle = soupGrad;
    ctx.beginPath();
    ctx.moveTo(center.x - coreR, soupTopY);
    for (let x = -coreR; x <= coreR; x += 8) {
      const wave = Math.sin(x * 0.05 + this.anim.pulse * 2) * 3.2;
      ctx.lineTo(center.x + x, soupTopY + wave);
    }
    ctx.lineTo(center.x + coreR, center.y + coreR);
    ctx.lineTo(center.x - coreR, center.y + coreR);
    ctx.closePath();
    ctx.fill();

    // Three-Jiao Thermal Glow Zones (Upper / Middle / Lower)
    const zones = [
      {
        y: center.y - coreR * 0.48,
        rx: coreR * 0.52,
        ry: coreR * 0.27,
        score: this.anim.upper,
        zh: '上焦·心肺咽',
        en: 'Upper Jiao'
      },
      {
        y: center.y - coreR * 0.02,
        rx: coreR * 0.56,
        ry: coreR * 0.24,
        score: this.anim.middle,
        zh: '中焦·脾胃枢',
        en: 'Middle Jiao'
      },
      {
        y: center.y + coreR * 0.46,
        rx: coreR * 0.52,
        ry: coreR * 0.28,
        score: this.anim.lower,
        zh: '下焦·肝肾元',
        en: 'Lower Jiao'
      }
    ];

    for (const z of zones) {
      const g = ctx.createRadialGradient(center.x, z.y, 2, center.x, z.y, z.rx);
      g.addColorStop(0, jiaoColor(z.score, pal));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(center.x, z.y, z.rx, z.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Classical Seated Neijing Body Silhouette + Central Meridian Axis
    ctx.strokeStyle = this.theme === 'night' ? 'rgba(239, 230, 213, 0.46)' : 'rgba(34, 48, 42, 0.42)';
    ctx.lineWidth = 1.4;
    const headR = coreR * 0.145;
    const headY = center.y - coreR * 0.60;
    // Head
    ctx.beginPath();
    ctx.arc(center.x, headY, headR, 0, Math.PI * 2);
    ctx.stroke();

    // Shoulders & meditative torso silhouette
    ctx.beginPath();
    ctx.moveTo(center.x - headR * 0.6, headY + headR * 0.95);
    ctx.quadraticCurveTo(
      center.x - coreR * 0.40,
      center.y - coreR * 0.34,
      center.x - coreR * 0.34,
      center.y + coreR * 0.16
    );
    ctx.quadraticCurveTo(
      center.x - coreR * 0.52,
      center.y + coreR * 0.54,
      center.x - coreR * 0.14,
      center.y + coreR * 0.62
    );
    ctx.lineTo(center.x + coreR * 0.14, center.y + coreR * 0.62);
    ctx.quadraticCurveTo(
      center.x + coreR * 0.52,
      center.y + coreR * 0.54,
      center.x + coreR * 0.34,
      center.y + coreR * 0.16
    );
    ctx.quadraticCurveTo(
      center.x + coreR * 0.40,
      center.y - coreR * 0.34,
      center.x + headR * 0.6,
      headY + headR * 0.95
    );
    ctx.stroke();

    // Central Ren-Du Meridian Conduit & Three-Jiao Dantian Chakras
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(center.x, headY + headR);
    ctx.lineTo(center.x, center.y + coreR * 0.56);
    ctx.stroke();
    ctx.setLineDash([]);

    // If Fire Trap is active, draw unmistakable Blocked Middle-Jiao Bar + Pulsing Fire Halo!
    if (ev?.status === 'fire-trap') {
      const pulseAlpha = 0.45 + 0.35 * Math.sin(this.anim.pulse * 2.5);
      ctx.strokeStyle = `rgba(192, 57, 43, ${pulseAlpha})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(center.x, center.y - coreR * 0.48, coreR * 0.28, 0, Math.PI * 2);
      ctx.stroke();

      // Middle-Jiao blockage dashed divider
      ctx.strokeStyle = pal.cinnabar;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(center.x - coreR * 0.46, center.y - coreR * 0.04);
      ctx.lineTo(center.x + coreR * 0.46, center.y - coreR * 0.04);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (ev && !ev.isEmpty && ev.middleFlowOpen) {
      // Smooth golden-celadon Three-Jiao Circulation Loop!
      ctx.strokeStyle = this.theme === 'night' ? 'rgba(226, 168, 75, 0.45)' : 'rgba(40, 114, 113, 0.38)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(center.x, center.y + coreR * 0.02, coreR * 0.21, coreR * 0.46, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Animated Ascending / Descending Qi Particles
    const liftVel = clamp(this.anim.lift, -1, 1);
    for (const p of this.particles) {
      const drift =
        Math.abs(liftVel) < 0.12
          ? Math.sin(this.anim.pulse + p.seed * 6.28) * 0.18
          : -liftVel * (this.anim.pulse * 0.24);
      let yNorm = (p.yPhase + drift) % 1;
      if (yNorm < 0) yNorm += 1;
      const px = center.x + p.xOff * coreR * 0.58;
      const py = center.y - coreR * 0.68 + yNorm * coreR * 1.36;
      const alpha = Math.sin(yNorm * Math.PI) * 0.58;
      ctx.fillStyle =
        this.anim.qi > 0.8
          ? `rgba(192, 57, 43, ${alpha})`
          : this.anim.qi < -0.8
          ? `rgba(40, 114, 113, ${alpha})`
          : `rgba(197, 139, 42, ${alpha})`;
      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp Three-Jiao Labels
    const jFont = clamp(Math.round(r * 0.033), 8, 11);
    ctx.font = `600 ${jFont}px "PingFang SC", "Hiragino Sans GB", sans-serif`;
    ctx.textAlign = 'left';
    for (const z of zones) {
      const tag =
        z.score >= 1.55
          ? '🔥'
          : z.score <= -1.25
          ? '❄️'
          : '☯';
      ctx.fillStyle = pal.ink;
      ctx.fillText(
        `${tag} ${this.lang === 'en' ? z.en : z.zh}`,
        center.x - coreR * 0.84,
        z.y
      );
    }

    ctx.restore(); // end clip

    // Bottom badge on inner medallion: Lift/Sink + Soup Status
    const badgeY = center.y + coreR * 0.80;
    const liftTextZh =
      this.anim.lift > 0.22 ? '↑ 升浮宣散' : this.anim.lift < -0.22 ? '↓ 沉降敛藏' : '⇅ 升降平和';
    const liftTextEn =
      this.anim.lift > 0.22 ? '↑ Ascending' : this.anim.lift < -0.22 ? '↓ Descending' : '⇅ Balanced Flow';

    ctx.fillStyle = pal.nodeBg;
    ctx.strokeStyle = pal.borderGold;
    ctx.lineWidth = 1;
    const bw = coreR * 1.05;
    const bh = clamp(r * 0.072, 16, 22);
    ctx.beginPath();
    ctx.roundRect(center.x - bw / 2, badgeY - bh / 2, bw, bh, bh / 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${clamp(Math.round(r * 0.033), 8, 11)}px "PingFang SC", sans-serif`;
    ctx.fillText(this.lang === 'en' ? liftTextEn : liftTextZh, center.x, badgeY);

    ctx.restore();
  }

  _drawOrbitingHerbs(ctx, center, r, pal, ev) {
    this.herbHitNodes = [];
    const pot = ev?.pot || [];
    if (!pot.length) return;

    const orbitR = r * 0.495;
    const nodeR = clamp(r * 0.068, 16, 24);

    ctx.save();
    pot.forEach((item, idx) => {
      // Distribute nicely along left & right flanks so top needle stays unobstructed
      const slots = [
        (178 * Math.PI) / 180,
        (2 * Math.PI) / 180,
        (144 * Math.PI) / 180,
        (36 * Math.PI) / 180,
        (114 * Math.PI) / 180,
        (66 * Math.PI) / 180
      ];
      const ang = slots[idx % slots.length];
      const nx = center.x + Math.cos(ang) * orbitR;
      const ny = center.y + Math.sin(ang) * orbitR;
      const isHovered = this.hoveredHerbId === item.id;

      // Qi thread into inner vessel
      ctx.beginPath();
      ctx.moveTo(nx, ny);
      ctx.quadraticCurveTo(
        center.x + Math.cos(ang) * (orbitR * 0.55),
        center.y + Math.sin(ang) * (orbitR * 0.42),
        center.x,
        center.y
      );
      ctx.strokeStyle =
        item.herb.qiScore >= 0.8
          ? pal.cinnabarSoft
          : item.herb.qiScore <= -0.8
          ? pal.celadonSoft
          : pal.amberSoft;
      ctx.lineWidth = isHovered ? 2.6 : 1.5;
      ctx.stroke();

      // Herb medallion circle
      ctx.beginPath();
      ctx.arc(nx, ny, isHovered ? nodeR * 1.1 : nodeR, 0, Math.PI * 2);
      ctx.fillStyle = pal.nodeBg;
      ctx.fill();
      ctx.lineWidth = isHovered ? 2.2 : 1.5;
      ctx.strokeStyle =
        item.herb.qiScore >= 0.8
          ? pal.cinnabar
          : item.herb.qiScore <= -0.8
          ? pal.celadon
          : pal.amber;
      ctx.stroke();

      // Soup pigment dot at top of medallion
      ctx.fillStyle = item.herb.soupColor;
      ctx.beginPath();
      ctx.arc(nx, ny - nodeR * 0.62, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const nameFont = clamp(Math.round(r * 0.034), 8, 11);
      ctx.font = `700 ${nameFont}px "Songti SC", "STSong", Georgia, serif`;
      const shortLabel =
        this.lang === 'en'
          ? item.herb.en.split(' ')[0].slice(0, 7)
          : item.herb.zh.slice(0, 4);
      ctx.fillText(shortLabel, nx, ny - 2);

      ctx.fillStyle = pal.inkMuted;
      ctx.font = `600 ${Math.max(8, nameFont - 2)}px "PingFang SC", sans-serif`;
      ctx.fillText(`${item.grams}g`, nx, ny + nodeR * 0.44);

      this.herbHitNodes.push({ id: item.id, x: nx, y: ny, r: nodeR * 1.15, item });
    });
    ctx.restore();
  }

  _drawFourQiNeedle(ctx, center, r, pal, ev) {
    const deg = (d) => (d * Math.PI) / 180;
    const tStart = deg(-146);
    const tEnd = deg(-34);
    const frac = clamp((this.anim.qi + 5) / 10, 0, 1);
    const needleAng = lerp(tStart, tEnd, frac);

    const tipR = r * 0.728;
    const baseR = r * 0.405;
    const tx = center.x + Math.cos(needleAng) * tipR;
    const ty = center.y + Math.sin(needleAng) * tipR;
    const bx = center.x + Math.cos(needleAng) * baseR;
    const by = center.y + Math.sin(needleAng) * baseR;

    const perp = needleAng + Math.PI / 2;
    const halfW = 4.2;

    const needleColor =
      this.anim.qi > 1.2 ? pal.cinnabar : this.anim.qi < -1.2 ? pal.celadon : pal.amber;

    ctx.save();
    ctx.fillStyle = needleColor;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(bx + Math.cos(perp) * halfW, by + Math.sin(perp) * halfW);
    ctx.lineTo(bx - Math.cos(perp) * halfW, by - Math.sin(perp) * halfW);
    ctx.closePath();
    ctx.fill();

    // Tip jewel ring
    ctx.beginPath();
    ctx.arc(tx, ty, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = needleColor;
    ctx.fill();
    ctx.strokeStyle = pal.bgInner;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Top readout pill right below the top scale apex, cleanly above 苦·火
    const pillY = center.y - r * 0.652;
    const qiVal = (this.anim.qi > 0 ? '+' : '') + this.anim.qi.toFixed(1);
    const statusTag =
      ev?.status === 'fire-trap'
        ? this.lang === 'en'
          ? '🔥 Fire Trap'
          : '🔥 郁火阻滞'
        : ev?.status === 'harmonious'
        ? this.lang === 'en'
          ? '🌿 Balanced'
          : '🌿 平调通泰'
        : this.lang === 'en'
        ? 'Four-Qi'
        : '四气指针';

    const label = `${statusTag} · ${qiVal}`;
    ctx.font = `700 ${clamp(Math.round(r * 0.036), 9, 12)}px "PingFang SC", sans-serif`;
    const pw = Math.max(106, ctx.measureText(label).width + 20);
    const ph = clamp(r * 0.074, 18, 24);

    ctx.fillStyle = pal.nodeBg;
    ctx.strokeStyle = needleColor;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(center.x - pw / 2, pillY - ph / 2, pw, ph, ph / 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = needleColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, center.x, pillY);
    ctx.restore();
  }

  _drawHoverTooltip(ctx, pal) {
    let lines = null;
    if (this.hoveredHerbId) {
      const hit = this.herbHitNodes.find((n) => n.id === this.hoveredHerbId);
      if (hit) {
        const h = hit.item.herb;
        const liftStr =
          h.liftSinkScore > 0.2
            ? this.lang === 'en'
              ? '↑ Ascending'
              : '↑ 升浮'
            : h.liftSinkScore < -0.2
            ? this.lang === 'en'
              ? '↓ Descending'
              : '↓ 沉降'
            : this.lang === 'en'
            ? '⇅ Pivot'
            : '⇅ 和中';
        lines = [
          this.lang === 'en'
            ? `${h.en} (${h.zh}) · ${hit.item.grams}g`
            : `${h.zh} (${h.en}) · ${hit.item.grams}g`,
          this.lang === 'en'
            ? `${h.qiLabel.en} (${h.qiScore > 0 ? '+' : ''}${h.qiScore}) · ${liftStr}`
            : `性${h.qiLabel.zh} (${h.qiScore > 0 ? '+' : ''}${h.qiScore}) · ${liftStr} · 归${h.meridians.join('')}`
        ];
      }
    } else if (this.hoveredTermId) {
      const term = SOLAR_TERMS.find((t) => t.id === this.hoveredTermId);
      if (term) {
        lines = [
          `${term.zh} · ${term.en} (${term.month}/${term.day})`,
          this.lang === 'en' ? term.climateEn : `${term.climateZh}（点击切换节气）`
        ];
      }
    }

    if (!lines) return;

    ctx.save();
    ctx.font = '600 11px "PingFang SC", sans-serif';
    const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 24;
    const h = 44;
    const x = clamp(this.center.x - w / 2, 10, this.width - w - 10);
    const y = 12;

    ctx.fillStyle = this.theme === 'night' ? 'rgba(24, 19, 15, 0.94)' : 'rgba(252, 248, 239, 0.95)';
    ctx.strokeStyle = pal.borderGold;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lines[0], x + w / 2, y + 15);
    ctx.fillStyle = pal.inkMuted;
    ctx.font = '500 10.5px "PingFang SC", sans-serif';
    ctx.fillText(lines[1], x + w / 2, y + 31);
    ctx.restore();
  }

  destroy() {
    this._destroyed = true;
    if (this._rafId) window.cancelAnimationFrame(this._rafId);
    this.canvas.removeEventListener('mousemove', this._onPointerMove);
    this.canvas.removeEventListener('mouseleave', this._onPointerLeave);
    this.canvas.removeEventListener('click', this._onClick);
    if (this._resizeObserver) this._resizeObserver.disconnect();
  }
}

export function mountHerbalCompass(container, options = {}) {
  const canvas = document.createElement('canvas');
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  container.innerHTML = '';
  container.appendChild(canvas);
  return new HerbalCompassCanvas(canvas, options);
}
