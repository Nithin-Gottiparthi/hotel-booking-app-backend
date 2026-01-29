import { asyncHandler } from "../utils/asyncHandler.js";
import { Hotel } from "../models/Hotel.model.js";
import { Room } from "../models/Room.model.js";
import { Booking } from "../models/Booking.model.js";

/**
 * ADMIN: Dashboard Stats
 * GET /api/admin/dashboard
 */
export const getAdminDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalHotels,
    totalRooms,
    totalBookings,
    confirmedBookings,
    paymentPendingBookings,
    cancelledBookings,
    revenueAgg,
  ] = await Promise.all([
    Hotel.countDocuments(),
    Room.countDocuments(),
    Booking.countDocuments(),
    Booking.countDocuments({ status: "CONFIRMED" }),
    Booking.countDocuments({ status: "PAYMENT_PENDING" }),
    Booking.countDocuments({ status: "CANCELLED" }),
    Booking.aggregate([
      { $match: { status: "CONFIRMED" } },
      { $group: { _id: null, totalRevenue: { $sum: "$totalPrice" } } },
    ]),
  ]);

  const totalRevenue = revenueAgg?.[0]?.totalRevenue || 0;

  // ✅ bookings per day last 7 days (for chart)
  const today = new Date();
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(today.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const bookingsChartAgg = await Booking.aggregate([
    { $match: { createdAt: { $gte: sevenDaysAgo } } },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // Convert to frontend friendly chart list
  const chartMap = {};
  bookingsChartAgg.forEach((item) => {
    chartMap[item._id] = item.count;
  });

  const bookingsLast7Days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(sevenDaysAgo);
    d.setDate(sevenDaysAgo.getDate() + i);

    const key = d.toISOString().slice(0, 10);
    bookingsLast7Days.push({
      date: key,
      bookings: chartMap[key] || 0,
    });
  }

  res.json({
    success: true,
    stats: {
      totalHotels,
      totalRooms,
      totalBookings,
      confirmedBookings,
      paymentPendingBookings,
      cancelledBookings,
      totalRevenue,
    },
    charts: {
      bookingsLast7Days,
    },
  });
});
