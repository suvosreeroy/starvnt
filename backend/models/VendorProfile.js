/**
 * VendorProfile Model
 * Stores all business-related vendor information
 */

const mongoose = require('mongoose');

const vendorProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Photography',
        'Videography',
        'Catering',
        'Decoration',
        'Music & DJ',
        'Venue',
        'Makeup & Beauty',
        'Wedding Planning',
        'Floral Design',
        'Transportation',
        'Other',
      ],
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
    },
    profileImage: {
      type: String,
      default: null,
    },
    coverImage: {
      type: String,
      default: null,
    },
    // Pricing
    pricing: {
      startingPrice: { type: Number, default: 0 },
      currency: { type: String, default: 'USD' },
      pricingModel: {
        type: String,
        enum: ['hourly', 'per_event', 'package', 'custom'],
        default: 'per_event',
      },
    },
    // Service areas
    serviceAreas: [{ type: String, trim: true }],
    // Experience
    experience: {
      years: { type: Number, default: 0 },
      eventsCompleted: { type: Number, default: 0 },
    },
    // Contact
    phone: { type: String, trim: true },
    website: { type: String, trim: true },
    // Social links
    socialLinks: {
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
      twitter: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
    // Portfolio gallery (array of image URLs)
    portfolio: [
      {
        url: String,
        caption: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    // Status
    isAvailable: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false },
    // Ratings
    rating: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 },
    },
    // Tags for search
    tags: [{ type: String, trim: true, lowercase: true }],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Virtual: inquiries count ──────────────────────────────────────────
vendorProfileSchema.virtual('inquiriesCount', {
  ref: 'Inquiry',
  localField: '_id',
  foreignField: 'vendor',
  count: true,
});

// ─── Index for search ──────────────────────────────────────────────────
vendorProfileSchema.index({ category: 1, 'rating.average': -1 });
vendorProfileSchema.index({ tags: 1 });
vendorProfileSchema.index({ serviceAreas: 1 });

module.exports = mongoose.model('VendorProfile', vendorProfileSchema);
