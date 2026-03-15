import { Request, Response } from 'express';
import Room from '../models/Room';
import Hotel from '../models/Hotel';

export const createRoom = async (req: Request, res: Response): Promise<void> => {
  try {
    const room = new Room(req.body);
    await room.save();

    // Update hotel total rooms count
    await Hotel.findByIdAndUpdate(room.hotel, { $inc: { totalRooms: 1 } });

    res.status(201).json({ message: 'Room created successfully', room });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to create room', details: error.message });
  }
};

export const getRoomsByHotel = async (req: Request, res: Response): Promise<void> => {
  try {
    const { hotelId } = req.params;
    const { type, minPrice, maxPrice, isAvailable } = req.query;

    const query: any = { hotel: hotelId };

    if (type) query.type = type;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (isAvailable !== undefined) query.isAvailable = isAvailable === 'true';

    const rooms = await Room.find(query).populate('hotel', 'name address');

    res.json({ rooms, count: rooms.length });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch rooms', details: error.message });
  }
};

export const getRoomById = async (req: Request, res: Response): Promise<void> => {
  try {
    const room = await Room.findById(req.params.id).populate('hotel', 'name address phone email');

    if (!room) {
      res.status(404).json({ error: 'Room not found' });
      return;
    }

    res.json({ room });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch room', details: error.message });
  }
};

export const updateRoom = async (req: Request, res: Response): Promise<void> => {
  try {
    const room = await Room.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!room) {
      res.status(404).json({ error: 'Room not found' });
      return;
    }

    res.json({ message: 'Room updated successfully', room });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to update room', details: error.message });
  }
};

export const deleteRoom = async (req: Request, res: Response): Promise<void> => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);

    if (!room) {
      res.status(404).json({ error: 'Room not found' });
      return;
    }

    // Update hotel total rooms count
    await Hotel.findByIdAndUpdate(room.hotel, { $inc: { totalRooms: -1 } });

    res.json({ message: 'Room deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to delete room', details: error.message });
  }
};

export const checkAvailability = async (req: Request, res: Response): Promise<void> => {
  try {
    const { roomId } = req.params;
    const { checkInDate, checkOutDate } = req.query;

    // This is a simplified availability check
    // In production, you'd check against the Booking model for date conflicts
    const room = await Room.findById(roomId);

    if (!room) {
      res.status(404).json({ error: 'Room not found' });
      return;
    }

    res.json({
      roomId,
      isAvailable: room.isAvailable,
      checkInDate,
      checkOutDate,
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to check availability', details: error.message });
  }
};
