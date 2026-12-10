const mongoose = require('mongoose');

// Connects to MongoDB using Mongoose.
// The URI comes from .env (MONGO_URI) and falls back to a local database.
async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sonora';
  mongoose.set('strictQuery', true);
  // Fail fast (8s) instead of hanging when the database can't be reached
  const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  console.log(`✔ MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

module.exports = connectDB;
