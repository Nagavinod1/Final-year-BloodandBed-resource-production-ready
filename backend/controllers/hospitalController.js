const Hospital = require('../models/Hospital');
const Bed = require('../models/Bed');
const Blood = require('../models/Blood');

const getAllHospitals = async (req, res) => {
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
};

const getHospitalById = async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }
    res.json(hospital);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const createHospital = async (req, res) => {
  try {
    const hospital = new Hospital(req.body);
    await hospital.save();
    res.status(201).json(hospital);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateHospital = async (req, res) => {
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
};

const getHospitalStats = async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }

    const totalBeds = hospital.departments.reduce((sum, dept) => sum + dept.totalBeds, 0);
    const availableBeds = hospital.departments.reduce((sum, dept) => sum + dept.availableBeds, 0);
    const occupancyRate = totalBeds > 0 ? ((totalBeds - availableBeds) / totalBeds * 100).toFixed(2) : 0;

    // Get blood inventory stats
    const bloodStats = await Blood.aggregate([
      { 
        $match: { 
          hospitalId: hospital._id, 
          status: 'available',
          expiryDate: { $gt: new Date() }
        } 
      },
      {
        $group: {
          _id: '$bloodGroup',
          totalUnits: { $sum: '$units' }
        }
      }
    ]);

    res.json({
      totalBeds,
      availableBeds,
      occupiedBeds: totalBeds - availableBeds,
      occupancyRate: parseFloat(occupancyRate),
      departments: hospital.departments.length,
      bloodBankAvailable: hospital.bloodBank.isAvailable,
      bloodInventory: bloodStats
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getNearbyHospitals = async (req, res) => {
  try {
    const { lat, lng, maxDistance = 10000 } = req.query; // maxDistance in meters
    
    if (!lat || !lng) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const hospitals = await Hospital.aggregate([
      {
        $geoNear: {
          near: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          distanceField: 'distance',
          maxDistance: parseInt(maxDistance),
          spherical: true,
          query: { isActive: true }
        }
      },
      {
        $project: {
          name: 1,
          address: 1,
          contact: 1,
          departments: 1,
          facilities: 1,
          rating: 1,
          distance: 1
        }
      }
    ]);

    res.json(hospitals);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getHospitalCapacity = async (req, res) => {
  try {
    const { id } = req.params;
    
    const bedCapacity = await Bed.aggregate([
      { $match: { hospitalId: id } },
      {
        $group: {
          _id: '$type',
          total: { $sum: 1 },
          available: {
            $sum: { $cond: [{ $eq: ['$status', 'available'] }, 1, 0] }
          }
        }
      }
    ]);

    const bloodCapacity = await Blood.aggregate([
      { 
        $match: { 
          hospitalId: id, 
          status: 'available',
          expiryDate: { $gt: new Date() }
        } 
      },
      {
        $group: {
          _id: '$bloodGroup',
          totalUnits: { $sum: '$units' }
        }
      }
    ]);

    res.json({
      bedCapacity,
      bloodCapacity
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllHospitals,
  getHospitalById,
  createHospital,
  updateHospital,
  getHospitalStats,
  getNearbyHospitals,
  getHospitalCapacity
};