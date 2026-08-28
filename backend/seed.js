const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/studentcrud';

async function seed() {
  await mongoose.connect(MONGO_URI);

  const existing = await User.findOne({ username: 'admin' });
  if (existing) {
    console.log('Default user already exists: admin');
    process.exit(0);
  }

  const hashed = await bcrypt.hash('admin123', 10);
  await User.create({ username: 'admin', password: hashed });
  console.log('Seeded default user: admin / admin123');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
