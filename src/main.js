/**
 * GuanCao (观草) v1.2.0 — Tactile Apothecary & Brewing Simulator Controller
 * Zero external runtime dependencies.
 */

import {
  playHarmonyBell,
  playTeacupSplashChime
} from './compass/apothecary-audio.js';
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
  brewMinutes: 20,
  solarTermOverrideId: null,
  solarPopoverOpen: false,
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
  if (langParam === 'en' || langParam === 'zh') state.lang = langParam;

  const themeParam = params.get('theme');
  if (themeParam === 'night' || themeParam === 'xuan') state.theme = themeParam;

  const constParam = params.get('const');
  if (constParam && CONSTITUTIONS.some((c) => c.id === constParam)) {
    state.constitutionId = constParam;
  }

  const termParam = params.get('term');
  if (termParam) state.solarTermOverrideId = termParam;

  const brewParam = Number.parseInt(params.get('brew') || '', 10);
  if (Number.isFinite(brewParam) && brewParam >= 3 && brewParam <= 45) {
    state.brewMinutes = brewParam;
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
  if (state.theme === 'night') params.set('theme', 'night');
  if (state.solarTermOverrideId) params.set('term', state.solarTermOverrideId);
  if (state.brewMinutes !== 20) params.set('brew', String(state.brewMinutes));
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
    L === 'en' ? 'Quick Check →' : '舌象快测 →';
  document.getElementById('quizToggleBtn').textContent = t(L, 'btnCaseQuiz');
  document.getElementById('exportScrollBtn').textContent = t(L, 'btnExportScroll');
  document.getElementById('shareBrewBtn').textContent = t(L, 'btnShareUrl');
  document.getElementById('themeToggleBtn').textContent =
    state.theme === 'night' ? t(L, 'btnDayMode') : t(L, 'btnNightMode');
  document.getElementById('langToggleBtn').textContent = L === 'en' ? '🌐 中文' : '🌐 EN';
  document.getElementById('contributeBtn').textContent = t(L, 'btnContribute');
  document.getElementById('starRepoLink').textContent = t(L, 'btnStarRepo');

  document.getElementById('cabinetTitle').textContent = t(L, 'cabinetTitle');
  document.getElementById('presetsTitle').textContent = t(L, 'presetsTitle');
  document.getElementById('presetCountBadge').textContent =
    L === 'en' ? `${TEA_PRESETS.length}` : `${TEA_PRESETS.length} 方`;
  document.getElementById('drawerTitle').textContent = t(L, 'drawerTitle');
  document.getElementById('herbSearchInput').placeholder = t(L, 'searchPlaceholder');

  document.getElementById('clearPotBtn').textContent = t(L, 'clearPot');
  document.getElementById('compassHint').textContent = t(L, 'compassDragHint');
  document.getElementById('lblSteepMin').textContent = L === 'en' ? '3m Steep' : '3m 闷泡';
  document.getElementById('lblDecoctMax').textContent = L === 'en' ? '45m Simmer' : '45m 慢煎';

  document.getElementById('dossierTitle').textContent = t(L, 'dossierTitle');
  document.getElementById('detailsSummaryLbl').textContent = t(L, 'detailsSummary');
  document.getElementById('lblFourQi').textContent = t(L, 'metricFourQi');
  document.getElementById('lblMoistDry').textContent = t(L, 'metricMoistDry');
  document.getElementById('lblLiftSink').textContent = t(L, 'metricLiftSink');
  document.getElementById('lblPivot').textContent = t(L, 'metricPivot');

  document.getElementById('physioTitle').textContent = t(L, 'physioTitle');
  document.getElementById('demoShibafanBtn').textContent =
    L === 'en' ? '🧪 18-Ban Demo' : '🧪 测十八反';
  document.getElementById('lblFlagFever').textContent = t(L, 'flagFever');
  document.getElementById('lblFlagPregnant').textContent = t(L, 'flagPregnant');
  document.getElementById('lblFlagSugar').textContent = t(L, 'flagSugar');
  document.getElementById('safetySectionTitle').textContent = t(L, 'safetySection');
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
          ? '🔥❄️ Upper-Heat/Cold'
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
      title="${state.lang === 'en' ? c.en : `${c.zh}：${c.tongueSign.zh}`}"
    >${label}</button>`;
  }).join('');
}

function renderPresets() {
  const strip = document.getElementById('presetStrip');
  strip.innerHTML = TEA_PRESETS.map((p) => {
    const active = state.activePresetId === p.id;
    const icon = p.tagZh.split(' ')[0] || '🍵';
    const shortName =
      state.lang === 'en'
        ? p.en.replace(/^(Viral |Balanced |Classical |Song-Dynasty |Night-Owl )/, '')
        : p.zh.replace(/^(网红|古法|宋代|熬夜)/, '');
    return `<button
      type="button"
      class="preset-card ${p.isContrastTrap ? 'trap' : ''} ${active ? 'active' : ''}"
      data-preset-id="${p.id}"
      title="${state.lang === 'en' ? `${p.en} (${p.tagEn})` : `${p.zh}（${p.tagZh}）`}"
    >${icon} ${shortName}</button>`;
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

/**
 * Compact 2-Column 中药百子柜 Apothecary Drawer Grid (18+ tiles visible, draggable, zero paragraphs!)
 */
function renderHerbDrawer() {
  const listEl = document.getElementById('herbDrawerList');
  const matches = searchBotanicals(state.searchQuery, state.herbFilter);
  const inPotMap = new Map(state.pot.map((p) => [p.id, p.grams]));
  const L = state.lang;

  document.getElementById('herbCountBadge').textContent =
    L === 'en' ? `${matches.length}/${BOTANICALS.length}` : `${matches.length}/${BOTANICALS.length}`;

  listEl.innerHTML = matches
    .map((b) => {
      const inPotGrams = inPotMap.get(b.id);
      const qiClass = b.qiScore >= 0.6 ? 'warm' : b.qiScore <= -0.6 ? 'cool' : 'neutral';
      const qiShort =
        b.qiScore >= 0.6
          ? `${L === 'en' ? 'W' : '温'}+${b.qiScore}`
          : b.qiScore <= -0.6
          ? `${L === 'en' ? 'C' : '凉'}${b.qiScore}`
          : L === 'en'
          ? 'N 0'
          : '平 0';
      const displayName = L === 'en' ? b.en.split(' ')[0] : b.zh;
      const tipText =
        L === 'en'
          ? `${b.en} (${b.zh}) · ${b.summary.en}`
          : `${b.zh} (${b.en}) · ${b.summary.zh}`;

      return `<div
        class="herb-tile ${inPotGrams ? 'in-pot' : ''}"
        draggable="true"
        data-drag-herb="${b.id}"
        title="${tipText.replace(/"/g, '&quot;')}"
      >
        <div class="herb-tile-left">
          <span class="herb-dot" style="background:${b.soupColor};"></span>
          <span class="herb-tile-name">${displayName}</span>
          <span class="qi-tag ${qiClass}">${qiShort}</span>
        </div>
        <div class="herb-tile-actions">
          <button type="button" class="herb-info-btn" data-info-id="${b.id}" aria-label="Info">?</button>
          <button
            type="button"
            class="toss-mini-btn ${inPotGrams ? 'active' : ''}"
            data-toss-id="${b.id}"
          >${inPotGrams ? `${inPotGrams}g` : '+'}</button>
        </div>
      </div>`;
    })
    .join('');
}

function renderSolarStrip(ev) {
  const L = state.lang;
  const term = ev.solarTerm;
  const todayTerm = resolveCurrentSolarTerm();
  const seasonIcon =
    term.season === 'winter'
      ? '❄️'
      : term.season === 'summer'
      ? '☀️'
      : term.season === 'spring'
      ? '🌱'
      : '🍂';

  document.getElementById('solarTermSeal').textContent = `${seasonIcon} ${term.zh}`;
  document.getElementById('solarCompactText').textContent =
    L === 'en' ? `${term.en} · ${term.climateEn}` : term.climateZh;
  document.getElementById('solarTipText').textContent = L === 'en' ? term.tipEn : term.tipZh;
  document.getElementById('solarPopover').hidden = !state.solarPopoverOpen;
  document.getElementById('solarPillBtn').setAttribute(
    'aria-expanded',
    String(state.solarPopoverOpen)
  );
  document.getElementById('resetSolarBtn').hidden =
    !state.solarTermOverrideId || state.solarTermOverrideId === todayTerm.id;
}

function renderVesselAndBrewingDock(ev) {
  const L = state.lang;
  const brew = ev.brewing;

  // Brewing flame slider & extraction feedback
  const slider = document.getElementById('brewTimeSlider');
  if (Number(slider.value) !== state.brewMinutes) {
    slider.value = String(state.brewMinutes);
  }
  document.getElementById('fireModeBadge').textContent = `${
    L === 'en' ? brew.fireMode.en : brew.fireMode.zh
  } ${brew.brewMinutes}m`;

  const extPill = document.getElementById('extractionStatusPill');
  extPill.textContent = L === 'en' ? brew.bannerEn : brew.bannerZh;
  extPill.title = extPill.textContent;
  extPill.classList.toggle('warn', brew.volatileWarning);
  extPill.classList.toggle('under', !brew.volatileWarning && brew.underbrewWarning);

  document.getElementById('soupSwatch').style.background = ev.soupColor;
  document.getElementById('totalWeightBadge').textContent = `${ev.totalGrams}g`;

  const container = document.getElementById('vesselItems');
  if (ev.pot.length === 0) {
    container.innerHTML = `<span style="font-size:11.5px;color:var(--ink-muted);">${
      L === 'en'
        ? 'Empty teapot — drag herbs onto compass or click [+]'
        : '茶壶尚空 · 可从左侧将药材拖入罗盘，或点 [+] 投壶'
    }</span>`;
    return;
  }

  container.innerHTML = ev.pot
    .map((item) => {
      const steps = GRAM_OPTIONS.includes(item.grams)
        ? GRAM_OPTIONS
        : [...GRAM_OPTIONS, item.grams].sort((a, b) => a - b);
      return `<div class="pot-chip">
        <span class="pot-chip-name">${
          L === 'en' ? item.herb.en.split(' ')[0] : item.herb.zh
        }</span>
        <div class="gram-steps">
          ${steps
            .map(
              (g) =>
                `<button type="button" class="gram-btn ${
                  item.grams === g ? 'active' : ''
                }" data-gram-id="${item.id}" data-gram-val="${g}">${g}</button>`
            )
            .join('')}
        </div>
        <button type="button" class="pot-remove" data-remove-id="${item.id}" title="Remove">×</button>
      </div>`;
    })
    .join('');
}

function renderRightDossier(ev, suggestion) {
  const L = state.lang;

  // Harmony score pill
  const harmonyPill = document.getElementById('harmonyPill');
  harmonyPill.textContent = `${t(L, 'harmonyLabel')} ${ev.harmonyScore} / 100`;
  harmonyPill.classList.toggle('low', ev.harmonyScore < 65);

  // Status Card
  const card = document.getElementById('diagnosisCard');
  card.setAttribute('data-status', ev.status);
  document.getElementById('diagnosisHeadline').textContent =
    L === 'en' ? ev.headlineEn : ev.headlineZh;

  // Visual Three-Jiao Balance Meters (-4 .. +4 mapped to 0% .. 100%)
  const jiaoRows = [
    {
      label: t(L, 'jiaoUpper'),
      score: ev.jiaoState.upper
    },
    {
      label: t(L, 'jiaoMiddle'),
      score: ev.jiaoState.middle,
      isPivot: true
    },
    {
      label: t(L, 'jiaoLower'),
      score: ev.jiaoState.lower
    }
  ];

  document.getElementById('jiaoMeters').innerHTML = jiaoRows
    .map((jr) => {
      const pct = Math.max(6, Math.min(94, Math.round(((jr.score + 4) / 8) * 100)));
      const isHot = jr.score >= 1.55;
      const isCold = jr.score <= -1.25;
      const color = isHot ? 'var(--cinnabar)' : isCold ? 'var(--celadon)' : 'var(--moss)';
      const stateTag = isHot
        ? L === 'en'
          ? `🔥 +${jr.score}`
          : `🔥 热 +${jr.score}`
        : isCold
        ? L === 'en'
          ? `❄️ ${jr.score}`
          : `❄️ 寒 ${jr.score}`
        : jr.isPivot && !ev.middleFlowOpen
        ? L === 'en'
          ? `⛔ Blocked`
          : `⛔ 枢滞`
        : L === 'en'
        ? `☯ ${jr.score > 0 ? '+' : ''}${jr.score}`
        : `☯ 平 ${jr.score > 0 ? '+' : ''}${jr.score}`;

      return `<div class="jiao-meter-row">
        <span class="jiao-lbl">${jr.label}</span>
        <div class="jiao-track">
          <span class="jiao-mid-tick"></span>
          <span class="jiao-thumb" style="left:${pct}%;background:${color};"></span>
        </div>
        <span class="jiao-val" style="color:${color};">${stateTag}</span>
      </div>`;
    })
    .join('');

  // Visual Counterweight Diff Chips
  const chipsContainer = document.getElementById('counterweightChips');
  const chips = suggestion.chips || [];
  if (suggestion.needed && chips.length > 0) {
    chipsContainer.hidden = false;
    chipsContainer.innerHTML = chips
      .map(
        (ch, idx) =>
          `<button
            type="button"
            class="cw-chip ${ch.type}"
            data-chip-idx="${idx}"
            title="${L === 'en' ? 'Click to apply this step' : '点击单独执行此味加减'}"
          >${L === 'en' ? ch.en : ch.zh}</button>`
      )
      .join('');
  } else {
    chipsContainer.hidden = true;
    chipsContainer.innerHTML = '';
  }

  // Prominent 1-Click Rebalance Button
  const rebalanceBtn = document.getElementById('rebalanceBtn');
  if (suggestion.needed) {
    rebalanceBtn.hidden = false;
    rebalanceBtn.textContent = L === 'en' ? suggestion.labelEn : suggestion.labelZh;
  } else {
    rebalanceBtn.hidden = true;
  }

  // Collapsed <details> prose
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

  // 4-Axis Compact Metrics
  const qiPrefix = ev.qiScore > 0 ? '+' : '';
  document.getElementById('valFourQi').textContent = `${qiPrefix}${ev.qiScore}`;
  const moistPrefix = ev.moistDryScore > 0 ? '+' : '';
  document.getElementById('valMoistDry').textContent = `${moistPrefix}${ev.moistDryScore}`;
  const liftWord = ev.liftSinkScore > 0.2 ? '↑' : ev.liftSinkScore < -0.2 ? '↓' : '⇅';
  document.getElementById('valLiftSink').textContent = `${liftWord} ${ev.liftSinkScore}`;
  document.getElementById('valPivot').textContent = ev.middleFlowOpen
    ? `☯ ${t(L, 'stateOpen')}`
    : `⛔ ${t(L, 'stateBlocked')}`;

  // Compact 1-Line Safety Pills (hover for full text)
  const safetyList = document.getElementById('safetyList');
  if (!ev.safetyAlerts.length) {
    safetyList.innerHTML = `<div class="safety-ok">${t(L, 'safetyClear')}</div>`;
  } else {
    safetyList.innerHTML = ev.safetyAlerts
      .map((al) => {
        const titleTxt = L === 'en' ? `${al.badgeEn} · ${al.titleEn}` : `${al.badgeZh} · ${al.titleZh}`;
        const detailTxt = L === 'en' ? al.detailEn : al.detailZh;
        return `<div class="safety-pill ${al.severity}" title="${detailTxt.replace(/"/g, '&quot;')}">
          ${titleTxt}
        </div>`;
      })
      .join('');
  }

  // GuanXue 3D Acupoint Cards (concise 1-line role)
  document.getElementById('acupointCards').innerHTML = ev.acupoints
    .map(
      (pt) => `<a class="acupoint-card" href="${pt.url}" target="_blank" rel="noopener" title="${
        L === 'en' ? pt.roleEn : pt.roleZh
      }">
        <div class="acupoint-card-head">
          <span>${L === 'en' ? pt.code : pt.zh} <small>${pt.code}</small></span>
          <small>${t(L, 'acupointJump')}</small>
        </div>
        <p>${L === 'en' ? pt.roleEn : pt.roleZh}</p>
      </a>`
    )
    .join('');
}

function addOrBumpHerbInPot(herbId) {
  const herb = getBotanical(herbId);
  if (!herb) return false;
  const existing = state.pot.find((p) => p.id === herb.id);
  if (existing) {
    const nextIdx = (GRAM_OPTIONS.indexOf(existing.grams) + 1) % GRAM_OPTIONS.length;
    existing.grams = GRAM_OPTIONS[nextIdx];
    state.activePresetId = null;
    recomputeAndRender(false);
    return true;
  }
  if (state.pot.length >= MAX_POT_ITEMS) {
    showToast(t(state.lang, 'potFullMsg'));
    return false;
  }
  state.pot.push({ id: herb.id, grams: herb.defaultGrams });
  state.activePresetId = null;
  recomputeAndRender(false);
  return true;
}

function recomputeAndRender(immediateCanvas = false) {
  currentEvaluation = evaluateTeaFormula(state.pot, state.constitutionId, {
    solarTermId: state.solarTermOverrideId,
    brewMinutes: state.brewMinutes,
    physiologicalFlags: state.physiologicalFlags
  });
  currentSuggestion = suggestCounterweights(state.pot, state.constitutionId, {
    solarTermId: state.solarTermOverrideId,
    brewMinutes: state.brewMinutes,
    physiologicalFlags: state.physiologicalFlags
  });

  applyThemeAndStaticText();
  renderConstitutions();
  renderPresets();
  renderFilterTabs();
  renderHerbDrawer();
  renderSolarStrip(currentEvaluation);
  renderVesselAndBrewingDock(currentEvaluation);
  renderRightDossier(currentEvaluation, currentSuggestion);

  if (compass) {
    compass.setTheme(state.theme);
    compass.setLang(state.lang);
    compass.setEvaluation(currentEvaluation, immediateCanvas);
  }
  syncUrlState();
}

/* ================= MODALS (Quick Check, Blind Quiz & Contributor Wizard) ================= */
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
        L === 'en' ? res.primary.tongueSign.en : `典型舌象：${res.primary.tongueSign.zh}`
      }</span>
      <button type="button" class="rebalance-cta" id="applyQuickConstBtn" data-target-const="${
        res.primary.id
      }">
        ${t(L, 'quickCheckApply')}
      </button>
    </div>
  `;
}

