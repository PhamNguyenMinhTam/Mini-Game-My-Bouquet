import {useEffect, useMemo, useState} from 'react';
import {getLegacyLetter} from '../../services/letterService.js';
import {createLetterResource} from './letterInteraction.js';

export default function useLegacyLetter(answers, prefetch) {
  const key = answers?.join('') ?? null;
  const [result, setResult] = useState(null);
  const resource = useMemo(() => createLetterResource(getLegacyLetter, setResult), []);

  useEffect(() => () => resource.clear(), [resource, key]);
  useEffect(() => {
    if (key !== null && prefetch) resource.start(key, answers);
  }, [resource, key, answers, prefetch]);

  return {
    network: result?.key === key ? result : {status: 'idle'},
    load: retry => { if (key !== null) resource.start(key, answers, retry); },
  };
}
