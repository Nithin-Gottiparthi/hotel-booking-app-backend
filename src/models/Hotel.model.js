import mongoose from "mongoose";

const hotelSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },

    city: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },

    images: [{ type: String }], // later for file upload

    amenities: [{ type: String }], // e.g. ["wifi","parking","pool"]

    pricePerNight: { type: Number, required: true, min: 0 }, // starting price
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },

    isActive: { type: Boolean, default: true },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // admin
  },
  { timestamps: true }
);

export const Hotel = mongoose.model("Hotel", hotelSchema);
