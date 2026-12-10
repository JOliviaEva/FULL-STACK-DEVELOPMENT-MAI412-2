// npm run seed  -> resets the database with the song catalogue and Olivia's account
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { seedAll, DEMO } = require('../utils/seed');

(async () => {
  try {
    await connectDB();
    const r = await seedAll();
    console.log(`✔ Database reset: ${r.tracks} tracks, ${r.listens} listens`);
    console.log(`  Login: ${DEMO.email} / ${DEMO.password}`);
  } catch (err) {
    console.error('✖ Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
