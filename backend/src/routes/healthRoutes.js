import {Router} from 'express';

const router = Router();

router.get('/', (req, res) => res.json({message: 'Hello World', project: 'Game: My Bouquet', api: '/api/hello'}));
router.get('/api/hello', (req, res) => res.json({message: 'Hello World'}));
router.get('/api/health', (req, res) => res.json({status: 'ok'}));

export default router;
