import {findLetterByCombination} from '../repositories/letterRepository.js';

export function getLetter(combination) {
  return findLetterByCombination(combination);
}
