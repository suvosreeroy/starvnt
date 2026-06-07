/**
 * Analytics Controller
 * Dashboard metrics and chart data
 */

const Inquiry = require('../models/Inquiry');
const VendorProfile = require('../models/VendorProfile');
const { ActivityLog } = require('../models/Notification');

exports.getDashboardStats = async (req, res) => {
  try {
    const vendorProfile = await VendorProfile.findOne({ user: req.user._id });
    if (!vendorProfile) return res.status(404).json({ success: false, message: 'Vendor profile not found' });

    const vid = vendorProfile._id;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const [
      totalInquiries,
      pendingCount,
      acceptedCount,
      completedCount,
      monthlyInquiries,
      lastMonthInquiries,
      revenueAgg,
      lastMonthRevenue,
    ] = await Promise.all([
      Inquiry.countDocuments({ vendor: vid }),
      Inquiry.countDocuments({ vendor: vid, status: 'pending' }),
      Inquiry.countDocuments({ vendor: vid, status: 'accepted' }),
      Inquiry.countDocuments({ vendor: vid, status: 'completed' }),
      Inquiry.countDocuments({ vendor: vid, createdAt: { $gte: startOfMonth } }),
      Inquiry.countDocuments({ vendor: vid, createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth } }),
      Inquiry.aggregate([
        { $match: { vendor: vid, status: 'completed', agreedPrice: { $ne: null } } },
        { $group: { _id: null, total: { $sum: '$agreedPrice' } } },
      ]),
      Inquiry.aggregate([
        { $match: { vendor: vid, status: 'completed', agreedPrice: { $ne: null }, createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth } } },
        { $group: { _id: null, total: { $sum: '$agreedPrice' } } },
      ]),
    ]);

    const totalRevenue = revenueAgg[0]?.total || 0;
    const lastMonthRev = lastMonthRevenue[0]?.total || 0;
    const conversionRate = totalInquiries > 0 ? ((completedCount / totalInquiries) * 100).toFixed(1) : 0;
    const monthlyGrowth = lastMonthInquiries > 0
      ? (((monthlyInquiries - lastMonthInquiries) / lastMonthInquiries) * 100).toFixed(1)
      : 100;

    res.json({
      success: true,
      data: {
        totalInquiries,
        pendingCount,
        acceptedCount,
        completedCount,
        monthlyInquiries,
        totalRevenue,
        conversionRate: parseFloat(conversionRate),
        monthlyGrowth: parseFloat(monthlyGrowth),
        revenueGrowth: lastMonthRev > 0 ? (((totalRevenue - lastMonthRev) / lastMonthRev) * 100).toFixed(1) : 0,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMonthlyChart = async (req, res) => {
  try {
    const vendorProfile = await VendorProfile.findOne({ user: req.user._id });
    const year = parseInt(req.query.year) || new Date().getFullYear();

    const data = await Inquiry.aggregate([
      {
        $match: {
          vendor: vendorProfile._id,
          createdAt: { $gte: new Date(`${year}-01-01`), $lt: new Date(`${year + 1}-01-01`) },
        },
      },
      {
        $group: {
          _id: { month: { $month: '$createdAt' }, status: '$status' },
          count: { $sum: 1 },
          revenue: { $sum: { $ifNull: ['$agreedPrice', 0] } },
        },
      },
    ]);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const chartData = months.map((month, i) => {
      const monthData = data.filter((d) => d._id.month === i + 1);
      return {
        month,
        inquiries: monthData.reduce((s, d) => s + d.count, 0),
        completed: monthData.filter((d) => d._id.status === 'completed').reduce((s, d) => s + d.count, 0),
        revenue: monthData.filter((d) => d._id.status === 'completed').reduce((s, d) => s + d.revenue, 0),
      };
    });

    res.json({ success: true, data: chartData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getStatusBreakdown = async (req, res) => {
  try {
    const vendorProfile = await VendorProfile.findOne({ user: req.user._id });
    const data = await Inquiry.aggregate([
      { $match: { vendor: vendorProfile._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getRecentActivity = async (req, res) => {
  try {
    const logs = await ActivityLog.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);
    res.json({ success: true, data: logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
