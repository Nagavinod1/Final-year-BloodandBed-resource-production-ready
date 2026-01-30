const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  contact: {
    phone: String,
    email: String,
    emergency: String
  },
  departments: [{
    name: String,
    totalBeds: Number,
    availableBeds: Number
  }],
  bloodBank: {
    isAvailable: { type: Boolean, default: false },
    inventory: [{
      bloodGroup: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
      units: Number,
      expiryDate: Date
    }]
  },
  facilities: [String],
  rating: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Hospital', hospitalSchema);