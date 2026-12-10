// Vercel serverless entry: every /api/* request is handled by the Express app.
// The MongoDB connection is created once and reused between invocations.
const app = require('../backend/app');
const connectDB = require('../backend/config/db');
const { seedIfEmpty } = require('../backend/utils/seed');

let ready = null;

module.exports = async (req, res) => {
  try {
    ready = ready || connectDB().then(seedIfEmpty);
    await ready;
  } catch (err) {
    ready = null;
    console.error(err);
    return res.status(500).json({ success: false, message: 'Database connection failed. Check MONGO_URI on Vercel.' });
  }
  return app(req, res);
};
