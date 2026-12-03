// Card FRONT, diptych version 「告知」 — the light she prays toward.
// Placed left of the back (or turned over left→right), its beam lands on the warm star in her hands.
// Refs: Fra Angelico's Annunciation (a golden beam entering from the upper left), Jan van Eyck's
// Annunciation Diptych (two separate panels that speak to each other across their frames).
// Almost-empty pearl paper; the light, the 白線 riding the beam, and quiet type. 91 × 55 mm, 0.1 mm units.
const { hand } = require('./lib.cjs');
const { kidStar } = require('./kid.cjs');
const { signature } = require('./front.cjs');
const { frontBeam, S, W, H } = require('./diptych.cjs');
const C = require('./palette.cjs');
const CONFIG = require('./config.cjs');

const INK = C.ink, GREY = '#7a8794', GOLD = '#c9a35f';

function type(text, x, y, size, font, { fill = INK, tracking = 0, anchor = 'start' } = {}) {
  const w = hand(text, 0, 0, size, { fontName: font, tracking, jitter: 0 }).width;
  const x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
  return { svg: hand(text, x0, y, size, { fontName: font, fill, tracking, jitter: 0 }).svg, width: w };
}

function vert(text, cx, top, size, fill = INK) {
  let out = '', y = top;
  for (const ch of text) {
    const g = type(ch, cx, y + size * 0.86, size, 'ShipporiMincho.ttf', { fill, anchor: 'middle' }).svg;
    out += ch === 'ー' ? `<g transform="rotate(90 ${cx} ${y + size * 0.5})">${g}</g>` : g;
    y += size * 1.14;
  }
  return { svg: out, bottom: y };
}

// contact field, in the fine style of the first draft: tiny spaced-caps label, the number in a light weight,
// a hairline underneath. An empty value leaves the line blank, to fill in by hand.
const field = (label, value, x, y, w) => `${type(label, x, y, 10.5, 'Montserrat.ttf', { fill: GREY, tracking: 2.6 }).svg}
  ${value ? type(value, x, y + 23, 15, 'MontserratLight.ttf', { fill: INK, tracking: 2.2 }).svg : ''}
  <path d="M ${x} ${y + 31} H ${x + w}" stroke="${INK}" stroke-width="0.8" opacity="0.45"/>`;

// up to three fields, 180 apart, starting at the left margin
const contacts = () => CONFIG.contacts.slice(0, 3).map((c, i) => field(c.label, c.value, 72 + i * 180, 488, 150)).join('');

function front_diptych({ bleed = 0 } = {}) {
  const vb = `${-bleed} ${-bleed} ${W + bleed * 2} ${H + bleed * 2}`;
  const name = vert(CONFIG.idol, 850, 46, 23);
  const tagTop = name.bottom + 20;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${W + bleed * 2}" height="${H + bleed * 2}">
  <defs>
    <linearGradient id="paperD" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fdfcf9"/><stop offset="1" stop-color="#f4f5f3"/></linearGradient>
    <radialGradient id="lightD"><stop offset="0" stop-color="${C.warmGlow}" stop-opacity="0.95"/>
      <stop offset="0.4" stop-color="${C.warm}" stop-opacity="0.25"/><stop offset="1" stop-color="${C.warm}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect x="${-bleed}" y="${-bleed}" width="${W + bleed * 2}" height="${H + bleed * 2}" fill="url(#paperD)"/>

  <circle cx="${S[0]}" cy="${S[1]}" r="70" fill="url(#lightD)"/>
  ${frontBeam({ bleed })}
  ${kidStar(S[0], S[1], 16, C.warm, 15, 3)}

  ${name.svg}
  <path d="M 842 ${name.bottom + 9} H 858" stroke="${GOLD}" stroke-width="1.4"/>
  ${vert(CONFIG.role, 850, tagTop, 17).svg}

  ${type('PRODUCER', 72, 278, 10.5, 'Montserrat.ttf', { fill: GREY, tracking: 2.6 }).svg}
  <g transform="translate(40 230) scale(0.5)">${signature()}</g>

  ${contacts()}
</svg>`;
}

module.exports = { front_diptych, W, H };
