import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ACUPOINT_ATLAS_BASE,
  BOTANICALS,
  CONSTITUTIONS,
  SOLAR_TERMS,
  TEA_PAIRING_QUIZZES,
  TEA_PRESETS,
  botanicals,
  constitutions,
  evaluateBrewingExtraction,
  evaluateSafetyAlerts,
  evaluateTeaFormula,
  getBotanical,
  getHerbExtractionProfile,
  getPreset,
  parsePotParam,
  presets,
  resolveCurrentSolarTerm,
  scoreQuickConstitutionCheck,
  searchBotanicals,
  serializePotParam,
  solarTerms,
  suggestCounterweights
} from '../src/data/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('Dataset completeness: 60+ bilingual botanicals, 9+1 constitutions, 12 presets, 24 solar terms', async () => {
  assert.ok(BOTANICALS.length >= 60, `Expected >= 60 botanicals, got ${BOTANICALS.length}`);
  assert.equal(botanicals.length, BOTANICALS.length);
  assert.equal(CONSTITUTIONS.length, 10);
  assert.equal(constitutions.length, 10);
  assert.equal(TEA_PRESETS.length, 12);
  assert.equal(presets.length, 12);
  assert.equal(SOLAR_TERMS.length, 24);
  assert.equal(solarTerms.length, 24);

  const ids = new Set();
  for (const b of BOTANICALS) {
    assert.ok(!ids.has(b.id), `Duplicate botanical id: ${b.id}`);
    ids.add(b.id);
    assert.ok(b.zh && b.en && b.latin && b.pinyin, `Missing bilingual fields on ${b.id}`);
    assert.ok(b.qiScore >= -5 && b.qiScore <= 5, `qiScore out of range on ${b.id}`);
    assert.ok(b.soupColor.startsWith('#'), `Missing soupColor on ${b.id}`);
  }

  // Verify compiled JSON matches
  const jsonRaw = await readFile(path.join(rootDir, 'data/herbal-tea-compass.json'), 'utf8');
  const dataJson = JSON.parse(jsonRaw);
  assert.equal(dataJson.counts.botanicals, BOTANICALS.length);
  assert.equal(dataJson.counts.presets, 12);
});

test('Bilingual lookup & searchBotanicals filter correctly', () => {
  assert.equal(getBotanical('黄芪')?.id, 'huangqi');
  assert.equal(getBotanical('Ophiopogon Tuber')?.id, 'maidong');
  assert.equal(getBotanical('Pericarpium Citri Reticulatae')?.id, 'chenpi');

  const warmResults = searchBotanicals('', 'warm');
  assert.ok(warmResults.length > 10);
  assert.ok(warmResults.every((b) => b.qiScore >= 0.6));

  const nightOwlSearch = searchBotanicals('熬夜');
  assert.ok(nightOwlSearch.some((b) => b.id === 'juhua' || b.id === 'shihu' || b.id === 'wumei'));
});

test('24 Solar Terms calendar resolver maps dates accurately including Major Snow (Daxue)', () => {
  const daxue = resolveCurrentSolarTerm(new Date(2026, 11, 7)); // Dec 7
  assert.equal(daxue.id, 'daxue');
  assert.equal(daxue.zh, '大雪');

  const dongzhi = resolveCurrentSolarTerm(new Date(2026, 11, 25)); // Dec 25
  assert.equal(dongzhi.id, 'dongzhi');

  const earlyJan = resolveCurrentSolarTerm(new Date(2026, 0, 2)); // Jan 2 -> still Dongzhi
  assert.equal(earlyJan.id, 'dongzhi');

  const xiazhi = resolveCurrentSolarTerm(new Date(2026, 5, 22)); // Jun 22
  assert.equal(xiazhi.id, 'xiazhi');
});

