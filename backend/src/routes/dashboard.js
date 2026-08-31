const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Mechanic = require('../models/Mechanic');
const Customer = require('../models/Customer');
const { protect } = require('../middleware/auth');

/**
 * @swagger
 * /api/dashboard:
 *   get:
 *     summary: Get overview dashboard statistics
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Dashboard stats including bookings, revenue, mechanics, customers
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   $ref: '#/components/schemas/DashboardStats'
 */
router.get('/', protect, async (req, res) => {
  try {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - 7);

    const [
      totalBookings,
      todayBookings,
      completedBookings,
      pendingBookings,
      cancelledBookings,
      inProgressBookings,
      assignedBookings,
      onTheWayBookings,
      revenueAgg,
      monthlyRevenueAgg,
      weeklyRevenueAgg,
      activeMechanics,
      busyMechanics,
      offlineMechanics,
      newCustomers,
      monthlyNewCustomers,
      totalCustomers,
      recentBookings,
    ] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ scheduledAt: { $gte: startOfDay, $lt: endOfDay } }),
      Booking.countDocuments({ status: 'completed' }),
      Booking.countDocuments({ status: 'pending' }),
      Booking.countDocuments({ status: 'cancelled' }),
      Booking.countDocuments({ status: 'in_progress' }),
      Booking.countDocuments({ status: 'assigned' }),
      Booking.countDocuments({ status: 'on_the_way' }),
      Booking.aggregate([
        { $match: { status: 'completed', paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Booking.aggregate([
        { $match: { status: 'completed', paymentStatus: 'paid', createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Booking.aggregate([
        { $match: { status: 'completed', paymentStatus: 'paid', createdAt: { $gte: startOfWeek } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Mechanic.countDocuments({ status: 'available', isActive: true }),
      Mechanic.countDocuments({ status: 'busy', isActive: true }),
      Mechanic.countDocuments({ status: 'offline', isActive: true }),
      Customer.countDocuments({ createdAt: { $gte: startOfDay } }),
      Customer.countDocuments({ createdAt: { $gte: startOfMonth } }),
      Customer.countDocuments({ isActive: true }),
      Booking.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('customer', 'name email')
        .populate('mechanic', 'name status'),
    ]);

    res.json({
      success: true,
      data: {
        bookings: {
          total: totalBookings,
          today: todayBookings,
          completed: completedBookings,
          pending: pendingBookings,
          cancelled: cancelledBookings,
          inProgress: inProgressBookings,
          assigned: assignedBookings,
          onTheWay: onTheWayBookings,
          active: inProgressBookings + assignedBookings + onTheWayBookings,
        },
        revenue: {
          total: revenueAgg[0]?.total || 0,
          monthly: monthlyRevenueAgg[0]?.total || 0,
          weekly: weeklyRevenueAgg[0]?.total || 0,
        },
        mechanics: {
          available: activeMechanics,
          busy: busyMechanics,
          offline: offlineMechanics,
          total: activeMechanics + busyMechanics + offlineMechanics,
        },
        customers: {
          total: totalCustomers,
          newToday: newCustomers,
          newThisMonth: monthlyNewCustomers,
        },
        recentBookings,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
