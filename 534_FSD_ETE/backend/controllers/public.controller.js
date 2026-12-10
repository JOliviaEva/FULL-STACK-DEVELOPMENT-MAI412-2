const Track = require('../models/Track');
const User = require('../models/User');
const Playlist = require('../models/Playlist');

// GET /api/public/trending?genre=  (no login needed, used by the landing page)
exports.trending = async (req, res) => {
  const filter = req.query.genre ? { genre: req.query.genre } : {};
  const items = await Track.find(filter).sort({ plays: -1 }).limit(12).select('title artist album genre mood duration plays colors').lean();
  res.json({ success: true, data: items });
};

// GET /api/public/stats
exports.stats = async (_req, res) => {
  const [tracks, genres, users, playlists] = await Promise.all([
    Track.countDocuments(),
    Track.distinct('genre'),
    User.countDocuments(),
    Playlist.countDocuments(),
  ]);
  res.json({ success: true, data: { tracks, genres: genres.length, genreList: genres.sort(), users, playlists } });
};
