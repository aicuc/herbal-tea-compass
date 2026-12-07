#!/usr/bin/env node
/**
 * Compiles structured ESM datasets in src/data/* into data/herbal-tea-compass.json
 */

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BOTANICALS,
  BOTANICAL_CATEGORIES,
  CLASSICAL_PAIR_CONFLICTS,
  CONSTITUTIONS,
  SOLAR_TERMS,
  TEA_PAIRING_QUIZZES,
  TEA_PRESETS
} from '../src/data/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'data');
const outPath = path.join(outDir, 'herbal-tea-compass.json');

const payload = {
  schemaVersion: '1.2.0',
  project: 'guancao-herbal-tea-compass',
  titleZh: '观草 · 东方节气食养与体质寒热养生茶配伍互动罗盘',
  titleEn: 'GuanCao — Interactive Oriental Botanical Tea Pairing, Thermal Balance & 24-Solar-Term Apothecary Compass',
  repository: 'https://github.com/aicuc/herbal-tea-compass',
  liveDemo: 'https://aicuc.github.io/herbal-tea-compass/',
  sisterAcupointAtlas: 'https://aicuc.github.io/3d-acupoint-atlas/',
  counts: {
    botanicals: BOTANICALS.length,
    constitutions: CONSTITUTIONS.length,
    presets: TEA_PRESETS.length,
    solarTerms: SOLAR_TERMS.length,
    classicalPairRules: CLASSICAL_PAIR_CONFLICTS.length,
    quizzes: TEA_PAIRING_QUIZZES.length
  },
  categories: BOTANICAL_CATEGORIES,
  constitutions: CONSTITUTIONS,
  solarTerms: SOLAR_TERMS,
  presets: TEA_PRESETS,
  classicalConflicts: CLASSICAL_PAIR_CONFLICTS,
  quizzes: TEA_PAIRING_QUIZZES,
  botanicals: BOTANICALS
};

await mkdir(outDir, { recursive: true });
await writeFile(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');

console.log(
  `[build:data] Generated data/herbal-tea-compass.json — ${BOTANICALS.length} botanicals, ${CONSTITUTIONS.length} constitutions, ${TEA_PRESETS.length} presets, ${SOLAR_TERMS.length} solar terms.`
);
