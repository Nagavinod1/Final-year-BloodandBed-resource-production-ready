const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  bedId: { type: mongoose.Schema.Types.ObjectId, ref: 'Bed' },
  type: { type: String, enum: ['bed', 'blood'], required: true },
  bloodRequest: {
    bloodGroup: String,
    units: Number,
    urgency: { type: String, enum: ['low', 'medium', 'high', 'critical'] }
  },
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected', 'completed', 'cancelled'], 
    default: 'pending' 
  },
  emergencyLevel: { 
    type: String, 
    enum: ['mild', 'moderate', 'critical'], 
    default: 'mild' 
  },
  symptoms: [String],
  notes: String,
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: Date,
  blockchainHash: String
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);