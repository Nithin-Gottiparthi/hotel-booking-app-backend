import { Room } from "../models/Room.model.js";
import { Hotel } from "../models/Hotel.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * USER: Get rooms for a hotel
 * GET /api/hotels/:hotelId/rooms
 */
export const getRoomsByHotel = asyncHandler(async (req, res) => {
  const { hotelId } = req.params;

  const hotel = await Hotel.findById(hotelId);
  if (!hotel || !hotel.isActive) throw new ApiError(404, "Hotel not found");

  const rooms = await Room.find({ hotelId, isActive: true }).sort({
    createdAt: -1,
  });

  res.json({ success: true, rooms });
});

/**
 * ADMIN: Add room to a hotel
 * POST /api/admin/hotels/:hotelId/rooms
 */
export const addRoomToHotel = asyncHandler(async (req, res) => {
  const { hotelId } = req.params;

  const hotel = await Hotel.findById(hotelId);
  if (!hotel) throw new ApiError(404, "Hotel not found");

  const {
    title,
    description,
    roomType,
    pricePerNight,
    maxGuests,
    totalRooms,
    amenities,
    images,
  } = req.body;

  if (!title || pricePerNight === undefined || !maxGuests || !totalRooms) {
    throw new ApiError(
      400,
      "title, pricePerNight, maxGuests, totalRooms are required"
    );
  }

  const room = await Room.create({
    hotelId,
    title,
    description,
    roomType,
    pricePerNight,
    maxGuests,
    totalRooms,
    amenities: Array.isArray(amenities) ? amenities : [],
    images: Array.isArray(images) ? images : [],
  });

  res.status(201).json({
    success: true,
    message: "Room added successfully",
    room,
  });
});

/**
 * ADMIN: Update room
 * PUT /api/admin/rooms/:roomId
 */
export const updateRoom = asyncHandler(async (req, res) => {
  const { roomId } = req.params;

  const room = await Room.findById(roomId);
  if (!room) throw new ApiError(404, "Room not found");

  const allowedFields = [
    "title",
    "description",
    "roomType",
    "pricePerNight",
    "maxGuests",
    "totalRooms",
    "amenities",
    "images",
    "isActive",
  ];

  for (const key of allowedFields) {
    if (req.body[key] !== undefined) {
      room[key] = req.body[key];
    }
  }

  await room.save();

  res.json({
    success: true,
    message: "Room updated successfully",
    room,
  });
});

/**
 * ADMIN: Delete room (soft delete)
 * DELETE /api/admin/rooms/:roomId
 */
export const deleteRoom = asyncHandler(async (req, res) => {
  const { roomId } = req.params;

  const room = await Room.findById(roomId);
  if (!room) throw new ApiError(404, "Room not found");

  room.isActive = false;
  await room.save();

  res.json({
    success: true,
    message: "Room removed successfully",
  });
});
