const Blood = require('../models/Blood');

const getBloodInventory = async (req, res) => {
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
};

const addBloodUnits = async (req, res) => {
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
};

const updateBloodStatus = async (req, res) => {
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
};

const getLowStockAlerts = async (req, res) => {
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
};

const getExpiringBlood = async (req, res) => {
  try {
    const daysThreshold = 7;
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + daysThreshold);

    const expiringBlood = await Blood.find({
      status: 'available',
      expiryDate: { $lte: expiryDate, $gt: new Date() }
    }).populate('hospitalId', 'name');

    res.json(expiringBlood);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getBloodStats = async (req, res) => {
  try {
    const { hospitalId } = req.params;
    
    const stats = await Blood.aggregate([
      { $match: { hospitalId: hospitalId, status: 'available' } },
      {
        $group: {
          _id: '$bloodGroup',
          totalUnits: { $sum: '$units' },
          nearestExpiry: { $min: '$expiryDate' }
        }
      }
    ]);

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getBloodInventory,
  addBloodUnits,
  updateBloodStatus,
  getLowStockAlerts,
  getExpiringBlood,
  getBloodStats
};