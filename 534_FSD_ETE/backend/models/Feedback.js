const mongoose = require('mongoose');

// like      -> appears in Liked Songs, boosts the taste profile
// dislike   -> "Not interested": removed from recommendations
// less      -> "Show less like this": lowers the genre / artist weight
const feedbackSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    track: { type: mongoose.Schema.Types.ObjectId, ref: 'Track', required: true },
    type: { type: String, enum: ['like', 'dislike', 'less'], required: true },
  },
  { timestamps: true }
);

feedbackSchema.index({ user: 1, track: 1 }, { unique: true });

module.exports = mongoose.model('Feedback', feedbackSchema);
