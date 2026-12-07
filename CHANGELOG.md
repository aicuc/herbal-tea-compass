# 📜 版本更新日志 · Changelog

All notable changes to **GuanCao (`guancao-herbal-tea-compass`)** are documented in this file.

## [1.2.0] — 2026-12-07 (Tactile Apothecary & Brewing Simulator Edition)

### ✨ Added & Upgraded
- **🗄️ 2-Column Tactile 中药百子柜 Apothecary Drawer Grid (`src/styles/main.css`, `src/main.js`)**:
  - Slashed frontend prose density by **70%+**: replaced multi-line herb descriptions with a compact, zero-fatigue 2-column draggable drawer grid (`药名 + 四气色标 + [?] 悬浮快览 + [+]`) showing 18+ botanicals simultaneously.
  - Collapsed the 3-line Solar Term banner into a 1-line interactive **Solar Term Pill (`❄️ 大雪 · 仲冬严寒 ▾`)**, expanding the Celestial Compass Canvas by **20%+**.
  - Replaced verbose diagnosis & safety paragraphs with **Visual Three-Jiao Balance Meters (`上焦 🔥 · 中焦 ⚖️ · 下焦 ❄️`)**, clickable **Counterweight Action Chips (`− 撤桂圆 · ↓ 黄芪 6g · + 麦冬 6g · + 陈皮 3g`)**, compact safety pills, and a collapsible `<details>` mechanism drawer.
- **🧲 Drag-to-Pot Tea-Ripple Splash, Draggable 24-Solar-Term Wooden Astrolabe & Web Audio Chimes (`src/compass/`)**:
  - Drag any herb drawer tile directly onto the Celestial Compass Teapot to trigger concentric tea-soup ripple splashes and a synthesized Web Audio celadon teacup water chime.
  - Grab and spin the outer **24-Solar-Term wheel** continuously like a physical wooden astrolabe (`立春 → 夏至 → 秋分 → 大雪`), shifting the seasonal sweet-spot arc live.
  - Click or scroll over orbiting herb medallions inside the Canvas to step gram weights (`3g → 15g`), or drag outward past the rim to flick them out of the pot.
- **🔥 Interactive `文武火煎煮时长滑块 (沸水闷泡 3min ⟷ 文火慢煎 45min)` (`evaluateBrewingExtraction`)**:
  - Real-time brewing extraction & volatile oil kinetics: watch tea-soup richness and rising steam brew from pale water to rich amber-crimson decoction while alerting `💨 久煎挥发油散失 · 宜后下!` after `20 min` for aromatic flowers/leaves (`薄荷 / 玫瑰 / 菊花 / 紫苏`) vs full polysaccharide extraction at `25–35 min` for dense roots/beans (`黄芪 / 麦冬 / 茯苓 / 黑豆`).

## [1.1.0] — 2026-12-07 (Global Open-Source Star & Fork Flagship Edition)

### ✨ Added
- Initial flagship release of **GuanCao (观草)**: Celestial Four-Qi / Five-Flavors / Three-Jiao Alchemy Compass, 64 bilingual Medicine-Food botanicals, 9+1 constitution lenses, 12 viral/classical presets, 1-click smart rebalance, 18-Incompatibilities safety engine, `1200×1600` 2x Retina Xuan-paper scroll PNG exporter, blind pairing quiz, `<herbal-tea-compass>` Web Component, and deep links to **GuanXue (`3d-acupoint-atlas`)**.
