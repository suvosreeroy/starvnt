/**
 * Seed Script - Populates DB with demo data
 * Run: node seeds/index.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const VendorProfile = require('../models/VendorProfile');
const Inquiry = require('../models/Inquiry');
const { Notification, ActivityLog } = require('../models/Notification');

const MONGO_URI = process.env.MONGO_URI 
console.log("URI:", process.env.MONGO_URI);
const vendors = [
  { name: 'Aria Kapoor', email: 'aria@starvnt.com', category: 'Photography', company: 'Aria Lens Studio', price: 1500, rating: 4.9, experience: 8 },
  { name: 'Marcus Chen', email: 'marcus@starvnt.com', category: 'Catering', company: 'Chen\'s Fine Dining', price: 3000, rating: 4.7, experience: 12 },
  { name: 'Sofia Reyes', email: 'sofia@starvnt.com', category: 'Decoration', company: 'Bloom & Design', price: 2200, rating: 4.8, experience: 6 },
  { name: 'James Wright', email: 'james@starvnt.com', category: 'Music & DJ', company: 'Wright Soundscape', price: 800, rating: 4.6, experience: 10 },
];

const inquiryTemplates = [
  { clientName: 'Emily Thompson', clientEmail: 'emily@gmail.com', eventType: 'Wedding', guestCount: 150, budget: 2500, message: 'Looking for a professional photographer for our garden wedding ceremony in June. We want candid and artistic shots.' },
  { clientName: 'Raj Patel', clientEmail: 'raj@outlook.com', eventType: 'Corporate', guestCount: 200, budget: 5000, message: 'Annual company gala event. Need full catering service with appetizers, main course, and desserts for 200 guests.' },
  { clientName: 'Nina Okafor', clientEmail: 'nina@mail.com', eventType: 'Birthday', guestCount: 80, budget: 1500, message: 'Planning a 30th birthday celebration. Need DJ and lighting setup for 4-hour party event.' },
  { clientName: 'Lucas Martin', clientEmail: 'lucas@corp.io', eventType: 'Anniversary', guestCount: 50, budget: 3000, message: 'Elegant 25th anniversary dinner celebration. Looking for floral decor and table arrangements.' },
  { clientName: 'Priya Singh', clientEmail: 'priya@events.com', eventType: 'Wedding', guestCount: 300, budget: 8000, message: 'Traditional Indian wedding requiring full photography and videography coverage over 2 days.' },
  { clientName: 'Daniel Kim', clientEmail: 'daniel@startup.co', eventType: 'Corporate', guestCount: 100, budget: 2000, message: 'Product launch event catering. Need cocktail-style food stations and bar service.' },
];

const statuses = ['pending', 'accepted', 'rejected', 'completed', 'pending', 'accepted'];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      VendorProfile.deleteMany({}),
      Inquiry.deleteMany({}),
      Notification.deleteMany({}),
      ActivityLog.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // Create admin
    const admin = await User.create({
      name: 'StarVnt Admin',
      email: 'admin@starvnt.com',
      password: 'Admin@12345',
      role: 'admin',
    });
    console.log('👑 Admin created: admin@starvnt.com / Admin@12345');

    // Create vendors and profiles
    for (let i = 0; i < vendors.length; i++) {
      const v = vendors[i];
      const user = await User.create({
        name: v.name,
        email: v.email,
        password: 'Vendor@12345',
        role: 'vendor',
      });

      const profile = await VendorProfile.create({
        user: user._id,
        companyName: v.company,
        category: v.category,
        bio: `Professional ${v.category} service with ${v.experience} years of experience delivering unforgettable events.`,
        pricing: { startingPrice: v.price, currency: 'USD', pricingModel: 'per_event' },
        serviceAreas: ['New York', 'New Jersey', 'Connecticut'],
        experience: { years: v.experience, eventsCompleted: v.experience * 15 },
        rating: { average: v.rating, count: Math.floor(v.experience * 12) },
        isAvailable: true,
        isVerified: true,
        tags: [v.category.toLowerCase(), 'events', 'professional'],
        socialLinks: {
          instagram: `https://instagram.com/${v.name.split(' ')[0].toLowerCase()}`,
          facebook: `https://facebook.com/${v.name.split(' ')[0].toLowerCase()}`,
        },
      });

      // Create inquiries for this vendor
      for (let j = 0; j < inquiryTemplates.length; j++) {
        const tmpl = inquiryTemplates[j];
        const daysAgo = Math.floor(Math.random() * 90);
        const eventDate = new Date();
        eventDate.setDate(eventDate.getDate() + Math.floor(Math.random() * 120) + 30);

        const inquiry = await Inquiry.create({
          vendor: profile._id,
          ...tmpl,
          eventDate,
          eventLocation: 'New York, NY',
          budget: { amount: tmpl.budget, currency: 'USD' },
          status: statuses[j],
          agreedPrice: statuses[j] === 'completed' ? tmpl.budget * 0.9 : null,
          aiSummary: `${tmpl.clientName} is inquiring for a ${tmpl.eventType} event with ${tmpl.guestCount} guests. Budget: $${tmpl.budget}. Priority: ${tmpl.budget > 3000 ? 'High' : 'Standard'}.`,
          createdAt: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000),
        });
      }

      // Create notifications
      await Notification.create([
        { user: user._id, title: 'New Inquiry Received! 📬', message: `${inquiryTemplates[0].clientName} sent a new inquiry`, type: 'inquiry' },
        { user: user._id, title: 'Profile Verified ✅', message: 'Your vendor profile has been verified by StarVnt', type: 'system' },
        { user: user._id, title: 'Booking Completed 🎉', message: 'Congratulations! A booking has been marked as completed', type: 'booking' },
      ]);

      // Activity logs
      await ActivityLog.create([
        { user: user._id, action: 'auth.register', description: 'Account created', entityType: 'User', entityId: user._id },
        { user: user._id, action: 'profile.update', description: 'Vendor profile created', entityType: 'VendorProfile', entityId: profile._id },
        { user: user._id, action: 'inquiry.accept', description: `Inquiry from ${inquiryTemplates[0].clientName} accepted`, entityType: 'Inquiry' },
      ]);

      console.log(`✅ Vendor created: ${v.email} / Vendor@12345`);
    }

    console.log('\n🌱 Seed complete!');
    console.log('─────────────────────────────────');
    console.log('Admin:  admin@starvnt.com / Admin@12345');
    vendors.forEach(v => console.log(`Vendor: ${v.email} / Vendor@12345`));
    console.log('─────────────────────────────────\n');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();
