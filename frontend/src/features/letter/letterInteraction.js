export function letterPhase(phase, event) {
  switch (event) {
    case 'activate': return phase === 'closed' ? 'opening' : phase;
    case 'motion-complete': return phase === 'opening' ? 'open' : phase;
    case 'content-ready': return phase === 'open' ? 'reading' : phase;
    default: return phase;
  }
}

export function createLetterResource(load, publish) {
  let key = null;
  let status = 'idle';
  let request = null;

  function clear() {
    request?.abort();
    request = null;
    key = null;
    status = 'idle';
  }

  function start(nextKey, answers, retry = false) {
    if (key !== nextKey) clear();
    if (status === 'loading' || status === 'ready' || (status === 'error' && !retry)) return;
    key = nextKey;
    status = 'loading';
    const controller = new AbortController();
    request = controller;
    publish({key, status});
    load(answers, controller.signal).then(data => {
      if (request !== controller) return;
      request = null;
      status = 'ready';
      publish({key, status, data});
    }, () => {
      if (request !== controller) return;
      request = null;
      status = 'error';
      publish({key, status});
    });
  }

  return {start, clear};
}
