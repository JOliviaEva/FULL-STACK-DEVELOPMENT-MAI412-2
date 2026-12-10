const router = require('express').Router();
const c = require('../controllers/playlist.controller');

router.route('/').get(c.list).post(c.create);
router.patch('/bulk', c.bulk); // must come before /:id
router.route('/:id').get(c.getOne).put(c.update).patch(c.update).delete(c.remove);
router.post('/:id/tracks', c.addTrack);
router.delete('/:id/tracks/:trackId', c.removeTrack);

module.exports = router;
