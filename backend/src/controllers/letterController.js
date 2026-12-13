import {getLetter} from '../services/letterService.js';
import {isValidLetterCombination} from '../validators/letterValidator.js';

export function getLetterByCombination(req, res) {
  const {combination} = req.params;
  if (!isValidLetterCombination(combination)) {
    return res.status(400).json({error: 'Combination must contain exactly five digits from 1 to 5.'});
  }
  res.set('Cache-Control', 'private, max-age=3600').json(getLetter(combination));
}
