// Creates one admin and one teacher. Run: npm run seed
// Override passwords with SEED_ADMIN_PASSWORD / SEED_TEACHER_PASSWORD (do this for production!)
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');

const users = [
  { name: 'Admin', email: 'admin@doubtdesk.com', password: process.env.SEED_ADMIN_PASSWORD || 'Admin@123', role: 'admin' },
  { name: 'Teacher One', email: 'teacher@doubtdesk.com', password: process.env.SEED_TEACHER_PASSWORD || 'Teacher@123', role: 'teacher' },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  for (const u of users) {
    if (await User.findOne({ email: u.email })) { console.log(`exists: ${u.email}`); continue; }
    await User.create(u);
    console.log(`created: ${u.email} (${u.role})`);
  }
  await mongoose.disconnect();
})();
