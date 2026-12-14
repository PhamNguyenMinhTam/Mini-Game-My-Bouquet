import {test} from 'node:test';
import assert from 'node:assert/strict';
import {v2Flowers} from '../src/features/flowers/flowerCatalog.js';
import {getFlowerSprite} from '../src/graphics/sprites/flowerSpriteRegistry.js';
import {vaseProfiles} from '../src/graphics/scene/sceneGeometry.js';
import {
  ARRANGEMENT_VERSION, bouquetPlacements, clampFlowerPosition, defaultArrangement, vaseGeometry,
} from '../src/graphics/bouquet/arrangementEngine.js';
import {normalizeSave} from '../src/storage/saveValidation.js';
import {createDefaultSave} from '../src/storage/saveSchema.js';
import {resolveBouquet} from '../../knowledge-base/utils/resolveKnowledgeBase.js';
import {createBouquetIdentity} from '../../knowledge-base/utils/combinationEngine.js';
import galleryData from '../src/features/flowers/flower-visual-summary.json' with {type: 'json'};
import production from '../../knowledge-base/v2/graphics-production-manifest.json' with {type: 'json'};
import specifications from '../../knowledge-base/v2/flower-visual-specifications.json' with {type: 'json'};

test('all 50 canonical flowers resolve to cached, visible, individually configured pixel art', () => {
  const sprites = v2Flowers.map(flower => {
    const sprite = getFlowerSprite(flower.id);
    assert.equal(sprite.spriteId, flower.spriteId);
    assert.equal(getFlowerSprite(flower.id), sprite);
    assert.deepEqual(sprite.resolution, {width: 36, height: 36});
    assert.ok(sprite.anchor.x >= sprite.bounds.left && sprite.anchor.x < sprite.bounds.right);
    assert.ok(sprite.anchor.y >= sprite.bounds.top && sprite.anchor.y < sprite.bounds.bottom);
    assert.ok(sprite.bounds.left >= 0 && sprite.bounds.top >= 0 && sprite.bounds.right <= 36 && sprite.bounds.bottom <= 36);
    assert.ok(sprite.paths.length >= 5 && sprite.paths.every(([color, path]) => /^#[0-9a-f]{6}$/i.test(color) && path.length > 0));
    assert.ok(Object.values(sprite.palette).every(color => /^#[0-9a-f]{6}$/i.test(color)));
    const art = production.entries.find(entry => entry.flowerId === flower.id);
    const evidence = specifications.find(entry => entry.flowerId === flower.id);
    assert.equal(art.artworkStatus, 'implemented');
    assert.equal(galleryData[flower.id].shape, evidence.flowerHeadShape);
    assert.equal(galleryData[flower.id].ready, evidence.graphicsReady);
    return sprite;
  });
  assert.equal(sprites.length, 50);
  assert.equal(new Set(sprites.map(sprite => sprite.spriteId)).size, 50);
  assert.equal(new Set(sprites.map(sprite => JSON.stringify(sprite.paths))).size, 50);
  assert.equal(getFlowerSprite('F999'), undefined);
});

test('deterministic 3–4–3 layouts keep ten heads inside the scene and every root inside every vase', () => {
  const vectors = Array.from({length: 5}, (_, level) => Array(10).fill(level));
  for (let n = 0; n < 60; n++) vectors.push(Array.from({length: 10}, (_, i) => ((n + 13 * i) * (i + 3) + (n >> 2)) % 5));
  for (const answers of vectors) {
    const ids = resolveBouquet(answers).map(flower => flower.id);
    const key = createBouquetIdentity(answers).bouquetKey;
    const defaults = defaultArrangement(ids, key);
    assert.deepEqual(defaultArrangement(ids, key), defaults);
    assert.deepEqual([0, 1, 2].map(layer => defaults.filter(point => point.layer === layer).length), [3, 4, 3]);
    const dragEdge = ids.map((id, i) => clampFlowerPosition(id, {x: i % 2 ? -900 : 999, y: i < 4 ? -100 : 500}));
    for (let shape = 0; shape < vaseProfiles.length; shape++) {
      const vase = vaseGeometry(shape);
      const placements = bouquetPlacements(ids, dragEdge, shape, key);
      assert.equal(placements.length, 10);
      assert.equal(new Set(placements.map(item => item.instanceId)).size, 10);
      for (const item of placements) {
        const box = item.sprite.bounds;
        assert.ok(item.x + (box.left - 18) * item.scale >= 96);
        assert.ok(item.x + (box.right - 18) * item.scale <= 234);
        assert.ok(item.y + (box.top - 17) * item.scale >= 15);
        assert.ok(item.y + (box.bottom - 17) * item.scale <= 118);
        assert.ok(Math.abs(item.rootX - vase.x) < vase.mouthHalfWidth);
        assert.equal(item.rootY, vase.y + vase.lipOffset * vase.scaleY + 2);
      }
    }
  }
  assert.deepEqual(defaultArrangement(Array(10).fill('F999')), []);
  assert.deepEqual(defaultArrangement(Array(10).fill('F001')), []);
  assert.equal(clampFlowerPosition('F001', {x: NaN, y: 20}), null);
});

test('custom coordinates restore under the same instance identity without changing a cached letter', () => {
  const save = createDefaultSave();
  const answers = Array(10).fill(4);
  const ids = resolveBouquet(answers).map(flower => flower.id);
  const identity = createBouquetIdentity(answers);
  const letter = {...identity, bouquetId: identity.numericId, letter: {paragraphs: Array(5).fill('Thư'), fullText: 'Thư mẫu.'}};
  const positions = defaultArrangement(ids, identity.bouquetKey);
  positions[0] = {...positions[0], ...clampFlowerPosition(ids[0], {x: 215, y: 73})};
  save.positions = positions;
  save.activeBouquet = {...save.activeBouquet, ...identity, bouquetId: identity.numericId, answers, flowerIds: ids, positions, letter};
  const restored = normalizeSave(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(restored.positions, positions);
  assert.deepEqual(restored.activeBouquet.letter, letter);
  assert.deepEqual(restored.activeBouquet.answers, answers);
  assert.equal(restored.activeBouquet.arrangementVersion, ARRANGEMENT_VERSION);
  assert.equal(bouquetPlacements(ids, restored.positions, 1, identity.bouquetKey)
    .find(item => item.index === 0).instanceId, `${identity.bouquetKey}:${ids[0]}`);
});
