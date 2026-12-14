import assert from 'node:assert/strict';
import {test} from 'node:test';
import {customizationSizes, defaults} from '../src/config/customization.js';
import {vaseGeometry} from '../src/graphics/bouquet/arrangementEngine.js';
import {TABLETOP_Y, TABLE_ANCHORS, tableProfiles, vaseProfiles, windowLightAnchor, windowProfiles} from '../src/graphics/scene/sceneGeometry.js';
import {createDefaultSave} from '../src/storage/saveSchema.js';
import {normalizeSave} from '../src/storage/saveValidation.js';

test('decoration counts meet every minimum and retain the original selections', () => {
  assert.deepEqual(customizationSizes, {
    shape: 15, color: 15, decor: 12, wall: 20, pattern: 12, window: 10, frameColor: 10,
    item: 20, curtainStyle: 6, curtainColor: 12, curtainPattern: 8, tableStyle: 8,
    tableColor: 10, clothStyle: 7, clothColor: 12, clothPattern: 12,
  });
  const legacy = {shape: 9, color: 4, decor: 4, wall: 9, pattern: 4, window: 4,
    item: 5, curtainStyle: 5, curtainColor: 11, curtainPattern: 7};
  assert.deepEqual(normalizeSave({...createDefaultSave(), custom: legacy}).custom, {...defaults, ...legacy});
  assert.equal(defaults.clothStyle, 3);
});

test('new IDs round-trip without changing the saved daily care and rejects out-of-range IDs', () => {
  const save = createDefaultSave();
  const custom = Object.fromEntries(Object.entries(customizationSizes).map(([field, size]) => [field, size - 1]));
  save.dailyCare = {day: '2026-12-14', completed: ['watering', 'pruning']};
  const restored = normalizeSave({...save, custom});
  assert.deepEqual(restored.custom, custom);
  assert.deepEqual(restored.dailyCare, save.dailyCare);
  assert.deepEqual(normalizeSave({...save, custom: customizationSizes}).custom, defaults);
});

test('each table supports the shared room anchors and each new vase sits on the tabletop', () => {
  assert.equal(new Set(tableProfiles.map(({legs}) => legs)).size, 8);
  assert.equal(new Set(vaseProfiles.map(({path}) => path)).size, 15);
  assert.equal(new Set(windowProfiles.map(({path}) => path)).size, 10);
  for (const table of tableProfiles) {
    assert.ok(TABLE_ANCHORS.plant.x - 7 >= table.left);
    assert.ok(TABLE_ANCHORS.objectX + 30 <= table.right);
    assert.ok(TABLE_ANCHORS.basin.x + TABLE_ANCHORS.basin.halfWidth < TABLE_ANCHORS.objectX);
  }
  for (const [index, profile] of vaseProfiles.entries()) {
    for (const legacy of [false, true]) {
      const vase = vaseGeometry(index, legacy);
      assert.ok(Math.abs(vase.y + profile.height * vase.scaleY - TABLETOP_Y) < 1e-9);
      assert.ok(Math.abs(vase.mouthHalfWidth / vase.scaleX - profile.mouth) < 1e-9);
      assert.ok(vase.y + vase.lipOffset * vase.scaleY < TABLETOP_Y);
    }
  }
  assert.notDeepEqual(windowLightAnchor(0), windowLightAnchor(9));
});
