import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    hotelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hotel",
      required: true,
      index: true,
    },

    title: { type: String, required: true, trim: true }, // e.g. Deluxe Room
    description: { type: String, default: "" },

    roomType: {
      type: String,
      enum: ["SINGLE", "DOUBLE", "DELUXE", "SUITE"],
      default: "DOUBLE",
    },

    pricePerNight: { type: Number, required: true, min: 0 },

    maxGuests: { type: Number, required: true, min: 1 },

    totalRooms: { type: Number, required: true, min: 1 }, // number of same room types
    images: [{ type: String }],

    amenities: [{ type: String }], // wifi, ac, tv etc.

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Room = mongoose.model("Room", roomSchema);
