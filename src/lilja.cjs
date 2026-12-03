// Chibi line-art of Katsuragi Lilja (fan art). Local coords: head centre = (0,0).
// Short platinum bob, braids running back over the crown, big soft eyes, shy blush.
const { ink } = require('./lib.cjs');
const { svgPathProperties } = require('svg-path-properties');
const C = require('./palette.cjs');

let seed = 200;
const S = (d, o = {}) => `<path d="${ink(d, { size: 4.2, thinning: 0.55, taper: [0.12, 0.18], wobble: 0.25, seed: seed++, ...o })}"/>`;

// mirror an SVG path horizontally (x -> -x); numbers come in x,y pairs after commands
function mirror(d) {
  return d.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g, (m, x, y) => `${-Number(x)} ${y}`);
}
const both = (d, o) => S(d, o) + S(mirror(d), o);

// braid: alternating lobes along a centre path
function braid(d, { width = 26, step = 17, size = 3 } = {}) {
  const p = new svgPathProperties(d);
  const L = p.getTotalLength();
  let out = '';
  let k = 0;
  for (let t = 0; t + step * 1.5 <= L; t += step, k++) {
    const s = k % 2 ? 1 : -1;
    const a = p.getPointAtLength(t), b = p.getPointAtLength(t + step * 0.75), c = p.getPointAtLength(t + step * 1.5);
    const tb = p.getTangentAtLength(t + step * 0.75);
    const nx = -tb.y, ny = tb.x;
    const ox = b.x + nx * s * width * 0.62, oy = b.y + ny * s * width * 0.62;
    // start slightly on the opposite side so lobes interlock
    const ax = a.x - nx * s * width * 0.12, ay = a.y - ny * s * width * 0.12;
    out += S(`M ${ax.toFixed(1)} ${ay.toFixed(1)} Q ${ox.toFixed(1)} ${oy.toFixed(1)} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`,
      { size, taper: [0.25, 0.25], wobble: 0 });
  }
  return out;
}

function bow(x, y, r, rot = 0) {
  const loop = (sx) => `M 0 0 C ${sx * 6} ${-r}, ${sx * r * 1.3} ${-r * 0.9}, ${sx * r * 1.2} 0 C ${sx * r * 1.3} ${r * 0.9}, ${sx * 6} ${r}, 0 0 Z`;
  return `<g transform="translate(${x} ${y}) rotate(${rot})" fill="${C.ink}">
    <path d="${loop(1)}"/><path d="${loop(-1)}"/>
    <path d="M -2 2 C -6 ${r * 0.9}, -9 ${r * 1.4}, -12 ${r * 1.8} L -5 ${r * 1.6} Z"/>
    <path d="M 2 2 C 6 ${r * 0.9}, 9 ${r * 1.4}, 12 ${r * 1.8} L 5 ${r * 1.6} Z"/>
    <circle r="${r * 0.32}" fill="${C.ink}"/></g>`;
}

