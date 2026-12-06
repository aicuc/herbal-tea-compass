/**
 * GuanCao (观草) — Classical Contraindication & Physiological Safety Engine
 * Covers: 十八反 (18 Incompatibilities), 十九畏 (19 Antagonisms), 参莱破气相恶,
 * 外感发烧闭门留寇, 孕期禁忌/慎用, 高糖 GI 升糖预警 & 苦寒伤胃过量排查.
 */

import { getBotanical } from './botanicals.js';

export const CLASSICAL_PAIR_CONFLICTS = [
  {
    id: 'shibafan-gancao-haizao',
    type: 'shibafan',
    severity: 'danger',
    pair: ['gancao', 'haizao'],
    badgeZh: '⛔ 十八反红线禁忌',
    badgeEn: '⛔ 18-Incompatibilities Red Alert',
    titleZh: '甘草 × 海藻：藻戟遂芫俱战草（严禁同壶）',
    titleEn: 'Licorice × Sargassum Seaweed: Strictly Forbidden Classical Pair',
    detailZh:
      '《本草纲目》与《中国药典》明确收载【十八反】：「甘草反甘遂、京大戟、海藻、芫花」，同煮可能产生毒性或激烈不良反应，严禁同投！',
    detailEn:
      'Listed in the Pharmacopoeia under the “Eighteen Incompatibilities”: Licorice Root must NEVER be brewed together with Sargassum seaweed.',
    removeId: 'haizao'
  },
  {
    id: 'shijiuwei-dingxiang-yujin',
    type: 'shijiuwei',
    severity: 'danger',
    pair: ['dingxiang', 'yujin'],
    badgeZh: '⛔ 十九畏配伍禁忌',
    badgeEn: '⛔ 19-Antagonisms Red Alert',
    titleZh: '丁香 × 郁金：丁香莫与郁金见（十九畏禁忌）',
    titleEn: 'Clove × Curcuma (Yujin): Classical Nineteen Antagonisms Conflict',
    detailZh:
      '《十九畏》歌诀：「丁香莫与郁金见」，一温降一寒散，性味相激且药典列为配伍禁忌，请移除其一。',
    detailEn:
      'Classical “Nineteen Antagonisms” rule: Clove bud and Curcuma root are pharmacologically incompatible and should not be brewed together.',
    removeId: 'yujin'
  },
  {
    id: 'xiangwu-renshen-laifuzi',
    type: 'qi-clash',
    severity: 'warning',
    pair: ['renshen', 'laifuzi'],
    badgeZh: '⚠️ 补泻相冲（参莱相恶）',
    badgeEn: '⚠️ Qi-Tonic vs Qi-Breaker Clash',
    titleZh: '人参 × 莱菔子：莱菔子破气下泄，抵消人参补气之力',
    titleEn: 'Asian Ginseng × Radish Seed: Radish Seed Disperses Supplemented Qi',
    detailZh:
      '人参大补元气，莱菔子专司破气消胀；若非食积气滞实证需消补兼施，日常养生茶同煮会令补气效果大打折扣。',
    detailEn:
      'Radish seed strongly descends and disperses Qi, canceling out Ginseng’s Qi-tonifying effect unless intentionally prescribed for food stagnation.',
    removeId: 'laifuzi'
  },
  {
    id: 'xiangwu-xiyangshen-laifuzi',
    type: 'qi-clash',
    severity: 'warning',
    pair: ['xiyangshen', 'laifuzi'],
    badgeZh: '⚠️ 补泻相冲提示',
    badgeEn: '⚠️ Tonic Efficiency Clash',
    titleZh: '西洋参 × 莱菔子：一补一破，气阴难固',
    titleEn: 'American Ginseng × Radish Seed: Opposing Qi Vectors',
    detailZh:
      '西洋参清补气阴，莱菔子辛降破气；建议错开饮用或改用温和理气的陈皮 3g 代替莱菔子。',
    detailEn:
      'Swap Radish Seed for 3g Aged Tangerine Peel so Qi circulates gently without stripping American Ginseng’s tonic benefit.',
    removeId: 'laifuzi'
  },
  {
    id: 'xiangwu-dangshen-laifuzi',
    type: 'qi-clash',
    severity: 'warning',
    pair: ['dangshen', 'laifuzi'],
    badgeZh: '⚠️ 补泻相抵提示',
    badgeEn: '⚠️ Codonopsis × Radish Seed Clash',
    titleZh: '党参 × 莱菔子：破气泄补，建议以陈皮代莱菔子',
    titleEn: 'Codonopsis × Radish Seed: Replace Radish Seed with Tangerine Peel',
    detailZh:
      '党参健脾益肺，同投莱菔子易泄耗脾肺正气；若防胀气，佐陈皮或佛手更佳。',
    detailEn:
      'Use Tangerine Peel or Bergamot Citron instead of Radish Seed when pairing with Codonopsis.',
    removeId: 'laifuzi'
  }
];

