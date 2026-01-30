const express = require('express');
const Hospital = require('../models/Hospital');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all hospitals
router.get('/', async (req, res) => {
  try {
    const { lat, lng, radius = 50 } = req.query;
    let query = { isActive: true };

    if (lat && lng) {
      query['address.coordinates'] = {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: radius * 1000 // Convert km to meters
        }
      };
    }

    const hospitals = await Hospital.find(query).select('-bloodBank.inventory');
    res.json(hospitals);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get hospital by ID
router.get('/:id', async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }
    res.json(hospital);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create hospital (Admin only)
router.post('/', auth, authorize('admin'), async (req, res) => {
  try {
    const hospital = new Hospital(req.body);
    await hospital.save();
    res.status(201).json(hospital);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update hospital
router.put('/:id', auth, authorize('admin', 'hospital_staff'), async (req, res) => {
  try {
    const hospital = await Hospital.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }

    // Emit real-time update
    req.app.get('io').emit('hospital-updated', hospital);
    
    res.json(hospital);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get hospital statistics
router.get('/:id/stats', auth, async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }

    const totalBeds = hospital.departments.reduce((sum, dept) => sum + dept.totalBeds, 0);
    const availableBeds = hospital.departments.reduce((sum, dept) => sum + dept.availableBeds, 0);
    const occupancyRate = totalBeds > 0 ? ((totalBeds - availableBeds) / totalBeds * 100).toFixed(2) : 0;

    res.json({
      totalBeds,
      availableBeds,
      occupiedBeds: totalBeds - availableBeds,
      occupancyRate: parseFloat(occupancyRate),
      departments: hospital.departments.length,
      bloodBankAvailable: hospital.bloodBank.isAvailable
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;