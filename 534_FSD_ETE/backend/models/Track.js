const mongoose = require('mongoose');

// A song in the shared Sonora catalogue
const trackSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    artist: { type: String, required: true, trim: true, index: true },
    album: { type: String, required: true, trim: true },
    genre: { type: String, required: true, index: true },
    mood: { type: String, required: true, index: true },
    duration: { type: Number, required: true, min: 1 }, // seconds
    year: { type: Number, required: true },
    bpm: { type: Number, default: 100 },
    plays: { type: Number, default: 0, index: true },
    colors: { type: [String], default: ['#1ed760', '#121212'] }, // cover-art gradient
  },
  { timestamps: true }
);

trackSchema.index({ title: 'text', artist: 'text', album: 'text' });

module.exports = mongoose.model('Track', trackSchema);
