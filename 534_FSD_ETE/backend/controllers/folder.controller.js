const Folder = require('../models/Folder');
const Playlist = require('../models/Playlist');
const Tag = require('../models/Tag');
const ApiError = require('../utils/ApiError');
const { check, required, maxLen, optionalHex, assertId } = require('../utils/validate');
const { findSummaries } = require('./playlist.controller');

// Smart folders match on tag, manual folders on playlist.folder
const contentFilter = (folder, userId) =>
  folder.isSmart ? { user: userId, tags: folder.rule.tag?._id || folder.rule.tag } : { user: userId, folder: folder._id };

async function ownFolder(id, userId) {
  assertId(id, 'folder id');
  const folder = await Folder.findOne({ _id: id, user: userId }).populate('rule.tag', 'name color');
  if (!folder) throw new ApiError(404, 'Folder not found');
  return folder;
}

// GET /api/folders
exports.list = async (req, res) => {
  const folders = await Folder.find({ user: req.user._id }).populate('rule.tag', 'name color').sort({ isSmart: 1, name: 1 }).lean();
  const withCounts = await Promise.all(
    folders.map(async (f) => ({ ...f, playlistCount: await Playlist.countDocuments(contentFilter(f, req.user._id)) }))
  );
  res.json({ success: true, data: withCounts });
};

// GET /api/folders/:id
exports.getOne = async (req, res) => {
  const folder = await ownFolder(req.params.id, req.user._id);
  const playlists = await findSummaries(contentFilter(folder, req.user._id), req.query.sort);
  res.json({ success: true, data: { folder, playlists } });
};

// POST /api/folders  { name, color, isSmart, tagId }
exports.create = async (req, res) => {
  const { name, color, isSmart = false, tagId } = req.body;
  check(req.body, {
    name: [[required, 'Folder name is required'], [maxLen(40), 'Name must be 40 characters or less']],
    color: [[optionalHex, 'Invalid color']],
  });
  if (isSmart) {
    assertId(tagId, 'tag');
    const tag = await Tag.findOne({ _id: tagId, user: req.user._id });
    if (!tag) throw new ApiError(400, 'Choose a tag for this smart folder');
  }
  const folder = await Folder.create({
    user: req.user._id,
    name: name.trim(),
    color: color || '#1ed760',
    isSmart: Boolean(isSmart),
    rule: { tag: isSmart ? tagId : null },
  });
  res.status(201).json({ success: true, message: `${isSmart ? 'Smart folder' : 'Folder'} "${folder.name}" created`, data: folder });
};

// PUT /api/folders/:id
exports.update = async (req, res) => {
  const folder = await ownFolder(req.params.id, req.user._id);
  check(req.body, {
    name: [[(v) => v === undefined || required(v), 'Folder name cannot be empty'], [maxLen(40), 'Name must be 40 characters or less']],
    color: [[optionalHex, 'Invalid color']],
  });
  const { name, color, tagId } = req.body;
  if (name !== undefined) folder.name = name.trim();
  if (color) folder.color = color;
  if (folder.isSmart && tagId) {
    assertId(tagId, 'tag');
    const tag = await Tag.findOne({ _id: tagId, user: req.user._id });
    if (!tag) throw new ApiError(400, 'Tag not found');
    folder.rule.tag = tag._id;
  }
  await folder.save();
  res.json({ success: true, message: 'Folder updated', data: folder });
};

// DELETE /api/folders/:id - playlists stay in the library, they just leave the folder
exports.remove = async (req, res) => {
  const folder = await ownFolder(req.params.id, req.user._id);
  if (!folder.isSmart) await Playlist.updateMany({ user: req.user._id, folder: folder._id }, { folder: null });
  await folder.deleteOne();
  res.json({ success: true, message: `Deleted folder "${folder.name}". Your playlists are still in your library.` });
};
