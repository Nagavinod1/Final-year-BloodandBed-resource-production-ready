const Bed = require('../models/Bed');
const Hospital = require('../models/Hospital');

const getAvailableBeds = async (req, res) => {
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
};

const getBedsByHospital = async (req, res) => {
  try {
    const beds = await Bed.find({ hospitalId: req.params.hospitalId });
    res.json(beds);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateBedStatus = async (req, res) => {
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
    await updateHospitalAvailability(bed.hospitalId._id, bed.department);

    // Emit real-time update
    req.app.get('io').to(`hospital-${bed.hospitalId._id}`).emit('bed-updated', bed);

    res.json(bed);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const createBed = async (req, res) => {
  try {
    const bed = new Bed(req.body);
    await bed.save();
    
    const populatedBed = await Bed.findById(bed._id).populate('hospitalId');
    
    // Update hospital department availability
    await updateHospitalAvailability(bed.hospitalId, bed.department);
    
    res.status(201).json(populatedBed);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateHospitalAvailability = async (hospitalId, department) => {
  try {
    const hospital = await Hospital.findById(hospitalId);
    const dept = hospital.departments.find(d => d.name === department);
    
    if (dept) {
      const deptBeds = await Bed.find({ hospitalId, department });
      dept.availableBeds = deptBeds.filter(b => b.status === 'available').length;
      await hospital.save();
    }
  } catch (error) {
    console.error('Error updating hospital availability:', error);
  }
};

const getBedStats = async (req, res) => {
  try {
    const { hospitalId } = req.params;
    
    const stats = await Bed.aggregate([
      { $match: { hospitalId: hospitalId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalBeds = await Bed.countDocuments({ hospitalId });
    
    res.json({
      totalBeds,
      stats: stats.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {})
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAvailableBeds,
  getBedsByHospital,
  updateBedStatus,
  createBed,
  getBedStats
};