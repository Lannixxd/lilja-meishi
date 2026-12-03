// Card FRONT — 91 × 55 mm, drawn in 0.1 mm units (910 × 550)
const { ink, hand, measure } = require('./lib.cjs');
const { lily } = require('./doodles.cjs');
const { sand, starfield, wobblyFill } = require('./sky.cjs');
const { rng } = require('./lib.cjs');
const C = require('./palette.cjs');

const W = 910, H = 550;

// "Lanni P" — a hand-drawn signature built from centre-lines, inked with perfect-freehand
function signature() {
  const S = (d, o = {}) => `<path d="${ink(d, { size: 7.2, thinning: 0.62, wobble: 0.6, ...o })}"/>`;
  let s = '';
  // L : entry hook, leaning stem, little loop, then the long swoosh under the whole name
  s += S('M 182 182 C 176 150, 128 156, 140 192 C 152 228, 140 292, 116 346 C 106 368, 76 362, 92 344 C 112 324, 168 340, 232 346 C 380 360, 560 348, 742 296',
    { taper: [0.03, 0.22], size: 7.6, seed: 11 });
  // a
  s += S('M 263 272 C 248 254, 208 268, 206 304 C 204 334, 236 338, 259 296 C 263 285, 266 270, 267 262 C 265 285, 260 312, 266 326 C 270 334, 282 326, 290 312',
    { taper: [0.08, 0.05], seed: 12 });
  // n
  s += S('M 290 312 C 294 290, 300 268, 302 262 C 300 285, 296 310, 293 330 C 300 295, 315 265, 335 264 C 352 263, 350 290, 345 310 C 342 325, 348 334, 362 322',
    { taper: [0.02, 0.04], seed: 13 });
  // n
  s += S('M 362 322 C 368 300, 372 280, 374 264 C 372 290, 368 312, 366 330 C 372 296, 388 265, 408 264 C 425 263, 423 290, 418 310 C 415 325, 421 334, 436 322',
    { taper: [0.02, 0.04], seed: 14 });
  // i + dot
  s += S('M 436 322 C 442 300, 446 282, 448 266 C 446 290, 442 312, 444 326 C 447 334, 458 330, 472 316',
    { taper: [0.02, 0.2], seed: 15 });
  s += S('M 452 236 C 456 233, 461 231, 465 230', { size: 9, taper: [0.1, 0.4], seed: 16 });
  // P : tall stem dropping below the line + generous bowl
  s += S('M 588 236 C 584 300, 576 380, 564 456', { taper: [0.05, 0.35], size: 7.8, seed: 17 });
  s += S('M 556 274 C 574 246, 612 232, 648 238 C 694 248, 700 318, 642 336 C 622 342, 602 340, 586 330',
    { taper: [0.12, 0.25], size: 7.8, seed: 18 });
  return `<g fill="${C.ink}">${s}</g>`;
}

function contacts() {
  const rows = ['REDNOTE :', 'X ( Twitter ) :', 'Mail :'];
  let s = '';
  rows.forEach((label, i) => {
    const y = 420 + i * 42;
    s += hand(label, 76, y, 29, { fontName: 'IndieFlower.ttf', fill: C.ink, seed: 40 + i, tracking: 0.6 }).svg;
    // blank, hand-ruled line to write on
    s += `<path fill="${C.ink}" d="${ink(`M 70 ${y + 9} C 200 ${y + 10.5}, 330 ${y + 8.5}, ${452 - i * 6} ${y + 9.5}`, { size: 2.6, thinning: 0.3, wobble: 0.5, taper: [0.02, 0.06], seed: 50 + i })}"/>`;
  });
  return `<g transform="rotate(-3.2 70 470)">${s}</g>`;
}

