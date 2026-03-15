import { Router } from 'express';
import {
  createRoom,
  getRoomsByHotel,
  getRoomById,
  updateRoom,
  deleteRoom,
  checkAvailability,
} from '../controllers/roomController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Public routes
router.get('/hotel/:hotelId', getRoomsByHotel);
router.get('/:id', getRoomById);
router.get('/:roomId/availability', checkAvailability);

// Protected routes (admin/hotel_manager only)
router.post('/', authenticate, authorize('admin', 'hotel_manager'), createRoom);
router.put('/:id', authenticate, authorize('admin', 'hotel_manager'), updateRoom);
router.delete('/:id', authenticate, authorize('admin', 'hotel_manager'), deleteRoom);

export default router;
