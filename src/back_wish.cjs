// Card BACK, "wish" version: two-tone Lilja (art/lilja_wish_galaxy_mono.png) on the night,
// her cape a piece of the sky; stardust from the cape gathers into the 白線 and flies off as a paper plane.
// Childlike white doodles around her. 91 × 55 mm, 0.1 mm units.
const fs = require('fs');
const path = require('path');
const { hand, rng } = require('./lib.cjs');
const { lily } = require('./doodles.cjs');
const { whiteLine, paperPlane, handStar, speck, sand } = require('./sky.cjs');
const { kidStar, crescent, shine, gamepad, cookie } = require('./kid.cjs');
const { digits } = require('./back.cjs');
const { wobblyFrame } = require('./sky.cjs');
const C = require('./palette.cjs');
const WARM = C.warm, WARM_GLOW = C.warmGlow;

const W = 910, H = 550;
const WHITE = '#f6fbfd';

// art placement: full card height, right-aligned; the left strip is extra night in front of her face
const ART = { file: path.join(__dirname, '..', 'art', 'lilja_wish_galaxy_mono.png'), w: 2432, h: 1664 };
const S = H / ART.h;
const AX = W - ART.w * S;
const at = (px, py) => [AX + px * S, py * S];

function badge(x, y, h = 34) {
  const d = digits('07.24', 0, 0, h, WHITE);
  const padX = 18, padY = 13, bw = d.width + padX * 2, bh = h + padY * 2;
  return `<g transform="translate(${x} ${y}) rotate(-2)">
    ${wobblyFrame(0, 0, bw, bh, 14, WHITE, { size: 2.4, seed: 31 })}
    <g transform="translate(${padX + 3} ${padY})">${d.svg}</g></g>`;
}

// keep the sprinkled stars off her
function onFigure(x, y) {
  const inHead = ((x - 400) / 250) ** 2 + ((y - 205) / 200) ** 2 < 1;
  const inBody = x > 150 && x < 720 && y > 360;
  const inText = x > 670 && x < 900 && y > 370;
  return inHead || inBody || inText;
}

// extra: SVG drawn on top (used by the diptych drafts); gamepadAt: move the controller doodle
function back_wish({ bleed = 0, extra = '', gamepadAt = [94, 362] } = {}) {
  const vb = `${-bleed} ${-bleed} ${W + bleed * 2} ${H + bleed * 2}`;
  const img = `data:image/png;base64,${fs.readFileSync(ART.file).toString('base64')}`;
  // bottom bleed: a flipped copy continues the bust below the trim line
  const artSvg = `<image href="${img}" x="${AX}" y="0" width="${ART.w * S}" height="${H}" preserveAspectRatio="none"/>
    ${bleed ? `<g transform="translate(0 ${2 * H}) scale(1 -1)"><image href="${img}" x="${AX}" y="0" width="${ART.w * S}" height="${H}" preserveAspectRatio="none"/></g>` : ''}`;

  // sprinkled night: pen dots + a few small twinkles, never on her or the text
  const R = rng(5);
  let sky = '';
  let placed = 0;
  for (let t = 0; t < 600 && placed < 26; t++) {
    const x = 18 + R() * (W - 36), y = 18 + R() * (H - 36);
    if (onFigure(x, y)) continue;
    sky += placed % 6 === 0 ? handStar(x, y, 2.6 + R() * 2.2, WHITE, 50 + placed)
      : `<g opacity="${(0.45 + R() * 0.5).toFixed(2)}">${speck(x, y, 1.1 + R() * 1.4, R() < 0.25 ? C.tintDeep : WHITE, R)}</g>`;
    placed++;
  }

  // the 白線: stardust from the cape gathers into a line, loops once like a kid's drawing, ends at a paper plane
  const line = 'M 822 262 C 862 252, 893 222, 886 188 C 880 156, 846 150, 842 172 C 838 194, 872 196, 880 170 C 892 132, 840 92, 742 74';
  const name = hand('Lilja', 694, 428, 62, { fontName: 'IndieFlower.ttf', fill: WHITE, seed: 21, tracking: 2.5, jitter: 1.4 });

  const [hx, hy] = at(435, 1365);       // clasped hands (art px)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${W + bleed * 2}" height="${H + bleed * 2}">
  <defs><clipPath id="card"><rect x="${-bleed}" y="${-bleed}" width="${W + bleed * 2}" height="${H + bleed * 2}"/></clipPath></defs>
  <rect x="${-bleed}" y="${-bleed}" width="${W + bleed * 2}" height="${H + bleed * 2}" fill="${C.night}"/>
  <g clip-path="url(#card)">
    ${artSvg}
    ${sky}
    ${whiteLine(line, { color: WHITE, size: 2.8, solid: 1, dashed: 1, seed: 640 })}
    ${sand('M 800 268 C 812 266, 818 264, 824 262', { n: 6, spread: [1, 4], size: [1.8, 1.4], seed: 61, color: () => WHITE, stars: 0 })}
  </g>
  ${paperPlane(742, 74, 196, 0.95, { color: WHITE, wash: C.mist })}

  <!-- childlike doodles -->
  ${crescent(78, 86, 26, WHITE, 2, -24)}
  ${kidStar(124, 56, 7, WHITE, 11, 1.8)}
  ${cookie(150, 186, 14, WHITE, 72)}
  ${kidStar(44, 250, 6.5, C.tintDeep, 13, 1.8)}
  ${gamepad(gamepadAt[0], gamepadAt[1], 1.15, WHITE, 41)}
  ${shine(hx, hy, 58, 76, [198, 226, 254], WARM_GLOW, 31)}

  <!-- warm accent: the idol dream she holds — a warm star at her hands, a few warm sparks in the night -->
  <defs><radialGradient id="warmHalo">
    <stop offset="0" stop-color="${WARM_GLOW}" stop-opacity="0.55"/><stop offset="0.35" stop-color="${WARM}" stop-opacity="0.22"/>
    <stop offset="1" stop-color="${WARM}" stop-opacity="0"/></radialGradient></defs>
  <circle cx="216" cy="398" r="46" fill="url(#warmHalo)"/>
  ${kidStar(216, 398, 9.5, WARM, 15, 2.4)}
  ${kidStar(640, 158, 8, WARM, 14)}
  ${handStar(566, 40, 4.2, WARM, 81)}
  ${handStar(866, 330, 3.6, WARM, 82)}
  ${handStar(330, 30, 3.0, WARM_GLOW, 83)}

  ${name.svg}
  ${badge(696, 446)}
  <g transform="translate(60 488) rotate(-20) scale(0.62)">${lily(WHITE, { tint: C.mist, seed: 140 })}</g>
  ${extra}
</svg>`;
}

module.exports = { back_wish, W, H };
