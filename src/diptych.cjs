// 「告知」— the light that crosses from the front onto the back.
// Geometry is shared by both sides so the rays line up when the two cards sit edge to edge
// (front on the left, back on the right) — the same edge you turn over when flipping one card.
// Card units: 0.1 mm, each card 910 × 550.
const { ink, rng } = require('./lib.cjs');
const { handStar, speck, paperPlane } = require('./sky.cjs');
const C = require('./palette.cjs');

const W = 910, H = 550;
const S = [128, 102];                 // the light on the front (warm star, upper left)
const TB = [216, 398];                // the warm star in her hands, on the back
const T = [W + TB[0], TB[1]];         // that point in front coordinates (cards butted, no gap)
const dx = T[0] - S[0], dy = T[1] - S[1], L = Math.hypot(dx, dy);
const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
const ROT = (Math.atan2(dy, dx) * 180) / Math.PI;

const GOLD = '#c9a35f', GOLD_LIGHT = '#e8c27a', INK = C.ink;
const f = (v) => v.toFixed(1);
const seg = (a, b) => `M ${f(a[0])} ${f(a[1])} L ${f(b[0])} ${f(b[1])}`;
const pen = (d, color, o = {}) => `<path fill="${color}" d="${ink(d, { thinning: 0.5, wobble: 0.25, step: 1, ...o })}"/>`;

// the rays: each starts near the light (fanned out across the beam) and aims at her hands
const RAYS = (() => {
  const R = rng(4), out = [];
  for (let i = -7; i <= 7; i++) {
    if (i === 0) continue;
    const off = i * 13 + (R() - 0.5) * 5, lead = 44 + Math.abs(i) * 7 + R() * 10;
    const O = [S[0] + nx * off + ux * lead, S[1] + ny * off + uy * lead];
    const kind = Math.abs(i) % 3 === 1 ? 'gold' : 'ink';
    const w = kind === 'gold' ? 1.7 + R() * 0.7 : 0.9 + R() * 0.6;
    out.push({ O, kind, w, seed: 300 + i, i });
  }
  return out;
})();

// point on the ray from O toward T at front-x = x
const onRay = (O, x) => [x, O[1] + (T[1] - O[1]) * (x - O[0]) / (T[0] - O[0])];
// outermost rays bound the soft light wedge
const EDGE = [RAYS[0], RAYS[RAYS.length - 1]];

// ---------------- front ----------------
function frontBeam({ bleed = 0 } = {}) {
  const R = rng(11);
  const xEnd = W + bleed + 2;
  let s = '';
  // soft wedge of light under the lines
  const [a, b] = EDGE;
  // fans out of the star itself (no hard start), widening to the outermost rays at the card edge
  const wedge = `M ${f(S[0])} ${f(S[1])} L ${f(onRay(a.O, xEnd)[0])} ${f(onRay(a.O, xEnd)[1])} L ${f(onRay(b.O, xEnd)[0])} ${f(onRay(b.O, xEnd)[1])} Z`;
  s += `<defs><linearGradient id="beamF" gradientUnits="userSpaceOnUse" x1="${S[0]}" y1="${S[1]}" x2="${W}" y2="${onRay(S, W)[1]}">
      <stop offset="0" stop-color="${C.warmGlow}" stop-opacity="0.30"/><stop offset="0.45" stop-color="${C.warmGlow}" stop-opacity="0.11"/>
      <stop offset="1" stop-color="${C.warmGlow}" stop-opacity="0.04"/></linearGradient>
    <linearGradient id="goldRay" gradientUnits="userSpaceOnUse" x1="${S[0]}" y1="${S[1]}" x2="${W}" y2="${onRay(S, W)[1]}">
      <stop offset="0" stop-color="#e3c27f"/><stop offset="0.5" stop-color="${GOLD}"/><stop offset="1" stop-color="#a9803f"/></linearGradient></defs>
    <path d="${wedge}" fill="url(#beamF)"/>`;
  for (const r of RAYS) {
    const end = onRay(r.O, xEnd);
    const op = r.kind === 'gold' ? 1 : 0.3 + 0.2 * (1 - Math.abs(r.i) / 7);
    s += `<g opacity="${op.toFixed(2)}">${pen(seg(r.O, end), r.kind === 'gold' ? 'url(#goldRay)' : INK, { size: r.w, taper: [0.4, 0], seed: r.seed })}</g>`;
  }
  // the 白線 = the central dashed ray, a paper plane riding it
  for (let u = 0.1, k = 0; ; u += 0.034, k++) {
    const p0 = [S[0] + dx * u, S[1] + dy * u], p1 = [S[0] + dx * (u + 0.017), S[1] + dy * (u + 0.017)];
    if (p0[0] > xEnd) break;
    s += pen(seg(p0, p1), INK, { size: 2.3, taper: [0.2, 0.2], seed: 400 + k });
  }
  const pu = 0.46;
  s += paperPlane(S[0] + dx * pu, S[1] + dy * pu, ROT, 0.8, { color: INK, wash: C.tint, seed: 720 });
  // sparks travelling with the light, kept inside the beam
  for (let k = 0; k < 14; k++) {
    const u = 0.14 + R() * 0.62, off = (R() - 0.5) * 2 * (78 * (1 - u * 0.75));
    const x = S[0] + dx * u + nx * off, y = S[1] + dy * u + ny * off;
    if (x > W - 12) continue;
    s += k % 3 === 0 ? handStar(x, y, 2.6 + R() * 1.6, GOLD, 500 + k) : `<g opacity="0.6">${speck(x, y, 1.2 + R(), INK, R)}</g>`;
  }
  return s;
}

