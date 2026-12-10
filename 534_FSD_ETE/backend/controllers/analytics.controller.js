const mongoose = require('mongoose');
const Listen = require('../models/Listen');
const Playlist = require('../models/Playlist');
const Feedback = require('../models/Feedback');
const Tag = require('../models/Tag');
const Folder = require('../models/Folder');
const { buildTasteProfile } = require('../utils/taste');

function safeTz(tz) {
  try {
    Intl.DateTimeFormat('en', { timeZone: tz });
    return tz;
  } catch {
    return 'UTC';
  }
}

// GET /api/analytics/overview?days=14&tz=Asia/Kolkata
// Dashboard analytics built with MongoDB aggregation pipelines.
exports.overview = async (req, res) => {
  const userId = new mongoose.Types.ObjectId(String(req.user._id));
  const days = [7, 14, 30].includes(Number(req.query.days)) ? Number(req.query.days) : 14;
  const tz = safeTz(req.query.tz || 'UTC');
  const since = new Date(Date.now() - days * 864e5);

  const withTrack = [
    { $match: { user: userId, playedAt: { $gte: since } } },
    { $lookup: { from: 'tracks', localField: 'track', foreignField: '_id', as: 't' } },
    { $unwind: '$t' },
  ];

  const [totals, byDay, byHour, topGenres, topArtists, topTracks, likedCount, playlistCount, tagCount, folderCount, profile] =
    await Promise.all([
      Listen.aggregate([...withTrack, { $group: { _id: null, plays: { $sum: 1 }, seconds: { $sum: '$t.duration' }, tracks: { $addToSet: '$track' }, artists: { $addToSet: '$t.artist' } } }]),
      Listen.aggregate([
        ...withTrack,
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$playedAt', timezone: tz } }, plays: { $sum: 1 }, seconds: { $sum: '$t.duration' } } },
        { $sort: { _id: 1 } },
      ]),
      Listen.aggregate([
        { $match: { user: userId, playedAt: { $gte: since } } },
        { $group: { _id: { $hour: { date: '$playedAt', timezone: tz } }, plays: { $sum: 1 } } },
      ]),
      Listen.aggregate([...withTrack, { $group: { _id: '$t.genre', plays: { $sum: 1 }, seconds: { $sum: '$t.duration' } } }, { $sort: { plays: -1 } }, { $limit: 6 }]),
      Listen.aggregate([
        ...withTrack,
        { $group: { _id: '$t.artist', plays: { $sum: 1 }, colors: { $first: '$t.colors' }, genre: { $first: '$t.genre' } } },
        { $sort: { plays: -1 } },
        { $limit: 5 },
      ]),
      Listen.aggregate([...withTrack, { $group: { _id: '$track', plays: { $sum: 1 }, track: { $first: '$t' } } }, { $sort: { plays: -1 } }, { $limit: 5 }]),
      Feedback.countDocuments({ user: userId, type: 'like' }),
      Playlist.countDocuments({ user: userId }),
      Tag.countDocuments({ user: userId }),
      Folder.countDocuments({ user: userId }),
      buildTasteProfile(userId),
    ]);

  // Fill missing days so the chart has a continuous axis
  const dayMap = Object.fromEntries(byDay.map((d) => [d._id, d]));
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' });
  const series = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const key = fmt.format(new Date(Date.now() - i * 864e5));
    series.push({ date: key, plays: dayMap[key]?.plays || 0, minutes: Math.round((dayMap[key]?.seconds || 0) / 60) });
  }

  const hourMap = Object.fromEntries(byHour.map((h) => [h._id, h.plays]));
  const hours = Array.from({ length: 24 }, (_, h) => ({ hour: h, plays: hourMap[h] || 0 }));

  // Taste profile as percentages (positive weights only)
  const positive = Object.entries(profile.genres).filter(([, w]) => w > 0).sort((a, b) => b[1] - a[1]);
  const sum = positive.reduce((s, [, w]) => s + w, 0) || 1;
  const taste = positive.slice(0, 6).map(([genre, w]) => ({ genre, share: Math.round((w / sum) * 100) }));

  const t = totals[0] || { plays: 0, seconds: 0, tracks: [], artists: [] };
  res.json({
    success: true,
    data: {
      range: { days, tz },
      totals: {
        plays: t.plays,
        minutes: Math.round(t.seconds / 60),
        uniqueTracks: t.tracks.length,
        uniqueArtists: t.artists.length,
        liked: likedCount,
        playlists: playlistCount,
        tags: tagCount,
        folders: folderCount,
      },
      byDay: series,
      byHour: hours,
      topGenres: topGenres.map((g) => ({ genre: g._id, plays: g.plays, minutes: Math.round(g.seconds / 60) })),
      topArtists: topArtists.map((a) => ({ artist: a._id, plays: a.plays, colors: a.colors, genre: a.genre })),
      topTracks: topTracks.map((x) => ({ track: x.track, plays: x.plays })),
      taste: { genres: taste, excluded: profile.excluded, stats: profile.stats },
    },
  });
};
