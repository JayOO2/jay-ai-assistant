import { Router } from 'express';
import {
  createBooking,
  getUserBookings,
  getBookingById,
  updateBooking,
  cancelBooking,
  getAllBookings,
} from '../controllers/bookingController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// All booking routes require authentication
router.use(authenticate);

// Customer routes
router.post('/', createBooking);
router.get('/my-bookings', getUserBookings);
router.get('/:id', getBookingById);
router.patch('/:id/cancel', cancelBooking);

// Admin routes
router.get('/', authorize('admin', 'hotel_manager'), getAllBookings);
router.put('/:id', authorize('admin', 'hotel_manager'), updateBooking);

export default router;
