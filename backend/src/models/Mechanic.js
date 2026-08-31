const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
  lat: { type: Number },
  lng: { type: Number },
  address: { type: String },
  lastUpdated: { type: Date, default: Date.now },
});

const mechanicSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, required: true },
    avatar: { type: String, default: '' },
    specializations: {
      type: [String],
      enum: ['Maintenance', 'Repair', 'Diagnostics', 'Electrical', 'Tyres & Wheels', 'AC & Cooling', 'Body Work'],
      default: ['Maintenance'],
    },
    status: {
      type: String,
      enum: ['available', 'busy', 'offline'],
      default: 'available',
    },
    jobsCompleted: { type: Number, default: 0 },
    rating: { type: Number, default: 4.5, min: 1, max: 5 },
    totalRatings: { type: Number, default: 0 },
    currentBooking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
    },
    location: { type: locationSchema, default: null },
    yearsExperience: { type: Number, default: 1 },
    certifications: [String],
    bio: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    joinedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

mechanicSchema.index({ status: 1 });
mechanicSchema.index({ specializations: 1 });
mechanicSchema.index({ isActive: 1 });

module.exports = mongoose.model('Mechanic', mechanicSchema);
