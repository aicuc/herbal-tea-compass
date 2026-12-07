/**
 * <herbal-tea-compass> v1.2.0 Installable Zero-Dependency Custom Element (Web Component)
 * Attributes:
 *   constitution="upper-heat-lower-cold"
 *   pot="huangqi:10,hongzao:10,guiyuan:8,pingguo:15"
 *   preset="viral-astragalus-apple-raw"
 *   brew-minutes="20"
 *   theme="xuan" | "night"
 *   lang="zh" | "en"
 *   controls="true" | "false"
 */

import { HerbalCompassCanvas } from '../compass/compass-canvas.js';
import {
  CONSTITUTIONS,
  TEA_PRESETS,
  evaluateTeaFormula,
  getPreset,
  parsePotParam,
  serializePotParam,
  suggestCounterweights
} from '../data/index.js';

const COMPONENT_STYLES = `
:host {
  display: block;
  width: 100%;
  min-height: 460px;
  font-family: "PingFang SC", "Hiragino Sans GB", "Songti SC", Georgia, serif;
  color: var(--gc-ink, #22302a);
  box-sizing: border-box;
}
*, *::before, *::after { box-sizing: inherit; }
.gc-shell {
  display: grid;
  grid-template-columns: minmax(280px, 1.25fr) minmax(240px, 0.95fr);
  gap: 12px;
  width: 100%;
  height: 100%;
  min-height: 460px;
  padding: 12px;
  border-radius: 14px;
  background: var(--gc-bg, #f6f0e2);
  border: 1.5px solid var(--gc-border, #dccbb0);
}
.gc-shell[data-theme="night"] {
  --gc-bg: #181410;
  --gc-card: #221c16;
  --gc-ink: #efe6d5;
  --gc-muted: #b2a38d;
  --gc-border: rgba(226, 168, 75, 0.32);
}
.gc-shell[data-theme="xuan"] {
  --gc-bg: #f6f0e2;
  --gc-card: #fcf8ef;
  --gc-ink: #22302a;
  --gc-muted: #5b685f;
  --gc-border: #d9c8ac;
}
.gc-shell[data-controls="false"] {
  grid-template-columns: 1fr;
}
.gc-stage {
  position: relative;
  min-height: 360px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.gc-stage canvas {
  width: 100%;
  height: 100%;
}
.gc-panel {
  display: flex;
  flex-direction: column;
  gap: 9px;
  background: var(--gc-card);
  border: 1px solid var(--gc-border);
  border-radius: 10px;
  padding: 11px;
  overflow-y: auto;
}
.gc-row {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.gc-select {
  flex: 1;
  min-width: 110px;
  padding: 5px 7px;
  border-radius: 6px;
  border: 1px solid var(--gc-border);
  background: var(--gc-bg);
  color: var(--gc-ink);
  font-size: 12px;
}
.gc-flame {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  padding: 5px 8px;
  border-radius: 7px;
  background: var(--gc-bg);
  border: 1px solid var(--gc-border);
}
.gc-flame input {
  flex: 1;
  accent-color: #c0392b;
  cursor: pointer;
}
.gc-pills, .gc-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.gc-pill {
  font-size: 11.5px;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--gc-bg);
  border: 1px solid var(--gc-border);
}
.gc-status {
  padding: 9px 10px;
  border-radius: 8px;
  border-left: 4px solid #287271;
  background: rgba(40, 114, 113, 0.09);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.gc-status[data-status="fire-trap"], .gc-status[data-status="danger"] {
  border-left-color: #c0392b;
  background: rgba(192, 57, 43, 0.11);
}
.gc-status h4 {
  margin: 0;
  font-size: 13px;
}
.gc-meters {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 10.5px;
}
.gc-meter {
  display: grid;
  grid-template-columns: 52px 1fr 44px;
  align-items: center;
  gap: 6px;
}
.gc-bar {
  position: relative;
  height: 6px;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(40,114,113,0.35), rgba(197,139,42,0.25), rgba(192,57,43,0.4));
}
.gc-dot {
  position: absolute;
  top: 50%;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  border: 1.5px solid #fff;
}
.gc-chip {
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
  border: 1px solid var(--gc-border);
  background: var(--gc-card);
}
.gc-rebalance {
  cursor: pointer;
  padding: 8px 11px;
  border-radius: 8px;
  border: none;
  font-weight: 700;
  font-size: 12px;
  color: #fff9ef;
  background: linear-gradient(135deg, #c0392b, #a35a24);
}
.gc-rebalance:hover { opacity: 0.94; }
details {
  font-size: 11px;
  color: var(--gc-muted);
}
details summary { cursor: pointer; font-weight: 600; }
details p { margin: 5px 0 0; line-height: 1.45; }
.gc-acu {
  margin-top: auto;
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.gc-acu a {
  font-size: 11px;
  color: #287271;
  text-decoration: none;
  border: 1px solid rgba(40, 114, 113, 0.35);
  padding: 3px 7px;
  border-radius: 6px;
}
.gc-shell[data-theme="night"] .gc-acu a { color: #5bc2be; }
@media (max-width: 720px) {
  .gc-shell { grid-template-columns: 1fr; }
}
`;

