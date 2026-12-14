import {getFlowerSprite} from '../sprites/flowerSpriteRegistry.js';
import {TABLETOP_Y, TABLE_ANCHORS, vaseProfiles} from '../scene/sceneGeometry.js';

export const ARRANGEMENT_VERSION = 1;
export const SCENE_WIDTH = 320;
export const SCENE_HEIGHT = 210;
const bounds = {left: 96, right: 234, top: 15, bottom: 118};
const slots = [
  {x: 128, y: 34, layer: 0}, {x: 164, y: 30, layer: 0}, {x: 200, y: 34, layer: 0},
  {x: 111, y: 62, layer: 1}, {x: 145, y: 60, layer: 1},
  {x: 182, y: 61, layer: 1}, {x: 216, y: 62, layer: 1},
  {x: 130, y: 88, layer: 2}, {x: 164, y: 92, layer: 2}, {x: 199, y: 88, layer: 2},
];

export function vaseGeometry(shape, legacy = false) {
  const profile = vaseProfiles[shape] ?? vaseProfiles[0];
  const scaleX = legacy ? 1 : 1.45;
  const scaleY = legacy ? 1 : profile.scaleY ?? 1.2;
  return {
    x: legacy ? TABLE_ANCHORS.legacyVaseX : TABLE_ANCHORS.vaseX,
    y: TABLETOP_Y - profile.height * scaleY,
    scaleX, scaleY, mouthHalfWidth: profile.mouth * scaleX, lipOffset: profile.lip ?? 0,
  };
}

const clamp = (value, min, max) => Math.round(Math.min(max, Math.max(min, value)));
const scaleFor = sprite => sprite.bounds.right - sprite.bounds.left > 27 ? .88 : .97;

export function clampFlowerPosition(flowerId, position) {
  const sprite = getFlowerSprite(flowerId);
  if (!sprite || !Number.isFinite(position?.x) || !Number.isFinite(position?.y)) return null;
  const scale = scaleFor(sprite);
  return {
    x: clamp(position.x, Math.ceil(bounds.left + (18 - sprite.bounds.left) * scale),
      Math.floor(bounds.right - (sprite.bounds.right - 18) * scale)),
    y: clamp(position.y, Math.ceil(bounds.top + (17 - sprite.bounds.top) * scale),
      Math.floor(bounds.bottom - (sprite.bounds.bottom - 17) * scale)),
  };
}

function seedValue(key) {
  let hash = 2166136261;
  for (const character of String(key ?? '')) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  return hash >>> 0;
}

function headBox(sprite, position) {
  const {left, right, top, bottom} = sprite.bounds;
  const scale = scaleFor(sprite);
  return {
    left: position.x + (left - 18) * scale, right: position.x + (right - 18) * scale,
    top: position.y + (top - 17) * scale, bottom: position.y + (bottom - 17) * scale,
  };
}

function overlapRatio(first, second) {
  const width = Math.max(0, Math.min(first.right, second.right) - Math.max(first.left, second.left));
  const height = Math.max(0, Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top));
  const area = box => (box.right - box.left) * (box.bottom - box.top);
  return width * height / Math.min(area(first), area(second));
}

export function defaultArrangement(ids, key) {
  if (!Array.isArray(ids) || ids.length !== slots.length) return [];
  const flowers = Array.from(ids, (id, index) => ({id, index, sprite: getFlowerSprite(id)}));
  if (flowers.some(flower => !flower.sprite) || new Set(ids).size !== slots.length) return [];
  const seed = seedValue(key);
  flowers.sort((left, right) =>
    left.sprite.preferredLayer - right.sprite.preferredLayer ||
    right.sprite.bounds.right - right.sprite.bounds.left - (left.sprite.bounds.right - left.sprite.bounds.left) ||
    left.index - right.index);
  const rows = seed % 2 ? [2, 1, 0, 6, 5, 4, 3, 9, 8, 7] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const positions = new Array(slots.length);
  flowers.forEach(({id, index}, rank) => {
    const slot = slots[rows[rank]];
    const variation = (seed >>> (rank * 3)) & 7;
    const point = clampFlowerPosition(id, {x: slot.x + (variation % 3) - 1, y: slot.y + (variation % 5) - 2});
    positions[index] = {...point, layer: slot.layer};
  });
  // Resolve only excessive auto-layout overlaps; manual arrangements remain player-directed.
  const offsets = [[0, 0], [-5, 0], [5, 0], [0, -5], [0, 5], [-4, 4], [4, 4]];
  const boxes = ids.map((id, index) => headBox(getFlowerSprite(id), positions[index]));
  for (let pass = 0; pass < 2; pass++) {
    let changed = false;
    for (const {id, index, sprite} of flowers) {
      const score = box => boxes.reduce((total, other, i) =>
        i === index ? total : total + Math.max(0, overlapRatio(box, other) - .22), 0);
      let bestScore = score(boxes[index]);
      if (!bestScore) continue;
      const current = positions[index];
      let best = current;
      for (const [dx, dy] of offsets.slice(1)) {
        const point = clampFlowerPosition(id, {x: current.x + dx, y: current.y + dy});
        const cost = score(headBox(sprite, point));
        if (cost >= bestScore) continue;
        bestScore = cost;
        best = {...point, layer: current.layer};
      }
      if (best === current) continue;
      positions[index] = best;
      boxes[index] = headBox(sprite, best);
      changed = true;
    }
    if (!changed) break;
  }
  return positions;
}

export function restoreArrangement(ids, key, saved) {
  if (!Array.isArray(ids) || ids.length !== slots.length) return [];
  const restored = ids.map((id, index) => {
    const point = clampFlowerPosition(id, saved?.[index]);
    const layer = saved?.[index]?.layer;
    return point && [0, 1, 2].includes(layer) ? {...point, layer} : null;
  });
  if (restored.every(Boolean) && new Set(ids).size === slots.length &&
      [3, 4, 3].every((count, layer) => restored.filter(point => point.layer === layer).length === count)) return restored;
  return defaultArrangement(ids, key).map((position, index) => ({
    ...position,
    ...clampFlowerPosition(ids[index], saved?.[index]),
  }));
}

export function bouquetPlacements(ids, positions, shape, bouquetKey) {
  const vase = vaseGeometry(shape);
  const layout = restoreArrangement(ids, bouquetKey, positions);
  const leftToRight = layout.map((point, index) => ({...point, index})).sort((a, b) => a.x - b.x || a.index - b.index);
  const roots = new Map(leftToRight.map(({index}, rank) => [
    index, vase.x + ((rank / 9) * 2 - 1) * (vase.mouthHalfWidth - 3),
  ]));
  return layout.map((point, index) => {
    const flowerId = ids[index];
    const sprite = getFlowerSprite(flowerId);
    return {
      ...point, index, flowerId, sprite, scale: scaleFor(sprite),
      instanceId: `${bouquetKey ?? 'bouquet'}:${flowerId}`,
      rootX: roots.get(index),
      rootY: vase.y + vase.lipOffset * vase.scaleY + 2,
    };
  }).sort((a, b) => a.layer - b.layer || a.y - b.y || a.index - b.index);
}

export function carePlacement(flower, needsWater) {
  return needsWater ? {...flower, x: flower.x + (flower.index % 2 ? 3 : -3), y: flower.y + 7} : flower;
}

export function stemJoint({x, y, rootX, rootY, sprite, scale, index}) {
  const tipY = y + (sprite.anchor.y - 17) * scale;
  return {tipY, x: .58 * x + .42 * rootX, y: .58 * tipY + .42 * rootY, direction: index % 2 ? 1 : -1};
}
