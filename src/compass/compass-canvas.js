/**
 * GuanCao (观草) v1.2.0 — High-DPI Interactive Celestial Four-Qi, Five-Flavors,
 * Draggable 24-Solar-Term Wooden Astrolabe, Drag-to-Pot Tea-Ripple Splash & Brewing Steam Canvas.
 * Zero external runtime dependencies.
 */

import { SOLAR_TERMS } from '../data/solar-terms.js';
import {
  playAstrolabeTick,
  playFlickWhoosh,
  playTeacupSplashChime
} from './apothecary-audio.js';

const THEMES = {
  xuan: {
    bgInner: '#fbf6ea',
    bgOuter: '#efe4cc',
    ringFill: '#f5ecd9',
    ringAlt: '#ede0c6',
    ink: '#22302a',
    inkMuted: '#5b685f',
    inkFaint: 'rgba(34, 48, 42, 0.16)',
    borderGold: 'rgba(176, 132, 56, 0.44)',
    cinnabar: '#c0392b',
    cinnabarSoft: 'rgba(192, 57, 43, 0.18)',
    celadon: '#287271',
    celadonSoft: 'rgba(40, 114, 113, 0.18)',
    amber: '#c58b2a',
    amberSoft: 'rgba(197, 139, 42, 0.20)',
    moss: '#5c7a4e',
    harmonyFill: 'rgba(65, 136, 102, 0.24)',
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
    borderGold: 'rgba(226, 168, 75, 0.44)',
    cinnabar: '#e55c49',
    cinnabarSoft: 'rgba(229, 92, 73, 0.24)',
    celadon: '#48aba7',
    celadonSoft: 'rgba(72, 171, 167, 0.24)',
    amber: '#e2a84b',
    amberSoft: 'rgba(226, 168, 75, 0.24)',
    moss: '#7ca869',
    harmonyFill: 'rgba(84, 173, 133, 0.26)',
    nodeBg: '#28211a'
  }
};

