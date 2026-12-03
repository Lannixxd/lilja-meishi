#!/usr/bin/env node
// Final "wish" sets:  node build_wish.cjs
// (art: tools/cape_galaxy.py → tools/mono_fix.py → tools/cape_stars.cjs → art/lilja_wish_galaxy_mono.png)
//
// out/wish/        main set 「告知」: diptych front + back with the light arriving in her hands
//   front.png / back.png (+ .svg)   91×55 mm, 600 dpi
//   print/*_bleed.png               +3 mm bleed for the print shop
//   mockup.png                      portrait, the two cards shown separately
//   mockup_diptych.png              the two cards laid edge to edge
// out/wish_band/   alternate set: night-band front + the back without the light
const fs = require('fs');
const path = require('path');
const { front_wish } = require('./src/front_wish.cjs');
const { front_diptych } = require('./src/front_diptych.cjs');
const { back_wish } = require('./src/back_wish.cjs');
const { backBeam } = require('./src/diptych.cjs');
const { svgToPng, htmlToPng, close } = require('./src/render.cjs');
const { mockupHtml, mockupDiptychHtml } = require('./src/mockup.cjs');

const SCALE = 600 / 254, BLEED = 30, W = 910, H = 550;

async function buildSet(dir, sides, { diptych = false } = {}) {
  const OUT = path.join(__dirname, 'out', dir);
  fs.mkdirSync(path.join(OUT, 'print'), { recursive: true });
  for (const [name, fn] of sides) {
    const svg = fn();
    fs.writeFileSync(path.join(OUT, `${name}.svg`), svg);
    await svgToPng(svg, path.join(OUT, `${name}.png`), W, H, SCALE);
    await svgToPng(fn({ bleed: BLEED }), path.join(OUT, 'print', `${name}_bleed.png`), W + BLEED * 2, H + BLEED * 2, SCALE);
    console.log('✓', dir, name);
  }
  const fp = path.join(OUT, 'front.png'), bp = path.join(OUT, 'back.png');
  await htmlToPng(mockupHtml(fp, bp), path.join(OUT, 'mockup.png'), 1080, 1440, 2);
  if (diptych) await htmlToPng(mockupDiptychHtml(fp, bp), path.join(OUT, 'mockup_diptych.png'), 1800, 1000, 2);
  console.log('✓', dir, 'mockups');
}

(async () => {
  const backLit = ({ bleed = 0 } = {}) => back_wish({ bleed, extra: backBeam({ bleed }), gamepadAt: [104, 290] });
  await buildSet('wish', [['front', front_diptych], ['back', backLit]], { diptych: true });
  await buildSet('wish_band', [['front', front_wish], ['back', back_wish]]);
  await close();
})();
