import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';

async function filesIn(path) {
  const entries = await readdir(new URL(`../${path}/`, import.meta.url), { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => entry.isDirectory()
    ? filesIn(`${path}/${entry.name}`)
    : [`${path}/${entry.name}`]));
  return nested.flat();
}

test('source and test files stay within 150 lines', async () => {
  const paths = (await Promise.all(['css', 'js', 'tests'].map(filesIn))).flat();
  paths.push('index.html', 'course.html', 'games.html', 'login.html');
  for (const path of paths) {
    const content = await readFile(new URL(`../${path}`, import.meta.url), 'utf8');
    const lines = content.length === 0 ? 0 : content.split(/\r\n|\n|\r/).length - (/(\r\n|\n|\r)$/.test(content) ? 1 : 0);
    assert.ok(lines <= 150, `${path} has ${lines} lines (limit: 150)`);
  }
});
