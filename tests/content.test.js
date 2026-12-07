import test from 'node:test';
import assert from 'node:assert/strict';
import { modules } from '../js/course-data.js';
import { scenes } from '../js/universe-data.js';

test('course has six complete modules and 28 lessons', () => {
  assert.equal(modules.length, 6);
  assert.equal(modules.reduce((sum, module) => sum + module.topics.length, 0), 28);
  for (const module of modules) {
    assert.ok(module.title && module.quiz.length > 0);
    for (const lesson of module.topics) {
      assert.ok(lesson.title && lesson.body && lesson.quick?.q);
      assert.ok(lesson.quick.answer >= 0 && lesson.quick.answer < lesson.quick.options.length);
    }
  }
});

test('atlas scenes contain named objects', () => {
  assert.ok(scenes.length >= 4);
  for (const scene of scenes) {
    assert.ok(scene.title && scene.objects.length > 0);
    for (const object of scene.objects) assert.ok(object[0] && object[1]);
  }
});
