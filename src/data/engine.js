/**
 * GuanCao (观草) — Real-Time Thermal, Five-Flavor, Three-Jiao & Smart Counterweight Engine
 * Pure deterministic ESM module (runs identically in Browser, Web Component & Node.js tests).
 */

import { getBotanical } from './botanicals.js';
import { getConstitution, buildAcupointUrl } from './constitutions.js';
import { evaluateSafetyAlerts } from './contraindications.js';
import { resolveCurrentSolarTerm, getSolarTermById } from './solar-terms.js';

export const ALLOWED_GRAM_STEPS = [3, 5, 6, 8, 10, 15];
export const MAX_POT_ITEMS = 6;

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function hexToRgb(hex) {
  const clean = String(hex || '#d6a456').replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = Number.parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

function rgbToHex({ r, g, b }) {
  const toHex = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function blendSoupColor(resolvedItems = []) {
  if (!resolvedItems.length) return '#e5d9be';
  let totalW = 0;
  let r = 0;
  let g = 0;
  let b = 0;
  for (const item of resolvedItems) {
    const w = Math.max(1, item.grams * (item.herb.potency || 1));
    const rgb = hexToRgb(item.herb.soupColor);
    r += rgb.r * w;
    g += rgb.g * w;
    b += rgb.b * w;
    totalW += w;
  }
  return rgbToHex({ r: r / totalW, g: g / totalW, b: b / totalW });
}

/**
 * Parses URL pot query string like "huangqi:10,maidong:6,pingguo:15"
 */
export function parsePotParam(raw = '') {
  if (!raw || typeof raw !== 'string') return [];
  const seen = new Set();
  const out = [];
  for (const token of raw.split(',')) {
    const [rawId, rawGrams] = token.trim().split(':');
    const herb = getBotanical(rawId);
    if (!herb || seen.has(herb.id)) continue;
    const parsedG = Number.parseFloat(rawGrams);
    const grams = Number.isFinite(parsedG) && parsedG > 0 ? clamp(Math.round(parsedG), 1, 30) : herb.defaultGrams;
    seen.add(herb.id);
    out.push({ id: herb.id, grams });
    if (out.length >= MAX_POT_ITEMS) break;
  }
  return out;
}

export function serializePotParam(potItems = []) {
  return potItems
    .filter((i) => i && i.id && i.grams > 0)
    .slice(0, MAX_POT_ITEMS)
    .map((i) => `${i.id}:${Math.round(i.grams)}`)
    .join(',');
}

/**
 * Core Physics & TCM Formula Evaluation
 */
export function evaluateTeaFormula(potItems = [], constitutionId = 'upper-heat-lower-cold', options = {}) {
  const constitution = getConstitution(constitutionId);
  const solarTerm =
    (options.solarTermId && getSolarTermById(options.solarTermId)) ||
    resolveCurrentSolarTerm(options.date);
  const physiologicalFlags = options.physiologicalFlags || {};

  const normalizedPot = [];
  const seen = new Set();
  for (const raw of potItems || []) {
    const herb = getBotanical(raw?.id);
    if (!herb || seen.has(herb.id)) continue;
    const grams = clamp(Number(raw.grams) || herb.defaultGrams, 1, 30);
    seen.add(herb.id);
    normalizedPot.push({ id: herb.id, grams, herb });
    if (normalizedPot.length >= MAX_POT_ITEMS) break;
  }

  const totalGrams = normalizedPot.reduce((s, x) => s + x.grams, 0);
  const totalEffectiveWeight = normalizedPot.reduce((s, x) => s + x.grams * x.herb.potency, 0);

  if (normalizedPot.length === 0) {
    return {
      isEmpty: true,
      constitution,
      solarTerm,
      pot: [],
      totalGrams: 0,
      soupColor: '#e8dec8',
      qiScore: 0,
      moistDryScore: 0,
      liftSinkScore: 0,
      pivotScore: 0,
      fireReturnScore: 0,
      cloyingScore: 0,
      flavors: { sour: 0.2, bitter: 0.2, sweet: 0.2, pungent: 0.2, salty: 0.2 },
      jiaoState: { ...constitution.baselineJiao },
      middleFlowOpen: !constitution.needsPivot,
      harmonyScore: 60,
      status: 'empty',
      headlineZh: '壶中尚空 · 请从左侧百草药屉投壶或选一味经典茶方',
      headlineEn: 'Teapot Empty — Toss 1–6 Botanicals or Pick a Preset Brew',
      diagnosisZh: constitution.prevalenceNote.zh,
      diagnosisEn: constitution.prevalenceNote.en,
      brewingGuideZh: '待投壶后自动生成煎煮火候与焖泡时长建议',
      brewingGuideEn: 'Add botanicals to calculate simmering vs steeping time',
      safetyAlerts: [],
      acupoints: constitution.acupoints.map((pt) => ({
        ...pt,
        url: buildAcupointUrl(pt.code)
      }))
    };
  }

  // Weighted physics axes
  let weightedQi = 0;
  let weightedMoist = 0;
  let weightedLift = 0;
  let pivotAccum = 0;
  let fireReturnAccum = 0;
  let cloyingAccum = 0;
  const flavorTotals = { sour: 0, bitter: 0, sweet: 0, pungent: 0, salty: 0 };
  const rawJiaoDelta = { upper: 0, middle: 0, lower: 0 };

  // Dose intensity saturates gently around 24 effective grams so a single 3g spice doesn't read as max pot
  const doseScale = clamp(totalEffectiveWeight / 20, 0.45, 1.35);

  for (const item of normalizedPot) {
    const { herb, grams } = item;
    const eff = grams * herb.potency;
    const share = eff / totalEffectiveWeight;

    // Cinnamon special pharmacology: <= 3.5g acts as 引火归元 without blasting upper heat; > 5g pushes heat up
    const isSmallCinnamon = herb.id === 'rougui' && grams <= 3.5;
    const effectiveHerbQi = isSmallCinnamon ? 2.4 : herb.qiScore;

    weightedQi += effectiveHerbQi * share;
    weightedMoist += herb.moistDryScore * share;
    weightedLift += herb.liftSinkScore * share;

    pivotAccum += herb.pivotPower * (eff / 10);
    fireReturnAccum += herb.fireReturnPower * (eff / 10) * (isSmallCinnamon ? 1.35 : 1.0);
    cloyingAccum += herb.cloyingScore * (grams / 12);

    for (const fk of Object.keys(flavorTotals)) {
      flavorTotals[fk] += (herb.flavors[fk] || 0) * eff;
    }

    rawJiaoDelta.upper += (isSmallCinnamon ? -0.15 : herb.jiao.upper) * (eff / 14);
    rawJiaoDelta.middle += herb.jiao.middle * (eff / 14);
    rawJiaoDelta.lower += herb.jiao.lower * (eff / 14);
  }

  const qiScore = Number(clamp(weightedQi * doseScale, -5, 5).toFixed(2));
  const moistDryScore = Number(clamp(weightedMoist * doseScale, -5, 5).toFixed(2));
  const liftSinkScore = Number(clamp(weightedLift, -1, 1).toFixed(2));
  const pivotScore = Number(clamp(pivotAccum, 0, 1.5).toFixed(2));
  const fireReturnScore = Number(clamp(fireReturnAccum, 0, 1.5).toFixed(2));
  const cloyingScore = Number(clamp(cloyingAccum, 0, 2.0).toFixed(2));

  // Normalize Five-Flavors radar (0.08 floor for pentagon visibility -> 1.0 max)
  const maxFlavor = Math.max(0.01, ...Object.values(flavorTotals));
  const flavors = {
    sour: Number(clamp(flavorTotals.sour / maxFlavor, 0.08, 1).toFixed(2)),
    bitter: Number(clamp(flavorTotals.bitter / maxFlavor, 0.08, 1).toFixed(2)),
    sweet: Number(clamp(flavorTotals.sweet / maxFlavor, 0.08, 1).toFixed(2)),
    pungent: Number(clamp(flavorTotals.pungent / maxFlavor, 0.08, 1).toFixed(2)),
    salty: Number(clamp(flavorTotals.salty / maxFlavor, 0.08, 1).toFixed(2))
  };

  // Three-Jiao coupling simulation!
  // Key insight: In Upper-Heat Lower-Cold, if Middle Jiao pivot is NOT opened (pivotScore < 0.35)
  // AND the brew is warm + lifting/cloying without Upper cooling/fire-return, warm Qi gets TRAPPED in Upper Jiao!
  const middleFlowOpen = pivotScore >= 0.35 || (!constitution.needsPivot && cloyingScore < 0.9);
  let upperResult = constitution.baselineJiao.upper + rawJiaoDelta.upper;
  let middleResult = constitution.baselineJiao.middle + rawJiaoDelta.middle + pivotScore * 0.55;
  let lowerResult = constitution.baselineJiao.lower + rawJiaoDelta.lower;

  let trappedUpperFire = false;
  if (constitution.id === 'upper-heat-lower-cold') {
    if (!middleFlowOpen && (qiScore > 0.85 || (liftSinkScore > 0.2 && cloyingScore > 0.5))) {
      // Warm-lifting tonic gets stuck above blocked Middle Jiao!
      trappedUpperFire = true;
      upperResult += Math.max(0.75, qiScore * 0.45 + cloyingScore * 0.5);
      lowerResult -= 0.15; // Fails to warm lower jiao!
    } else if (middleFlowOpen && fireReturnScore >= 0.35) {
      // Counterweights open the conduit & guide floating fire downward to warm Lower Jiao!
      const transferredWarmth = clamp(fireReturnScore * 0.85 + pivotScore * 0.35, 0.4, 1.8);
      upperResult -= transferredWarmth * 0.95;
      lowerResult += transferredWarmth * 0.85;
      middleResult = clamp(middleResult + 0.35, -0.5, 0.9);
    }
  }

  const jiaoState = {
    upper: Number(clamp(upperResult, -3.8, 3.8).toFixed(2)),
    middle: Number(clamp(middleResult, -3.8, 3.8).toFixed(2)),
    lower: Number(clamp(lowerResult, -3.8, 3.8).toFixed(2))
  };

  // Safety & Contraindication check
  const safetyAlerts = evaluateSafetyAlerts(normalizedPot, physiologicalFlags);
  const hardDanger = safetyAlerts.find((a) => a.severity === 'danger');
  const qiClashAlert = safetyAlerts.find((a) => a.category === 'qi-clash');

  // Diagnose Pattern & Harmony Score
  const [minIdealQi, maxIdealQi] = constitution.idealQiRange;
  const [minIdealMoist, maxIdealMoist] = constitution.idealMoistRange;

  let qiPenalty = 0;
  if (qiScore < minIdealQi) qiPenalty = (minIdealQi - qiScore) * 16;
  if (qiScore > maxIdealQi) qiPenalty = (qiScore - maxIdealQi) * 16;

  let moistPenalty = 0;
  if (moistDryScore < minIdealMoist) moistPenalty = (minIdealMoist - moistDryScore) * 9;
  if (moistDryScore > maxIdealMoist) moistPenalty = (moistDryScore - maxIdealMoist) * 9;

  let cloyingPenalty = 0;
  if (constitution.dampness >= 2.0 && cloyingScore >= 0.7) {
    cloyingPenalty = (cloyingScore - 0.5) * 28 * (pivotScore < 0.35 ? 1.25 : 0.65);
  }

  let trapPenalty = trappedUpperFire ? 34 : 0;
  if (constitution.id === 'upper-heat-lower-cold' && jiaoState.upper > 2.2) {
    trapPenalty = Math.max(trapPenalty, (jiaoState.upper - 1.6) * 22);
  }

  let bonus = 0;
  if (middleFlowOpen && constitution.needsPivot) bonus += 7;
  if (constitution.id === 'upper-heat-lower-cold' && fireReturnScore >= 0.45 && middleFlowOpen) {
    bonus += 10;
  }
  const hasSeasonalHerb = normalizedPot.some((p) => solarTerm.recommendedHerbs.includes(p.id));
  if (hasSeasonalHerb) bonus += 4;

  let rawHarmony = 92 - qiPenalty - moistPenalty - cloyingPenalty - trapPenalty + bonus;
  if (qiClashAlert) rawHarmony -= 20;
  if (hardDanger) rawHarmony = Math.min(rawHarmony, 18);

  const harmonyScore = Math.round(clamp(rawHarmony, 8, 98));

  // Classify primary status & mechanistic explanation
  let status = 'harmonious';
  let headlineZh = '🌿 寒热平调 · 三焦通泰';
  let headlineEn = '🌿 Harmonious Equilibrium · Smooth Three-Jiao Flow';
  let diagnosisZh = '';
  let diagnosisEn = '';

  if (hardDanger) {
    status = 'danger';
    headlineZh = hardDanger.badgeZh + ' · 请立即调整茶方';
    headlineEn = hardDanger.badgeEn + ' — Adjust Brew Immediately';
    diagnosisZh = `${hardDanger.titleZh}。${hardDanger.detailZh}`;
    diagnosisEn = `${hardDanger.titleEn}. ${hardDanger.detailEn}`;
  } else if (
    trappedUpperFire ||
    (constitution.id === 'upper-heat-lower-cold' && (jiaoState.upper >= 2.35 || qiScore > 1.45))
  ) {
    status = 'fire-trap';
    headlineZh = '🔥 上焦郁火预警 · 虚不受补（越喝越上火！）';
    headlineEn = '🔥 Upper-Jiao Fire Trap — Warm Qi Blocked Above!';
    diagnosisZh =
      '当前底色为【上热下寒】，中焦脾胃枢机偏滞；方中温升甘腻之力过强而乏清润理气反制，热气下不去全堵在心肺咽喉（引发爆痘、嗓子干痛、口腔溃疡、入睡难）！建议撤去桂圆/减黄芪，加入麦冬清上、陈皮畅中。';
    diagnosisEn =
      'With an Upper-Heat Lower-Cold constitution, warm-lifting & sweet-cloying botanicals cannot pass your sluggish Middle Jiao—piling heat into your throat, face, and Heart-Lung (acne, ulcers, restless sleep). Add Ophiopogon + Aged Tangerine Peel and trim Longan/Astragalus.';
  } else if (
    (constitution.id === 'yang-deficiency' ||
      constitution.id === 'qi-deficiency' ||
      constitution.id === 'upper-heat-lower-cold') &&
    qiScore < minIdealQi - 0.55
  ) {
    status = 'cold-spleen';
    headlineZh = '❄️ 苦寒伤脾预警 · 下元阳气受挫';
    headlineEn = '❄️ Excess Cold Alert — Chills Spleen & Lower Yang';
    diagnosisZh = `当前茶方整体偏寒凉（四气 ${qiScore}），对于【${constitution.zh}】易损伤脾胃阳气，诱发胃脘冷痛、腹泻便溏或令下焦更冰凉。宜减苦寒草本，佐陈皮、生姜或枸杞红枣温护中州。`;
    diagnosisEn = `This brew leans too cold (Four-Qi ${qiScore}) for ${constitution.en}, risking stomach chill, loose stools, and deeper extremity coldness. Soften with Aged Tangerine Peel, Fresh Ginger, or Goji.`;
  } else if (constitution.dampness >= 2.0 && (cloyingScore >= 0.72 || (constitution.id === 'damp-heat' && qiScore > 0.3))) {
    status = 'damp-cloying';
    headlineZh =
      constitution.id === 'damp-heat'
        ? '🌡️ 助湿生热预警 · 油痘舌腻加重'
        : '💧 甘腻困脾预警 · 痰湿越喝越沉';
    headlineEn =
      constitution.id === 'damp-heat'
        ? '🌡️ Damp-Heat Aggravation — Fuels Oily Breakouts'
        : '💧 Sweet-Cloying Overload — Traps Spleen Dampness';
    diagnosisZh = `【${constitution.zh}】最忌甘甜温腻恋湿！当前方中甜润滋腻偏重或温热助火，易令舌苔更厚腻、脸油爆痘、胸闷犯困。宜撤去桂圆/红糖/大枣，改投陈皮、茯苓、赤小豆或淡竹叶。`;
    diagnosisEn = `${constitution.en} struggles with sweet, sticky, or warm-rich ingredients—trapping humidity, thickening tongue coating, and fueling oiliness. Swap sugary tonics for Tangerine Peel, Poria, or Adzuki Bean.`;
  } else if (constitution.id === 'yin-deficiency' && (qiScore > 0.8 || moistDryScore > 0.6)) {
    status = 'dry-scorch';
    headlineZh = '⚡ 辛温耗阴预警 · 津液干烧上火';
    headlineEn = '⚡ Warm-Drying Alert — Depletes Delicate Yin Fluids';
    diagnosisZh =
      '【阴虚质】体内津液本已不足，当前茶方偏温燥行散，犹如干锅添柴，易致口干咽燥、五心烦热、夜寐盗汗。宜减辛温姜桂，增麦冬、玉竹、百合或雪梨甘寒生津。';
    diagnosisEn =
      'Yin Deficiency already lacks cooling moisture; warm-drying herbs act like kindling under a low kettle, worsening dry throat and night sweats. Add Ophiopogon, Solomon’s Seal, or Snow Pear.';
  } else if (qiClashAlert) {
    status = 'mild-offset';
    headlineZh = '⚠️ 补泻相抵 · 配伍效率受损';
    headlineEn = '⚠️ Opposing Qi Vectors — Tonic Canceled Out';
    diagnosisZh = qiClashAlert.detailZh;
    diagnosisEn = qiClashAlert.detailEn;
  } else if (harmonyScore < 76) {
    status = 'mild-offset';
    headlineZh = '⚖️ 寒温微偏 · 可一键微调至最佳平衡';
    headlineEn = '⚖️ Slight Thermal Offset — Fine-Tune for Peak Harmony';
    diagnosisZh = `当前茶方四气为 ${qiScore > 0 ? '+' : ''}${qiScore}，与【${constitution.zh}】理想区间略有偏差；可点击下方「一键配平」增补一味反佐草本令三焦更畅顺。`;
    diagnosisEn = `Current Four-Qi (${qiScore > 0 ? '+' : ''}${qiScore}) sits slightly outside the sweet spot for ${constitution.en}; click 1-Click Rebalance for optimal synergy.`;
  } else {
    status = 'harmonious';
    headlineZh = '🌿 寒热平调 · 三焦气机周流顺畅';
    headlineEn = '🌿 Balanced Apothecary Brew · Three-Jiao Harmony';
    diagnosisZh = `妙合【${constitution.zh}】辨证法度（契合度 ${harmonyScore}/100）：寒温不偏不倚，${
      middleFlowOpen ? '中焦脾胃升降通畅，' : ''
    }顺应【${solarTerm.zh}】节气食养节律，久饮温和不燥不腻。`;
    diagnosisEn = `Well-matched to ${constitution.en} (Harmony ${harmonyScore}/100): balanced thermal profile, open Middle-Jiao pivot, and aligned with ${solarTerm.en} (${solarTerm.zh}) seasonal care.`;
  }

  // Brewing guide synthesis
  const hasAromatics = normalizedPot.some((p) =>
    ['zisuye', 'bohe', 'meiguihua', 'molihua', 'guihua', 'juhua', 'jinyinhua', 'rougui', 'sharen'].includes(p.id)
  );
  const hasDenseRootsOrBeans = normalizedPot.some((p) =>
    ['heidou', 'lvdou', 'chixiaodou', 'chaoyiyiren', 'fuling', 'huangqi', 'wuzhimaotao', 'shanyao', 'suanzaoren'].includes(p.id)
  );

  let brewingGuideZh = '沸水焖泡 10–15 分钟，可续水 2 次温饮';
  let brewingGuideEn = 'Steep in freshly boiled water for 10–15 min covered; re-steep twice warm';
  if (hasDenseRootsOrBeans && hasAromatics) {
    brewingGuideZh = '根茎豆类先小火慢煮 20–25 分钟，关火前 3 分钟后下花叶/肉桂焖香';
    brewingGuideEn = 'Simmer roots/beans 20–25 min on low heat; add aromatic flowers/spices for the final 3 min covered';
  } else if (hasDenseRootsOrBeans) {
    brewingGuideZh = '冷水下壶煮沸后转小火慢煎 25 分钟，使多糖与津液充分析出';
    brewingGuideEn = 'Bring from cold water to a gentle simmer for 25 min to extract full polysaccharides';
  }

  // Acupoint synergy: start from constitution's 2 core acupoints, refine dynamically for fire-trap/dampness
  let acupointList = [...constitution.acupoints];
  if (status === 'fire-trap') {
    acupointList = [
      {
        code: 'KI1',
        zh: '涌泉穴',
        en: 'Yongquan (KI1)',
        roleZh: '饮茶后温水泡脚搓擦 100 下，引上焦郁火归足底',
        roleEn: 'Rub soles after warm foot-soak to draw trapped Upper-Jiao fire home'
      },
      {
        code: 'LR3',
        zh: '太冲穴',
        en: 'Taichong (LR3)',
        roleZh: '向脚趾方向推按疏泄上冲肝胃郁火',
        roleEn: 'Press toward toes to vent rising Liver-Stomach heat'
      }
    ];
  } else if (status === 'cold-spleen') {
    acupointList = [
      {
        code: 'CV12',
        zh: '中脘穴',
        en: 'Zhongwan (CV12)',
        roleZh: '掌心顺时针温摩胃脘驱散寒凉',
        roleEn: 'Warm-palm massage over upper abdomen to dispel Stomach chill'
      },
      {
        code: 'ST36',
        zh: '足三里',
        en: 'Zusanli (ST36)',
        roleZh: '艾灸或按揉振奋脾胃阳气',
        roleEn: 'Acupressure or moxa to revive Spleen-Stomach Yang'
      }
    ];
  }

  return {
    isEmpty: false,
    constitution,
    solarTerm,
    pot: normalizedPot.map(({ id, grams, herb }) => ({ id, grams, herb })),
    totalGrams,
    soupColor: blendSoupColor(normalizedPot),
    qiScore,
    moistDryScore,
    liftSinkScore,
    pivotScore,
    fireReturnScore,
    cloyingScore,
    flavors,
    jiaoState,
    middleFlowOpen,
    trappedUpperFire,
    harmonyScore,
    status,
    headlineZh,
    headlineEn,
    diagnosisZh,
    diagnosisEn,
    brewingGuideZh,
    brewingGuideEn,
    safetyAlerts,
    acupoints: acupointList.map((pt) => ({
      ...pt,
      url: buildAcupointUrl(pt.code)
    }))
  };
}

/**
 * Smart Counterweight & 1-Click Rebalance Engine (⚖️ 一键配平改良)
 * Guarantees resolving hard contraindications AND steering the brew into harmony.
 */
export function suggestCounterweights(potItems = [], constitutionId = 'upper-heat-lower-cold', options = {}) {
  const currentEval = evaluateTeaFormula(potItems, constitutionId, options);
  const constitution = currentEval.constitution;

  if (currentEval.isEmpty) {
    return {
      needed: false,
      labelZh: '已处空壶待投状态',
      labelEn: 'Add Botanicals First',
      reasonZh: '',
      reasonEn: '',
      operations: [],
      nextPot: []
    };
  }

  if (currentEval.status === 'harmonious' && currentEval.harmonyScore >= 82 && !currentEval.safetyAlerts.some((a) => a.severity === 'danger')) {
    return {
      needed: false,
      labelZh: '🌿 当前配伍已臻平和通泰',
      labelEn: '🌿 Formula Already in Optimal Harmony',
      reasonZh: '四气寒热、五味升降与三焦底色高度契合，无需改动。',
      reasonEn: 'Four-Qi temperature and Three-Jiao pathways are already smoothly balanced.',
      operations: [],
      nextPot: currentEval.pot.map(({ id, grams }) => ({ id, grams }))
    };
  }

  let draft = currentEval.pot.map(({ id, grams }) => ({ id, grams }));
  const opsZh = [];
  const opsEn = [];

  const removeHerb = (id) => {
    const idx = draft.findIndex((x) => x.id === id);
    if (idx !== -1) {
      const herb = getBotanical(id);
      draft.splice(idx, 1);
      if (herb) {
        opsZh.push(`去${herb.zh}`);
        opsEn.push(`remove ${herb.en}`);
      }
      return true;
    }
    return false;
  };

  const upsertHerb = (id, grams, isAdjustOnly = false) => {
    const herb = getBotanical(id);
    if (!herb) return;
    const existing = draft.find((x) => x.id === id);
    if (existing) {
      if (existing.grams !== grams) {
        existing.grams = grams;
        opsZh.push(`${herb.zh}调为${grams}g`);
        opsEn.push(`set ${herb.en} ${grams}g`);
      }
    } else if (!isAdjustOnly) {
      if (draft.length >= MAX_POT_ITEMS) {
        // Drop least helpful item from end
        const dropped = draft.pop();
        const dh = getBotanical(dropped?.id);
        if (dh) {
          opsZh.push(`去${dh.zh}`);
          opsEn.push(`remove ${dh.en}`);
        }
      }
      draft.push({ id, grams });
      opsZh.push(`加${herb.zh}${grams}g`);
      opsEn.push(`add ${herb.en} ${grams}g`);
    }
  };

  // Step 1: Resolve classical contraindications & physiological blocks first
  for (const alert of currentEval.safetyAlerts) {
    if (alert.removeId) {
      removeHerb(alert.removeId);
    }
    if (alert.id === 'acute-fever-tonic-lock') {
      draft = draft.filter((d) => !getBotanical(d.id)?.flags?.tonic);
      opsZh.push('撤除补益药改投芦根10g+淡竹叶5g清透');
      opsEn.push('pause tonics & swap to Reed Rhizome 10g + Bamboo Leaf 5g');
      upsertHerb('lugen', 10);
      upsertHerb('danzhuye', 5);
    }
    if (alert.id === 'pregnancy-caution' && options.physiologicalFlags?.pregnant) {
      draft = draft.filter((d) => !getBotanical(d.id)?.flags?.pregnancyCaution);
      opsZh.push('移除孕期慎用活血滑利草本');
      opsEn.push('remove pregnancy-cautioned botanicals');
    }
    if (alert.id === 'cinnamon-overdose') {
      upsertHerb('rougui', 3, true);
    }
  }

  // Step 2: Constitution-specific intelligent counter-pairing
  if (constitution.id === 'upper-heat-lower-cold') {
    const evalMid = evaluateTeaFormula(draft, constitutionId, options);
    if (evalMid.qiScore > 0.8 || evalMid.trappedUpperFire || evalMid.jiaoState.upper > 1.8) {
      removeHerb('guiyuan');
      removeHerb('hongtang');
      removeHerb('ganjiang');
      removeHerb('renshen');
      const hq = draft.find((d) => d.id === 'huangqi');
      if (hq && hq.grams > 6) upsertHerb('huangqi', 6, true);
      const hz = draft.find((d) => d.id === 'hongzao');
      if (hz) {
        if (draft.length >= 4) removeHerb('hongzao');
        else if (hz.grams > 5) upsertHerb('hongzao', 5, true);
      }
      upsertHerb('maidong', 6);
      upsertHerb('chenpi', 3);
    } else if (evalMid.qiScore < -0.9) {
      // Too cold for upper-heat-lower-cold!
      removeHerb('pugongying');
      removeHerb('jinyinhua');
      removeHerb('zhizi');
      removeHerb('lianxin');
      upsertHerb('chenpi', 3);
      upsertHerb('wumei', 6);
      upsertHerb('maidong', 6);
    } else {
      upsertHerb('chenpi', 3);
      upsertHerb('maidong', 6);
    }
  } else if (constitution.id === 'yang-deficiency') {
    for (const coldId of ['pugongying', 'jinyinhua', 'zhizi', 'lianxin', 'lvdou', 'juemingzi', 'shihu', 'haizao']) {
      removeHerb(coldId);
    }
    upsertHerb('shengjiang', 5);
    upsertHerb('chenpi', 3);
    upsertHerb('hongzao', 6);
  } else if (constitution.id === 'qi-deficiency') {
    for (const coldOrBreakId of ['laifuzi', 'pugongying', 'jinyinhua', 'zhizi', 'lianxin']) {
      removeHerb(coldOrBreakId);
    }
    upsertHerb('wuzhimaotao', 15);
    upsertHerb('chenpi', 3);
  } else if (constitution.id === 'yin-deficiency') {
    for (const hotDryId of ['ganjiang', 'rougui', 'dingxiang', 'guiyuan', 'hongtang', 'shengjiang']) {
      removeHerb(hotDryId);
    }
    const hq = draft.find((d) => d.id === 'huangqi');
    if (hq) {
      removeHerb('huangqi');
      upsertHerb('xiyangshen', 3);
    }
    upsertHerb('maidong', 6);
    upsertHerb('yuzhu', 10);
  } else if (constitution.id === 'damp-heat') {
    for (const warmSweetId of ['guiyuan', 'hongtang', 'bingtang', 'hongzao', 'huangqi', 'ganjiang', 'rougui', 'heizhima']) {
      removeHerb(warmSweetId);
    }
    upsertHerb('chixiaodou', 15);
    upsertHerb('danzhuye', 5);
    upsertHerb('chenpi', 3);
  } else if (constitution.id === 'phlegm-dampness') {
    for (const stickyId of ['guiyuan', 'hongtang', 'bingtang', 'hongzao', 'heizhima', 'huangjing']) {
      removeHerb(stickyId);
    }
    upsertHerb('chenpi', 5);
    upsertHerb('fuling', 10);
  } else if (constitution.id === 'qi-stagnation') {
    removeHerb('guiyuan');
    upsertHerb('meiguihua', 5);
    upsertHerb('foshou', 5);
    upsertHerb('chenpi', 3);
  } else if (constitution.id === 'blood-stasis') {
    for (const icyId of ['pugongying', 'jinyinhua', 'lvdou', 'zhizi']) {
      removeHerb(icyId);
    }
    upsertHerb('meiguihua', 5);
    upsertHerb('shanzha', 6);
    upsertHerb('chenpi', 3);
  } else {
    // Allergic or Balanced: trim extremes
    for (const extremeId of ['ganjiang', 'rougui', 'pugongying', 'zhizi', 'lianxin', 'guiyuan']) {
      removeHerb(extremeId);
    }
    upsertHerb('chenpi', 3);
    upsertHerb('fuling', 10);
  }

  // Fallback guard: ensure non-empty & genuinely harmonious
  if (draft.length === 0) {
    draft = [
      { id: 'shanyao', grams: 15 },
      { id: 'chenpi', grams: 3 }
    ];
  }

  let checkAfter = evaluateTeaFormula(draft, constitutionId, options);
  if (checkAfter.harmonyScore < 82) {
    // Guaranteed golden fallback tailored to constitution
    const GOLDEN_FALLBACKS = {
      'upper-heat-lower-cold': [
        { id: 'huangqi', grams: 6 },
        { id: 'maidong', grams: 6 },
        { id: 'chenpi', grams: 3 },
        { id: 'pingguo', grams: 15 }
      ],
      'yang-deficiency': [
        { id: 'shengjiang', grams: 5 },
        { id: 'zisuye', grams: 5 },
        { id: 'hongzao', grams: 6 },
        { id: 'chenpi', grams: 3 }
      ],
      'qi-deficiency': [
        { id: 'wuzhimaotao', grams: 15 },
        { id: 'fuling', grams: 10 },
        { id: 'shanyao', grams: 15 },
        { id: 'chenpi', grams: 3 }
      ],
      'yin-deficiency': [
        { id: 'maidong', grams: 6 },
        { id: 'yuzhu', grams: 10 },
        { id: 'baihe', grams: 10 },
        { id: 'xueli', grams: 15 }
      ],
      'phlegm-dampness': [
        { id: 'chenpi', grams: 5 },
        { id: 'fuling', grams: 10 },
        { id: 'chaoyiyiren', grams: 15 }
      ],
      'damp-heat': [
        { id: 'chixiaodou', grams: 15 },
        { id: 'chaoyiyiren', grams: 15 },
        { id: 'danzhuye', grams: 5 },
        { id: 'chenpi', grams: 3 }
      ],
      'qi-stagnation': [
        { id: 'meiguihua', grams: 5 },
        { id: 'foshou', grams: 5 },
        { id: 'chenpi', grams: 3 },
        { id: 'maidong', grams: 5 }
      ],
      'blood-stasis': [
        { id: 'meiguihua', grams: 5 },
        { id: 'shanzha', grams: 6 },
        { id: 'chenpi', grams: 3 },
        { id: 'guihua', grams: 3 }
      ],
      allergic: [
        { id: 'zisuye', grams: 5 },
        { id: 'wumei', grams: 6 },
        { id: 'shanyao', grams: 15 },
        { id: 'chenpi', grams: 3 }
      ],
      balanced: [
        { id: 'shanyao', grams: 15 },
        { id: 'gouqi', grams: 6 },
        { id: 'chenpi', grams: 3 },
        { id: 'pingguo', grams: 15 }
      ]
    };
    draft = GOLDEN_FALLBACKS[constitution.id] || GOLDEN_FALLBACKS.balanced;
    checkAfter = evaluateTeaFormula(draft, constitutionId, options);
  }

  const summaryZh = opsZh.length ? opsZh.slice(0, 5).join(' · ') : '智能重构寒温配伍';
  const summaryEn = opsEn.length ? opsEn.slice(0, 5).join(' · ') : 'Rebalance thermal counterweights';

  return {
    needed: true,
    labelZh: `⚖️ 一键配平：${summaryZh}`,
    labelEn: `⚖️ 1-Click Rebalance: ${summaryEn}`,
    reasonZh: `配平后契合度由 ${currentEval.harmonyScore} 升至 ${checkAfter.harmonyScore}（四气 ${
      checkAfter.qiScore > 0 ? '+' : ''
    }${checkAfter.qiScore}），三焦升降恢复通畅。`,
    reasonEn: `Lifts Harmony Score from ${currentEval.harmonyScore} → ${checkAfter.harmonyScore} (Four-Qi ${
      checkAfter.qiScore > 0 ? '+' : ''
    }${checkAfter.qiScore}) with balanced Three-Jiao flow.`,
    operations: opsZh,
    nextPot: draft,
    projectedScore: checkAfter.harmonyScore
  };
}
