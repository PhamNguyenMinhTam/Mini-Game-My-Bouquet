import {listFlowers} from '../services/flowerService.js';

export function getFlowers(req, res) {
  res.json(listFlowers());
}
