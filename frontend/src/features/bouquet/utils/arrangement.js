import {decodeBouquetId, encodeBouquetId} from '../../../../../knowledge-base/utils/combinationEngine.js';
import {resolveBouquet} from '../../../../../knowledge-base/utils/resolveKnowledgeBase.js';

export const arrangementDefaults = [
  {x: 112, y: 75},
  {x: 130, y: 58},
  {x: 145, y: 47},
  {x: 161, y: 54},
  {x: 178, y: 63},
  {x: 194, y: 76},
  {x: 183, y: 92},
  {x: 164, y: 102},
  {x: 143, y: 94},
  {x: 125, y: 86},
];

export function flowerIds(answers) {
  return resolveBouquet(answers).map(flower => Number(flower.id.slice(1)) - 1);
}

export function bouquetId(answers) {
  return encodeBouquetId(answers);
}

export function answerKey(answers) {
  return answers.map(value => String(value)).join('');
}

export const decodeLegacyAnswerKey = key => {
  if (typeof key !== 'string' || !/^[1-5]{5}$/.test(key)) throw new Error('Mã tổ hợp cũ không hợp lệ.');
  return [...key].map(value => Number(value) - 1);
};

export const legacyAnswerKey = answers => {
  if (!Array.isArray(answers) || answers.length !== 5 ||
      !answers.every(value => Number.isInteger(value) && value >= 0 && value < 5)) {
    throw new Error('Cần đủ 5 lựa chọn cũ hợp lệ.');
  }
  return answers.map(value => value + 1).join('');
};

export const legacyBouquetId = answers => {
  legacyAnswerKey(answers);
  return answers.reduce((value, answer) => value * 5 + answer, 0) + 1;
};

export {decodeBouquetId};
