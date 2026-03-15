import { Router } from 'express';
import { 
  getAllUsers, 
  getUserById, 
  updateUser, 
  deleteUser,
  updateUserRole 
} from '../controllers/userController';
import { authenticate, isAdmin } from '../middleware/auth';

const router = Router();

// All user routes require authentication and admin role
router.use(authenticate);
router.use(isAdmin);

router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);
router.put('/:id/role', updateUserRole);

export default router;
