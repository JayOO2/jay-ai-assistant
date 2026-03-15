import { Router } from 'express';
import {
  getSystemInfo,
  getServerInfo,
  getRuntimeInfo,
  getCpuInfo,
  getMemoryInfo,
  getDiskInfo,
  getLoadAverage,
} from '../controllers/systemInfoController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// All routes require admin authentication
router.use(authenticate);
router.use(authorize('admin', 'hotel_manager'));

// System monitoring routes
router.get('/info', getSystemInfo);
router.get('/server', getServerInfo);
router.get('/runtime', getRuntimeInfo);
router.get('/cpu', getCpuInfo);
router.get('/memory', getMemoryInfo);
router.get('/disk', getDiskInfo);
router.get('/load', getLoadAverage);

export default router;
