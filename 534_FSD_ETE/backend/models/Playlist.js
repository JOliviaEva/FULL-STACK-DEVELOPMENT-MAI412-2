const mongoose = require('mongoose');

const playlistTrackSchema = new mongoose.Schema(
  {
    track: { type: mongoose.Schema.Types.ObjectId, ref: 'Track', required: true },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const playlistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Playlist name is required'], trim: true, maxlength: 60 },
    description: { type: String, trim: true, maxlength: 300, default: '' },
    colors: { type: [String], default: ['#5038a0', '#121212'] },
    tracks: { type: [playlistTrackSchema], default: [] },
    tags: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tag' }],
    folder: { type: mongoose.Schema.Types.ObjectId, ref: 'Folder', default: null },
    isPinned: { type: Boolean, default: false },
    // Smart Library enhancement: keep this playlist out of the taste profile
    excludedFromTaste: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Playlist', playlistSchema);
