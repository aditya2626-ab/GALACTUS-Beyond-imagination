import test from 'node:test';
import assert from 'node:assert/strict';
import { hash, mulberry32 } from '../js/games/game-data.js';

test('arcade seeded random generator is deterministic and bounded', () => {
  assert.equal(hash('galactus'), 1801023714);
  const first = mulberry32(42);
  const second = mulberry32(42);
  for (let i = 0; i < 20; i++) {
    const value = first();
    assert.equal(value, second());
    assert.ok(value >= 0 && value < 1);
  }
});
