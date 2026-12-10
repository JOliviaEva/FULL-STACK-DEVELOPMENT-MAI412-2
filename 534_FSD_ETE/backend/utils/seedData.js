// Fictional catalogue used to seed the database (all artists and songs are made up)
const GENRES = {
  Pop: { bpm: 118, palettes: [['#ff4f8b', '#6b1036'], ['#ff7eb3', '#5c1a3a'], ['#f472b6', '#4a1030']] },
  'Hip-Hop': { bpm: 92, palettes: [['#f59b23', '#4a2a05'], ['#ffb547', '#3d2306'], ['#e0702a', '#3b1806']] },
  Electronic: { bpm: 126, palettes: [['#509bf5', '#0f2a55'], ['#22d3ee', '#073642'], ['#7c5cff', '#1d1450']] },
  'Lo-Fi': { bpm: 78, palettes: [['#a78bfa', '#2e2357'], ['#c4b5fd', '#352a5c'], ['#8b7cf6', '#251c4d']] },
  Rock: { bpm: 140, palettes: [['#e91429', '#4a060d'], ['#ff5a3c', '#4a1308'], ['#c81e1e', '#3a0707']] },
  Indie: { bpm: 110, palettes: [['#27856a', '#0b2f25'], ['#3fbf8f', '#0d3a2b'], ['#84cc16', '#1f3305']] },
  Jazz: { bpm: 96, palettes: [['#ba5d07', '#3a1d03'], ['#d4a017', '#3d2e05'], ['#8d5524', '#2e1b0b']] },
  'R&B': { bpm: 86, palettes: [['#af2896', '#3a0b31'], ['#d946ef', '#3f0d47'], ['#9d174d', '#33061a']] },
  Classical: { bpm: 72, palettes: [['#477d95', '#14262e'], ['#94a3b8', '#1e293b'], ['#5f8fa8', '#18303b']] },
  Acoustic: { bpm: 100, palettes: [['#c2884e', '#3a2814'], ['#e2b07a', '#45301a'], ['#a3734a', '#33220f']] },
  Desi: { bpm: 104, palettes: [['#ff6437', '#4d1503'], ['#fbbf24', '#4a3203'], ['#f43f5e', '#4c0717']] },
};