export class HerbalTeaCompassElement extends HTMLElement {
  static get observedAttributes() {
    return ['constitution', 'pot', 'preset', 'brew-minutes', 'theme', 'lang', 'controls', 'solar-term'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._constitution = 'upper-heat-lower-cold';
    this._pot = [
      { id: 'huangqi', grams: 10 },
      { id: 'hongzao', grams: 10 },
      { id: 'guiyuan', grams: 8 },
      { id: 'pingguo', grams: 15 }
    ];
    this._brewMinutes = 20;
    this._theme = 'xuan';
    this._lang = 'zh';
    this._controls = true;
    this._solarTermId = null;
    this._canvasEngine = null;
    this._evaluation = null;
  }

  connectedCallback() {
    this._syncAttributesFromDom();
    this._renderDom();
    this._updateState(true);
  }

  disconnectedCallback() {
    if (this._canvasEngine) {
      this._canvasEngine.destroy();
      this._canvasEngine = null;
    }
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.isConnected) return;
    this._syncAttributesFromDom();
    if (name === 'controls') this._renderDom();
    this._updateState(false);
  }

  _syncAttributesFromDom() {
    const c = this.getAttribute('constitution');
    if (c) this._constitution = c;

    const presetAttr = this.getAttribute('preset');
    const potAttr = this.getAttribute('pot');
    if (potAttr) {
      const parsed = parsePotParam(potAttr);
      if (parsed.length) this._pot = parsed;
    } else if (presetAttr) {
      const p = getPreset(presetAttr);
      if (p) this._pot = p.pot.map((x) => ({ ...x }));
    }

    const bm = Number.parseInt(this.getAttribute('brew-minutes') || '', 10);
    if (Number.isFinite(bm) && bm >= 3 && bm <= 45) this._brewMinutes = bm;

    this._theme = this.getAttribute('theme') === 'night' ? 'night' : 'xuan';
    this._lang = this.getAttribute('lang') === 'en' ? 'en' : 'zh';
    this._controls = this.getAttribute('controls') !== 'false';
    this._solarTermId = this.getAttribute('solar-term') || null;
  }

  setFormula(potItems) {
    if (Array.isArray(potItems)) {
      this._pot = potItems.map((p) => ({ id: p.id, grams: Number(p.grams) || 6 }));
      this._updateState(false);
    }
  }

  setConstitution(constitutionId) {
    this._constitution = constitutionId;
    this._updateState(false);
  }

  setBrewMinutes(minutes) {
    this._brewMinutes = Math.max(3, Math.min(45, Number(minutes) || 20));
    this._updateState(false);
  }

  rebalance() {
    const suggestion = suggestCounterweights(this._pot, this._constitution, {
      solarTermId: this._solarTermId,
      brewMinutes: this._brewMinutes
    });
    if (suggestion.needed && suggestion.nextPot.length) {
      this._pot = suggestion.nextPot;
      if (this._canvasEngine) this._canvasEngine.triggerSplash('#287271');
      this._updateState(false);
      this.dispatchEvent(
        new CustomEvent('compass-rebalance', {
          detail: { pot: this._pot, evaluation: this._evaluation },
          bubbles: true,
          composed: true
        })
      );
    }
    return this._evaluation;
  }

