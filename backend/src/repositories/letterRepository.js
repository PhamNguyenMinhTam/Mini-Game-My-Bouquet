import {readFileSync} from 'node:fs';

export function findLetterByCombination(combination) {
  if (typeof combination !== 'string' || !/^[1-5]{5}$/.test(combination)) return undefined;
  const file = new URL(`../../data/legacy/letters/letters-${combination[0]}.json`, import.meta.url);
  const letters = JSON.parse(readFileSync(file, 'utf8'));
  return letters[combination];
}
