import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {v2Flowers} from '../src/features/flowers/flowerCatalog.js';
import {filterJournal, journalColors} from '../src/features/flowers/journalFilters.js';
import {
  bouquetEvents, dailyCareEvents, HISTORY_LIMIT, markNotificationsRead, recordNotifications, visibleNotifications,
} from '../src/features/notifications/notifications.js';
import {createDefaultSave, STORAGE_KEY} from '../src/storage/saveSchema.js';
import {deleteSavedData, readSave, writeSave} from '../src/storage/gameStorage.js';

const today = '2026-12-14';

test('daily events change from available to completed even for a negative reflection answer', () => {
  const state = recordNotifications({items: []}, dailyCareEvents(today, []));
  const read = markNotificationsRead(state, state.items.map(item => item.id));
  assert.equal(recordNotifications(read, dailyCareEvents(today, [])), read);
  const partial = recordNotifications(read, dailyCareEvents(today, [false, null, null]));
  assert.equal(partial.items.length, 3);
  const [watering] = visibleNotifications(partial, today);
  assert.equal(watering.category, 'completed');
  assert.equal(watering.read, false);
  assert.equal(visibleNotifications(partial, '2026-12-15').length, 1);
});

test('bouquet notifications reflect new discoveries and persist with bounded history', () => {
  const events = bouquetEvents('instance', today, 10, 3);
  assert.deepEqual(events.map(event => event.type), ['questionnaire', 'bouquet', 'letter', 'flowers']);
  assert.equal(bouquetEvents('next', today, 10, 0).length, 3);
  const initial = recordNotifications({items: []}, events);
  assert.equal(recordNotifications(initial, events), initial);
  let history = recordNotifications(initial, dailyCareEvents(today, [true]));
  for (let index = 0; index < HISTORY_LIMIT; index++) {
    history = recordNotifications(history, bouquetEvents(`bouquet-${index}`, today, 10, 0));
  }
  assert.equal(history.items.length, HISTORY_LIMIT);
  assert.equal(recordNotifications(history, dailyCareEvents(today, [true])), history);
  const notifications = markNotificationsRead(history, [history.items.at(-1).id]);
  const values = new Map();
  const storage = {setItem: values.set.bind(values), getItem: values.get.bind(values), removeItem: values.delete.bind(values)};
  assert.ok(writeSave({...createDefaultSave(), notifications}, storage));
  assert.deepEqual(readSave(storage).notifications, notifications);
  assert.ok(deleteSavedData(storage));
  assert.equal(values.has(STORAGE_KEY), false);
  assert.deepEqual(readSave(storage).notifications.items, []);
});

test('journal combines accent-insensitive names, real palette colors and collection filters', () => {
  const sunflower = v2Flowers.find(flower => flower.englishName === 'Sunflower');
  const ids = [sunflower.id, v2Flowers[0].id];
  assert.equal(v2Flowers.length, 50);
  assert.deepEqual(filterJournal(v2Flowers, ids, {query: 'huong duong', color: 'yellow'}), [sunflower]);
  assert.deepEqual(filterJournal(v2Flowers, ids, {query: 'sunflower', status: 'unlocked'}), [sunflower]);
  assert.deepEqual(filterJournal(v2Flowers, [], {query: 'Hướng dương'}), []);
  assert.deepEqual(filterJournal(v2Flowers, ids, {status: 'locked', color: 'yellow'}), []);
  assert.ok(journalColors(v2Flowers[0]).includes('multi'));
  assert.equal(filterJournal(v2Flowers, ids, {status: 'locked'}).length, 48);
  assert.deepEqual(filterJournal(v2Flowers, ids, {sort: 'unlocked'}).slice(0, 2).map(flower => flower.id), ids.slice().reverse());
  const sorted = filterJournal(v2Flowers, [sunflower.id, v2Flowers[1].id], {sort: 'name'});
  assert.equal(sorted[0], sunflower);
  assert.equal(sorted[2], v2Flowers[0]);
});

test('the shipped font maps Vietnamese letters and punctuation to real glyphs', () => {
  const font = readFileSync(new URL('../public/fonts/Handjet.ttf', import.meta.url));
  const directory = Array.from({length: font.readUInt16BE(4)}, (_, index) => 12 + index * 16);
  const cmapRecord = directory.find(offset => font.toString('ascii', offset, offset + 4) === 'cmap');
  const cmap = font.readUInt32BE(cmapRecord + 8);
  const subtables = Array.from({length: font.readUInt16BE(cmap + 2)}, (_, index) => cmap + font.readUInt32BE(cmap + 8 + index * 8));
  const table = subtables.find(offset => font.readUInt16BE(offset) === 4);
  assert.ok(table, 'Expected a BMP cmap subtable');
  const count = font.readUInt16BE(table + 6) / 2;
  const end = table + 14;
  const start = end + count * 2 + 2;
  const delta = start + count * 2;
  const range = delta + count * 2;
  function glyph(code) {
    for (let index = 0; index < count; index++) {
      const pos = index * 2;
      const first = font.readUInt16BE(start + pos);
      if (code < first || code > font.readUInt16BE(end + pos)) continue;
      const relative = font.readUInt16BE(range + pos);
      const id = relative ? font.readUInt16BE(range + pos + relative + (code - first) * 2) : code;
      return id ? (id + font.readInt16BE(delta + pos)) & 0xffff : 0;
    }
    return 0;
  }
  const letters = 'ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ';
  for (const char of letters + letters.toUpperCase() + 'Gửi bạn, .?!“”–…') {
    assert.ok(glyph(char.codePointAt(0)), `Missing glyph: ${char}`);
  }
});
