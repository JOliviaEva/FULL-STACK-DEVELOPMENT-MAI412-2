const Track = require('../models/Track');
const { buildTasteProfile } = require('../utils/taste');

// GET /api/recommendations?mood=&limit=
// Transparent recommendations: every track comes with a "why" reason.
exports.list = async (req, res) => {
  const limit = Math.min(30, parseInt(req.query.limit, 10) || 12);
  const profile = await buildTasteProfile(req.user._id);

  // Never recommend tracks the user already liked or rejected
  const hidden = new Set(profile.feedback.map((f) => String(f.track?._id)));
  const filter = req.query.mood ? { mood: req.query.mood } : {};
  const candidates = await Track.find(filter).lean();

  const topGenre = Object.entries(profile.genres).sort((a, b) => b[1] - a[1])[0]?.[0];

  const scored = candidates
    .filter((t) => !hidden.has(String(t._id)))
    .map((t) => {
      const artistScore = 1.5 * (profile.artists[t.artist] || 0);
      const genreScore = profile.genres[t.genre] || 0;
      const popularity = Math.log10(t.plays + 1) * 0.4;
      const score = artistScore + genreScore + popularity;

      let reason;
      if (artistScore > 0 && artistScore >= genreScore) {
        reason = { type: 'artist', text: `Because you listen to ${t.artist}` };
      } else if (genreScore > 0) {
        reason = {
          type: 'genre',
          text: t.genre === topGenre ? `${t.genre} is your top genre right now` : `Because you've been playing ${t.genre}`,
        };
      } else {
        reason = { type: 'trending', text: `Trending on Sonora · ${Intl.NumberFormat('en', { notation: 'compact' }).format(t.plays)} plays` };
      }
      if (req.query.mood) reason.text += ` · fits your ${req.query.mood.toLowerCase()} mood`;
      return { track: t, score: Number(score.toFixed(2)), reason };
    })
    .sort((a, b) => b.score - a.score);

  // Variety: at most 2 tracks per artist
  const perArtist = {};
  const picks = [];
  for (const item of scored) {
    perArtist[item.track.artist] = (perArtist[item.track.artist] || 0) + 1;
    if (perArtist[item.track.artist] <= 2) picks.push(item);
    if (picks.length >= limit) break;
  }

  res.json({
    success: true,
    data: {
      items: picks,
      personalized: profile.stats.likes + profile.stats.listens > 0,
    },
  });
};
