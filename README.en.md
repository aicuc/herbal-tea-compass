<div align="center">

# 🍵 GuanCao (观草) — Oriental Herbal Tea & Thermal Balance Compass
### Interactive Botanical Tea Pairing, Four-Qi / Five-Flavors / Three-Jiao Simulator & 24-Solar-Term Apothecary Web Component

[**🇺🇸 English**](./README.en.md) · [**🇨🇳 简体中文**](./README.md)

[![Live Demo](https://img.shields.io/badge/🌐_Interactive_Compass-Live_Demo-287271?style=for-the-badge)](https://aicuc.github.io/herbal-tea-compass/?lang=en)
[![GitHub Stars](https://img.shields.io/github/stars/aicuc/herbal-tea-compass?style=for-the-badge&logo=github&color=c58b2a)](https://github.com/aicuc/herbal-tea-compass/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/aicuc/herbal-tea-compass?style=for-the-badge&logo=github&color=c0392b)](https://github.com/aicuc/herbal-tea-compass/network/members)
[![CI](https://img.shields.io/github/actions/workflow/status/aicuc/herbal-tea-compass/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/aicuc/herbal-tea-compass/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-5c7a4e?style=for-the-badge)](LICENSE)

**Why do viral “Astragalus + Jujube + Longan” herbal teas leave modern night-owls with acne, mouth ulcers, and sore throats?**  
*A zero-dependency Ming-Song Xuan-paper & celadon interactive pairing simulator, 64-item bilingual Medicine-Food dataset, and installable `<herbal-tea-compass>` Web Component.*

[**👉 Launch Interactive Compass (English)**](https://aicuc.github.io/herbal-tea-compass/?lang=en) · [**🧩 Web Component Embed Demo**](https://aicuc.github.io/herbal-tea-compass/examples/embed-demo.html) · [**🤝 Contribute a Recipe (Zero Code)**](https://github.com/aicuc/herbal-tea-compass/issues/new/choose)

</div>

---

## 📸 Preview

![GuanCao Oriental Botanical Tea Pairing & Thermal Balance Compass](assets/preview.png)

---

## 💡 The Problem GuanCao Solves

Millions of people copy trending herbal wellness teas from social media (*Astragalus + Red Dates + Longan + Apple*), only to suffer immediate throat inflammation, jawline breakouts, and restless sleep. Why?

- Modern screen-bound night-owls predominantly carry an **Upper-Heat Lower-Cold (`上热下寒`)** or **Damp-Heat (`湿热`)** baseline: floating heat in the head/throat trapped above a sluggish **Middle Jiao** and cold extremities below.
- Static recipe cards never show *how* warm-lifting & sweet-cloying herbs get stuck above a blocked Middle Jiao — or *how* adding **6g Ophiopogon (`麦冬`, cools Lung/Heart Yin)** + **3g Aged Tangerine Peel (`陈皮`, opens the Middle-Jiao pivot)** brings the formula back into golden harmony!

**GuanCao** turns classical Oriental *Fangjixue* (herbal formulation science) into a tactile, real-time physics compass on handmade Xuan rice-paper.

---

## ✨ Key Features

- 🧭 **Tactile Drag-to-Pot & Wooden Astrolabe Alchemy Compass (High-DPI HTML5 Canvas)**
  - **Compact 2-Column Apothecary Drawer Grid**: Zero wall-of-text fatigue (18+ herbs visible at once)—drag any botanical tile straight into the celadon teapot for concentric tea-ripples & synthesized Web Audio porcelain chimes; click/scroll orbiting herb medallions to step grams (`3g → 15g`) or flick outward to remove.
  - **Spin-to-Scrub 24-Solar-Term Wheel**: Grab and rotate the outer astrolabe ring continuously through `Start of Spring → Summer Solstice → Major Snow`, watching the seasonal sweet-spot arc glide live.
  - **🔥 Interactive Brewing Flame Slider (`3 min Quick Steep ⟷ 45 min Deep Decoction`)**: Simulates real-time tea-soup pigmentation, steam density, and extraction kinetics—flashing `💨 Volatile Oils Lost — Add Late!` past `20 min` for delicate flowers/leaves (`Peppermint / Rose / Perilla`) while extracting dense roots/beans (`Astragalus / Ophiopogon / Poria`) at `25–35 min`.
  - **Visual Three-Jiao Balance Meters & Counterweight Chips**: Scannable thermal sliders (`Upper · Middle · Lower Jiao`) and clickable diff pills (`− Longan` · `+ Ophiopogon 6g` · `+ Citrus Peel 3g`).
- ⚖️ **1-Click Smart Rebalance (`suggestCounterweights`)**
  - Diagnoses *Upper-Jiao Fire Traps*, *Cold Spleen Damage*, *Cloying Damp Overload*, and *Yin Scorching*, then rebalances gram weights and counter-herbs in a single click.
- 🛡️ **Hard Classical Contraindication & Safety Engine**
  - Flags **Eighteen Incompatibilities (`十八反`, e.g. Licorice × Sargassum)**, **Nineteen Antagonisms (`十九畏`, e.g. Clove × Curcuma)**, **Tonic vs Qi-Breaker clashes**, **Acute Cold/Fever tonic lock**, **Pregnancy cautions**, and **Glycemic load**.
- 📜 **2x Retina Xuan-Paper Recipe Scroll Exporter (`1200×1600` PNG)**, **🩺 30-Second Tongue/Symptom Check**, **🍵 Blind Pairing Case Quiz**, **🌙 Night Lantern Tea Mode**, and **🧭 Deep Links to Sister Project `GuanXue (3d-acupoint-atlas)`**.

---

## 📦 Install as a Web Component or Dataset SDK

Zero external runtime dependencies — works out-of-the-box in vanilla HTML, React, Vue, Svelte, Astro, or Node.js `>= 20`:

```bash
npm install github:aicuc/herbal-tea-compass
```

### 1. Drop-in `<herbal-tea-compass>` Custom Element

```html
<script type="module">
  import 'guancao-herbal-tea-compass/component';
</script>

<herbal-tea-compass
  constitution="upper-heat-lower-cold"
  pot="huangqi:10,hongzao:10,guiyuan:8,pingguo:15"
  theme="night"
  lang="en"
  style="width: 100%; height: 480px;">
</herbal-tea-compass>
```

### 2. Headless Pure-JS Pairing Engine & Bilingual Dataset

```js
import {
  botanicals,
  evaluateTeaFormula,
  suggestCounterweights
} from 'guancao-herbal-tea-compass/data';

const result = evaluateTeaFormula(
  [{ id: 'huangqi', grams: 10 }, { id: 'guiyuan', grams: 8 }],
  'upper-heat-lower-cold'
);
console.log(result.status, result.headlineEn);
// -> "fire-trap" "🔥 Upper-Jiao Fire Trap — Warm Qi Blocked Above!"

const rebalanced = suggestCounterweights(result.pot, 'upper-heat-lower-cold');
console.log(rebalanced.nextPot);
```

---

## 🚀 Local Development

```bash
git clone https://github.com/aicuc/herbal-tea-compass.git
cd herbal-tea-compass

npm start            # Start zero-dep dev server (http://127.0.0.1:4187)
npm run build:data   # Compile src/data/* -> data/herbal-tea-compass.json
npm run check        # Verify zero-dep, ESM syntax, HTML refs & dataset sync
npm test             # Run node:test suite
npm pack --dry-run   # Inspect publishable tarball
```

---

## 🌌 Open Interactive Atlas Ecosystem

Explore and ⭐ **Star / Fork** our sister zero-dependency interactive Web Component atlases:

| Project | Domain | Live Demo | Repository |
| :--- | :--- | :--- | :--- |
| **🏺 GuanXue (观穴)** | 3D Oriental Acupoint, Meridian & Bone-Cun Locating Atlas | [Live Demo](https://aicuc.github.io/3d-acupoint-atlas/) | [aicuc/3d-acupoint-atlas](https://github.com/aicuc/3d-acupoint-atlas) |
| **🎯 GuanJin (观筋)** | 3D Myofascial Trigger Point & Referred Pain Atlas | [Live Demo](https://aicuc.github.io/trigger-point-atlas/) | [aicuc/trigger-point-atlas](https://github.com/aicuc/trigger-point-atlas) |
| **🍵 GuanCao (观草)** | Oriental Botanical Tea Pairing, Thermal Balance & Solar-Term Compass | [Live Demo](https://aicuc.github.io/herbal-tea-compass/?lang=en) | [aicuc/herbal-tea-compass](https://github.com/aicuc/herbal-tea-compass) |
| **🏯 GuanGou (观构)** | 3D Classical Dougong Bracket & Timber Architecture Exploded Atlas | [Live Demo](https://aicuc.github.io/dougong-3d-atlas/) | [aicuc/dougong-3d-atlas](https://github.com/aicuc/dougong-3d-atlas) |
| **🚨 PoMen (破门)** | 3D EV Power-Loss Mechanical Door Release & Escape Atlas | [Live Demo](https://aicuc.github.io/ev-escape-atlas/) | [aicuc/ev-escape-atlas](https://github.com/aicuc/ev-escape-atlas) |
| **🏠 TouBi (透壁)** | 3D Home Hidden Plumbing, Odor & Leak X-Ray Sandbox | [Live Demo](https://aicuc.github.io/home-xray-lab/) | [aicuc/home-xray-lab](https://github.com/aicuc/home-xray-lab) |
| **💊 BianYao (辨药)** | Household OTC Drug Conflict & Hidden Ingredient Radar | [Live Demo](https://aicuc.github.io/otc-conflict-radar/) | [aicuc/otc-conflict-radar](https://github.com/aicuc/otc-conflict-radar) |

---

## 📄 License & Wellness Notice

Released under the **[MIT License](./LICENSE)**. For culinary wellness and cultural visualization only; not a substitute for professional medical advice.
