#!/usr/bin/env node
// Build everything:   node build.cjs
// With your art:      node build.cjs --art path/to/lilja.png [--duotone] [--no-blob]
// Layout sketch:      node build.cjs --sketch
//
// Output (out/):
//   front.svg / front.png              91×55 mm @600dpi, ready to view / print
//   back.svg  / back.png               (template with art slot, or composed with --art)
//   print/front_bleed.png, back_bleed.png   +3 mm bleed each side for the print shop
//   mockup.png                         presentation shot like the reference photo
const fs = require('fs');
const path = require('path');
const { front } = require('./src/front.cjs');
const { back } = require('./src/back.cjs');
const { svgToPng, htmlToPng, close } = require('./src/render.cjs');
const { mockupHtml } = require('./src/mockup.cjs');
const { chromium } = require('playwright');

const OUT = path.join(__dirname, 'out');
const DPI = 600;
const SCALE = DPI / 254;   // svg units are 0.1 mm
const BLEED = 30;          // 3 mm
const W = 910, H = 550;

const args = process.argv.slice(2);
const artPath = args.includes('--art') ? args[args.indexOf('--art') + 1] : null;
const sketch = args.includes('--sketch');
const blob = !args.includes('--no-blob');    // drop the pale-cyan shape behind the art
const duotone = args.includes('--duotone'); // recolour a black & white drawing into the card's ink colour

// Remove the plain background around the drawing (flood fill from the borders),
// so the pale-cyan shape behind her shows, while her face / hair stay white.
async function cutBackground(file, duotone) {
  const mime = /\.jpe?g$/i.test(file) ? 'image/jpeg' : /\.webp$/i.test(file) ? 'image/webp' : 'image/png';
  const src = `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;
  const b = await chromium.launch();
  const page = await b.newPage();
  const out = await page.evaluate(async ([src, duotone]) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height);
    const px = d.data, w = c.width, h = c.height;
    const n = w * h;
    // images that already carry transparency (e.g. from tools/starshadow.py --style dark) are used as-is
    let clear = 0;
    for (let p = 0; p < n; p += 7) if (px[p * 4 + 3] < 250) clear++;
    const hasAlpha = clear > n / 7 * 0.01;
    const lum = (p) => 0.299 * px[p * 4] + 0.587 * px[p * 4 + 1] + 0.114 * px[p * 4 + 2];
    // 1) ink mask, dilated a little so the fill can't leak through small gaps in the line art
    //    (it also leaves a thin white "sticker" edge around her, which looks intentional)
    const r = Math.max(2, Math.round(Math.max(w, h) * 0.006));
    const ink = new Uint8Array(n), wall = new Uint8Array(n), tmp = new Uint8Array(n);
    for (let p = 0; p < n; p++) ink[p] = px[p * 4 + 3] > 10 && lum(p) < 200 ? 1 : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (ink[y * w + x])
      for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) tmp[y * w + k] = 1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (tmp[y * w + x])
      for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++) wall[k * w + x] = 1;
    // 2) flood fill the light background from the borders
    // background = transparent, or near-white AND unsaturated (so pale-cyan stardust survives)
    const sat = (p) => Math.max(px[p * 4], px[p * 4 + 1], px[p * 4 + 2]) - Math.min(px[p * 4], px[p * 4 + 1], px[p * 4 + 2]);
    const bg = (p) => px[p * 4 + 3] < 10 || (lum(p) > 225 && sat(p) < 14);
    const seen = new Uint8Array(n);
    const stack = [];
    // seed from top / left / right only: the bust is cropped by the bottom edge, so white areas
    // inside the clothes touch the bottom border and must not be treated as background
    for (let x = 0; x < w; x++) stack.push(x);
    for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
    if (hasAlpha) stack.length = 0;
    while (stack.length) {
      const p = stack.pop();
      if (seen[p]) continue;
      seen[p] = 1;
      if (wall[p] || !bg(p)) continue;
      px[p * 4 + 3] = 0;
      const x = p % w, y = (p / w) | 0;
      if (x > 0) stack.push(p - 1);
      if (x < w - 1) stack.push(p + 1);
      if (y > 0) stack.push(p - w);
      if (y < h - 1) stack.push(p + w);
    }
    if (duotone) {   // map grey levels onto ink #1e2a35 -> paper white
      const ink = [0x1e, 0x2a, 0x35];
      for (let p = 0; p < n; p++) {
        const t = lum(p) / 255;
        for (let k = 0; k < 3; k++) px[p * 4 + k] = Math.round(ink[k] + (255 - ink[k]) * t);
      }
    }
    g.putImageData(d, 0, 0);
    // extend the bottom by repeating the last row, so shoulders run into the print bleed
    const pad = Math.round(h * 0.08);
    const c2 = document.createElement('canvas');
    c2.width = w; c2.height = h + pad;
    const g2 = c2.getContext('2d');
    g2.drawImage(c, 0, 0);
    for (let y = h; y < h + pad; y++) g2.drawImage(c, 0, h - 1, w, 1, 0, y, w, 1);
    return { href: c2.toDataURL('image/png'), w, h, hPadded: h + pad };
  }, [src, duotone]);
  await b.close();
  const metaFile = file.replace(/\.[^.]+$/, '.json');
  if (fs.existsSync(metaFile)) out.meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
  return out;
}

(async () => {
  fs.mkdirSync(path.join(OUT, 'print'), { recursive: true });
  let art = null;
  if (artPath) art = await cutBackground(artPath, duotone);
  else if (sketch) art = 'sketch';

  const jobs = [
    ['front', front(), front({ bleed: BLEED })],
    ['back', back({ art, blob }), back({ art, blob, bleed: BLEED })],
  ];
  for (const [name, svg, svgBleed] of jobs) {
    fs.writeFileSync(path.join(OUT, `${name}.svg`), svg);
    await svgToPng(svg, path.join(OUT, `${name}.png`), W, H, SCALE);
    await svgToPng(svgBleed, path.join(OUT, 'print', `${name}_bleed.png`), W + BLEED * 2, H + BLEED * 2, SCALE);
    console.log('✓', name);
  }
  await htmlToPng(mockupHtml(path.join(OUT, 'front.png'), path.join(OUT, 'back.png')), path.join(OUT, 'mockup.png'), 1080, 1440, 2);
  console.log('✓ mockup');
  await close();
})();