  getEvaluation() {
    return this._evaluation;
  }

  _renderDom() {
    if (this._canvasEngine) {
      this._canvasEngine.destroy();
      this._canvasEngine = null;
    }

    this.shadowRoot.innerHTML = `
      <style>${COMPONENT_STYLES}</style>
      <div class="gc-shell" data-theme="${this._theme}" data-controls="${this._controls}">
        <div class="gc-stage">
          <canvas part="canvas"></canvas>
        </div>
        ${
          this._controls
            ? `
          <div class="gc-panel" part="panel">
            <div class="gc-row">
              <select class="gc-select" id="constSelect" aria-label="Constitution"></select>
              <select class="gc-select" id="presetSelect" aria-label="Preset"></select>
            </div>
            <div class="gc-flame">
              <span id="flameLbl">🔥 20m</span>
              <input type="range" id="flameSlider" min="3" max="45" value="${this._brewMinutes}" />
            </div>
            <div class="gc-pills" id="potPills"></div>
            <div class="gc-status" id="diagBox">
              <h4 id="diagTitle"></h4>
              <div class="gc-meters" id="jiaoMeters"></div>
              <div class="gc-chips" id="cwChips"></div>
              <details>
                <summary id="detSum"></summary>
                <p id="diagText"></p>
              </details>
            </div>
            <button type="button" class="gc-rebalance" id="rebalanceBtn" hidden></button>
            <div class="gc-acu" id="acuLinks"></div>
          </div>
        `
            : ''
        }
      </div>
    `;

    const canvas = this.shadowRoot.querySelector('canvas');
    this._canvasEngine = new HerbalCompassCanvas(canvas, {
      theme: this._theme,
      lang: this._lang,
      onSelectSolarTerm: (termId) => {
        this._solarTermId = termId;
        this._updateState(false);
      },
      onAdjustHerbGrams: (herbId, nextGrams) => {
        const item = this._pot.find((p) => p.id === herbId);
        if (item) {
          item.grams = nextGrams;
          this._updateState(false);
        }
      },
      onRemoveHerb: (herbId) => {
        this._pot = this._pot.filter((p) => p.id !== herbId);
        this._updateState(false);
      }
    });

    if (this._controls) {
      const constSelect = this.shadowRoot.getElementById('constSelect');
      const presetSelect = this.shadowRoot.getElementById('presetSelect');
      const flameSlider = this.shadowRoot.getElementById('flameSlider');
      const rebalanceBtn = this.shadowRoot.getElementById('rebalanceBtn');

      constSelect.addEventListener('change', () => {
        this._constitution = constSelect.value;
        this._updateState(false);
      });

      presetSelect.addEventListener('change', () => {
        const p = getPreset(presetSelect.value);
        if (p) {
          this._pot = p.pot.map((x) => ({ ...x }));
          this._updateState(false);
        }
      });

      flameSlider.addEventListener('input', () => {
        this._brewMinutes = Number(flameSlider.value);
        this._updateState(false);
      });

      rebalanceBtn.addEventListener('click', () => this.rebalance());
    }
  }

