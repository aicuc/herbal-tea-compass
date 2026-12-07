<div align="center">

# 🍵 观草 · 东方节气食养与「体质寒热 × 养生茶配伍」互动罗盘
### GuanCao — Interactive Oriental Botanical Tea Pairing, Thermal Balance & 24-Solar-Term Apothecary Compass

[**🇨🇳 简体中文**](./README.md) · [**🇺🇸 English**](./README.en.md)

[![Live Demo](https://img.shields.io/badge/🌐_在线交互罗盘-Live_Demo-287271?style=for-the-badge)](https://aicuc.github.io/herbal-tea-compass/)
[![GitHub Stars](https://img.shields.io/github/stars/aicuc/herbal-tea-compass?style=for-the-badge&logo=github&color=c58b2a)](https://github.com/aicuc/herbal-tea-compass/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/aicuc/herbal-tea-compass?style=for-the-badge&logo=github&color=c0392b)](https://github.com/aicuc/herbal-tea-compass/network/members)
[![CI](https://img.shields.io/github/actions/workflow/status/aicuc/herbal-tea-compass/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/aicuc/herbal-tea-compass/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-5c7a4e?style=for-the-badge)](LICENSE)

**为什么网红「黄芪苹果红枣桂圆水」别人喝了气色好，你连喝两天却满脸爆痘、口腔溃疡、嗓子冒烟？**  
*融合宋明《本草纲目》手工宣纸青瓷美学与多轴物理模拟的零依赖开源食养配伍罗盘、双语药食同源数据集与可嵌入 `<herbal-tea-compass>` Web Component。*

[**👉 立即打开在线互动罗盘 (Live Demo)**](https://aicuc.github.io/herbal-tea-compass/) · [**🧩 Web Component 嵌入示例**](https://aicuc.github.io/herbal-tea-compass/examples/embed-demo.html) · [**🤝 零代码贡献茶方 (Good First Issues)**](https://github.com/aicuc/herbal-tea-compass/issues/new/choose)

</div>

---

## 📸 预览截图 · Interactive Preview

![观草 GuanCao 东方节气食养与体质寒热养生茶配伍互动罗盘预览](assets/preview.png)

---

## 💡 解决什么真实痛点？ · Why GuanCao?

在小红书、微博与抖音热搜（`#黄芪苹果水越喝越上火#`、`#上热下寒体质怎么调#`、`#大雪节气养生#`、`#十八反十九畏配伍禁忌#`）中，数以百万计的现代久坐熬夜人群跟风照搬温补网红茶方，结果频频翻车：

1. **现代人十有七八属「上热下寒」或「湿热困脾」**：头面咽喉虚火飘浮（长痘、口干、溃疡、入睡难），中焦脾胃枢机淤堵，下焦小腹双脚却冰凉怕冷。
2. **传统图文笔记是静态碎片化的**：没人直观展示**为什么温升甘腻草本（黄芪 + 红枣 + 桂圆）会卡在中焦之上变成「上焦郁火」**，也没人动态演示加入反佐草本（如 `麦冬 6g 清润上焦` + `陈皮 3g 拨转中焦枢机` 或 `肉桂 3g 引火归元`）后指针如何回归平衡！

**观草 (`GuanCao`)** 将中医《方剂学》中的**四气寒热、五味归经、升降浮沉、三焦通塞与十八反安全红线**转化为一眼即懂的**博物级宣纸青瓷动态天象罗盘**。

---

## ✨ 核心特性 · Flagship Features

- 🧭 **投壶合方 · 可拖拽天象木轮罗盘（Tactile Drag-to-Pot & Astrolabe Wheel Canvas）**
  - **中药百子柜拖拽投壶**：零长文刷屏负担的紧凑双列药柜（同屏速览 18+ 味本草），直接将药材拖入中央茶壶即触发水波涟漪与青瓷茶盏清音；点击或滚轮拨动盘中草本药丸即可微调克重（`3g → 15g`），向外一拨即可移出茶壶。
  - **可旋转二十四节气木轮**：按住罗盘外圈即可连续拨转 `立春 → 夏至 → 秋分 → 大雪`，节气适宜寒温甜区随四季实时滑移。
  - **🔥 文武火煎煮时长滑块（`3min 沸水闷泡 ⟷ 45min 文火慢煎`）**：实时模拟茶汤色泽浓淡与蒸汽升腾——薄荷、玫瑰、菊花、紫苏久煎超 `20 min` 即闪烁 **`💨 久煎挥发油散失 · 宜后下!`**, 黄芪、麦冬、茯苓、黑豆慢煎 `25–35 min` 多糖津液尽出！
  - **内景 · 三焦平衡计量条 (`上焦心肺 · 中焦脾胃 · 下焦肝肾`)**：以直观寒热滑尺与加减药丸（`− 撤桂圆` · `+ 麦冬 6g` · `+ 陈皮 3g`）取代冗长段落。
- ⚖️ **「为什么你喝上火了」机理解析 + `一键配平改良` (`suggestCounterweights`)**
  - 一键撤去助火黏腻项、自动增补清润反佐与中焦理气枢机药，看着指针平滑归中、契合度跃升至 90+！
- 🩺 **9 + 1 体质底色透镜 & 30 秒舌象体感快测**
  - 完整覆盖 `上热下寒`（现代熬夜头号痛点）及九种标准体质（气虚、阳虚、阴虚、痰湿、湿热、气郁、血瘀、特禀、平和）。
- 🛡️ **硬核配伍安全红线引擎（Classical & Physiological Safety Engine）**
  - 自动拦截 **十八反**（如 `甘草 × 海藻`）、**十九畏**（如 `丁香 × 郁金`）、**参莱破气相恶**（`人参/西洋参/党参 × 莱菔子`）、**外感发烧闭门留寇禁补**、**孕期慎用/禁用**及**高糖 GI 升糖负荷**。
- 📜 **一键导出 `1200×1600` 2x Retina 宣纸书法茶方笺 PNG + 链接分享 (`?pot=...&const=...`)**
  - 生成带朱文印章、四气判词、本草克重、煎茶火候与配穴的博物级竖版宣纸图卡，一键分享小红书 / 微信 / Instagram。
- 🍵 **辨证配茶盲测 (`#quizToggleBtn`) + `🌙 夜读煎茶模式` + `🌐 中/英实时双语切换`**
- 🧭 **联动姐妹项目「观穴 (`3d-acupoint-atlas`)」经穴同调**
  - 每张茶方精准推荐 2 枚协同穴位（如 `涌泉 KI1 引火归元`、`太冲 LR3 疏肝降火`、`足三里 ST36 健脾化湿`），一键直达 3D 人体模型寻穴！

---

## 📦 作为 Web Component 或数据包安装使用 · Install & Embed

本项目 **零外部运行时依赖（Zero Runtime Dependencies）**，支持直接从 GitHub 或 npm 安装：

```bash
npm install github:aicuc/herbal-tea-compass
# 发布至 npm 后亦支持：
# npm install guancao-herbal-tea-compass
```

### 1. 一行标签嵌入 `<herbal-tea-compass>` Web Component（React / Vue / 原生 HTML 通用）

```html
<script type="module">
  import 'guancao-herbal-tea-compass/component';
</script>

<herbal-tea-compass
  constitution="upper-heat-lower-cold"
  pot="huangqi:10,hongzao:10,guiyuan:8,pingguo:15"
  theme="xuan"
  lang="zh"
  controls="true"
  style="width: 100%; height: 480px;">
</herbal-tea-compass>
```

### 2. 在 Node.js / Edge / 前端直接调用纯 JS 配伍计算引擎与 64 味双语本草 SDK

```js
import {
  botanicals,
  evaluateTeaFormula,
  suggestCounterweights
} from 'guancao-herbal-tea-compass/data';

const brew = [
  { id: 'huangqi', grams: 10 },
  { id: 'hongzao', grams: 10 },
  { id: 'guiyuan', grams: 8 }
];

const diag = evaluateTeaFormula(brew, 'upper-heat-lower-cold');
console.log(diag.status, diag.headlineZh);
// -> "fire-trap" "🔥 上焦郁火预警 · 虚不受补（越喝越上火！）"

const fix = suggestCounterweights(brew, 'upper-heat-lower-cold');
console.log(fix.labelZh, fix.nextPot);
// -> "⚖️ 一键配平：去桂圆 · 黄芪调为6g · 加麦冬6g · 加陈皮3g"
```

---

## 🚀 本地运行与测试 · Local Development

```bash
git clone https://github.com/aicuc/herbal-tea-compass.git
cd herbal-tea-compass

npm start            # 启动本地开发服 (默认 http://127.0.0.1:4187)
npm run build:data   # 从 src/data 生成最新 data/herbal-tea-compass.json
npm run check        # 校验零依赖、ESM 语法、HTML 引用与数据集完整性
npm test             # 运行全部 node:test 自动化单元测试
npm pack --dry-run   # 预检 npm 发布包结构
```

---

## 🌌 开源交互图谱矩阵 · Open Interactive Atlas Ecosystem

欢迎体验并 ⭐ **Star / Fork** 同系列**零外部运行时依赖、博物级视觉、可嵌入 Web Component** 的开源工具集：

| 项目 | 垂直领域 | 在线交互预览 | GitHub 仓库 |
| :--- | :--- | :--- | :--- |
| **🏺 观穴 GuanXue** | 3D 东方人体经络穴位与《人纪》骨度取穴图谱 | [在线体验](https://aicuc.github.io/3d-acupoint-atlas/) | [aicuc/3d-acupoint-atlas](https://github.com/aicuc/3d-acupoint-atlas) |
| **🎯 观筋 GuanJin** | 3D 肌筋膜激痛点与牵涉痛反查图谱 | [在线体验](https://aicuc.github.io/trigger-point-atlas/) | [aicuc/trigger-point-atlas](https://github.com/aicuc/trigger-point-atlas) |
| **🍵 观草 GuanCao** | 东方节气食养与「体质寒热 × 养生茶配伍」互动罗盘 | [在线体验](https://aicuc.github.io/herbal-tea-compass/) | [aicuc/herbal-tea-compass](https://github.com/aicuc/herbal-tea-compass) |
| **🏯 观构 GuanGou** | 3D 东方古建斗拱榫卯与屋顶规制爆炸拆解图谱 | [在线体验](https://aicuc.github.io/dougong-3d-atlas/) | [aicuc/dougong-3d-atlas](https://github.com/aicuc/dougong-3d-atlas) |
| **🚨 破门 PoMen** | 3D 新能源车断电机械开门与破窗逃生图谱 | [在线体验](https://aicuc.github.io/ev-escape-atlas/) | [aicuc/ev-escape-atlas](https://github.com/aicuc/ev-escape-atlas) |
| **🏠 透壁 TouBi** | 3D 房屋隐蔽工程与反味/漏水/串串房排查沙盘 | [在线体验](https://aicuc.github.io/home-xray-lab/) | [aicuc/home-xray-lab](https://github.com/aicuc/home-xray-lab) |
| **💊 辨药 BianYao** | 家庭药箱混吃冲突与中成药隐形西药雷达 | [在线体验](https://aicuc.github.io/otc-conflict-radar/) | [aicuc/otc-conflict-radar](https://github.com/aicuc/otc-conflict-radar) |

---

## 📄 开源协议与免责声明 · License & Disclaimer

- 本项目基于 **[MIT License](./LICENSE)** 开源，欢迎自由嵌入、二次开发与教学引用。
- **食养科普声明**：本工具聚焦《中国药典》药食同源目录与传统茶饮配伍文化数字化科普，不替代执业医师面诊与疾病处方。
