import {manifest, questions} from '../../../knowledge-base/runtime.js';
import {validateAnswerVector} from '../../../knowledge-base/utils/answerValidation.js';
import {legacyAnswerKey, legacyBouquetId} from '../features/bouquet/utils/arrangement.js';

const apiBase = () => (import.meta.env?.VITE_API_URL || '').replace(/\/$/, '');

async function requestJson(path, options = {}) {
  const response = await fetch(`${apiBase()}${path}`, options);
  const payload = await response.json();
  if (!response.ok) {
    const message = payload?.error?.message ?? 'Máy chủ chưa thể hoàn thành yêu cầu. Bạn thử lại nhé.';
    const error = new Error(message);
    error.code = payload?.error?.code ?? 'REQUEST_FAILED';
    error.status = response.status;
    throw error;
  }
  return payload;
}

export function fetchQuestions(signal) {
  return requestJson('/api/v2/questions', {signal});
}

export function fetchFlowers(signal) {
  return requestJson('/api/v2/flowers', {signal});
}

export function composeBouquet(answers, signal) {
  const vector = validateAnswerVector(answers);
  const records = questions.map((question, index) => ({questionId: question.id, value: vector[index]}));
  return requestJson('/api/v2/bouquets/compose', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    signal,
    body: JSON.stringify({knowledgeBaseVersion: manifest.version, answers: records}),
  });
}

export async function fetchLetter(base, key, expectedId, signal) {
  const response = await fetch(`${base.replace(/\/$/, '')}/api/letters/${key}`, {signal});
  if (!response.ok) throw new Error('Chưa lấy được lá thư cũ. Máy chủ có thể đang khởi động; bạn thử lại sau nhé.');
  const letter = await response.json();
  if (!letter || letter.id !== expectedId || typeof letter.text !== 'string') {
    throw new Error('Không tìm thấy lá thư cũ cho bó hoa này.');
  }
  return letter;
}

export function getLegacyLetter(answers, signal) {
  return fetchLetter(apiBase(), legacyAnswerKey(answers), legacyBouquetId(answers), signal);
}
