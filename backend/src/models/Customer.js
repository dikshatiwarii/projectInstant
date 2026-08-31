const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  make: String,
  model: String,
  year: Number,
  plate: String,
  color: String,
  vin: String,
});

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, required: true },
    avatar: { type: String, default: '' },
    vehicles: [vehicleSchema],
    address: { type: String, default: '' },
    totalBookings: { type: Number, default: 0 },
    completedBookings: { type: Number, default: 0 },
    cancelledBookings: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 },
    membershipTier: {
      type: String,
      enum: ['bronze', 'silver', 'gold', 'platinum'],
      default: 'bronze',
    },
    isActive: { type: Boolean, default: true },
    lastBookingAt: { type: Date, default: null },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

customerSchema.index({ email: 1 });
customerSchema.index({ name: 'text', email: 'text' });
customerSchema.index({ createdAt: -1 });
customerSchema.index({ totalSpent: -1 });

module.exports = mongoose.model('Customer', customerSchema);