function eye(sx) {
  // sx = -1 left eye (viewer's left), +1 right eye. Drawn for the left eye then mirrored.
  const m = (d) => (sx < 0 ? d : mirror(d));
  const cx = 52 * sx;
  const gid = sx < 0 ? 'irisL' : 'irisR';
  let s = '';
  s += `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.ink}"/><stop offset="0.42" stop-color="#2f4d5e"/>
      <stop offset="1" stop-color="${C.tintDeep}"/></linearGradient></defs>`;
  s += `<ellipse cx="${cx}" cy="42" rx="22" ry="29" fill="url(#${gid})"/>`;
  s += `<ellipse cx="${cx}" cy="39" rx="9.5" ry="13" fill="${C.ink}"/>`;
  s += `<circle cx="${cx + 9 * -sx * -1}" cy="27" r="8.5" fill="#fff"/>`;
  s += `<circle cx="${cx - 9 * -sx * -1 - 1}" cy="57" r="4" fill="#fff"/>`;
  s += `<ellipse cx="${cx}" cy="64" rx="7" ry="2.2" fill="#fff" opacity="0.85"/>`;
  s += `<g fill="${C.ink}">`;
  s += S(m('M -78 42 C -78 25, -66 12, -52 12 C -38 12, -28 26, -30 46 C -31 60, -40 71, -52 71 C -64 71, -76 60, -78 42'), { size: 2.6, taper: [0, 0], wobble: 0, thinning: 0.3 });
  // upper lash line (thick) + outer flick
  s += S(m('M -92 26 C -82 6, -50 -2, -20 16'), { size: 10, thinning: 0.6, taper: [0.15, 0.35], wobble: 0 });
  s += S(m('M -86 18 C -92 16, -97 19, -101 24'), { size: 5, taper: [0.1, 0.6], wobble: 0 });
  // lower lash hint
  s += S(m('M -82 66 C -74 74, -64 77, -54 77'), { size: 2.6, taper: [0.3, 0.6], wobble: 0 });
  // soft, slightly worried brow
  s += S(m('M -80 -12 C -68 -16, -52 -20, -36 -24'), { size: 3.2, taper: [0.4, 0.4], wobble: 0 });
  s += '</g>';
  return s;
}

