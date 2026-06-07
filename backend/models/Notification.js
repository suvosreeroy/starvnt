/**
 * Notification Model
 */
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['inquiry', 'booking', 'system', 'profile', 'payment'],
      default: 'system',
    },
    isRead: { type: Boolean, default: false },
    link: { type: String, default: null }, // Deep link to related resource
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);

/**
 * ActivityLog Model
 * Tracks all user actions for audit trail
 */
const activityLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: {
      type: String,
      required: true,
      // e.g. 'profile.update', 'inquiry.accept', 'inquiry.reject', 'login', 'logout'
    },
    description: { type: String, required: true },
    entityType: {
      type: String,
      enum: ['User', 'VendorProfile', 'Inquiry', 'Notification', 'System'],
      default: 'System',
    },
    entityId: { type: mongoose.Schema.Types.ObjectId, default: null },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    ip: { type: String, default: null },
  },
  { timestamps: true }
);

activityLogSchema.index({ user: 1, createdAt: -1 });

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);

module.exports = { Notification, ActivityLog };
