import {Router} from 'express';
import {getLetterByCombination} from '../controllers/letterController.js';

const router = Router();
router.get('/api/letters/:combination', getLetterByCombination);

export default router;
