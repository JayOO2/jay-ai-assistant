import { Request, Response } from 'express';
import Hotel from '../models/Hotel';

export const createHotel = async (req: Request, res: Response): Promise<void> => {
  try {
    const managerId = req.user?.userId;
    const hotelData = { ...req.body, manager: managerId };

    const hotel = new Hotel(hotelData);
    await hotel.save();

    res.status(201).json({ message: 'Hotel created successfully', hotel });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to create hotel', details: error.message });
  }
};

export const getAllHotels = async (req: Request, res: Response): Promise<void> => {
  try {
    const { city, country, minRating, page = 1, limit = 10 } = req.query;

    const query: any = { isActive: true };
    
    if (city) query['address.city'] = new RegExp(city as string, 'i');
    if (country) query['address.country'] = new RegExp(country as string, 'i');
    if (minRating) query.rating = { $gte: Number(minRating) };

    const skip = (Number(page) - 1) * Number(limit);

    const hotels = await Hotel.find(query)
      .populate('manager', 'firstName lastName email')
      .skip(skip)
      .limit(Number(limit))
      .sort({ rating: -1 });

    const total = await Hotel.countDocuments(query);

    res.json({
      hotels,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch hotels', details: error.message });
  }
};

export const getHotelById = async (req: Request, res: Response): Promise<void> => {
  try {
    const hotel = await Hotel.findById(req.params.id).populate('manager', 'firstName lastName email phone');

    if (!hotel) {
      res.status(404).json({ error: 'Hotel not found' });
      return;
    }

    res.json({ hotel });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch hotel', details: error.message });
  }
};

export const updateHotel = async (req: Request, res: Response): Promise<void> => {
  try {
    const hotel = await Hotel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!hotel) {
      res.status(404).json({ error: 'Hotel not found' });
      return;
    }

    res.json({ message: 'Hotel updated successfully', hotel });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to update hotel', details: error.message });
  }
};

export const deleteHotel = async (req: Request, res: Response): Promise<void> => {
  try {
    const hotel = await Hotel.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!hotel) {
      res.status(404).json({ error: 'Hotel not found' });
      return;
    }

    res.json({ message: 'Hotel deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to delete hotel', details: error.message });
  }
};

export const searchHotels = async (req: Request, res: Response): Promise<void> => {
  try {
    const { query: searchQuery, city, minPrice, maxPrice, amenities } = req.query;

    const query: any = { isActive: true };

    if (searchQuery) {
      query.$or = [
        { name: new RegExp(searchQuery as string, 'i') },
        { description: new RegExp(searchQuery as string, 'i') },
      ];
    }

    if (city) query['address.city'] = new RegExp(city as string, 'i');
    if (amenities) {
      const amenitiesList = (amenities as string).split(',');
      query.amenities = { $all: amenitiesList };
    }

    const hotels = await Hotel.find(query).sort({ rating: -1 });

    res.json({ hotels, count: hotels.length });
  } catch (error: any) {
    res.status(500).json({ error: 'Search failed', details: error.message });
  }
};
