// Childlike doodles — the kind you draw without lifting the pen: wobbly, a bit lopsided, warm.
const { ink, rng } = require('./lib.cjs');

const f = (n) => Number(n).toFixed(2);
const pen = (d, o = {}) => ink(d, { size: 2.4, thinning: 0.45, taper: [0.08, 0.18], wobble: 0.5, step: 0.6, ...o });

// five-point star drawn in one stroke (0 → 2 → 4 → 1 → 3 → 0), slightly lopsided, ends overlap
function kidStar(x, y, r, color, seed = 1, size = 2.2) {
  const R = rng(seed);
  const rot = -Math.PI / 2 + (R() - 0.5) * 0.35;
  const pts = [0, 2, 4, 1, 3, 0, 2].map((k, i) => {
    const a = rot + k * (2 * Math.PI / 5);
    const rr = r * (0.9 + R() * 0.2);
    return [x + Math.cos(a) * rr + (R() - 0.5) * r * 0.08, y + Math.sin(a) * rr + (R() - 0.5) * r * 0.08];
  });
  pts[6] = [pts[0][0] + (pts[6][0] - pts[0][0]) * 0.18, pts[0][1] + (pts[6][1] - pts[0][1]) * 0.18]; // small overshoot
  const d = 'M ' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L ');
  return `<path fill="${color}" d="${pen(d, { size, smoothing: 0.35, streamline: 0.2, seed })}"/>`;
}

// crescent moon in one loop
function crescent(x, y, r, color, seed = 2, rot = -20) {
  const d = `M ${f(x + r * 0.1)} ${f(y - r)} C ${f(x - r * 1.35)} ${f(y - r * 0.85)}, ${f(x - r * 1.35)} ${f(y + r * 0.95)}, ${f(x + r * 0.25)} ${f(y + r)}
    C ${f(x - r * 0.55)} ${f(y + r * 0.6)}, ${f(x - r * 0.6)} ${f(y - r * 0.55)}, ${f(x + r * 0.18)} ${f(y - r * 0.98)}`;
  return `<g transform="rotate(${rot} ${x} ${y})"><path fill="${color}" d="${pen(d, { size: 2.6, seed })}"/></g>`;
}

// little Saturn: a wobbly ball and a ring that passes in front
function saturn(x, y, r, color, seed = 3) {
  const ball = `M ${f(x + r)} ${f(y)} C ${f(x + r)} ${f(y - r * 1.3)}, ${f(x - r * 1.05)} ${f(y - r * 1.35)}, ${f(x - r)} ${f(y + r * 0.05)}
    C ${f(x - r)} ${f(y + r * 1.3)}, ${f(x + r * 1.1)} ${f(y + r * 1.25)}, ${f(x + r * 1.02)} ${f(y - r * 0.12)}`;
  const ringBack = `M ${f(x - r * 1.75)} ${f(y + r * 0.25)} C ${f(x - r * 1.5)} ${f(y - r * 0.4)}, ${f(x + r * 1.4)} ${f(y - r * 0.75)}, ${f(x + r * 1.8)} ${f(y - r * 0.2)}`;
  const ringFront = `M ${f(x + r * 1.8)} ${f(y - r * 0.2)} C ${f(x + r * 2.05)} ${f(y + r * 0.25)}, ${f(x - r * 1.2)} ${f(y + r * 0.85)}, ${f(x - r * 1.75)} ${f(y + r * 0.25)}`;
  return `<g fill="${color}">
    <path d="${pen(ball, { size: 2.3, seed })}"/>
    <path d="${pen(ringBack, { size: 1.7, seed: seed + 1, taper: [0.3, 0.1] })}" opacity="0.75"/>
    <path d="${pen(ringFront, { size: 2.2, seed: seed + 2, taper: [0.05, 0.3] })}"/></g>`;
}

// shine marks around something glowing (the way kids draw "it's shining!")
function shine(x, y, r0, r1, angles, color, seed = 4) {
  const R = rng(seed);
  return angles.map((deg, i) => {
    const a = (deg * Math.PI) / 180, j = (R() - 0.5) * 0.12;
    const d = `M ${f(x + Math.cos(a + j) * r0)} ${f(y + Math.sin(a + j) * r0)} L ${f(x + Math.cos(a) * r1 * (0.85 + R() * 0.3))} ${f(y + Math.sin(a) * r1 * (0.85 + R() * 0.3))}`;
    return `<path fill="${color}" d="${pen(d, { size: 2.2, taper: [0.1, 0.55], seed: seed + i })}"/>`;
  }).join('');
}

