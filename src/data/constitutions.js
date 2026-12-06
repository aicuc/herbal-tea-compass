/**
 * GuanCao (观草) — 9 + 1 Oriental Constitutions & 30-Second Quick Tongue/Symptom Check
 * Includes deep links to sister project GuanXue (3d-acupoint-atlas).
 */

export const ACUPOINT_ATLAS_BASE = 'https://aicuc.github.io/3d-acupoint-atlas/';

export function buildAcupointUrl(code) {
  return `${ACUPOINT_ATLAS_BASE}?point=${encodeURIComponent(code)}`;
}

export const CONSTITUTIONS = [
  {
    id: 'upper-heat-lower-cold',
    zh: '上热下寒质',
    shortZh: '上热下寒',
    en: 'Upper-Heat & Lower-Cold',
    badgeZh: '🔥❄️ 现代熬夜头号痛点',
    badgeEn: '🔥❄️ #1 Night-Owl Pattern',
    prevalenceNote: {
      zh: '久坐熬夜刷手机、吹空调喝冰饮人群最常见：头面咽喉虚火飘浮，中焦脾胃枢机淤堵，下焦腰腹双脚冰凉。',
      en: 'Classic modern night-owl & desk-worker pattern: floating heat in face/throat/acne trapped above a sluggish Middle Jiao and icy belly/feet.'
    },
    tongueSign: {
      zh: '舌尖边偏红或起刺，舌中苔厚微腻，舌根偏淡白',
      en: 'Reddish tongue tip/edges, slightly thick middle coating, pale root'
    },
    symptoms: {
      zh: ['反复长痘口腔溃疡咽干', '肚子怕冷或吃凉易泻', '手脚冰凉入睡难', '一喝黄芪红枣桂圆就上火'],
      en: ['Acne, dry throat, mouth ulcers', 'Cold belly & loose stools from iced drinks', 'Cold hands & feet with light sleep', 'Instant flare-up from viral Astragalus/Longan teas']
    },
    baselineJiao: { upper: 2.25, middle: -0.85, lower: -2.35 },
    dampness: 1.2,
    yinDeficit: 1.4,
    stagnation: 1.5,
    idealQiRange: [-0.9, 1.1],
    idealMoistRange: [-1.8, 1.2],
    needsPivot: true,
    pairingPrinciple: {
      zh: '清上 · 畅中 · 温下（忌纯温升腻补，宜陈皮/佛手通中焦，麦冬/乌梅敛上火，五指毛桃或微佐肉桂引火归元）',
      en: 'Cool Upper · Unblock Middle · Gently Anchor Lower (avoid pure warm-lifting tonics; pair Ophiopogon/Plum with Tangerine Peel pivot)'
    },
    acupoints: [
      {
        code: 'KI1',
        zh: '涌泉穴',
        en: 'Yongquan (KI1)',
        roleZh: '引上焦浮游虚火下行温足底',
        roleEn: 'Guides floating Upper-Jiao fire down to warm icy soles'
      },
      {
        code: 'CV12',
        zh: '中脘穴',
        en: 'Zhongwan (CV12)',
        roleZh: '斡旋中焦脾胃升降枢机',
        roleEn: 'Unblocks the Middle-Jiao Spleen-Stomach pivot'
      }
    ]
  },
  {
    id: 'qi-deficiency',
    zh: '气虚质',
    shortZh: '气虚质',
    en: 'Qi Deficiency',
    badgeZh: '💨 易累气短汗多',
    badgeEn: '💨 Low Energy & Short Breath',
    prevalenceNote: {
      zh: '元气不足、说话低微、动则出虚汗、容易反复感冒，脾肺气弱而无明显内热。',
      en: 'Low stamina, soft voice, spontaneous sweating on light exertion, and frequent colds without internal heat.'
    },
    tongueSign: {
      zh: '舌淡红胖嫩，边有明显齿痕，苔薄白',
      en: 'Pale-pink plump tongue with scalloped tooth marks, thin white coat'
    },
    symptoms: {
      zh: ['稍微活动就累气短', '舌边齿痕明显', '动则易出虚汗', '换季容易感冒'],
      en: ['Easily fatigued & short of breath', 'Scalloped tongue edges', 'Sweating easily', 'Catches colds frequently']
    },
    baselineJiao: { upper: -0.7, middle: -1.1, lower: -0.6 },
    dampness: 1.0,
    yinDeficit: 0.3,
    stagnation: 0.5,
    idealQiRange: [0.3, 2.5],
    idealMoistRange: [-1.2, 1.6],
    needsPivot: false,
    pairingPrinciple: {
      zh: '甘温益气 · 健脾固表（宜黄芪、党参、五指毛桃、怀山药，少佐陈皮防壅滞，忌莱菔子破气或苦寒泻火）',
      en: 'Gently tonify Lung-Spleen Qi (Astragalus, Codonopsis, Ficus Hirta, Yam + touch of Tangerine Peel; avoid bitter-cold or Qi-breaking herbs)'
    },
    acupoints: [
      {
        code: 'ST36',
        zh: '足三里',
        en: 'Zusanli (ST36)',
        roleZh: '培补后天脾胃生化之源',
        roleEn: 'Fortifies postnatal Spleen-Stomach Qi generation'
      },
      {
        code: 'CV6',
        zh: '气海穴',
        en: 'Qihai (CV6)',
        roleZh: '温培元气之海、提振精神',
        roleEn: 'Replenishes the Sea of Source Qi'
      }
    ]
  },
  {
    id: 'yang-deficiency',
    zh: '阳虚质',
    shortZh: '阳虚质',
    en: 'Yang Deficiency',
    badgeZh: '❄️ 畏寒手脚冰凉',
    badgeEn: '❄️ Deep Chill & Cold Limbs',
    prevalenceNote: {
      zh: '全身火力不足，一年四季手脚背脊发凉，吃一点生冷水果绿茶就胃痛腹泻，夜尿偏清长。',
      en: 'Systemic low warmth: cold hands, feet, and lower back year-round; raw fruit or green tea triggers stomach chill or loose stools.'
    },
    tongueSign: {
      zh: '舌质淡白胖嫩，舌面水滑津多',
      en: 'Pale, plump, wet glossy tongue'
    },
    symptoms: {
      zh: ['畏寒怕风喜热饮', '手脚腰膝常年冰凉', '吃凉物即腹痛便溏', '精神偏倦夜尿多'],
      en: ['Aversion to cold & craves hot drinks', 'Cold hands, feet, and knees', 'Loose stools after cold food', 'Clear frequent night urination']
    },
    baselineJiao: { upper: -1.1, middle: -2.1, lower: -2.6 },
    dampness: 1.3,
    yinDeficit: 0.0,
    stagnation: 0.6,
    idealQiRange: [1.2, 3.6],
    idealMoistRange: [-0.6, 2.5],
    needsPivot: false,
    pairingPrinciple: {
      zh: '温中助阳 · 散寒化饮（宜干姜、生姜、肉桂、桂圆、红枣、紫苏、桂花；严忌金银花、蒲公英、绿豆等苦寒冰镇饮）',
      en: 'Warm Yang & scatter cold (Ginger, Cinnamon, Perilla, Longan, Osmanthus; avoid cold-bitter teas like Dandelion or Honeysuckle)'
    },
    acupoints: [
      {
        code: 'CV4',
        zh: '关元穴',
        en: 'Guanyuan (CV4)',
        roleZh: '温补下元命门真阳',
        roleEn: 'Warms original Kidney-Mingmen Yang'
      },
      {
        code: 'GV4',
        zh: '命门穴',
        en: 'Mingmen (GV4)',
        roleZh: '振奋督脉阳气驱散腰背寒气',
        roleEn: 'Kindles Governing Vessel warmth across the lower back'
      }
    ]
  },
  {
    id: 'yin-deficiency',
    zh: '阴虚质',
    shortZh: '阴虚质',
    en: 'Yin Deficiency',
    badgeZh: '🔥 口干手足心热',
    badgeEn: '🔥 Dryness & Warm Palms',
    prevalenceNote: {
      zh: '体内津液阴血亏少，如同锅中缺水干烧：五心烦热、口燥咽干、皮肤干痒、失眠盗汗、大便偏干。',
      en: 'Depleted body fluids (“low water in the kettle”): warm palms/soles, dry mouth & eyes, night sweats, and dry stools.'
    },
    tongueSign: {
      zh: '舌质偏红瘦薄，少苔或有细裂纹，少津',
      en: 'Red, slender dry tongue with scant coating or fine cracks'
    },
    symptoms: {
      zh: ['手心脚心发热盗汗', '口干眼干咽喉燥', '舌红少苔大便偏干', '喝姜枣肉桂易流鼻血咽痛'],
      en: ['Warm palms/soles & night sweats', 'Dry mouth, throat, and eyes', 'Red scant-coated tongue & dry stools', 'Overheats quickly on ginger/cinnamon']
    },
    baselineJiao: { upper: 1.85, middle: 1.25, lower: 1.55 },
    dampness: 0.0,
    yinDeficit: 2.7,
    stagnation: 0.6,
    idealQiRange: [-2.8, 0.2],
    idealMoistRange: [-3.5, -0.8],
    needsPivot: false,
    pairingPrinciple: {
      zh: '甘寒滋阴 · 润燥生津（宜麦冬、玉竹、百合、石斛、桑葚、乌梅、西洋参、雪梨；忌干姜、肉桂、丁香等辛温燥烈）',
      en: 'Nourish Yin & generate fluids (Ophiopogon, Solomon’s Seal, Lily, Dendrobium, Mulberry, Pear; avoid hot-drying spices)'
    },
    acupoints: [
      {
        code: 'KI3',
        zh: '太溪穴',
        en: 'Taixi (KI3)',
        roleZh: '滋补肾水真阴以制虚火',
        roleEn: 'Replenishes Kidney Yin water to calm deficiency heat'
      },
      {
        code: 'SP6',
        zh: '三阴交',
        en: 'Sanyinjiao (SP6)',
        roleZh: '肝脾肾三阴同调、养血润燥',
        roleEn: 'Harmonizes Liver, Spleen, and Kidney Yin together'
      }
    ]
  },
  {
    id: 'phlegm-dampness',
    zh: '痰湿质',
    shortZh: '痰湿质',
    en: 'Phlegm-Dampness',
    badgeZh: '💧 困重油腻舌苔厚',
    badgeEn: '💧 Heavy Fog & Dampness',
    prevalenceNote: {
      zh: '脾失健运、水湿内停聚湿生痰：腹部松软肥满、头昏沉如裹湿巾、面部T区油亮、大便黏滞冲不净。',
      en: 'Sluggish Spleen water metabolism: heavy limbs, foggy head, oily skin, soft belly fullness, and sticky stools.'
    },
    tongueSign: {
      zh: '舌体胖大有齿痕，舌苔白厚腻滑',
      en: 'Plump scalloped tongue with thick white greasy coating'
    },
    symptoms: {
      zh: ['饭后犯困身重如裹', '舌苔白厚腻大便黏马桶', '面部油多胸口闷痰多', '喝甜腻红枣冰糖茶更胀闷'],
      en: ['Post-meal drowsiness & heavy body', 'Thick white coat & sticky stools', 'Oily T-zone & phlegm', 'Bloats after sweet jujube/rock-sugar drinks']
    },
    baselineJiao: { upper: -0.3, middle: -1.1, lower: -0.7 },
    dampness: 2.8,
    yinDeficit: 0.1,
    stagnation: 1.2,
    idealQiRange: [-0.5, 2.2],
    idealMoistRange: [0.8, 3.2],
    needsPivot: true,
    pairingPrinciple: {
      zh: '健脾燥湿 · 芳香醒脾（宜陈皮、茯苓、炒薏苡仁、五指毛桃、荷叶、广藿香；严忌红糖、老冰糖、桂圆、黑芝麻等甘腻助湿）',
      en: 'Strengthen Spleen & drain dampness (Tangerine Peel, Poria, Roasted Coix, Lotus Leaf, Ficus Hirta; avoid sugary cloying ingredients)'
    },
    acupoints: [
      {
        code: 'ST40',
        zh: '丰隆穴',
        en: 'Fenglong (ST40)',
        roleZh: '治痰第一要穴，化浊降脂祛湿',
        roleEn: 'Premier acupoint for transforming phlegm and turbidity'
      },
      {
        code: 'SP9',
        zh: '阴陵泉',
        en: 'Yinlingquan (SP9)',
        roleZh: '健脾利水渗湿通调水道',
        roleEn: 'Opens Spleen water passages to drain dampness'
      }
    ]
  },
  {
    id: 'damp-heat',
    zh: '湿热质',
    shortZh: '湿热质',
    en: 'Damp-Heat',
    badgeZh: '🌡️ 油痘口苦舌苔黄',
    badgeEn: '🌡️ Oily Acne & Bitter Mouth',
    prevalenceNote: {
      zh: '湿与热裹结难分（常因熬夜外卖烧烤奶茶）：满面油光红肿痘、口苦口臭、心烦倦怠、小便黄赤大便黏臭。',
      en: 'Entangled dampness and heat (late nights + spicy takeout/milk tea): inflamed oily acne, bitter taste, dark urine, sticky smelly stools.'
    },
    tongueSign: {
      zh: '舌质偏红，舌苔黄腻而厚',
      en: 'Reddish tongue with thick yellow greasy coating'
    },
    symptoms: {
      zh: ['脸背油光红肿大痘', '晨起口苦口干不想喝水', '舌苔黄厚腻小便偏黄', '一补黄芪红枣桂圆立刻爆痘'],
      en: ['Inflamed oily facial/back acne', 'Bitter sticky mouth in morning', 'Yellow greasy tongue coat', 'Breaks out immediately on warm-sweet tonics']
    },
    baselineJiao: { upper: 1.6, middle: 1.8, lower: 1.5 },
    dampness: 2.7,
    yinDeficit: 0.6,
    stagnation: 1.3,
    idealQiRange: [-2.8, -0.3],
    idealMoistRange: [0.6, 3.0],
    needsPivot: true,
    pairingPrinciple: {
      zh: '清热利湿 · 分消走泄（宜赤小豆、炒薏苡仁、淡竹叶、荷叶、菊花、绿豆、陈皮；忌温补及甘甜黏腻）',
      en: 'Clear heat & drain dampness cleanly (Adzuki, Roasted Coix, Bamboo Leaf, Lotus Leaf, Chrysanthemum; strictly avoid warm-sweet tonics)'
    },
    acupoints: [
      {
        code: 'LI11',
        zh: '曲池穴',
        en: 'Quchi (LI11)',
        roleZh: '清泻阳明湿热毒火、消炎祛痘',
        roleEn: 'Clears Yangming damp-heat and skin inflammation'
      },
      {
        code: 'SP9',
        zh: '阴陵泉',
        en: 'Yinlingquan (SP9)',
        roleZh: '分利脾经水湿使湿去热孤',
        roleEn: 'Drains Spleen dampness so trapped heat resolves'
      }
    ]
  },
  {
    id: 'qi-stagnation',
    zh: '气郁质',
    shortZh: '气郁质',
    en: 'Qi Stagnation',
    badgeZh: '🌿 压力叹气胸胁胀',
    badgeEn: '🌿 Stress, Sighing & Rib Tension',
    prevalenceNote: {
      zh: '职场高压情绪内耗、肝气郁结不舒：喜欢长吁短叹、胸胁乳房胀闷、咽喉似有梅核卡住、压力大就胃胀失眠。',
      en: 'High-pressure Liver-Qi constraint: frequent sighing, rib/breast distension, plum-pit throat sensation, stress bloating, and light sleep.'
    },
    tongueSign: {
      zh: '舌边偏红或微鼓胀，苔薄白或微黄',
      en: 'Slightly red or tense tongue edges, thin coating'
    },
    symptoms: {
      zh: ['不自觉叹气情绪紧绷', '经前胸胁胀或胃口随情绪波动', '嗓子像有东西咽不下吐不出', '多梦易醒郁久化火'],
      en: ['Frequent sighing & emotional tension', 'Pre-menstrual or stress rib/stomach fullness', 'Plum-pit sensation in throat', 'Vivid dreams &郁火 irritability']
    },
    baselineJiao: { upper: 0.9, middle: 0.4, lower: -0.2 },
    dampness: 0.8,
    yinDeficit: 0.8,
    stagnation: 2.8,
    idealQiRange: [-1.2, 1.5],
    idealMoistRange: [-1.0, 1.8],
    needsPivot: true,
    pairingPrinciple: {
      zh: '芳香疏肝 · 理气解郁（宜玫瑰花、佛手、陈皮、茉莉花、薄荷、炒麦芽；少用酸涩重镇收敛太过之品）',
      en: 'Fragrantly course Liver Qi & harmonize the Stomach (Rose, Bergamot Citron, Tangerine Peel, Jasmine, Peppermint)'
    },
    acupoints: [
      {
        code: 'LR3',
        zh: '太冲穴',
        en: 'Taichong (LR3)',
        roleZh: '疏泄肝经郁气与无名火总开关',
        roleEn: 'Master switch for releasing Liver Qi stagnation and irritability'
      },
      {
        code: 'PC6',
        zh: '内关穴',
        en: 'Neiguan (PC6)',
        roleZh: '宽胸解郁、宁心和胃安眠',
        roleEn: 'Opens the chest, calms the Shen, and eases stress nausea'
      }
    ]
  },
  {
    id: 'blood-stasis',
    zh: '血瘀质',
    shortZh: '血瘀质',
    en: 'Blood Stasis',
    badgeZh: '🩸 暗沉黑眼圈痛经',
    badgeEn: '🩸 Dark Circles & Stasis',
    prevalenceNote: {
      zh: '久坐不动或寒凝气滞致血行不畅：肤色唇色偏暗、顽固黑眼圈色斑、经血紫暗有块痛经、身体偶有固定刺痛。',
      en: 'Sluggish micro-circulation from sedentary work or chill: dull complexion, dark circles, clotty menstrual cramps, fixed aches.'
    },
    tongueSign: {
      zh: '舌质偏紫暗或有瘀点，舌下静脉粗胀青紫',
      en: 'Purplish tongue or petechiae, distended dark sublingual veins'
    },
    symptoms: {
      zh: ['面色唇色偏暗黑眼圈重', '经血暗紫有血块痛经', '刷牙易出血或皮肤易青紫', '久坐肩颈腰背酸痛固定'],
      en: ['Dull lips & stubborn dark eye circles', 'Clotty painful periods', 'Bruises easily', 'Stiff fixed neck/lower-back soreness']
    },
    baselineJiao: { upper: -0.2, middle: -0.5, lower: -1.1 },
    dampness: 0.8,
    yinDeficit: 0.6,
    stagnation: 2.4,
    idealQiRange: [0.2, 2.4],
    idealMoistRange: [-1.2, 1.5],
    needsPivot: true,
    pairingPrinciple: {
      zh: '温通和血 · 行气散瘀（气行则血行！宜玫瑰花、山楂、陈皮、桂花、黑豆、桃仁；忌大寒冰镇凝涩血脉）',
      en: 'Move Qi to circulate Blood smoothly (Rose, Hawthorn, Tangerine Peel, Osmanthus; avoid icy-cold astringent brews)'
    },
    acupoints: [
      {
        code: 'SP10',
        zh: '血海穴',
        en: 'Xuehai (SP10)',
        roleZh: '活血化瘀、调畅一身血行',
        roleEn: 'Invigorates and harmonizes systemic blood circulation'
      },
      {
        code: 'LI4',
        zh: '合谷穴',
        en: 'Hegu (LI4)',
        roleZh: '配太冲开四关，推气行血止痛',
        roleEn: 'Drives Qi to move Blood and relieve stagnation pain'
      }
    ]
  },
  {
    id: 'allergic',
    zh: '特禀质',
    shortZh: '特禀质',
    en: 'Allergic / Sensitive',
    badgeZh: '🌸 换季鼻敏感风团',
    badgeEn: '🌸 Seasonal Rhinitis & Sensitive',
    prevalenceNote: {
      zh: '卫表不固、禀赋敏感：吹冷风或换季连打喷嚏流清涕、易起荨麻疹皮肤瘙痒，对刺激性食物敏感。',
      en: 'Delicate defensive Wei-Qi: sneezing fits in cool air or pollen seasons, sensitive skin/hives, reactive to harsh foods.'
    },
    tongueSign: {
      zh: '舌淡红或有地图舌剥苔，苔薄',
      en: 'Pale-red or geographic patchy tongue coating'
    },
    symptoms: {
      zh: ['早起吹冷风连打喷嚏鼻痒', '换季皮肤易起风团红痒', '卫气偏弱易受风邪', '对海鲜腥发浓烈药材敏感'],
      en: ['Morning sneezing & itchy nose in cool air', 'Seasonal hives or itchy skin', 'Sensitive defensive immunity', 'Reacts to pungent/fishy triggers']
    },
    baselineJiao: { upper: -0.8, middle: -0.7, lower: -0.5 },
    dampness: 0.9,
    yinDeficit: 0.7,
    stagnation: 0.7,
    idealQiRange: [-0.4, 1.8],
    idealMoistRange: [-1.5, 1.2],
    needsPivot: false,
    pairingPrinciple: {
      zh: '益气固表 · 温和润肺（宜黄芪少许配乌梅、红枣、怀山药、紫苏叶、茯苓；忌猛烈寒凉或复杂杂投）',
      en: 'Consolidate defensive Lung-Spleen Qi gently (Smoked Plum, Astragalus, Perilla, Chinese Yam; keep formulas simple & mild)'
    },
    acupoints: [
      {
        code: 'LI20',
        zh: '迎香穴',
        en: 'Yingxiang (LI20)',
        roleZh: '宣通鼻窍、缓解换季喷嚏鼻塞',
        roleEn: 'Opens nasal passages for seasonal allergic rhinitis'
      },
      {
        code: 'LU7',
        zh: '列缺穴',
        en: 'Lieque (LU7)',
        roleZh: '宣肺固表、统调头项卫气',
        roleEn: 'Strengthens Lung defensive Wei-Qi across head and neck'
      }
    ]
  },
  {
    id: 'balanced',
    zh: '平和质',
    shortZh: '平和质',
    en: 'Balanced Harmony',
    badgeZh: '☯️ 阴阳匀平顺时食养',
    badgeEn: '☯️ Balanced Seasonal Care',
    prevalenceNote: {
      zh: '阴阳气血调和、胃纳睡眠二便俱佳；养生茶无需纠偏猛药，顺应二十四节气寒暑润燥微调即可。',
      en: 'Harmonious Yin-Yang, sound sleep, and strong digestion; sip gentle brews aligned with the 24 Solar Terms rather than heavy remedies.'
    },
    tongueSign: {
      zh: '舌淡红润泽，苔薄白均匀',
      en: 'Rosy moist tongue with even thin white coating'
    },
    symptoms: {
      zh: ['精力充沛睡眠安稳', '胃口好二便通调', '耐受寒暑不偏寒热', '顺应节气清润平补即可'],
      en: ['Steady energy & restorative sleep', 'Healthy appetite & digestion', 'Adapts comfortably to seasons', 'Best served by light seasonal teas']
    },
    baselineJiao: { upper: 0.0, middle: 0.0, lower: 0.0 },
    dampness: 0.2,
    yinDeficit: 0.2,
    stagnation: 0.2,
    idealQiRange: [-1.4, 1.4],
    idealMoistRange: [-1.6, 1.6],
    needsPivot: false,
    pairingPrinciple: {
      zh: '顺时平调 · 中正不过偏（春疏花茶、夏清豆饮、秋润梨百合、冬温陈皮熟水，避免大热大寒久饮）',
      en: 'Follow seasonal rhythms lightly (floral in spring, bean-plum in summer, pear-lily in autumn, warm citrus-yam in winter)'
    },
    acupoints: [
      {
        code: 'ST36',
        zh: '足三里',
        en: 'Zusanli (ST36)',
        roleZh: '日常保健长寿第一要穴',
        roleEn: 'Classic daily vitality and digestive harmony point'
      },
      {
        code: 'KI1',
        zh: '涌泉穴',
        en: 'Yongquan (KI1)',
        roleZh: '睡前温水泡脚搓擦引气归根',
        roleEn: 'Evening warm foot-soak point for grounded sleep'
      }
    ]
  }
];

