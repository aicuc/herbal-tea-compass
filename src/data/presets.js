/**
 * GuanCao (观草) — 12 Viral & Classical Tea Presets + Blind-Test Case Quiz Scenarios
 */

export const TEA_PRESETS = [
  {
    id: 'viral-astragalus-apple-raw',
    zh: '网红原版黄芪苹果红枣桂圆水',
    en: 'Viral Raw Astragalus-Jujube-Longan Apple Tea',
    tagZh: '🔥 易上火反面对比',
    tagEn: '🔥 Viral Fire-Trap Demo',
    isContrastTrap: true,
    recommendedConstitution: 'yang-deficiency',
    pot: [
      { id: 'huangqi', grams: 10 },
      { id: 'hongzao', grams: 10 },
      { id: 'guiyuan', grams: 8 },
      { id: 'pingguo', grams: 15 }
    ],
    brewingZh: '苹果切块、红枣去核，同煮 20 分钟（仅气阳两虚无内热者宜饮）',
    brewingEn: 'Core jujubes, slice apple, simmer 20 min (only suited for pure Cold/Qi-deficient patterns)',
    storyZh:
      '小红书/抖音百万收藏爆款原方：黄芪升提 + 红枣桂圆甘温黏腻，若遇现代人最常见的「上热下寒」或「湿热」底色，热气卡在咽喉脸面下不去，连喝两天即爆痘嗓子痛！',
    storyEn:
      'The viral social-media recipe that causes sore throats and acne in night-owls: warm-lifting Astragalus + sticky Longan/Jujube gets trapped above a sluggish Middle Jiao.'
  },
  {
    id: 'balanced-astragalus-ophiopogon-apple',
    zh: '改良版黄芪麦冬陈皮苹果水',
    en: 'Balanced Astragalus-Ophiopogon-Citrus Apple Tea',
    tagZh: '⚖️ 上热下寒友好',
    tagEn: '⚖️ Night-Owl Safe',
    isContrastTrap: false,
    recommendedConstitution: 'upper-heat-lower-cold',
    pot: [
      { id: 'huangqi', grams: 6 },
      { id: 'maidong', grams: 6 },
      { id: 'chenpi', grams: 3 },
      { id: 'pingguo', grams: 15 }
    ],
    brewingZh: '冷水入壶小火慢煮 20 分钟，补气润肺、通畅中焦而不上火',
    brewingEn: 'Simmer gently from cold water for 20 min; boosts Qi without trapping Upper-Jiao heat',
    storyZh:
      '撤去助火桂圆、减半黄芪，加入「麦冬 6g 清润上焦」与「陈皮 3g 拨转中焦枢机」，令补气之力顺畅周流全身而不顶在头面！',
    storyEn:
      'Removes fiery Longan, trims Astragalus, and adds Ophiopogon (cools Lung/Heart) + Tangerine Peel (opens Middle Jiao) for smooth Qi vitality.'
  },
  {
    id: 'classic-wumei-three-bean',
    zh: '古法乌梅三豆饮',
    en: 'Classical Smoked Plum Three-Bean Brew',
    tagZh: '🌿 敛虚火生津名方',
    tagEn: '🌿 Anchors Floating Fire',
    isContrastTrap: false,
    recommendedConstitution: 'upper-heat-lower-cold',
    pot: [
      { id: 'wumei', grams: 10 },
      { id: 'heidou', grams: 15 },
      { id: 'lvdou', grams: 15 },
      { id: 'chixiaodou', grams: 15 },
      { id: 'chenpi', grams: 3 }
    ],
    brewingZh: '三豆提前浸泡 1 小时，与乌梅陈皮慢煮 40 分钟饮汤',
    brewingEn: 'Soak beans 1 hr, simmer with Smoked Plum & Tangerine Peel for 40 min',
    storyZh:
      '源自彭子益《圆运动的古中医学》化裁：黑豆补肾木、绿豆清木火、赤小豆渗湿热、乌梅酸敛浮火归根，夏秋熬夜虚火烦渴神饮。',
    storyEn:
      'Inspired by classical circular TCM medicine: Black Bean roots Kidney water, Mung & Adzuki clear damp-heat, and Smoked Plum draws floating fire home.'
  },
  {
    id: 'song-perilla-shushui',
    zh: '宋代紫苏陈皮熟水',
    en: 'Song-Dynasty Perilla & Aged Citrus Infusion',
    tagZh: '🍵 宽中散寒古雅饮',
    tagEn: '🍵 Song Dynasty Classic',
    isContrastTrap: false,
    recommendedConstitution: 'allergic',
    pot: [
      { id: 'zisuye', grams: 5 },
      { id: 'chenpi', grams: 3 },
      { id: 'shengjiang', grams: 3 },
      { id: 'gancao', grams: 3 }
    ],
    brewingZh: '陈皮生姜先煮 8 分钟，关火投紫苏叶焖泡 5 分钟（勿久煮挥发）',
    brewingEn: 'Simmer Citrus, Ginger & Licorice 8 min; turn off heat and steep Perilla 5 min covered',
    storyZh:
      '宋徽宗赵佶与仁宗宫廷推崇的「紫苏熟水」化裁：外解空调凉气喷嚏，内宽胸脘冷胀，清香爽口不腻膈。',
    storyEn:
      'Celebrated in Song imperial tea treatises: releases AC chill, eases seafood/cold-fruit stomach tightness, and calms sensitive airways.'
  },
  {
    id: 'citrus-poria-coix-dampness',
    zh: '陈皮茯苓炒薏米祛湿饮',
    en: 'Aged Citrus, Poria & Roasted Coix Dampness Tea',
    tagZh: '💧 舌苔厚腻救星',
    tagEn: '💧 Drains Heavy Damp',
    isContrastTrap: false,
    recommendedConstitution: 'phlegm-dampness',
    pot: [
      { id: 'chenpi', grams: 5 },
      { id: 'fuling', grams: 10 },
      { id: 'chaoyiyiren', grams: 15 },
      { id: 'chixiaodou', grams: 15 }
    ],
    brewingZh: '炒薏苡仁与赤小豆茯苓煮沸转小火 30 分钟，后下陈皮焖香',
    brewingEn: 'Simmer Roasted Coix, Adzuki & Poria 30 min; add Aged Tangerine Peel for the last 5 min',
    storyZh:
      '专为久坐腹软、饭后昏沉、大便黏马桶设计：选用「炒薏苡仁」与「陈皮」温化护脾，克服纯红豆生薏米伤胃阳之弊。',
    storyEn:
      'Uses Roasted Coix and Aged Tangerine Peel so Spleen Yang stays warm while sticky dampness and water retention drain cleanly.'
  },
  {
    id: 'night-owl-chrysanthemum-goji',
    zh: '熬夜菊花枸杞决明子清肝饮',
    en: 'Night-Owl Chrysanthemum, Goji & Cassia Eye Tea',
    tagZh: '👁️ 清肝火润干眼',
    tagEn: '👁️ Screen-Eye Relief',
    isContrastTrap: false,
    recommendedConstitution: 'damp-heat',
    pot: [
      { id: 'juhua', grams: 5 },
      { id: 'gouqi', grams: 6 },
      { id: 'juemingzi', grams: 10 },
      { id: 'chenpi', grams: 3 }
    ],
    brewingZh: '炒决明子与陈皮先煮 10 分钟，冲入菊花枸杞焖泡饮用',
    brewingEn: 'Simmer Roasted Cassia & Citrus 10 min, then steep Chrysanthemum and Goji berries',
    storyZh:
      '针对刷屏熬夜双目干涩发红、晨起口苦便秘；妙在加枸杞滋肝血、陈皮护胃气，比单喝寒凉菊花更稳妥。',
    storyEn:
      'Clears Liver fire and red screen-fatigued eyes while Goji nourishes Liver blood and Tangerine Peel cushions the Stomach.'
  },
  {
    id: 'cinnamon-ophiopogon-fire-return',
    zh: '肉桂麦冬引火归元饮',
    en: 'Cinnamon & Ophiopogon Fire-Returning Brew',
    tagZh: '☯️ 引浮火暖双足',
    tagEn: '☯️ Guides Fire to Soles',
    isContrastTrap: false,
    recommendedConstitution: 'upper-heat-lower-cold',
    pot: [
      { id: 'maidong', grams: 10 },
      { id: 'rougui', grams: 3 },
      { id: 'wumei', grams: 6 },
      { id: 'chenpi', grams: 3 }
    ],
    brewingZh: '麦冬乌梅陈皮先煮 15 分钟，关火前 2 分钟投入肉桂 3g 加盖焖泡',
    brewingEn: 'Simmer Ophiopogon, Smoked Plum & Citrus 15 min; steep 3g Cinnamon covered for final 2 min',
    storyZh:
      '上热下寒冬日神方：重用麦冬乌梅清敛上浮虚火，少佐肉桂 3g 同气相求将虚火引归下焦命门，嗓子清爽而脚底生暖！',
    storyEn:
      'Classic winter remedy for sore throat + icy feet: generous Ophiopogon & Plum cool above while 3g Cinnamon draws floating heat down to Kidney Yang.'
  },
  {
    id: 'rose-bergamot-soothe-liver',
    zh: '玫瑰佛手疏肝解郁茶',
    en: 'Rose & Bergamot Citron Liver-Soothing Tea',
    tagZh: '🌸 解内耗畅胸胁',
    tagEn: '🌸 Stress & Mood Unblocker',
    isContrastTrap: false,
    recommendedConstitution: 'qi-stagnation',
    pot: [
      { id: 'meiguihua', grams: 5 },
      { id: 'foshou', grams: 5 },
      { id: 'chenpi', grams: 3 },
      { id: 'maidong', grams: 5 }
    ],
    brewingZh: '85–90℃ 热水焖泡 8 分钟，花果幽香舒展肝胃郁结',
    brewingEn: 'Steep at 85–90°C for 8 min in a covered porcelain cup to preserve floral aromatics',
    storyZh:
      '专解职场高压爱叹气、经前烦闷胸胀胃堵；佐麦冬 5g 防理气花草微燥伤阴，令疏肝而不耗血。',
    storyEn:
      'Gently releases emotional tension and rib/stomach fullness while 5g Ophiopogon protects Liver Yin from drying out.'
  },
  {
    id: 'ficus-hirta-poria-spleen',
    zh: '五指毛桃茯苓健脾茶',
    en: 'Southern Astragalus (Ficus Hirta) & Poria Spleen Tea',
    tagZh: '🥥 椰香补气不上火',
    tagEn: '🥥 Gentle Qi Tonic',
    isContrastTrap: false,
    recommendedConstitution: 'qi-deficiency',
    pot: [
      { id: 'wuzhimaotao', grams: 15 },
      { id: 'fuling', grams: 10 },
      { id: 'shanyao', grams: 15 },
      { id: 'chenpi', grams: 3 }
    ],
    brewingZh: '洗净浸泡 15 分钟后慢煮 30 分钟，自带淡淡椰奶清香',
    brewingEn: 'Rinse, soak 15 min, and simmer 30 min for a naturally fragrant coconut-wood infusion',
    storyZh:
      '国医大师邓铁涛推崇的岭南「南芪」配伍：补脾肺之气、行水湿之滞，最适合一吃北黄芪就上火的气虚痰湿人群！',
    storyEn:
      'Beloved Cantonese Spleen-Lung tonic with subtle coconut aroma—builds Qi and drains dampness without triggering heat.'
  },
  {
    id: 'pear-lily-polygonatum-moist',
    zh: '雪梨百合玉竹润燥汤',
    en: 'Snow Pear, Lily Bulb & Solomon’s Seal Moistening Soup',
    tagZh: '🍐 秋冬暖气房润肺',
    tagEn: '🍐 Deep Yin Moisture',
    isContrastTrap: false,
    recommendedConstitution: 'yin-deficiency',
    pot: [
      { id: 'xueli', grams: 15 },
      { id: 'baihe', grams: 10 },
      { id: 'yuzhu', grams: 10 },
      { id: 'maidong', grams: 6 },
      { id: 'chenpi', grams: 3 }
    ],
    brewingZh: '雪梨带皮去核切块，与玉竹麦冬百合小火慢炖 25 分钟',
    brewingEn: 'Core unpeeled Snow Pear and simmer gently with Lily, Solomon’s Seal & Ophiopogon for 25 min',
    storyZh:
      '秋分至大雪暖气房干咳咽痒、皮肤起皮救星；少佐陈皮 3g 润而不寒滞，不额外加冰糖亦清甜怡人。',
    storyEn:
      'Replenishes Lung-Stomach fluids against dry autumn air and winter indoor heating without sugary heaviness.'
  },
  {
    id: 'ginger-brown-sugar-perilla',
    zh: '生姜红糖紫苏驱寒饮',
    en: 'Fresh Ginger, Perilla & Brown Sugar Chill-Chaser',
    tagZh: '🔥 淋雨受寒救急饮',
    tagEn: '🔥 Warms Wind-Chill',
    isContrastTrap: false,
    recommendedConstitution: 'yang-deficiency',
    pot: [
      { id: 'shengjiang', grams: 6 },
      { id: 'zisuye', grams: 5 },
      { id: 'hongtang', grams: 10 },
      { id: 'hongzao', grams: 6 }
    ],
    brewingZh: '生姜红枣煮沸 10 分钟，下红糖紫苏叶煮 3 分钟趁温热饮下微汗',
    brewingEn: 'Boil Ginger & Jujube 10 min, stir in Brown Sugar & Perilla for 3 min, sip hot',
    storyZh:
      '专用于淋雨吹冷风初起打喷嚏畏寒、或阳虚宫寒小腹冷痛；注意咽喉红肿黄痰之风热或湿热质严禁饮用！',
    storyEn:
      'Rapidly warms wind-cold chills and cold menstrual cramping; strictly avoid if throat is red/swollen or tongue coat is yellow.'
  },
  {
    id: 'jujube-seed-lily-sleep',
    zh: '酸枣仁百合茯苓安神饮',
    en: 'Spiny Jujube Seed, Lily & Poria Sleep Brew',
    tagZh: '🌙 敛神定志助眠',
    tagEn: '🌙 Peaceful Night Tea',
    isContrastTrap: false,
    recommendedConstitution: 'yin-deficiency',
    pot: [
      { id: 'suanzaoren', grams: 10 },
      { id: 'baihe', grams: 10 },
      { id: 'fuling', grams: 10 },
      { id: 'maidong', grams: 5 }
    ],
    brewingZh: '炒酸枣仁捣碎后与茯苓百合麦冬慢煮 25 分钟，睡前 2 小时温服',
    brewingEn: 'Crush roasted Jujube Seeds, simmer 25 min with Lily, Poria & Ophiopogon; sip 2 hrs before bed',
    storyZh:
      '脱胎于医圣张仲景《金匮要略》酸枣仁汤思路：养肝血、清心烦、宁脾神，改善思虑过度多梦易醒。',
    storyEn:
      'Rooted in Zhang Zhongjing’s classical Suanzaoren Tang: nourishes Liver blood and cools restless Heart heat for deeper sleep.'
  }
];

