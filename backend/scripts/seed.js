// Creates one admin and one teacher. Run: npm run seed
// Passwords are read from .env (SEED_ADMIN_PASSWORD / SEED_TEACHER_PASSWORD) - never hardcode them.
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');

const adminPassword = process.env.SEED_ADMIN_PASSWORD;
const teacherPassword = process.env.SEED_TEACHER_PASSWORD;

if (!adminPassword || !teacherPassword) {
  console.error('Set SEED_ADMIN_PASSWORD and SEED_TEACHER_PASSWORD in backend/.env first (min 6 characters).');
  process.exit(1);
}

const users = [
  { name: 'Admin', email: 'admin@doubtdesk.com', password: adminPassword, role: 'admin' },
  { name: 'Teacher One', email: 'teacher@doubtdesk.com', password: teacherPassword, role: 'teacher' },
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