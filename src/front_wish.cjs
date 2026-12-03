// Card FRONT, "day" side for the wish set. White paper = the daytime sky (the back is the night).
//  - a night band on the right (like a bank-card stripe, the same night as the back) carries
//    「葛城リーリヤ担当」 written vertically in white, with the warm star at its top
//  - the swoosh of the "Lanni P" signature turns into the 白線: a paper plane takes off from it,
//    loops once and flies into the band, turning from ink to white (day → night)
//  - contacts on a little luggage tag (she flew in from Sweden); blank lines to fill in by hand
//  - a childlike sun top-left, the daytime twin of the back's crescent
// 91 × 55 mm, 0.1 mm units.
const { ink, hand, rng } = require('./lib.cjs');
const { lily } = require('./doodles.cjs');
const { whiteLine, paperPlane, handStar, wobblyFrame, starfield, sand } = require('./sky.cjs');
const { kidStar, sun, cloud } = require('./kid.cjs');
const { svgPathProperties } = require('svg-path-properties');
const { signature } = require('./front.cjs');
const C = require('./palette.cjs');

const W = 910, H = 550;
const INK = C.ink;

// vertical handwriting, one glyph under the other; the long-vowel mark turns upright as in vertical text
function vertical(text, cx, top, size, { fill = INK, step = 1.04, seed = 5, fontName = 'Yomogi.ttf' } = {}) {
  let out = '', y = top, i = 0;
  for (const ch of text) {
    const w = hand(ch, 0, 0, size, { fontName, jitter: 0 }).width;
    const x0 = cx - w / 2, base = y + size * 0.86;
    let g = hand(ch, x0, base, size, { fontName, fill, seed: seed + i, jitter: 0.9 }).svg;
    if (ch === 'ー') g = `<g transform="rotate(90 ${cx} ${y + size * 0.52})">${g}</g>`;
    out += g;
    y += size * step; i++;
  }
  return { svg: out, bottom: y };
}

// night band on the right, like the stripe on a bank card: the same night as the back.
// 「葛城リーリヤ担当」 is written vertically in white inside it, and the warm star sits at its top.
const BAND_X = 800;
function bandShape() {
  const R = rng(81), ph = [R() * 6.3, R() * 6.3];
  const edge = [];
  for (let y = -40; y <= H + 40; y += 6) edge.push(`${(BAND_X + Math.sin(y / 47 + ph[0]) * 1.2 + Math.sin(y / 13 + ph[1]) * 0.5).toFixed(2)} ${y}`);
  return `M ${edge.join(' L ')} L ${W + 40} ${H + 40} L ${W + 40} -40 Z`;
}

function nightBand() {
  const cx = (BAND_X + W) / 2 + 2;
  const name = vertical('葛城リーリヤ', cx, 118, 40, { fill: '#ffffff', seed: 5 });
  const by = name.bottom + 16, bh = 86, bw = 50;
  const tag = vertical('担当', cx, by + 11, 30, { fill: '#ffffff', step: 1.08, seed: 9 });
  const textZone = (x, y) => Math.abs(x - cx) < 34 && y > 96 && y < by + bh + 12;
  const starZone = (x, y) => Math.hypot(x - cx, y - 62) < 34;
  // stardust spilling out of the band onto the paper at the bottom (as on the back)
  const spill = `M ${BAND_X + 14} 486 C ${BAND_X - 10} 500, ${BAND_X - 46} 508, ${BAND_X - 96} 530 S ${BAND_X - 150} 566, ${BAND_X - 170} 600`;
  const grain = (x, y, R) => (x > BAND_X + 1.5 ? (R() < 0.75 ? '#ffffff' : C.lilja) : (R() < 0.7 ? INK : '#2B4563'));
  return `<path d="${bandShape()}" fill="${C.night}"/>
    ${starfield(BAND_X + 8, 8, W - BAND_X - 14, H - 16, { n: 22, crosses: 4, big: 0, seed: 9, avoid: (x, y) => textZone(x, y) || starZone(x, y) })}
    ${name.svg}
    ${wobblyFrame(cx - bw / 2, by, bw, bh, 12, '#ffffff', { size: 2.2, seed: 47 })}
    ${tag.svg}
    ${sand(spill, { n: 22, spread: [1.2, 10], size: [2.0, 1.3], seed: 17, color: grain, stars: 0.08 })}`;
}

