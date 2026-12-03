// Render SVG / HTML to PNG with the pre-installed Chromium (Playwright).
const { chromium } = require('playwright');

let browser;
async function getBrowser() {
  if (!browser) browser = await chromium.launch();
  return browser;
}

async function svgToPng(svg, out, width, height, scale = 1) {
  const b = await getBrowser();
  const page = await b.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await page.setContent(
    `<!doctype html><html><body style="margin:0;background:transparent">${svg}</body></html>`
  );
  await page.screenshot({ path: out, omitBackground: true, clip: { x: 0, y: 0, width, height } });
  await page.close();
}

async function htmlToPng(html, out, width, height, scale = 1) {
  const b = await getBrowser();
  const page = await b.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await page.setContent(html, { waitUntil: 'load' });
  await page.waitForTimeout(200);
  await page.screenshot({ path: out, clip: { x: 0, y: 0, width, height } });
  await page.close();
}

async function close() {
  if (browser) await browser.close();
  browser = null;
}

module.exports = { svgToPng, htmlToPng, close };
