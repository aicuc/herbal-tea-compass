/**
 * GuanCao (观草) — Flagship Standalone Application Controller
 * Zero external runtime dependencies.
 */

import { HerbalCompassCanvas } from './compass/compass-canvas.js';
import { downloadRecipeScrollPng } from './compass/scroll-exporter.js';
import {
  BOTANICALS,
  CONSTITUTIONS,
  MAX_POT_ITEMS,
  QUICK_CHECK_QUESTIONS,
  TEA_PAIRING_QUIZZES,
  TEA_PRESETS,
  evaluateTeaFormula,
  getBotanical,
  getConstitution,
  getPreset,
  parsePotParam,
  resolveCurrentSolarTerm,
  scoreQuickConstitutionCheck,
  searchBotanicals,
  serializePotParam,
  suggestCounterweights,
  t
} from './data/index.js';

const GRAM_OPTIONS = [3, 5, 10, 15];

const state = {
  lang: 'zh',
  theme: 'xuan',
  constitutionId: 'upper-heat-lower-cold',
  activePresetId: 'viral-astragalus-apple-raw',
  pot: [
    { id: 'huangqi', grams: 10 },
    { id: 'hongzao', grams: 10 },
    { id: 'guiyuan', grams: 8 },
    { id: 'pingguo', grams: 15 }
  ],
  solarTermOverrideId: null,
  searchQuery: '',
  herbFilter: 'all',
  physiologicalFlags: {
    acuteColdFever: false,
    pregnant: false,
    highBloodSugar: false
  },
  quickAnswers: [0, 0, 0],
  quizIndex: 0,
  quizSelectedOpt: null
};

let compass = null;
let currentEvaluation = null;
let currentSuggestion = null;
let toastTimer = null;

function showToast(msg) {
  const el = document.getElementById('appToast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2600);
}

function hydrateFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const langParam = params.get('lang');
  if (langParam === 'en' || langParam === 'zh') {
    state.lang = langParam;
  }

  const themeParam = params.get('theme');
  if (themeParam === 'night' || themeParam === 'xuan') {
    state.theme = themeParam;
  }

  const constParam = params.get('const');
  if (constParam && CONSTITUTIONS.some((c) => c.id === constParam)) {
    state.constitutionId = constParam;
  }

  const termParam = params.get('term');
  if (termParam) {
    state.solarTermOverrideId = termParam;
  }

  const potParam = params.get('pot');
  const presetParam = params.get('preset');
  if (potParam) {
    const parsed = parsePotParam(potParam);
    if (parsed.length > 0) {
      state.pot = parsed;
      state.activePresetId = null;
    }
  } else if (presetParam) {
    const p = getPreset(presetParam);
    if (p) {
      state.pot = p.pot.map((x) => ({ ...x }));
      state.activePresetId = p.id;
    }
  }
}

function syncUrlState() {
  const params = new URLSearchParams();
  if (state.pot.length > 0) {
    params.set('pot', serializePotParam(state.pot));
  }
  params.set('const', state.constitutionId);
  params.set('lang', state.lang);
  if (state.theme === 'night') {
    params.set('theme', 'night');
  }
  if (state.solarTermOverrideId) {
    params.set('term', state.solarTermOverrideId);
  }
  const nextUrl = `${window.location.pathname}?${params.toString()}`;
  window.history.replaceState(null, '', nextUrl);
}

