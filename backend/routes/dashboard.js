const express = require('express');
const { getDashboardStats, getHospitalOverview } = require('../controllers/dashboardController');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', auth, getDashboardStats);
router.get('/hospitals', getHospitalOverview);

module.exports = router;