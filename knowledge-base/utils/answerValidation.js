import {manifest, questions, responseScales} from '../runtime.js';

const questionIds = new Set(questions.map(question => question.id));
const values = new Set(responseScales[0].levels.map(level => level.value));

export class AnswerValidationError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'AnswerValidationError';
    this.code = code;
  }
}

export function validateAnswerValue(value) {
  if (!Number.isInteger(value) || !values.has(value)) {
    throw new AnswerValidationError('INVALID_ANSWER_VALUE', 'Câu trả lời không hợp lệ.');
  }
  return value;
}

export function validateQuestionId(questionId) {
  if (typeof questionId !== 'string' || !questionIds.has(questionId)) {
    throw new AnswerValidationError('INVALID_QUESTION_ID', 'Câu hỏi không hợp lệ.');
  }
  return questionId;
}

export function validateAnswerMap(answers, {allowIncomplete = false, knowledgeBaseVersion = manifest.version} = {}) {
  if (knowledgeBaseVersion !== manifest.version) {
    throw new AnswerValidationError('UNSUPPORTED_KNOWLEDGE_BASE_VERSION', 'Phiên bản bộ câu hỏi không được hỗ trợ.');
  }
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
    throw new AnswerValidationError('INVALID_ANSWERS', 'Danh sách câu trả lời không hợp lệ.');
  }
  for (const id of Object.keys(answers)) {
    validateQuestionId(id);
  }
  const normalized = {};
  for (const question of questions) {
    const value = answers[question.id];
    if (value === undefined || value === null) {
      if (!allowIncomplete) throw new AnswerValidationError('INCOMPLETE_ANSWERS', 'Bạn cần trả lời đủ 10 câu hỏi.');
      normalized[question.id] = null;
    } else {
      normalized[question.id] = validateAnswerValue(value);
    }
  }
  return normalized;
}

export function validateAnswerVector(answers) {
  if (!Array.isArray(answers) || answers.length !== questions.length) {
    throw new AnswerValidationError('INCOMPLETE_ANSWERS', 'Bạn cần trả lời đủ 10 câu hỏi.');
  }
  return Array.from(answers, validateAnswerValue);
}

export function normalizeAnswers(records, knowledgeBaseVersion = manifest.version) {
  if (knowledgeBaseVersion !== manifest.version) {
    throw new AnswerValidationError('UNSUPPORTED_KNOWLEDGE_BASE_VERSION', 'Phiên bản bộ câu hỏi không được hỗ trợ.');
  }
  if (!Array.isArray(records) || records.length !== questions.length) {
    throw new AnswerValidationError('INCOMPLETE_ANSWERS', 'Bạn cần trả lời đủ 10 câu hỏi.');
  }
  const answerMap = Object.create(null);
  for (const record of records) {
    if (!record || typeof record !== 'object' || Array.isArray(record)) {
      throw new AnswerValidationError('INVALID_ANSWER_RECORD', 'Bản ghi câu trả lời không hợp lệ.');
    }
    const {questionId, value} = record;
    validateQuestionId(questionId);
    if (Object.hasOwn(answerMap, questionId)) {
      throw new AnswerValidationError('DUPLICATE_QUESTION_ID', 'Có câu hỏi bị lặp.');
    }
    answerMap[questionId] = validateAnswerValue(value);
  }
  return questions.map(question => {
    if (!Object.hasOwn(answerMap, question.id)) {
      throw new AnswerValidationError('INCOMPLETE_ANSWERS', 'Bạn cần trả lời đủ 10 câu hỏi.');
    }
    return answerMap[question.id];
  });
}

export function isQuestionnaireComplete(answers) {
  try {
    validateAnswerMap(answers);
    return true;
  } catch {
    return false;
  }
}