const GRAM_CYCLE = [3, 5, 10, 15];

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
    this.onDropHerb = options.onDropHerb || null;
    this.onAdjustHerbGrams = options.onAdjustHerbGrams || null;
    this.onRemoveHerb = options.onRemoveHerb || null;

    this.evaluation = null;
    this.hoveredHerbId = null;
    this.hoveredTermId = null;
    this.herbHitNodes = [];
    this.isExternalDragOver = false;

    // Tactile wheel & node dragging state
    this.wheelOffset = 0; // angular offset when scrubbing wooden astrolabe
    this._wheelDrag = null;
    this._nodeDrag = null;

    // Animated tea-ripple splashes on drop / toss
    this.ripples = [];

    // Smooth physics state
    this.anim = {
      qi: 0,
      moist: 0,
      lift: 0,
      upper: 0,
      middle: 0,
      lower: 0,
      richness: 0.65,
      idealMin: -0.9,
      idealMax: 1.1,
      flavors: { sour: 0.2, bitter: 0.2, sweet: 0.2, pungent: 0.2, salty: 0.2 },
      soupRgb: { r: 222, g: 196, b: 145 },
      pulse: 0
    };

    // Botanical Qi & steam particles
    this.particles = Array.from({ length: 40 }, (_, idx) => ({
      seed: idx / 40,
      xOff: (Math.sin(idx * 17.3) * 0.5 + 0.5) * 2 - 1,
      yPhase: (idx * 0.137) % 1,
      size: 1.6 + (idx % 4) * 0.72
    }));

    this._rafId = null;
    this._destroyed = false;
    this._lastTs = 0;

    this._bindEvents();
    this.resize();
    this._startLoop();
  }

  triggerSplash(colorHex = '#c58b2a', localPos = null) {
    const cx = localPos?.x ?? this.center?.x ?? 240;
    const cy = localPos?.y ?? this.center?.y ?? 240;
    const rgb = hexToRgb(colorHex);
    for (let i = 0; i < 3; i++) {
      this.ripples.push({
        x: cx,
        y: cy,
        r: 8 + i * 10,
        maxR: (this.radius || 220) * (0.42 + i * 0.11),
        alpha: 0.78 - i * 0.16,
        rgb
      });
    }
  }

  _sectorAngleForIndex(i) {
    const slice = (Math.PI * 2) / 24;
    return -Math.PI / 2 + i * slice + this.wheelOffset;
  }

  _termAtPoint(pt) {
    if (!this.center) return null;
    const dx = pt.x - this.center.x;
    const dy = pt.y - this.center.y;
    const dist = Math.hypot(dx, dy);
    if (dist < this.radius * 0.79 || dist > this.radius * 0.985) return null;
    let ang = Math.atan2(dy, dx) - this.wheelOffset + Math.PI / 2;
    ang = ((ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const idx = Math.floor((ang / (Math.PI * 2)) * 24) % 24;
    return SOLAR_TERMS[idx] || null;
  }

  _bindEvents() {
    this._onPointerDown = (e) => {
      const pt = this._eventToLocal(e);
      if (!pt || !this.center) return;

      // 1. Check orbiting herb medallion grab (click to cycle grams, or drag outward to flick out!)
      for (const node of this.herbHitNodes) {
        if (Math.hypot(pt.x - node.x, pt.y - node.y) <= node.r) {
          this._nodeDrag = {
            id: node.id,
            item: node.item,
            startX: pt.x,
            startY: pt.y,
            curX: pt.x,
            curY: pt.y,
            moved: false,
            willRemove: false
          };
          if (this.canvas.setPointerCapture && e.pointerId !== undefined) {
            try {
              this.canvas.setPointerCapture(e.pointerId);
            } catch {}
          }
          return;
        }
      }

      // 2. Check outer 24-Solar-Term wooden astrolabe ring grab
      const dx = pt.x - this.center.x;
      const dy = pt.y - this.center.y;
      const dist = Math.hypot(dx, dy);
      if (dist >= this.radius * 0.79 && dist <= this.radius * 0.985) {
        const clickedTerm = this._termAtPoint(pt);
        this._wheelDrag = {
          startPointerAng: Math.atan2(dy, dx),
          startOffset: this.wheelOffset,
          moved: false,
          clickedTermId: clickedTerm?.id || null,
          lastTermId: this.evaluation?.solarTerm?.id || null
        };
        this.canvas.style.cursor = 'grabbing';
        if (this.canvas.setPointerCapture && e.pointerId !== undefined) {
          try {
            this.canvas.setPointerCapture(e.pointerId);
          } catch {}
        }
      }
    };

    this._onPointerMove = (e) => {
      const pt = this._eventToLocal(e);
      if (!pt || !this.center) return;

      // Active herb medallion drag
      if (this._nodeDrag) {
        this._nodeDrag.curX = pt.x;
        this._nodeDrag.curY = pt.y;
        if (Math.hypot(pt.x - this._nodeDrag.startX, pt.y - this._nodeDrag.startY) > 6) {
          this._nodeDrag.moved = true;
        }
        const distFromCenter = Math.hypot(pt.x - this.center.x, pt.y - this.center.y);
        this._nodeDrag.willRemove = distFromCenter > this.radius * 0.76;
        this.canvas.style.cursor = this._nodeDrag.willRemove ? 'not-allowed' : 'grabbing';
        return;
      }

      // Active 24-Solar-Term wheel rotation scrub!
      if (this._wheelDrag) {
        const curAng = Math.atan2(pt.y - this.center.y, pt.x - this.center.x);
        let delta = curAng - this._wheelDrag.startPointerAng;
        if (delta > Math.PI) delta -= Math.PI * 2;
        if (delta < -Math.PI) delta += Math.PI * 2;
        if (Math.abs(delta) > 0.025) {
          this._wheelDrag.moved = true;
        }
        this.wheelOffset = this._wheelDrag.startOffset + delta;

        // Which term is now aligned under the top 12-o'clock celestial pointer (-PI/2)?
        let topRel = ((-this.wheelOffset % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const slice = (Math.PI * 2) / 24;
        const termIdx = Math.floor(((topRel + slice * 0.5) % (Math.PI * 2)) / slice) % 24;
        const nextTerm = SOLAR_TERMS[termIdx];
        if (this._wheelDrag.moved && nextTerm && nextTerm.id !== this._wheelDrag.lastTermId) {
          this._wheelDrag.lastTermId = nextTerm.id;
          playAstrolabeTick();
          if (this.onSelectSolarTerm) {
            this.onSelectSolarTerm(nextTerm.id);
          }
        }
        return;
      }

      // Normal hover detection
      let hitHerb = null;
      for (const node of this.herbHitNodes) {
        if (Math.hypot(pt.x - node.x, pt.y - node.y) <= node.r) {
          hitHerb = node.id;
          break;
        }
      }

      const hitTerm = !hitHerb ? this._termAtPoint(pt)?.id || null : null;
      this.hoveredHerbId = hitHerb;
      this.hoveredTermId = hitTerm;
      this.canvas.style.cursor = hitHerb ? 'pointer' : hitTerm ? 'grab' : 'default';
    };

    this._onPointerUp = () => {
      if (this._nodeDrag) {
        const nd = this._nodeDrag;
        this._nodeDrag = null;
        this.canvas.style.cursor = 'default';

        if (nd.moved && nd.willRemove) {
          playFlickWhoosh();
          if (this.onRemoveHerb) this.onRemoveHerb(nd.id);
        } else if (!nd.moved) {
          // Click on medallion cycles gram weights (3g -> 5g -> 10g -> 15g)
          const curIdx = GRAM_CYCLE.indexOf(nd.item.grams);
          const nextGrams = GRAM_CYCLE[(curIdx + 1) % GRAM_CYCLE.length];
          playTeacupSplashChime();
          this.triggerSplash(nd.item.herb.soupColor);
          if (this.onAdjustHerbGrams) {
            this.onAdjustHerbGrams(nd.id, nextGrams);
          } else if (this.onSelectHerbNode) {
            this.onSelectHerbNode(nd.id);
          }
        }
        return;
      }

      if (this._wheelDrag) {
        const wd = this._wheelDrag;
        this._wheelDrag = null;
        this.canvas.style.cursor = 'grab';
        if (!wd.moved && wd.clickedTermId && this.onSelectSolarTerm) {
          playAstrolabeTick();
          this.onSelectSolarTerm(wd.clickedTermId);
        }
      }
    };

    this._onPointerLeave = () => {
      this.hoveredHerbId = null;
      this.hoveredTermId = null;
      if (!this._wheelDrag && !this._nodeDrag) {
        this.canvas.style.cursor = 'default';
      }
    };

    // Mouse wheel over herb medallion adjusts grams smoothly!
    this._onWheel = (e) => {
      const pt = this._eventToLocal(e);
      if (!pt) return;
      for (const node of this.herbHitNodes) {
        if (Math.hypot(pt.x - node.x, pt.y - node.y) <= node.r) {
          e.preventDefault();
          if (!this.onAdjustHerbGrams) return;
          const steps = [3, 5, 6, 8, 10, 15];
          const cur = node.item.grams;
          let idx = steps.findIndex((g) => g >= cur);
          if (idx === -1) idx = steps.length - 1;
          const nextIdx = clamp(idx + (e.deltaY < 0 ? 1 : -1), 0, steps.length - 1);
          if (steps[nextIdx] !== cur) {
            playAstrolabeTick();
            this.onAdjustHerbGrams(node.id, steps[nextIdx]);
          }
          return;
        }
      }
    };

    // HTML5 Drag-and-Drop botanical tile straight into the teapot!
    this._onDragOver = (e) => {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
      this.isExternalDragOver = true;
    };

    this._onDragLeave = () => {
      this.isExternalDragOver = false;
    };

    this._onDrop = (e) => {
      e.preventDefault();
      this.isExternalDragOver = false;
      const herbId = e.dataTransfer?.getData('text/plain')?.trim();
      if (!herbId) return;
      const pt = this._eventToLocal(e);
      playTeacupSplashChime();
      this.triggerSplash('#c58b2a', pt);
      if (this.onDropHerb) {
        this.onDropHerb(herbId);
      }
    };

    this._resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => this.resize()) : null;

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    this.canvas.addEventListener('pointerleave', this._onPointerLeave);
    this.canvas.addEventListener('wheel', this._onWheel, { passive: false });
    this.canvas.addEventListener('dragover', this._onDragOver);
    this.canvas.addEventListener('dragleave', this._onDragLeave);
    this.canvas.addEventListener('drop', this._onDrop);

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
    const cssW = Math.max(280, Math.floor(rect.width || 540));
    const cssH = Math.max(280, Math.floor(rect.height || 540));
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    if (
      this.canvas.width !== Math.floor(cssW * dpr) ||
      this.canvas.height !== Math.floor(cssH * dpr)
    ) {
      this.canvas.width = Math.floor(cssW * dpr);
      this.canvas.height = Math.floor(cssH * dpr);
      this.canvas.style.width = `${cssW}px`;
      this.canvas.style.height = `${cssH}px`;
    }
    this.width = cssW;
    this.height = cssH;
    this.dpr = dpr;
    this.center = { x: cssW / 2, y: cssH / 2 };
    this.radius = Math.min(cssW, cssH) * 0.482;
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
      this.anim.richness = evaluation.brewing?.soupRichness ?? 0.65;
      const range = evaluation.effectiveIdealQiRange || evaluation.constitution.idealQiRange;
      this.anim.idealMin = range[0];
      this.anim.idealMax = range[1];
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
    const richness = this.evaluation?.brewing?.soupRichness ?? 0.65;
    this.anim.pulse = (this.anim.pulse + dt * (1.2 + richness * 1.1)) % (Math.PI * 2);

    // Advance ripple splashes
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.r += dt * 190;
      rp.alpha -= dt * 0.92;
      if (rp.alpha <= 0.02 || rp.r >= rp.maxR) {
        this.ripples.splice(i, 1);
      }
    }

    if (!this.evaluation) return;
    const ev = this.evaluation;
    const ease = clamp(dt * 7.8, 0.05, 0.36);

    this.anim.qi = lerp(this.anim.qi, ev.qiScore, ease);
    this.anim.moist = lerp(this.anim.moist, ev.moistDryScore, ease);
    this.anim.lift = lerp(this.anim.lift, ev.liftSinkScore, ease);
    this.anim.upper = lerp(this.anim.upper, ev.jiaoState.upper, ease);
    this.anim.middle = lerp(this.anim.middle, ev.jiaoState.middle, ease);
    this.anim.lower = lerp(this.anim.lower, ev.jiaoState.lower, ease);
    this.anim.richness = lerp(this.anim.richness, ev.brewing?.soupRichness ?? 0.65, ease);

    const idealRange = ev.effectiveIdealQiRange || ev.constitution?.idealQiRange || [-1, 1];
    this.anim.idealMin = lerp(this.anim.idealMin, idealRange[0], ease);
    this.anim.idealMax = lerp(this.anim.idealMax, idealRange[1], ease);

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

    // 1. Ambient Xuan / Tea-house backdrop disc with subtle seasonal tint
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

    ctx.strokeStyle = pal.borderGold;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(center.x, center.y, radius * 0.985, 0, Math.PI * 2);
    ctx.stroke();

    // 2. Outer Draggable 24 Solar Terms Wooden Astrolabe Wheel
    this._drawSolarTermsRing(ctx, center, radius, pal, ev);

    // 3. Upper & Lower Gauge Arcs: Four-Qi Thermal (-5..+5) & Moist-Dry (-5..+5)
    this._drawThermalAndMoistGauges(ctx, center, radius, pal, ev);

    // 4. Middle Ring: Wu Xing Five-Flavors Pentagon Radar
    this._drawFiveFlavorsPentagon(ctx, center, radius, pal);

    // 5. Inner Core: Three-Jiao Body Meridian Silhouette + Brewing Soup & Steam
    this._drawInnerThreeJiaoAndPot(ctx, center, radius, pal, ev);

    // 6. Orbiting Herb Medallions (draggable / clickable / wheel-adjustable)
    this._drawOrbitingHerbs(ctx, center, radius, pal, ev);

    // 7. Tea-Ripple Splash Waves & Drag-to-Pot Halo
    this._drawRipplesAndDropHalo(ctx, center, radius, pal);

    // 8. Four-Qi Compass Needle Overlay
    this._drawFourQiNeedle(ctx, center, radius, pal, ev);

    // 9. Compact Hover Tooltip
    this._drawHoverTooltip(ctx, pal);

    ctx.restore();
  }

  _drawSolarTermsRing(ctx, center, r, pal, ev) {
    const rOuter = r * 0.968;
    const rInner = r * 0.815;
    const activeTermId = ev?.solarTerm?.id || 'daxue';
    const slice = (Math.PI * 2) / 24;

    const seasonTint = {
      spring: this.theme === 'night' ? 'rgba(92, 152, 110, 0.17)' : 'rgba(92, 122, 78, 0.12)',
      summer: this.theme === 'night' ? 'rgba(216, 94, 72, 0.17)' : 'rgba(192, 57, 43, 0.11)',
      autumn: this.theme === 'night' ? 'rgba(226, 168, 75, 0.17)' : 'rgba(197, 139, 42, 0.13)',
      winter: this.theme === 'night' ? 'rgba(72, 171, 167, 0.18)' : 'rgba(40, 114, 113, 0.13)'
    };

    for (let i = 0; i < 24; i++) {
      const term = SOLAR_TERMS[i];
      const a0 = this._sectorAngleForIndex(i);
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

      const tx = center.x + Math.cos(aMid) * ((rOuter + rInner) * 0.5);
      const ty = center.y + Math.sin(aMid) * ((rOuter + rInner) * 0.5);
      ctx.save();
      ctx.translate(tx, ty);
      let rot = aMid + Math.PI / 2;
      const normRot = ((rot % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      if (normRot > Math.PI / 2 && normRot < (Math.PI * 3) / 2) {
        rot += Math.PI;
      }
      ctx.rotate(rot);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isActive ? '#fff8ec' : pal.ink;
      const fontSize = clamp(Math.round(r * 0.043), 9, 13);
      ctx.font = `${isActive ? '700' : '500'} ${fontSize}px "Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif`;
      ctx.fillText(term.zh, 0, 0);
      ctx.restore();
    }

    ctx.strokeStyle = pal.borderGold;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(center.x, center.y, rInner, 0, Math.PI * 2);
    ctx.stroke();

    // Top 12-o'clock brass astrolabe crown notch
    ctx.fillStyle = pal.amber;
    ctx.beginPath();
    ctx.moveTo(center.x, center.y - rOuter + 3);
    ctx.lineTo(center.x - 5, center.y - rOuter - 4);
    ctx.lineTo(center.x + 5, center.y - rOuter - 4);
    ctx.closePath();
    ctx.fill();
  }

  _drawThermalAndMoistGauges(ctx, center, r, pal) {
    const rGauge = r * 0.725;
    const deg = (d) => (d * Math.PI) / 180;
    const tStart = deg(-146);
    const tEnd = deg(-34);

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

    // Live animated Constitution + Seasonal Ideal Sweet-Spot Band!
    const mapQiToAng = (q) => lerp(tStart, tEnd, clamp((q + 5) / 10, 0, 1));
    ctx.strokeStyle = pal.harmonyFill;
    ctx.lineWidth = r * 0.064;
    ctx.beginPath();
    ctx.arc(
      center.x,
      center.y,
      rGauge,
      mapQiToAng(this.anim.idealMin),
      mapQiToAng(this.anim.idealMax)
    );
    ctx.stroke();

    ctx.strokeStyle = grad;
    ctx.lineWidth = r * 0.020;
    ctx.beginPath();
    ctx.arc(center.x, center.y, rGauge, tStart, tEnd);
    ctx.stroke();

    const qiMarks = [
      { q: -5, zh: '大寒 -5', en: 'Cold -5' },
      { q: -2.5, zh: '微寒', en: 'Cool' },
      { q: 0, zh: '平 0', en: 'Neutral 0' },
      { q: 2.5, zh: '微温', en: 'Warm' },
      { q: 5, zh: '大热 +5', en: 'Hot +5' }
    ];
    const labelFont = clamp(Math.round(r * 0.035), 8, 11);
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

    const moistGrad = ctx.createLinearGradient(
      center.x - rGauge,
      center.y,
      center.x + rGauge,
      center.y
    );
    moistGrad.addColorStop(0, pal.celadon);
    moistGrad.addColorStop(0.5, pal.moss);
    moistGrad.addColorStop(1, pal.amber);
    ctx.strokeStyle = moistGrad;
    ctx.lineWidth = r * 0.015;
    ctx.beginPath();
    ctx.arc(center.x, center.y, rGauge, bRight, bLeft);
    ctx.stroke();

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

    const fontSz = clamp(Math.round(r * 0.035), 8, 11);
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
    const richness = clamp(this.anim.richness, 0.2, 1.0);

    ctx.save();
    ctx.beginPath();
    ctx.arc(center.x, center.y, coreR, 0, Math.PI * 2);
    ctx.fillStyle = pal.ringFill;
    ctx.fill();
    ctx.strokeStyle = pal.borderGold;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.arc(center.x, center.y, coreR - 2, 0, Math.PI * 2);
    ctx.clip();

    // Brewed Tea Soup meniscus — dynamically shifts from pale clear water (3m) to rich amber-crimson decoction (45m)!
    const { r: sr, g: sg, b: sb } = this.anim.soupRgb;
    const soupTopY = center.y + coreR * lerp(0.32, 0.06, richness);
    const alphaTop = lerp(0.10, 0.36, richness);
    const alphaBot = lerp(0.24, 0.78, richness);
    const soupGrad = ctx.createLinearGradient(center.x, soupTopY, center.x, center.y + coreR);
    soupGrad.addColorStop(0, `rgba(${Math.round(sr)}, ${Math.round(sg)}, ${Math.round(sb)}, ${alphaTop})`);
    soupGrad.addColorStop(1, `rgba(${Math.round(sr)}, ${Math.round(sg)}, ${Math.round(sb)}, ${alphaBot})`);
    ctx.fillStyle = soupGrad;
    ctx.beginPath();
    ctx.moveTo(center.x - coreR, soupTopY);
    const waveAmp = lerp(1.8, 4.6, richness);
    for (let x = -coreR; x <= coreR; x += 8) {
      const wave = Math.sin(x * 0.05 + this.anim.pulse * 2.2) * waveAmp;
      ctx.lineTo(center.x + x, soupTopY + wave);
    }
    ctx.lineTo(center.x + coreR, center.y + coreR);
    ctx.lineTo(center.x - coreR, center.y + coreR);
    ctx.closePath();
    ctx.fill();

    // Three-Jiao Thermal Glow Zones
    const zones = [
      {
        y: center.y - coreR * 0.48,
        rx: coreR * 0.52,
        ry: coreR * 0.27,
        score: this.anim.upper,
        zh: '上焦·心肺',
        en: 'Upper Jiao'
      },
      {
        y: center.y - coreR * 0.02,
        rx: coreR * 0.56,
        ry: coreR * 0.24,
        score: this.anim.middle,
        zh: '中焦·脾胃',
        en: 'Middle Jiao'
      },
      {
        y: center.y + coreR * 0.46,
        rx: coreR * 0.52,
        ry: coreR * 0.28,
        score: this.anim.lower,
        zh: '下焦·肝肾',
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

    // Classical Seated Neijing Body Silhouette
    ctx.strokeStyle =
      this.theme === 'night' ? 'rgba(239, 230, 213, 0.46)' : 'rgba(34, 48, 42, 0.42)';
    ctx.lineWidth = 1.4;
    const headR = coreR * 0.145;
    const headY = center.y - coreR * 0.60;
    ctx.beginPath();
    ctx.arc(center.x, headY, headR, 0, Math.PI * 2);
    ctx.stroke();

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

    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(center.x, headY + headR);
    ctx.lineTo(center.x, center.y + coreR * 0.56);
    ctx.stroke();
    ctx.setLineDash([]);

    if (ev?.status === 'fire-trap') {
      const pulseAlpha = 0.45 + 0.35 * Math.sin(this.anim.pulse * 2.5);
      ctx.strokeStyle = `rgba(192, 57, 43, ${pulseAlpha})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(center.x, center.y - coreR * 0.48, coreR * 0.28, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = pal.cinnabar;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(center.x - coreR * 0.46, center.y - coreR * 0.04);
      ctx.lineTo(center.x + coreR * 0.46, center.y - coreR * 0.04);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (ev && !ev.isEmpty && ev.middleFlowOpen) {
      ctx.strokeStyle =
        this.theme === 'night' ? 'rgba(226, 168, 75, 0.45)' : 'rgba(40, 114, 113, 0.38)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(center.x, center.y + coreR * 0.02, coreR * 0.21, coreR * 0.46, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Animated Qi & Brewing Steam Particles (denser & warmer as simmering time increases!)
    const liftVel = clamp(this.anim.lift, -1, 1);
    const activeCount = Math.round(lerp(16, this.particles.length, richness));
    for (let i = 0; i < activeCount; i++) {
      const p = this.particles[i];
      const drift =
        Math.abs(liftVel) < 0.12
          ? -richness * 0.16 * this.anim.pulse + Math.sin(this.anim.pulse + p.seed * 6.28) * 0.14
          : -liftVel * (this.anim.pulse * 0.26);
      let yNorm = (p.yPhase + drift) % 1;
      if (yNorm < 0) yNorm += 1;
      const sway = Math.sin(yNorm * 6 + p.seed * 12) * coreR * 0.06 * richness;
      const px = center.x + p.xOff * coreR * 0.58 + sway;
      const py = center.y - coreR * 0.72 + yNorm * coreR * 1.42;
      const alpha = Math.sin(yNorm * Math.PI) * lerp(0.32, 0.74, richness);
      ctx.fillStyle =
        this.anim.qi > 0.8
          ? `rgba(192, 57, 43, ${alpha})`
          : this.anim.qi < -0.8
          ? `rgba(40, 114, 113, ${alpha})`
          : `rgba(197, 139, 42, ${alpha})`;
      ctx.beginPath();
      ctx.arc(px, py, p.size * lerp(0.85, 1.25, richness), 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp Three-Jiao Labels
    const jFont = clamp(Math.round(r * 0.032), 8, 11);
    ctx.font = `600 ${jFont}px "PingFang SC", "Hiragino Sans GB", sans-serif`;
    ctx.textAlign = 'left';
    for (const z of zones) {
      const tag = z.score >= 1.55 ? '🔥' : z.score <= -1.25 ? '❄️' : '☯';
      ctx.fillStyle = pal.ink;
      ctx.fillText(`${tag} ${this.lang === 'en' ? z.en : z.zh}`, center.x - coreR * 0.84, z.y);
    }

    ctx.restore(); // end clip

    // Bottom pill: Lift/Sink + Brew Fire Time
    const badgeY = center.y + coreR * 0.80;
    const mins = ev?.brewing?.brewMinutes ?? 20;
    const liftTextZh =
      this.anim.lift > 0.22 ? `↑ 升浮 · ${mins}m` : this.anim.lift < -0.22 ? `↓ 沉降 · ${mins}m` : `⇅ 平和 · ${mins}m`;
    const liftTextEn =
      this.anim.lift > 0.22 ? `↑ Lift · ${mins}m` : this.anim.lift < -0.22 ? `↓ Sink · ${mins}m` : `⇅ Even · ${mins}m`;

    ctx.fillStyle = pal.nodeBg;
    ctx.strokeStyle = pal.borderGold;
    ctx.lineWidth = 1;
    const bw = coreR * 1.06;
    const bh = clamp(r * 0.070, 16, 22);
    ctx.beginPath();
    ctx.roundRect(center.x - bw / 2, badgeY - bh / 2, bw, bh, bh / 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${clamp(Math.round(r * 0.032), 8, 11)}px "PingFang SC", sans-serif`;
    ctx.fillText(this.lang === 'en' ? liftTextEn : liftTextZh, center.x, badgeY);

    ctx.restore();
  }

  _drawOrbitingHerbs(ctx, center, r, pal, ev) {
    this.herbHitNodes = [];
    const pot = ev?.pot || [];
    if (!pot.length) return;

    const brewItemMap = new Map((ev?.brewing?.items || []).map((bi) => [bi.id, bi]));
    const orbitR = r * 0.495;
    const nodeR = clamp(r * 0.068, 16, 24);

    ctx.save();
    // If user is dragging a medallion outward to flick it out, draw outer discard threshold halo
    if (this._nodeDrag && this._nodeDrag.moved) {
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = this._nodeDrag.willRemove ? pal.cinnabar : pal.borderGold;
      ctx.lineWidth = this._nodeDrag.willRemove ? 2.4 : 1.2;
      ctx.beginPath();
      ctx.arc(center.x, center.y, r * 0.76, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    pot.forEach((item, idx) => {
      const slots = [
        (178 * Math.PI) / 180,
        (2 * Math.PI) / 180,
        (144 * Math.PI) / 180,
        (36 * Math.PI) / 180,
        (114 * Math.PI) / 180,
        (66 * Math.PI) / 180
      ];
      const ang = slots[idx % slots.length];
      const isDraggingThis = this._nodeDrag && this._nodeDrag.id === item.id && this._nodeDrag.moved;
      const nx = isDraggingThis ? this._nodeDrag.curX : center.x + Math.cos(ang) * orbitR;
      const ny = isDraggingThis ? this._nodeDrag.curY : center.y + Math.sin(ang) * orbitR;
      const isHovered = this.hoveredHerbId === item.id || isDraggingThis;
      const brewInfo = brewItemMap.get(item.id);
      const isOverboiled = brewInfo?.status === 'overboiled';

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

      // Pulsing volatile-loss vapor halo if simmered > 20m!
      if (isOverboiled) {
        const va = 0.35 + 0.3 * Math.sin(this.anim.pulse * 3);
        ctx.strokeStyle = `rgba(192, 57, 43, ${va})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(nx, ny, nodeR * 1.24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Medallion circle
      ctx.beginPath();
      ctx.arc(nx, ny, isHovered ? nodeR * 1.1 : nodeR, 0, Math.PI * 2);
      ctx.fillStyle = isDraggingThis && this._nodeDrag.willRemove ? pal.cinnabarSoft : pal.nodeBg;
      ctx.fill();
      ctx.lineWidth = isHovered ? 2.2 : 1.5;
      ctx.strokeStyle =
        item.herb.qiScore >= 0.8
          ? pal.cinnabar
          : item.herb.qiScore <= -0.8
          ? pal.celadon
          : pal.amber;
      ctx.stroke();

      ctx.fillStyle = item.herb.soupColor;
      ctx.beginPath();
      ctx.arc(nx, ny - nodeR * 0.62, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const nameFont = clamp(Math.round(r * 0.033), 8, 11);
      ctx.font = `700 ${nameFont}px "Songti SC", "STSong", Georgia, serif`;
      const shortLabel =
        isDraggingThis && this._nodeDrag.willRemove
          ? '× 移出'
          : this.lang === 'en'
          ? item.herb.en.split(' ')[0].slice(0, 7)
          : item.herb.zh.slice(0, 4);
      ctx.fillText(shortLabel, nx, ny - 2);

      ctx.fillStyle = isOverboiled ? pal.cinnabar : pal.inkMuted;
      ctx.font = `600 ${Math.max(8, nameFont - 2)}px "PingFang SC", sans-serif`;
      ctx.fillText(isOverboiled ? `💨${item.grams}g` : `${item.grams}g`, nx, ny + nodeR * 0.44);

      this.herbHitNodes.push({ id: item.id, x: nx, y: ny, r: nodeR * 1.18, item, brewInfo });
    });
    ctx.restore();
  }

  _drawRipplesAndDropHalo(ctx, center, r, pal) {
    ctx.save();
    for (const rp of this.ripples) {
      ctx.strokeStyle = `rgba(${rp.rgb.r}, ${rp.rgb.g}, ${rp.rgb.b}, ${clamp(rp.alpha, 0, 1)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (this.isExternalDragOver) {
      const pulseR = r * (0.41 + 0.02 * Math.sin(this.anim.pulse * 4));
      ctx.fillStyle = this.theme === 'night' ? 'rgba(72, 171, 167, 0.20)' : 'rgba(40, 114, 113, 0.16)';
      ctx.strokeStyle = pal.celadon;
      ctx.lineWidth = 2.6;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(center.x, center.y, pulseR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = pal.nodeBg;
      ctx.strokeStyle = pal.celadon;
      ctx.lineWidth = 1.5;
      const pw = 176;
      const ph = 28;
      ctx.beginPath();
      ctx.roundRect(center.x - pw / 2, center.y - ph / 2, pw, ph, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pal.celadon;
      ctx.font = '700 12px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        this.lang === 'en' ? '✦ Drop Herb into Teapot ✦' : '✦ 松手投壶入汤 ✦',
        center.x,
        center.y
      );
    }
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

    ctx.beginPath();
    ctx.arc(tx, ty, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = needleColor;
    ctx.fill();
    ctx.strokeStyle = pal.bgInner;
    ctx.lineWidth = 1.6;
    ctx.stroke();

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
    ctx.font = `700 ${clamp(Math.round(r * 0.035), 9, 12)}px "PingFang SC", sans-serif`;
    const pw = Math.max(106, ctx.measureText(label).width + 20);
    const ph = clamp(r * 0.072, 18, 24);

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
    if (this._wheelDrag || this._nodeDrag) return;
    let lines = null;
    if (this.hoveredHerbId) {
      const hit = this.herbHitNodes.find((n) => n.id === this.hoveredHerbId);
      if (hit) {
        const h = hit.item.herb;
        const brewTag = hit.brewInfo
          ? ` · ${this.lang === 'en' ? hit.brewInfo.tagEn : hit.brewInfo.tagZh}`
          : '';
        lines = [
          this.lang === 'en'
            ? `${h.en} (${h.zh}) · ${hit.item.grams}g${brewTag}`
            : `${h.zh} · ${hit.item.grams}g (${h.qiLabel.zh}${h.qiScore > 0 ? '+' : ''}${h.qiScore})${brewTag}`,
          this.lang === 'en'
            ? 'Click/Wheel: step grams · Drag outward: remove'
            : '点击/滚轮：切换克重 · 向外拖出圆盘：移出茶壶'
        ];
      }
    } else if (this.hoveredTermId) {
      const term = SOLAR_TERMS.find((t) => t.id === this.hoveredTermId);
      if (term) {
        lines = [
          `${term.zh} · ${term.en} (${term.month}/${term.day})`,
          this.lang === 'en'
            ? `${term.climateEn} · Drag wheel to spin seasons`
            : `${term.climateZh} · 按住外圈可旋转二十四节气轮`
        ];
      }
    }

    if (!lines) return;

    ctx.save();
    ctx.font = '600 11px "PingFang SC", sans-serif';
    const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 24;
    const h = 42;
    const x = clamp(this.center.x - w / 2, 10, this.width - w - 10);
    const y = 10;

    ctx.fillStyle =
      this.theme === 'night' ? 'rgba(24, 19, 15, 0.94)' : 'rgba(252, 248, 239, 0.95)';
    ctx.strokeStyle = pal.borderGold;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lines[0], x + w / 2, y + 14);
    ctx.fillStyle = pal.inkMuted;
    ctx.font = '500 10px "PingFang SC", sans-serif';
    ctx.fillText(lines[1], x + w / 2, y + 29);
    ctx.restore();
  }

  destroy() {
    this._destroyed = true;
    if (this._rafId) window.cancelAnimationFrame(this._rafId);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    this.canvas.removeEventListener('pointerleave', this._onPointerLeave);
    this.canvas.removeEventListener('wheel', this._onWheel);
    this.canvas.removeEventListener('dragover', this._onDragOver);
    this.canvas.removeEventListener('dragleave', this._onDragLeave);
    this.canvas.removeEventListener('drop', this._onDrop);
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