// ---------------- back ----------------
// the same rays continue into the night as white / gold light and converge on the warm star
function backBeam({ bleed = 0 } = {}) {
  const R = rng(21);
  const x0 = W - bleed - 2;                     // front-x where the back (incl. bleed) begins
  const toB = ([x, y]) => [x - W, y];
  let s = '';
  const [a, b] = EDGE;
  const stopAt = (O) => { const d = Math.hypot(T[0] - O[0], T[1] - O[1]); return [T[0] - (T[0] - O[0]) / d * 20, T[1] - (T[1] - O[1]) / d * 20]; };
  const pa = toB(onRay(a.O, x0)), pb = toB(onRay(b.O, x0)), tip = TB;
  s += `<defs><linearGradient id="beamB" gradientUnits="userSpaceOnUse" x1="${f(pa[0])}" y1="${f((pa[1] + pb[1]) / 2)}" x2="${TB[0]}" y2="${TB[1]}">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.05"/><stop offset="0.75" stop-color="${C.warmGlow}" stop-opacity="0.16"/>
      <stop offset="1" stop-color="${C.warmGlow}" stop-opacity="0.28"/></linearGradient></defs>
    <path d="M ${f(pa[0])} ${f(pa[1])} L ${f(tip[0])} ${f(tip[1])} L ${f(pb[0])} ${f(pb[1])} Z" fill="url(#beamB)"/>`;
  for (const r of RAYS) {
    const p0 = toB(onRay(r.O, x0)), p1 = toB(stopAt(r.O));
    const gold = r.kind === 'gold';
    s += `<g opacity="${gold ? 0.95 : 0.5}">${pen(seg(p0, p1), gold ? GOLD_LIGHT : '#ffffff', { size: r.w * (gold ? 1 : 0.95), taper: [0, 0.55], seed: r.seed + 40 })}</g>`;
  }
  // the dashed 白線 arrives too, in white
  const uStart = (x0 - S[0]) / dx, uStop = 1 - 28 / L;
  for (let u = uStart, k = 0; u < uStop; u += 0.034, k++) {
    const p0 = [S[0] + dx * u, S[1] + dy * u], p1 = [S[0] + dx * Math.min(uStop, u + 0.017), S[1] + dy * Math.min(uStop, u + 0.017)];
    s += pen(seg(toB(p0), toB(p1)), '#ffffff', { size: 2.3, taper: [0.2, 0.2], seed: 450 + k });
  }
  for (let k = 0; k < 8; k++) {
    const u = uStart + 0.02 + R() * (uStop - uStart - 0.05), off = (R() - 0.5) * 2 * (22 * (1 - (u - uStart) / (uStop - uStart)) + 4);
    const p = toB([S[0] + dx * u + nx * off, S[1] + dy * u + ny * off]);
    s += k % 2 ? handStar(p[0], p[1], 2.4 + R(), GOLD_LIGHT, 560 + k) : `<g opacity="0.85">${speck(p[0], p[1], 1.3, '#ffffff', R)}</g>`;
  }
  return s;
}

module.exports = { frontBeam, backBeam, S, TB, W, H };
