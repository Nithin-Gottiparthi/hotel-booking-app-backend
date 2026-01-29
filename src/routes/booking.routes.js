import express from "express";
import { protect } from "../middlewares/auth.middleware.js";
import {
  cancelBooking,
  confirmPayment,
  createBooking,
  getMyBookings,
} from "../controllers/booking.controller.js";
import { getBookingById } from "../controllers/booking.controller.js";

const router = express.Router();

// all booking routes require login
router.use(protect);

router.post("/", createBooking);
router.get("/my", getMyBookings);
router.patch("/:bookingId/confirm-payment", confirmPayment);
router.patch("/:bookingId/cancel", cancelBooking);
router.get("/:bookingId", getBookingById);


export default router;
