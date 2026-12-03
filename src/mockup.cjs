// Presentation mockup: the two cards tilted on a soft background (rendered with Chromium)
const fs = require('fs');

function mockupHtml(frontPng, backPng) {
  const uri = (f) => `data:image/png;base64,${fs.readFileSync(f).toString('base64')}`;
  const noise = `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>`;
  return `<!doctype html><html><head><style>
  html,body{margin:0;width:1080px;height:1440px;overflow:hidden}
  body{background:radial-gradient(120% 90% at 50% 40%, #eef3fb 0%, #dfe8f4 55%, #d2dcec 100%);font-family:sans-serif}
  .card{position:absolute;width:600px;height:363px;border-radius:24px;overflow:hidden;
    box-shadow:0 2px 3px rgba(30,42,60,.10),0 18px 30px rgba(30,42,60,.13),0 40px 80px rgba(30,42,60,.12)}
  .card img{width:100%;height:100%;display:block}
  .card::after{content:"";position:absolute;inset:0;background-image:url("data:image/svg+xml;utf8,${noise}");
    opacity:.10;mix-blend-mode:multiply;pointer-events:none}
  .card::before{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;
    background:linear-gradient(115deg,rgba(255,255,255,.16) 0%,rgba(255,255,255,0) 32%,rgba(0,0,0,0) 70%,rgba(20,30,50,.05) 100%)}
  .f{left:250px;top:230px;transform:perspective(2200px) rotateX(14deg) rotateZ(10deg)}
  .b{left:230px;top:790px;transform:perspective(2200px) rotateX(14deg) rotateZ(10deg)}
  .tag{position:absolute;right:46px;bottom:34px;color:rgba(30,42,53,.45);font-size:20px;letter-spacing:.08em}
  </style></head><body>
  <div class="card f"><img src="${uri(frontPng)}"></div>
  <div class="card b"><img src="${uri(backPng)}"></div>
  </body></html>`;
}

// the two cards laid edge to edge (front left, back right) so the light runs from one into the other
function mockupDiptychHtml(frontPng, backPng, W = 1800, H = 1000) {
  const uri = (f) => `data:image/png;base64,${fs.readFileSync(f).toString('base64')}`;
  const cw = 760, ch = Math.round(cw * 550 / 910), gap = 4;
  const x0 = Math.round((W - (cw * 2 + gap)) / 2), y0 = Math.round((H - ch) / 2) - 10;
  return `<!doctype html><html><head><style>
  html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden}
  body{background:radial-gradient(110% 90% at 50% 45%, #f0f3f8 0%, #e1e7ef 60%, #d3dbe6 100%)}
  .pair{position:absolute;left:${x0}px;top:${y0}px;width:${cw * 2 + gap}px;height:${ch}px;
    transform:perspective(2600px) rotateX(9deg);transform-origin:50% 60%}
  .card{position:absolute;top:0;width:${cw}px;height:${ch}px;border-radius:30px;overflow:hidden;
    box-shadow:0 2px 3px rgba(30,42,60,.10),0 22px 36px rgba(30,42,60,.14),0 50px 90px rgba(30,42,60,.12)}
  .card img{width:100%;height:100%;display:block}
  .card::before{content:"";position:absolute;inset:0;pointer-events:none;
    background:linear-gradient(115deg,rgba(255,255,255,.14) 0%,rgba(255,255,255,0) 35%,rgba(0,0,0,0) 70%,rgba(20,30,50,.05) 100%)}
  .l{left:0}.r{left:${cw + gap}px}
  </style></head><body>
  <div class="pair"><div class="card l"><img src="${uri(frontPng)}"></div><div class="card r"><img src="${uri(backPng)}"></div></div>
  </body></html>`;
}

module.exports = { mockupHtml, mockupDiptychHtml };
