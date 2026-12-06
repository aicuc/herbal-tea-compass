/**
 * GuanCao (观草) — All 24 Oriental Solar Terms (二十四节气)
 * Calendar-synced seasonal climate bias & apothecary tea guidance.
 */

export const SOLAR_TERMS = [
  {
    id: 'lichun',
    index: 0,
    zh: '立春',
    pinyin: 'Lì Chūn',
    en: 'Start of Spring',
    season: 'spring',
    month: 2,
    day: 4,
    climateZh: '阳气初升 · 春寒犹峭',
    climateEn: 'Rising Yang · Lingering Chill',
    tipZh: '宜省酸增甘、微辛升发肝气，少投生冷酸涩收敛之品。',
    tipEn: 'Gently sprout Liver Qi with light floral-pungent herbs; avoid heavy sour-cold astringents.',
    recommendedHerbs: ['meiguihua', 'zisuye', 'chenpi', 'hongzao']
  },
  {
    id: 'yushui',
    index: 1,
    zh: '雨水',
    pinyin: 'Yǔ Shuǐ',
    en: 'Rain Water',
    season: 'spring',
    month: 2,
    day: 19,
    climateZh: '湿气渐起 · 肝旺乘脾',
    climateEn: 'Early Dampness · Spleen Vulnerable',
    tipZh: '唐代孙思邈云「春时宜省酸增甘以养脾气」，宜茯苓、怀山药、陈皮健脾祛春湿。',
    tipEn: 'Protect Spleen earth against rising spring dampness with Poria, Chinese Yam, and Tangerine Peel.',
    recommendedHerbs: ['fuling', 'shanyao', 'chenpi', 'foshou']
  },
  {
    id: 'jingzhe',
    index: 2,
    zh: '惊蛰',
    pinyin: 'Jīng Zhé',
    en: 'Awakening of Insects',
    season: 'spring',
    month: 3,
    day: 5,
    climateZh: '春雷阳动 · 肝火易萌',
    climateEn: 'Thunderous Yang · Rising Liver Heat',
    tipZh: '春燥目赤口苦渐多，宜玫瑰佛手疏肝、雪梨菊花微清春火。',
    tipEn: 'Soothe restless spring Liver heat and dry throat with Rose, Citron, Pear, and Chrysanthemum.',
    recommendedHerbs: ['meiguihua', 'foshou', 'juhua', 'xueli']
  },
  {
    id: 'chunfen',
    index: 3,
    zh: '春分',
    pinyin: 'Chūn Fēn',
    en: 'Spring Equinox',
    season: 'spring',
    month: 3,
    day: 20,
    climateZh: '昼夜均平 · 阴阳调燮',
    climateEn: 'Equinox Balance · Harmonize Pivot',
    tipZh: '寒热最忌偏执，茶方宜取平性茉莉、陈皮、枸杞，调畅气血升降。',
    tipEn: 'Honor equinox equilibrium with balanced Jasmine, Tangerine Peel, and Goji infusions.',
    recommendedHerbs: ['molihua', 'chenpi', 'gouqi', 'fuling']
  },
  {
    id: 'qingming',
    index: 4,
    zh: '清明',
    pinyin: 'Qīng Míng',
    en: 'Pure Brightness',
    season: 'spring',
    month: 4,
    day: 4,
    climateZh: '雨纷纷湿 · 肝木极旺',
    climateEn: 'Misty Rains · Peak Liver Wood',
    tipZh: '防肝气过旺克伤脾土及春困头重，宜菊花桑叶平肝、荷叶茯苓升清祛湿。',
    tipEn: 'Calm peak Liver wood and misty dampness with Mulberry Leaf, Chrysanthemum, and Poria.',
    recommendedHerbs: ['sangye', 'juhua', 'fuling', 'meiguihua']
  },
  {
    id: 'guyu',
    index: 5,
    zh: '谷雨',
    pinyin: 'Gǔ Yǔ',
    en: 'Grain Rain',
    season: 'spring',
    month: 4,
    day: 20,
    climateZh: '雨生百谷 · 脾湿易困',
    climateEn: 'Lush Rainfall · Heavy Dampness',
    tipZh: '暮春湿气大增，身体困重舌苔白腻者宜五指毛桃、炒薏苡仁、赤小豆健脾渗湿。',
    tipEn: 'Drain late-spring humidity and limb heaviness with Ficus Hirta, Roasted Coix, and Adzuki Bean.',
    recommendedHerbs: ['wuzhimaotao', 'chaoyiyiren', 'chixiaodou', 'chenpi']
  },
  {
    id: 'lixia',
    index: 6,
    zh: '立夏',
    pinyin: 'Lì Xià',
    en: 'Start of Summer',
    season: 'summer',
    month: 5,
    day: 5,
    climateZh: '暑气初临 · 夏气通心',
    climateEn: 'Early Heat · Heart Qi Active',
    tipZh: '立夏养心为先，宜酸枣仁、百合、麦冬、莲子清心宁神，勿贪冰饮伤阳。',
    tipEn: 'Nourish the Heart in early summer with Lily, Lotus Seed, and Ophiopogon—skip icy drinks.',
    recommendedHerbs: ['lianzi', 'baihe', 'maidong', 'wumei']
  },
  {
    id: 'xiaoman',
    index: 7,
    zh: '小满',
    pinyin: 'Xiǎo Mǎn',
    en: 'Grain Buds',
    season: 'summer',
    month: 5,
    day: 21,
    climateZh: '暑湿并起 · 易发油痘湿疹',
    climateEn: 'Heat + Humidity · Skin Flare-ups',
    tipZh: '湿热初蒸最易爆痘口苦，宜赤小豆、炒薏米、淡竹叶清利湿热而不寒伤胃。',
    tipEn: 'Prevent humid-heat breakouts with Adzuki Bean, Roasted Coix, and Bamboo Leaf.',
    recommendedHerbs: ['chixiaodou', 'chaoyiyiren', 'danzhuye', 'chenpi']
  },
  {
    id: 'mangzhong',
    index: 8,
    zh: '芒种',
    pinyin: 'Máng Zhòng',
    en: 'Grain in Ear',
    season: 'summer',
    month: 6,
    day: 5,
    climateZh: '梅雨闷蒸 · 汗多伤津困脾',
    climateEn: 'Plum Rains · Humid Fatigue',
    tipZh: '黄梅天胸闷食欲差，宜古法乌梅三豆饮或广藿香荷叶醒脾生津。',
    tipEn: 'Cut through sultry plum-rain fatigue with Smoked Plum Three-Bean Brew or Patchouli & Lotus Leaf.',
    recommendedHerbs: ['wumei', 'lvdou', 'huoxiang', 'heye']
  },
  {
    id: 'xiazhi',
    index: 9,
    zh: '夏至',
    pinyin: 'Xià Zhì',
    en: 'Summer Solstice',
    season: 'summer',
    month: 6,
    day: 21,
    climateZh: '阳极一阴生 · 外热内寒',
    climateEn: 'Peak Yang · Hidden Interior Chill',
    tipZh: '空调冷饮季开始「外热内寒」，清暑茶中宜佐紫苏或陈皮护住脾胃阳气！',
    tipEn: 'Peak external heat hides cool digestion from AC & iced drinks—protect Spleen Yang with Perilla or Ginger.',
    recommendedHerbs: ['wumei', 'zisuye', 'maidong', 'chenpi']
  },
  {
    id: 'xiaoshu',
    index: 10,
    zh: '小暑',
    pinyin: 'Xiǎo Shǔ',
    en: 'Minor Heat',
    season: 'summer',
    month: 7,
    day: 7,
    climateZh: '溽暑蒸腾 · 气津两耗',
    climateEn: 'Steaming Heat · Qi & Fluid Loss',
    tipZh: '大汗耗气伤阴，宜西洋参配麦冬五味/乌梅（生脉饮化裁），消暑益气。',
    tipEn: 'Replenish sweat-depleted Qi and fluids with American Ginseng, Ophiopogon, and Smoked Plum.',
    recommendedHerbs: ['xiyangshen', 'maidong', 'wumei', 'heye']
  },
  {
    id: 'dashu',
    index: 11,
    zh: '大暑',
    pinyin: 'Dà Shǔ',
    en: 'Major Heat',
    season: 'summer',
    month: 7,
    day: 22,
    climateZh: '湿热交蒸极点 · 伏湿内困',
    climateEn: 'Peak Dog-Days · Humid Scorch',
    tipZh: '三伏天既防中暑心烦又防贪凉腹泻，宜绿豆黑豆乌梅汤或炒白扁豆荷叶饮。',
    tipEn: 'Balance dog-day heat and AC chill with Three-Bean Plum Brew or White Hyacinth Bean & Lotus Leaf.',
    recommendedHerbs: ['lvdou', 'heidou', 'wumei', 'baibiandou']
  },
  {
    id: 'liqiu',
    index: 12,
    zh: '立秋',
    pinyin: 'Lì Qiū',
    en: 'Start of Autumn',
    season: 'autumn',
    month: 8,
    day: 7,
    climateZh: '秋老虎余暑 · 温燥渐萌',
    climateEn: 'Indian Summer · Early Dryness',
    tipZh: '初秋「贴秋膘」切忌骤投桂圆红枣黄芪猛补，宜先用五指毛桃茯苓清余湿、玉竹润初燥。',
    tipEn: 'Clear lingering summer dampness before autumn tonics—pair Ficus Hirta & Poria with Solomon’s Seal.',
    recommendedHerbs: ['wuzhimaotao', 'fuling', 'yuzhu', 'chenpi']
  },
  {
    id: 'chushu',
    index: 13,
    zh: '处暑',
    pinyin: 'Chǔ Shǔ',
    en: 'End of Heat',
    season: 'autumn',
    month: 8,
    day: 23,
    climateZh: '暑退秋爽 · 肺燥津亏',
    climateEn: 'Retreating Heat · Crisp Lung Dryness',
    tipZh: '昼热夜凉易秋乏咽干，宜百合、麦冬、雪梨、西洋参益气滋阴润肺。',
    tipEn: 'Ease autumn fatigue and dry throat with Snow Pear, Lily Bulb, and Ophiopogon.',
    recommendedHerbs: ['xueli', 'baihe', 'maidong', 'xiyangshen']
  },
  {
    id: 'bailu',
    index: 14,
    zh: '白露',
    pinyin: 'Bái Lù',
    en: 'White Dew',
    season: 'autumn',
    month: 9,
    day: 7,
    climateZh: '昼夜温差大 · 凉燥袭肺',
    climateEn: 'Cool Dew · Crisp Autumn Dryness',
    tipZh: '白露身不露，凉燥干咳鼻干多发，宜玉竹、沙参/百合配少许陈皮桂花温润护肺。',
    tipEn: 'Guard against cool-dryness coughs with Fragrant Solomon’s Seal, Lily, and warm Osmanthus.',
    recommendedHerbs: ['yuzhu', 'baihe', 'guihua', 'pingguo']
  },
  {
    id: 'qiufen',
    index: 15,
    zh: '秋分',
    pinyin: 'Qiū Fēn',
    en: 'Autumn Equinox',
    season: 'autumn',
    month: 9,
    day: 23,
    climateZh: '燥气当令 · 津液易伤',
    climateEn: 'Peak Autumn Dryness · Yin Care',
    tipZh: '润燥为第一要义！雪梨百合玉竹润肺肠，脾弱者加陈皮3g防寒凉。',
    tipEn: 'Moisten autumn dryness across Lung and Intestines with Pear, Lily, Mulberry, and Tangerine Peel.',
    recommendedHerbs: ['xueli', 'baihe', 'yuzhu', 'sangshen']
  },
  {
    id: 'hanlu',
    index: 16,
    zh: '寒露',
    pinyin: 'Hán Lù',
    en: 'Cold Dew',
    season: 'autumn',
    month: 10,
    day: 8,
    climateZh: '露寒欲霜 · 寒从足下起',
    climateEn: 'Chilly Dew · Cold Enters Soles',
    tipZh: '寒露脚不露，手脚渐凉而鼻咽犹燥，宜怀山药、枸杞、桂花、苹果温润平补。',
    tipEn: 'Keep ankles warm while moistening dryness with Chinese Yam, Goji, Apple, and Osmanthus.',
    recommendedHerbs: ['shanyao', 'gouqi', 'guihua', 'pingguo']
  },
  {
    id: 'shuangjiang',
    index: 17,
    zh: '霜降',
    pinyin: 'Shuāng Jiàng',
    en: 'Frost’s Descent',
    season: 'autumn',
    month: 10,
    day: 23,
    climateZh: '深秋肃杀 · 脾胃易受寒滞',
    climateEn: 'First Frost · Fortify Spleen Earth',
    tipZh: '谚云「一年补透透，不如补霜降」，宜平补脾胃（党参、山药、陈皮、苹果），打好冬藏底子。',
    tipEn: 'Prime Spleen digestion before winter tonics using Codonopsis, Yam, Apple, and Tangerine Peel.',
    recommendedHerbs: ['dangshen', 'shanyao', 'chenpi', 'pingguo']
  },
  {
    id: 'lidong',
    index: 18,
    zh: '立冬',
    pinyin: 'Lì Dōng',
    en: 'Start of Winter',
    season: 'winter',
    month: 11,
    day: 7,
    climateZh: '水冰地坼 · 闭藏养肾',
    climateEn: 'Winter Storage · Nourish Kidney Root',
    tipZh: '冬藏重在养肾精而非盲目燥补，黑豆、黑芝麻、黄精、枸杞配陈皮润藏不腻。',
    tipEn: 'Anchor Kidney essence gently with Black Bean, Solomon’s Seal, Goji, and Tangerine Peel.',
    recommendedHerbs: ['heidou', 'huangjing', 'gouqi', 'chenpi']
  },
  {
    id: 'xiaoxue',
    index: 19,
    zh: '小雪',
    pinyin: 'Xiǎo Xuě',
    en: 'Minor Snow',
    season: 'winter',
    month: 11,
    day: 22,
    climateZh: '外寒内燥 · 暖气房上火高发',
    climateEn: 'Cold Outside · Indoor Heating Fire',
    tipZh: '门窗紧闭暖气空调大开，最易「外寒内热、上热下寒」，喝黄芪茶务必配麦冬雪梨！',
    tipEn: 'Indoor heating + heavy winter food triggers Upper-Heat flare-ups; pair any warm tonic with Ophiopogon.',
    recommendedHerbs: ['maidong', 'chenpi', 'pingguo', 'huangqi']
  },
  {
    id: 'daxue',
    index: 20,
    zh: '大雪',
    pinyin: 'Dà Xuě',
    en: 'Major Snow',
    season: 'winter',
    month: 12,
    day: 7,
    climateZh: '仲冬严寒 · 进补最易郁火上冲',
    climateEn: 'Midwinter Deep Cold · Peak Tonic-Fire Season',
    tipZh: '大雪进补黄金期，但现代人久坐熬夜多属「上热下寒」，忌纯投桂圆红枣黄芪，宜「麦冬陈皮配黄芪」或「肉桂少许配麦冬引火归元」！',
    tipEn: 'Peak winter tonic season—yet modern night-owls get Upper-Jiao fire from raw Astragalus/Longan brews. Counterweight with Ophiopogon + Tangerine Peel or tiny Cinnamon to guide fire home!',
    recommendedHerbs: ['huangqi', 'maidong', 'chenpi', 'rougui']
  },
  {
    id: 'dongzhi',
    index: 21,
    zh: '冬至',
    pinyin: 'Dōng Zhì',
    en: 'Winter Solstice',
    season: 'winter',
    month: 12,
    day: 21,
    climateZh: '阴极一阳生 · 护持初阳',
    climateEn: 'Solstice Rebirth of Yang · Guard Root Fire',
    tipZh: '冬至一阳初生如微弱火苗，宜温和守中（怀山药、党参、陈皮、生姜少许），勿大汗勿冰饮。',
    tipEn: 'Nurture newborn Solstice Yang gently with Yam, Codonopsis, Tangerine Peel, and light Fresh Ginger.',
    recommendedHerbs: ['shanyao', 'dangshen', 'chenpi', 'shengjiang']
  },
  {
    id: 'xiaohan',
    index: 22,
    zh: '小寒',
    pinyin: 'Xiǎo Hán',
    en: 'Minor Cold',
    season: 'winter',
    month: 1,
    day: 5,
    climateZh: '三九严寒 · 温肾暖胃防内燥',
    climateEn: 'Deepest Chill · Warm Kidney & Moisten Yin',
    tipZh: '小寒胜大寒，手脚冰凉者宜肉桂麦冬引火归元饮或紫苏生姜熟水，兼顾润肺。',
    tipEn: 'Warm icy extremities during the coldest weeks with Cinnamon-Ophiopogon or Perilla-Ginger tea.',
    recommendedHerbs: ['rougui', 'maidong', 'zisuye', 'shengjiang']
  },
  {
    id: 'dahan',
    index: 23,
    zh: '大寒',
    pinyin: 'Dà Hán',
    en: 'Major Cold',
    season: 'winter',
    month: 1,
    day: 20,
    climateZh: '冬春交替 · 消食化滞迎立春',
    climateEn: 'Year-End Chill · Clear Stagnation Before Spring',
    tipZh: '岁末聚餐肥甘厚味多，宜山楂、陈皮、炒麦芽、苹果消积理气，清净中焦迎新春。',
    tipEn: 'Relieve year-end feast stagnation with Hawthorn, Tangerine Peel, Roasted Barley, and Apple.',
    recommendedHerbs: ['shanzha', 'chenpi', 'chaomaiya', 'pingguo']
  }
];

export const SOLAR_TERM_MAP = new Map(SOLAR_TERMS.map((t) => [t.id, t]));

export function getSolarTermById(id) {
  return SOLAR_TERM_MAP.get(id) || null;
}

/**
 * Resolves the active 24 Solar Term for any Date object.
 */
export function resolveCurrentSolarTerm(dateInput = new Date()) {
  const d = dateInput instanceof Date && !Number.isNaN(dateInput.getTime()) ? dateInput : new Date();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const md = month * 100 + day;

  // Sort chronologically within a calendar year (Jan 5 Xiaohan -> Dec 21 Dongzhi)
  const calendarOrder = [...SOLAR_TERMS].sort(
    (a, b) => a.month * 100 + a.day - (b.month * 100 + b.day)
  );

  // Before Jan 5 belongs to Dongzhi from late December
  let active = SOLAR_TERM_MAP.get('dongzhi');
  for (const term of calendarOrder) {
    if (md >= term.month * 100 + term.day) {
      active = term;
    }
  }
  return active;
}