function header() {
  const size = 50;
  const name = hand('葛城リーリヤ', 74, 110, size, { fontName: 'Yomogi.ttf', fill: C.ink, tracking: 1.5, seed: 5, jitter: 1.1 });
  const bx = 74 + name.width + 14, by = 72, bw = 84, bh = 46;
  const tag = hand('担当', bx + 9, by + 37, 33, { fontName: 'Yomogi.ttf', fill: '#fff', tracking: 0, seed: 9, jitter: 0.8 });
  return `${name.svg}
    <g transform="rotate(-1.5 ${bx + bw / 2} ${by + bh / 2})">${wobblyFill(bx, by, bw, bh, 10, C.ink, { seed: 3, amp: 0.8 })}</g>
    ${tag.svg}`;
}

// right-hand band = a strip of night sky with a real white line (「白線」= a contrail) running down it;
// at the bottom the line breaks up and spills out onto the paper as flowing sand.
const BAND = 852;
function band() {
  const x = BAND, cx = x + 30;
  // hand-cut left edge: a slow, slightly uneven line instead of a ruler-straight one
  const R = rng(81);
  const ph = [R() * 6.3, R() * 6.3];
  const edge = [];
  for (let y = -40; y <= H + 40; y += 6) edge.push(`${(x + Math.sin(y / 47 + ph[0]) * 1.1 + Math.sin(y / 13 + ph[1]) * 0.45).toFixed(2)} ${y}`);
  const shape = `M ${edge.join(' L ')} L ${W + 40} ${H + 40} L ${W + 40} -40 Z`;
  const line = `M ${cx + 4} -12 C ${cx - 10} 80, ${cx + 10} 170, ${cx - 2} 250 C ${cx - 8} 300, ${cx + 2} 336, ${cx} 362`;
  let dashes = '';
  let y = 372, k = 0;
  while (y < 430) {
    const len = 13 - k * 2.2;
    dashes += `<path fill="#fff" d="${ink(`M ${cx} ${y} Q ${cx + 0.8} ${y + len / 2} ${cx - 0.6} ${y + len}`, { size: 3.6 - k * 0.3, taper: [0.25, 0.3], seed: 520 + k })}"/>`;
    y += len + 8 + k * 3; k++;
  }
  const spill = `M ${cx} 434 C ${cx - 6} 470, ${cx - 46} 488, ${cx - 92} 512 S ${cx - 150} 560, ${cx - 170} 600`;
  const onBand = (px) => px > x + 1.5;
  const grain = (px, py, Rr) => (onBand(px) ? (Rr() < 0.7 ? '#fff' : C.lilja) : (Rr() < 0.65 ? C.ink : '#2B4563'));
  return `<path d="${shape}" fill="${C.ink}"/>
    ${starfield(x + 8, 6, W - x - 16, H - 170, { n: 16, crosses: 4, big: 1, seed: 9 })}
    <path fill="#fff" d="${ink(line, { size: 4.6, thinning: 0.35, taper: [0.02, 0.06], wobble: 0.4, seed: 500 })}"/>
    ${dashes}
    ${sand(spill, { n: 26, spread: [1.2, 11], size: [2.1, 1.3], seed: 17, color: grain, stars: 0.07 })}`;
}

// the tail of the signature's swoosh scatters into stardust that drifts into the night band
function swooshDust() {
  const grain = (px, py, Rr) => (px > BAND + 1.5 ? '#fff' : C.ink);
  return sand('M 762 285 C 792 277, 822 269, 872 257', { n: 8, spread: [0.5, 3], size: [1.9, 1.3], seed: 23, color: grain, stars: 0.12 });
}

function front({ bleed = 0 } = {}) {
  const vb = `${-bleed} ${-bleed} ${W + bleed * 2} ${H + bleed * 2}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${W + bleed * 2}" height="${H + bleed * 2}">
  <rect x="${-bleed}" y="${-bleed}" width="${W + bleed * 2}" height="${H + bleed * 2}" fill="${C.paper}"/>
  ${header()}
  <g transform="translate(-14 -22) scale(1.04)">${signature()}</g>
  ${contacts()}
  ${band()}
  ${swooshDust()}
  <g transform="translate(688 486) rotate(-28) scale(0.95)">${lily(C.ink, { tint: C.tint })}</g>
</svg>`;
}

module.exports = { front, signature, W, H };
