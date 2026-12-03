// Card BACK — "night" side. 91 × 55 mm, 0.1 mm units.
// Deep navy everywhere, white as the only accent: Lilja herself, the 白線 (contrail), the stars.
const { ink, hand, rng } = require('./lib.cjs');
const { lilja } = require('./lilja.cjs');
const { lily } = require('./doodles.cjs');
const { sand, whiteLine, paperPlane, starfield, handStar, speck, wobblyFrame } = require('./sky.cjs');
const C = require('./palette.cjs');

const W = 910, H = 550;
const NIGHT = C.night;
const WHITE = '#ffffff';
const MIST = C.mist; // lighter navy wash for small fills

// Illustration area (left side, bleeds off the bottom edge)
const ART = { x: 70, y: 40, w: 470, h: 510 };

// hand-drawn squared digits (07.24 = Lilja's birthday)
function digits(str, x, y, h = 50, color = WHITE) {
  const w = h * 0.62, gap = h * 0.27;
  const shapes = {
    '0': [`M ${w * 0.32} 0 L ${w * 0.7} 0 Q ${w} 0 ${w} ${h * 0.2} L ${w} ${h * 0.8} Q ${w} ${h} ${w * 0.7} ${h} L ${w * 0.3} ${h} Q 0 ${h} 0 ${h * 0.8} L 0 ${h * 0.2} Q 0 0 ${w * 0.34} 0`],
    '7': [`M 0 ${h * 0.22} L 0 0 L ${w} 0 L ${w} ${h * 0.24} L ${w * 0.38} ${h}`],
    '2': [`M 0 ${h * 0.18} Q 0 0 ${w * 0.3} 0 L ${w * 0.74} 0 Q ${w} 0 ${w} ${h * 0.22} L ${w} ${h * 0.33} Q ${w} ${h * 0.5} ${w * 0.7} ${h * 0.5} L ${w * 0.3} ${h * 0.5} Q 0 ${h * 0.5} 0 ${h * 0.7} L 0 ${h} L ${w} ${h}`],
    '4': [`M ${w * 0.06} 0 L 0 ${h * 0.6} L ${w} ${h * 0.6}`, `M ${w * 0.74} ${h * 0.16} L ${w * 0.74} ${h}`],
  };
  let cx = x, out = '', seed = 900;
  for (const ch of str) {
    if (ch === '.') {
      out += `<g transform="translate(${cx + gap * 0.15} ${y + h - 4})">${speck(0, 0, 8.5, color, rng(seed++))}</g>`;
      cx += gap * 1.5;
      continue;
    }
    const strokes = shapes[ch].map((d) => `<path d="${ink(d, { size: h * 0.15, thinning: 0.3, taper: [0.06, 0.1], wobble: 0.5, step: 0.8, seed: seed++ })}"/>`).join('');
    out += `<g transform="translate(${cx} ${y}) skewX(-8)">${strokes}</g>`;
    cx += w + gap;
  }
  return { svg: `<g fill="${color}">${out}</g>`, width: cx - x - gap };
}

function badge(x, y) {
  const d = digits('07.24', 0, 0, 48);
  const padX = 24, padY = 18, bw = d.width + padX * 2, bh = 48 + padY * 2;
  return `<g transform="translate(${x} ${y}) rotate(-2)">
    ${wobblyFrame(0, 0, bw, bh, 18, WHITE, { size: 3, seed: 31 })}
    ${wobblyFrame(8, 8, bw - 16, bh - 16, 12, WHITE, { size: 1.5, seed: 57 })}
    <g transform="translate(${padX + 4} ${padY})">${d.svg}</g></g>`;
}

function placeholder() {
  const { x, y, w, h } = ART;
  const t1 = hand('Lilja illustration', x + 92, y + 250, 34, { fontName: 'IndieFlower.ttf', fill: WHITE, seed: 33, jitter: 0.6 });
  const t2 = hand('リーリヤのイラスト', x + 104, y + 300, 30, { fontName: 'Yomogi.ttf', fill: WHITE, seed: 34, jitter: 0.6 });
  return `<rect x="${x + 8}" y="${y + 8}" width="${w - 16}" height="${h + 40}" rx="26" fill="none" stroke="${WHITE}" stroke-width="2.4" stroke-dasharray="10 9" opacity="0.5"/>
    <g opacity="0.6">${t1.svg}${t2.svg}</g>`;
}

function artPlacement(art) {
  if (!art || !art.w) return null;
  const s = ART.h / art.h;
  const w = art.w * s;
  return { s, x: ART.x + (ART.w - w) / 2, y: ART.y, w, h: art.hPadded * s };
}

const TEXT_ZONE = (x, y) => x > 575 && x < 890 && y > 250 && y < 465;

