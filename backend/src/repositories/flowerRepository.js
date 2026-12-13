import {readFileSync} from 'node:fs';

const flowers = JSON.parse(readFileSync(new URL('../../data/flowers.json', import.meta.url), 'utf8'));

export function findAllFlowers() {
  return flowers;
}
