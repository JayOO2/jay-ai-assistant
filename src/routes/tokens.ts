import { Router } from 'express';
import {
  getAllTokens,
  forceLogout,
  logoutUser,
  getTokenDetails,
} from '../controllers/tokenController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// All routes require admin authentication
router.use(authenticate);
router.use(authorize('admin'));

// Get all login tokens
router.get('/', getAllTokens);

// Get specific token details
router.get('/:token', getTokenDetails);

// Delete specific token (force logout)
router.delete('/:token', forceLogout);

// Delete all tokens for a user (force logout all sessions)
router.delete('/user/:userId', logoutUser);

export default router;
