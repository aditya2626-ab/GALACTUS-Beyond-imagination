import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

const pages = ['index.html', 'course.html', 'games.html', 'login.html'];
test('pages reference existing local assets', async () => {
  for (const page of pages) {
    const html = await readFile(new URL(`../${page}`, import.meta.url), 'utf8');
    for (const [, path] of html.matchAll(/(?:src|href)="(?!https?:|#|mailto:)([^"?#]+)/g)) {
      if (/\.(?:css|js)$/.test(path)) await access(new URL(`../${path}`, import.meta.url));
    }
  }
});
