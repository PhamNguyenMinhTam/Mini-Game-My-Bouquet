import {findAllFlowers} from '../repositories/flowerRepository.js';

export function listFlowers() {
  return findAllFlowers();
}
