import {manifest, questions} from '../../../knowledge-base/runtime.js';
import {validateAnswerVector} from '../../../knowledge-base/utils/answerValidation.js';
import {legacyAnswerKey, legacyBouquetId} from '../features/bouquet/utils/arrangement.js';
import {parseApiOrigin} from '../config/apiOrigin.js';

const apiBase = parseApiOrigin(import.meta.env?.VITE_API_URL) ?? '';

async function requestJson(path, options = {}) {
  let response;
  try {
    response = await fetch(`${apiBase}${path}`, options);
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Chưa kết nối được với máy chủ. Câu trả lời của bạn vẫn được giữ. Bạn thử lại nhé.');
  }
  const payload = await response.json().catch(error => {
    if (!(error instanceof SyntaxError)) throw error;
    return null;
  });
  if (!response.ok) {
    const message = payload?.error?.message ?? 'Máy chủ chưa thể hoàn thành yêu cầu. Bạn thử lại nhé.';
    const error = new Error(message);
    error.code = payload?.error?.code ?? 'REQUEST_FAILED';
    error.status = response.status;
    throw error;
  }
  if (payload === null) {
    throw new Error('Máy chủ trả về dữ liệu chưa hợp lệ. Bạn thử lại nhé.');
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
  return fetchLetter(apiBase, legacyAnswerKey(answers), legacyBouquetId(answers), signal);
}
