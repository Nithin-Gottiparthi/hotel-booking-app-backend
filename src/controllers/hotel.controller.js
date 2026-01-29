import { Hotel } from "../models/Hotel.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * USER: Get Hotels (Landing + Listing/Search)
 * GET /api/hotels
 * Query: city, search, minPrice, maxPrice, page, limit
 */
export const getHotels = asyncHandler(async (req, res) => {
  const {
    city,
    search,
    minPrice,
    maxPrice,
    page = 1,
    limit = 10,
  } = req.query;

  const filter = { isActive: true };

  if (city) filter.city = new RegExp(city, "i");

  if (search) {
    filter.$or = [
      { name: new RegExp(search, "i") },
      { address: new RegExp(search, "i") },
      { description: new RegExp(search, "i") },
    ];
  }

  if (minPrice || maxPrice) {
    filter.pricePerNight = {};
    if (minPrice) filter.pricePerNight.$gte = Number(minPrice);
    if (maxPrice) filter.pricePerNight.$lte = Number(maxPrice);
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [hotels, total] = await Promise.all([
    Hotel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Hotel.countDocuments(filter),
  ]);

  res.json({
    success: true,
    total,
    page: Number(page),
    limit: Number(limit),
    hotels,
  });
});

/**
 * USER: Get Hotel Details
 * GET /api/hotels/:id
 */
export const getHotelById = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findById(req.params.id);

  if (!hotel || !hotel.isActive) throw new ApiError(404, "Hotel not found");

  res.json({ success: true, hotel });
});

/**
 * ADMIN: Create Hotel
 * POST /api/admin/hotels
 */
export const createHotel = asyncHandler(async (req, res) => {
  const { name, description, city, address, amenities, pricePerNight, images } =
    req.body;

  if (!name || !city || !address || pricePerNight === undefined) {
    throw new ApiError(400, "name, city, address, pricePerNight are required");
  }

  const hotel = await Hotel.create({
    name,
    description,
    city,
    address,
    amenities: Array.isArray(amenities) ? amenities : [],
    images: Array.isArray(images) ? images : [],
    pricePerNight,
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Hotel created successfully",
    hotel,
  });
});

/**
 * ADMIN: Update Hotel
 * PUT /api/admin/hotels/:id
 */
export const updateHotel = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findById(req.params.id);
  if (!hotel) throw new ApiError(404, "Hotel not found");

  const allowedFields = [
    "name",
    "description",
    "city",
    "address",
    "amenities",
    "images",
    "pricePerNight",
    "isActive",
  ];

  for (const key of allowedFields) {
    if (req.body[key] !== undefined) {
      hotel[key] = req.body[key];
    }
  }

  await hotel.save();

  res.json({
    success: true,
    message: "Hotel updated successfully",
    hotel,
  });
});

/**
 * ADMIN: Delete hotel (soft delete)
 * DELETE /api/admin/hotels/:id
 */
export const deleteHotel = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findById(req.params.id);
  if (!hotel) throw new ApiError(404, "Hotel not found");

  hotel.isActive = false;
  await hotel.save();

  res.json({ success: true, message: "Hotel removed successfully" });
});

/**
 * ADMIN: List hotels (including inactive for admin panel)
 * GET /api/admin/hotels
 */
export const adminGetHotels = asyncHandler(async (req, res) => {
  const hotels = await Hotel.find().sort({ createdAt: -1 });
  res.json({ success: true, hotels });
});
