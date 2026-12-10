const Track = require('../models/Track');
const User = require('../models/User');
const Playlist = require('../models/Playlist');
const Tag = require('../models/Tag');
const Folder = require('../models/Folder');
const Feedback = require('../models/Feedback');
const Listen = require('../models/Listen');
const { buildTracks, mulberry32 } = require('./seedData');

const DEMO = { name: 'Olivia Evangeline John', email: 'olivia@sonora.app', password: 'olivia123' };

async function seedMainUser(tracks) {
  const rand = mulberry32(7);
  const byGenre = (...genres) => tracks.filter((t) => genres.includes(t.genre));
  const pickN = (list, n) => [...list].sort(() => rand() - 0.5).slice(0, n);

  const user = await User.create({ ...DEMO, avatarColor: '#1ed760' });
  const u = user._id;

  const [study, gym, chill, party, throwback] = await Tag.insertMany([
    { user: u, name: 'Study', color: '#509bf5' },
    { user: u, name: 'Gym', color: '#ff6437' },
    { user: u, name: 'Chill', color: '#1ed760' },
    { user: u, name: 'Party', color: '#e91e63' },
    { user: u, name: 'Throwback', color: '#f59b23' },
  ]);

  const [studyFolder, workoutFolder] = await Folder.insertMany([
    { user: u, name: 'Study & Work', color: '#509bf5' },
    { user: u, name: 'Workout', color: '#ff6437' },
    { user: u, name: 'Chill Picks', color: '#1ed760', isSmart: true, rule: { tag: chill._id } },
  ]);

  const mk = (name, description, colors, list, extra = {}) => ({
    user: u,
    name,
    description,
    colors,
    tracks: list.map((t, i) => ({ track: t._id, addedAt: new Date(Date.now() - (list.length - i) * 864e5 * 1.3) })),
    ...extra,
  });

  await Playlist.insertMany([
    mk('Morning Focus', 'Soft beats and strings for deep work.', ['#509bf5', '#0f2a55'], pickN(byGenre('Lo-Fi', 'Classical'), 9), { tags: [study._id, chill._id], folder: studyFolder._id, isPinned: true }),
    mk('Gym Beast Mode', 'No skips. Only reps.', ['#ff6437', '#4d1503'], pickN(byGenre('Hip-Hop', 'Rock', 'Electronic'), 10), { tags: [gym._id], folder: workoutFolder._id }),
    mk('Late Night Drive', 'City lights, open roads.', ['#7c5cff', '#1d1450'], pickN(byGenre('Electronic', 'R&B', 'Pop'), 8), { tags: [chill._id] }),
    mk('Sunday Coffee', 'Jazz, acoustic and a slow morning.', ['#ba5d07', '#3a1d03'], pickN(byGenre('Jazz', 'Acoustic'), 8), { tags: [chill._id] }),
    mk("Kids' Birthday Party", 'For the little cousins. Please do not judge my taste by this.', ['#e91e63', '#4a1030'], pickN(byGenre('Pop'), 6), { tags: [party._id], excludedFromTaste: true }),
    mk('Indie Discoveries', 'Fresh finds from the indie scene.', ['#27856a', '#0b2f25'], pickN(byGenre('Indie', 'Acoustic'), 7), { tags: [throwback._id] }),
    mk('Desi Vibes', 'Monsoon melodies and dhol drops.', ['#fbbf24', '#4a3203'], byGenre('Desi'), { tags: [party._id] }),
    mk('Exam Week', 'Survival soundtrack.', ['#477d95', '#14262e'], pickN(byGenre('Classical', 'Lo-Fi', 'Electronic'), 7), { tags: [study._id], folder: studyFolder._id }),
  ]);

  // Likes and dislikes
  const liked = pickN(byGenre('Lo-Fi', 'Electronic', 'Indie', 'Jazz', 'Desi'), 14);
  const disliked = pickN(byGenre('Rock'), 2);
  await Feedback.insertMany([
    ...liked.map((t) => ({ user: u, track: t._id, type: 'like' })),
    ...disliked.map((t) => ({ user: u, track: t._id, type: 'dislike' })),
  ]);

  // ~14 days of listening history, biased toward the user's favourite genres
  const weighted = [
    ...byGenre('Lo-Fi'), ...byGenre('Lo-Fi'), ...byGenre('Lo-Fi'),
    ...byGenre('Electronic'), ...byGenre('Electronic'),
    ...byGenre('Indie'), ...byGenre('Indie'),
    ...byGenre('Jazz'), ...byGenre('Desi'), ...byGenre('Classical'), ...byGenre('Hip-Hop'), ...byGenre('R&B'),
  ];
  const peakHours = [8, 9, 10, 14, 16, 20, 21, 22, 23];
  const listens = [];
  for (let d = 13; d >= 0; d -= 1) {
    const count = 4 + Math.floor(rand() * 12);
    for (let i = 0; i < count; i += 1) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      const hour = rand() < 0.75 ? peakHours[Math.floor(rand() * peakHours.length)] : Math.floor(rand() * 24);
      date.setHours(hour, Math.floor(rand() * 60), 0, 0);
      if (date > new Date()) continue;
      listens.push({ user: u, track: weighted[Math.floor(rand() * weighted.length)]._id, playedAt: date, context: { type: 'other' } });
    }
  }
  await Listen.insertMany(listens);
  return { user, listens: listens.length };
}

// Wipes and rebuilds the whole database
async function seedAll() {
  await Promise.all([Track, User, Playlist, Tag, Folder, Feedback, Listen].map((M) => M.deleteMany({})));
  const tracks = await Track.insertMany(buildTracks());
  const { listens } = await seedMainUser(tracks);
  return { tracks: tracks.length, listens };
}

// Runs on server start: only seeds when the catalogue is empty
async function seedIfEmpty() {
  const count = await Track.countDocuments();
  if (count === 0) {
    console.log('Empty database, adding the song catalogue and Olivia\'s account');
    const r = await seedAll();
    console.log(`Seeded ${r.tracks} tracks and ${r.listens} listens`);
    return;
  }
  // Catalogue exists but the account doesn't (e.g. an older database) -> add it
  if (!(await User.exists({ email: DEMO.email }))) {
    await seedMainUser(await Track.find());
    console.log(`Added account ${DEMO.email}`);
  }
}

module.exports = { seedAll, seedIfEmpty, DEMO };
