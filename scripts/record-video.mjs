// Renders a portrait promo video of the story, frame by frame, from a running dev server.
// Usage: npm run dev (in another terminal), then npm run video [-- --url http://localhost:5173]
// Every frame is a pure function of story progress, so the result is smooth however slow the GPU is.
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const FPS = 30;
const CSS_VIEWPORT = { width: 720, height: 900 };
const PIXEL_RATIO = 1.5; // 1080x1350 output with 1.5x larger text, so captions read in a phone feed
const OUTPUT = resolve('out/between-linkedin.mp4');

// Story progress runs 0..1 across the seven chapters; each shot sweeps a slice of it.
const SHOTS = [
  { seconds: 6, from: 0.0, to: 0.08, overlay: 'hook', overlaySeconds: 3 },
  { seconds: 6, from: 0.095, to: 0.205 },
  { seconds: 7, from: 0.22, to: 0.35 },
  { seconds: 5, from: 0.365, to: 0.49 },
  { seconds: 12, from: 0.69, to: 0.925 },
  { seconds: 4.5, from: 0.925, to: 0.927, overlay: 'end' },
];

const OVERLAY_CSS = `
  .skip { display: none !important; }
  .promo { position: fixed; inset: 0; z-index: 50; pointer-events: none; display: flex; flex-direction: column;
           align-items: center; text-align: center; font-family: 'Newsreader', serif; color: #f2f4fa; opacity: 0; }
  .promo-hook { justify-content: flex-start; padding-top: 14vh; }
  .promo-hook h1 { font-size: 40px; font-weight: 500; line-height: 1.15; margin: 0 32px; text-shadow: 0 2px 24px #060912; }
  .promo-end { justify-content: center; background: rgba(6, 9, 18, 0.78); gap: 18px; }
  .promo-end h1 { font-size: 46px; font-weight: 500; margin: 0; }
  .promo-end p { margin: 0; font-size: 22px; color: #aab3c8; font-style: italic; }
  .promo-end .url { font-family: 'JetBrains Mono', monospace; font-style: normal; font-size: 24px; color: #62d0ff; margin-top: 10px; }
`;

const OVERLAY_HTML = `
  <div class="promo promo-hook" data-overlay="hook"><h1>Why do the primes<br/>fall into 710 rays?</h1></div>
  <div class="promo promo-end" data-overlay="end">
    <h1>Between</h1>
    <p>the space between primes</p>
    <p class="url">between-ten.vercel.app</p>
  </div>`;

const FADE_SECONDS = 0.5;

function overlayOpacity(shot, t) {
  const elapsed = t * shot.seconds;
  const fadeIn = Math.min(1, elapsed / FADE_SECONDS);
  const visibleFor = shot.overlaySeconds ?? shot.seconds;
  const fadeOut = shot.overlay === 'hook' ? Math.min(1, (visibleFor - elapsed) / FADE_SECONDS) : 1;
  return Math.max(0, Math.min(fadeIn, fadeOut));
}

async function preparePage(url) {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: CSS_VIEWPORT, deviceScaleFactor: PIXEL_RATIO });
  await page.goto(`${url}/?tier=full`);
  await page.waitForSelector('body[data-ready="true"]', { timeout: 120_000 });
  await page.waitForFunction(() => window.__between?.director, null, { timeout: 10_000 });
  await page.addStyleTag({ content: OVERLAY_CSS });
  await page.evaluate((html) => document.body.insertAdjacentHTML('beforeend', html), OVERLAY_HTML);
  await page.evaluate(() => document.fonts.ready);
  return { browser, page };
}

async function renderFrame(page, progress, overlays) {
  await page.evaluate(
    ({ progress, overlays }) =>
      new Promise((done) => {
        window.__between.director.setProgress(progress);
        document.querySelectorAll('[data-overlay]').forEach((el) => {
          el.style.opacity = String(overlays[el.dataset.overlay] ?? 0);
        });
        // Two animation frames: the director renders on the first, the compositor presents on the second.
        requestAnimationFrame(() => requestAnimationFrame(done));
      }),
    { progress, overlays },
  );
}

async function captureFrames(page, framesDir) {
  let index = 0;
  for (const shot of SHOTS) {
    const count = Math.round(shot.seconds * FPS);
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const overlays = shot.overlay ? { [shot.overlay]: overlayOpacity(shot, t) } : {};
      await renderFrame(page, shot.from + (shot.to - shot.from) * t, overlays);
      await page.screenshot({ path: join(framesDir, `f${String(index++).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 95 });
    }
    process.stdout.write(`shot done (${index} frames)\n`);
  }
}

function encode(framesDir) {
  mkdirSync('out', { recursive: true });
  execFileSync('ffmpeg', [
    '-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', join(framesDir, 'f%05d.jpg'),
    // JPEG frames are full-range; convert to standard (tv) range so players and LinkedIn show true blacks.
    '-vf', 'scale=out_range=tv:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_range', 'tv',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', OUTPUT,
  ]);
}

const { values } = parseArgs({ options: { url: { type: 'string', default: 'http://localhost:5173' } } });
const framesDir = mkdtempSync(join(tmpdir(), 'between-frames-'));
const { browser, page } = await preparePage(values.url);
try {
  await captureFrames(page, framesDir);
} finally {
  await browser.close();
}
encode(framesDir);
rmSync(framesDir, { recursive: true, force: true });
console.log(`Wrote ${OUTPUT}`);
