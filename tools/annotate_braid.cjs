// Design notes drawn over the NovelAI render (art/lilja_nai_v1.png):
// "the braid unravels into the Milky Way" — where the new galaxy stream should come from and go,
// what to inpaint, and what gets added by hand on the card.
const fs = require('fs');
const path = require('path');
const { svgToPng, close } = require('../src/render.cjs');

const W = 1216, H = 832;
const img = fs.readFileSync(path.join(__dirname, '..', 'art', 'lilja_nai_v1.png')).toString('base64');

// new stream: leaves the braid (back of her head), S-curves to the right, widening off the edge
const stream = 'M 648 214 C 720 170, 820 150, 930 190 C 1030 226, 1090 300, 1260 286 L 1260 520 C 1120 520, 1010 440, 930 360 C 850 290, 760 262, 664 262 Z';
// old band to inpaint away
const oldBand = 'M 168 698 L 470 548 L 1216 214 L 1216 522 L 600 640 L 350 620 Z';

const label = (x, y, n, t, anchor = 'start') => `
  <g font-family="WenQuanYi Zen Hei, sans-serif">
    <circle cx="${x}" cy="${y - 7}" r="14" fill="#ffb347"/>
    <text x="${x}" y="${y - 1}" font-size="17" text-anchor="middle" fill="#1b2530" font-weight="bold">${n}</text>
    <text x="${anchor === 'end' ? x - 22 : x + 22}" y="${y}" font-size="19" fill="#ffe2b0" text-anchor="${anchor}"
      stroke="#0d1230" stroke-width="5" paint-order="stroke">${t}</text></g>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#bfeaf5" stop-opacity="0.75"/><stop offset="0.35" stop-color="#6fb2d6" stop-opacity="0.6"/>
      <stop offset="1" stop-color="#3b74b8" stop-opacity="0.55"/></linearGradient>
    <pattern id="hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <rect width="12" height="12" fill="#ff5a5a" opacity="0.18"/><line x1="0" y1="0" x2="0" y2="12" stroke="#ff6b6b" stroke-width="3" opacity="0.7"/></pattern>
  </defs>
  <image href="data:image/png;base64,${img}" width="${W}" height="${H}"/>
  <!-- old band: remove -->
  <path d="${oldBand}" fill="url(#hatch)" stroke="#ff6b6b" stroke-width="2" stroke-dasharray="8 6"/>
  <!-- new stream from the braid -->
  <path d="${stream}" fill="url(#g)" stroke="#dff6ff" stroke-width="2.5" stroke-dasharray="10 7"/>
  <!-- strands turning into light near the braid -->
  <g fill="none" stroke="#eafdff" stroke-width="2" stroke-linecap="round" opacity="0.9">
    <path d="M 640 222 C 700 196, 760 186, 820 196"/><path d="M 646 240 C 712 222, 770 222, 840 236" stroke-dasharray="14 8"/>
    <path d="M 652 254 C 714 248, 770 256, 830 272" stroke-dasharray="6 9"/></g>
  <!-- blue ribbon floating along the stream edge -->
  <path d="M 672 262 C 760 300, 860 340, 940 400 C 990 436, 1040 470, 1100 488" fill="none" stroke="#7fb6ff" stroke-width="5" stroke-linecap="round" opacity="0.9"/>
  <!-- rim light -->
  <path d="M 600 120 C 640 160, 660 220, 650 300 M 600 420 C 640 470, 660 520, 690 620" fill="none" stroke="#9ff0ff" stroke-width="6" stroke-linecap="round" opacity="0.85"/>
  <!-- zones for things added on the card -->
  <g fill="none" stroke="#ffb347" stroke-width="2" stroke-dasharray="7 5">
    <rect x="890" y="590" width="300" height="200" rx="12"/>
    <rect x="930" y="40" width="270" height="130" rx="12"/>
    <rect x="18" y="140" width="150" height="330" rx="12"/></g>
  ${label(190, 676, '1', '旧带子：去掉（inpaint 时涂这里）')}
  ${label(700, 132, '2', '编发在这里解开，发丝 → 光丝 → 银河')}
  ${label(1196, 268, '3', '银河流向右侧，S 形，越来越宽，出画', 'end')}
  ${label(1100, 548, '4', '蓝色发带顺着银河边缘飘', 'end')}
  ${label(690, 660, '5', '银河在她后背、头发打淡青色轮廓光')}
  ${label(905, 620, '6', '文字区：Lilja / 07.24（我加）')}
  ${label(1190, 112, '7', '白线 + 纸飞机从银河飞出（我加）', 'end')}
  ${label(30, 160, '8', '脸前留白不够：')}
  <text x="30" y="192" font-family="WenQuanYi Zen Hei, sans-serif" font-size="17" fill="#ffe2b0" stroke="#0d1230" stroke-width="5" paint-order="stroke">合成时我把背景</text>
  <text x="30" y="216" font-family="WenQuanYi Zen Hei, sans-serif" font-size="17" fill="#ffe2b0" stroke="#0d1230" stroke-width="5" paint-order="stroke">往左延伸，让她</text>
  <text x="30" y="240" font-family="WenQuanYi Zen Hei, sans-serif" font-size="17" fill="#ffe2b0" stroke="#0d1230" stroke-width="5" paint-order="stroke">往右挪一点</text>
</svg>`;

(async () => {
  const out = path.join(__dirname, '..', 'reference', 'braid_galaxy_plan.png');
  await svgToPng(svg, out, W, H, 1);
  await close();
  console.log('✓', out);
})();
