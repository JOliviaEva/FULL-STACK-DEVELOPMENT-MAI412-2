const Feedback = require('../models/Feedback');
const Track = require('../models/Track');
const ApiError = require('../utils/ApiError');
const { assertId } = require('../utils/validate');

const MESSAGES = {
  like: 'Added to Liked Songs',
  dislike: "Got it. We won't recommend this again",
  less: "Okay, we'll show you less like this",
};

// GET /api/feedback - every feedback entry of the user: [{ track, type }]
exports.list = async (req, res) => {
  const items = await Feedback.find({ user: req.user._id }).select('track type -_id').lean();
  res.json({ success: true, data: items });
};

// GET /api/feedback/liked - Liked Songs (most recent first)
exports.liked = async (req, res) => {
  const items = await Feedback.find({ user: req.user._id, type: 'like' }).sort({ updatedAt: -1 }).populate('track').lean();
  res.json({
    success: true,
    data: items.filter((f) => f.track).map((f) => ({ track: f.track, addedAt: f.updatedAt })),
  });
};

// POST /api/feedback  { trackId, type } - create or change (upsert)
exports.set = async (req, res) => {
  const { trackId, type } = req.body;
  assertId(trackId, 'track id');
  if (!MESSAGES[type]) throw new ApiError(400, 'type must be like, dislike or less');
  const track = await Track.exists({ _id: trackId });
  if (!track) throw new ApiError(404, 'Track not found');

  const fb = await Feedback.findOneAndUpdate(
    { user: req.user._id, track: trackId },
    { type },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );
  res.status(201).json({ success: true, message: MESSAGES[type], data: { track: fb.track, type: fb.type } });
};

// DELETE /api/feedback/:trackId - undo like / dislike
exports.remove = async (req, res) => {
  assertId(req.params.trackId, 'track id');
  const fb = await Feedback.findOneAndDelete({ user: req.user._id, track: req.params.trackId });
  if (!fb) throw new ApiError(404, 'Nothing to undo');
  res.json({ success: true, message: fb.type === 'like' ? 'Removed from Liked Songs' : 'Feedback removed' });
};