// [artist, album, genre, [[title, mood], ...]]
const CATALOGUE = [
  ['Nova Lane', 'Neon Diaries', 'Pop', [['Neon Hearts', 'Happy'], ['Golden Hour Drive', 'Happy'], ['Paper Planes Tonight', 'Romantic']]],
  ['Mila Rae', 'Sugar & Static', 'Pop', [['Sugar Rush', 'Energetic'], ['Glass Houses', 'Sad'], ['Midnight Message', 'Romantic']]],
  ['K.Vortex', 'Concrete Kingdom', 'Hip-Hop', [['City Lights Freestyle', 'Energetic'], ['Cold Cash Flow', 'Energetic'], ['Rooftop Cypher', 'Happy']]],
  ['Dre Monroe', 'Hustle Season', 'Hip-Hop', [['Hustle Season', 'Energetic'], ['Block Symphony', 'Focus'], ['Late Rent Blues', 'Sad']]],
  ['Pulse Theory', 'Voltage', 'Electronic', [['Voltage', 'Energetic'], ['Hyperdrive', 'Energetic'], ['Afterglow', 'Chill']]],
  ['Aurora Grid', 'Northern Signal', 'Electronic', [['Northern Signal', 'Focus'], ['Prism Shift', 'Energetic'], ['Satellite Dreams', 'Chill']]],
  ['Sleepy Fox', 'Rainy Window', 'Lo-Fi', [['Rainy Window', 'Chill'], ['Coffee & Notes', 'Focus'], ['Late Night Study', 'Focus']]],
  ['Cloudtape', 'Warm Static', 'Lo-Fi', [['Sunday Pages', 'Chill'], ['Warm Static', 'Focus'], ['Tram Ride Home', 'Chill']]],
  ['The Iron Echoes', 'Broken Amplifier', 'Rock', [['Thunder Road Rebel', 'Energetic'], ['Broken Amplifier', 'Energetic'], ['Wildfire', 'Energetic']]],
  ['Velvet Riot', 'Shatterproof', 'Rock', [['Concrete Bloom', 'Sad'], ['Shatterproof', 'Energetic'], ['Echo Chamber', 'Focus']]],
  ['Paper Lanterns', 'Small Town Summer', 'Indie', [['Small Town Summer', 'Happy'], ['Polaroid', 'Romantic'], ['Ocean Letters', 'Sad']]],
  ['Juniper Vale', 'Wanderlust', 'Indie', [['Wanderlust', 'Happy'], ['Meadow Light', 'Chill'], ['Kite Strings', 'Happy']]],
  ['The Blue Hour Trio', 'Smoky Avenue', 'Jazz', [['Smoky Avenue', 'Chill'], ['Velvet Saxophone', 'Romantic'], ['Moonlit Martini', 'Chill']]],
  ['Ivy Marlowe', 'Autumn in Lisbon', 'Jazz', [['Autumn in Lisbon', 'Romantic'], ['Slow Dance Waltz', 'Romantic'], ['Rain on Brass', 'Focus']]],
  ['Sienna Blu', 'Slow Burn', 'R&B', [['Silk Sheets', 'Romantic'], ['Slow Burn', 'Romantic'], ['Honey Voice', 'Chill']]],
  ['Marcus Vale', 'Late Night Calls', 'R&B', [['Late Night Calls', 'Sad'], ['Velvet Touch', 'Romantic'], ['Gold Chain Heart', 'Happy']]],
  ['Aurelia String Quartet', 'Nocturnes', 'Classical', [['Nocturne in Blue', 'Focus'], ['Allegro for Spring', 'Happy'], ['Requiem for the Sea', 'Sad']]],
  ['Lucien Moreau', 'Piano Études', 'Classical', [['Piano Étude No. 3', 'Focus'], ['Moonlight Reverie', 'Chill'], ['Clockwork Sonata', 'Focus']]],
  ['Wren & Willow', 'Porchlight', 'Acoustic', [['Campfire Stories', 'Happy'], ['Home Again', 'Chill'], ['Porchlight', 'Romantic']]],
  ['Eli Harper', 'Northbound', 'Acoustic', [['Simple Things', 'Chill'], ['Northbound Train', 'Sad'], ['Paper Boats', 'Happy']]],
  ['Arjun Sky', 'Monsoon Diaries', 'Desi', [['Monsoon Melody', 'Romantic'], ['Chai & Chill', 'Chill'], ['Mumbai Nights', 'Energetic']]],
  ['Kavya Rao', 'Saawan', 'Desi', [['Saawan Breeze', 'Romantic'], ['Jaipur Sunset', 'Happy'], ['Dhol Drop', 'Energetic'], ['Bangalore Rain', 'Chill']]],
];

// Small deterministic random generator so every seed produces the same data
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildTracks() {
  const rand = mulberry32(42);
  const tracks = [];
  CATALOGUE.forEach(([artist, album, genre, songs]) => {
    const g = GENRES[genre];
    const year = 2016 + Math.floor(rand() * 10);
    songs.forEach(([title, mood], i) => {
      tracks.push({
        title,
        artist,
        album,
        genre,
        mood,
        year,
        bpm: g.bpm + Math.round((rand() - 0.5) * 16),
        duration: 140 + Math.floor(rand() * 150),
        plays: Math.floor(Math.pow(rand(), 2) * 2_400_000) + 3_000,
        colors: g.palettes[(i + Math.floor(rand() * 3)) % g.palettes.length],
      });
    });
  });
  return tracks;
}

module.exports = { GENRES, CATALOGUE, buildTracks, mulberry32 };