export const CONSTITUTION_MAP = new Map(CONSTITUTIONS.map((c) => [c.id, c]));

export function getConstitution(id) {
  return CONSTITUTION_MAP.get(id) || CONSTITUTIONS[0];
}

/**
 * 30-Second Quick Tongue & Symptom Check Questions
 * Scores constitution affinity deterministically so users discover their lens in 4 clicks.
 */
export const QUICK_CHECK_QUESTIONS = [
  {
    id: 'thermal_feel',
    zh: '1. 你平时的「寒热体感」最接近哪一种？',
    en: '1. Which thermal pattern best matches your daily body feel?',
    options: [
      {
        zh: '🔥❄️ 上面长痘口干嗓子痛，但肚子/手脚却冰凉怕冷',
        en: '🔥❄️ Acne, dry throat or ulcers above — yet cold belly, hands, or feet below',
        weights: { 'upper-heat-lower-cold': 5, 'qi-stagnation': 1 }
      },
      {
        zh: '❄️ 全身怕冷喜热饮，一吃凉水果冷饮就胃痛拉肚子',
        en: '❄️ Chilly all over; iced drinks or raw fruit upset my stomach immediately',
        weights: { 'yang-deficiency': 5, 'qi-deficiency': 2 }
      },
      {
        zh: '🔥 手足心发热、口干眼干盗汗，喝姜枣茶容易上火',
        en: '🔥 Warm palms/soles, dry mouth/eyes, night sweats; ginger tea overheats me',
        weights: { 'yin-deficiency': 5, 'damp-heat': 1 }
      },
      {
        zh: '☯️ 寒热尚算均匀，没有明显冰凉或燥热',
        en: '☯️ Comfortably neutral without strong chills or heat',
        weights: { balanced: 3, 'qi-deficiency': 1, 'phlegm-dampness': 1 }
      }
    ]
  },
  {
    id: 'tongue_look',
    zh: '2. 照镜子看「舌象」，最符合哪一项？',
    en: '2. Looking in the mirror, what does your tongue look like?',
    options: [
      {
        zh: '舌尖边红，但舌中间苔偏厚腻、舌根偏白',
        en: 'Red tip/edges, thicker coating in the middle, paler root',
        weights: { 'upper-heat-lower-cold': 4, 'qi-stagnation': 2 }
      },
      {
        zh: '舌头胖大边有齿痕，舌苔白厚腻或水滑',
        en: 'Plump tongue with scalloped tooth marks and white/wet coating',
        weights: { 'phlegm-dampness': 4, 'qi-deficiency': 3, 'yang-deficiency': 2 }
      },
      {
        zh: '舌质偏红，舌苔黄厚腻，晨起口苦嘴黏',
        en: 'Reddish tongue with thick yellow greasy coat & morning bitter taste',
        weights: { 'damp-heat': 5 }
      },
      {
        zh: '舌红瘦薄少苔/有裂纹，或舌质紫暗有瘀点',
        en: 'Slender red dry tongue (scant coat), OR purplish dark spots/veins',
        weights: { 'yin-deficiency': 3, 'blood-stasis': 4 }
      },
      {
        zh: '舌淡红润泽，薄白苔均匀',
        en: 'Rosy moist tongue with even thin white coating',
        weights: { balanced: 4 }
      }
    ]
  },
  {
    id: 'daily_trouble',
    zh: '3. 最近最困扰你的高频小状况是？',
    en: '3. What bothers you most in daily life right now?',
    options: [
      {
        zh: '熬夜后虚火飘在脸上（爆痘/口疮/入睡难），补一点就上火',
        en: 'Late-night facial flare-ups & light sleep; any tonic gives me sore throat',
        weights: { 'upper-heat-lower-cold': 4, 'damp-heat': 2 }
      },
      {
        zh: '压力大爱叹气、胸胁胃脘胀闷、情绪内耗',
        en: 'Work stress, frequent sighing, chest/stomach tightness',
        weights: { 'qi-stagnation': 5 }
      },
      {
        zh: '饭后犯困头沉、脸油大便黏马桶、肚子松软',
        en: 'Heavy post-meal brain fog, oily face, sticky stools',
        weights: { 'phlegm-dampness': 4, 'damp-heat': 2 }
      },
      {
        zh: '容易疲乏气短出虚汗，或换季狂打喷嚏鼻敏感',
        en: 'Low energy & easy sweating, OR seasonal sneezing/hives',
        weights: { 'qi-deficiency': 3, allergic: 4 }
      },
      {
        zh: '黑眼圈唇色暗、痛经有血块、久坐肩背刺痛',
        en: 'Dark circles, dull lips, clotty period cramps, stiff aches',
        weights: { 'blood-stasis': 5 }
      },
      {
        zh: '状态挺稳，只想按节气喝杯顺时好茶',
        en: 'Feeling steady — just looking for a seasonal tea ritual',
        weights: { balanced: 5 }
      }
    ]
  }
];

export function scoreQuickConstitutionCheck(selectedIndices = []) {
  const tally = new Map(CONSTITUTIONS.map((c) => [c.id, 0]));
  selectedIndices.forEach((optIdx, qIdx) => {
    const q = QUICK_CHECK_QUESTIONS[qIdx];
    const opt = q?.options?.[optIdx];
    if (!opt) return;
    for (const [cid, w] of Object.entries(opt.weights)) {
      tally.set(cid, (tally.get(cid) || 0) + w);
    }
  });
  const ranked = [...tally.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id, score]) => ({ constitution: getConstitution(id), score }));
  return {
    primary: ranked[0]?.constitution || CONSTITUTIONS[0],
    secondary: ranked[1]?.score > 0 ? ranked[1].constitution : null,
    ranked
  };
}
