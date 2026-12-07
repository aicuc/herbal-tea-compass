/**
 * GuanCao (观草) — Unified Pure-JS Botanical, Constitution & Pairing Engine SDK
 * Zero DOM / Browser dependencies — works in Browser, Edge Workers, and Node.js >= 20.
 */

export {
  BOTANICALS,
  BOTANICAL_CATEGORIES,
  BOTANICAL_MAP,
  getBotanical,
  searchBotanicals
} from './botanicals.js';

export {
  ACUPOINT_ATLAS_BASE,
  CONSTITUTIONS,
  CONSTITUTION_MAP,
  QUICK_CHECK_QUESTIONS,
  buildAcupointUrl,
  getConstitution,
  scoreQuickConstitutionCheck
} from './constitutions.js';

export {
  SOLAR_TERMS,
  SOLAR_TERM_MAP,
  getSolarTermById,
  resolveCurrentSolarTerm
} from './solar-terms.js';

export {
  CLASSICAL_PAIR_CONFLICTS,
  evaluateSafetyAlerts
} from './contraindications.js';

export {
  PRESET_MAP,
  TEA_PAIRING_QUIZZES,
  TEA_PRESETS,
  getPreset
} from './presets.js';

export {
  ALLOWED_GRAM_STEPS,
  MAX_POT_ITEMS,
  blendSoupColor,
  evaluateBrewingExtraction,
  evaluateTeaFormula,
  getHerbExtractionProfile,
  parsePotParam,
  serializePotParam,
  suggestCounterweights
} from './engine.js';

export { UI_STRINGS, t } from './i18n.js';

import { BOTANICALS } from './botanicals.js';
import { CONSTITUTIONS } from './constitutions.js';
import { TEA_PRESETS } from './presets.js';
import { SOLAR_TERMS } from './solar-terms.js';

// Convenience lowercase aliases matching prompt specification
export const botanicals = BOTANICALS;
export const constitutions = CONSTITUTIONS;
export const presets = TEA_PRESETS;
export const solarTerms = SOLAR_TERMS;
