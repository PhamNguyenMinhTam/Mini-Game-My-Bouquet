import assert from 'node:assert/strict';
import test from 'node:test';
import {careActivities, dailyQuestions, finishCare, flowerCondition, normalizeReflections} from '../src/features/daily-care/dailyCareModel.js';
import {createDefaultSave} from '../src/storage/saveSchema.js';
import {normalizeSave} from '../src/storage/saveValidation.js';

const day = '2026-12-14';
const nextDay = '2026-12-15';

test('reflection rotates through 12 domains, preserves valid partial answers and leaves care untouched', () => {
  const today = dailyQuestions(day);
  assert.equal(today.length, 4);
  assert.equal(new Set(today.map(question => question.domain)).size, 4);
  assert.equal(new Set([day, nextDay, '2026-12-16'].flatMap(date => dailyQuestions(date).map(question => question.id))).size, 12);
  const first = today[0].id;
  const save = createDefaultSave();
  const resumed = normalizeSave({...save, reflections: {[day]: {[first]: 0, [today[1].id]: 9, unknown: 3}}});
  assert.deepEqual(resumed.reflections, {[day]: {[first]: 0}});
  assert.deepEqual(resumed.dailyCare, save.dailyCare);
  assert.deepEqual(resumed.flowerCare, save.flowerCare);
});

test('all care actions persist, are idempotent and never rewrite bouquet arrangement', () => {
  const initial = {...createDefaultSave(), flowerCare: {...createDefaultSave().flowerCare, startedOn: '2026-12-13'}};
  assert.equal(flowerCondition(initial.flowerCare, day, 10).needsWater, true);
  const finished = careActivities.reduce((save, {id}) => finishCare(save, day, id, 'night'), initial);
  assert.equal(finishCare(finished, day, 'pruning', 'night'), finished);
  assert.equal(finished.positions, initial.positions);
  assert.equal(finished.activeBouquet, initial.activeBouquet);
  const restored = normalizeSave(finished);
  assert.deepEqual(restored.dailyCare, finished.dailyCare);
  assert.deepEqual(restored.flowerCare, finished.flowerCare);
  const condition = flowerCondition(restored.flowerCare, day, 10);
  assert.equal(condition.needsWater, false);
  assert.equal(condition.pruned, true);
  assert.equal(condition.light, 'night');
  assert.equal(flowerCondition(restored.flowerCare, nextDay, 10).pruned, false);
  assert.notEqual(flowerCondition(restored.flowerCare, nextDay, 10).target, condition.target);
});

test('existing partial care saves retain completed actions without inventing a reflection or new care', () => {
  const save = createDefaultSave();
  const migrated = normalizeSave({...save, dailyCare: undefined, careDate: day, care: [false, null, true]});
  assert.deepEqual(migrated.dailyCare, {day, completed: ['watering', 'pruning']});
  assert.deepEqual(migrated.reflections, {});
  assert.equal(migrated.flowerCare.prunedOn, '');
});