/**
 * art: null            -> dashed placeholder (template)
 *      'sketch'        -> rough line-art composition sketch
 *      { href, w, h, hPadded, meta } -> illustration (background cut by build.cjs);
 *                         meta from tools/starshadow.py --style dark
 */
function back({ bleed = 0, art = null } = {}) {
  const vb = `${-bleed} ${-bleed} ${W + bleed * 2} ${H + bleed * 2}`;
  let artSvg = '', P = null;
  if (!art) artSvg = placeholder();
  else if (art === 'sketch') artSvg = `<g transform="translate(300 300) scale(1.02)">${lilja()}</g>`;
  else {
    P = artPlacement(art);
    artSvg = P
      ? `<image href="${art.href}" x="${P.x}" y="${P.y}" width="${P.w}" height="${P.h}" preserveAspectRatio="none"/>`
      : `<image href="${art.href}" x="${ART.x}" y="${ART.y}" width="${ART.w}" height="${ART.h + bleed}" preserveAspectRatio="xMidYMax slice"/>`;
  }
  const meta = P && art.meta;
  const toCard = ([u, v]) => [P.x + u * art.w * P.s, P.y + v * art.h * P.s];

  // stars that live inside her star-shadow
  let inShadow = '';
  if (meta && meta.star_spots) {
    const R = rng(404);
    meta.star_spots.forEach((pt, i) => {
      const [x, y] = toCard(pt);
      inShadow += i % 4 === 0 ? handStar(x, y, 3.2 + R() * 2.5, WHITE, 700 + i)
        : `<g opacity="${(0.55 + R() * 0.45).toFixed(2)}">${speck(x, y, 1.2 + R() * 1.3, i % 3 ? WHITE : C.lilja, R)}</g>`;
    });
  }

  // 「白線」: a paper plane draws a white line over her head; it breaks up and drifts down her back as sand
  const [ax, ay] = meta ? toCard(meta.anchor) : [189, 98];
  const trail = `M 802 102 C 690 44, 470 24, ${ax + 84} ${ay - 58} S ${ax + 8} ${ay - 20}, ${ax} ${ay}`;
  let flow = '';
  if (meta && meta.sand_path) {
    const [p0, p1, p2, p3] = meta.sand_path.map(toCard);
    flow = `M ${p0[0]} ${p0[1]} C ${p1[0]} ${p1[1]}, ${p2[0]} ${p2[1]}, ${p3[0]} ${p3[1]}`;
  }
  const grainColor = (x, y, R) => (R() < 0.7 ? WHITE : R() < 0.6 ? C.lilja : C.tintDeep);

  const name = hand('Lilja', 596, 330, 92, { fontName: 'IndieFlower.ttf', fill: WHITE, seed: 21, tracking: 3, jitter: 1.4 });
  const label = hand('白線', 0, 0, 24, { fontName: 'Yomogi.ttf', fill: WHITE, seed: 77, tracking: 3, jitter: 0.8 });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${W + bleed * 2}" height="${H + bleed * 2}">
  <defs><clipPath id="card"><rect x="${-bleed}" y="${-bleed}" width="${W + bleed * 2}" height="${H + bleed * 2}"/></clipPath></defs>
  <rect x="${-bleed}" y="${-bleed}" width="${W + bleed * 2}" height="${H + bleed * 2}" fill="${NIGHT}"/>
  <g clip-path="url(#card)">
    ${starfield(-bleed, -bleed, W + bleed * 2, H + bleed * 2, { n: 46, crosses: 8, big: 0, seed: 12, avoid: TEXT_ZONE })}
    ${artSvg}
    ${inShadow}
    ${whiteLine(trail, { size: 3.3, solid: 0.52, dashed: 0.76, seed: 610 })}
    ${sand(trail, { from: 0.68, to: 1, n: 16, spread: [1, 5], size: [2, 1.5], seed: 41, color: grainColor })}
    ${flow ? sand(flow, { n: 44, spread: [1.5, 14], size: [2.2, 1.3], seed: 43, color: grainColor, stars: 0.08 }) : ''}
  </g>
  ${paperPlane(802, 102, -26, 1.05, { wash: MIST })}
  <g opacity="0.9" transform="translate(704 108) rotate(23)">${label.svg}</g>
  ${name.svg}
  ${badge(598, 352)}
  ${handStar(566, 244, 12, WHITE, 5, { ticks: true })}${handStar(846, 214, 7.5, WHITE, 6)}${handStar(560, 486, 6, C.tintDeep, 7)}
  <g transform="translate(830 470) rotate(-20) scale(0.8)">${lily(WHITE, { tint: MIST, seed: 140 })}</g>
</svg>`;
}

module.exports = { back, digits, W, H, ART };
