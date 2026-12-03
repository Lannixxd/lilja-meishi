// Hand-drawn sky kit for 「白線」 (lyrics & music: ナユタン星人; fans read the title as a contrail).
// Everything here is built from pen strokes (perfect-freehand), never from geometric primitives,
// so stars, grains, the plane and frames all keep a little hand-made wobble.
const { svgPathProperties } = require('svg-path-properties');
const { ink, rng } = require('./lib.cjs');
const C = require('./palette.cjs');

const f = (n) => Number(n).toFixed(2);

// ---------- marks ----------

// a pen dot: a very short stroke, so it is never a perfect circle
function speck(x, y, size, color, R) {
  const a = R() * Math.PI * 2, l = 0.25 + R() * 0.9;
  const d = `M ${f(x)} ${f(y)} L ${f(x + Math.cos(a) * l)} ${f(y + Math.sin(a) * l)}`;
  return `<path fill="${color}" d="${ink(d, { size, thinning: 0.2, taper: [0, 0], smoothing: 0.3, step: 0.3, seed: Math.floor(R() * 1e6) })}"/>`;
}

// a short flick (a grain caught mid-motion), oriented roughly along `ang`
function tick(x, y, len, size, ang, color, R) {
  const a = ang + (R() - 0.5) * 0.8;
  const d = `M ${f(x)} ${f(y)} Q ${f(x + Math.cos(a) * len * 0.5 + (R() - 0.5))} ${f(y + Math.sin(a) * len * 0.5 + (R() - 0.5))} ${f(x + Math.cos(a) * len)} ${f(y + Math.sin(a) * len)}`;
  return `<path fill="${color}" d="${ink(d, { size, thinning: 0.6, taper: [0.2, 0.6], step: 0.4, seed: Math.floor(R() * 1e6) })}"/>`;
}

// a twinkle drawn the way you'd doodle it: two crossing tapered strokes, slightly bent, uneven arms
function handStar(x, y, r, color, seed = 1, { ticks = false } = {}) {
  const R = rng(seed);
  const rot = (R() - 0.5) * 24;
  const r1 = r * (0.92 + R() * 0.2), r2 = r * (0.72 + R() * 0.2), b = r * 0.1;
  const st = (d, o = {}) => `<path d="${ink(d, { size: Math.max(1.3, r * 0.34), thinning: 0.75, taper: [0.5, 0.5], step: 0.35, wobble: 0, seed: Math.floor(R() * 1e6), ...o })}"/>`;
  let s = st(`M ${f(-b * 0.4)} ${f(-r1)} Q ${f(b)} 0 ${f(b * 0.3)} ${f(r1 * 0.95)}`);
  s += st(`M ${f(-r2)} ${f(b * 0.5)} Q 0 ${f(-b * 0.6)} ${f(r2 * 1.05)} ${f(-b * 0.2)}`);
  if (ticks) {
    const q = r * 0.5;
    s += st(`M ${f(q * 0.55)} ${f(-q * 0.55)} L ${f(q * 0.95)} ${f(-q * 0.95)}`, { size: Math.max(1, r * 0.16), taper: [0.3, 0.5] });
    s += st(`M ${f(-q * 0.6)} ${f(q * 0.5)} L ${f(-q * 0.9)} ${f(q * 0.85)}`, { size: Math.max(1, r * 0.16), taper: [0.3, 0.5] });
  }
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})" fill="${color}">${s}</g>`;
}

// ---------- flowing sand ----------

/**
 * Grains drifting along a centre path: tight at the start, fanning out.
 * Mostly pen dots, some flicks along the flow, the odd tiny star. Keep n small.
 * color(x, y, R) -> fill for a grain at that spot.
 */
