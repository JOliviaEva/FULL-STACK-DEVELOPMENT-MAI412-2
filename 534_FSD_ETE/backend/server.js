require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { seedIfEmpty } = require('./utils/seed');

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await connectDB();
    await seedIfEmpty(); // fills the catalogue + Olivia's account on first run
    app.listen(PORT, () => {
      console.log(`✔ Sonora API running on http://localhost:${PORT}`);
      console.log('  Login: olivia@sonora.app / olivia123');
    });
  } catch (err) {
    console.error('✖ Failed to start server:', err.message);
    console.error('  Is MongoDB running? Check MONGO_URI in backend/.env');
    process.exit(1);
  }
})();
