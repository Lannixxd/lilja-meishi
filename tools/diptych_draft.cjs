// DRAFTS for the diptych front (front on the left, back on the right — also how the picture wraps
// when one card is flipped left→right).
//   A2 「告知」: the light from the front crosses the edge and, on the back, turns into white & gold light
//               that converges on the warm star in her hands
//   B  「夜明け」: dawn on the front, her night on the back — one panorama, she prays toward the dawn
// Writes reference/diptych_A2_draft.png, reference/diptych_B_draft.png
const path = require('path');
const { ink, hand, rng } = require('../src/lib.cjs');
const { handStar, speck, paperPlane, starfield } = require('../src/sky.cjs');
const { kidStar, sun, cloud } = require('../src/kid.cjs');
const { signature } = require('../src/front.cjs');
const { back_wish } = require('../src/back_wish.cjs');
const { svgToPng, close } = require('../src/render.cjs');
const C = require('../src/palette.cjs');

const W = 910, H = 550, GAP = 26, PAD = 60;
const INK = C.ink, GOLD = '#c9a35f', GREY = '#7a8794';

const pen = (d, color, o = {}) => `<path fill="${color}" d="${ink(d, { thinning: 0.5, wobble: 0.3, step: 1, ...o })}"/>`;
const seg = (a, b) => `M ${a[0].toFixed(1)} ${a[1].toFixed(1)} L ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;

function vert(text, cx, top, size, fill) {
  let out = '', y = top;
  for (const ch of text) {
    const w = hand(ch, 0, 0, size, { fontName: 'ShipporiMincho.ttf', jitter: 0 }).width;
    const g = hand(ch, cx - w / 2, y + size * 0.86, size, { fontName: 'ShipporiMincho.ttf', fill, jitter: 0 }).svg;
    out += ch === 'ー' ? `<g transform="rotate(90 ${cx} ${y + size * 0.5})">${g}</g>` : g;
    y += size * 1.12;
  }
  return { svg: out, bottom: y };
}
const field = (label, x, y, w, color = INK) => `${hand(label, x, y, 10.5, { fontName: 'Montserrat.ttf', fill: GREY, tracking: 2.4, jitter: 0 }).svg}
  <path d="M ${x} ${y + 24} H ${x + w}" stroke="${color}" stroke-width="1" opacity="0.6"/>`;

// ---------------------------------------------------------------- A2
const S = [128, 102];                         // the light, upper left of the front
const Tb = [216, 398];                        // the warm star in her hands (back coords)
const T = [W + GAP + Tb[0], Tb[1]];           // same point in front coords

function beam() {
  const R = rng(4);
  const dx = T[0] - S[0], dy = T[1] - S[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  let front = '', back = '';
  for (let i = -6; i <= 6; i++) {
    if (i === 0) continue;
    const off = i * 15 + (R() - 0.5) * 6, lead = 40 + Math.abs(i) * 6;
    const O = [S[0] + nx * off + (dx / L) * lead, S[1] + ny * off + (dy / L) * lead];
    const at = (x) => [x, O[1] + (T[1] - O[1]) * (x - O[0]) / (T[0] - O[0])];
    const gold = Math.abs(i) % 3 === 1;
    // front: ink / gold on paper
    front += pen(seg(O, at(W + 4)), gold ? GOLD : INK, { size: gold ? 2.2 : 1.3, taper: [0.35, 0.02], seed: 300 + i });
    if (gold || Math.abs(i) <= 3) front = front.replace(/<path fill="([^"]+)" d="([^"]+)"\/>$/, `<path fill="$1" opacity="${gold ? 0.95 : 0.55}" d="$2"/>`);
    // back: the same rays continue into the night as white / gold light, stopping at the halo
    const b0 = at(W + GAP), p0 = [b0[0] - (W + GAP), b0[1]];
    // converge exactly on the star: end point is the star minus a small radius along this ray's own direction
    const rdx = T[0] - b0[0], rdy = T[1] - b0[1], rl = Math.hypot(rdx, rdy);
    const e = [Tb[0] - rdx / rl * 22, Tb[1] - rdy / rl * 22];
    back += `<g opacity="${gold ? 0.9 : 0.42}">${pen(seg([-4, p0[1] - rdy / rdx * 4], e), gold ? '#e8c27a' : '#ffffff',
      { size: gold ? 1.9 : 1.1, taper: [0.02, 0.5], seed: 340 + i })}</g>`;
  }
  // the 白線 = the central dashed ray, with the little paper plane riding it
  const dash = (from, to, color, sd) => {
    let s = '';
    for (let u = from; u < to; u += 0.035) {
      const a = [S[0] + dx * u, S[1] + dy * u], b = [S[0] + dx * Math.min(to, u + 0.018), S[1] + dy * Math.min(to, u + 0.018)];
      s += pen(seg(a, b), color, { size: 2.4, taper: [0.2, 0.2], seed: sd++ });
    }
    return s;
  };
  const uEdge = (W - S[0]) / dx, uBack = (W + GAP - S[0]) / dx, uStop = 1 - 30 / L;
  front += dash(0.08, uEdge, INK, 400);
  back += `<g transform="translate(${-(W + GAP)} 0)">${dash(uBack, uStop, '#ffffff', 450)}</g>`;
  const pu = 0.45, rot = (Math.atan2(dy, dx) * 180) / Math.PI;
  front += paperPlane(S[0] + dx * pu, S[1] + dy * pu, rot, 0.8, { color: INK, wash: C.tint, seed: 720 });
  for (let k = 0; k < 9; k++) {
    const u = 0.12 + R() * 0.6, off = (R() - 0.5) * 120, x = S[0] + dx * u + nx * off, y = S[1] + dy * u + ny * off;
    if (x < W - 10) front += k % 3 === 0 ? handStar(x, y, 3.2, GOLD, 500 + k) : `<g opacity="0.7">${speck(x, y, 1.6, INK, R)}</g>`;
  }
  // a few sparks arriving on the back
  for (let k = 0; k < 6; k++) {
    const u = uBack + R() * (uStop - uBack - 0.02), off = (R() - 0.5) * 40;
    back += k % 2 ? handStar(S[0] + dx * u + nx * off - (W + GAP), S[1] + dy * u + ny * off, 2.6, '#e8c27a', 560 + k)
      : `<g opacity="0.8">${speck(S[0] + dx * u + nx * off - (W + GAP), S[1] + dy * u + ny * off, 1.4, '#ffffff', R)}</g>`;
  }
  return { front, back };
}

function frontA(b) {
  const name = vert('葛城リーリヤ', 852, 44, 22, INK);
  return `<rect width="${W}" height="${H}" fill="#fbfbf9"/>
    <defs><radialGradient id="haloA"><stop offset="0" stop-color="${C.warmGlow}" stop-opacity="0.85"/>
      <stop offset="0.4" stop-color="${C.warm}" stop-opacity="0.25"/><stop offset="1" stop-color="${C.warm}" stop-opacity="0"/></radialGradient></defs>
    <circle cx="${S[0]}" cy="${S[1]}" r="70" fill="url(#haloA)"/>
    ${b.front}
    ${kidStar(S[0], S[1], 16, C.warm, 15, 3)}
    ${name.svg}
    <path d="M 845 ${name.bottom + 8} H 859" stroke="${GOLD}" stroke-width="1.4"/>
    ${vert('担当', 852, name.bottom + 18, 17, INK).svg}
    <g transform="translate(40 246) scale(0.5)">${signature()}</g>
    ${field('REDNOTE', 70, 494, 150)}${field('X', 250, 494, 120)}${field('MAIL', 400, 494, 210)}`;
}

// ---------------------------------------------------------------- B
// one sky across both cards: dawn on the far left, deepening through morning blue to her night at the seam.
function frontB() {
  const R = rng(8);
  // stars fade out as the sky brightens toward the left
  let stars = '';
  for (let i = 0; i < 40; i++) {
    const x = 380 + Math.pow(R(), 0.6) * (W - 390), y = 14 + R() * (H - 120);
    const fade = (x - 380) / (W - 380);
    if (x > 790 && y > 130 && y < 440) continue;          // keep the name clear
    stars += i % 7 === 0 ? `<g opacity="${(0.3 + 0.7 * fade).toFixed(2)}">${handStar(x, y, 2.4 + R() * 2, '#ffffff', 600 + i)}</g>`
      : `<g opacity="${(0.15 + 0.75 * fade).toFixed(2)}">${speck(x, y, 1 + R() * 1.4, '#ffffff', R)}</g>`;
  }
  const name = vert('葛城リーリヤ', 852, 150, 24, '#ffffff');
  // the plane on the back flies left toward the dawn: its dotted path arrives here, heading for the sun
  const path2 = 'M 912 74 C 820 70, 700 92, 600 128 C 470 176, 330 200, 214 236';
  let trail = '';
  { const { svgPathProperties } = require('svg-path-properties'); const p = new svgPathProperties(path2); const L = p.getTotalLength();
    for (let t = 0, k = 0; t < L - 30; t += 16, k++) {
      const a = p.getPointAtLength(t), b2 = p.getPointAtLength(Math.min(L, t + 8));
      const x = a.x, col = x > 560 ? '#ffffff' : INK, op = x > 560 ? 0.85 : 0.6;
      trail += `<g opacity="${op}">${pen(seg([a.x, a.y], [b2.x, b2.y]), col, { size: 2.2, taper: [0.2, 0.2], seed: 650 + k })}</g>`;
    } }
  return `<defs>
      <linearGradient id="skyB" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#fff8ec"/><stop offset="0.22" stop-color="#fdf3e4"/>
        <stop offset="0.45" stop-color="#e4eef4"/><stop offset="0.66" stop-color="#9fbad0"/>
        <stop offset="0.84" stop-color="#4a6683"/><stop offset="1" stop-color="${C.night}"/></linearGradient>
      <linearGradient id="bokashi" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3d6a9e" stop-opacity="0.42"/><stop offset="0.11" stop-color="#3d6a9e" stop-opacity="0"/></linearGradient>
      <radialGradient id="dawn" cx="0.08" cy="1" r="0.75">
        <stop offset="0" stop-color="${C.warmGlow}" stop-opacity="0.9"/><stop offset="0.35" stop-color="${C.warm}" stop-opacity="0.35"/>
        <stop offset="1" stop-color="${C.warm}" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#skyB)"/>
    <rect width="${W}" height="${H}" fill="url(#dawn)"/>
    <rect width="${W}" height="${H}" fill="url(#bokashi)"/>
    ${stars}
    ${sun(150, 262, 26, INK, 81)}
    ${cloud(330, 120, 1.0, INK, 91, '#ffffff')}
    ${cloud(470, 70, 0.75, INK, 92, '#ffffff')}
    ${trail}
    ${name.svg}
    <path d="M 844 ${name.bottom + 8} H 860" stroke="${GOLD}" stroke-width="1.4"/>
    ${vert('担当', 852, name.bottom + 18, 18, '#ffffff').svg}
    <g transform="translate(36 268) scale(0.5)">${signature()}</g>
    ${field('REDNOTE', 70, 494, 150)}${field('X', 250, 494, 120)}${field('MAIL', 400, 494, 200)}`;
}

// ---------------------------------------------------------------- compose
async function compose(frontInner, backSvg, label, out) {
  const TW = PAD * 2 + W * 2 + GAP, TH = PAD * 2 + H + 60;
  const shadow = (x) => `<rect x="${x + 4}" y="${PAD + 8}" width="${W}" height="${H}" rx="30" fill="#000" opacity="0.10" filter="url(#blur)"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${TH}" viewBox="0 0 ${TW} ${TH}">
    <defs><filter id="blur"><feGaussianBlur stdDeviation="10"/></filter>
      <clipPath id="c1"><rect x="0" y="0" width="${W}" height="${H}" rx="30"/></clipPath></defs>
    <rect width="${TW}" height="${TH}" fill="#e3e9f1"/>
    ${shadow(PAD)}${shadow(PAD + W + GAP)}
    <g transform="translate(${PAD} ${PAD})"><g clip-path="url(#c1)">${frontInner}</g></g>
    <g transform="translate(${PAD + W + GAP} ${PAD})"><g clip-path="url(#c1)">${backSvg}</g></g>
    <text x="${PAD}" y="${TH - 26}" font-family="WenQuanYi Zen Hei" font-size="22" fill="#56657a">${label}</text>
  </svg>`;
  await svgToPng(svg, out, TW, TH, 1);
  console.log('✓', out);
}

(async () => {
  const ref = path.join(__dirname, '..', 'reference');
  const b = beam();
  await compose(frontA(b), back_wish({ extra: b.back, gamepadAt: [104, 290] }),
    '草稿 · 方案 A2「告知」— 光束越过两张卡的接缝，在背面化作白光与金光，汇聚到她手中的暖星', path.join(ref, 'diptych_A2_draft.png'));
  await compose(frontB(), back_wish(),
    '草稿 · 方案 B「夜明け」— 一整片天空：左边破晓，右边是她的夜；纸飞机向黎明飞去', path.join(ref, 'diptych_B_draft.png'));
  await close();
})();
