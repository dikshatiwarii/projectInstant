const mongoose = require('mongoose');
const { v4: uuidv4 } = require('crypto').randomUUID ? { v4: () => require('crypto').randomUUID() } : require('uuid');

const vehicleSchema = new mongoose.Schema({
  make: { type: String, required: true },
  model: { type: String, required: true },
  year: { type: Number, required: true },
  plate: { type: String, required: true },
  color: String,
  vin: String,
});

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      unique: true,
      default: () => `BK-${Math.floor(100000 + Math.random() * 900000)}`,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    vehicle: { type: vehicleSchema, required: true },
    service: { type: String, required: true },
    category: {
      type: String,
      enum: ['Maintenance', 'Repair', 'Diagnostics', 'Electrical', 'Tyres & Wheels', 'AC & Cooling', 'Body Work'],
      required: true,
    },
    mechanic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mechanic',
      default: null,
    },
    status: {
      type: String,
      enum: ['pending', 'assigned', 'on_the_way', 'in_progress', 'completed', 'cancelled'],
      default: 'pending',
    },
    amount: { type: Number, required: true, min: 0 },
    scheduledAt: { type: Date, required: true },
    completedAt: { type: Date, default: null },
    notes: { type: String, default: '' },
    address: { type: String, required: true },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      enum: ['card', 'cash', 'bank_transfer'],
      default: 'card',
    },
    rating: { type: Number, min: 1, max: 5, default: null },
    statusHistory: [
      {
        status: String,
        changedAt: { type: Date, default: Date.now },
        changedBy: String,
      },
    ],
  },
  { timestamps: true }
);

// Indexes for performance
bookingSchema.index({ status: 1 });
bookingSchema.index({ customer: 1 });
bookingSchema.index({ mechanic: 1 });
bookingSchema.index({ scheduledAt: -1 });
bookingSchema.index({ createdAt: -1 });
bookingSchema.index({ category: 1 });
bookingSchema.index({ bookingId: 1 });

// Text search
bookingSchema.index({ 'vehicle.plate': 'text', service: 'text', address: 'text' });

module.exports = mongoose.model('Booking', bookingSchema);