function renderCaseQuizModal() {
  const L = state.lang;
  document.getElementById('quizModalTitle').textContent = t(L, 'quizTitle');
  const body = document.getElementById('quizModalBody');
  const quiz = TEA_PAIRING_QUIZZES[state.quizIndex % TEA_PAIRING_QUIZZES.length];
  const chosen = state.quizSelectedOpt !== null ? quiz.options[state.quizSelectedOpt] : null;

  body.innerHTML = `
    <div style="display:flex;gap:6px;flex-wrap:wrap;">
      ${TEA_PAIRING_QUIZZES.map(
        (_, idx) => `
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
                  : '✅ 辨证精准！'
                : L === 'en'
                ? '💡 Classical Counter-Pairing:'
                : '💡 辨证纠偏：'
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
    brewingZh: currentEvaluation?.brewingGuideZh || '小火慢煮 20 分钟温饮'
  };

  const jsonStr = JSON.stringify(samplePreset, null, 2);
  const issueTitle = encodeURIComponent(`[Recipe Contribution] ${samplePreset.zh} (${samplePreset.en})`);
  const issueBody = encodeURIComponent(`\`\`\`json\n${jsonStr}\n\`\`\`\n`);

  body.innerHTML = `
    <p style="margin:0;font-size:12px;color:var(--ink-secondary);">${t(L, 'contributeIntro')}</p>
    <div class="wizard-grid">
      <label class="wizard-field">
        <span>${L === 'en' ? 'Recipe Chinese Name' : '茶方中文名称'}</span>
        <input type="text" id="wizZh" value="雪梨陈皮麦冬润喉饮" />
      </label>
      <label class="wizard-field">
        <span>${L === 'en' ? 'Recipe English Name' : '茶方英文名称'}</span>
        <input type="text" id="wizEn" value="Snow Pear, Citrus & Ophiopogon Throat Tea" />
      </label>
      <label class="wizard-field">
        <span>${L === 'en' ? 'Target Constitution' : '最适体质'}</span>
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
        <span>${L === 'en' ? 'Simmering Method' : '煎煮火候'}</span>
        <input type="text" id="wizBrew" value="${state.brewMinutes} min" />
      </label>
    </div>
    <pre class="json-preview" id="wizJsonPreview">${jsonStr}</pre>
    <div class="wizard-actions">
      <button type="button" class="tool-btn accent-celadon" id="wizCopyJsonBtn">
        📋 ${L === 'en' ? 'Copy JSON' : '复制 JSON'}
      </button>
      <a
        class="tool-btn accent-amber"
        href="https://github.com/aicuc/herbal-tea-compass/edit/main/src/data/presets.js"
        target="_blank"
        rel="noopener"
      >🍴 ${L === 'en' ? 'Fork & Edit presets.js' : 'Fork 编辑 presets.js'}</a>
      <a
        class="tool-btn star-link"
        id="wizIssueLink"
        href="https://github.com/aicuc/herbal-tea-compass/issues/new?title=${issueTitle}&body=${issueBody}"
        target="_blank"
        rel="noopener"
      >🚀 ${L === 'en' ? 'Submit GitHub Issue' : '提交预填 Issue'}</a>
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
    document.getElementById('wizIssueLink').href =
      `https://github.com/aicuc/herbal-tea-compass/issues/new?title=${encodeURIComponent(
        `[Recipe Contribution] ${zh}`
      )}&body=${encodeURIComponent(`\`\`\`json\n${nextJson}\n\`\`\``)}`;
  };

  ['wizZh', 'wizEn', 'wizConst', 'wizBrew'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', refreshWizardJson);
  });

  document.getElementById('wizCopyJsonBtn')?.addEventListener('click', async () => {
    const txt = document.getElementById('wizJsonPreview').textContent;
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(txt).catch(() => {});
    showToast(state.lang === 'en' ? '✅ Copied JSON!' : '✅ 已复制茶方 JSON！');
  });
}

/* ================= EVENT DELEGATION & BOOTSTRAP ================= */
function bindAppEvents() {
  document.getElementById('constitutionGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-const-id]');
    if (!btn) return;
    state.constitutionId = btn.dataset.constId;
    recomputeAndRender(false);
  });

  document.getElementById('presetStrip').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-preset-id]');
    if (!btn) return;
    const preset = getPreset(btn.dataset.presetId);
    if (!preset) return;
    state.activePresetId = preset.id;
    state.pot = preset.pot.map((x) => ({ ...x }));
    playTeacupSplashChime();
    if (compass) compass.triggerSplash('#c58b2a');
    recomputeAndRender(false);
  });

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

  // Drag-and-drop start from Apothecary Drawer Grid!
  const drawerEl = document.getElementById('herbDrawerList');
  drawerEl.addEventListener('dragstart', (e) => {
    const tile = e.target.closest('[data-drag-herb]');
    if (!tile || !e.dataTransfer) return;
    e.dataTransfer.setData('text/plain', tile.dataset.dragHerb);
    e.dataTransfer.effectAllowed = 'copy';
  });

  drawerEl.addEventListener('click', (e) => {
    const infoBtn = e.target.closest('[data-info-id]');
    if (infoBtn) {
      const herb = getBotanical(infoBtn.dataset.infoId);
      if (herb) {
        showToast(
          state.lang === 'en'
            ? `${herb.en} (${herb.zh}): ${herb.summary.en}`
            : `${herb.zh}（性${herb.qiLabel.zh}）：${herb.summary.zh}`
        );
      }
      return;
    }

    const tossBtn = e.target.closest('[data-toss-id]');
    if (!tossBtn) return;
    const id = tossBtn.dataset.tossId;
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
    playTeacupSplashChime();
    if (compass) compass.triggerSplash(herb.soupColor);
    recomputeAndRender(false);
  });

  // Solar Pill Popover & Reset
  document.getElementById('solarPillBtn').addEventListener('click', () => {
    state.solarPopoverOpen = !state.solarPopoverOpen;
    document.getElementById('solarPopover').hidden = !state.solarPopoverOpen;
  });

  document.getElementById('resetSolarBtn').addEventListener('click', () => {
    state.solarTermOverrideId = null;
    if (compass) compass.wheelOffset = 0;
    recomputeAndRender(false);
  });

  // Brewing Flame & Simmer Slider (3 min <-> 45 min)
  document.getElementById('brewTimeSlider').addEventListener('input', (e) => {
    state.brewMinutes = Number(e.target.value);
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

  // Individual Counterweight Chip Click!
  document.getElementById('counterweightChips').addEventListener('click', (e) => {
    const chipBtn = e.target.closest('[data-chip-idx]');
    if (!chipBtn || !currentSuggestion?.chips) return;
    const ch = currentSuggestion.chips[Number(chipBtn.dataset.chipIdx)];
    if (!ch) return;

    if (ch.type === 'remove') {
      state.pot = state.pot.filter((p) => p.id !== ch.id);
    } else if (ch.type === 'adjust') {
      const item = state.pot.find((p) => p.id === ch.id);
      if (item) item.grams = ch.grams;
    } else if (ch.type === 'add') {
      if (state.pot.length >= MAX_POT_ITEMS) state.pot.pop();
      state.pot.push({ id: ch.id, grams: ch.grams });
    }
    state.activePresetId = null;
    playTeacupSplashChime();
    if (compass) compass.triggerSplash('#287271');
    recomputeAndRender(false);
  });

  // 1-Click Full Rebalance!
  document.getElementById('rebalanceBtn').addEventListener('click', () => {
    if (!currentSuggestion?.needed || !currentSuggestion.nextPot.length) return;
    state.pot = currentSuggestion.nextPot.map((x) => ({ ...x }));
    state.activePresetId = null;
    playHarmonyBell();
    if (compass) compass.triggerSplash('#287271');
    recomputeAndRender(false);
    showToast(
      state.lang === 'en'
        ? '⚖️ Rebalanced! Three-Jiao restored to golden harmony.'
        : '⚖️ 已智能反佐配平！三焦气机恢复通泰。'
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
        ? '⛔ Loaded Licorice + Sargassum (18-Incompatibilities Alert!)'
        : '⛔ 已投「甘草 + 海藻」触发【十八反】红线拦截！'
    );
  });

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
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast(t(state.lang, 'btnCopiedUrl'));
  });

  document.getElementById('exportScrollBtn').addEventListener('click', () => {
    if (!currentEvaluation) return;
    downloadRecipeScrollPng(currentEvaluation, { lang: state.lang });
    showToast(
      state.lang === 'en'
        ? '📜 Exported 1200×1600 2x Retina Recipe Scroll PNG!'
        : '📜 已导出 1200×1600 高清宣纸茶方笺 PNG！'
    );
  });

  // Modals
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
      showToast(state.lang === 'en' ? `🩺 Lens: ${c.en}` : `🩺 已切换【${c.zh}】透镜`);
    }
  });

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
      playHarmonyBell();
      recomputeAndRender(false);
    }
  });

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
    onDropHerb: (herbId) => {
      addOrBumpHerbInPot(herbId);
    },
    onAdjustHerbGrams: (herbId, nextGrams) => {
      const item = state.pot.find((p) => p.id === herbId);
      if (item) {
        item.grams = nextGrams;
        state.activePresetId = null;
        recomputeAndRender(false);
      }
    },
    onRemoveHerb: (herbId) => {
      const herb = getBotanical(herbId);
      state.pot = state.pot.filter((p) => p.id !== herbId);
      state.activePresetId = null;
      recomputeAndRender(false);
      if (herb) {
        showToast(
          state.lang === 'en' ? `Removed ${herb.en}` : `已从茶壶移出 ${herb.zh}`
        );
      }
    }
  });

  bindAppEvents();
  recomputeAndRender(true);
}

init();
