/**
 * Inquiry Model
 * Handles event booking inquiries from clients
 */

const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema(
  {
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'VendorProfile',
      required: true,
    },
    // Client information
    clientName: {
      type: String,
      required: [true, 'Client name is required'],
      trim: true,
    },
    clientEmail: {
      type: String,
      required: [true, 'Client email is required'],
      lowercase: true,
      trim: true,
    },
    clientPhone: { type: String, trim: true },
    // Event details
    eventType: {
      type: String,
      enum: ['Wedding', 'Birthday', 'Corporate', 'Anniversary', 'Concert', 'Conference', 'Other'],
      default: 'Other',
    },
    eventDate: { type: Date, required: [true, 'Event date is required'] },
    eventLocation: { type: String, trim: true },
    guestCount: { type: Number, default: 0 },
    budget: {
      amount: { type: Number, default: 0 },
      currency: { type: String, default: 'USD' },
    },
    // Inquiry message
    message: {
      type: String,
      required: [true, 'Inquiry message is required'],
      maxlength: [1000, 'Message cannot exceed 1000 characters'],
    },
    // AI-generated summary
    aiSummary: {
      type: String,
      default: null,
    },
    // Status
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'],
      default: 'pending',
    },
    // Internal notes by vendor
    vendorNotes: { type: String, maxlength: [500, 'Notes cannot exceed 500 characters'] },
    // Agreed price after negotiation
    agreedPrice: { type: Number, default: null },
    // Priority flag
    isPriority: { type: Boolean, default: false },
    // Status change history
    statusHistory: [
      {
        status: String,
        changedAt: { type: Date, default: Date.now },
        note: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// ─── Index for filtering ───────────────────────────────────────────────
inquirySchema.index({ vendor: 1, status: 1 });
inquirySchema.index({ vendor: 1, createdAt: -1 });
inquirySchema.index({ eventDate: 1 });

module.exports = mongoose.model('Inquiry', inquirySchema);
