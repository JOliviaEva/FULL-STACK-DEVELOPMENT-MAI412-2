const mongoose = require('mongoose');

// Manual folder: playlists are moved into it (playlist.folder = folder._id)
// Smart folder:  automatically contains every playlist that has rule.tag
const folderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Folder name is required'], trim: true, maxlength: 40 },
    color: { type: String, default: '#1ed760' },
    isSmart: { type: Boolean, default: false },
    rule: {
      tag: { type: mongoose.Schema.Types.ObjectId, ref: 'Tag', default: null },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Folder', folderSchema);
