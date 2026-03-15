import { Request, Response } from 'express';
import Booking from '../models/Booking';
import Room from '../models/Room';

export const createBooking = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { roomId, hotel, checkInDate, checkOutDate, numberOfGuests, totalPrice, specialRequests } = req.body;

    // Check room availability
    const room = await Room.findById(roomId);
    if (!room || !room.isAvailable) {
      res.status(400).json({ error: 'Room is not available' });
      return;
    }

    // Check if room capacity is sufficient
    if (numberOfGuests > room.maxOccupancy) {
      res.status(400).json({ error: `Room can accommodate maximum ${room.maxOccupancy} guests` });
      return;
    }

    // Create booking
    const booking = new Booking({
      user: userId,
      hotel,
      room: roomId,
      checkInDate,
      checkOutDate,
      numberOfGuests,
      totalPrice,
      specialRequests,
    });

    await booking.save();

    res.status(201).json({ message: 'Booking created successfully', booking });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to create booking', details: error.message });
  }
};

export const getUserBookings = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { status } = req.query;

    const query: any = { user: userId };
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate('hotel', 'name address phone email')
      .populate('room', 'roomNumber type price images')
      .sort({ createdAt: -1 });

    res.json({ bookings, count: bookings.length });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch bookings', details: error.message });
  }
};

export const getBookingById = async (req: Request, res: Response): Promise<void> => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'firstName lastName email phone')
      .populate('hotel', 'name address phone email')
      .populate('room', 'roomNumber type price images amenities');

    if (!booking) {
      res.status(404).json({ error: 'Booking not found' });
      return;
    }

    // Authorization check: user can only see their own bookings
    if (req.user?.user.role === 'customer' && booking.user._id.toString() !== req.user.userId.toString()) {
      res.status(403).json({ error: 'Unauthorized to view this booking' });
      return;
    }

    res.json({ booking });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch booking', details: error.message });
  }
};

export const updateBooking = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, paymentStatus } = req.body;

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status, paymentStatus },
      { new: true, runValidators: true }
    );

    if (!booking) {
      res.status(404).json({ error: 'Booking not found' });
      return;
    }

    res.json({ message: 'Booking updated successfully', booking });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to update booking', details: error.message });
  }
};

export const cancelBooking = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      res.status(404).json({ error: 'Booking not found' });
      return;
    }

    // Authorization check
    if (req.user?.user.role === 'customer' && booking.user.toString() !== userId.toString()) {
      res.status(403).json({ error: 'Unauthorized to cancel this booking' });
      return;
    }

    // Check if booking can be cancelled
    if (booking.status === 'completed' || booking.status === 'cancelled') {
      res.status(400).json({ error: 'Booking cannot be cancelled' });
      return;
    }

    booking.status = 'cancelled';
    await booking.save();

    res.json({ message: 'Booking cancelled successfully', booking });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to cancel booking', details: error.message });
  }
};

export const getAllBookings = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, hotel, page = 1, limit = 10 } = req.query;

    const query: any = {};
    if (status) query.status = status;
    if (hotel) query.hotel = hotel;

    const skip = (Number(page) - 1) * Number(limit);

    const bookings = await Booking.find(query)
      .populate('user', 'firstName lastName email phone')
      .populate('hotel', 'name address')
      .populate('room', 'roomNumber type')
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await Booking.countDocuments(query);

    res.json({
      bookings,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch bookings', details: error.message });
  }
};
