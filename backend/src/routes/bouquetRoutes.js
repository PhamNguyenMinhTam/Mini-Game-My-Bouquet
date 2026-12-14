import express, {Router} from 'express';
import {getV2Flowers, getV2Questions, postComposeBouquet} from '../controllers/bouquetController.js';

const router = Router();
router.get('/api/v2/questions', getV2Questions);
router.get('/api/v2/flowers', getV2Flowers);
router.post('/api/v2/bouquets/compose', (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
}, express.json({limit: '4kb', type: 'application/json'}), postComposeBouquet);

export default router;
