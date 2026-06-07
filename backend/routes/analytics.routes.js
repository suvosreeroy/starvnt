const express = require('express');
const router = express.Router();
const { getDashboardStats, getMonthlyChart, getStatusBreakdown, getRecentActivity } = require('../controllers/analytics.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/stats', protect, getDashboardStats);
router.get('/monthly', protect, getMonthlyChart);
router.get('/status-breakdown', protect, getStatusBreakdown);
router.get('/recent-activity', protect, getRecentActivity);

module.exports = router;
