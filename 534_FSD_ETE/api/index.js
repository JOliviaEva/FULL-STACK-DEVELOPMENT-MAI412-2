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
    console.error('MongoDB connection failed:', err.message);
    const message = process.env.MONGO_URI
      ? 'Cannot connect to MongoDB Atlas. Check the MONGO_URI password and that Network Access allows 0.0.0.0/0.'
      : 'MONGO_URI is not set. Add it in Vercel → Project → Settings → Environment Variables, then redeploy.';
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ success: false, message }));
  }
  return app(req, res);
};
