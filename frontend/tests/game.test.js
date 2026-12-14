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
import {readSave, writeSave, deleteSavedData, hasPersistableData} from '../src/storage/gameStorage.js';
import {parseApiOrigin} from '../src/config/apiOrigin.js';
import {createDefaultSave, STORAGE_KEY} from '../src/storage/saveSchema.js';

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

test('The 25 legacy sprites remain available and distinct', () => {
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
  assert.equal(normalizeSave({...createDefaultSave(), knowledgeBaseVersion: '2.2.0'}).knowledgeBaseVersion, '2.2.0');
  assert.equal(normalizeSave({version: 4}).version, 3);
});

test('Existing 2.0.0 bouquets and cached letters remain readable after content versioning', () => {
  const answers = Array(10).fill(0);
  const cachedLetter = {
    bouquetId: 1,
    combinationKey: '0000000000',
    knowledgeBaseVersion: '2.0.0',
    compositionVersion: '2.0.0',
    letter: {paragraphs: Array(5).fill('Nội dung thư cũ.'), fullText: 'Thư cũ.'},
  };
  const migrated = normalizeSave({
    version: 3,
    knowledgeBaseVersion: '2.0.0',
    activeBouquet: {
      bouquetId: 1,
      combinationKey: '0000000000',
      bouquetKey: 'v2-0000000000',
      knowledgeBaseVersion: '2.0.0',
      compositionVersion: '2.0.0',
      answers,
      flowerIds: flowerIds(answers).map(index => v2Flowers[index].id),
      letter: cachedLetter,
    },
  });
  assert.equal(migrated.activeBouquet.knowledgeBaseVersion, '2.0.0');
  assert.equal(migrated.activeBouquet.letter.compositionVersion, '2.0.0');
  assert.equal(migrated.activeBouquet.letter.letter.fullText, 'Thư cũ.');
});

test('An empty questionnaire resumes, and a damaged answer does not hide valid answers', () => {
  const save = createDefaultSave();
  save.questionnaire.status = 'in_progress';
  assert.equal(normalizeSave(save).questionnaire.status, 'in_progress');

  save.questionnaire.status = 'completed';
  save.questionnaire.answers.Q01 = 0;
  save.questionnaire.answers.Q02 = 'invalid';
  save.questionnaire.answers.Q03 = 2;
  const restored = normalizeSave(save).questionnaire;
  assert.equal(restored.status, 'in_progress');
  assert.equal(restored.answers.Q01, 0);
  assert.equal(restored.answers.Q02, null);
  assert.equal(restored.answers.Q03, 2);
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
  const entries = new Map([[STORAGE_KEY, '{malformed']]);
  let writes = 0;
  const storage = {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => {
      writes++;
      entries.set(key, value);
    },
    removeItem: key => entries.delete(key),
  };
  assert.equal(readSave(storage).version, 3);
  assert.equal(entries.get(STORAGE_KEY), '{malformed');
  const save = normalizeSave({version: 2, answers: [0, 1, 2], sound: false});
  assert.equal(writeSave(save, storage), true);
  assert.equal(writeSave(save, storage), true);
  assert.equal(writes, 1);
  assert.equal(JSON.parse(entries.get(STORAGE_KEY)).legacyQuestionnaire.status, 'in_progress');
  const failedStorage = {getItem: () => null, setItem: () => {throw new Error('quota');}};
  assert.equal(writeSave(save, failedStorage), false);
});

test('API configuration accepts origins and rejects paths, credentials and URL suffixes', () => {
  assert.equal(parseApiOrigin(' https://api.example/ '), 'https://api.example');
  assert.equal(parseApiOrigin('http://127.0.0.1:3001'), 'http://127.0.0.1:3001');
  for (const value of [undefined, '', '/api', 'ftp://api.example', 'https://api.example/api',
    'https://user:pass@api.example', 'https://api.example/?', 'https://api.example/#']) {
    assert.equal(parseApiOrigin(value), null);
  }
});

test('Default state is not persisted and deletion removes saved answers and legacy backup only', () => {
  const empty = createDefaultSave();
  assert.equal(hasPersistableData(empty), false);
  assert.equal(hasPersistableData({...empty, questionnaire: {...empty.questionnaire, status: 'in_progress'}}), true);
  assert.equal(hasPersistableData({...empty, sound: false}), true);

  const entries = new Map([
    [STORAGE_KEY, '{"answers":"private"}'],
    [`${STORAGE_KEY}-before-reset`, '{"answers":"backup"}'],
    ['unrelated-app-data', 'keep'],
  ]);
  const storage = {
    removeItem: key => entries.delete(key),
  };
  assert.equal(deleteSavedData(storage), true);
  assert.deepEqual([...entries], [['unrelated-app-data', 'keep']]);
  assert.equal(deleteSavedData({removeItem: () => {throw new Error('blocked');}}), false);
});

test('The shared theme and curtains round-trip through the save and migrate older preferences', () => {
  const save = createDefaultSave();
  save.questionnaire.status = 'in_progress';
  save.questionnaire.answers.Q01 = 0;
  save.custom.color = 2;
  save.sound = false;
  save.theme = 'night';
  save.custom.curtainStyle = 5;
  save.custom.curtainColor = 11;
  save.custom.curtainPattern = 7;
  const entries = new Map();
  const storage = {
    setItem: (key, value) => entries.set(key, value),
    getItem: key => entries.get(key) ?? null,
  };

  assert.equal(hasPersistableData({...createDefaultSave(), theme: 'night'}), true);
  assert.equal(writeSave(save, storage), true);
  const restored = readSave(storage);
  assert.equal(restored.theme, 'night');
  assert.equal(restored.questionnaire.answers.Q01, 0);
  assert.equal(restored.custom.color, 2);
  assert.equal(restored.sound, false);
  assert.deepEqual(restored.custom, save.custom);
  assert.equal(normalizeSave({...save, theme: 'automatic'}).theme, 'day');
  assert.equal(normalizeSave({...save, theme: undefined, homeTheme: 'night'}).theme, 'night');
  assert.equal(normalizeSave({...save, theme: 'day', homeTheme: 'night'}).theme, 'day');
  assert.equal(normalizeSave({version: 2, answers: [0, 1], sound: false}).theme, 'day');
  const defaults = createDefaultSave().custom;
  assert.deepEqual(normalizeSave({...save, custom: {curtainStyle: 6, curtainColor: -1, curtainPattern: '7'}}).custom, defaults);
});