// luggage tag with the three blank contact lines
function luggageTag() {
  const x = 62, y = 404, w = 368, h = 122, cut = 26;
  const outline = `M ${x + cut} ${y} L ${x + w - 10} ${y} Q ${x + w} ${y} ${x + w} ${y + 10} L ${x + w} ${y + h - 10} Q ${x + w} ${y + h} ${x + w - 10} ${y + h}
    L ${x + cut} ${y + h} L ${x} ${y + h - cut} L ${x} ${y + cut} L ${x + cut - 0.5} ${y + 0.5}`;
  const fillPath = outline.replace(/L \S+ \S+$/, 'Z');
  let s = `<path d="${fillPath}" fill="#ffffff"/>`;
  s += `<path fill="${INK}" d="${ink(outline, { size: 2.6, thinning: 0.35, taper: [0.03, 0.03], wobble: 0.5, step: 1, seed: 61 })}"/>`;
  // eyelet + a bit of string
  const ex = x + 22, ey = y + h / 2;
  s += `<path fill="${INK}" d="${ink(`M ${ex - 6} ${ey} C ${ex - 6} ${ey - 8}, ${ex + 6} ${ey - 8}, ${ex + 6} ${ey} C ${ex + 6} ${ey + 8}, ${ex - 6} ${ey + 8}, ${ex - 5.6} ${ey - 0.8}`, { size: 2.1, taper: [0, 0], seed: 62 })}"/>`;
  s += `<path fill="${INK}" d="${ink(`M ${ex - 2} ${ey - 2} C ${ex - 30} ${ey - 22}, ${ex - 44} ${ey + 6}, ${ex - 30} ${ey + 20} C ${ex - 20} ${ey + 30}, ${ex - 52} ${ey + 46}, ${ex - 58} ${ey + 36}`, { size: 2.1, taper: [0.05, 0.4], seed: 63 })}"/>`;
  // dashed fold line next to the eyelet
  s += `<path fill="${INK}" d="${ink(`M ${x + 46} ${y + 12} L ${x + 46} ${y + h - 12}`, { size: 1.5, taper: [0.1, 0.1], seed: 64 })}" opacity="0.35"/>`;
  const rows = ['REDNOTE :', 'X :', 'Mail :'];
  rows.forEach((label, i) => {
    const ry = y + 36 + i * 36;
    s += hand(label, x + 62, ry, 25, { fontName: 'IndieFlower.ttf', fill: INK, seed: 70 + i, tracking: 0.5 }).svg;
    const lx = x + 62 + (i === 0 ? 112 : i === 1 ? 40 : 66);
    s += `<path fill="${INK}" d="${ink(`M ${lx} ${ry + 5} C ${lx + 80} ${ry + 6.5}, ${x + w - 90} ${ry + 4.5}, ${x + w - 18} ${ry + 5.5}`, { size: 1.9, thinning: 0.3, taper: [0.03, 0.08], wobble: 0.4, seed: 75 + i })}"/>`;
  });
  return `<g transform="rotate(-3 ${x + w / 2} ${y + h / 2})">${s}</g>`;
}

// evenly dashed pen line (the plane's fresh trail)
function dashed(d, { dash = 9, gap = 7, size = 2.6, seed = 730, color = INK } = {}) {
  const p = new svgPathProperties(d);
  const L = p.getTotalLength();
  let out = '';
  for (let t = 0; t < L - 2; t += dash + gap) {
    const pts = [];
    for (let u = t; u <= Math.min(L, t + dash) + 0.01; u += 1.5) { const q = p.getPointAtLength(Math.min(u, L)); pts.push(`${q.x.toFixed(1)} ${q.y.toFixed(1)}`); }
    out += `<path fill="${color}" d="${ink('M ' + pts.join(' L '), { size, thinning: 0.4, taper: [0.25, 0.25], step: 0.5, seed: seed++ })}"/>`;
  }
  return out;
}

function front_wish({ bleed = 0 } = {}) {
  const vb = `${-bleed} ${-bleed} ${W + bleed * 2} ${H + bleed * 2}`;
  // signature placed so its long swoosh ends at (≈673, 282)
  const sig = `<g transform="translate(-10 10) scale(0.92)">${signature()}</g>`;
  // the 白線 picks up where the swoosh ends, loops once, then flies into the night band, where it turns white
  const trail = 'M 674 280 C 706 262, 744 232, 740 196 C 736 162, 688 162, 690 196 C 692 228, 742 230, 752 192';
  const trail2 = 'M 752 192 C 770 150, 800 120, 834 104';
  const [px, py] = [834, 104];                       // plane tail = end of the trail
  const [sx, sy] = [(BAND_X + W) / 2 + 2, 60];        // warm star at the top of the band
  const rot = (Math.atan2(sy - py, sx - px) * 180) / Math.PI;
  const hej = hand('Hej!', 118, 98, 34, { fontName: 'IndieFlower.ttf', fill: INK, seed: 31, tracking: 1, jitter: 1.2 });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${W + bleed * 2}" height="${H + bleed * 2}">
  <rect x="${-bleed}" y="${-bleed}" width="${W + bleed * 2}" height="${H + bleed * 2}" fill="${C.paper}"/>
  <defs><radialGradient id="warmHaloF">
    <stop offset="0" stop-color="${C.warmGlow}" stop-opacity="0.75"/><stop offset="0.45" stop-color="${C.warm}" stop-opacity="0.25"/>
    <stop offset="1" stop-color="${C.warm}" stop-opacity="0"/></radialGradient></defs>

  ${sun(70, 74, 15, INK, 81)}
  ${hej.svg}
  ${cloud(430, 92, 1.0, INK, 91, C.tint)}
  ${cloud(560, 150, 0.7, INK, 92, C.tint)}

  ${sig}
  ${whiteLine(trail, { color: INK, size: 2.8, solid: 1, dashed: 1, seed: 700 })}
  ${dashed(trail2)}

  ${nightBand()}
  <defs><clipPath id="bandClip"><path d="${bandShape()}"/></clipPath></defs>
  <g clip-path="url(#bandClip)">${dashed(trail2, { color: '#ffffff' })}</g>
  <circle cx="${sx}" cy="${sy}" r="32" fill="url(#warmHaloF)"/>
  ${kidStar(sx, sy, 11, C.warm, 15, 2.6)}
  ${paperPlane(px, py, rot, 0.8, { color: '#ffffff', wash: C.mist, seed: 720 })}

  ${luggageTag()}
  <g transform="translate(626 470) rotate(-24) scale(0.82)">${lily(INK, { tint: C.tint, seed: 150 })}</g>
</svg>`;
}

module.exports = { front_wish, W, H };
