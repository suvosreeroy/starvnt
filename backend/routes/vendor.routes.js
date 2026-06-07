const express = require('express');
const router = express.Router();
const {
  getMyProfile, createProfile, updateProfile,
  toggleAvailability, getAllVendors, getRecommendations
} = require('../controllers/vendor.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.get('/', protect, authorize('admin'), getAllVendors);
router.get('/recommendations', protect, getRecommendations);
router.get('/me', protect, authorize('vendor'), getMyProfile);
router.post('/me', protect, authorize('vendor'), createProfile);
router.put('/me', protect, authorize('vendor'), updateProfile);
router.patch('/me/availability', protect, authorize('vendor'), toggleAvailability);

module.exports = router;
