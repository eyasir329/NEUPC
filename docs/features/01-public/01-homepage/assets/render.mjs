/**
 * Render the Mermaid sources in ./src to PNGs in ./png.
 *
 * Usage:  node docs/features/01-public/01-homepage/assets/render.mjs
 *
 * Uses the repo's existing puppeteer (a devDependency) and loads Mermaid from
 * the CDN inside the headless page, so it adds no dependency of its own.
 * Requires network access on first run.
 */

import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = join(HERE, 'src');
const OUT = join(HERE, 'png');

const MERMAID_CDN =
  'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';

// Matches the dark palette the site itself uses (tailwind.config.mjs).
const THEME = {
  theme: 'base',
  themeVariables: {
    darkMode: true,
    background: '#05060B',
    primaryColor: '#12151F',
    primaryTextColor: '#EEF1FA',
    primaryBorderColor: '#2A2E3F',
    lineColor: '#7C5CFF',
    secondaryColor: '#0C0E16',
    tertiaryColor: '#12151F',
    fontFamily: 'Inter, system-ui, sans-serif',
    fontSize: '15px',
    // Sequence-diagram notes default to a light fill with dark text, which
    // reads as a foreign element on this dark palette. Match the surface tokens.
    noteBkgColor: '#12151F',
    noteTextColor: '#fde68a',
    noteBorderColor: '#fbbf24',
    actorBkg: '#12151F',
    actorTextColor: '#EEF1FA',
    actorBorder: '#7C5CFF',
    signalColor: '#C8CDDE',
    signalTextColor: '#EEF1FA',
    labelBoxBkgColor: '#12151F',
    labelBoxBorderColor: '#7C5CFF',
    labelTextColor: '#EEF1FA',
    loopTextColor: '#EEF1FA',
  },
  flowchart: { curve: 'basis', padding: 18 },
  er: { fontSize: 13 },
  sequence: { noteMargin: 14, wrap: true, width: 170 },
};

const page_html = (code) => `<!doctype html>
<html><head><meta charset="utf-8">
<style>
  html,body { margin:0; padding:24px; background:${THEME.themeVariables.background}; }
  #d { display:inline-block; }
  svg { display:block; }
</style></head>
<body><div id="d" class="mermaid">${code
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')}</div>
<script type="module">
  import mermaid from '${MERMAID_CDN}';
  mermaid.initialize({ startOnLoad: false, ...${JSON.stringify(THEME)} });
  const el = document.getElementById('d');
  let svg;
  try {
    // A Mermaid syntax error rejects here. Record it so the runner fails fast
    // with the real message instead of timing out on the __done poll.
    ({ svg } = await mermaid.render('g', el.textContent));
  } catch (err) {
    window.__error = err && err.message ? err.message : String(err);
    window.__done = true;
    throw err;
  }
  el.innerHTML = svg;

  // Mermaid emits style="max-width:Npx" and width:100%, which collapses the
  // rendered SVG to the container width. Pin the element to the viewBox's own
  // dimensions so the screenshot is full resolution rather than squeezed.
  const s = el.querySelector('svg');
  const vb = s.viewBox.baseVal;
  s.removeAttribute('style');
  s.setAttribute('width', vb.width);
  s.setAttribute('height', vb.height);
  window.__size = { w: Math.ceil(vb.width), h: Math.ceil(vb.height) };
  window.__done = true;
</script></body></html>`;

async function main() {
  await mkdir(OUT, { recursive: true });
  const files = (await readdir(SRC)).filter((f) => f.endsWith('.mmd')).sort();

  if (!files.length) {
    console.error('No .mmd files in', SRC);
    process.exit(1);
  }

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  let failed = 0;
  for (const file of files) {
    const name = basename(file, '.mmd');
    const code = await readFile(join(SRC, file), 'utf8');
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 1200, deviceScaleFactor: 2 });

    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));

    try {
      await page.setContent(page_html(code), { waitUntil: 'networkidle0' });
      await page.waitForFunction('window.__done === true', { timeout: 30000 });

      const renderError = await page.evaluate('window.__error || null');
      if (renderError) throw new Error(`mermaid: ${renderError}`);

      // Grow the viewport to the diagram's natural size (deviceScaleFactor 2
      // then gives a crisp 2x PNG). Without this, anything wider than the
      // viewport is clipped or downscaled.
      const { w, h } = await page.evaluate('window.__size');
      await page.setViewport({
        width: Math.min(w + 48, 4000),
        height: Math.min(h + 48, 4000),
        deviceScaleFactor: 2,
      });

      const el = await page.$('#d svg');
      if (!el) throw new Error('no SVG produced');

      await el.screenshot({ path: join(OUT, `${name}.png`), omitBackground: false });
      console.log(`  ✓ ${name}.png`);
    } catch (err) {
      failed++;
      console.error(`  ✗ ${name}: ${err.message}`);
      for (const e of errors) console.error(`      ${e}`);
    } finally {
      await page.close();
    }
  }

  await browser.close();
  console.log(failed ? `\n${failed} diagram(s) failed.` : `\nRendered ${files.length} diagram(s).`);
  process.exit(failed ? 1 : 0);
}

main();
