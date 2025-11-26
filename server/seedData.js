
require('dotenv').config();
const mongoose = require('mongoose');
const seedDatabase = require('./routes/auth/seed');

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('✅ MongoDB connected');
    await seedDatabase();
    console.log('✅ Database seeded successfully');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Error:', err);
    process.exit(1);
  });
