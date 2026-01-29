import { Booking } from "../models/Booking.model.js";
import { Hotel } from "../models/Hotel.model.js";
import { Room } from "../models/Room.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * USER: Create booking (Step 1)
 * POST /api/bookings
 */
export const createBooking = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const {
    hotelId,
    roomId,
    checkIn,
    checkOut,
    guests,
    fullName,
    phone,
    email,
  } = req.body;

  if (
    !hotelId ||
    !roomId ||
    !checkIn ||
    !checkOut ||
    !guests ||
    !fullName ||
    !phone ||
    !email
  ) {
    throw new ApiError(400, "All booking fields are required");
  }

  const hotel = await Hotel.findById(hotelId);
  if (!hotel || !hotel.isActive) throw new ApiError(404, "Hotel not found");

  const room = await Room.findById(roomId);
  if (!room || !room.isActive) throw new ApiError(404, "Room not found");

  // ✅ validate dates
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);

  if (isNaN(checkInDate) || isNaN(checkOutDate))
    throw new ApiError(400, "Invalid date format");

  if (checkInDate >= checkOutDate)
    throw new ApiError(400, "Check-out must be after check-in");

  // ✅ calculate nights
  const nights = Math.ceil(
    (checkOutDate.getTime() - checkInDate.getTime()) /
      (1000 * 60 * 60 * 24)
  );

  const totalPrice = nights * room.pricePerNight;

  // ✅ Check room availability (overlapping bookings)
  const overlappingCount = await Booking.countDocuments({
    roomId,
    status: { $in: ["PAYMENT_PENDING", "CONFIRMED"] },
    checkIn: { $lt: checkOutDate },
    checkOut: { $gt: checkInDate },
  });

  if (overlappingCount >= room.totalRooms) {
    throw new ApiError(
      400,
      `Room not available for selected dates. Only ${room.totalRooms} room(s) available.`
    );
  }

  const booking = await Booking.create({
    userId,
    hotelId,
    roomId,
    checkIn: checkInDate,
    checkOut: checkOutDate,
    guests,
    fullName,
    phone,
    email,
    totalPrice,
    status: "PAYMENT_PENDING",
  });

  res.status(201).json({
    success: true,
    message: "Booking created. Proceed to payment step.",
    booking,
  });
});


/**
 * USER: Confirm payment (dummy) (Step 2)
 * PATCH /api/bookings/:bookingId/confirm-payment
 */
export const confirmPayment = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { bookingId } = req.params;

  const booking = await Booking.findById(bookingId);
  if (!booking) throw new ApiError(404, "Booking not found");

  // ✅ user can confirm only their own booking
  if (booking.userId.toString() !== userId.toString()) {
    throw new ApiError(403, "Not allowed");
  }

  if (booking.status !== "PAYMENT_PENDING") {
    throw new ApiError(400, `Payment cannot be confirmed for status ${booking.status}`);
  }

  booking.status = "CONFIRMED";
  await booking.save();

  res.json({
    success: true,
    message: "Payment confirmed. Booking CONFIRMED ✅",
    booking,
  });
});

/**
 * USER: My bookings
 * GET /api/bookings/my
 */
export const getMyBookings = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const bookings = await Booking.find({ userId })
    .populate("hotelId", "name city address")
    .populate("roomId", "title roomType pricePerNight")
    .sort({ createdAt: -1 });

  res.json({ success: true, bookings });
});

/**
 * USER: Cancel booking
 * PATCH /api/bookings/:bookingId/cancel
 */
export const cancelBooking = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { bookingId } = req.params;

  const booking = await Booking.findById(bookingId);
  if (!booking) throw new ApiError(404, "Booking not found");

  if (booking.userId.toString() !== userId.toString()) {
    throw new ApiError(403, "Not allowed");
  }

  if (booking.status === "CANCELLED") {
    throw new ApiError(400, "Booking already cancelled");
  }

  booking.status = "CANCELLED";
  await booking.save();

  res.json({ success: true, message: "Booking cancelled", booking });
});

/**
 * ADMIN: Booking requests (all bookings)
 * GET /api/admin/bookings
 */
export const adminGetBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find()
    .populate("userId", "name email")
    .populate("hotelId", "name city")
    .populate("roomId", "title roomType pricePerNight")
    .sort({ createdAt: -1 });

  res.json({ success: true, bookings });
});

/**
 * ADMIN: Calendar bookings
 * GET /api/admin/calendar
 */
export const adminCalendar = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ status: "CONFIRMED" })
    .populate("hotelId", "name city")
    .populate("roomId", "title")
    .sort({ checkIn: 1 });

  const calendarData = bookings.map((b) => ({
    bookingId: b._id,
    bookingCode: b.bookingCode,
    hotel: b.hotelId?.name,
    room: b.roomId?.title,
    start: b.checkIn,
    end: b.checkOut,
    status: b.status,
  }));

  res.json({ success: true, calendar: calendarData });
});


export const getBookingById = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { bookingId } = req.params;

  const booking = await Booking.findById(bookingId)
    .populate("hotelId", "name city address")
    .populate("roomId", "title roomType pricePerNight");

  if (!booking) throw new ApiError(404, "Booking not found");

  // only owner OR admin can view
  if (booking.userId.toString() !== userId.toString() && req.user.role !== "ADMIN") {
    throw new ApiError(403, "Not allowed");
  }

  res.json({ success: true, booking });
});
