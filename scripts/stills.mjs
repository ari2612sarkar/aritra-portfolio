/**
 * Draws the stills shown where the particle field cannot run (public/scenes).
 *
 * Start the dev server with `npx vite --port 5199`, then `node scripts/stills.mjs` with Playwright
 * available. Run it again after changing a shape in src/field/shaders.ts or a colour in engine.ts.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('../public/scenes/', import.meta.url);
const server = process.env.URL ?? 'http://localhost:5199';

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
await page.route('**/still.html', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html>' }));
await page.goto(`${server}/still.html`);

for (const theme of ['dark', 'light']) {
  const stills = await page.evaluate(async (theme) => {
    const { Field } = await import('/src/field/engine.ts');
    const out = {};
    const draw = async (name, w, h, count, set) => {
      const field = new Field(document.createElement('canvas'), count);
      await field.compiled();
      field.wear(theme);
      field.resize(w, h, 1);
      set(field);
      field.draw(21);
      out[name] = field.canvas.toDataURL('image/webp', 0.62);
      field.dispose();
    };
    // The same poses as the opening of field/mount.ts.
    const core = { form: 'core', level: 1, pitch: -0.35, yaw: 0.72 };
    await draw('field', 1120, 700, 16500, (f) => (f.from = f.to = { ...core, x: f.aspect * 0.5, y: -0.02, scale: 0.8 }));
    await draw('field-tall', 600, 1000, 7800, (f) => (f.from = f.to = { ...core, x: 0, y: 0.52, scale: 0.516 }));
    const names = ['agents', 'backend', 'data', 'learning'];
    for (const [i, name] of names.entries()) {
      await draw(name, 720, 520, 25500, (f) => {
        f.from = f.to = { form: 'disciplines', x: 0, y: 0, scale: 1, level: 1, pitch: 0, yaw: 0 };
        f.docks = names.map((_, n) => ({ x: 0, y: 0, scale: 0.92, level: n === i ? 1 : 0 }));
      });
    }
    return out;
  }, theme);
  await mkdir(new URL(`${theme}/`, root), { recursive: true });
  for (const [name, url] of Object.entries(stills)) {
    const data = Buffer.from(url.split(',')[1], 'base64');
    await writeFile(new URL(`${theme}/${name}.webp`, root), data);
    console.log(theme, name, `${(data.length / 1024).toFixed(0)} KB`);
  }
}
await browser.close();
