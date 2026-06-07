/**
 * Inquiry Controller
 * Manages event booking inquiries lifecycle
 */

const Inquiry = require('../models/Inquiry');
const VendorProfile = require('../models/VendorProfile');
const { Notification, ActivityLog } = require('../models/Notification');
const { generateInquirySummary } = require('../utils/ai.utils');

// ─── Get all inquiries for vendor ─────────────────────────────────────
exports.getInquiries = async (req, res) => {
  try {
    const vendorProfile = await VendorProfile.findOne({ user: req.user._id });
    if (!vendorProfile) return res.status(404).json({ success: false, message: 'Vendor profile not found' });

    const { status, search, page = 1, limit = 10, sortBy = 'createdAt', order = 'desc' } = req.query;

    const filter = { vendor: vendorProfile._id };
    if (status && status !== 'all') filter.status = status;
    if (search) {
      filter.$or = [
        { clientName: { $regex: search, $options: 'i' } },
        { clientEmail: { $regex: search, $options: 'i' } },
        { eventType: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortObj = { [sortBy]: order === 'desc' ? -1 : 1 };

    const [inquiries, total] = await Promise.all([
      Inquiry.find(filter).sort(sortObj).skip(skip).limit(parseInt(limit)),
      Inquiry.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        inquiries,
        pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Get single inquiry ────────────────────────────────────────────────
exports.getInquiry = async (req, res) => {
  try {
    const vendorProfile = await VendorProfile.findOne({ user: req.user._id });
    const inquiry = await Inquiry.findOne({ _id: req.params.id, vendor: vendorProfile._id });
    if (!inquiry) return res.status(404).json({ success: false, message: 'Inquiry not found' });
    res.json({ success: true, data: inquiry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Create inquiry (public) ───────────────────────────────────────────
exports.createInquiry = async (req, res) => {
  try {
    const vendorProfile = await VendorProfile.findById(req.params.vendorId);
    if (!vendorProfile) return res.status(404).json({ success: false, message: 'Vendor not found' });

    const inquiryData = { ...req.body, vendor: vendorProfile._id };
    const inquiry = await Inquiry.create(inquiryData);

    // Generate AI summary
    inquiry.aiSummary = generateInquirySummary(inquiry);
    await inquiry.save();

    // Notify vendor
    await Notification.create({
      user: vendorProfile.user,
      title: 'New Inquiry Received! 📬',
      message: `${inquiry.clientName} sent an inquiry for a ${inquiry.eventType} on ${new Date(inquiry.eventDate).toLocaleDateString()}`,
      type: 'inquiry',
      link: `/inquiries/${inquiry._id}`,
    });

    res.status(201).json({ success: true, data: inquiry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Update inquiry status ────────────────────────────────────────────
exports.updateInquiryStatus = async (req, res) => {
  try {
    const { status, note, agreedPrice } = req.body;
    const vendorProfile = await VendorProfile.findOne({ user: req.user._id });
    const inquiry = await Inquiry.findOne({ _id: req.params.id, vendor: vendorProfile._id });
    if (!inquiry) return res.status(404).json({ success: false, message: 'Inquiry not found' });

    const oldStatus = inquiry.status;
    inquiry.status = status;
    if (agreedPrice) inquiry.agreedPrice = agreedPrice;
    inquiry.statusHistory.push({ status, note: note || '', changedAt: new Date() });
    await inquiry.save();

    // Activity log
    await ActivityLog.create({
      user: req.user._id,
      action: `inquiry.${status}`,
      description: `Inquiry from ${inquiry.clientName} changed from ${oldStatus} to ${status}`,
      entityType: 'Inquiry',
      entityId: inquiry._id,
    });

    res.json({ success: true, data: inquiry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Update inquiry notes ─────────────────────────────────────────────
exports.updateInquiryNotes = async (req, res) => {
  try {
    const vendorProfile = await VendorProfile.findOne({ user: req.user._id });
    const inquiry = await Inquiry.findOneAndUpdate(
      { _id: req.params.id, vendor: vendorProfile._id },
      { vendorNotes: req.body.notes },
      { new: true, runValidators: true }
    );
    if (!inquiry) return res.status(404).json({ success: false, message: 'Inquiry not found' });
    res.json({ success: true, data: inquiry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Delete inquiry ────────────────────────────────────────────────────
exports.deleteInquiry = async (req, res) => {
  try {
    const vendorProfile = await VendorProfile.findOne({ user: req.user._id });
    const inquiry = await Inquiry.findOneAndDelete({ _id: req.params.id, vendor: vendorProfile._id });
    if (!inquiry) return res.status(404).json({ success: false, message: 'Inquiry not found' });
    res.json({ success: true, message: 'Inquiry deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
