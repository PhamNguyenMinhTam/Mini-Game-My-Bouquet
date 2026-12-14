import {flowers} from '../../../../knowledge-base/runtime.js';

export const v2Flowers = flowers;
export const flowerIndexById = new Map(flowers.map((flower, index) => [flower.id, index]));

export function flowerIndex(flowerId) {
  const index = flowerIndexById.get(flowerId);
  if (index === undefined) throw new RangeError(`Không tìm thấy hoa "${flowerId}".`);
  return index;
}

export function flowerById(flowerId) {
  const index = flowerIndexById.get(flowerId);
  return index === undefined ? undefined : flowers[index];
}
