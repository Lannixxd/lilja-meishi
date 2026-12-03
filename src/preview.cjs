// quick preview: node src/preview.cjs front|back out.png [scale]
const { svgToPng, close } = require('./render.cjs');
(async () => {
  const which = process.argv[2];
  const mod = require(`./${which}.cjs`);
  const svg = mod[which]();
  await svgToPng(svg, process.argv[3], mod.W, mod.H, Number(process.argv[4] || 1.5));
  await close();
})();
