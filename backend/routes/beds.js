const express = require('express');
const Bed = require('../models/Bed');
const Hospital = require('../models/Hospital');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get available beds
router.get('/available', async (req, res) => {
  try {
    const { hospitalId, type, department } = req.query;
    let query = { status: 'available' };

    if (hospitalId) query.hospitalId = hospitalId;
    if (type) query.type = type;
    if (department) query.department = department;

    const beds = await Bed.find(query).populate('hospitalId', 'name address');
    res.json(beds);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get beds by hospital
router.get('/hospital/:hospitalId', async (req, res) => {
  try {
    const beds = await Bed.find({ hospitalId: req.params.hospitalId });
    res.json(beds);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update bed status
router.put('/:id/status', auth, authorize('admin', 'hospital_staff'), async (req, res) => {
  try {
    const { status, patient } = req.body;
    
    const bed = await Bed.findByIdAndUpdate(
      req.params.id,
      { 
        status, 
        patient: status === 'occupied' ? patient : null,
        lastUpdated: new Date()
      },
      { new: true }
    ).populate('hospitalId');

    if (!bed) {
      return res.status(404).json({ message: 'Bed not found' });
    }

    // Update hospital department availability
    const hospital = await Hospital.findById(bed.hospitalId._id);
    const department = hospital.departments.find(d => d.name === bed.department);
    
    if (department) {
      const deptBeds = await Bed.find({ 
        hospitalId: bed.hospitalId._id, 
        department: bed.department 
      });
      
      department.availableBeds = deptBeds.filter(b => b.status === 'available').length;
      await hospital.save();
    }

    // Emit real-time update
    req.app.get('io').to(`hospital-${bed.hospitalId._id}`).emit('bed-updated', bed);

    res.json(bed);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create bed
router.post('/', auth, authorize('admin', 'hospital_staff'), async (req, res) => {
  try {
    const bed = new Bed(req.body);
    await bed.save();
    
    const populatedBed = await Bed.findById(bed._id).populate('hospitalId');
    res.status(201).json(populatedBed);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;