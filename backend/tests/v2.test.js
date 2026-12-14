import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createApp} from '../src/app.js';
import {composeLetter, LETTER_CLOSING, LETTER_OPENING} from '../src/services/letters/letterComposer.js';
import {resolveBouquet} from '../../knowledge-base/utils/resolveKnowledgeBase.js';
import {runtimeKnowledgeBase as knowledgeBase} from '../../knowledge-base/runtime.js';

const mixedAnswers = [4, 0, 4, 4, 4, 0, 4, 3, 4, 4];

test('Letter composer creates five deterministic paragraphs from all ten selected messages', () => {
  const first = composeLetter(mixedAnswers);
  const second = composeLetter(mixedAnswers);
  assert.deepEqual(first, second);
  assert.equal(first.flowers.length, 10);
  assert.equal(first.letter.paragraphs.length, 5);
  assert.equal(new Set(first.messageIds).size, 10);
  assert.equal(new Set(first.transitionIds).size, 5);
  assert.equal(first.letter.fullText.startsWith(`${LETTER_OPENING}\n\n`), true);
  assert.equal(first.letter.fullText.endsWith(`\n\n${LETTER_CLOSING}`), true);
  assert.equal(first.letter.fullText.split(LETTER_OPENING).length - 1, 1);
  assert.equal(first.letter.fullText.split(LETTER_CLOSING).length - 1, 1);
  for (const flower of resolveBouquet(mixedAnswers)) {
    const message = knowledgeBase.messages.find(item => item.id === flower.messageId);
    assert.ok(first.letter.fullText.includes(message.text), `Missing contribution ${message.id}`);
  }
  assert.deepEqual(first.letter.paragraphs.map((_, index) =>
    knowledgeBase.narrativeGroups.slice().sort((a, b) => a.order - b.order)[index].id),
  ['ACKNOWLEDGEMENT', 'RECOVERY', 'CONNECTION', 'PERSPECTIVE', 'ENCOURAGEMENT']);
});

test('Composer supports mixed dimensions without deriving a global emotional label', () => {
  const result = composeLetter(mixedAnswers);
  assert.equal(result.flowers.find(item => item.questionId === 'Q01').answerValue, 4);
  assert.equal(result.flowers.find(item => item.questionId === 'Q04').answerValue, 4);
  assert.equal(result.flowers.find(item => item.questionId === 'Q05').answerValue, 4);
  assert.equal(result.flowers.find(item => item.questionId === 'Q10').answerValue, 4);
  assert.equal(result.letter.fullText.includes('điểm sức khỏe'), false);
  assert.equal(result.letter.fullText.includes('chẩn đoán'), false);
});

test('V2 API serves player-facing data and composes validated personalized results', async () => {
  const server = createApp({origins: 'https://bouquet.example'}).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const questionsResponse = await fetch(`${base}/api/v2/questions`);
    const questionsPayload = await questionsResponse.json();
    assert.equal(questionsPayload.knowledgeBaseVersion, '2.2.0');
    assert.equal(questionsPayload.questions.length, 10);
    assert.equal(questionsPayload.responseScale.levels.length, 5);
    assert.equal('researchSourceIds' in questionsPayload.questions[0], false);

    const flowersResponse = await fetch(`${base}/api/v2/flowers`);
    const flowers = await flowersResponse.json();
    assert.equal(flowers.length, 50);
    assert.equal('mappingRationale' in flowers[0], false);

    const answers = knowledgeBase.questions.slice().reverse().map((question, index) => ({
      questionId: question.id,
      value: index % 5,
    }));
    const response = await fetch(`${base}/api/v2/bouquets/compose`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', Origin: 'https://bouquet.example'},
      body: JSON.stringify({knowledgeBaseVersion: '2.2.0', answers}),
    });
    const result = await response.json();
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('access-control-allow-origin'), 'https://bouquet.example');
    assert.equal(result.flowers.length, 10);
    assert.equal('evidenceIds' in result.flowers[0], false);
    assert.equal(result.letter.paragraphs.length, 5);
    assert.equal(result.bouquetKey, `v2-${result.combinationKey}`);

    const unsupported = await fetch(`${base}/api/v2/bouquets/compose`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({knowledgeBaseVersion: '1.0.0', answers}),
    });
    assert.equal(unsupported.status, 409);
    assert.equal((await unsupported.json()).error.code, 'UNSUPPORTED_KNOWLEDGE_BASE_VERSION');

    const missingAnswer = await fetch(`${base}/api/v2/bouquets/compose`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({knowledgeBaseVersion: '2.2.0', answers: answers.slice(1)}),
    });
    assert.equal(missingAnswer.status, 400);

    const nonJson = await fetch(`${base}/api/v2/bouquets/compose`, {
      method: 'POST',
      headers: {'Content-Type': 'text/plain'},
      body: 'not json',
    });
    assert.equal(nonJson.status, 400);

    const malformed = await fetch(`${base}/api/v2/bouquets/compose`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: '{',
    });
    assert.equal(malformed.status, 400);
    assert.equal(malformed.headers.get('cache-control'), 'no-store');

    const oversized = await fetch(`${base}/api/v2/bouquets/compose`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({knowledgeBaseVersion: '2.2.0', answers, extra: 'x'.repeat(5000)}),
    });
    assert.equal(oversized.status, 413);
    assert.equal(oversized.headers.get('cache-control'), 'no-store');
    assert.equal((await oversized.json()).error.code, 'REQUEST_TOO_LARGE');
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
