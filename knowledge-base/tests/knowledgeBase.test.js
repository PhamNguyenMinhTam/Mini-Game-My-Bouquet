import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  knowledgeBase,
  getFlowerById,
  getQuestionById,
  resolveBouquet,
  resolveFlower,
  resolveMessage,
  decodeBouquetId,
  decodeCombinationKey,
  encodeBouquetId,
  encodeCombinationKey,
  createBouquetIdentity,
  normalizeAnswers,
  validateAnswerMap,
  validateAnswer,
  validateKnowledgeBase,
} from '../index.js';
import {runtimeKnowledgeBase} from '../runtime.js';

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

test('Runtime data omits research-only source references and rationales', () => {
  assert.equal('researchSourceIds' in runtimeKnowledgeBase.questions[0], false);
  assert.equal('rationale' in runtimeKnowledgeBase.questions[0], false);
  assert.equal('mappingRationale' in runtimeKnowledgeBase.flowers[0], false);
  assert.equal('evidenceIds' in runtimeKnowledgeBase.flowers[0], false);
  assert.equal('contentType' in runtimeKnowledgeBase.messages[0], false);
  assert.equal('purpose' in runtimeKnowledgeBase.narrativeGroups[0], false);
  assert.equal('researchSourceIds' in knowledgeBase.questions[0], true);
  assert.equal('mappingRationale' in knowledgeBase.flowers[0], true);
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

test('Base-five identities cover the full range and preserve leading zeros', () => {
  const vectors = [
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
    [0, 1, 2, 3, 4, 0, 1, 2, 3, 4],
  ];
  assert.equal(encodeBouquetId(vectors[0]), 1);
  assert.equal(encodeBouquetId(vectors[1]), 9765625);
  for (const answers of vectors) {
    const id = encodeBouquetId(answers);
    assert.deepEqual(decodeBouquetId(id), answers);
    assert.deepEqual(decodeCombinationKey(encodeCombinationKey(answers)), answers);
  }
  assert.deepEqual(createBouquetIdentity(vectors[0]), {
    numericId: 1,
    combinationKey: '0000000000',
    bouquetKey: 'v2-0000000000',
    knowledgeBaseVersion: '2.0.0',
  });
  assert.throws(() => decodeBouquetId(0), RangeError);
  assert.throws(() => decodeBouquetId(9765626), RangeError);
  assert.throws(() => decodeBouquetId(1, 60, 10), RangeError);
  assert.throws(() => encodeBouquetId(vectors[0], 4), RangeError);
  assert.throws(() => decodeCombinationKey('0000000005'), RangeError);
});

test('Questionnaire records normalize by canonical question order and reject duplicate or extra IDs', () => {
  const records = knowledgeBase.questions.slice().reverse().map(question => ({questionId: question.id, value: 0}));
  assert.deepEqual(normalizeAnswers(records), Array(10).fill(0));
  assert.equal(validateAnswerMap(Object.fromEntries(knowledgeBase.questions.map(question => [question.id, 0]))).Q01, 0);
  assert.throws(() => validateAnswerMap({Q01: 0}, {allowIncomplete: false}));
  assert.throws(() => validateAnswerMap({Q01: 0, Q99: 1}, {allowIncomplete: true}));
  assert.throws(() => normalizeAnswers([...records.slice(1), records[1]]));
  assert.throws(() => normalizeAnswers(records, '1.0.0'));
});
