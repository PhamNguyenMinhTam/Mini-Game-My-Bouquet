import {manifest, questions, responseScales} from '../runtime.js';
import {validateAnswerVector} from './answerValidation.js';

const questionCount = questions.length;
const radix = responseScales[0].levels.length;
const knowledgeBaseMajorVersion = manifest.version.split('.')[0];

function assertSafeCombinationSpace(count, base) {
  if (!Number.isInteger(count) || count < 1 || !Number.isInteger(base) || base < 2 ||
      !Number.isSafeInteger(base ** count)) {
    throw new RangeError('Kích thước không gian tổ hợp vượt giới hạn số nguyên an toàn.');
  }
}

assertSafeCombinationSpace(questionCount, radix);

export function encodeBouquetId(answers, base = radix) {
  if (base !== radix) throw new RangeError(`Cơ số phải là ${radix} theo knowledge base hiện tại.`);
  const values = validateAnswerVector(answers);
  let result = 0;
  for (const answer of values) result = result * base + answer;
  return result + 1;
}

export function decodeBouquetId(bouquetId, count = questionCount, base = radix) {
  assertSafeCombinationSpace(count, base);
  const maxId = base ** count;
  if (!Number.isSafeInteger(bouquetId) || bouquetId < 1 || bouquetId > maxId) {
    throw new RangeError('Mã bó hoa không hợp lệ.');
  }
  let value = bouquetId - 1;
  const answers = new Array(count);
  for (let index = count - 1; index >= 0; index--) {
    answers[index] = value % base;
    value = Math.floor(value / base);
  }
  return answers;
}

export function encodeCombinationKey(answers) {
  return validateAnswerVector(answers).join('');
}

export function decodeCombinationKey(key) {
  if (typeof key !== 'string' || key.length !== questionCount ||
      [...key].some(character => !/^[0-4]$/.test(character))) {
    throw new RangeError('Mã tổ hợp phải gồm đúng 10 chữ số cơ số 5.');
  }
  return [...key].map(Number);
}

export function createBouquetIdentity(answers) {
  const combinationKey = encodeCombinationKey(answers);
  return {
    numericId: encodeBouquetId(answers),
    combinationKey,
    bouquetKey: `v${knowledgeBaseMajorVersion}-${combinationKey}`,
    knowledgeBaseVersion: manifest.version,
  };
}
