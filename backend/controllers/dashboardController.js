const Bed = require('../models/Bed');
const Blood = require('../models/Blood');
const Booking = require('../models/Booking');
const Hospital = require('../models/Hospital');

const getDashboardStats = async (req, res) => {
  try {
    const { user } = req;
    let query = {};
    
    // Filter by hospital if user is hospital staff
    if (user.role !== 'admin' && user.hospitalId) {
      query.hospitalId = user.hospitalId;
    }

    // Get bed statistics
    const totalBeds = await Bed.countDocuments(query);
    const availableBeds = await Bed.countDocuments({ ...query, status: 'available' });
    const occupiedBeds = await Bed.countDocuments({ ...query, status: 'occupied' });

    // Get blood statistics
    let bloodStats = { totalUnits: 0 };
    if (user.hospitalId) {
      const bloodInventory = await Blood.find({ hospitalId: user.hospitalId });
      bloodStats.totalUnits = bloodInventory.reduce((sum, item) => sum + item.units, 0);
    }

    // Get emergency bookings (high priority)
    const emergencyBookings = await Booking.countDocuments({
      ...query,
      priority: { $lte: 2 },
      status: 'pending'
    });

    // Get recent activity
    const recentBedUpdates = await Bed.find(query)
      .sort({ lastUpdated: -1 })
      .limit(5)
      .populate('hospitalId', 'name');

    res.json({
      totalBeds,
      availableBeds,
      occupiedBeds,
      bloodUnits: bloodStats.totalUnits,
      emergencies: emergencyBookings,
      recentActivity: recentBedUpdates
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getHospitalOverview = async (req, res) => {
  try {
    const hospitals = await Hospital.find({ isActive: true })
      .select('name address departments bloodBank rating')
      .lean();

    const hospitalStats = await Promise.all(
      hospitals.map(async (hospital) => {
        const totalBeds = await Bed.countDocuments({ hospitalId: hospital._id });
        const availableBeds = await Bed.countDocuments({ 
          hospitalId: hospital._id, 
          status: 'available' 
        });

        return {
          ...hospital,
          bedStats: {
            total: totalBeds,
            available: availableBeds,
            occupancy: totalBeds > 0 ? ((totalBeds - availableBeds) / totalBeds * 100).toFixed(1) : 0
          }
        };
      })
    );

    res.json(hospitalStats);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getHospitalOverview
};