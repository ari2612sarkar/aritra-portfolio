/**
 * Regenerates public/scenes/*.webp, the stills shown before a 3D scene loads and
 * whenever it cannot run. Run it after changing anything in src/three:
 *
 *   npx vite --port 5199 &
 *   npm install --no-save playwright && node scripts/posters.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const ORIGIN = process.env.ORIGIN ?? 'http://localhost:5199';
const OUT = new URL('../public/scenes/', import.meta.url);
const SCENES = [
  ['world', 'world', 1600, 1000, 21],
  ['world-tall', 'world', 900, 1500, 21],
  ...Object.entries({ agents: 7, backend: 7, data: 9, learning: 6.1, tenderlens: 4, ragent: 3.4, productiq: 4.6, forgegpt: 5.6, routing: 9, inference: 7.5 }).map(
    ([name, time]) => [name, name, 880, name === 'routing' ? 308 : name === 'tenderlens' ? 382 : 550, time],
  ),
];

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const blank = async () => {
  const page = await browser.newPage();
  await page.route('**/blank.html', (r) => r.fulfill({ contentType: 'text/html', body: '<canvas></canvas>' }));
  await page.goto(`${ORIGIN}/blank.html`);
  return page;
};
// The first import makes Vite bundle Three.js, which reloads the page once.
const warm = await blank();
await warm.evaluate(() => import('/scripts/still.ts')).catch(() => {});
await warm.waitForTimeout(1500);

await mkdir(OUT, { recursive: true });
const only = process.argv.slice(2);
await Promise.all(
  SCENES.filter(([file]) => !only.length || only.includes(file)).map(async ([file, name, width, height, time]) => {
    const page = await blank();
    const url = await page.evaluate(
      async ([name, width, height, time]) => {
        const { still } = await import('/scripts/still.ts');
        const canvas = document.querySelector('canvas');
        still(canvas, name, { width, height, time });
        return canvas.toDataURL('image/webp', 0.76);
      },
      [name, width, height, time],
    );
    const bytes = Buffer.from(url.split(',')[1], 'base64');
    await writeFile(new URL(`${file}.webp`, OUT), bytes);
    console.log(`${file}.webp ${(bytes.length / 1024).toFixed(0)} kB`);
  }),
);
await browser.close();
