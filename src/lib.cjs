// Shared helpers: ink strokes (perfect-freehand), handwritten text-to-path (opentype.js)
const { getStroke } = require('perfect-freehand');
const { svgPathProperties } = require('svg-path-properties');
const opentype = require('opentype.js');
const fs = require('fs');
const path = require('path');

// ---------- deterministic randomness ----------
function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- perfect-freehand outline -> svg path ----------
const avg = (a, b) => (a + b) / 2;
function strokeToPath(points) {
  const len = points.length;
  if (len < 4) return '';
  let a = points[0], b = points[1];
  const c = points[2];
  let d = `M${a[0].toFixed(2)},${a[1].toFixed(2)} Q${b[0].toFixed(2)},${b[1].toFixed(2)} ${avg(b[0], c[0]).toFixed(2)},${avg(b[1], c[1]).toFixed(2)} T`;
  for (let i = 2; i < len - 1; i++) {
    a = points[i]; b = points[i + 1];
    d += `${avg(a[0], b[0]).toFixed(2)},${avg(a[1], b[1]).toFixed(2)} `;
  }
  return d + 'Z';
}

/**
 * Turn a centre-line (any SVG path `d`) into a filled, pen-like ink stroke.
 * opts: size, thinning, taper ([start,end] or number), wobble, seed, pressure(fn t->p)
 */
function ink(d, opts = {}) {
  const {
    size = 6, thinning = 0.55, smoothing = 0.6, streamline = 0.35,
    taper = [0.25, 0.35], wobble = 0, seed = 7, step = 1.5, pressure,
  } = opts;
  const props = new svgPathProperties(d);
  const L = props.getTotalLength();
  const n = Math.max(4, Math.ceil(L / step));
  const r = rng(seed);
  // low-frequency wobble so long lines feel hand-drawn, not noisy
  const ph1 = r() * 6.28, ph2 = r() * 6.28;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = props.getPointAtLength(t * L);
    let x = p.x, y = p.y;
    if (wobble) {
      const tan = props.getTangentAtLength(t * L);
      const w = wobble * (Math.sin(t * L / 37 + ph1) * 0.6 + Math.sin(t * L / 13 + ph2) * 0.4);
      x += -tan.y * w; y += tan.x * w;
    }
    const pr = pressure ? pressure(t) : 0.5 + 0.12 * Math.sin(t * Math.PI);
    pts.push([x, y, pr]);
  }
  const [ts, te] = Array.isArray(taper) ? taper : [taper, taper];
  const outline = getStroke(pts, {
    size, thinning, smoothing, streamline, simulatePressure: false, last: true,
    start: { taper: ts * L, cap: true }, end: { taper: te * L, cap: true },
  });
  return strokeToPath(outline);
}

// ---------- fonts ----------
// SVG path text straight from the glyph commands (opentype.js' own toPathData can emit NaN / flipped paths)
function pathData(cmds) {
  const n = (v) => v.toFixed(2);
  return cmds.map((c) => {
    switch (c.type) {
      case 'M': case 'L': return `${c.type}${n(c.x)} ${n(c.y)}`;
      case 'Q': return `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`;
      case 'C': return `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`;
      default: return 'Z';
    }
  }).join('');
}

const fontCache = {};
function font(name) {
  if (!fontCache[name]) {
    const buf = fs.readFileSync(path.join(__dirname, '..', 'fonts', name));
    fontCache[name] = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  }
  return fontCache[name];
}

/**
 * Handwritten-looking text: every glyph is an outline path with a tiny random
 * rotation / baseline drift, so it doesn't sit on a perfect ruler.
 * Returns { svg, width }.
 */
function hand(text, x, y, size, o = {}) {
  const { fontName = 'Yomogi.ttf', fill = '#1d2731', tracking = 0, jitter = 1, seed = 3, extra = '' } = o;
  const f = font(fontName);
  const r = rng(seed);
  const scale = size / f.unitsPerEm;
  let cx = x, out = '';
  const glyphs = f.stringToGlyphs(text);
  glyphs.forEach((g, i) => {
    const p = g.getPath(cx, y, size);
    const d = pathData(p.commands);
    const adv = g.advanceWidth * scale;
    if (d) {
      const rot = (r() - 0.5) * 5 * jitter;
      const dy = (r() - 0.5) * size * 0.05 * jitter;
      const ccx = cx + adv / 2, ccy = y - size * 0.35;
      out += `<path d="${d}" transform="translate(0 ${dy.toFixed(2)}) rotate(${rot.toFixed(2)} ${ccx.toFixed(1)} ${ccy.toFixed(1)})"/>`;
    }
    let kern = 0;
    if (i < glyphs.length - 1) kern = f.getKerningValue(g, glyphs[i + 1]) * scale;
    cx += adv + kern + tracking;
  });
  return { svg: `<g fill="${fill}" ${extra}>${out}</g>`, width: cx - x - tracking };
}

function measure(text, size, fontName, tracking = 0) {
  return hand(text, 0, 0, size, { fontName, tracking, jitter: 0 }).width;
}

module.exports = { ink, hand, measure, rng, font };
