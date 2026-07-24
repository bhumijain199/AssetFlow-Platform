// Run this script ONCE to create your Freelancer account
// Usage: node createFreelancer.js

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const createFreelancer = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/contentflow';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    // Default account setup
    const name = process.env.FREELANCER_NAME || 'Admin Freelancer';
    const email = (process.env.FREELANCER_EMAIL || 'freelancer@example.com').toLowerCase().trim();
    const password = process.env.FREELANCER_PASSWORD || 'password123';

    // Check if already exists
    const existing = await User.findOne({ email });
    if (existing) {
      console.log(`✅ Freelancer account (${email}) already exists in DB!`);
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const freelancer = await User.create({
      name,
      email,
      passwordHash,
      role: 'Freelancer'
    });

    console.log('🎉 Freelancer account created successfully!');
    console.log(`   Name: ${freelancer.name}`);
    console.log(`   Email: ${freelancer.email}`);
    console.log(`   Password: ${password}`);
    console.log(`   Role: ${freelancer.role}`);
    console.log('\nYou can now login at http://localhost:5173');

    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

createFreelancer();
