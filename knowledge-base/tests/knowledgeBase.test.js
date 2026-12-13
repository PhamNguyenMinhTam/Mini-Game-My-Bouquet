import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  knowledgeBase,
  getFlowerById,
  getQuestionById,
  resolveBouquet,
  resolveFlower,
  resolveMessage,
  validateAnswer,
  validateKnowledgeBase,
} from '../index.js';

test('Version 2 contains the complete and internally valid research dataset', () => {
  assert.deepEqual(validateKnowledgeBase(knowledgeBase), []);
  assert.equal(knowledgeBase.manifest.questionCount, 10);
  assert.equal(knowledgeBase.manifest.flowerCount, 50);
  assert.equal(knowledgeBase.manifest.messageCount, 50);
  assert.equal(knowledgeBase.flowerEvidence.length, 50);
  assert.equal(knowledgeBase.narrativeGroups.length, 5);
  assert.equal(new Set(knowledgeBase.messages.map(message => message.text)).size, 50);
  const honeysuckleEvidence = knowledgeBase.flowerEvidence.find(item => item.flowerId === 'F048');
  assert.equal(honeysuckleEvidence.sourceId, 'F02');
  assert.equal(honeysuckleEvidence.supportedConcept, 'Fidelity');
  const lotusEvidence = knowledgeBase.flowerEvidence.find(item => item.flowerId === 'F005');
  assert.equal(lotusEvidence.type, 'botanical_metaphor');
  assert.equal(lotusEvidence.sourceId, 'B01');
});

test('Every question and response level has one matching flower and message', () => {
  const mappingKeys = new Set();
  for (const question of knowledgeBase.questions) {
    for (const {value} of knowledgeBase.responseScales[0].levels) {
      const flower = resolveFlower(question.id, value);
      const message = resolveMessage(flower.id);
      const key = `${question.id}:${value}`;
      assert.equal(mappingKeys.has(key), false);
      assert.equal(flower.answerValue, value);
      assert.equal(message.flowerId, flower.id);
      assert.equal(message.questionId, question.id);
      mappingKeys.add(key);
    }
  }
  assert.equal(mappingKeys.size, 50);
});

test('Bouquet resolution preserves question order and rejects incomplete or invalid answers', () => {
  const answers = [0, 1, 2, 3, 4, 0, 1, 2, 3, 4];
  assert.deepEqual(
    resolveBouquet(answers).map(flower => flower.id),
    ['F001', 'F007', 'F013', 'F019', 'F025', 'F026', 'F032', 'F038', 'F044', 'F050'],
  );
  assert.throws(() => resolveBouquet(answers.slice(0, 9)), RangeError);
  assert.throws(() => resolveBouquet([...answers.slice(0, 9), 5]), RangeError);
  assert.throws(() => resolveFlower('Q01', 1.5), TypeError);
  assert.throws(() => validateAnswer('Q99', 0), RangeError);
  assert.throws(() => getFlowerById('F999'), RangeError);
  assert.throws(() => getQuestionById('Q99'), RangeError);
});

test('Validator rejects unsupported affirmative claims but accepts clear negations', () => {
  const invalid = structuredClone(knowledgeBase);
  invalid.questions[0].rationale = 'Câu trả lời này có tác dụng điều trị.';
  assert.ok(validateKnowledgeBase(invalid).some(error => error.includes('điều trị')));

  const valid = structuredClone(knowledgeBase);
  valid.questions[3].rationale = 'Câu trả lời không dùng để chẩn đoán hoặc đưa ra điều trị.';
  assert.deepEqual(validateKnowledgeBase(valid), []);
});
