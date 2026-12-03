// High-resolution preview images of the final 「告知」 set → out/wish/preview/
//   01_diptych_flat.png       the two cards laid flat, edge to edge (one picture)
//   02_diptych_angle.png      the same, at an angle (perspective)
//   03_cards_portrait.png     portrait: the two cards shown separately
//   04_front.png / 05_back.png  each card on its own
//   06_detail_seam.png        close-up: the light crossing the seam
//   07_detail_hands.png       close-up: the light arriving in her hands
const fs = require('fs');
const path = require('path');
const { front_diptych } = require('../src/front_diptych.cjs');
const { back_wish } = require('../src/back_wish.cjs');
const { backBeam } = require('../src/diptych.cjs');
const { svgToPng, htmlToPng, close } = require('../src/render.cjs');
const { mockupHtml, mockupDiptychHtml } = require('../src/mockup.cjs');

const ROOT = path.join(__dirname, '..');
const WISH = path.join(ROOT, 'out', 'wish');
const OUT = path.join(WISH, 'preview');
const W = 910, H = 550;
const uri = (f) => `data:image/png;base64,${fs.readFileSync(f).toString('base64')}`;

// flat cards on a soft paper-grey ground with a soft shadow; cards are given in px at their native 600 dpi size
function flatHtml(cards, { pad = 320, gap = 0, cw = 2150, ch = 1299 } = {}) {
  const TW = pad * 2 + cards.length * cw + (cards.length - 1) * gap, TH = pad * 2 + ch;
  const r = Math.round(cw * 30 / 910);
  const items = cards.map((src, i) => `<div class="card" style="left:${pad + i * (cw + gap)}px;top:${pad}px"><img src="${uri(src)}"></div>`).join('');
  return { w: TW, h: TH, html: `<!doctype html><html><head><style>
    html,body{margin:0;width:${TW}px;height:${TH}px;overflow:hidden}
    body{background:radial-gradient(120% 100% at 50% 40%, #f2f4f7 0%, #e4e9ef 60%, #d8dfe8 100%)}
    .card{position:absolute;width:${cw}px;height:${ch}px;border-radius:${r}px;overflow:hidden;
      box-shadow:0 4px 8px rgba(30,42,60,.10),0 40px 70px rgba(30,42,60,.13),0 90px 160px rgba(30,42,60,.10)}
    .card img{width:100%;height:100%;display:block}
  </style></head><body>${items}</body></html>` };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const front = path.join(WISH, 'front.png'), back = path.join(WISH, 'back.png');

  let f = flatHtml([front, back]);
  await htmlToPng(f.html, path.join(OUT, '01_diptych_flat.png'), f.w, f.h, 1);
  await htmlToPng(mockupDiptychHtml(front, back), path.join(OUT, '02_diptych_angle.png'), 1800, 1000, 3);
  await htmlToPng(mockupHtml(front, back), path.join(OUT, '03_cards_portrait.png'), 1080, 1440, 3);
  f = flatHtml([front]);
  await htmlToPng(f.html, path.join(OUT, '04_front.png'), f.w, f.h, 1);
  f = flatHtml([back]);
  await htmlToPng(f.html, path.join(OUT, '05_back.png'), f.w, f.h, 1);

  // close-ups: render both sides at 1200 dpi, butted edge to edge, then crop
  const S2 = 1200 / 254;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W * 2} ${H}" width="${W * 2}" height="${H}">
    <svg x="0" y="0" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${front_diptych().replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')}</svg>
    <svg x="${W}" y="0" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${back_wish({ extra: backBeam(), gamepadAt: [104, 290] }).replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')}</svg>
    <line x1="${W}" y1="0" x2="${W}" y2="${H}" stroke="#ffffff" stroke-width="0.6" opacity="0.5"/></svg>`;
  const tmp = path.join(OUT, '_pair_1200dpi.png');
  await svgToPng(svg, tmp, W * 2, H, S2);
  const crop = (x, y, w, h, out) => htmlToPng(`<!doctype html><html><body style="margin:0;overflow:hidden">
      <div style="width:${w}px;height:${h}px;overflow:hidden;position:relative">
      <img src="${uri(tmp)}" style="position:absolute;left:${-x}px;top:${-y}px"></div></body></html>`, out, w, h, 1);
  await crop(Math.round(640 * S2), Math.round(190 * S2), Math.round(520 * S2), Math.round(300 * S2), path.join(OUT, '06_detail_seam.png'));
  await crop(Math.round(1000 * S2), Math.round(250 * S2), Math.round(360 * S2), Math.round(240 * S2), path.join(OUT, '07_detail_hands.png'));
  fs.unlinkSync(tmp);
  await close();
  for (const n of fs.readdirSync(OUT)) console.log('✓', n);
})();
