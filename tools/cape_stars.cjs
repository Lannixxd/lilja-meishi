// Hand-drawn stars on the galaxy cape + stardust leaving its tip (after tools/cape_galaxy.py).
// Writes art/lilja_wish_galaxy_color.png and art/lilja_wish_galaxy_mono.png
const fs = require('fs');
const path = require('path');
const { svgToPng, close } = require('../src/render.cjs');
const { handStar, speck, sand } = require('../src/sky.cjs');
const { rng, ink } = require('../src/lib.cjs');

const ART = path.join(__dirname, '..', 'art');
const meta = JSON.parse(fs.readFileSync(path.join(ART, 'lilja_nai_m1_galaxy.json'), 'utf8'));
const [W, H] = meta.size;
const uri = (f) => `data:image/png;base64,${fs.readFileSync(path.join(ART, f)).toString('base64')}`;

function overlay(mode) {
  const R = rng(mode === 'mono' ? 21 : 11);
  const pal = mode === 'mono' ? ['#ffffff', '#f6fbfd'] : ['#ffffff', '#eafdff', '#eafdff', '#9fd6e3'];
  const pick = () => pal[Math.floor(R() * pal.length)];
  let cape = '';
  // stars inside the cape: a few crosses, mostly pen dots
  meta.spots.forEach(([u, v, b], i) => {
    const x = u * W, y = v * H;
    cape += i % 6 === 0 ? handStar(x, y, 9 + R() * 7, pick(), 300 + i, { ticks: i % 12 === 0 })
      : i % 3 === 0 ? handStar(x, y, 4 + R() * 3, pick(), 400 + i)
        : `<g opacity="${(0.6 + R() * 0.4).toFixed(2)}">${speck(x, y, 2.6 + R() * 2.6, pick(), R)}</g>`;
  });
  // the milky way, suggested by a denser drift of tiny dots along the band
  const band = meta.band.map(([u, v]) => [u * W, v * H]);
  const bandPath = 'M ' + band.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join(' L ');
  const milky = sand(bandPath, { n: mode === 'mono' ? 70 : 44, spread: [10, 26], size: [3.4, 2.4], seed: 77, color: () => pick(), stars: 0.04 });

  // stardust leaving the tip of the cape, drifting up-right toward the particles from her hair
  const [tx, ty] = [meta.tip[0] * W, meta.tip[1] * H];
  const drift = `M ${tx - 20} ${ty - 10} C ${tx + 120} ${ty - 30}, ${tx + 230} ${ty - 160}, ${tx + 330} ${ty - 280} S ${tx + 560} ${ty - 560}, ${tx + 760} ${ty - 620}`;
  const dust = sand(drift, { n: 46, spread: [4, 40], size: [5, 2.6], seed: 91, color: () => pick(), stars: 0.07 });

  // mono fixes: a hand-drawn outline so the navy bow reads against the night, and a little star
  // on the school badge (初星 = "first star")
  let extra = '';
  if (mode === 'mono' && meta.bow) {
    for (const c of meta.bow) {
      const pts = c.concat(c.slice(0, 3)).map(([u, v]) => `${(u * W).toFixed(1)} ${(v * H).toFixed(1)}`);
      extra += `<path fill="#f6fbfd" d="${ink('M ' + pts.join(' L '), { size: 3.4, thinning: 0.4, taper: [0.03, 0.03], step: 1, wobble: 0.6, seed: 808 })}"/>`;
    }
  }
  if (mode === 'mono' && meta.badge) {
    const [u, v, bw] = meta.badge;
    extra += handStar(u * W, v * H, bw * W * 0.32, '#f6fbfd', 909, { ticks: true });
  }
  return `${extra}<defs><mask id="cape" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
      <image href="${uri('lilja_nai_m1_cape_mask.png')}" width="${W}" height="${H}" preserveAspectRatio="none"/></mask></defs>
    <g mask="url(#cape)">${milky}</g>
    ${cape}
    ${dust}`;
}

(async () => {
  for (const mode of ['color', 'mono']) {
    const base = uri(mode === 'mono' ? 'lilja_nai_m1_galaxy_mono_fixed.png' : `lilja_nai_m1_galaxy_${mode}_base.png`);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      <image href="${base}" width="${W}" height="${H}"/>${overlay(mode)}</svg>`;
    const out = path.join(ART, `lilja_wish_galaxy_${mode}.png`);
    await svgToPng(svg, out, W, H, 1);
    console.log('✓', out);
  }
  await close();
})();
