export interface BilingualText {
  zh: string;
  en: string;
}

export interface FiveFlavors {
  sour: number;
  bitter: number;
  sweet: number;
  pungent: number;
  salty: number;
}

export interface ThreeJiaoVector {
  upper: number;
  middle: number;
  lower: number;
}

export interface Botanical {
  id: string;
  zh: string;
  pinyin: string;
  en: string;
  latin: string;
  category: string;
  homology: boolean | 'caution';
  qiLabel: BilingualText;
  qiScore: number;
  moistDryScore: number;
  liftSinkScore: number;
  flavors: FiveFlavors;
  meridians: string[];
  meridiansEn: string[];
  jiao: ThreeJiaoVector;
  pivotPower: number;
  fireReturnPower: number;
  cloyingScore: number;
  potency: number;
  defaultGrams: number;
  soupColor: string;
  giLoad: number;
  flags: {
    tonic?: boolean;
    pregnancyCaution?: 'avoid' | 'caution';
    coldStomachCaution?: boolean;
  };
  summary: BilingualText;
}

export interface AcupointRecommendation {
  code: string;
  zh: string;
  en: string;
  roleZh: string;
  roleEn: string;
  url?: string;
}

export interface Constitution {
  id: string;
  zh: string;
  shortZh: string;
  en: string;
  badgeZh: string;
  badgeEn: string;
  baselineJiao: ThreeJiaoVector;
  dampness: number;
  yinDeficit: number;
  stagnation: number;
  idealQiRange: [number, number];
  idealMoistRange: [number, number];
  needsPivot: boolean;
  acupoints: AcupointRecommendation[];
}

export interface PotItem {
  id: string;
  grams: number;
  herb?: Botanical;
}

export interface SolarTerm {
  id: string;
  index: number;
  zh: string;
  pinyin: string;
  en: string;
  season: 'spring' | 'summer' | 'autumn' | 'winter';
  month: number;
  day: number;
  climateZh: string;
  climateEn: string;
  tipZh: string;
  tipEn: string;
  recommendedHerbs: string[];
}

export interface TeaPreset {
  id: string;
  zh: string;
  en: string;
  tagZh: string;
  tagEn: string;
  isContrastTrap: boolean;
  recommendedConstitution: string;
  pot: PotItem[];
  brewingZh: string;
  brewingEn: string;
  storyZh: string;
  storyEn: string;
}

export interface BrewingExtractionItem {
  id: string;
  zh: string;
  en: string;
  profile: 'volatile' | 'medium' | 'dense';
  extractionPct: number;
  volatileRetention: number;
  effectiveYield: number;
  status: string;
  tagZh: string;
  tagEn: string;
}

export interface BrewingExtractionResult {
  brewMinutes: number;
  fireMode: { id: string; zh: string; en: string };
  soupRichness: number;
  alertLevel: string;
  volatileWarning: boolean;
  underbrewWarning: boolean;
  items: BrewingExtractionItem[];
  bannerZh: string;
  bannerEn: string;
}

export interface CounterweightChip {
  type: 'remove' | 'add' | 'adjust';
  id: string;
  grams?: number;
  zh: string;
  en: string;
}

export interface SafetyAlert {
  id: string;
  category: string;
  severity: 'danger' | 'warning' | 'info';
  badgeZh: string;
  badgeEn: string;
  titleZh: string;
  titleEn: string;
  detailZh: string;
  detailEn: string;
  removeId?: string;
}

export interface TeaFormulaEvaluation {
  isEmpty: boolean;
  constitution: Constitution;
  solarTerm: SolarTerm;
  effectiveIdealQiRange?: [number, number];
  brewing?: BrewingExtractionResult;
  pot: Required<PotItem>[];
  totalGrams: number;
  soupColor: string;
  qiScore: number;
  moistDryScore: number;
  liftSinkScore: number;
  pivotScore: number;
  fireReturnScore: number;
  cloyingScore: number;
  flavors: FiveFlavors;
  jiaoState: ThreeJiaoVector;
  middleFlowOpen: boolean;
  trappedUpperFire?: boolean;
  harmonyScore: number;
  status: string;
  headlineZh: string;
  headlineEn: string;
  diagnosisZh: string;
  diagnosisEn: string;
  brewingGuideZh: string;
  brewingGuideEn: string;
  safetyAlerts: SafetyAlert[];
  acupoints: AcupointRecommendation[];
}

export interface CounterweightSuggestion {
  needed: boolean;
  labelZh: string;
  labelEn: string;
  reasonZh: string;
  reasonEn: string;
  operations: string[];
  chips?: CounterweightChip[];
  nextPot: PotItem[];
  projectedScore?: number;
}

export declare const BOTANICALS: Botanical[];
export declare const CONSTITUTIONS: Constitution[];
export declare const TEA_PRESETS: TeaPreset[];
export declare const SOLAR_TERMS: SolarTerm[];
export declare const botanicals: Botanical[];
export declare const constitutions: Constitution[];
export declare const presets: TeaPreset[];
export declare const solarTerms: SolarTerm[];

export declare function getBotanical(idOrName: string): Botanical | null;
export declare function searchBotanicals(query?: string, filter?: string): Botanical[];
export declare function getConstitution(id: string): Constitution;
export declare function resolveCurrentSolarTerm(date?: Date): SolarTerm;
export declare function evaluateBrewingExtraction(
  potItems: PotItem[],
  brewMinutes?: number
): BrewingExtractionResult;
export declare function getHerbExtractionProfile(
  herbId: string
): 'volatile' | 'medium' | 'dense';
export declare function evaluateTeaFormula(
  potItems: PotItem[],
  constitutionId?: string,
  options?: {
    solarTermId?: string;
    date?: Date;
    brewMinutes?: number;
    physiologicalFlags?: {
      acuteColdFever?: boolean;
      pregnant?: boolean;
      highBloodSugar?: boolean;
    };
  }
): TeaFormulaEvaluation;
export declare function suggestCounterweights(
  potItems: PotItem[],
  constitutionId?: string,
  options?: Record<string, unknown>
): CounterweightSuggestion;
export declare function parsePotParam(raw: string): PotItem[];
export declare function serializePotParam(potItems: PotItem[]): string;

export declare class HerbalCompassCanvas {
  constructor(canvas: HTMLCanvasElement, options?: Record<string, unknown>);
  setTheme(theme: 'xuan' | 'night'): void;
  setLang(lang: 'zh' | 'en'): void;
  setEvaluation(evaluation: TeaFormulaEvaluation, immediate?: boolean): void;
  resize(): void;
  destroy(): void;
}

export declare function mountHerbalCompass(
  container: HTMLElement,
  options?: Record<string, unknown>
): HerbalCompassCanvas;

export declare class HerbalTeaCompassElement extends HTMLElement {
  setFormula(potItems: PotItem[]): void;
  setConstitution(constitutionId: string): void;
  rebalance(): TeaFormulaEvaluation;
  getEvaluation(): TeaFormulaEvaluation | null;
}

export declare function defineHerbalTeaCompass(tagName?: string): void;
export declare function renderRecipeScrollDataUrl(
  evaluation: TeaFormulaEvaluation,
  options?: { lang?: 'zh' | 'en' }
): string;
export declare function downloadRecipeScrollPng(
  evaluation: TeaFormulaEvaluation,
  options?: { lang?: 'zh' | 'en' }
): string;
