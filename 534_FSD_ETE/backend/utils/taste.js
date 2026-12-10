const Feedback = require('../models/Feedback');
const Listen = require('../models/Listen');
const Playlist = require('../models/Playlist');

const WEIGHTS = { like: 3, less: -2, dislike: -4, listen: 1, playlistTrack: 0.5 };
const DAYS = 60;

// Builds the user's taste profile from MongoDB data:
// - likes / dislikes / "less like this" feedback
// - listening history (last 60 days)
// - tracks saved in playlists
// Playlists flagged `excludedFromTaste` (and plays started from them) are ignored.
async function buildTasteProfile(userId) {
  const since = new Date(Date.now() - DAYS * 864e5);
  const [feedback, listens, playlists] = await Promise.all([
    Feedback.find({ user: userId }).populate('track', 'genre artist').lean(),
    Listen.find({ user: userId, playedAt: { $gte: since } }).populate('track', 'genre artist').lean(),
    Playlist.find({ user: userId }).populate('tracks.track', 'genre artist').lean(),
  ]);

  const genres = {};
  const artists = {};
  const add = (track, w) => {
    if (!track) return;
    genres[track.genre] = (genres[track.genre] || 0) + w;
    artists[track.artist] = (artists[track.artist] || 0) + w;
  };

  const excludedIds = new Set(playlists.filter((p) => p.excludedFromTaste).map((p) => String(p._id)));

  feedback.forEach((f) => add(f.track, WEIGHTS[f.type]));

  let ignoredListens = 0;
  listens.forEach((l) => {
    if (l.context?.type === 'playlist' && excludedIds.has(String(l.context.id))) {
      ignoredListens += 1;
      return;
    }
    add(l.track, WEIGHTS.listen);
  });

  playlists
    .filter((p) => !p.excludedFromTaste)
    .forEach((p) => p.tracks.forEach((t) => add(t.track, WEIGHTS.playlistTrack)));

  return {
    genres,
    artists,
    feedback,
    excluded: playlists.filter((p) => p.excludedFromTaste).map((p) => ({ _id: p._id, name: p.name, colors: p.colors })),
    stats: {
      likes: feedback.filter((f) => f.type === 'like').length,
      dislikes: feedback.filter((f) => f.type !== 'like').length,
      listens: listens.length - ignoredListens,
      ignoredListens,
    },
  };
}

module.exports = { buildTasteProfile, WEIGHTS };
