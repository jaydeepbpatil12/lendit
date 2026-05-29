/**
 * LendIt — Database Seed Script
 * Usage (inside container): node server/seed.js
 * Usage (locally):          node seed.js   (from /server directory)
 *
 * Creates:
 *   • 1 admin account
 *   • 1 regular user account
 *   • 6 sample items owned by the regular user
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

// ── Models ────────────────────────────────────────────────────────────────────
const User = require('./models/User');
const Item = require('./models/Item');

// ── DB Connection ─────────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/lendit';

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB:', MONGO_URI);

  // ── Wipe existing data ──────────────────────────────────────────────────────
  await User.deleteMany({});
  await Item.deleteMany({});
  console.log('🗑️  Cleared existing users & items');

  // ── Create Admin ────────────────────────────────────────────────────────────
  const admin = await User.create({
    name:       'Admin',
    email:      'admin@lendit.com',
    password:   'admin123',
    phone:      '9000000001',
    department: 'Administration',
    university: 'LendIt University',
    isAdmin:    true,
  });
  console.log('👑 Admin created  →  admin@lendit.com  /  admin123');

  // ── Create Regular User ─────────────────────────────────────────────────────
  const user = await User.create({
    name:       'Jay Patel',
    email:      'jay@lendit.com',
    password:   'user1234',
    phone:      '9000000002',
    department: 'Computer Science',
    university: 'LendIt University',
    isAdmin:    false,
  });
  console.log('👤 User created   →  jay@lendit.com  /  user1234');

  // ── Create Sample Items ─────────────────────────────────────────────────────
  const items = [
    {
      title:       'Introduction to Algorithms (CLRS)',
      description: 'Classic algorithms textbook, 3rd edition. Minor highlights on chapters 1-5, otherwise like new.',
      category:    'Books',
      status:      'both',
      salePrice:   350,
      rentPrice:   30,
      isAvailable: true,
      owner:       user._id,
    },
    {
      title:       'Dell Laptop Charger 65W',
      description: 'Compatible with most Dell Inspiron and Latitude models. Works perfectly, original Dell charger.',
      category:    'Electronics',
      status:      'rent',
      rentPrice:   20,
      isAvailable: true,
      owner:       user._id,
    },
    {
      title:       'Calculus by James Stewart',
      description: '8th edition. Good condition, no writing inside. Useful for Maths I & II courses.',
      category:    'Books',
      status:      'sale',
      salePrice:   280,
      isAvailable: true,
      owner:       user._id,
    },
    {
      title:       'Cricket Kit (Bat + Pads + Gloves)',
      description: 'Full cricket kit. Bat is SG Cobra, pads and gloves in great condition. Renting for the semester.',
      category:    'Sports',
      status:      'rent',
      rentPrice:   80,
      isAvailable: true,
      owner:       user._id,
    },
    {
      title:       'Study Table with Chair',
      description: 'Compact wooden study table (4ft x 2ft) with a cushioned chair. Ideal for hostel rooms.',
      category:    'Furniture',
      status:      'both',
      salePrice:   1200,
      rentPrice:   150,
      isAvailable: true,
      owner:       user._id,
    },
    {
      title:       'Arduino Uno Starter Kit',
      description: 'Includes Arduino Uno R3, breadboard, jumper wires, LEDs, resistors, sensors. Perfect for IoT projects.',
      category:    'Electronics',
      status:      'both',
      salePrice:   600,
      rentPrice:   50,
      isAvailable: true,
      owner:       user._id,
    },
  ];

  await Item.insertMany(items);
  console.log(`📦 ${items.length} sample items created`);

  // ── Done ────────────────────────────────────────────────────────────────────
  console.log('\n══════════════════════════════════════════');
  console.log('  🌱 Seed complete! Login credentials:');
  console.log('  Admin  →  admin@lendit.com  /  admin123');
  console.log('  User   →  jay@lendit.com    /  user1234');
  console.log('══════════════════════════════════════════\n');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
