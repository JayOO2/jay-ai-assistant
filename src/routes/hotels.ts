import { Router } from 'express';
import {
  createHotel,
  getAllHotels,
  getHotelById,
  updateHotel,
  deleteHotel,
  searchHotels,
} from '../controllers/hotelController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Public routes
router.get('/', getAllHotels);
router.get('/search', searchHotels);
router.get('/:id', getHotelById);

// Protected routes (admin/hotel_manager only)
router.post('/', authenticate, authorize('admin', 'hotel_manager'), createHotel);
router.put('/:id', authenticate, authorize('admin', 'hotel_manager'), updateHotel);
router.delete('/:id', authenticate, authorize('admin', 'hotel_manager'), deleteHotel);

export default router;