function lilja() {
  seed = 200;
  let s = '';
  // ---------- silhouette fill (keeps the tint blob from showing through) ----------
  s += `<path fill="#fff" d="M -162 128 C -180 60, -182 -20, -160 -86 C -130 -152, -70 -180, 0 -180 C 70 -180, 130 -152, 160 -86 C 182 -20, 180 60, 162 128 L 110 120 C 90 140, 60 150, 34 158 L 34 170 C 90 182, 170 200, 220 250 L 220 300 L -220 300 L -220 250 C -170 200, -90 182, -34 170 L -34 158 C -60 150, -90 140, -110 120 Z"/>`;

  // ---------- body / uniform ----------
  s += `<path fill="${C.ink}" d="M -34 168 C -90 178, -160 196, -214 250 L -230 300 L 230 300 L 214 250 C 160 196, 90 178, 34 168 L 0 236 Z"/>`;
  s += `<g fill="${C.ink}">`;
  // shirt collar
  s += both('M -34 160 C -40 176, -46 194, -52 210 C -36 204, -18 196, -2 188', { size: 3.4 });
  s += both('M -34 160 C -24 172, -12 182, -2 188', { size: 3 });
  // neck
  s += both('M -30 112 C -30 130, -31 148, -33 166', { size: 3.6 });
  s += S('M -26 132 C -10 140, 10 140, 26 132', { size: 2.2, taper: [0.4, 0.4] });
  s += '</g>';
  // ribbon tie (Lilja colour)
  s += `<g transform="translate(0 200)">
    <path d="M 0 0 C -10 -14, -34 -16, -36 -2 C -38 12, -14 12, 0 0 Z" fill="${C.tint}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M 0 0 C 10 -14, 34 -16, 36 -2 C 38 12, 14 12, 0 0 Z" fill="${C.tint}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M -4 2 L -14 34 L -2 28 Z M 4 2 L 14 34 L 2 28 Z" fill="${C.tint}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
    <ellipse rx="7" ry="6" fill="${C.tint}" stroke="${C.ink}" stroke-width="3"/></g>`;

  s += `<g fill="${C.ink}">`;
  // ---------- face ----------
  s += S('M -106 30 C -104 82, -52 118, 0 121 C 52 118, 104 82, 106 30', { size: 4.4, taper: [0.2, 0.2] });
  s += '</g>';
  // blush (soft pink wash + hatching)
  s += `<ellipse cx="-84" cy="88" rx="20" ry="9" fill="#fbdbe1"/><ellipse cx="84" cy="88" rx="20" ry="9" fill="#fbdbe1"/>`;
  s += `<g fill="${C.ink}">`;
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = sx * (74 + i * 9);
      s += S(`M ${x - 2} ${94} L ${x + 5} ${82}`, { size: 2.2, taper: [0.3, 0.3], wobble: 0 });
    }
  }
  // nose + mouth
  s += S('M -1 80 C 0 82, 1 83, 2 84', { size: 3, taper: [0.3, 0.3], wobble: 0 });
  s += `<path d="M -14 96 C -8 110, 8 110, 14 96 C 6 99, -6 99, -14 96 Z" fill="${C.ink}"/>`;
  s += `<path d="M -7 104 C -3 101, 3 101, 7 104 C 3 107, -3 107, -7 104 Z" fill="#f4a9b5"/>`;
  s += '</g>';
  s += eye(-1) + eye(1);

  s += `<g fill="${C.ink}">`;
  // ---------- hair ----------
  // crown
  s += S('M -150 -96 C -130 -150, -70 -179, 0 -180 C 70 -179, 130 -150, 150 -96', { size: 4.6 });
  // bob: outer sides, flicked tips, inner line along the cheek
  s += both('M -150 -96 C -176 -30, -180 60, -162 128', { size: 4.6 });
  s += both('M -162 128 C -156 118, -150 112, -145 104 C -141 114, -137 124, -131 134 C -127 122, -123 114, -118 106 C -114 114, -109 120, -102 124', { size: 3.8 });
  s += both('M -102 124 C -112 84, -118 30, -110 -34', { size: 4 });
  // strands inside the bob
  s += both('M -138 -70 C -150 -10, -150 50, -145 104', { size: 2.6, taper: [0.3, 0.1] });
  s += both('M -122 -50 C -126 0, -124 60, -118 106', { size: 2.2, taper: [0.4, 0.1] });
  // bangs: pointed strands across the forehead
  const bang = 'M -112 -34 C -104 -24, -98 -14, -94 -2 C -92 -18, -88 -32, -84 -42 C -76 -30, -68 -22, -62 -10 C -60 -26, -56 -38, -50 -48 C -42 -34, -36 -22, -30 -6 C -28 -22, -24 -36, -18 -46 C -12 -30, -6 -14, -2 6 C 2 -14, 6 -32, 10 -46 C 16 -34, 22 -22, 28 -8 C 32 -24, 38 -38, 46 -48 C 52 -36, 58 -24, 62 -10 C 66 -24, 72 -34, 80 -42 C 86 -30, 90 -18, 94 -2 C 98 -16, 104 -26, 112 -34';
  s += S(bang, { size: 3.8, taper: [0.05, 0.05], wobble: 0.15 });
  // flow lines from the bang valleys up into the crown
  for (const [x, y] of [[-84, -42], [-50, -48], [-18, -46], [10, -46], [46, -48], [80, -42]]) {
    s += S(`M ${x} ${y} C ${x * 0.9} ${y - 26}, ${x * 0.7} ${y - 46}, ${x * 0.5} ${y - 64}`, { size: 2.2, taper: [0.1, 0.6] });
  }
  // braids sweeping back over the crown + little bows where they disappear
  s += braid('M -14 -160 C -60 -156, -112 -136, -150 -92', { width: 24, step: 15, size: 2.8 });
  s += braid(mirror('M -14 -160 C -60 -156, -112 -136, -150 -92'), { width: 24, step: 15, size: 2.8 });
  s += S('M -14 -170 C -62 -168, -118 -148, -158 -100', { size: 2.6, taper: [0.2, 0.2] });
  s += S('M 14 -170 C 62 -168, 118 -148, 158 -100', { size: 2.6, taper: [0.2, 0.2] });
  s += S('M -14 -148 C -58 -144, -104 -124, -140 -84', { size: 2.6, taper: [0.2, 0.2] });
  s += S('M 14 -148 C 58 -144, 104 -124, 140 -84', { size: 2.6, taper: [0.2, 0.2] });
  // ahoge
  s += S('M 4 -180 C 8 -200, 26 -214, 40 -206 C 30 -204, 20 -196, 16 -180', { size: 3.2, taper: [0.1, 0.2] });
  s += '</g>';
  s += bow(-160, -96, 13, -30) + bow(160, -96, 13, 30);
  return `<g>${s}</g>`;
}

module.exports = { lilja };
