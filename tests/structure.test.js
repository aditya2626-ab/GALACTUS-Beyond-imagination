import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const pages = ['index.html', 'course.html', 'games.html', 'login.html'];

test('pages have complete document structure and unique IDs', async () => {
  for (const page of pages) {
    const html = await readFile(new URL(`../${page}`, import.meta.url), 'utf8');
    assert.match(html, /^<!doctype html>/i, `${page}: doctype`);
    assert.match(html, /<html\b[^>]*lang="[a-z-]+"/i, `${page}: language`);
    assert.match(html, /<head>[\s\S]*<\/head>/i, `${page}: head`);
    assert.match(html, /<body\b[^>]*>[\s\S]*<\/body>/i, `${page}: body`);
    assert.match(html, /<title>[^<]+<\/title>/i, `${page}: title`);
    assert.match(html, /<main\b[^>]*>[\s\S]*<\/main>/i, `${page}: main content`);

    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id);
    assert.equal(new Set(ids).size, ids.length, `${page}: duplicate id attribute`);
  }
});

test('HTML tags are balanced', async () => {
  const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  for (const page of pages) {
    const html = await readFile(new URL(`../${page}`, import.meta.url), 'utf8');
    const stack = [];
    for (const [, closing, tag, selfClosing] of html.matchAll(/<(\/)?([a-z][a-z0-9-]*)\b[^>]*?(\/?)>/gi)) {
      const name = tag.toLowerCase();
      if (voidTags.has(name) || selfClosing) continue;
      if (!closing) stack.push(name);
      else assert.equal(stack.pop(), name, `${page}: unexpected closing </${name}>`);
    }
    assert.deepEqual(stack, [], `${page}: unclosed tags`);
  }
});
