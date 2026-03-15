import mongoose, { Document, Schema } from 'mongoose';

export interface IRoom extends Document {
  hotel: mongoose.Types.ObjectId;
  roomNumber: string;
  type: 'single' | 'double' | 'suite' | 'deluxe' | 'presidential';
  description: string;
  price: number;
  maxOccupancy: number;
  bedType: string;
  size: number; // in square meters
  images: string[];
  amenities: string[];
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const RoomSchema: Schema = new Schema(
  {
    hotel: {
      type: Schema.Types.ObjectId,
      ref: 'Hotel',
      required: true,
    },
    roomNumber: {
      type: String,
      required: [true, 'Room number is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['single', 'double', 'suite', 'deluxe', 'presidential'],
      required: [true, 'Room type is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    maxOccupancy: {
      type: Number,
      required: [true, 'Max occupancy is required'],
      min: 1,
    },
    bedType: {
      type: String,
      required: [true, 'Bed type is required'],
    },
    size: {
      type: Number,
      required: [true, 'Room size is required'],
    },
    images: [{ type: String }],
    amenities: [{ type: String }],
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient hotel + room number lookups
RoomSchema.index({ hotel: 1, roomNumber: 1 }, { unique: true });

export default mongoose.model<IRoom>('Room', RoomSchema);
