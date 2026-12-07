import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('each page declares a responsive viewport', async () => {
  for (const page of ['index.html', 'course.html', 'games.html', 'login.html']) {
    const html = await readFile(new URL(`../${page}`, import.meta.url), 'utf8');
    assert.match(html, /<meta\s+name="viewport"\s+content="width=device-width,\s*initial-scale=1"/i, page);
  }
});

test('each page has a loaded stylesheet with a mobile breakpoint', async () => {
  const pageStyles = {
    'index.html': ['home.css', 'base.css', 'polish.css'],
    'course.html': ['course.css', 'base.css', 'polish.css'],
    'games.html': ['games-part-2.css', 'games-controls.css', 'base.css', 'polish.css'],
    'login.html': ['login.css', 'base.css', 'polish.css']
  };
  for (const [page, styles] of Object.entries(pageStyles)) {
    const html = await readFile(new URL(`../${page}`, import.meta.url), 'utf8');
    const cssFiles = await Promise.all(styles.map(async (style) => ({
      style,
      css: await readFile(new URL(`../css/${style}`, import.meta.url), 'utf8')
    })));
    assert.ok(cssFiles.some(({ style, css }) => html.includes(`css/${style}`) && /@media\s*\(\s*max-width\s*:/i.test(css)), `${page} has no loaded stylesheet with a mobile breakpoint`);
  }
});
