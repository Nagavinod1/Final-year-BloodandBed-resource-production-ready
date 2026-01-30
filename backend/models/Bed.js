const mongoose = require('mongoose');

const bedSchema = new mongoose.Schema({
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  bedNumber: { type: String, required: true },
  department: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['general', 'icu', 'emergency', 'maternity', 'pediatric'], 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['available', 'occupied', 'maintenance', 'reserved'], 
    default: 'available' 
  },
  patient: {
    name: String,
    age: Number,
    condition: String,
    admissionDate: Date
  },
  blockchainHash: String,
  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

bedSchema.index({ hospitalId: 1, status: 1 });

module.exports = mongoose.model('Bed', bedSchema);