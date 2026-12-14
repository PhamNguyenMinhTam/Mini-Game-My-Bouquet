import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createLetterResource} from '../src/features/letter/letterInteraction.js';

test('legacy letter requests deduplicate, retry after failure and retain just the active result', async () => {
  const requests = [];
  const states = [];
  const resource = createLetterResource((answers, signal) => new Promise((resolve, reject) => {
    requests.push({answers, signal, resolve, reject});
  }), state => states.push(state));
  resource.start('00000', [0, 0, 0, 0, 0]);
  resource.start('00000', [0, 0, 0, 0, 0], true);
  assert.equal(requests.length, 1);
  requests[0].reject(Error('offline'));
  await Promise.resolve();
  assert.equal(states.at(-1).status, 'error');
  resource.start('00000', []);
  assert.equal(requests.length, 1);
  resource.start('00000', [0, 0, 0, 0, 0], true);
  requests[1].resolve({text: 'Gửi bạn,'});
  await Promise.resolve();
  assert.deepEqual(states.at(-1), {key: '00000', status: 'ready', data: {text: 'Gửi bạn,'}});
  resource.start('00000', []);
  assert.equal(requests.length, 2);
  resource.start('11111', [1, 1, 1, 1, 1]);
  resource.start('22222', [2, 2, 2, 2, 2]);
  assert.equal(requests[2].signal.aborted, true);
  requests[2].resolve({text: 'Stale'});
  await Promise.resolve();
  assert.deepEqual(states.at(-1), {key: '22222', status: 'loading'});
  resource.clear();
  assert.equal(requests[3].signal.aborted, true);
});
