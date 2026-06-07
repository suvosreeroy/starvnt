/**
 * Vendor Profile Controller
 */

const VendorProfile = require('../models/VendorProfile');
const { ActivityLog } = require('../models/Notification');
const { getVendorRecommendations } = require('../utils/ai.utils');

// ─── Get own profile ───────────────────────────────────────────────────
exports.getMyProfile = async (req, res) => {
  try {
    const profile = await VendorProfile.findOne({ user: req.user._id }).populate('user', 'name email avatar');
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Create profile ────────────────────────────────────────────────────
exports.createProfile = async (req, res) => {
  try {
    const existing = await VendorProfile.findOne({ user: req.user._id });
    if (existing) return res.status(400).json({ success: false, message: 'Profile already exists' });
    const profile = await VendorProfile.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Update profile ────────────────────────────────────────────────────
exports.updateProfile = async (req, res) => {
  try {
    const profile = await VendorProfile.findOneAndUpdate(
      { user: req.user._id },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    await ActivityLog.create({
      user: req.user._id,
      action: 'profile.update',
      description: 'Vendor profile updated',
      entityType: 'VendorProfile',
      entityId: profile._id,
    });

    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Toggle availability ───────────────────────────────────────────────
exports.toggleAvailability = async (req, res) => {
  try {
    const profile = await VendorProfile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
    profile.isAvailable = !profile.isAvailable;
    await profile.save();
    res.json({ success: true, data: { isAvailable: profile.isAvailable } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Get all vendors (admin or recommendations) ────────────────────────
exports.getAllVendors = async (req, res) => {
  try {
    const { category, page = 1, limit = 12 } = req.query;
    const filter = {};
    if (category) filter.category = category;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [vendors, total] = await Promise.all([
      VendorProfile.find(filter)
        .populate('user', 'name email avatar')
        .sort({ 'rating.average': -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      VendorProfile.countDocuments(filter),
    ]);

    res.json({ success: true, data: { vendors, total } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Get recommendations ───────────────────────────────────────────────
exports.getRecommendations = async (req, res) => {
  try {
    const { category } = req.query;
    const allVendors = await VendorProfile.find({ isAvailable: true });
    const profile = await VendorProfile.findOne({ user: req.user._id });
    const recommendations = getVendorRecommendations(allVendors, category, profile?._id);
    res.json({ success: true, data: recommendations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