  _updateState(immediate = false) {
    const shell = this.shadowRoot.querySelector('.gc-shell');
    if (!shell) return;
    shell.setAttribute('data-theme', this._theme);

    this._evaluation = evaluateTeaFormula(this._pot, this._constitution, {
      solarTermId: this._solarTermId,
      brewMinutes: this._brewMinutes
    });

    if (this._canvasEngine) {
      this._canvasEngine.setTheme(this._theme);
      this._canvasEngine.setLang(this._lang);
      this._canvasEngine.setEvaluation(this._evaluation, immediate);
    }

    if (this._controls) {
      const L = this._lang;
      const ev = this._evaluation;
      const constSelect = this.shadowRoot.getElementById('constSelect');
      const presetSelect = this.shadowRoot.getElementById('presetSelect');
      const flameLbl = this.shadowRoot.getElementById('flameLbl');
      const potPills = this.shadowRoot.getElementById('potPills');
      const diagBox = this.shadowRoot.getElementById('diagBox');
      const diagTitle = this.shadowRoot.getElementById('diagTitle');
      const jiaoMeters = this.shadowRoot.getElementById('jiaoMeters');
      const cwChips = this.shadowRoot.getElementById('cwChips');
      const detSum = this.shadowRoot.getElementById('detSum');
      const diagText = this.shadowRoot.getElementById('diagText');
      const rebalanceBtn = this.shadowRoot.getElementById('rebalanceBtn');
      const acuLinks = this.shadowRoot.getElementById('acuLinks');

      constSelect.innerHTML = CONSTITUTIONS.map(
        (c) =>
          `<option value="${c.id}" ${c.id === ev.constitution.id ? 'selected' : ''}>${
            L === 'en' ? c.en : c.zh
          }</option>`
      ).join('');

      presetSelect.innerHTML =
        `<option value="">${L === 'en' ? '— Presets —' : '— 速选茶方 —'}</option>` +
        TEA_PRESETS.map(
          (p) => `<option value="${p.id}">${L === 'en' ? p.en : p.zh}</option>`
        ).join('');

      flameLbl.textContent = `${
        L === 'en' ? ev.brewing.fireMode.en : ev.brewing.fireMode.zh
      } ${this._brewMinutes}m`;

      potPills.innerHTML = ev.pot
        .map(
          (item) =>
            `<span class="gc-pill">${
              L === 'en' ? item.herb.en.split(' ')[0] : item.herb.zh
            } <strong>${item.grams}g</strong></span>`
        )
        .join('');

      diagBox.setAttribute('data-status', ev.status);
      diagTitle.textContent = L === 'en' ? ev.headlineEn : ev.headlineZh;

      const rows = [
        { k: L === 'en' ? 'Upper' : '上焦', v: ev.jiaoState.upper },
        { k: L === 'en' ? 'Middle' : '中焦', v: ev.jiaoState.middle },
        { k: L === 'en' ? 'Lower' : '下焦', v: ev.jiaoState.lower }
      ];
      jiaoMeters.innerHTML = rows
        .map((r) => {
          const pct = Math.max(6, Math.min(94, Math.round(((r.v + 4) / 8) * 100)));
          const col = r.v >= 1.5 ? '#c0392b' : r.v <= -1.2 ? '#287271' : '#5c7a4e';
          return `<div class="gc-meter">
            <span>${r.k}</span>
            <div class="gc-bar"><span class="gc-dot" style="left:${pct}%;background:${col};"></span></div>
            <strong style="text-align:right;color:${col};">${r.v > 0 ? '+' : ''}${r.v}</strong>
          </div>`;
        })
        .join('');

      detSum.textContent = L === 'en' ? '📜 Pairing Mechanism' : '📜 辨证机理详述';
      diagText.textContent = L === 'en' ? ev.diagnosisEn : ev.diagnosisZh;

      const suggestion = suggestCounterweights(this._pot, this._constitution, {
        solarTermId: this._solarTermId,
        brewMinutes: this._brewMinutes
      });
      if (suggestion.needed) {
        rebalanceBtn.hidden = false;
        rebalanceBtn.textContent = L === 'en' ? suggestion.labelEn : suggestion.labelZh;
        cwChips.innerHTML = (suggestion.chips || [])
          .map((ch) => `<span class="gc-chip">${L === 'en' ? ch.en : ch.zh}</span>`)
          .join('');
      } else {
        rebalanceBtn.hidden = true;
        cwChips.innerHTML = '';
      }

      acuLinks.innerHTML = ev.acupoints
        .map(
          (pt) =>
            `<a href="${pt.url}" target="_blank" rel="noopener">🧭 ${
              L === 'en' ? pt.code : `${pt.zh} ${pt.code}`
            } ↗</a>`
        )
        .join('');
    }

    this.dispatchEvent(
      new CustomEvent('compass-change', {
        detail: {
          potParam: serializePotParam(this._pot),
          brewMinutes: this._brewMinutes,
          evaluation: this._evaluation
        },
        bubbles: true,
        composed: true
      })
    );
  }
}

export function defineHerbalTeaCompass(tagName = 'herbal-tea-compass') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, HerbalTeaCompassElement);
  }
}

defineHerbalTeaCompass();
