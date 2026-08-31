const express = require('express');
const router = express.Router();
const Mechanic = require('../models/Mechanic');
const Booking = require('../models/Booking');
const { protect } = require('../middleware/auth');

/**
 * @swagger
 * /api/mechanics:
 *   get:
 *     summary: Get all mechanics with their current status and job stats
 *     tags: [Mechanics]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [available, busy, offline] }
 *       - in: query
 *         name: specialization
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: List of mechanics
 */
router.get('/', protect, async (req, res) => {
  try {
    const { status, specialization, search, page = 1, limit = 50 } = req.query;
    const query = { isActive: true };

    if (status) query.status = status;
    if (specialization) query.specializations = specialization;
    if (search) query.name = { $regex: search, $options: 'i' };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [mechanics, total] = await Promise.all([
      Mechanic.find(query)
        .sort({ status: 1, name: 1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('currentBooking', 'bookingId service status scheduledAt address customer')
        .lean(),
      Mechanic.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: mechanics,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /api/mechanics/{id}:
 *   get:
 *     summary: Get mechanic detail with booking history
 *     tags: [Mechanics]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Mechanic detail with recent bookings
 */
router.get('/:id', protect, async (req, res) => {
  try {
    const mechanic = await Mechanic.findById(req.params.id).populate(
      'currentBooking',
      'bookingId service status scheduledAt address'
    );

    if (!mechanic) return res.status(404).json({ success: false, message: 'Mechanic not found' });

    // Get recent bookings for this mechanic
    const recentBookings = await Booking.find({ mechanic: req.params.id })
      .sort({ scheduledAt: -1 })
      .limit(10)
      .populate('customer', 'name email')
      .select('bookingId service status amount scheduledAt completedAt vehicle');

    // Get this month's earnings
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const monthlyEarnings = await Booking.aggregate([
      {
        $match: {
          mechanic: mechanic._id,
          status: 'completed',
          completedAt: { $gte: startOfMonth },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]);

    const statusBreakdown = await Booking.aggregate([
      { $match: { mechanic: mechanic._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      data: {
        mechanic,
        recentBookings,
        monthlyEarnings: monthlyEarnings[0] || { total: 0, count: 0 },
        statusBreakdown,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /api/mechanics/{id}/status:
 *   patch:
 *     summary: Update mechanic status
 *     tags: [Mechanics]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [available, busy, offline] }
 *     responses:
 *       200:
 *         description: Status updated
 */
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const mechanic = await Mechanic.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!mechanic) return res.status(404).json({ success: false, message: 'Mechanic not found' });

    const io = req.app.get('io');
    if (io) io.to('dashboard').emit('mechanic:statusChanged', { mechanicId: req.params.id, status });

    res.json({ success: true, data: mechanic });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
