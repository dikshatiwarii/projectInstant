const Booking = require('../models/Booking');
const Mechanic = require('../models/Mechanic');

let io;

const initializeSocket = (socketIo) => {
  io = socketIo;

  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // Join rooms
    socket.on('join:dashboard', () => {
      socket.join('dashboard');
      console.log(`📊 Client ${socket.id} joined dashboard room`);
    });

    socket.on('join:bookings', () => {
      socket.join('bookings');
    });

    // Handle booking status update
    socket.on('booking:updateStatus', async (data) => {
      try {
        const { bookingId, status, userId } = data;

        const booking = await Booking.findById(bookingId)
          .populate('customer', 'name email phone')
          .populate('mechanic', 'name status');

        if (!booking) {
          socket.emit('error', { message: 'Booking not found' });
          return;
        }

        const oldStatus = booking.status;
        booking.status = status;
        booking.statusHistory.push({ status, changedBy: userId || 'system' });

        if (status === 'completed') {
          booking.completedAt = new Date();
          booking.paymentStatus = 'paid';

          // Update mechanic stats
          if (booking.mechanic) {
            await Mechanic.findByIdAndUpdate(booking.mechanic._id, {
              $inc: { jobsCompleted: 1 },
              status: 'available',
              currentBooking: null,
            });
          }
        }

        if (status === 'assigned' && booking.mechanic) {
          await Mechanic.findByIdAndUpdate(booking.mechanic._id, {
            status: 'busy',
            currentBooking: booking._id,
          });
        }

        await booking.save();

        // Broadcast to all dashboard and booking room listeners
        const eventData = {
          bookingId,
          oldStatus,
          newStatus: status,
          booking: await Booking.findById(bookingId)
            .populate('customer', 'name email phone')
            .populate('mechanic', 'name status'),
          timestamp: new Date().toISOString(),
        };

        io.to('dashboard').emit('booking:statusChanged', eventData);
        io.to('bookings').emit('booking:statusChanged', eventData);

        // Broadcast dashboard stats update
        io.to('dashboard').emit('dashboard:refresh', { timestamp: new Date().toISOString() });
      } catch (error) {
        console.error('Socket error:', error);
        socket.emit('error', { message: error.message });
      }
    });

    // Mechanic location update
    socket.on('mechanic:locationUpdate', async (data) => {
      const { mechanicId, lat, lng, address } = data;
      await Mechanic.findByIdAndUpdate(mechanicId, {
        location: { lat, lng, address, lastUpdated: new Date() },
      });
      io.to('dashboard').emit('mechanic:locationChanged', { mechanicId, lat, lng, address });
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });
};

const emitToAll = (event, data) => {
  if (io) io.emit(event, data);
};

const emitToDashboard = (event, data) => {
  if (io) io.to('dashboard').emit(event, data);
};

module.exports = { initializeSocket, emitToAll, emitToDashboard };
