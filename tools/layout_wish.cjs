// Layout guide for the "wish × galaxy band" back (inspired by banner art where a sweeping curved band
// holds a whole other world and the character's hair flows into it).
// Writes two 1280×768 images (NovelAI-friendly size, ≈ card ratio 91:55):
//   reference/wish_layout_guide_{left,right}.png   annotated, for people
//   reference/wish_img2img_base_{left,right}.png   clean colour blocks, for img2img (composition lock)
// _left = Lilja on the left facing right, _right = Lilja on the right facing left
const path = require('path');
const { svgToPng, close } = require('../src/render.cjs');

const W = 910, H = 546; // card units, 1280×768 aspect

// crescent band: thin where it leaves her hair (A), widest under her, thin tip at the upper left (T)
const A = [742, 150], T = [58, 120];
const band = `M ${A} C 905 250, 800 575, 470 548 C 215 528, 70 380, ${T} C 135 330, 270 432, 470 428 C 660 424, 772 318, ${A} Z`;

function art({ labels, mirror = false }) {
  const stars = [];
  let s = 7;
  const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) {
    const t = R(), u = R();
    // scatter roughly inside the band: walk along the arc and offset
    const ang = Math.PI * (0.05 + 0.95 * t);
    const cx = 455 - Math.cos(ang) * 360, cy = 300 + Math.sin(ang) * 190 - 40 * (1 - t);
    stars.push(`<circle cx="${(cx + (u - 0.5) * 60).toFixed(1)}" cy="${(cy + (R() - 0.5) * 50).toFixed(1)}" r="${(0.8 + R() * 2).toFixed(1)}" fill="#fff" opacity="${(0.5 + R() * 0.5).toFixed(2)}"/>`);
  }
  // splashes leaving the band edge
  for (let i = 0; i < 22; i++) {
    const t = R();
    const x = 70 + t * 160, y = 110 - R() * 90 + t * 40;
    stars.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + R() * 2.5).toFixed(1)}" fill="#EAFDFF" opacity="0.85"/>`);
  }
  const L = (x0, y, n, t, a0 = 'start') => { const x = mirror ? W - x0 : x0; const anchor = mirror ? (a0 === 'start' ? 'end' : 'start') : a0; return labels
    ? `<g font-family="WenQuanYi Zen Hei, sans-serif"><circle cx="${x}" cy="${y - 6}" r="11" fill="#ffb347"/><text x="${x}" y="${y - 1.5}" font-size="13" text-anchor="middle" fill="#1b2530" font-weight="bold">${n}</text>
       <text x="${anchor === 'end' ? x - 16 : x + 16}" y="${y}" font-size="14.5" fill="#ffd08a" text-anchor="${anchor}">${t}</text></g>` : ''; };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="1280" height="768">
  <defs>
    <linearGradient id="g" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#1d3352"/><stop offset="0.45" stop-color="#2c5a86"/><stop offset="0.8" stop-color="#4b8db3"/><stop offset="1" stop-color="#9fd6e3"/>
    </linearGradient>
    <linearGradient id="mw" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#cdeff6" stop-opacity="0"/><stop offset="0.5" stop-color="#e9fbff" stop-opacity="0.55"/><stop offset="1" stop-color="#cdeff6" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="band"><path d="${band}"/></clipPath>
  </defs>
  <g transform="${mirror ? `translate(${W} 0) scale(-1 1)` : ''}">
  <rect width="${W}" height="${H}" fill="#141d28"/>
  <!-- body sits BEHIND the band, so the band crosses in front of her chest and hides the uniform -->
  <path d="M 470 345 C 520 318, 600 312, 660 318 C 720 324, 790 352, 850 420 L 860 546 L 455 546 Z" fill="#1d2a38" stroke="#dfe7ef" stroke-width="2.5"/>
  <path d="M 560 300 L 600 360 L 640 300" fill="#dfe7ef"/>
  <!-- galaxy band (her hair, turned into the night sky) -->
  <path d="${band}" fill="url(#g)"/>
  <g clip-path="url(#band)">
    <path d="M 70 200 C 160 420, 420 500, 620 470 C 760 440, 820 330, 760 190" fill="none" stroke="url(#mw)" stroke-width="46" stroke-linecap="round"/>
    ${stars.slice(0, 70).join('')}
    <!-- 白線: a tiny paper plane and its contrail inside the band -->
    <path d="M 205 455 C 280 470, 360 478, 430 474" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M 430 474 l 16 -5 l -11 -4 z" fill="#fff"/>
  </g>
  ${stars.slice(70).join('')}
  <!-- Lilja (placeholder blocks): bowed head facing left, hands with a star at her chin -->
  <path d="M 520 170 C 520 100, 590 70, 650 82 C 720 96, 760 150, 750 210 C 744 250, 735 280, 720 300 C 690 280, 640 300, 600 300 C 560 300, 530 270, 520 230 Z" fill="#e6edf4"/>
  <path d="M 520 205 C 515 245, 535 285, 572 300 C 560 275, 548 245, 546 210 Z" fill="#f3f6fa"/>
  <path d="M 700 150 C 720 140, 735 142, 745 150 C 720 160, 712 175, 708 190 Z" fill="#e6edf4"/>
  <ellipse cx="545" cy="292" rx="24" ry="30" fill="#f3f6fa" transform="rotate(-15 545 292)"/>
  <path d="M 536 258 l 3 10 l 10 3 l -10 3 l -3 10 l -3 -10 l -10 -3 l 10 -3 z" fill="#fff"/>
  <!-- thin orbit ring behind her head, broken where the band leaves -->
  <path d="M 712 96 A 130 130 0 1 0 760 240" fill="none" stroke="#EAFDFF" stroke-width="1.6"/>
  ${labels ? `<g fill="none" stroke="#ffb347" stroke-width="1.4" stroke-dasharray="5 4">
      <rect x="150" y="150" width="250" height="140" rx="8"/>
      <rect x="250" y="40" width="150" height="80" rx="8"/></g>` : ''}
  </g>
  ${L(590, 64, '1', `莉莉娅：低头许愿，脸朝${mirror ? '右' : '左'}，手捧星星贴近下巴`)}
  ${L(840, 268, '2', '后脑勺的头发流出，变成星河带', 'end')}
  ${L(300, 395, '3', '星河带：几何弧形边缘，里面是银河')}
  ${L(70, 30, '4', '带子末端散成星尘飞溅')}
  ${L(260, 505, '5', '「白線」：纸飞机 + 飞机云在带子里')}
  ${L(165, 172, '6', '文字区：Lilja / 07.24（手写，白色）')}
  ${L(268, 62, '7', '小百合')}
  ${L(700, 120, '8', '细圆环（月轮/轨道），在带子出口处断开', 'end')}
</svg>`;
}

(async () => {
  const out = path.join(__dirname, '..', 'reference');
  // _left: Lilja on the left facing right (current choice); _right: Lilja on the right facing left
  for (const [tag, mirror] of [['left', true], ['right', false]]) {
    await svgToPng(art({ labels: true, mirror }), path.join(out, `wish_layout_guide_${tag}.png`), 1280, 768, 1);
    await svgToPng(art({ labels: false, mirror }), path.join(out, `wish_img2img_base_${tag}.png`), 1280, 768, 1);
  }
  await close();
  console.log('✓ reference/wish_layout_guide_{left,right}.png, reference/wish_img2img_base_{left,right}.png');
})();