export function evaluateSafetyAlerts(potItems = [], physiologicalFlags = {}) {
  const alerts = [];
  const resolved = potItems
    .map((entry) => ({
      ...entry,
      herb: getBotanical(entry.id)
    }))
    .filter((entry) => entry.herb && entry.grams > 0);

  const idSet = new Set(resolved.map((r) => r.herb.id));

  // 1. Classical 十八反 / 十九畏 / 相恶 pair conflicts
  for (const rule of CLASSICAL_PAIR_CONFLICTS) {
    if (rule.pair.every((id) => idSet.has(id))) {
      alerts.push({
        id: rule.id,
        category: rule.type,
        severity: rule.severity,
        badgeZh: rule.badgeZh,
        badgeEn: rule.badgeEn,
        titleZh: rule.titleZh,
        titleEn: rule.titleEn,
        detailZh: rule.detailZh,
        detailEn: rule.detailEn,
        removeId: rule.removeId
      });
    }
  }

  // 2. Acute Cold / Fever "闭门留寇" check
  const tonics = resolved.filter((r) => r.herb.flags?.tonic);
  if (tonics.length > 0) {
    const namesZh = tonics.map((t) => t.herb.zh).join('、');
    const namesEn = tonics.map((t) => t.herb.en).join(', ');
    if (physiologicalFlags.acuteColdFever) {
      alerts.push({
        id: 'acute-fever-tonic-lock',
        category: 'acute-fever',
        severity: 'danger',
        badgeZh: '🌡️ 外感发烧禁用滋补',
        badgeEn: '🌡️ Acute Fever / Cold Alert',
        titleZh: `正处感冒发烧咽痛期，禁饮【${namesZh}】防「闭门留寇」！`,
        titleEn: `Active Cold/Fever: Pause Tonics (${namesEn}) to Avoid Trapping Pathogens`,
        detailZh:
          '外感风寒或风热发烧未清时，服用黄芪、人参、党参、红枣、桂圆等补益药会敛邪入里，导致高热难退或咳嗽迁延；请待感冒痊愈后再饮。',
        detailEn:
          'Taking Qi/Blood tonics during an acute cold or fever “locks the pathogen inside” (Bimen Liukou), prolonging sore throat and cough.'
      });
    } else {
      alerts.push({
        id: 'tonic-cold-reminder',
        category: 'acute-fever-note',
        severity: 'info',
        badgeZh: '📌 外感停饮提示',
        badgeEn: '📌 Pause During Colds',
        titleZh: `方含补益本草（${namesZh}）：若遇急性感冒发烧咽剧痛请暂停饮用`,
        titleEn: `Contains Tonics (${namesEn}): Pause if You Catch an Acute Cold or Fever`,
        detailZh: '中医忌「外感未清而早补」，平日气虚调养可安心饮用，偶遇外感发热停饮数日即可。',
        detailEn: 'Safe for constitutional nourishment, but pause briefly during acute viral colds or fevers.'
      });
    }
  }

  // 3. Pregnancy cautions
  const pregAvoid = resolved.filter((r) => r.herb.flags?.pregnancyCaution === 'avoid');
  const pregCaution = resolved.filter((r) => r.herb.flags?.pregnancyCaution === 'caution');
  if (pregAvoid.length > 0 || (physiologicalFlags.pregnant && pregCaution.length > 0)) {
    const combined = [...pregAvoid, ...pregCaution];
    const namesZh = combined.map((t) => t.herb.zh).join('、');
    const namesEn = combined.map((t) => t.herb.en).join(', ');
    const isHard = pregAvoid.length > 0 || physiologicalFlags.pregnant;
    alerts.push({
      id: 'pregnancy-caution',
      category: 'pregnancy',
      severity: isHard && physiologicalFlags.pregnant ? 'danger' : 'warning',
      badgeZh: '🤰 孕期/备孕安全提示',
      badgeEn: '🤰 Pregnancy Safety Notice',
      titleZh: `含活血滑利或温通成分（${namesZh}），孕期及经量过多者慎用/忌用`,
      titleEn: `Pregnancy Caution for Blood-Moving / Draining Botanicals (${namesEn})`,
      detailZh:
        '红花、桃仁、薏苡仁、肉桂及大量山楂玫瑰花具活血通经或滑利下行之性，孕妇忌服或须遵医嘱。',
      detailEn:
        'Safflower, Peach Kernel, Job’s Tears, Cinnamon, and heavy Hawthorn/Rose move blood or downward Qi and should be avoided in pregnancy.'
    });
  }

  // 4. Glycemic / High-Sugar GI caution
  const totalGiScore = resolved.reduce((acc, r) => acc + (r.herb.giLoad || 0) * (r.grams / 8), 0);
  const sugaryHerbs = resolved.filter((r) => (r.herb.giLoad || 0) >= 2);
  if (totalGiScore >= 3.2 || (physiologicalFlags.highBloodSugar && sugaryHerbs.length > 0)) {
    const namesZh = sugaryHerbs.map((t) => `${t.herb.zh}${t.grams}g`).join(' + ');
    const namesEn = sugaryHerbs.map((t) => `${t.herb.en} ${t.grams}g`).join(' + ');
    alerts.push({
      id: 'high-gi-sugar',
      category: 'glycemic',
      severity: physiologicalFlags.highBloodSugar ? 'danger' : 'warning',
      badgeZh: '🩸 升糖与痰湿甜腻提示',
      badgeEn: '🩸 Glycemic & Sweet-Damp Load',
      titleZh: `甜润果糖负荷偏高（${namesZh || '高甜配料'}），控糖及易长痘人群宜减量`,
      titleEn: `Elevated Natural Sugar Load (${namesEn || 'Sweetened Brew'}) — Trim for Blood Sugar / Acne`,
      detailZh:
        '红枣、桂圆、红糖、老冰糖煮水后游离糖吸收快，高血糖/胰岛素抵抗人群宜去糖或改用零升糖罗汉果 3g。',
      detailEn:
        'Simmered Jujube, Longan, Brown Sugar, and Rock Sugar spike glycemic load quickly; reduce grams or swap for zero-GI Monk Fruit.'
    });
  }

  // 5. Cinnamon / Potent hot spice overdose check
  const rouguiItem = resolved.find((r) => r.herb.id === 'rougui');
  if (rouguiItem && rouguiItem.grams >= 8) {
    alerts.push({
      id: 'cinnamon-overdose',
      category: 'dosage',
      severity: 'warning',
      badgeZh: '🔥 辛热剂量过高',
      badgeEn: '🔥 High Hot-Spice Dosage',
      titleZh: `肉桂当前投量 ${rouguiItem.grams}g 偏大，养生代茶宜控制在 1.5–3g`,
      titleEn: `Cinnamon Bark at ${rouguiItem.grams}g Is Heavy — Keep Tea Dose to 1.5–3g`,
      detailZh: '引火归元仅需少佐肉桂 1.5–3g 后下焖泡；超过 6g 辛热燥烈易伤阴动血、咽痛口干。',
      detailEn: 'Guiding floating fire back to Kidney Yang only takes 1.5–3g of Cinnamon; larger doses scorch fluids.'
    });
  }

  return alerts;
}