function applyThemeAndStaticText() {
  document.documentElement.setAttribute('data-theme', state.theme);
  document.documentElement.setAttribute('lang', state.lang === 'en' ? 'en' : 'zh-CN');

  const L = state.lang;
  document.getElementById('brandTitle').textContent = t(L, 'brandTitle');
  document.getElementById('brandSubtitle').textContent = t(L, 'brandSubtitle');
  document.getElementById('quickCheckBtn').textContent = t(L, 'btnQuickCheck');
  document.getElementById('inlineQuickCheckBtn').textContent =
    L === 'en' ? 'Quick Tongue Check →' : '舌象快测 →';
  document.getElementById('quizToggleBtn').textContent = t(L, 'btnCaseQuiz');
  document.getElementById('exportScrollBtn').textContent = t(L, 'btnExportScroll');
  document.getElementById('shareBrewBtn').textContent = t(L, 'btnShareUrl');
  document.getElementById('themeToggleBtn').textContent =
    state.theme === 'night' ? t(L, 'btnDayMode') : t(L, 'btnNightMode');
  document.getElementById('langToggleBtn').textContent = L === 'en' ? '🌐 中文' : '🌐 EN';
  document.getElementById('contributeBtn').textContent = t(L, 'btnContribute');
  document.getElementById('starRepoLink').textContent = t(L, 'btnStarRepo');

  document.getElementById('cabinetTitle').textContent = t(L, 'cabinetTitle');
  document.getElementById('cabinetSub').textContent = t(L, 'cabinetSub');
  document.getElementById('presetsTitle').textContent = t(L, 'presetsTitle');
  document.getElementById('presetCountBadge').textContent =
    L === 'en' ? `${TEA_PRESETS.length} Brews` : `${TEA_PRESETS.length} 方`;
  document.getElementById('drawerTitle').textContent = t(L, 'drawerTitle');
  document.getElementById('herbSearchInput').placeholder = t(L, 'searchPlaceholder');

  document.getElementById('vesselTitle').textContent = t(L, 'vesselTitle');
  document.getElementById('clearPotBtn').textContent = t(L, 'clearPot');
  document.getElementById('compassHint').textContent = t(L, 'compassHint');

  document.getElementById('dossierTitle').textContent = t(L, 'dossierTitle');
  document.getElementById('lblFourQi').textContent = t(L, 'metricFourQi');
  document.getElementById('lblMoistDry').textContent = t(L, 'metricMoistDry');
  document.getElementById('lblLiftSink').textContent = t(L, 'metricLiftSink');
  document.getElementById('lblPivot').textContent = t(L, 'metricPivot');

  document.getElementById('physioTitle').textContent = t(L, 'physioTitle');
  document.getElementById('demoShibafanBtn').textContent =
    L === 'en' ? '🧪 Test 18-Ban' : '🧪 测十八反';
  document.getElementById('lblFlagFever').textContent = t(L, 'flagFever');
  document.getElementById('lblFlagPregnant').textContent = t(L, 'flagPregnant');
  document.getElementById('lblFlagSugar').textContent = t(L, 'flagSugar');
  document.getElementById('safetySectionTitle').textContent = t(L, 'safetySection');
  document.getElementById('brewingSectionTitle').textContent = t(L, 'brewingSection');
  document.getElementById('acupointSectionTitle').textContent = t(L, 'acupointSection');
  document.getElementById('disclaimerFoot').textContent = t(L, 'disclaimer');
  document.getElementById('resetSolarBtn').textContent = t(L, 'solarTermReset');
}

function renderConstitutions() {
  const grid = document.getElementById('constitutionGrid');
  grid.innerHTML = CONSTITUTIONS.map((c, idx) => {
    const active = c.id === state.constitutionId;
    const featured = idx === 0;
    const label =
      state.lang === 'en'
        ? featured
          ? '🔥❄️ Upper-Heat/Low-Cold'
          : c.en.split(' ')[0]
        : featured
        ? '🔥❄️ 上热下寒'
        : c.shortZh;
    return `<button
      type="button"
      role="radio"
      aria-checked="${active}"
      class="const-chip ${featured ? 'featured' : ''} ${active ? 'active' : ''}"
      data-const-id="${c.id}"
      title="${state.lang === 'en' ? c.en : `${c.zh}：${c.prevalenceNote.zh}`}"
    >${label}</button>`;
  }).join('');
}

function renderPresets() {
  const strip = document.getElementById('presetStrip');
  strip.innerHTML = TEA_PRESETS.map((p) => {
    const active = state.activePresetId === p.id;
    return `<button
      type="button"
      class="preset-card ${p.isContrastTrap ? 'trap' : ''} ${active ? 'active' : ''}"
      data-preset-id="${p.id}"
    >
      <span class="preset-card-title">${state.lang === 'en' ? p.en : p.zh}</span>
      <span class="preset-card-tag">${state.lang === 'en' ? p.tagEn : p.tagZh}</span>
    </button>`;
  }).join('');
}

function renderFilterTabs() {
  const tabsEl = document.getElementById('herbFilterTabs');
  const tabs = [
    { id: 'all', label: t(state.lang, 'filterAll') },
    { id: 'warm', label: t(state.lang, 'filterWarm') },
    { id: 'neutral', label: t(state.lang, 'filterNeutral') },
    { id: 'cool', label: t(state.lang, 'filterCool') },
    { id: 'moist', label: t(state.lang, 'filterMoist') },
    { id: 'damp', label: t(state.lang, 'filterDamp') }
  ];
  tabsEl.innerHTML = tabs
    .map(
      (tb) =>
        `<button type="button" class="filter-tab ${
          state.herbFilter === tb.id ? 'active' : ''
        }" data-filter-id="${tb.id}">${tb.label}</button>`
    )
    .join('');
}

