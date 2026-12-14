import assert from 'node:assert/strict';
import test from 'node:test';
import bank from '../../knowledge-base/v2/daily-care.json' with {type: 'json'};
import {careActivities, carePresentation, finishCare, flowerCondition, nextCareActivity, normalizeReflections, splitGraphemes} from '../src/features/daily-care/dailyCareModel.js';
import {dailyCareEvents, recordNotifications} from '../src/features/notifications/notifications.js';
import {createDefaultSave} from '../src/storage/saveSchema.js';
import {normalizeSave} from '../src/storage/saveValidation.js';

const day = '2026-12-14';
const nextDay = '2026-12-15';

test('legacy reflections preserve the original daily rotation and accepted values', () => {
  for (const date of [day, nextDay, '2026-12-16']) {
    const dayNumber = Date.parse(date + 'T00:00:00Z') / 86400000;
    const start = dayNumber * 4 % bank.questions.length;
    const today = bank.questions.slice(start, start + 4);
    for (const value of [0, 1, 2, 3, 4, 5, null, '0']) {
      const answers = Object.fromEntries(bank.questions.map(question => [question.id, value]));
      const expected = today.filter(question => bank.scales
        .find(scale => scale.id === question.responseScaleId).levels.some(level => level.value === value));
      assert.deepEqual(normalizeReflections({[date]: answers}), {
        [date]: Object.fromEntries(expected.map(question => [question.id, value])),
      });
    }
  }
  const save = createDefaultSave();
  const resumed = normalizeSave({...save, reflections: {[day]: {unknown: 3}}});
  assert.deepEqual(resumed.reflections, {[day]: {}});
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

test('daily questions resume in order, and gentle care uses the same action and audio stages', () => {
  assert.deepEqual(careActivities.map(activity => activity.id), ['watering', 'light', 'pruning', 'replace-water']);
  assert.equal(nextCareActivity(['watering', 'pruning']).id, 'light');
  assert.equal(nextCareActivity(careActivities.map(activity => activity.id)), undefined);
  for (const activity of careActivities) {
    const full = carePresentation(activity, false, false);
    const gentle = carePresentation(activity, true, false);
    assert.ok(gentle.duration > full.duration);
    assert.deepEqual(gentle.cues.map(([, cue]) => cue), full.cues.map(([, cue]) => cue));
    assert.ok(gentle.cues.every(([time]) => time < gentle.duration));
  }
  const complete = careActivities.map(activity => activity.id);
  const state = recordNotifications({items: []}, dailyCareEvents(day, complete));
  assert.equal(state.items.filter(item => item.id === day + ':daily-care').length, 1);
  assert.equal(recordNotifications(state, dailyCareEvents(day, complete)), state);
});

test('thought typing retains composed Vietnamese characters', () => {
  assert.deepEqual(splitGraphemes('a\u0306\u0301 o\u031b\u0309'), ['ắ', ' ', 'ở']);
  for (const activity of careActivities) {
    assert.equal(splitGraphemes(activity.thought).join(''), activity.thought.normalize('NFC'));
  }
});