// little game controller (her special skill: games) — a lopsided two-lobed outline, d-pad, two buttons
function gamepad(x, y, s, color, seed = 40) {
  const P = (d, o = {}) => `<path fill="${color}" d="${pen(d, { size: 2.3, seed: seed++, ...o })}"/>`;
  const body = `M -22 -9 C -14 -12, 14 -12, 22 -9 C 30 -6, 33 6, 30 12 C 27 17, 20 16, 15 9 C 12 6, -12 6, -15 9
    C -20 16, -27 17, -30 12 C -33 6, -30 -6, -21.5 -9.5`;
  let g = P(body, { size: 2.4, taper: [0.05, 0.05] });
  g += P('M -20 -1.4 L -9.5 -1.8', { size: 3.4, thinning: 0.15, taper: [0, 0] });     // d-pad: a chunky plus
  g += P('M -14.9 -6.8 L -14.5 3.6', { size: 3.4, thinning: 0.15, taper: [0, 0] });
  g += `<g>${['M 12 -4.5 m -2 0 a 2 2 0 1 0 4 0 a 2 2 0 1 0 -4 0', 'M 18.5 -0.5 m -2 0 a 2 2 0 1 0 4 0 a 2 2 0 1 0 -4 0']
    .map((d) => P(d, { size: 1.9, taper: [0, 0] })).join('')}</g>`;
  return `<g transform="translate(${x} ${y}) rotate(-12) scale(${s})">${g}</g>`;
}

// kanelbulle, the Swedish cinnamon bun (Sweden + making sweets): one spiral stroke and a few sugar dots
function kanelbulle(x, y, r, color, seed = 50) {
  const R = rng(seed);
  const pts = [];
  for (let t = 0; t <= 1.0001; t += 0.02) {
    const ang = t * Math.PI * 2 * 2.6, rr = r * (0.12 + 0.88 * t) * (1 + (R() - 0.5) * 0.06);
    pts.push(`${f(x + Math.cos(ang) * rr)} ${f(y + Math.sin(ang) * rr * 0.86)}`);
  }
  let s = `<path fill="${color}" d="${pen('M ' + pts.join(' L '), { size: 2.3, taper: [0.25, 0.06], smoothing: 0.6, seed })}"/>`;
  for (let i = 0; i < 5; i++) {
    const a = R() * Math.PI * 2, d = r * (0.3 + R() * 0.55);
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.86;
    s += `<path fill="${color}" d="${pen(`M ${f(px)} ${f(py)} L ${f(px + 0.6)} ${f(py + 0.4)}`, { size: 2.6, taper: [0, 0], seed: seed + 10 + i })}"/>`;
  }
  // fresh out of the oven: two little wisps of steam
  for (const [dx, k] of [[-r * 0.35, 0], [r * 0.3, 1]]) {
    const sx = x + dx, sy = y - r * 1.25;
    const d = `M ${f(sx)} ${f(sy)} C ${f(sx - 4)} ${f(sy - 4)}, ${f(sx + 4)} ${f(sy - 8)}, ${f(sx)} ${f(sy - 12)} C ${f(sx - 3)} ${f(sy - 15)}, ${f(sx + 2)} ${f(sy - 18)}, ${f(sx + 1)} ${f(sy - 20)}`;
    s += `<path fill="${color}" d="${pen(d, { size: 1.9, taper: [0.3, 0.6], seed: seed + 30 + k })}"/>`;
  }
  return s;
}

// whisk (making sweets): a handle and three wire loops, drawn the way you'd doodle it, plus two drops of batter
function whisk(x, y, s, color, seed = 60) {
  const P = (d, o = {}) => `<path fill="${color}" d="${pen(d, { size: 2.3, seed: seed++, ...o })}"/>`;
  let g = '';
  // handle: two long strokes and a rounded end
  g += P('M -2.6 0 L -2.2 22', { size: 2.2, taper: [0.05, 0.05] });
  g += P('M 2.6 0 L 2.3 22', { size: 2.2, taper: [0.05, 0.05] });
  g += P('M -2.3 22 C -2.2 26, 2.4 26, 2.4 22', { size: 2.2, taper: [0.05, 0.05] });
  g += P('M -3.6 -0.6 L 3.8 -0.2', { size: 2.3, taper: [0.1, 0.1] });                 // ferrule
  // wire loops: a wide balloon, a middle one, a narrow one
  g += P('M -2.4 -1 C -14 -10, -13 -34, 0.4 -36 C 13 -34, 14 -10, 2.4 -1', { size: 1.9, taper: [0.08, 0.08] });
  g += P('M -1.4 -1 C -8 -12, -7.5 -32, 0.2 -35.5 C 7.6 -32, 8 -12, 1.4 -1', { size: 1.7, taper: [0.1, 0.1] });
  g += P('M 0 -1 C -1.2 -14, -0.8 -28, 0.1 -35', { size: 1.6, taper: [0.15, 0.2] });
  // two drops of batter flying off
  g += P('M 15 -30 C 16 -31.5, 17.5 -31, 17.2 -29.6 C 17 -28.4, 15.4 -28.4, 15 -30', { size: 1.6, taper: [0, 0] });
  g += P('M 18 -20.5 L 18.6 -20.2', { size: 2.4, taper: [0, 0] });
  return `<g transform="translate(${x} ${y}) rotate(-24) scale(${s})">${g}</g>`;
}

