import {runtimeKnowledgeBase as knowledgeBase} from '../runtime.js';

const indexes = new WeakMap();

function buildIndex(data) {
  const questionById = new Map(data.questions.map(question => [question.id, question]));
  const flowerById = new Map(data.flowers.map(flower => [flower.id, flower]));
  const flowerByAnswer = new Map(data.flowers.map(flower => [`${flower.questionId}:${flower.answerValue}`, flower]));
  const messageById = new Map(data.messages.map(message => [message.id, message]));
  return {questionById, flowerById, flowerByAnswer, messageById};
}

function getIndex(data) {
  if (!data || typeof data !== 'object') throw new TypeError('Knowledge base phải là một đối tượng.');
  let index = indexes.get(data);
  if (!index) {
    index = buildIndex(data);
    indexes.set(data, index);
  }
  return index;
}

function requireQuestion(questionId, data) {
  if (typeof questionId !== 'string') throw new TypeError('questionId phải là chuỗi.');
  const question = getIndex(data).questionById.get(questionId);
  if (!question) throw new RangeError(`Không tìm thấy câu hỏi "${questionId}".`);
  return question;
}

export function getQuestionById(questionId, data = knowledgeBase) {
  return requireQuestion(questionId, data);
}

export function getFlowerById(flowerId, data = knowledgeBase) {
  if (typeof flowerId !== 'string') throw new TypeError('flowerId phải là chuỗi.');
  const flower = getIndex(data).flowerById.get(flowerId);
  if (!flower) throw new RangeError(`Không tìm thấy hoa "${flowerId}".`);
  return flower;
}

export function validateAnswer(questionId, answerValue, data = knowledgeBase) {
  const question = requireQuestion(questionId, data);
  if (!Number.isInteger(answerValue)) throw new TypeError(`Câu trả lời cho ${questionId} phải là số nguyên.`);
  const scale = data.responseScales.find(item => item.id === question.responseScaleId);
  if (!scale?.levels?.some(level => level.value === answerValue)) {
    throw new RangeError(`Câu trả lời ${answerValue} không hợp lệ cho ${questionId}; giá trị hợp lệ là 0–4.`);
  }
  return true;
}

export function resolveFlower(questionId, answerValue, data = knowledgeBase) {
  validateAnswer(questionId, answerValue, data);
  const flower = getIndex(data).flowerByAnswer.get(`${questionId}:${answerValue}`);
  if (!flower) throw new RangeError(`Không có hoa ánh xạ cho ${questionId} với câu trả lời ${answerValue}.`);
  return flower;
}

export function resolveMessage(flowerId, data = knowledgeBase) {
  const flower = getFlowerById(flowerId, data);
  const message = getIndex(data).messageById.get(flower.messageId);
  if (!message) throw new RangeError(`Không tìm thấy thông điệp "${flower.messageId}" của hoa ${flowerId}.`);
  return message;
}

export function resolveBouquet(answers, data = knowledgeBase) {
  if (!Array.isArray(answers)) throw new TypeError('Câu trả lời phải là một mảng theo thứ tự câu hỏi.');
  const orderedQuestions = data.questions.slice().sort((left, right) => left.order - right.order);
  if (answers.length !== orderedQuestions.length) {
    throw new RangeError(`Bó hoa cần ${orderedQuestions.length} câu trả lời; nhận được ${answers.length}.`);
  }
  return orderedQuestions.map((question, index) => resolveFlower(question.id, answers[index], data));
}
