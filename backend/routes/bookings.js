const express = require('express');
const Booking = require('../models/Booking');
const Bed = require('../models/Bed');
const Blood = require('../models/Blood');
const { auth, authorize } = require('../middleware/auth');
const axios = require('axios');

const router = express.Router();

// Create booking
router.post('/', auth, async (req, res) => {
  try {
    const booking = new Booking({
      ...req.body,
      userId: req.user.id
    });

    // AI severity detection
    if (req.body.symptoms && req.body.symptoms.length > 0) {
      try {
        const aiResponse = await axios.post(`${process.env.AI_SERVICE_URL}/predict-severity`, {
          symptoms: req.body.symptoms
        });
        booking.emergencyLevel = aiResponse.data.severity;
      } catch (aiError) {
        console.log('AI service unavailable, using default severity');
      }
    }

    await booking.save();
    
    const populatedBooking = await Booking.findById(booking._id)
      .populate('userId', 'name phone')
      .populate('hospitalId', 'name address');

    // Emit real-time notification
    req.app.get('io').to(`hospital-${booking.hospitalId}`).emit('new-booking', populatedBooking);

    res.status(201).json(populatedBooking);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user bookings
router.get('/my-bookings', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user.id })
      .populate('hospitalId', 'name address')
      .populate('bedId', 'bedNumber department type')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get hospital bookings
router.get('/hospital/:hospitalId', auth, authorize('admin', 'hospital_staff', 'blood_staff'), async (req, res) => {
  try {
    const { status, type } = req.query;
    let query = { hospitalId: req.params.hospitalId };

    if (status) query.status = status;
    if (type) query.type = type;

    const bookings = await Booking.find(query)
      .populate('userId', 'name phone medicalInfo')
      .populate('bedId', 'bedNumber department type')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update booking status
router.put('/:id/status', auth, authorize('admin', 'hospital_staff', 'blood_staff'), async (req, res) => {
  try {
    const { status, bedId, notes } = req.body;
    
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      {
        status,
        bedId,
        notes,
        approvedBy: req.user.id,
        approvedAt: status === 'approved' ? new Date() : undefined
      },
      { new: true }
    ).populate('userId', 'name phone')
     .populate('hospitalId', 'name')
     .populate('bedId', 'bedNumber department');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Update bed status if approved
    if (status === 'approved' && bedId && booking.type === 'bed') {
      await Bed.findByIdAndUpdate(bedId, { 
        status: 'reserved',
        patient: {
          name: booking.userId.name,
          condition: booking.symptoms?.join(', ') || 'General admission'
        }
      });
    }

    // Emit real-time update
    req.app.get('io').emit('booking-updated', booking);

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get emergency bookings
router.get('/emergency', auth, authorize('admin', 'hospital_staff'), async (req, res) => {
  try {
    const emergencyBookings = await Booking.find({
      emergencyLevel: 'critical',
      status: { $in: ['pending', 'approved'] }
    })
    .populate('userId', 'name phone')
    .populate('hospitalId', 'name address')
    .sort({ createdAt: -1 });

    res.json(emergencyBookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;