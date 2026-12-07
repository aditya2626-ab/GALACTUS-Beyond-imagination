import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

async function jsFiles(path) {
  const entries = await readdir(new URL(`../${path}/`, import.meta.url), { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => entry.isDirectory()
    ? jsFiles(`${path}/${entry.name}`)
    : entry.name.endsWith('.js') ? [`${path}/${entry.name}`] : []));
  return nested.flat();
}

test('JavaScript source passes syntax checks', async () => {
  for (const path of await jsFiles('js')) {
    const result = spawnSync(process.execPath, ['--check', path], { cwd: new URL('../', import.meta.url) });
    assert.equal(result.status, 0, `${path}: ${result.stderr}`);
  }
});
