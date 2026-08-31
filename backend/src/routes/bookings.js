const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Mechanic = require('../models/Mechanic');
const { protect, authorize } = require('../middleware/auth');

/**
 * @swagger
 * /api/bookings:
 *   get:
 *     summary: Get all bookings with search, filter, sort, and pagination
 *     tags: [Bookings]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Search by booking ID, customer name, or vehicle plate
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [pending, assigned, on_the_way, in_progress, completed, cancelled] }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *       - in: query
 *         name: mechanic
 *         schema: { type: string }
 *         description: Mechanic ID
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, default: createdAt }
 *       - in: query
 *         name: sortOrder
 *         schema: { type: string, enum: [asc, desc], default: desc }
 *       - in: query
 *         name: dateFrom
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: dateTo
 *         schema: { type: string, format: date }
 *     responses:
 *       200:
 *         description: Paginated list of bookings
 */
router.get('/', protect, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      status,
      category,
      mechanic,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      dateFrom,
      dateTo,
      paymentStatus,
    } = req.query;

    const query = {};

    // Status filter
    if (status) query.status = status;

    // Category filter
    if (category) query.category = category;

    // Mechanic filter
    if (mechanic) query.mechanic = mechanic;

    // Payment status filter
    if (paymentStatus) query.paymentStatus = paymentStatus;

    // Date range filter
    if (dateFrom || dateTo) {
      query.scheduledAt = {};
      if (dateFrom) query.scheduledAt.$gte = new Date(dateFrom);
      if (dateTo) query.scheduledAt.$lte = new Date(dateTo + 'T23:59:59');
    }

    // Search — by booking ID, vehicle plate
    if (search) {
      query.$or = [
        { bookingId: { $regex: search, $options: 'i' } },
        { 'vehicle.plate': { $regex: search, $options: 'i' } },
        { 'vehicle.make': { $regex: search, $options: 'i' } },
        { 'vehicle.model': { $regex: search, $options: 'i' } },
        { service: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
      ];
    }

    const sortObj = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .sort(sortObj)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('customer', 'name email phone avatar')
        .populate('mechanic', 'name status rating avatar'),
      Booking.countDocuments(query),
    ]);

    // If search includes customer name, do a secondary lookup
    let finalBookings = bookings;
    if (search && bookings.length < parseInt(limit)) {
      // Also search by customer name via a separate lookup
      const customerSearch = await Booking.find({
        ...query,
        $or: undefined,
      })
        .populate({
          path: 'customer',
          match: { name: { $regex: search, $options: 'i' } },
          select: 'name email phone avatar',
        })
        .populate('mechanic', 'name status rating avatar')
        .sort(sortObj)
        .skip(skip)
        .limit(parseInt(limit));

      const filtered = customerSearch.filter((b) => b.customer !== null);
      const existingIds = new Set(bookings.map((b) => b._id.toString()));
      const extra = filtered.filter((b) => !existingIds.has(b._id.toString()));
      finalBookings = [...bookings, ...extra].slice(0, parseInt(limit));
    }

    res.json({
      success: true,
      data: finalBookings,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
        hasNext: parseInt(page) < Math.ceil(total / parseInt(limit)),
        hasPrev: parseInt(page) > 1,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /api/bookings/{id}:
 *   get:
 *     summary: Get a single booking by ID
 *     tags: [Bookings]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Booking detail
 *       404:
 *         description: Booking not found
 */
router.get('/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('customer', 'name email phone avatar address totalBookings totalSpent membershipTier')
      .populate('mechanic', 'name email phone status rating jobsCompleted avatar specializations');

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /api/bookings/{id}/status:
 *   patch:
 *     summary: Update booking status
 *     tags: [Bookings]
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
 *               status:
 *                 type: string
 *                 enum: [pending, assigned, on_the_way, in_progress, completed, cancelled]
 *               mechanicId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Status updated successfully
 */
router.patch('/:id/status', protect, authorize('admin', 'operations'), async (req, res) => {
  try {
    const { status, mechanicId } = req.body;
    const io = req.app.get('io');

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    const oldStatus = booking.status;
    booking.status = status;
    booking.statusHistory.push({ status, changedBy: req.user.name });

    if (mechanicId) booking.mechanic = mechanicId;

    if (status === 'completed') {
      booking.completedAt = new Date();
      booking.paymentStatus = 'paid';
      if (booking.mechanic) {
        await Mechanic.findByIdAndUpdate(booking.mechanic, {
          $inc: { jobsCompleted: 1 },
          status: 'available',
          currentBooking: null,
        });
      }
    }

    if (status === 'assigned' && booking.mechanic) {
      await Mechanic.findByIdAndUpdate(booking.mechanic, {
        status: 'busy',
        currentBooking: booking._id,
      });
    }

    if (status === 'cancelled' && booking.mechanic) {
      await Mechanic.findByIdAndUpdate(booking.mechanic, {
        status: 'available',
        currentBooking: null,
      });
    }

    await booking.save();

    const updatedBooking = await Booking.findById(req.params.id)
      .populate('customer', 'name email phone')
      .populate('mechanic', 'name status');

    // Emit socket event
    if (io) {
      io.to('dashboard').emit('booking:statusChanged', {
        bookingId: req.params.id,
        oldStatus,
        newStatus: status,
        booking: updatedBooking,
        timestamp: new Date().toISOString(),
      });
      io.to('bookings').emit('booking:statusChanged', {
        bookingId: req.params.id,
        oldStatus,
        newStatus: status,
        booking: updatedBooking,
      });
      io.to('dashboard').emit('dashboard:refresh', { timestamp: new Date().toISOString() });
    }

    res.json({ success: true, data: updatedBooking, message: `Booking status updated to ${status}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /api/bookings/{id}/assign:
 *   patch:
 *     summary: Assign a mechanic to a booking
 *     tags: [Bookings]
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
 *             required: [mechanicId]
 *             properties:
 *               mechanicId: { type: string }
 *     responses:
 *       200:
 *         description: Mechanic assigned
 */
router.patch('/:id/assign', protect, authorize('admin', 'operations'), async (req, res) => {
  try {
    const { mechanicId } = req.body;
    const io = req.app.get('io');

    const [booking, mechanic] = await Promise.all([
      Booking.findById(req.params.id),
      Mechanic.findById(mechanicId),
    ]);

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (!mechanic) return res.status(404).json({ success: false, message: 'Mechanic not found' });
    if (mechanic.status !== 'available')
      return res.status(400).json({ success: false, message: 'Mechanic is not available' });

    booking.mechanic = mechanicId;
    booking.status = 'assigned';
    booking.statusHistory.push({ status: 'assigned', changedBy: req.user.name });
    await booking.save();

    mechanic.status = 'busy';
    mechanic.currentBooking = booking._id;
    await mechanic.save();

    const updatedBooking = await Booking.findById(req.params.id)
      .populate('customer', 'name email phone')
      .populate('mechanic', 'name status');

    if (io) {
      io.to('dashboard').emit('booking:statusChanged', {
        bookingId: req.params.id,
        newStatus: 'assigned',
        booking: updatedBooking,
      });
      io.to('dashboard').emit('dashboard:refresh', { timestamp: new Date().toISOString() });
    }

    res.json({ success: true, data: updatedBooking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
