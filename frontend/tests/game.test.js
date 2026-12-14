import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  flowers as legacyFlowers,
  v2Flowers,
  questions,
  responseScale,
  narrativeGroups,
  flowerIds,
  bouquetId,
  legacyAnswerKey,
  legacyBouquetId,
  decodeBouquetId,
  normalizeSave,
  localDay,
} from '../src/game-data.js';
import {sprites} from '../src/graphics/sprites/flowerSprites.js';
import {readSave, writeSave} from '../src/storage/gameStorage.js';

test('Knowledge Base V2 drives ten questionnaire questions and fifty unique flowers', () => {
  assert.equal(questions.length, 10);
  assert.equal(responseScale.referencePeriodDays, 14);
  assert.deepEqual(responseScale.levels.map(level => level.value), [0, 1, 2, 3, 4]);
  assert.equal(v2Flowers.length, 50);
  assert.equal(new Set(v2Flowers.map(flower => flower.id)).size, 50);
  assert.equal(narrativeGroups.length, 5);
  assert.ok(v2Flowers.every(flower => flower.vietnameseName && flower.symbolicTheme));
});

test('Each answer vector resolves exactly one canonical flower per question', () => {
  const answers = [0, 1, 2, 3, 4, 0, 1, 2, 3, 4];
  assert.deepEqual(flowerIds(answers), [0, 6, 12, 18, 24, 25, 31, 37, 43, 49]);
  assert.equal(bouquetId(answers), 606445);
  assert.deepEqual(decodeBouquetId(bouquetId(answers)), answers);
  assert.equal(flowerIds(Array(10).fill(0)).length, 10);
  assert.deepEqual(flowerIds(Array(10).fill(0)), [0, 5, 10, 15, 20, 25, 30, 35, 40, 45]);
  assert.equal(bouquetId(Array(10).fill(0)), 1);
  assert.equal(bouquetId(Array(10).fill(4)), 9765625);
  assert.throws(() => flowerIds([0, 1, 2, 3, 4]), RangeError);
});

test('Legacy Excel letter datasets remain compatible without changing their identifiers', () => {
  const keys = new Set();
  const ids = new Set();
  for (let group = 1; group <= 5; group++) {
    const records = JSON.parse(readFileSync(new URL(`../../backend/data/legacy/letters/letters-${group}.json`, import.meta.url), 'utf8'));
    assert.equal(Object.keys(records).length, 625);
    for (const [key, record] of Object.entries(records)) {
      const answers = record.levels.map(value => value - 1);
      assert.equal(legacyAnswerKey(answers), key);
      assert.equal(legacyBouquetId(answers), record.id);
      assert.equal(record.bouquet, record.flowerIds.map(id => legacyFlowers[id].name).join(' + '));
      assert.ok(record.text.startsWith('Gửi bạn,'));
      assert.ok(record.text.endsWith('Gửi đến bạn một cái ôm nhé, vì mình yêu bạn rất nhiều'));
      keys.add(key);
      ids.add(record.id);
    }
  }
  assert.equal(keys.size, 3125);
  assert.equal(ids.size, 3125);
  assert.equal(legacyBouquetId([0, 0, 0, 0, 0]), 1);
  assert.equal(legacyBouquetId([4, 4, 4, 4, 4]), 3125);
});

