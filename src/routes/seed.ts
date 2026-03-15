import { Router } from 'express';
import { seedAll } from '../controllers/seedController';

const router = Router();

// Seed endpoint (no auth for initial setup)
router.post('/seed-all', seedAll);

export default router;
