import {Router} from 'express';
import {getFlowers} from '../controllers/flowerController.js';

const router = Router();
router.get('/api/flowers', getFlowers);

export default router;
