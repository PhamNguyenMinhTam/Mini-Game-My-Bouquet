import {readFileSync} from 'node:fs';

const letters = Object.assign(
  {},
  ...Array.from({length: 5}, (_, index) => {
    const file = new URL(`../../data/legacy/letters/letters-${index + 1}.json`, import.meta.url);
    return JSON.parse(readFileSync(file, 'utf8'));
  }),
);

export function findLetterByCombination(combination) {
  return letters[combination];
}
