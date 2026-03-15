import { Router } from 'express';
import {
  getAllConfigs,
  getConfigByKey,
  setConfig,
  deleteConfig,
  refreshConfigCache,
  clearConfigCache,
  getAllDicts,
  getDictByType,
  addDictData,
  updateDictData,
  deleteDictData,
  refreshDictCache,
  clearDictCache,
} from '../controllers/configController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Config routes (admin only)
router.get('/config', authenticate, authorize('admin'), getAllConfigs);
router.get('/config/:key', authenticate, getConfigByKey);
router.post('/config', authenticate, authorize('admin'), setConfig);
router.delete('/config/:key', authenticate, authorize('admin'), deleteConfig);
router.post('/config/refresh', authenticate, authorize('admin'), refreshConfigCache);
router.post('/config/clear', authenticate, authorize('admin'), clearConfigCache);

// Dictionary routes
router.get('/dict', authenticate, authorize('admin'), getAllDicts);
router.get('/dict/:type', authenticate, getDictByType);
router.post('/dict', authenticate, authorize('admin'), addDictData);
router.put('/dict/:code', authenticate, authorize('admin'), updateDictData);
router.delete('/dict/:code', authenticate, authorize('admin'), deleteDictData);
router.post('/dict/refresh', authenticate, authorize('admin'), refreshDictCache);
router.post('/dict/refresh/:type', authenticate, authorize('admin'), refreshDictCache);
router.post('/dict/clear', authenticate, authorize('admin'), clearDictCache);
router.post('/dict/clear/:type', authenticate, authorize('admin'), clearDictCache);

export default router;