test('Upper-Heat Lower-Cold + Viral Astragalus-Jujube-Longan triggers Fire Trap & 1-Click Rebalance restores harmony', () => {
  const rawBrew = [
    { id: 'huangqi', grams: 10 },
    { id: 'hongzao', grams: 10 },
    { id: 'guiyuan', grams: 8 }
  ];

  const before = evaluateTeaFormula(rawBrew, 'upper-heat-lower-cold');
  assert.equal(before.status, 'fire-trap');
  assert.equal(before.trappedUpperFire, true);
  assert.ok(before.harmonyScore < 60, `Expected low harmony score on fire trap, got ${before.harmonyScore}`);

  const fix = suggestCounterweights(rawBrew, 'upper-heat-lower-cold');
  assert.equal(fix.needed, true);
  assert.ok(fix.nextPot.some((p) => p.id === 'maidong'), 'Expected Ophiopogon counterweight');
  assert.ok(fix.nextPot.some((p) => p.id === 'chenpi'), 'Expected Aged Tangerine Peel pivot');
  assert.ok(!fix.nextPot.some((p) => p.id === 'guiyuan'), 'Expected Longan to be removed');

  const after = evaluateTeaFormula(fix.nextPot, 'upper-heat-lower-cold');
  assert.equal(after.status, 'harmonious');
  assert.ok(after.harmonyScore >= 82, `Expected balanced score >= 82, got ${after.harmonyScore}`);
  assert.equal(after.middleFlowOpen, true);
});

test('Smart Rebalance heals mismatched brews across all 10 constitutions', () => {
  const mismatchBrew = [
    { id: 'guiyuan', grams: 10 },
    { id: 'hongtang', grams: 10 },
    { id: 'ganjiang', grams: 6 }
  ];
  for (const c of CONSTITUTIONS) {
    const suggestion = suggestCounterweights(mismatchBrew, c.id);
    const resulting = evaluateTeaFormula(suggestion.nextPot, c.id);
    assert.ok(
      resulting.harmonyScore >= 82,
      `Constitution ${c.id} rebalanced score was ${resulting.harmonyScore}`
    );
  }
});

test('Classical Contraindication & Physiological Safety Engine detects 18-Ban, 19-Fear, Fever, Pregnancy & GI', () => {
  // 18-Incompatibilities: Gancao + Haizao
  const shibafan = evaluateTeaFormula(
    [
      { id: 'gancao', grams: 5 },
      { id: 'haizao', grams: 6 }
    ],
    'phlegm-dampness'
  );
  assert.equal(shibafan.status, 'danger');
  assert.ok(shibafan.safetyAlerts.some((a) => a.id === 'shibafan-gancao-haizao'));

  // 19-Antagonisms: Dingxiang + Yujin
  const shijiuwei = evaluateSafetyAlerts([
    { id: 'dingxiang', grams: 3 },
    { id: 'yujin', grams: 5 }
  ]);
  assert.ok(shijiuwei.some((a) => a.id === 'shijiuwei-dingxiang-yujin' && a.severity === 'danger'));

  // Ginseng + Radish Seed Qi-clash
  const qiClash = evaluateSafetyAlerts([
    { id: 'renshen', grams: 3 },
    { id: 'laifuzi', grams: 6 }
  ]);
  assert.ok(qiClash.some((a) => a.category === 'qi-clash'));

  // Acute fever + Astragalus tonic lock
  const feverAlert = evaluateSafetyAlerts([{ id: 'huangqi', grams: 10 }], {
    acuteColdFever: true
  });
  assert.ok(feverAlert.some((a) => a.id === 'acute-fever-tonic-lock' && a.severity === 'danger'));

  // Pregnancy + Safflower / Job's Tears
  const pregAlert = evaluateSafetyAlerts([{ id: 'honghua', grams: 3 }], { pregnant: true });
  assert.ok(pregAlert.some((a) => a.id === 'pregnancy-caution' && a.severity === 'danger'));

  // High Blood Sugar + Jujube + Brown Sugar
  const sugarAlert = evaluateSafetyAlerts(
    [
      { id: 'hongzao', grams: 10 },
      { id: 'hongtang', grams: 10 }
    ],
    { highBloodSugar: true }
  );
  assert.ok(sugarAlert.some((a) => a.id === 'high-gi-sugar' && a.severity === 'danger'));
});

