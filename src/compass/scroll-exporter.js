/**
 * GuanCao (观草) — 2x Retina Xuan-Paper Calligraphy Recipe Scroll PNG Exporter (1200 × 1600)
 * Generates shareable museum-grade recipe cards for Xiaohongshu / Instagram / WeChat / Reddit.
 */

function wrapText(ctx, text, maxWidth) {
  const isCjk = /[\u4e00-\u9fff]/.test(text);
  const units = isCjk ? Array.from(text) : text.split(' ');
  const lines = [];
  let current = '';

  for (const unit of units) {
    const candidate = current ? (isCjk ? current + unit : `${current} ${unit}`) : unit;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = unit;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function renderRecipeScrollDataUrl(evaluation, options = {}) {
  const lang = options.lang === 'en' ? 'en' : 'zh';
  const W = 1200;
  const H = 1600;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Handmade Xuan-Paper Background + Subtle Fiber Grain
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#f8f2e4');
  bg.addColorStop(0.5, '#f3ead6');
  bg.addColorStop(1, '#ebe0c7');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle rice-paper fibers
  ctx.strokeStyle = 'rgba(145, 118, 76, 0.07)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 220; i++) {
    const fx = (Math.sin(i * 91.7) * 0.5 + 0.5) * W;
    const fy = (Math.cos(i * 47.3) * 0.5 + 0.5) * H;
    const ang = (i % 9) * 0.35;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + Math.cos(ang) * 28, fy + Math.sin(ang) * 28);
    ctx.stroke();
  }

  // 2. Classical Ming-Song Double Book Frame (朱丝栏 / 乌丝栏)
  ctx.strokeStyle = '#9e7a47';
  ctx.lineWidth = 4;
  ctx.strokeRect(46, 46, W - 92, H - 92);
  ctx.strokeStyle = 'rgba(192, 57, 43, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(58, 58, W - 116, H - 116);

  // 3. Header & Cinnabar Chop Seal
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.roundRect(96, 94, 88, 88, 8);
  ctx.fill();
  ctx.strokeStyle = '#f8f2e4';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(104, 102, 72, 72);
  ctx.fillStyle = '#fff9ee';
  ctx.font = '700 28px "Kaiti SC", "STKaiti", "Songti SC", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('观草', 140, 134);
  ctx.fillText('合方', 140, 168);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#22302a';
  ctx.font = '700 46px "Songti SC", "STSong", Georgia, serif';
  ctx.fillText(
    lang === 'en' ? 'GuanCao · Botanical Tea Scroll' : '观草 · 节气食养合方茶笺',
    210,
    134
  );

  const term = evaluation.solarTerm;
  const dateStr = new Date().toISOString().slice(0, 10);
  ctx.fillStyle = '#5c6961';
  ctx.font = '500 24px "PingFang SC", Georgia, serif';
  ctx.fillText(
    lang === 'en'
      ? `Solar Term: ${term.zh} (${term.en}) · Lens: ${evaluation.constitution.en} · ${dateStr}`
      : `当令节气：${term.zh}（${term.climateZh}） · 体质透镜：${evaluation.constitution.zh} · ${dateStr}`,
    210,
    174
  );

  // Divider
  ctx.strokeStyle = 'rgba(34, 48, 42, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(96, 214);
  ctx.lineTo(W - 96, 214);
  ctx.stroke();

  // 4. Harmony Stamp & Four-Qi Summary Card
  const cardColor =
    evaluation.status === 'harmonious'
      ? '#287271'
      : evaluation.status === 'fire-trap' || evaluation.status === 'danger'
      ? '#c0392b'
      : '#c58b2a';

  ctx.fillStyle = 'rgba(255, 251, 242, 0.78)';
  ctx.strokeStyle = cardColor;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(96, 244, W - 192, 178, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = cardColor;
  ctx.font = '700 32px "Songti SC", "STSong", Georgia, serif';
  ctx.fillText(
    lang === 'en' ? evaluation.headlineEn : evaluation.headlineZh,
    128,
    296
  );

  ctx.fillStyle = '#22302a';
  ctx.font = '600 24px "PingFang SC", sans-serif';
  const qiTxt = (evaluation.qiScore > 0 ? '+' : '') + evaluation.qiScore;
  const moistTxt = (evaluation.moistDryScore > 0 ? '+' : '') + evaluation.moistDryScore;
  ctx.fillText(
    lang === 'en'
      ? `Harmony Fit: ${evaluation.harmonyScore}/100   |   Four-Qi: ${qiTxt}   |   Moist/Dry: ${moistTxt}   |   Total: ${evaluation.totalGrams}g`
      : `体质契合度：${evaluation.harmonyScore}/100   ｜   四气寒热：${qiTxt}   ｜   润燥化湿：${moistTxt}   ｜   总投量：${evaluation.totalGrams}g`,
    128,
    346
  );

  ctx.fillStyle = '#5c6961';
  ctx.font = '500 21px "PingFang SC", sans-serif';
  ctx.fillText(
    lang === 'en'
      ? `Three-Jiao State — Upper: ${evaluation.jiaoState.upper}, Middle: ${evaluation.jiaoState.middle}, Lower: ${evaluation.jiaoState.lower}`
      : `三焦气机显影 —— 上焦 ${evaluation.jiaoState.upper}  ·  中焦 ${evaluation.jiaoState.middle}（${
          evaluation.middleFlowOpen ? '枢机畅通' : '枢机偏滞'
        }）  ·  下焦 ${evaluation.jiaoState.lower}`,
    128,
    390
  );

  // 5. Botanical Ingredients Grid
  ctx.fillStyle = '#22302a';
  ctx.font = '700 30px "Songti SC", "STSong", Georgia, serif';
  ctx.fillText(
    lang === 'en' ? 'I · Botanical Formula & Weights' : '壹 · 投壶本草配伍明细',
    96,
    476
  );

  const pot = evaluation.pot || [];
  let yCursor = 504;
  pot.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 96 + col * 516;
    const by = 504 + row * 124;

    ctx.fillStyle = '#fcf8ef';
    ctx.strokeStyle = 'rgba(158, 122, 71, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, 492, 106, 12);
    ctx.fill();
    ctx.stroke();

    // Soup color swatch bar
    ctx.fillStyle = item.herb.soupColor;
    ctx.beginPath();
    ctx.roundRect(bx + 16, by + 20, 12, 66, 6);
    ctx.fill();

    ctx.fillStyle = '#22302a';
    ctx.font = '700 27px "Songti SC", "STSong", Georgia, serif';
    ctx.fillText(`${item.herb.zh} · ${item.herb.en}`, bx + 44, by + 48);

    ctx.fillStyle = '#c0392b';
    ctx.textAlign = 'right';
    ctx.font = '700 28px "PingFang SC", sans-serif';
    ctx.fillText(`${item.grams}g`, bx + 470, by + 48);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#5c6961';
    ctx.font = '500 19px "PingFang SC", sans-serif';
    ctx.fillText(
      lang === 'en'
        ? `${item.herb.qiLabel.en} (${item.herb.qiScore > 0 ? '+' : ''}${item.herb.qiScore}) · ${item.herb.meridiansEn.join('/')}`
        : `性${item.herb.qiLabel.zh} (${item.herb.qiScore > 0 ? '+' : ''}${item.herb.qiScore}) · 归${item.herb.meridians.join('、')}经`,
      bx + 44,
      by + 82
    );
    yCursor = Math.max(yCursor, by + 132);
  });

  // 6. Pairing Diagnosis & Brewing Ritual
  const diagTop = Math.max(890, yCursor + 28);
  ctx.fillStyle = '#22302a';
  ctx.font = '700 30px "Songti SC", "STSong", Georgia, serif';
  ctx.fillText(
    lang === 'en' ? 'II · Pairing Mechanism & Simmering Guide' : '贰 · 寒热升降解析与煎茶法度',
    96,
    diagTop
  );

  ctx.fillStyle = '#33423b';
  ctx.font = '500 23px "PingFang SC", sans-serif';
  const diagLines = wrapText(
    ctx,
    lang === 'en' ? evaluation.diagnosisEn : evaluation.diagnosisZh,
    W - 192
  ).slice(0, 4);
  diagLines.forEach((line, i) => {
    ctx.fillText(line, 96, diagTop + 46 + i * 36);
  });

  const brewY = diagTop + 46 + diagLines.length * 36 + 24;
  ctx.fillStyle = '#f3e7ce';
  ctx.beginPath();
  ctx.roundRect(96, brewY, W - 192, 82, 12);
  ctx.fill();
  ctx.fillStyle = '#22302a';
  ctx.font = '600 22px "PingFang SC", sans-serif';
  ctx.fillText(
    lang === 'en'
      ? `🍵 Brewing: ${evaluation.brewingGuideEn}`
      : `🍵 煎茶火候：${evaluation.brewingGuideZh}`,
    120,
    brewY + 48
  );

  // 7. Sister Acupoint Synergy
  const acuY = brewY + 126;
  ctx.fillStyle = '#22302a';
  ctx.font = '700 28px "Songti SC", "STSong", Georgia, serif';
  ctx.fillText(
    lang === 'en'
      ? 'III · GuanXue (观穴) Synergistic Acupoints'
      : '叁 · 经穴茶饮同调推荐（联动「观穴」3D 图谱）',
    96,
    acuY
  );

  evaluation.acupoints.slice(0, 2).forEach((pt, idx) => {
    const ax = 96 + idx * 516;
    ctx.fillStyle = '#e7f1ef';
    ctx.strokeStyle = '#287271';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(ax, acuY + 22, 492, 92, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#287271';
    ctx.font = '700 24px "Songti SC", Georgia, serif';
    ctx.fillText(`${pt.zh} · ${pt.code}`, ax + 24, acuY + 58);

    ctx.fillStyle = '#33423b';
    ctx.font = '500 19px "PingFang SC", sans-serif';
    ctx.fillText(lang === 'en' ? pt.roleEn : pt.roleZh, ax + 24, acuY + 92);
  });

  // 8. Footer Repository & Open-Source Stamp
  ctx.strokeStyle = 'rgba(34, 48, 42, 0.16)';
  ctx.beginPath();
  ctx.moveTo(96, H - 130);
  ctx.lineTo(W - 96, H - 130);
  ctx.stroke();

  ctx.fillStyle = '#22302a';
  ctx.font = '600 21px "PingFang SC", sans-serif';
  ctx.fillText(
    '🌐 Interactive Compass: https://aicuc.github.io/herbal-tea-compass/',
    96,
    H - 92
  );
  ctx.fillStyle = '#6c776f';
  ctx.font = '500 18px "PingFang SC", sans-serif';
  ctx.fillText(
    lang === 'en'
      ? 'Open-Source MIT · github.com/aicuc/herbal-tea-compass · Culinary wellness education only'
      : '开源项目 github.com/aicuc/herbal-tea-compass · 药食同源科普可视化，不替代医疗诊断',
    96,
    H - 64
  );

  return canvas.toDataURL('image/png');
}

export function downloadRecipeScrollPng(evaluation, options = {}) {
  const dataUrl = renderRecipeScrollDataUrl(evaluation, options);
  const link = document.createElement('a');
  const slug = evaluation.constitution?.id || 'brew';
  link.download = `guancao-tea-scroll-${slug}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  link.remove();
  return dataUrl;
}
