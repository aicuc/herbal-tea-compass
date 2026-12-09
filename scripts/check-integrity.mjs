#!/usr/bin/env node
/**
 * GuanCao (观草) — Integrity, Zero-Dependency, Syntax & Dataset Validator
 */

import { access, readdir, readFile, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BOTANICALS,
  CONSTITUTIONS,
  SOLAR_TERMS,
  TEA_PRESETS
} from '../src/data/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

async function collectJsFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectJsFiles(full)));
    } else if (entry.name.endsWith('.js') || entry.name.endsWith('.mjs')) {
      files.push(full);
    }
  }
  return files;
}

const errors = [];

// 1. Validate package.json zero runtime dependencies
const pkg = JSON.parse(await readFile(path.join(rootDir, 'package.json'), 'utf8'));
if (pkg.dependencies && Object.keys(pkg.dependencies).length > 0) {
  errors.push('package.json must have zero external runtime dependencies.');
}
if (pkg.name !== 'guancao-herbal-tea-compass' || pkg.version !== '1.2.0') {
  errors.push(`Unexpected package identity: ${pkg.name}@${pkg.version}`);
}

// 2. Validate JS/MJS syntax via `node --check`
for (const folder of ['src', 'scripts', 'tests']) {
  const folderPath = path.join(rootDir, folder);
  const jsFiles = await collectJsFiles(folderPath).catch(() => []);
  for (const file of jsFiles) {
    try {
      execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    } catch (err) {
      errors.push(`Syntax error in ${path.relative(rootDir, file)}: ${err.message}`);
    }
  }
}

// 3. Validate index.html & embed-demo.html local references + OpenGraph tags
const indexHtml = await readFile(path.join(rootDir, 'index.html'), 'utf8');
if (!indexHtml.includes('property="og:image"')) {
  errors.push('index.html missing og:image meta tag.');
}
if (!indexHtml.includes('name="twitter:card" content="summary_large_image"')) {
  errors.push('index.html missing twitter:card summary_large_image meta tag.');
}
if (!indexHtml.includes('id="quizToggleBtn"')) {
  errors.push('index.html missing #quizToggleBtn.');
}
if (/<script[^>]+src=["']https?:\/\/(?!stats\.hicuc\.com\/sdk\.js)/i.test(indexHtml)) {
  errors.push('index.html must not load external CDN scripts.');
}

const localAssetRefs = [
  'assets/preview.png',
  'src/styles/main.css',
  'src/main.js',
  'examples/embed-demo.html',
  'src/lib/herbal-tea-compass.js',
  'src/lib/index.d.ts',
  'data/herbal-tea-compass.json'
];
for (const rel of localAssetRefs) {
  try {
    await access(path.join(rootDir, rel));
  } catch {
    errors.push(`Missing required file: ${rel}`);
  }
}

const previewStat = await stat(path.join(rootDir, 'assets/preview.png')).catch(() => null);
if (!previewStat || previewStat.size < 80 * 1024) {
  errors.push('assets/preview.png must exist and be > 80KB.');
}

// 4. Validate compiled JSON dataset matches SDK counts
const compiledJson = JSON.parse(
  await readFile(path.join(rootDir, 'data/herbal-tea-compass.json'), 'utf8')
);
if (BOTANICALS.length < 60) {
  errors.push(`Expected >= 60 botanicals, found ${BOTANICALS.length}`);
}
if (compiledJson.counts.botanicals !== BOTANICALS.length) {
  errors.push('data/herbal-tea-compass.json botanicals count out of sync; run npm run build:data.');
}
if (CONSTITUTIONS.length !== 10) {
  errors.push(`Expected 10 (9+1) constitutions, found ${CONSTITUTIONS.length}`);
}
if (TEA_PRESETS.length !== 12) {
  errors.push(`Expected 12 viral/classic presets, found ${TEA_PRESETS.length}`);
}
if (SOLAR_TERMS.length !== 24) {
  errors.push(`Expected 24 solar terms, found ${SOLAR_TERMS.length}`);
}

if (errors.length > 0) {
  console.error('[check] Integrity check FAILED:');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(
  `[check] OK — ${BOTANICALS.length} botanicals, ${CONSTITUTIONS.length} constitutions, ${TEA_PRESETS.length} presets, ${SOLAR_TERMS.length} solar terms, syntax & HTML refs verified.`
);
