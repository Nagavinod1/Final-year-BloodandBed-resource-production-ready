const mongoose = require('mongoose');

const bloodSchema = new mongoose.Schema({
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  bloodGroup: { 
    type: String, 
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], 
    required: true 
  },
  units: { type: Number, required: true, min: 0 },
  donationDate: { type: Date, required: true },
  expiryDate: { type: Date, required: true },
  donorInfo: {
    name: String,
    phone: String,
    age: Number
  },
  status: { 
    type: String, 
    enum: ['available', 'reserved', 'used', 'expired'], 
    default: 'available' 
  },
  blockchainHash: String
}, { timestamps: true });

bloodSchema.index({ hospitalId: 1, bloodGroup: 1, status: 1 });

module.exports = mongoose.model('Blood', bloodSchema);