// cookie with a bite taken out (making sweets): one wobbly outline, a few chips, two crumbs
function cookie(x, y, r, color, seed = 70) {
  const R = rng(seed);
  const deg = (a) => (a * Math.PI) / 180;
  const at = (a, rr) => [x + Math.cos(deg(a)) * rr, y + Math.sin(deg(a)) * rr];
  const pts = [];
  for (let a = -18; a <= 288; a += 9) pts.push(at(a, r * (1 + (R() - 0.5) * 0.07)));
  // the bite: two little scallops between -72° and -18°
  const A = at(-72, r), Ct = at(-45, r * 0.9), B = at(-18, r);
  const q1 = at(-58, r * 0.5), q2 = at(-31, r * 0.5);
  let d = 'M ' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L ');
  d += ` L ${f(A[0])} ${f(A[1])} Q ${f(q1[0])} ${f(q1[1])} ${f(Ct[0])} ${f(Ct[1])} Q ${f(q2[0])} ${f(q2[1])} ${f(B[0])} ${f(B[1])}`;
  d += ` L ${f(pts[0][0] + 0.6)} ${f(pts[0][1] + 0.8)}`;
  let s = `<path fill="${color}" d="${pen(d, { size: 2.4, taper: [0.03, 0.03], smoothing: 0.55, seed })}"/>`;
  // chocolate chips: little lopsided blobs
  for (const [cx, cy, k] of [[-5, -3, 0], [4, 4, 1], [-3, 7, 2], [6, -6.5, 3], [-8.5, 4, 4]]) {
    const px = x + cx * r / 15, py = y + cy * r / 15, rr = r * (0.09 + R() * 0.04);
    const blob = `M ${f(px - rr)} ${f(py)} C ${f(px - rr)} ${f(py - rr * 1.3)}, ${f(px + rr * 1.2)} ${f(py - rr)}, ${f(px + rr)} ${f(py + rr * 0.2)}
      C ${f(px + rr * 0.8)} ${f(py + rr * 1.3)}, ${f(px - rr)} ${f(py + rr)}, ${f(px - rr)} ${f(py)} Z`;
    s += `<path fill="${color}" d="${blob}" transform="rotate(${f(R() * 90)} ${f(px)} ${f(py)})"/>`;
  }
  // crumbs falling from the bite
  for (const [cx, cy, sz] of [[r * 1.05, -r * 0.25, 2.4], [r * 1.3, r * 0.15, 2.0]]) {
    s += `<path fill="${color}" d="${pen(`M ${f(x + cx)} ${f(y + cy)} L ${f(x + cx + 0.7)} ${f(y + cy + 0.5)}`, { size: sz, taper: [0, 0], seed: seed + 20 })}"/>`;
  }
  return s;
}

// little sun, the daytime twin of the back's crescent: wobbly ring + short uneven rays
function sun(x, y, r, color, seed = 80) {
  const R = rng(seed);
  const pts = [];
  for (let a = 0; a <= 372; a += 12) {
    const rr = r * (1 + (R() - 0.5) * 0.08), t = (a * Math.PI) / 180;
    pts.push(`${f(x + Math.cos(t) * rr)} ${f(y + Math.sin(t) * rr)}`);
  }
  let s = `<path fill="${color}" d="${pen('M ' + pts.join(' L '), { size: 2.5, taper: [0.05, 0.05], seed })}"/>`;
  for (let i = 0; i < 8; i++) {
    const t = (i / 8) * Math.PI * 2 + (R() - 0.5) * 0.18 + 0.2;
    const r0 = r * 1.4, r1 = r * (1.85 + R() * 0.35);
    s += `<path fill="${color}" d="${pen(`M ${f(x + Math.cos(t) * r0)} ${f(y + Math.sin(t) * r0)} L ${f(x + Math.cos(t) * r1)} ${f(y + Math.sin(t) * r1)}`, { size: 2.3, taper: [0.1, 0.4], seed: seed + 1 + i })}"/>`;
  }
  return s;
}

// puffy cloud in one stroke (three bumps on top, flat-ish bottom)
function cloud(x, y, s, color, seed = 90, fill = null) {
  const d = `M -22 6 C -30 6, -31 -5, -22 -6 C -22 -16, -9 -19, -4 -11 C 0 -22, 17 -21, 18 -9 C 27 -11, 31 3, 22 6 C 10 7.5, -8 7.5, -21.5 6.3`;
  const body = fill ? `<path d="${d} Z" fill="${fill}" transform="translate(1.5 1.5)"/>` : '';
  return `<g transform="translate(${x} ${y}) scale(${s})">${body}<path fill="${color}" d="${pen(d, { size: 2.3 / s, taper: [0.04, 0.04], seed })}"/></g>`;
}

module.exports = { kidStar, crescent, saturn, shine, gamepad, kanelbulle, whisk, cookie, sun, cloud };