test('URL pot param parser, serializer, presets, quick check & GuanXue deep links', () => {
  const raw = 'huangqi:10,maidong:6,pingguo:15,unknown:99';
  const parsed = parsePotParam(raw);
  assert.equal(parsed.length, 3);
  assert.equal(serializePotParam(parsed), 'huangqi:10,maidong:6,pingguo:15');

  // All 12 presets contain valid botanical IDs
  for (const preset of TEA_PRESETS) {
    assert.ok(getPreset(preset.id));
    for (const item of preset.pot) {
      assert.ok(getBotanical(item.id), `Preset ${preset.id} references missing herb ${item.id}`);
    }
  }

  // Quick 30s tongue/symptom check identifies Upper-Heat Lower-Cold on [0, 0, 0]
  const check = scoreQuickConstitutionCheck([0, 0, 0]);
  assert.equal(check.primary.id, 'upper-heat-lower-cold');

  // GuanXue deep links point to https://aicuc.github.io/3d-acupoint-atlas/?point=...
  const ev = evaluateTeaFormula([{ id: 'maidong', grams: 6 }], 'upper-heat-lower-cold');
  assert.equal(ev.acupoints.length, 2);
  assert.ok(ev.acupoints[0].url.startsWith(`${ACUPOINT_ATLAS_BASE}?point=`));

  // Blind-test quizzes each have exactly one correct option
  assert.ok(TEA_PAIRING_QUIZZES.length >= 4);
  for (const qz of TEA_PAIRING_QUIZZES) {
    assert.equal(qz.options.filter((o) => o.correct).length, 1);
  }
});

test('v1.2.0 Brewing Flame & Simmer Extraction Physics (3 min <-> 45 min) + Counterweight Diff Chips', () => {
  assert.equal(getHerbExtractionProfile('bohe'), 'volatile');
  assert.equal(getHerbExtractionProfile('huangqi'), 'dense');
  assert.equal(getHerbExtractionProfile('chenpi'), 'medium');

  const mixedPot = [
    { id: 'huangqi', grams: 10 },
    { id: 'bohe', grams: 3 },
    { id: 'meiguihua', grams: 5 }
  ];

  // Quick 5-min steep: volatile aroma at 100%, dense root under-extracted
  const quickSteep = evaluateBrewingExtraction(mixedPot, 5);
  assert.equal(quickSteep.fireMode.id, 'steep');
  assert.equal(quickSteep.volatileWarning, false);
  assert.equal(quickSteep.underbrewWarning, true);
  assert.ok(quickSteep.soupRichness < 0.4);

  // Long 35-min decoction: triggers volatile oil loss warning on Peppermint & Rose, while Astragalus reaches >90%
  const longSimmer = evaluateBrewingExtraction(mixedPot, 35);
  assert.equal(longSimmer.fireMode.id, 'decoct');
  assert.equal(longSimmer.volatileWarning, true);
  assert.ok(longSimmer.bannerZh.includes('挥发油散失'));
  const hqItem = longSimmer.items.find((i) => i.id === 'huangqi');
  const boheItem = longSimmer.items.find((i) => i.id === 'bohe');
  assert.ok(hqItem.extractionPct >= 90);
  assert.equal(boheItem.status, 'overboiled');
  assert.ok(longSimmer.soupRichness > 0.8);

  // Counterweight structured diff chips & seasonal sweet-spot shift
  const suggestion = suggestCounterweights(
    [
      { id: 'huangqi', grams: 10 },
      { id: 'hongzao', grams: 10 },
      { id: 'guiyuan', grams: 8 }
    ],
    'upper-heat-lower-cold'
  );
  assert.ok(Array.isArray(suggestion.chips) && suggestion.chips.length >= 3);
  assert.ok(suggestion.chips.some((c) => c.type === 'remove' && c.id === 'guiyuan'));
  assert.ok(suggestion.chips.some((c) => c.type === 'add' && c.id === 'maidong'));

  const summerEval = evaluateTeaFormula([{ id: 'maidong', grams: 6 }], 'balanced', {
    solarTermId: 'xiazhi',
    brewMinutes: 15
  });
  const winterEval = evaluateTeaFormula([{ id: 'maidong', grams: 6 }], 'balanced', {
    solarTermId: 'daxue',
    brewMinutes: 30
  });
  assert.ok(winterEval.effectiveIdealQiRange[0] > summerEval.effectiveIdealQiRange[0]);
  assert.ok(winterEval.brewing.soupRichness > summerEval.brewing.soupRichness);
});
