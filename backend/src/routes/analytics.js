const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const { protect } = require('../middleware/auth');

/**
 * @swagger
 * /api/analytics/bookings-over-time:
 *   get:
 *     summary: Get bookings count grouped by day/week/month
 *     tags: [Analytics]
 *     parameters:
 *       - in: query
 *         name: period
 *         schema: { type: string, enum: [7d, 30d, 90d, 12m], default: 30d }
 *     responses:
 *       200:
 *         description: Time series data for bookings chart
 */
router.get('/bookings-over-time', protect, async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    const { startDate, groupFormat, dateAdd } = getPeriodConfig(period);

    const data = await Booking.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: groupFormat, date: '$createdAt' } },
          count: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          cancelled: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({ success: true, data, period });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /api/analytics/revenue-over-time:
 *   get:
 *     summary: Get revenue grouped by day/week/month
 *     tags: [Analytics]
 *     parameters:
 *       - in: query
 *         name: period
 *         schema: { type: string, enum: [7d, 30d, 90d, 12m], default: 30d }
 *     responses:
 *       200:
 *         description: Time series revenue data
 */
router.get('/revenue-over-time', protect, async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    const { startDate, groupFormat } = getPeriodConfig(period);

    const data = await Booking.aggregate([
      { $match: { createdAt: { $gte: startDate }, status: 'completed', paymentStatus: 'paid' } },
      {
        $group: {
          _id: { $dateToString: { format: groupFormat, date: '$createdAt' } },
          revenue: { $sum: '$amount' },
          count: { $sum: 1 },
          avgAmount: { $avg: '$amount' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({ success: true, data, period });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /api/analytics/booking-status:
 *   get:
 *     summary: Get booking count breakdown by status
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Status breakdown data for pie chart
 */
router.get('/booking-status', protect, async (req, res) => {
  try {
    const data = await Booking.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /api/analytics/service-breakdown:
 *   get:
 *     summary: Get bookings and revenue by service category
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Category breakdown for bar/pie chart
 */
router.get('/service-breakdown', protect, async (req, res) => {
  try {
    const data = await Booking.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          revenue: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, '$amount', 0] } },
          avgAmount: { $avg: '$amount' },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
        },
      },
      { $sort: { count: -1 } },
    ]);

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /api/analytics/top-mechanics:
 *   get:
 *     summary: Get top performing mechanics by completed jobs
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Top mechanics data
 */
router.get('/top-mechanics', protect, async (req, res) => {
  try {
    const data = await Booking.aggregate([
      { $match: { status: 'completed', mechanic: { $ne: null } } },
      {
        $group: {
          _id: '$mechanic',
          completedJobs: { $sum: 1 },
          totalRevenue: { $sum: '$amount' },
          avgRating: { $avg: '$rating' },
        },
      },
      { $sort: { completedJobs: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'mechanics',
          localField: '_id',
          foreignField: '_id',
          as: 'mechanic',
        },
      },
      { $unwind: '$mechanic' },
      {
        $project: {
          name: '$mechanic.name',
          avatar: '$mechanic.avatar',
          status: '$mechanic.status',
          rating: '$mechanic.rating',
          completedJobs: 1,
          totalRevenue: 1,
          avgRating: 1,
        },
      },
    ]);

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Helper
function getPeriodConfig(period) {
  const now = new Date();
  let startDate, groupFormat;

  switch (period) {
    case '7d':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      groupFormat = '%Y-%m-%d';
      break;
    case '30d':
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      groupFormat = '%Y-%m-%d';
      break;
    case '90d':
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      groupFormat = '%Y-%m-%d';
      break;
    case '12m':
      startDate = new Date(now.getFullYear() - 1, now.getMonth(), 1);
      groupFormat = '%Y-%m';
      break;
    default:
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      groupFormat = '%Y-%m-%d';
  }

  return { startDate, groupFormat };
}

module.exports = router;