test('Legacy sprites stay available and V2 flower IDs use temporary generic rendering', () => {
  assert.equal(legacyFlowers.length, 25);
  assert.equal(sprites.length, 25);
  assert.equal(new Set(sprites.map(sprite => JSON.stringify(sprite.map(([x, y]) => [x, y])))).size, 25);
  assert.ok(sprites.every(sprite => sprite.length > 20 && sprite.every(([x, y, color]) =>
    x >= 0 && x < 25 && y >= 0 && y < 25 && /^#[0-9a-f]{6}$/i.test(color))));
});

test('V2 saves preserve questionnaire progress and migrate a completed legacy bouquet separately', () => {
  const old = normalizeSave({
    version: 2,
    answers: [1, 2, 3, 4, 0],
    unlocked: [1, 1, 24, 25, -1],
    hasVase: true,
    complete: true,
    custom: {shape: 9, color: 4, wall: 99},
    positions: Array(5).fill({x: 999, y: -2}),
    care: [true, false, 'bad'],
    sound: true,
  });
  assert.equal(old.version, 3);
  assert.equal(old.questionnaire.status, 'not_started');
  assert.deepEqual(Object.values(old.questionnaire.answers), Array(10).fill(null));
  assert.equal(old.legacyBouquet.complete, true);
  assert.deepEqual(old.legacyBouquet.answers, [1, 2, 3, 4, 0]);
  assert.deepEqual(old.legacyBouquet.flowerIds, [1, 7, 13, 19, 20]);
  assert.deepEqual(old.flowerJournal.unlockedFlowerIds, []);
  assert.deepEqual(old.flowerJournal.legacyUnlockedIds, [1, 24]);
  assert.deepEqual(old.positions[0], {x: 205, y: 35});
  assert.equal(old.complete, true);
  assert.equal(old.hasVase, true);
  assert.equal(old.custom.shape, 9);
  assert.equal(old.custom.wall, 0);
  assert.deepEqual(old.care, [true, false, null]);

  const partial = normalizeSave({version: 2, answers: [0, 1, 2], complete: false});
  assert.equal(partial.legacyQuestionnaire.status, 'in_progress');
  assert.deepEqual(partial.legacyQuestionnaire.answers, [0, 1, 2]);
  assert.equal(partial.questionnaire.status, 'not_started');
  assert.deepEqual(Object.values(partial.questionnaire.answers), Array(10).fill(null));
});

test('V3 saves validate answer-zero, completed results, and stable flower identifiers', () => {
  const answers = Object.fromEntries(questions.map((question, index) => [question.id, index === 0 ? 0 : 1]));
  const normalized = normalizeSave({
    version: 3,
    knowledgeBaseVersion: '2.0.0',
    questionnaire: {currentQuestionIndex: 9, answers, status: 'in_progress'},
    flowerJournal: {unlockedFlowerIds: ['F001', 'F006', 'F999', 3], legacyUnlockedIds: [1, 24]},
  });
  assert.equal(normalized.questionnaire.answers.Q01, 0);
  assert.equal(normalized.questionnaire.status, 'in_progress');
  assert.equal(normalized.questionnaire.currentQuestionIndex, 9);
  assert.deepEqual(normalized.flowerJournal.unlockedFlowerIds, ['F001', 'F006']);
  assert.deepEqual(normalized.flowerJournal.legacyUnlockedIds, [1, 24]);
  assert.equal(normalizeSave({version: 4}).version, 3);
});

test('Daily-care dates use the local calendar', () => {
  assert.equal(localDay(new Date(2026, 8, 12, 23, 59)), '2026-09-12');
});

test('Deployment-local legacy flower data remains byte-identical', () => {
  const frontend = readFileSync(new URL('../src/features/flowers/flowers.json', import.meta.url), 'utf8');
  const backend = readFileSync(new URL('../../backend/data/flowers.json', import.meta.url), 'utf8');
  assert.equal(frontend, backend);
});

test('Storage retains corrupted data, safely normalizes, and reports write failures', () => {
  const entries = new Map([['my-bouquet-excel-v2', '{malformed']]);
  const storage = {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: key => entries.delete(key),
  };
  assert.equal(readSave(storage).version, 3);
  assert.equal(entries.get('my-bouquet-excel-v2'), '{malformed');
  const save = normalizeSave({version: 2, answers: [0, 1, 2], sound: false});
  assert.equal(writeSave(save, storage), true);
  assert.equal(JSON.parse(entries.get('my-bouquet-excel-v2')).legacyQuestionnaire.status, 'in_progress');
  const failedStorage = {getItem: () => null, setItem: () => {throw new Error('quota');}};
  assert.equal(writeSave(save, failedStorage), false);
});
