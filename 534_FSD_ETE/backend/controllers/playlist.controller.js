const Playlist = require('../models/Playlist');
const Track = require('../models/Track');
const Tag = require('../models/Tag');
const Folder = require('../models/Folder');
const ApiError = require('../utils/ApiError');
const { check, required, maxLen, optionalHex, assertId, isId } = require('../utils/validate');
const { randomPalette } = require('../utils/colors');

// Shape used for cards / lists (no full track data)
function summarize(p) {
  const tracks = (p.tracks || []).filter((t) => t.track);
  return {
    _id: p._id,
    name: p.name,
    description: p.description,
    colors: p.colors,
    tags: p.tags,
    folder: p.folder,
    isPinned: p.isPinned,
    excludedFromTaste: p.excludedFromTaste,
    trackCount: tracks.length,
    totalDuration: tracks.reduce((s, t) => s + (t.track.duration || 0), 0),
    coverColors: tracks.slice(0, 4).map((t) => t.track.colors),
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

const SORTERS = {
  recent: (a, b) => b.createdAt - a.createdAt,
  updated: (a, b) => b.updatedAt - a.updatedAt,
  name: (a, b) => a.name.localeCompare(b.name),
  tracks: (a, b) => b.trackCount - a.trackCount,
};

// Builds a Mongo filter from library query params (also used by folders)
function buildFilter(userId, { q, tag, folder, pinned, excluded }) {
  const filter = { user: userId };
  if (q && q.trim()) filter.name = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  if (tag && isId(tag)) filter.tags = tag;
  if (folder === 'none') filter.folder = null;
  else if (folder && isId(folder)) filter.folder = folder;
  if (pinned === 'true') filter.isPinned = true;
  if (excluded === 'true') filter.excludedFromTaste = true;
  return filter;
}

async function findSummaries(filter, sort = 'recent') {
  const docs = await Playlist.find(filter)
    .populate('tracks.track', 'duration colors')
    .populate('tags', 'name color')
    .populate('folder', 'name color')
    .lean();
  const list = docs.map(summarize);
  list.sort((a, b) => (b.isPinned - a.isPinned) || (SORTERS[sort] || SORTERS.recent)(a, b));
  return list;
}

async function ownPlaylist(id, userId) {
  assertId(id, 'playlist id');
  const playlist = await Playlist.findOne({ _id: id, user: userId });
  if (!playlist) throw new ApiError(404, 'Playlist not found');
  return playlist;
}

// Makes sure tag / folder ids belong to this user
async function validateRefs(userId, { tags, folder }) {
  if (tags !== undefined) {
    if (!Array.isArray(tags) || !tags.every(isId)) throw new ApiError(400, 'tags must be an array of ids');
    const count = await Tag.countDocuments({ _id: { $in: tags }, user: userId });
    if (count !== new Set(tags.map(String)).size) throw new ApiError(400, 'One or more tags were not found');
  }
  if (folder) {
    if (!isId(folder)) throw new ApiError(400, 'Invalid folder id');
    const f = await Folder.findOne({ _id: folder, user: userId });
    if (!f) throw new ApiError(400, 'Folder not found');
    if (f.isSmart) throw new ApiError(400, 'Smart folders fill themselves using tags; you cannot move playlists into them');
  }
}

exports.summarize = summarize;
exports.findSummaries = findSummaries;

// GET /api/playlists?q=&tag=&folder=&pinned=&excluded=&sort=
exports.list = async (req, res) => {
  const list = await findSummaries(buildFilter(req.user._id, req.query), req.query.sort);
  res.json({ success: true, data: list });
};

// GET /api/playlists/:id
exports.getOne = async (req, res) => {
  assertId(req.params.id, 'playlist id');
  const playlist = await Playlist.findOne({ _id: req.params.id, user: req.user._id })
    .populate('tracks.track')
    .populate('tags', 'name color')
    .populate('folder', 'name color isSmart')
    .lean();
  if (!playlist) throw new ApiError(404, 'Playlist not found');
  playlist.tracks = playlist.tracks.filter((t) => t.track);
  playlist.totalDuration = playlist.tracks.reduce((s, t) => s + t.track.duration, 0);
  res.json({ success: true, data: playlist });
};

// POST /api/playlists
exports.create = async (req, res) => {
  const { name, description = '', tags = [], folder = null, trackIds = [] } = req.body;
  check(req.body, {
    name: [[required, 'Playlist name is required'], [maxLen(60), 'Name must be 60 characters or less']],
    description: [[maxLen(300), 'Description must be 300 characters or less']],
  });
  await validateRefs(req.user._id, { tags, folder });

  const validTracks = trackIds.length ? await Track.find({ _id: { $in: trackIds.filter(isId) } }).select('_id') : [];
  const playlist = await Playlist.create({
    user: req.user._id,
    name: name.trim(),
    description: description.trim(),
    colors: randomPalette(),
    tags,
    folder: folder || null,
    tracks: validTracks.map((t) => ({ track: t._id })),
  });

  res.status(201).json({ success: true, message: `Created "${playlist.name}"`, data: playlist });
};

// PUT / PATCH /api/playlists/:id - update any allowed field
exports.update = async (req, res) => {
  const playlist = await ownPlaylist(req.params.id, req.user._id);
  check(req.body, {
    name: [[(v) => v === undefined || required(v), 'Playlist name cannot be empty'], [maxLen(60), 'Name must be 60 characters or less']],
    description: [[maxLen(300), 'Description must be 300 characters or less']],
    color: [[optionalHex, 'Color must be a hex value like #1ed760']],
  });
  await validateRefs(req.user._id, req.body);

  const { name, description, tags, folder, isPinned, excludedFromTaste, color } = req.body;
  if (name !== undefined) playlist.name = name.trim();
  if (description !== undefined) playlist.description = description.trim();
  if (tags !== undefined) playlist.tags = tags;
  if (folder !== undefined) playlist.folder = folder || null;
  if (isPinned !== undefined) playlist.isPinned = Boolean(isPinned);
  if (excludedFromTaste !== undefined) playlist.excludedFromTaste = Boolean(excludedFromTaste);
  if (color) playlist.colors = [color, '#121212'];
  await playlist.save();

  let message = 'Playlist updated';
  if (isPinned !== undefined) message = playlist.isPinned ? 'Pinned to the top of your library' : 'Unpinned';
  if (excludedFromTaste !== undefined) {
    message = playlist.excludedFromTaste
      ? 'Excluded from your taste profile'
      : 'Included in your taste profile again';
  }
  res.json({ success: true, message, data: playlist });
};

// DELETE /api/playlists/:id
exports.remove = async (req, res) => {
  const playlist = await ownPlaylist(req.params.id, req.user._id);
  await playlist.deleteOne();
  res.json({ success: true, message: `Deleted "${playlist.name}"` });
};

// POST /api/playlists/:id/tracks  { trackId }
exports.addTrack = async (req, res) => {
  const playlist = await ownPlaylist(req.params.id, req.user._id);
  const { trackId } = req.body;
  assertId(trackId, 'track id');
  const track = await Track.findById(trackId);
  if (!track) throw new ApiError(404, 'Track not found');
  if (playlist.tracks.some((t) => String(t.track) === String(trackId))) {
    throw new ApiError(409, `"${track.title}" is already in ${playlist.name}`);
  }
  playlist.tracks.push({ track: trackId });
  await playlist.save();
  res.status(201).json({ success: true, message: `Added to ${playlist.name}`, data: { trackCount: playlist.tracks.length } });
};

// DELETE /api/playlists/:id/tracks/:trackId
exports.removeTrack = async (req, res) => {
  const playlist = await ownPlaylist(req.params.id, req.user._id);
  const before = playlist.tracks.length;
  playlist.tracks = playlist.tracks.filter((t) => String(t.track) !== req.params.trackId);
  if (playlist.tracks.length === before) throw new ApiError(404, 'Track is not in this playlist');
  await playlist.save();
  res.json({ success: true, message: `Removed from ${playlist.name}`, data: { trackCount: playlist.tracks.length } });
};

// PATCH /api/playlists/bulk  { ids:[], action, folderId?, tagId? }
// Smart Library bulk actions: move | tag | untag | pin | unpin | exclude | include | delete
exports.bulk = async (req, res) => {
  const { ids, action, folderId = null, tagId } = req.body;
  if (!Array.isArray(ids) || ids.length === 0 || !ids.every(isId)) {
    throw new ApiError(400, 'Select at least one playlist');
  }
  const filter = { _id: { $in: ids }, user: req.user._id };
  const n = ids.length;
  const plural = `${n} playlist${n > 1 ? 's' : ''}`;
  let result;
  let message;

  switch (action) {
    case 'move': {
      await validateRefs(req.user._id, { folder: folderId });
      result = await Playlist.updateMany(filter, { folder: folderId || null });
      const f = folderId ? await Folder.findById(folderId) : null;
      message = f ? `Moved ${plural} to ${f.name}` : `Removed ${plural} from folders`;
      break;
    }
    case 'tag':
    case 'untag': {
      assertId(tagId, 'tag id');
      const tag = await Tag.findOne({ _id: tagId, user: req.user._id });
      if (!tag) throw new ApiError(404, 'Tag not found');
      const op = action === 'tag' ? { $addToSet: { tags: tag._id } } : { $pull: { tags: tag._id } };
      result = await Playlist.updateMany(filter, op);
      message = action === 'tag' ? `Tagged ${plural} with #${tag.name}` : `Removed #${tag.name} from ${plural}`;
      break;
    }
    case 'pin':
    case 'unpin':
      result = await Playlist.updateMany(filter, { isPinned: action === 'pin' });
      message = `${action === 'pin' ? 'Pinned' : 'Unpinned'} ${plural}`;
      break;
    case 'exclude':
    case 'include':
      result = await Playlist.updateMany(filter, { excludedFromTaste: action === 'exclude' });
      message = action === 'exclude' ? `Excluded ${plural} from your taste profile` : `Included ${plural} in your taste profile`;
      break;
    case 'delete':
      result = await Playlist.deleteMany(filter);
      message = `Deleted ${plural}`;
      break;
    default:
      throw new ApiError(400, 'Unknown bulk action');
  }

  res.json({ success: true, message, data: { matched: result.matchedCount ?? result.deletedCount, modified: result.modifiedCount ?? result.deletedCount } });
};
