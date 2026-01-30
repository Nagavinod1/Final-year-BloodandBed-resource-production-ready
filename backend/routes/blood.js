const express = require('express');
const Blood = require('../models/Blood');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get blood inventory
router.get('/inventory', async (req, res) => {
  try {
    const { hospitalId, bloodGroup } = req.query;
    let query = { status: 'available', expiryDate: { $gt: new Date() } };

    if (hospitalId) query.hospitalId = hospitalId;
    if (bloodGroup) query.bloodGroup = bloodGroup;

    const inventory = await Blood.aggregate([
      { $match: query },
      {
        $group: {
          _id: { hospitalId: '$hospitalId', bloodGroup: '$bloodGroup' },
          totalUnits: { $sum: '$units' },
          nearestExpiry: { $min: '$expiryDate' }
        }
      },
      {
        $lookup: {
          from: 'hospitals',
          localField: '_id.hospitalId',
          foreignField: '_id',
          as: 'hospital'
        }
      }
    ]);

    res.json(inventory);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add blood units
router.post('/', auth, authorize('admin', 'blood_staff'), async (req, res) => {
  try {
    const blood = new Blood({
      ...req.body,
      hospitalId: req.user.hospitalId || req.body.hospitalId
    });
    
    await blood.save();
    
    // Emit real-time update
    req.app.get('io').to(`hospital-${blood.hospitalId}`).emit('blood-updated', blood);
    
    res.status(201).json(blood);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update blood status
router.put('/:id/status', auth, authorize('admin', 'blood_staff'), async (req, res) => {
  try {
    const { status } = req.body;
    
    const blood = await Blood.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('hospitalId');

    if (!blood) {
      return res.status(404).json({ message: 'Blood unit not found' });
    }

    // Emit real-time update
    req.app.get('io').to(`hospital-${blood.hospitalId._id}`).emit('blood-updated', blood);

    res.json(blood);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get low stock alerts
router.get('/alerts', auth, authorize('admin', 'blood_staff'), async (req, res) => {
  try {
    const lowStockThreshold = 5;
    
    const alerts = await Blood.aggregate([
      {
        $match: {
          status: 'available',
          expiryDate: { $gt: new Date() }
        }
      },
      {
        $group: {
          _id: { hospitalId: '$hospitalId', bloodGroup: '$bloodGroup' },
          totalUnits: { $sum: '$units' }
        }
      },
      {
        $match: {
          totalUnits: { $lt: lowStockThreshold }
        }
      },
      {
        $lookup: {
          from: 'hospitals',
          localField: '_id.hospitalId',
          foreignField: '_id',
          as: 'hospital'
        }
      }
    ]);

    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;