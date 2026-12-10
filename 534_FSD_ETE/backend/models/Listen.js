const mongoose = require('mongoose');

// One row per play - powers the analytics dashboard and taste profile
const listenSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  track: { type: mongoose.Schema.Types.ObjectId, ref: 'Track', required: true },
  // Where the play started (used to honour "exclude from taste profile")
  context: {
    type: { type: String, enum: ['playlist', 'liked', 'search', 'home', 'other'], default: 'other' },
    id: { type: mongoose.Schema.Types.ObjectId, default: null },
  },
  playedAt: { type: Date, default: Date.now },
});

listenSchema.index({ user: 1, playedAt: -1 });

module.exports = mongoose.model('Listen', listenSchema);
