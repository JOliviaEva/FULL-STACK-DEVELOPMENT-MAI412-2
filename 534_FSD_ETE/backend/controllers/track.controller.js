const Track = require('../models/Track');
const Listen = require('../models/Listen');
const ApiError = require('../utils/ApiError');
const { assertId, isId } = require('../utils/validate');

const SORTS = {
  popular: { plays: -1 },
  newest: { year: -1, plays: -1 },
  title: { title: 1 },
  artist: { artist: 1, title: 1 },
  shortest: { duration: 1 },
  longest: { duration: -1 },
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/tracks?q=&genre=&mood=&sort=&page=&limit=
// Search + filtering + sorting + pagination
exports.list = async (req, res) => {
  const { q = '', genre, mood, sort = 'popular' } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));

  const filter = {};
  if (q.trim()) {
    const re = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ title: re }, { artist: re }, { album: re }, { genre: re }];
  }
  if (genre) filter.genre = genre;
  if (mood) filter.mood = mood;

  const [items, total] = await Promise.all([
    Track.find(filter)
      .sort(SORTS[sort] || SORTS.popular)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Track.countDocuments(filter),
  ]);

  res.json({ success: true, data: { items, total, page, pages: Math.ceil(total / limit) || 1 } });
};

// GET /api/tracks/meta - genres & moods with counts (for filter chips)
exports.meta = async (_req, res) => {
  const [genres, moods, artists] = await Promise.all([
    Track.aggregate([{ $group: { _id: '$genre', count: { $sum: 1 }, colors: { $first: '$colors' } } }, { $sort: { _id: 1 } }]),
    Track.aggregate([{ $group: { _id: '$mood', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Track.distinct('artist'),
  ]);
  res.json({
    success: true,
    data: {
      genres: genres.map((g) => ({ name: g._id, count: g.count, colors: g.colors })),
      moods: moods.map((m) => ({ name: m._id, count: m.count })),
      artistCount: artists.length,
    },
  });
};

// GET /api/tracks/:id
exports.getOne = async (req, res) => {
  assertId(req.params.id, 'track id');
  const track = await Track.findById(req.params.id).lean();
  if (!track) throw new ApiError(404, 'Track not found');
  const moreByArtist = await Track.find({ artist: track.artist, _id: { $ne: track._id } }).sort({ plays: -1 }).limit(5).lean();
  res.json({ success: true, data: { track, moreByArtist } });
};

// POST /api/tracks/:id/play  { contextType, contextId }
exports.play = async (req, res) => {
  assertId(req.params.id, 'track id');
  const track = await Track.findByIdAndUpdate(req.params.id, { $inc: { plays: 1 } }, { returnDocument: 'after' });
  if (!track) throw new ApiError(404, 'Track not found');

  const { contextType = 'other', contextId = null } = req.body || {};
  const allowed = ['playlist', 'liked', 'search', 'home', 'other'];
  await Listen.create({
    user: req.user._id,
    track: track._id,
    context: { type: allowed.includes(contextType) ? contextType : 'other', id: isId(contextId) ? contextId : null },
  });

  res.status(201).json({ success: true, data: { plays: track.plays } });
};
