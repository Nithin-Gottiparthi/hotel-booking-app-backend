import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, unique: true, index: true },

    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: "Hotel", required: true },
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },

    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    guests: { type: Number, required: true, min: 1 },

    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },

    totalPrice: { type: Number, required: true, min: 0 },

    status: {
      type: String,
      enum: ["PENDING", "PAYMENT_PENDING", "CONFIRMED", "CANCELLED"],
      default: "PENDING",
      index: true,
    },
  },
  { timestamps: true }
);

bookingSchema.pre("save", function () {
  if (!this.bookingCode) {
    this.bookingCode =
      "BK" + Date.now().toString().slice(-6) + Math.floor(Math.random() * 90 + 10);
  }
});

bookingSchema.index({ roomId: 1, checkIn: 1, checkOut: 1, status: 1 });

export const Booking = mongoose.model("Booking", bookingSchema);
