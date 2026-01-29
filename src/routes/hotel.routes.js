import express from "express";
import { getHotelById, getHotels } from "../controllers/hotel.controller.js";
import { getRoomsByHotel } from "../controllers/room.controller.js";

const router = express.Router();

router.get("/", getHotels);
router.get("/:id", getHotelById);

// ✅ rooms under hotel
router.get("/:hotelId/rooms", getRoomsByHotel);

export default router;
