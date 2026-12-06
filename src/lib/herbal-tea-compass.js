/**
 * <herbal-tea-compass> Installable Zero-Dependency Custom Element (Web Component)
 * Attributes:
 *   constitution="upper-heat-lower-cold"
 *   pot="huangqi:10,hongzao:10,guiyuan:8,pingguo:15"
 *   preset="viral-astragalus-apple-raw"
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
  grid-template-columns: minmax(260px, 1.15fr) minmax(250px, 1fr);
  gap: 14px;
  width: 100%;
  height: 100%;
  min-height: 460px;
  padding: 14px;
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
  gap: 10px;
  background: var(--gc-card);
  border: 1px solid var(--gc-border);
  border-radius: 10px;
  padding: 12px;
  overflow-y: auto;
}
.gc-row {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.gc-select {
  flex: 1;
  min-width: 120px;
  padding: 6px 8px;
  border-radius: 6px;
  border: 1px solid var(--gc-border);
  background: var(--gc-bg);
  color: var(--gc-ink);
  font-size: 12.5px;
}
.gc-status {
  padding: 10px;
  border-radius: 8px;
  border-left: 4px solid #287271;
  background: rgba(40, 114, 113, 0.09);
}
.gc-status[data-status="fire-trap"], .gc-status[data-status="danger"] {
  border-left-color: #c0392b;
  background: rgba(192, 57, 43, 0.11);
}
.gc-status h4 {
  margin: 0 0 5px;
  font-size: 14px;
}
.gc-status p {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--gc-muted);
}
.gc-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.gc-pill {
  font-size: 12px;
  padding: 4px 9px;
  border-radius: 999px;
  background: var(--gc-bg);
  border: 1px solid var(--gc-border);
}
.gc-rebalance {
  cursor: pointer;
  padding: 9px 12px;
  border-radius: 8px;
  border: none;
  font-weight: 700;
  font-size: 12.5px;
  color: #fff9ef;
  background: linear-gradient(135deg, #c0392b, #a35a24);
}
.gc-rebalance:hover { opacity: 0.94; }
.gc-acu {
  margin-top: auto;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.gc-acu a {
  font-size: 11.5px;
  color: #287271;
  text-decoration: none;
  border: 1px solid rgba(40, 114, 113, 0.35);
  padding: 4px 8px;
  border-radius: 6px;
}
.gc-shell[data-theme="night"] .gc-acu a {
  color: #5bc2be;
}
@media (max-width: 720px) {
  .gc-shell { grid-template-columns: 1fr; }
}
`;

export class HerbalTeaCompassElement extends HTMLElement {
  static get observedAttributes() {
    return ['constitution', 'pot', 'preset', 'theme', 'lang', 'controls', 'solar-term'];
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
    if (name === 'controls') {
      this._renderDom();
    }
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

  rebalance() {
    const suggestion = suggestCounterweights(this._pot, this._constitution, {
      solarTermId: this._solarTermId
    });
    if (suggestion.needed && suggestion.nextPot.length) {
      this._pot = suggestion.nextPot;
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
            <div class="gc-pills" id="potPills"></div>
            <div class="gc-status" id="diagBox">
              <h4 id="diagTitle"></h4>
              <p id="diagText"></p>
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
      }
    });

    if (this._controls) {
      const constSelect = this.shadowRoot.getElementById('constSelect');
      const presetSelect = this.shadowRoot.getElementById('presetSelect');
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

      rebalanceBtn.addEventListener('click', () => this.rebalance());
    }
  }

  _updateState(immediate = false) {
    const shell = this.shadowRoot.querySelector('.gc-shell');
    if (!shell) return;
    shell.setAttribute('data-theme', this._theme);

    this._evaluation = evaluateTeaFormula(this._pot, this._constitution, {
      solarTermId: this._solarTermId
    });

    if (this._canvasEngine) {
      this._canvasEngine.setTheme(this._theme);
      this._canvasEngine.setLang(this._lang);
      this._canvasEngine.setEvaluation(this._evaluation, immediate);
    }

    if (this._controls) {
      const constSelect = this.shadowRoot.getElementById('constSelect');
      const presetSelect = this.shadowRoot.getElementById('presetSelect');
      const potPills = this.shadowRoot.getElementById('potPills');
      const diagBox = this.shadowRoot.getElementById('diagBox');
      const diagTitle = this.shadowRoot.getElementById('diagTitle');
      const diagText = this.shadowRoot.getElementById('diagText');
      const rebalanceBtn = this.shadowRoot.getElementById('rebalanceBtn');
      const acuLinks = this.shadowRoot.getElementById('acuLinks');

      constSelect.innerHTML = CONSTITUTIONS.map(
        (c) =>
          `<option value="${c.id}" ${c.id === this._evaluation.constitution.id ? 'selected' : ''}>${
            this._lang === 'en' ? c.en : c.zh
          }</option>`
      ).join('');

      presetSelect.innerHTML =
        `<option value="">${this._lang === 'en' ? '— Pick Preset —' : '— 切换经典茶方 —'}</option>` +
        TEA_PRESETS.map(
          (p) => `<option value="${p.id}">${this._lang === 'en' ? p.en : p.zh}</option>`
        ).join('');

      potPills.innerHTML = this._evaluation.pot
        .map(
          (item) =>
            `<span class="gc-pill">${
              this._lang === 'en' ? item.herb.en : item.herb.zh
            } <strong>${item.grams}g</strong></span>`
        )
        .join('');

      diagBox.setAttribute('data-status', this._evaluation.status);
      diagTitle.textContent =
        this._lang === 'en' ? this._evaluation.headlineEn : this._evaluation.headlineZh;
      diagText.textContent =
        this._lang === 'en' ? this._evaluation.diagnosisEn : this._evaluation.diagnosisZh;

      const suggestion = suggestCounterweights(this._pot, this._constitution, {
        solarTermId: this._solarTermId
      });
      if (suggestion.needed) {
        rebalanceBtn.hidden = false;
        rebalanceBtn.textContent =
          this._lang === 'en' ? suggestion.labelEn : suggestion.labelZh;
      } else {
        rebalanceBtn.hidden = true;
      }

      acuLinks.innerHTML = this._evaluation.acupoints
        .map(
          (pt) =>
            `<a href="${pt.url}" target="_blank" rel="noopener">🧭 ${
              this._lang === 'en' ? pt.en : `${pt.zh} ${pt.code}`
            } ↗</a>`
        )
        .join('');
    }

    this.dispatchEvent(
      new CustomEvent('compass-change', {
        detail: {
          potParam: serializePotParam(this._pot),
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