export const PRESET_MAP = new Map(TEA_PRESETS.map((p) => [p.id, p]));

export function getPreset(id) {
  return PRESET_MAP.get(id) || null;
}

/**
 * Interactive Case Blind-Test Quiz (辨证配茶盲测)
 */
export const TEA_PAIRING_QUIZZES = [
  {
    id: 'case-night-owl-designer',
    titleZh: '案例一 · 熬夜设计师的「黄芪苹果水」翻车谜题',
    titleEn: 'Case 1 · The Night-Owl Designer’s Viral Astragalus Tea Backfire',
    patientZh:
      '28 岁视觉设计师，常年凌晨 2 点睡：下巴反复长红痘、嗓子干痛口腔溃疡，但一摸小腹和双脚却冰凉怕冷，喝冰美式必拉肚子。她照抄网红方「黄芪10g+红枣10g+桂圆8g+苹果」想提气色，结果连喝两杯喉咙冒烟长包——该如何改良配伍？',
    patientEn:
      'A 28-year-old designer sleeping at 2 AM has jawline acne, dry sore throat, and mouth ulcers — yet icy feet and a cold belly. Copying a viral “Astragalus + Jujube + Longan + Apple” tea gave her an instant throat flare-up. How should you rebalance the pot?',
    constitutionId: 'upper-heat-lower-cold',
    options: [
      {
        zh: 'A. 撤掉桂圆红枣、黄芪减半，加入「麦冬 6g + 陈皮 3g」清上通中',
        en: 'A. Remove Longan/Jujube, halve Astragalus, and add Ophiopogon 6g + Aged Tangerine Peel 3g',
        correct: true,
        explainZh:
          '满分辨证！此乃典型「上热下寒、中焦枢机不通」。撤去助火黏腻之桂圆，以麦冬清润上焦虚火、陈皮拨转中焦脾胃令补气下达，方能提气色而不上火！',
        explainEn:
          'Spot-on! Classic Upper-Heat Lower-Cold with a blocked Middle Jiao. Removing fiery Longan while adding Ophiopogon (cools Lung/Heart) and Tangerine Peel (opens the Middle-Jiao pivot) restores smooth equilibrium.',
        applyPresetId: 'balanced-astragalus-ophiopogon-apple'
      },
      {
        zh: 'B. 直接狂加蒲公英 15g + 金银花 15g 猛泻火气',
        en: 'B. Dump in 15g Dandelion + 15g Honeysuckle to blast the heat down',
        correct: false,
        explainZh:
          '不可！大苦大寒直折中下焦微弱阳气，虽然嗓子暂时凉了，但会导致严重胃寒腹泻，令下寒更寒、虚火更浮！',
        explainEn:
          'Too harsh! Heavy bitter-cold herbs crush weak Spleen-Kidney Yang, triggering diarrhea and making floating deficiency fire rebound worse.'
      },
      {
        zh: 'C. 觉得是补得不够，再加人参 6g + 红糖 15g 硬顶过去',
        en: 'C. Double down with 6g Asian Ginseng + 15g Brown Sugar',
        correct: false,
        explainZh:
          '火上浇油！中焦未通时强投温升峻补，热气全堵在胸膈咽喉，必致鼻血、剧烈咽痛与失眠。',
        explainEn:
          'Fuel on the fire! Strong warm-lifting tonics trapped above a blocked Middle Jiao will worsen ulcers, sore throat, and insomnia.'
      }
    ]
  },
  {
    id: 'case-damp-heat-acne',
    titleZh: '案例二 · 外卖宵夜党的「红糖姜枣茶」误区',
    titleEn: 'Case 2 · Late-Night Takeout & Oily Damp-Heat',
    patientZh:
      '31 岁程序员，爱吃麻辣烧烤配冰奶茶：满脸油光红肿痘、早上嘴苦口臭、舌苔黄厚腻、大便黏滞冲不净，总觉得下午犯困没劲。同事劝他喝「生姜红糖桂圆茶」提神，对吗？应改投何方？',
    patientEn:
      'A 31-year-old engineer loves spicy BBQ & milk tea: oily inflamed acne, bitter morning taste, thick yellow greasy tongue coat, sticky stools, and afternoon sluggishness. Should he drink Ginger-Longan-Brown-Sugar tea for energy?',
    constitutionId: 'damp-heat',
    options: [
      {
        zh: 'A. 对，下午犯困就是阳虚，猛喝生姜红糖水发汗',
        en: 'A. Yes — afternoon fatigue means Yang deficiency; drink hot Ginger Brown-Sugar tea',
        correct: false,
        explainZh:
          '误判！「但见舌苔黄厚腻、口苦油痘」实乃湿热困脾所致之假困倦（湿困而非阳虚），喝红糖姜茶必致满脸爆痘！',
        explainEn:
          'Misdiagnosis! His heaviness comes from Damp-Heat bogging down Spleen clarity—sweet-hot brown sugar and ginger will inflame damp-heat acne.'
      },
      {
        zh: 'B. 改投「赤小豆 + 炒薏苡仁 + 淡竹叶 + 陈皮」，清利湿热分消走泄',
        en: 'B. Brew Adzuki Bean + Roasted Coix + Bamboo Leaf + Tangerine Peel to drain Damp-Heat',
        correct: true,
        explainZh:
          '精准！湿热困阻须「分消走泄」：赤小豆淡竹叶导湿热从小便出，炒薏米陈皮醒脾化湿，湿去则神清痘消！',
        explainEn:
          'Exact match! Draining dampness and heat downward through urination while awakening Spleen movement clears the fog without sugary stagnation.',
        applyPot: [
          { id: 'chixiaodou', grams: 15 },
          { id: 'chaoyiyiren', grams: 15 },
          { id: 'danzhuye', grams: 5 },
          { id: 'chenpi', grams: 3 }
        ]
      },
      {
        zh: 'C. 用黑芝麻 + 黄精 + 老冰糖滋补润燥',
        en: 'C. Simmer Black Sesame + Solomon’s Seal + Crystal Rock Sugar',
        correct: false,
        explainZh:
          '忌投！甘甜油润之品如油入面，会把湿热死死裹在体内，舌苔更厚腻。',
        explainEn:
          'Avoid! Sweet oily tonics trap dampness like oil kneaded into flour, making the yellow greasy tongue coating even heavier.'
      }
    ]
  },
  {
    id: 'case-eighteen-incompatibilities',
    titleZh: '案例三 · 药食安全红线「十八反」排查',
    titleEn: 'Case 3 · Spotting the Classical Eighteen-Incompatibilities Red Line',
    patientZh:
      '有人听说海藻能软坚消结，觉得海藻煮水太苦咸，想随手抓一把「甘草」同煮调甜味。罗盘安全引擎会触发什么警报？',
    patientEn:
      'Someone wants to brew Sargassum seaweed (Haizao) and tosses in Licorice Root (Gancao) to sweeten the salty-bitter taste. What safety rule triggers?',
    constitutionId: 'phlegm-dampness',
    options: [
      {
        zh: 'A. 触发【十八反红线禁忌】：藻戟遂芫俱战草，甘草严禁与海藻同壶！',
        en: 'A. Triggers 18-Incompatibilities Red Alert: Licorice & Sargassum must NEVER be combined!',
        correct: true,
        explainZh:
          '完全正确！《中国药典》明确记载甘草反海藻、甘遂、京大戟、芫花，属硬性配伍红线，切勿自行混煮调甜。',
        explainEn:
          'Correct! Pharmacopoeia red line (“Eighteen Incompatibilities”): Licorice Root and Sargassum seaweed are strictly contraindicated together.',
        applyPot: [
          { id: 'chenpi', grams: 5 },
          { id: 'fuling', grams: 10 },
          { id: 'chaomaiya', grams: 10 }
        ]
      },
      {
        zh: 'B. 甘草是调和诸药的和事佬，配任何药材都安全',
        en: 'B. Licorice harmonizes everything, so it is universally safe with any herb',
        correct: false,
        explainZh:
          '危险误区！甘草虽号「国老」，唯独遇海藻、甘遂、大戟、芫花即成【十八反】死敌！',
        explainEn:
          'Dangerous myth! Despite its harmonizing reputation, Licorice clashes violently with Sargassum, Kansui, Knoxia, and Genkwa.'
      },
      {
        zh: 'C. 多加点冰糖就能抵消冲突',
        en: 'C. Adding rock sugar neutralizes the incompatibility',
        correct: false,
        explainZh:
          '绝不能抵消！十八反属药理配伍禁忌，不可靠加糖化解。',
        explainEn:
          'Sugar never neutralizes pharmacological incompatibilities—never combine them.'
      }
    ]
  },
  {
    id: 'case-daxue-icy-feet',
    titleZh: '案例四 · 大雪节气「咽干脚冰凉」引火归元法',
    titleEn: 'Case 4 · Major Snow (Daxue): Sore Throat Above, Icy Soles Below',
    patientZh:
      '时值十二月大雪节气，室内暖气干燥嗓子冒火，但钻进被窝半宿脚底板还是冰凉难眠。如何运用《本草》寒温反佐之妙配一杯晚间茶？',
    patientEn:
      'During December’s Major Snow solar term, indoor heating leaves the throat parched while feet stay ice-cold under the covers. Which classical counter-pairing guides floating heat back down?',
    constitutionId: 'upper-heat-lower-cold',
    options: [
      {
        zh: 'A. 重用麦冬 10g + 乌梅 6g 清敛上焦，少佐肉桂 3g 后下「引火归元」',
        en: 'A. Generous Ophiopogon 10g + Smoked Plum 6g, plus tiny 3g Cinnamon steeped late to guide fire home',
        correct: true,
        explainZh:
          '深得古人反佐精髓！麦冬乌梅滋阴敛浮火，少许肉桂（不超3g）顺势把飘在咽喉的虚火引回肾经涌泉，再配合睡前揉按涌泉穴 KI1 妙不可言！',
        explainEn:
          'Masterful classical counter-pairing! Ophiopogon & Smoked Plum moisten and gather floating heat while a tiny 3g dose of Cinnamon draws warmth down to Kidney Yongquan (KI1).',
        applyPresetId: 'cinnamon-ophiopogon-fire-return'
      },
      {
        zh: 'B. 单投肉桂 15g + 干姜 15g 猛烧火炉',
        en: 'B. Boil 15g Cinnamon + 15g Dried Ginger alone',
        correct: false,
        explainZh:
          '过犹不及！无麦冬乌梅制衡而重投辛热，在暖气房无异于干柴烈火，必致咽喉肿痛流鼻血。',
        explainEn:
          'Overdose! Heavy hot spices without Yin-moistening counterweights will scorch the throat in heated winter rooms.'
      },
      {
        zh: 'C. 睡前喝一大杯冰镇绿豆汤灭咽喉火',
        en: 'C. Drink iced Mung Bean soup before bed',
        correct: false,
        explainZh:
          '大雪严冬饮冰寒绿豆最伤脾肾真阳，双脚更寒彻骨！',
        explainEn:
          'Iced Mung Bean in midwinter extinguishes Kidney-Spleen Yang and worsens icy extremities.'
      }
    ]
  }
];
