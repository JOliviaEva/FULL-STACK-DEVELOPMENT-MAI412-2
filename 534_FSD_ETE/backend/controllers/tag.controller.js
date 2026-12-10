const Tag = require('../models/Tag');
const Playlist = require('../models/Playlist');
const Folder = require('../models/Folder');
const ApiError = require('../utils/ApiError');
const { check, required, maxLen, optionalHex, assertId } = require('../utils/validate');
const { randomTagColor } = require('../utils/colors');

// GET /api/tags - with usage counts (aggregation)
exports.list = async (req, res) => {
  const [tags, counts] = await Promise.all([
    Tag.find({ user: req.user._id }).sort({ name: 1 }).lean(),
    Playlist.aggregate([{ $match: { user: req.user._id } }, { $unwind: '$tags' }, { $group: { _id: '$tags', count: { $sum: 1 } } }]),
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json({ success: true, data: tags.map((t) => ({ ...t, playlistCount: map[String(t._id)] || 0 })) });
};

// POST /api/tags  { name, color }
exports.create = async (req, res) => {
  check(req.body, {
    name: [[required, 'Tag name is required'], [maxLen(24), 'Tag must be 24 characters or less']],
    color: [[optionalHex, 'Invalid color']],
  });
  const name = req.body.name.trim().replace(/^#/, '');
  const exists = await Tag.findOne({ user: req.user._id, name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
  if (exists) throw new ApiError(409, `You already have a #${exists.name} tag`);
  const tag = await Tag.create({ user: req.user._id, name, color: req.body.color || randomTagColor() });
  res.status(201).json({ success: true, message: `Tag #${tag.name} created`, data: { ...tag.toObject(), playlistCount: 0 } });
};

// PUT /api/tags/:id
exports.update = async (req, res) => {
  assertId(req.params.id, 'tag id');
  check(req.body, {
    name: [[(v) => v === undefined || required(v), 'Tag name cannot be empty'], [maxLen(24), 'Tag must be 24 characters or less']],
    color: [[optionalHex, 'Invalid color']],
  });
  const tag = await Tag.findOne({ _id: req.params.id, user: req.user._id });
  if (!tag) throw new ApiError(404, 'Tag not found');
  if (req.body.name !== undefined) tag.name = req.body.name.trim().replace(/^#/, '');
  if (req.body.color) tag.color = req.body.color;
  await tag.save();
  res.json({ success: true, message: 'Tag updated', data: tag });
};

// DELETE /api/tags/:id - also removes it from playlists and deletes smart folders that used it
exports.remove = async (req, res) => {
  assertId(req.params.id, 'tag id');
  const tag = await Tag.findOne({ _id: req.params.id, user: req.user._id });
  if (!tag) throw new ApiError(404, 'Tag not found');
  const [, folders] = await Promise.all([
    Playlist.updateMany({ user: req.user._id }, { $pull: { tags: tag._id } }),
    Folder.deleteMany({ user: req.user._id, isSmart: true, 'rule.tag': tag._id }),
    tag.deleteOne(),
  ]);
  const extra = folders.deletedCount ? ` and ${folders.deletedCount} smart folder${folders.deletedCount > 1 ? 's' : ''}` : '';
  res.json({ success: true, message: `Deleted #${tag.name}${extra}` });
};