function renderHerbDrawer() {
  const listEl = document.getElementById('herbDrawerList');
  const matches = searchBotanicals(state.searchQuery, state.herbFilter);
  const inPotMap = new Map(state.pot.map((p) => [p.id, p.grams]));

  document.getElementById('herbCountBadge').textContent =
    state.lang === 'en' ? `${matches.length}/${BOTANICALS.length}` : `${matches.length}/${BOTANICALS.length} 味`;

  listEl.innerHTML = matches
    .map((b) => {
      const inPotGrams = inPotMap.get(b.id);
      const qiClass = b.qiScore >= 0.6 ? 'warm' : b.qiScore <= -0.6 ? 'cool' : 'neutral';
      const qiStr = `${b.qiScore > 0 ? '+' : ''}${b.qiScore}`;
      return `<div class="herb-row ${inPotGrams ? 'in-pot' : ''}">
        <div class="herb-info">
          <div class="herb-title-line">
            <span class="herb-name-zh">${state.lang === 'en' ? b.en : b.zh}</span>
            <span class="herb-name-en">${state.lang === 'en' ? b.zh : b.en}</span>
            <span class="qi-tag ${qiClass}">${
        state.lang === 'en' ? b.qiLabel.en : b.qiLabel.zh
      } ${qiStr}</span>
          </div>
          <p class="herb-desc">${state.lang === 'en' ? b.summary.en : b.summary.zh}</p>
        </div>
        <button
          type="button"
          class="toss-btn ${inPotGrams ? 'active' : ''}"
          data-toss-id="${b.id}"
        >${inPotGrams ? `✓ ${inPotGrams}g` : t(state.lang, 'tossBtn')}</button>
      </div>`;
    })
    .join('');
}