function sand(d, { n = 30, spread = [1, 12], size = [2.2, 1.3], seed = 1, from = 0, to = 1, color, stars = 0.06 } = {}) {
  const p = new svgPathProperties(d);
  const L = p.getTotalLength();
  const R = rng(seed);
  const gauss = () => { let u = 0, v = 0; while (!u) u = R(); while (!v) v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  let out = '';
  for (let i = 0; i < n; i++) {
    const t = from + (to - from) * Math.pow(R(), 0.85);
    const u = (t - from) / (to - from || 1);
    const pt = p.getPointAtLength(t * L), tg = p.getTangentAtLength(t * L);
    const sig = spread[0] + (spread[1] - spread[0]) * u * (i % 3 === 0 ? 0.35 : 1);
    const off = gauss() * sig, along = gauss() * (1.5 + 4 * u);
    const x = pt.x - tg.y * off + tg.x * along, y = pt.y + tg.x * off + tg.y * along;
    const sz = (size[0] + (size[1] - size[0]) * u) * (0.65 + R() * 0.6);
    const col = color(x, y, R);
    const roll = R();
    if (roll < stars && u > 0.2) out += handStar(x, y, sz * 2.4, col, Math.floor(R() * 1e6));
    else if (roll < 0.3) out += tick(x, y, 2 + R() * 3, sz * 0.6, Math.atan2(tg.y, tg.x), col, R);
    else out += speck(x, y, sz, col, R);
  }
  return out;
}

// ---------- contrail: a real white line that breaks into dashes ----------
function whiteLine(d, { color = '#fff', size = 3.4, solid = 0.55, dashed = 0.78, seed = 600 } = {}) {
  const p = new svgPathProperties(d);
  const L = p.getTotalLength();
  const seg = (t0, t1) => {
    const pts = [];
    for (let t = t0; t <= t1 + 1e-6; t += 0.01) { const q = p.getPointAtLength(t * L); pts.push(`${f(q.x)} ${f(q.y)}`); }
    return 'M ' + pts.join(' L ');
  };
  let s = `<path fill="${color}" d="${ink(seg(0, solid), { size, thinning: 0.45, taper: [0.25, 0.04], wobble: 0.5, step: 1, seed: seed++,
    pressure: (t) => 0.35 + 0.35 * t + 0.08 * Math.sin(t * 9) })}"/>`;
  let t = solid + 0.014, k = 0;
  while (t < dashed) {
    const prog = (t - solid) / (dashed - solid);
    const len = 0.032 * (1 - prog) + 0.007;
    s += `<path fill="${color}" d="${ink(seg(t, Math.min(dashed, t + len)), { size: size * (1 - prog * 0.35), thinning: 0.4, taper: [0.3, 0.35], step: 0.6, seed: seed++ })}"/>`;
    t += len + 0.014 + 0.022 * prog + (k++ % 2) * 0.005;
  }
  return s;
}

// ---------- paper plane, sketched ----------
function paperPlane(x, y, rot = -20, scale = 1, { color = '#fff', wash = null, seed = 640 } = {}) {
  const S = (d, o = {}) => `<path d="${ink(d, { size: 2.6, thinning: 0.5, taper: [0.15, 0.25], wobble: 0.25, step: 0.6, seed: seed++, ...o })}"/>`;
  let s = '';
  if (wash) s += `<path d="M 1 1 C 16 -4, 34 -8, 47 -4 C 34 2, 22 6, 12 10 Z" fill="${wash}" transform="translate(2 2)"/>`;
  // upper wing: nose → back corner → fold (strokes overshoot a little, like a quick sketch)
  s += S('M -2 0.5 C 14 -0.5, 32 -2.5, 48 -4.5');
  s += S('M 49 -4 C 36 -7, 20 -12, 5 -17.5');
  s += S('M 6 -16 C 4 -10, 2 -5, 0.5 1', { size: 2.2 });
  // keel underneath
  s += S('M 47 -3 C 36 1, 24 5, 12.5 10', { size: 2.2 });
  s += S('M 13 9.5 C 12 6.5, 11 4, 10 1.5', { size: 1.9, taper: [0.2, 0.5] });
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})" fill="${color}">${s}</g>`;
}

// ---------- starfield ----------
/**
 * Sparse, uneven hand-drawn starfield. `avoid(x,y)` -> true to skip a spot.
 */
function starfield(x, y, w, h, { n = 40, crosses = 7, big = 2, seed = 5, color = '#fff', avoid = () => false } = {}) {
  const R = rng(seed);
  let s = '';
  let placed = 0, tries = 0;
  while (placed < n && tries < n * 20) {
    tries++;
    const sx = x + R() * w, sy = y + R() * h;
    if (avoid(sx, sy)) continue;
    if (placed < big) s += handStar(sx, sy, 7 + R() * 4, color, Math.floor(R() * 1e6), { ticks: true });
    else if (placed < big + crosses) s += handStar(sx, sy, 2.6 + R() * 2.2, color, Math.floor(R() * 1e6));
    else s += `<g opacity="${f(0.45 + R() * 0.55)}">${speck(sx, sy, 1.1 + R() * 1.5, color, R)}</g>`;
    placed++;
  }
  return s;
}

// ---------- shapes with a wobble ----------
function wobblyRoundRect(x, y, w, h, r, { seed = 1, amp = 0.9 } = {}) {
  const R = rng(seed);
  const ph = [R() * 6.3, R() * 6.3];
  const pts = [];
  const N = 120;
  for (let i = 0; i < N; i++) {
    // walk the rounded-rect perimeter parametrically
    const t = i / N;
    const P = 2 * (w + h - 4 * r) + 2 * Math.PI * r;
    let s = t * P, px, py;
    const segs = [w - 2 * r, Math.PI * r / 2, h - 2 * r, Math.PI * r / 2, w - 2 * r, Math.PI * r / 2, h - 2 * r, Math.PI * r / 2];
    let k = 0;
    while (s > segs[k]) { s -= segs[k]; k++; }
    const arc = (cx, cy, a0) => { const a = a0 + s / r; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    switch (k) {
      case 0: [px, py] = [x + r + s, y]; break;
      case 1: [px, py] = arc(x + w - r, y + r, -Math.PI / 2); break;
      case 2: [px, py] = [x + w, y + r + s]; break;
      case 3: [px, py] = arc(x + w - r, y + h - r, 0); break;
      case 4: [px, py] = [x + w - r - s, y + h]; break;
      case 5: [px, py] = arc(x + r, y + h - r, Math.PI / 2); break;
      case 6: [px, py] = [x, y + h - r - s]; break;
      default: [px, py] = arc(x + r, y + r, Math.PI); break;
    }
    const n = amp * (Math.sin(t * 13 + ph[0]) * 0.6 + Math.sin(t * 29 + ph[1]) * 0.4);
    pts.push([px + n, py + n * 0.7]);
  }
  return pts;
}

function wobblyFill(x, y, w, h, r, color, o = {}) {
  const pts = wobblyRoundRect(x, y, w, h, r, o);
  return `<path fill="${color}" d="M ${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L ')} Z"/>`;
}

// outline drawn in one go, with the ends overlapping like a real pen loop
function wobblyFrame(x, y, w, h, r, color, { size = 2.4, seed = 1 } = {}) {
  const pts = wobblyRoundRect(x, y, w, h, r, { seed, amp: 1.1 });
  const loop = pts.concat(pts.slice(0, 7));
  const d = 'M ' + loop.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L ');
  return `<path fill="${color}" d="${ink(d, { size, thinning: 0.35, taper: [0.03, 0.03], step: 1, wobble: 0.3, seed: seed + 9 })}"/>`;
}

module.exports = { speck, tick, handStar, sand, whiteLine, paperPlane, starfield, wobblyFill, wobblyFrame };
