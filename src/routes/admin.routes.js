import express from "express";
import { protect } from "../middlewares/auth.middleware.js";
import { restrictTo } from "../middlewares/role.middleware.js";
import {
    adminGetHotels,
    createHotel,
    deleteHotel,
    updateHotel,
} from "../controllers/hotel.controller.js";

import {
    addRoomToHotel,
    updateRoom,
    deleteRoom,
} from "../controllers/room.controller.js";

import { adminGetBookings, adminCalendar } from "../controllers/booking.controller.js";

import { getAdminDashboardStats } from "../controllers/admin.controller.js";


const router = express.Router();

// ✅ RBAC Protected Admin Routes
router.use(protect);
router.use(restrictTo("ADMIN"));

// Hotels (Properties)
router.get("/hotels", adminGetHotels);
router.post("/hotels", createHotel);
router.put("/hotels/:id", updateHotel);
router.delete("/hotels/:id", deleteHotel);

// Rooms
router.post("/hotels/:hotelId/rooms", addRoomToHotel);
router.put("/rooms/:roomId", updateRoom);
router.delete("/rooms/:roomId", deleteRoom);

// Bookings
router.get("/bookings", adminGetBookings);
router.get("/calendar", adminCalendar);

// Dashboard
router.get("/dashboard", getAdminDashboardStats);


export default router;