function renderVesselDock(ev) {
  const L = state.lang;
  document.getElementById('soupSwatch').style.background = ev.soupColor;
  document.getElementById('totalWeightBadge').textContent = `${t(L, 'totalWeight')} ${ev.totalGrams}g`;

  const container = document.getElementById('vesselItems');
  if (ev.pot.length === 0) {
    container.innerHTML = `<div style="font-size:12px;color:var(--ink-muted);padding:4px 2px;">${
      L === 'en'
        ? 'No botanicals in vessel yet — click “+ Steep” on the left or choose one of the 12 presets.'
        : '茶壶尚空 —— 点击左侧药屉「+ 投壶」或选择上方十二款网红/经典茶方体验。'
    }</div>`;
    return;
  }

  container.innerHTML = ev.pot
    .map((item) => {
      const steps = GRAM_OPTIONS.includes(item.grams)
        ? GRAM_OPTIONS
        : [...GRAM_OPTIONS, item.grams].sort((a, b) => a - b);
      return `<div class="pot-chip">
        <div class="pot-chip-top">
          <span>${L === 'en' ? item.herb.en.split(' ')[0] : item.herb.zh} <small style="opacity:0.7;">${
        item.grams
      }g</small></span>
          <button type="button" class="pot-remove" data-remove-id="${item.id}" title="Remove">×</button>
        </div>
        <div class="gram-steps">
          ${steps
            .map(
              (g) =>
                `<button type="button" class="gram-btn ${
                  item.grams === g ? 'active' : ''
                }" data-gram-id="${item.id}" data-gram-val="${g}">${g}g</button>`
            )
            .join('')}
        </div>
      </div>`;
    })
    .join('');
}

function renderSolarBanner(ev) {
  const L = state.lang;
  const term = ev.solarTerm;
  const todayTerm = resolveCurrentSolarTerm();
  document.getElementById('solarTermSeal').textContent = term.zh;
  document.getElementById('solarTermHeading').textContent =
    L === 'en'
      ? `${t(L, 'solarTermPrefix')} · ${term.zh} ${term.en}`
      : `${t(L, 'solarTermPrefix')} · ${term.zh} (${term.en})`;
  document.getElementById('solarClimatePill').textContent =
    L === 'en' ? term.climateEn : term.climateZh;
  document.getElementById('solarTipText').textContent = L === 'en' ? term.tipEn : term.tipZh;
  document.getElementById('resetSolarBtn').hidden =
    !state.solarTermOverrideId || state.solarTermOverrideId === todayTerm.id;
}

function renderRightDossier(ev, suggestion) {
  const L = state.lang;

  // Harmony score pill
  const harmonyPill = document.getElementById('harmonyPill');
  harmonyPill.textContent = `${t(L, 'harmonyLabel')} ${ev.harmonyScore} / 100`;
  harmonyPill.classList.toggle('low', ev.harmonyScore < 65);

  // Diagnosis card
  const card = document.getElementById('diagnosisCard');
  card.setAttribute('data-status', ev.status);
  document.getElementById('diagnosisHeadline').textContent =
    L === 'en' ? ev.headlineEn : ev.headlineZh;
  document.getElementById('diagnosisBody').textContent =
    L === 'en' ? ev.diagnosisEn : ev.diagnosisZh;

  const presetNote = document.getElementById('presetStoryNote');
  const activePreset = state.activePresetId ? getPreset(state.activePresetId) : null;
  if (activePreset) {
    presetNote.hidden = false;
    presetNote.textContent = `📖 ${L === 'en' ? activePreset.storyEn : activePreset.storyZh}`;
  } else {
    presetNote.hidden = true;
  }

  const rebalanceBtn = document.getElementById('rebalanceBtn');
  const rebalanceReason = document.getElementById('rebalanceReason');
  if (suggestion.needed) {
    rebalanceBtn.hidden = false;
    rebalanceReason.hidden = false;
    rebalanceBtn.textContent = L === 'en' ? suggestion.labelEn : suggestion.labelZh;
    rebalanceReason.textContent = L === 'en' ? suggestion.reasonEn : suggestion.reasonZh;
  } else {
    rebalanceBtn.hidden = true;
    rebalanceReason.hidden = false;
    rebalanceReason.textContent = L === 'en' ? suggestion.labelEn : suggestion.labelZh;
  }

  // 4-Axis Metrics
  const qiPrefix = ev.qiScore > 0 ? '+' : '';
  const qiWord =
    ev.qiScore >= 1.5
      ? L === 'en'
        ? 'Warm'
        : '偏温热'
      : ev.qiScore <= -1.5
      ? L === 'en'
        ? 'Cool'
        : '偏寒凉'
      : L === 'en'
      ? 'Balanced'
      : '平和';
  document.getElementById('valFourQi').textContent = `${qiPrefix}${ev.qiScore} · ${qiWord}`;

  const moistPrefix = ev.moistDryScore > 0 ? '+' : '';
  const moistWord =
    ev.moistDryScore <= -1.0
      ? L === 'en'
        ? 'Moist'
        : '滋阴生津'
      : ev.moistDryScore >= 1.0
      ? L === 'en'
        ? 'Draining'
        : '燥湿理气'
      : L === 'en'
      ? 'Even'
      : '润燥得中';
  document.getElementById('valMoistDry').textContent = `${moistPrefix}${ev.moistDryScore} · ${moistWord}`;

  const liftPrefix = ev.liftSinkScore > 0 ? '+' : '';
  const liftWord =
    ev.liftSinkScore > 0.22
      ? L === 'en'
        ? '↑ Lift'
        : '↑ 升浮'
      : ev.liftSinkScore < -0.22
      ? L === 'en'
        ? '↓ Sink'
        : '↓ 沉降'
      : L === 'en'
      ? '⇅ Even'
      : '⇅ 升降均';
  document.getElementById('valLiftSink').textContent = `${liftPrefix}${ev.liftSinkScore} · ${liftWord}`;

  document.getElementById('valPivot').textContent = ev.middleFlowOpen
    ? `☯ ${t(L, 'stateOpen')} (${ev.pivotScore})`
    : `⛔ ${t(L, 'stateBlocked')} (${ev.pivotScore})`;

  // Safety alerts
  const safetyList = document.getElementById('safetyList');
  if (!ev.safetyAlerts.length) {
    safetyList.innerHTML = `<div class="safety-ok">${t(L, 'safetyClear')}</div>`;
  } else {
    safetyList.innerHTML = ev.safetyAlerts
      .map(
        (al) => `<div class="safety-item ${al.severity}">
          <strong>${L === 'en' ? al.badgeEn : al.badgeZh} · ${
          L === 'en' ? al.titleEn : al.titleZh
        }</strong>
          <span>${L === 'en' ? al.detailEn : al.detailZh}</span>
        </div>`
      )
      .join('');
  }

  // Brewing & Constitution Principle
  document.getElementById('brewingGuideText').textContent = `🍵 ${
    L === 'en' ? ev.brewingGuideEn : ev.brewingGuideZh
  }`;
  document.getElementById('constitutionPrincipleText').textContent = `🧭 ${
    L === 'en' ? ev.constitution.pairingPrinciple.en : ev.constitution.pairingPrinciple.zh
  }`;

  // Acupoint synergy cards
  document.getElementById('acupointCards').innerHTML = ev.acupoints
    .map(
      (pt) => `<a class="acupoint-card" href="${pt.url}" target="_blank" rel="noopener">
        <div class="acupoint-card-head">
          <span>${L === 'en' ? pt.en : `${pt.zh} · ${pt.code}`}</span>
          <small>${t(L, 'acupointJump')}</small>
        </div>
        <p>${L === 'en' ? pt.roleEn : pt.roleZh}</p>
      </a>`
    )
    .join('');
}

function recomputeAndRender(immediateCanvas = false) {
  currentEvaluation = evaluateTeaFormula(state.pot, state.constitutionId, {
    solarTermId: state.solarTermOverrideId,
    physiologicalFlags: state.physiologicalFlags
  });
  currentSuggestion = suggestCounterweights(state.pot, state.constitutionId, {
    solarTermId: state.solarTermOverrideId,
    physiologicalFlags: state.physiologicalFlags
  });

  applyThemeAndStaticText();
  renderConstitutions();
  renderPresets();
  renderFilterTabs();
  renderHerbDrawer();
  renderSolarBanner(currentEvaluation);
  renderVesselDock(currentEvaluation);
  renderRightDossier(currentEvaluation, currentSuggestion);

  if (compass) {
    compass.setTheme(state.theme);
    compass.setLang(state.lang);
    compass.setEvaluation(currentEvaluation, immediateCanvas);
  }
  syncUrlState();
}

/* ================= MODAL 1: 30-SECOND CONSTITUTION QUICK CHECK ================= */
function renderQuickCheckModal() {
  const L = state.lang;
  document.getElementById('quickModalTitle').textContent = t(L, 'quickCheckTitle');
  const body = document.getElementById('quickCheckBody');
  const res = scoreQuickConstitutionCheck(state.quickAnswers);

  body.innerHTML = `
    ${QUICK_CHECK_QUESTIONS.map(
      (q, qIdx) => `
      <div class="q-block">
        <h4>${L === 'en' ? q.en : q.zh}</h4>
        ${q.options
          .map(
            (opt, oIdx) => `
            <button
              type="button"
              class="q-opt ${state.quickAnswers[qIdx] === oIdx ? 'selected' : ''}"
              data-q-idx="${qIdx}"
              data-o-idx="${oIdx}"
            >${L === 'en' ? opt.en : opt.zh}</button>
          `
          )
          .join('')}
      </div>
    `
    ).join('')}
    <div class="result-banner">
      <strong>${
        L === 'en'
          ? `Suggested Lens: ${res.primary.en} (${res.primary.badgeEn})`
          : `辨识结果：${res.primary.zh}（${res.primary.badgeZh}）`
      }</strong>
      <span style="font-size:12px;">${
        L === 'en'
          ? `Tongue clue: ${res.primary.tongueSign.en}. ${res.primary.pairingPrinciple.en}`
          : `典型舌象：${res.primary.tongueSign.zh}。配伍法度：${res.primary.pairingPrinciple.zh}`
      }</span>
      <button type="button" class="rebalance-cta" id="applyQuickConstBtn" data-target-const="${
        res.primary.id
      }">
        ${t(L, 'quickCheckApply')}
      </button>
    </div>
  `;
}

/* ================= MODAL 2: INTERACTIVE BLIND-TEST CASE QUIZ ================= */
function renderCaseQuizModal() {
  const L = state.lang;
  document.getElementById('quizModalTitle').textContent = t(L, 'quizTitle');
  const body = document.getElementById('quizModalBody');
  const quiz = TEA_PAIRING_QUIZZES[state.quizIndex % TEA_PAIRING_QUIZZES.length];
  const chosen =
    state.quizSelectedOpt !== null ? quiz.options[state.quizSelectedOpt] : null;

  body.innerHTML = `
    <div style="display:flex;gap:6px;flex-wrap:wrap;">
      ${TEA_PAIRING_QUIZZES.map(
        (qz, idx) => `
        <button type="button" class="filter-tab ${
          idx === state.quizIndex ? 'active' : ''
        }" data-quiz-tab="${idx}">
          ${L === 'en' ? `Case ${idx + 1}` : `案例 ${idx + 1}`}
        </button>
      `
      ).join('')}
    </div>
    <div class="q-block">
      <h4 style="font-size:15px;">${L === 'en' ? quiz.titleEn : quiz.titleZh}</h4>
      <p style="margin:0;font-size:12.5px;line-height:1.55;color:var(--ink-secondary);">${
        L === 'en' ? quiz.patientEn : quiz.patientZh
      }</p>
    </div>
    <div class="q-block">
      ${quiz.options
        .map((opt, idx) => {
          let cls = '';
          if (state.quizSelectedOpt !== null) {
            if (opt.correct) cls = 'correct';
            else if (idx === state.quizSelectedOpt) cls = 'wrong';
          }
          return `<button type="button" class="q-opt ${cls}" data-quiz-opt="${idx}">
            ${L === 'en' ? opt.en : opt.zh}
          </button>`;
        })
        .join('')}
    </div>
    ${
      chosen
        ? `<div class="result-banner">
            <strong>${
              chosen.correct
                ? L === 'en'
                  ? '✅ Master Apothecary Diagnosis!'
                  : '✅ 辨证精准！深得寒温升降之妙'
                : L === 'en'
                ? '💡 Review Classical Counter-Pairing:'
                : '💡 辨证纠偏解析：'
            }</strong>
            <span style="font-size:12.5px;line-height:1.5;">${
              L === 'en' ? chosen.explainEn : chosen.explainZh
            }</span>
            <button type="button" class="rebalance-cta" id="loadQuizSolutionBtn">
              🍵 ${t(L, 'quizTryOnCompass')}
            </button>
          </div>`
        : ''
    }
  `;
}

/* ================= MODAL 3: ZERO-CODE CONTRIBUTOR WIZARD ================= */
function renderContributeModal() {
  const L = state.lang;
  document.getElementById('contributeModalTitle').textContent = t(L, 'contributeTitle');
  const body = document.getElementById('contributeModalBody');

  const samplePreset = {
    id: 'custom-solar-brew',
    zh: state.activePresetId ? getPreset(state.activePresetId)?.zh || '自定义节气合方饮' : '自定义节气合方饮',
    en: 'Custom Balanced Apothecary Brew',
    recommendedConstitution: state.constitutionId,
    pot: state.pot,
    brewingZh: currentEvaluation?.brewingGuideZh || '小火慢煮 20 分钟温饮',
    storyZh: '基于观草罗盘配平验证之食养茶方'
  };

  const jsonStr = JSON.stringify(samplePreset, null, 2);
  const issueTitle = encodeURIComponent(`[Recipe Contribution] ${samplePreset.zh} (${samplePreset.en})`);
  const issueBody = encodeURIComponent(
    `### Contributed Herbal Tea Formula / Botanical\n\nTarget Constitution: \`${state.constitutionId}\`\nShare URL: \`https://aicuc.github.io/herbal-tea-compass/?pot=${serializePotParam(
      state.pot
    )}&const=${state.constitutionId}\`\n\n\`\`\`json\n${jsonStr}\n\`\`\`\n`
  );

  body.innerHTML = `
    <p style="margin:0;font-size:12.5px;color:var(--ink-secondary);">${t(L, 'contributeIntro')}</p>
    <div class="wizard-grid">
      <label class="wizard-field">
        <span>${L === 'en' ? 'Recipe Chinese Name' : '茶方中文名称'}</span>
        <input type="text" id="wizZh" value="雪梨陈皮麦冬润喉饮" />
      </label>
      <label class="wizard-field">
        <span>${L === 'en' ? 'Recipe English Name' : '茶方英文名称 (English)'}</span>
        <input type="text" id="wizEn" value="Snow Pear, Citrus & Ophiopogon Throat Tea" />
      </label>
      <label class="wizard-field">
        <span>${L === 'en' ? 'Target Constitution' : '最适体质底色'}</span>
        <select id="wizConst">
          ${CONSTITUTIONS.map(
            (c) =>
              `<option value="${c.id}" ${c.id === state.constitutionId ? 'selected' : ''}>${
                c.zh
              } (${c.en})</option>`
          ).join('')}
        </select>
      </label>
      <label class="wizard-field">
        <span>${L === 'en' ? 'Simmering Method' : '煎煮焖泡建议'}</span>
        <input type="text" id="wizBrew" value="${currentEvaluation?.brewingGuideZh || '沸水焖泡 15 分钟'}" />
      </label>
    </div>
    <pre class="json-preview" id="wizJsonPreview">${jsonStr}</pre>
    <div class="wizard-actions">
      <button type="button" class="tool-btn accent-celadon" id="wizCopyJsonBtn">
        📋 ${L === 'en' ? 'Copy JSON Entry' : '一键复制 JSON 片段'}
      </button>
      <a
        class="tool-btn accent-amber"
        href="https://github.com/aicuc/herbal-tea-compass/edit/main/src/data/presets.js"
        target="_blank"
        rel="noopener"
      >🍴 ${L === 'en' ? '1-Click Fork & Edit presets.js' : '一键 Fork 并编辑 presets.js'}</a>
      <a
        class="tool-btn star-link"
        id="wizIssueLink"
        href="https://github.com/aicuc/herbal-tea-compass/issues/new?title=${issueTitle}&body=${issueBody}"
        target="_blank"
        rel="noopener"
      >🚀 ${L === 'en' ? 'Submit Pre-filled GitHub Issue' : '一键提交预填 GitHub Issue'}</a>
    </div>
  `;

  const refreshWizardJson = () => {
    const zh = document.getElementById('wizZh').value.trim() || '自定义节气茶方';
    const en = document.getElementById('wizEn').value.trim() || 'Custom Herbal Brew';
    const cid = document.getElementById('wizConst').value;
    const brew = document.getElementById('wizBrew').value.trim();
    const slug = en
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 36);
    const entry = {
      id: slug || 'custom-tea-preset',
      zh,
      en,
      recommendedConstitution: cid,
      pot: state.pot,
      brewingZh: brew
    };
    const nextJson = JSON.stringify(entry, null, 2);
    document.getElementById('wizJsonPreview').textContent = nextJson;
    const link = document.getElementById('wizIssueLink');
    link.href = `https://github.com/aicuc/herbal-tea-compass/issues/new?title=${encodeURIComponent(
      `[Recipe Contribution] ${zh} (${en})`
    )}&body=${encodeURIComponent(`\`\`\`json\n${nextJson}\n\`\`\``)}`;
  };

  ['wizZh', 'wizEn', 'wizConst', 'wizBrew'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', refreshWizardJson);
  });

  document.getElementById('wizCopyJsonBtn')?.addEventListener('click', async () => {
    const txt = document.getElementById('wizJsonPreview').textContent;
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(txt);
    }
    showToast(state.lang === 'en' ? '✅ Copied JSON to clipboard!' : '✅ 已复制标准茶方 JSON！');
  });
}

/* ================= EVENT DELEGATION & BOOTSTRAP ================= */
function bindAppEvents() {
  // Constitution selection
  document.getElementById('constitutionGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-const-id]');
    if (!btn) return;
    state.constitutionId = btn.dataset.constId;
    recomputeAndRender(false);
  });

  // Preset selection
  document.getElementById('presetStrip').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-preset-id]');
    if (!btn) return;
    const preset = getPreset(btn.dataset.presetId);
    if (!preset) return;
    state.activePresetId = preset.id;
    state.pot = preset.pot.map((x) => ({ ...x }));
    recomputeAndRender(false);
  });

  // Search & filter botanicals
  document.getElementById('herbSearchInput').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderHerbDrawer();
  });

  document.getElementById('herbFilterTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter-id]');
    if (!btn) return;
    state.herbFilter = btn.dataset.filterId;
    renderFilterTabs();
    renderHerbDrawer();
  });

  // Toss / remove from drawer
  document.getElementById('herbDrawerList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-toss-id]');
    if (!btn) return;
    const id = btn.dataset.tossId;
    const existingIdx = state.pot.findIndex((p) => p.id === id);
    if (existingIdx !== -1) {
      state.pot.splice(existingIdx, 1);
      state.activePresetId = null;
      recomputeAndRender(false);
      return;
    }
    if (state.pot.length >= MAX_POT_ITEMS) {
      showToast(t(state.lang, 'potFullMsg'));
      return;
    }
    const herb = getBotanical(id);
    if (!herb) return;
    state.pot.push({ id: herb.id, grams: herb.defaultGrams });
    state.activePresetId = null;
    recomputeAndRender(false);
  });

  // Vessel gram steppers & remove
  document.getElementById('vesselItems').addEventListener('click', (e) => {
    const rmBtn = e.target.closest('[data-remove-id]');
    if (rmBtn) {
      state.pot = state.pot.filter((p) => p.id !== rmBtn.dataset.removeId);
      state.activePresetId = null;
      recomputeAndRender(false);
      return;
    }
    const gramBtn = e.target.closest('[data-gram-id]');
    if (gramBtn) {
      const target = state.pot.find((p) => p.id === gramBtn.dataset.gramId);
      if (target) {
        target.grams = Number(gramBtn.dataset.gramVal);
        state.activePresetId = null;
        recomputeAndRender(false);
      }
    }
  });

  document.getElementById('clearPotBtn').addEventListener('click', () => {
    state.pot = [];
    state.activePresetId = null;
    recomputeAndRender(false);
  });

  document.getElementById('resetSolarBtn').addEventListener('click', () => {
    state.solarTermOverrideId = null;
    recomputeAndRender(false);
  });

  // 1-Click Smart Rebalance!
  document.getElementById('rebalanceBtn').addEventListener('click', () => {
    if (!currentSuggestion?.needed || !currentSuggestion.nextPot.length) return;
    state.pot = currentSuggestion.nextPot.map((x) => ({ ...x }));
    state.activePresetId = null;
    recomputeAndRender(false);
    showToast(
      state.lang === 'en'
        ? '⚖️ Rebalanced! Compass needle & Three-Jiao restored to harmony.'
        : '⚖️ 已智能反佐配平！三焦气机与四气指针恢复通泰。'
    );
  });

  // Physiological safety flags & 18-Incompatibilities Demo
  document.getElementById('flagFever').addEventListener('change', (e) => {
    state.physiologicalFlags.acuteColdFever = e.target.checked;
    recomputeAndRender(false);
  });
  document.getElementById('flagPregnant').addEventListener('change', (e) => {
    state.physiologicalFlags.pregnant = e.target.checked;
    recomputeAndRender(false);
  });
  document.getElementById('flagSugar').addEventListener('change', (e) => {
    state.physiologicalFlags.highBloodSugar = e.target.checked;
    recomputeAndRender(false);
  });

  document.getElementById('demoShibafanBtn').addEventListener('click', () => {
    state.pot = [
      { id: 'gancao', grams: 5 },
      { id: 'haizao', grams: 6 },
      { id: 'chenpi', grams: 3 }
    ];
    state.activePresetId = null;
    recomputeAndRender(false);
    showToast(
      state.lang === 'en'
        ? '⛔ Loaded Licorice + Sargassum to demonstrate 18-Incompatibilities!'
        : '⛔ 已投入「甘草 + 海藻」演示【十八反】硬性红线拦截！'
    );
  });

  // Topbar Controls: Theme, Lang, Share URL, Export Scroll PNG
  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    state.theme = state.theme === 'xuan' ? 'night' : 'xuan';
    recomputeAndRender(false);
  });

  document.getElementById('langToggleBtn').addEventListener('click', () => {
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    recomputeAndRender(false);
  });

  document.getElementById('shareBrewBtn').addEventListener('click', async () => {
    syncUrlState();
    const shareUrl = window.location.href;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
      } catch {
        // Ignore clipboard permission errors in headless environments
      }
    }
    showToast(t(state.lang, 'btnCopiedUrl'));
  });

  document.getElementById('exportScrollBtn').addEventListener('click', () => {
    if (!currentEvaluation) return;
    downloadRecipeScrollPng(currentEvaluation, { lang: state.lang });
    showToast(
      state.lang === 'en'
        ? '📜 Exported 1200×1600 2x Retina Xuan-Paper Recipe Scroll PNG!'
        : '📜 已导出 1200×1600 高清宣纸茶方笺 PNG！'
    );
  });

  // Modals open/close
  const openModal = (id) => {
    document.getElementById(id).hidden = false;
  };
  const closeModal = (id) => {
    document.getElementById(id).hidden = true;
  };

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.hidden = true;
    });
  });

  // Quick Check Modal
  const openQuick = () => {
    renderQuickCheckModal();
    openModal('constitutionModal');
  };
  document.getElementById('quickCheckBtn').addEventListener('click', openQuick);
  document.getElementById('inlineQuickCheckBtn').addEventListener('click', openQuick);

  document.getElementById('quickCheckBody').addEventListener('click', (e) => {
    const optBtn = e.target.closest('[data-q-idx]');
    if (optBtn) {
      state.quickAnswers[Number(optBtn.dataset.qIdx)] = Number(optBtn.dataset.oIdx);
      renderQuickCheckModal();
      return;
    }
    const applyBtn = e.target.closest('#applyQuickConstBtn');
    if (applyBtn) {
      state.constitutionId = applyBtn.dataset.targetConst;
      closeModal('constitutionModal');
      recomputeAndRender(false);
      const c = getConstitution(state.constitutionId);
      showToast(
        state.lang === 'en'
          ? `🩺 Switched lens to ${c.en}`
          : `🩺 已切换至【${c.zh}】三焦透镜`
      );
    }
  });

  // Case Quiz Modal (#quizToggleBtn)
  document.getElementById('quizToggleBtn').addEventListener('click', () => {
    renderCaseQuizModal();
    openModal('quizModal');
  });

  document.getElementById('quizModalBody').addEventListener('click', (e) => {
    const tabBtn = e.target.closest('[data-quiz-tab]');
    if (tabBtn) {
      state.quizIndex = Number(tabBtn.dataset.quizTab);
      state.quizSelectedOpt = null;
      renderCaseQuizModal();
      return;
    }
    const optBtn = e.target.closest('[data-quiz-opt]');
    if (optBtn) {
      state.quizSelectedOpt = Number(optBtn.dataset.quizOpt);
      renderCaseQuizModal();
      return;
    }
    const loadBtn = e.target.closest('#loadQuizSolutionBtn');
    if (loadBtn) {
      const quiz = TEA_PAIRING_QUIZZES[state.quizIndex % TEA_PAIRING_QUIZZES.length];
      const winning = quiz.options.find((o) => o.correct);
      state.constitutionId = quiz.constitutionId;
      if (winning?.applyPresetId) {
        const p = getPreset(winning.applyPresetId);
        if (p) {
          state.pot = p.pot.map((x) => ({ ...x }));
          state.activePresetId = p.id;
        }
      } else if (winning?.applyPot) {
        state.pot = winning.applyPot.map((x) => ({ ...x }));
        state.activePresetId = null;
      }
      closeModal('quizModal');
      recomputeAndRender(false);
    }
  });

  // Contributor Wizard Modal
  document.getElementById('contributeBtn').addEventListener('click', () => {
    renderContributeModal();
    openModal('contributeModal');
  });
}

function init() {
  hydrateFromUrl();

  const canvasEl = document.getElementById('compassCanvas');
  compass = new HerbalCompassCanvas(canvasEl, {
    theme: state.theme,
    lang: state.lang,
    onSelectSolarTerm: (termId) => {
      state.solarTermOverrideId = termId;
      recomputeAndRender(false);
    },
    onSelectHerbNode: (herbId) => {
      const herb = getBotanical(herbId);
      if (herb) {
        showToast(
          state.lang === 'en'
            ? `${herb.en}: ${herb.summary.en}`
            : `${herb.zh}：${herb.summary.zh}`
        );
      }
    }
  });

  bindAppEvents();
  recomputeAndRender(true);
}

init();
