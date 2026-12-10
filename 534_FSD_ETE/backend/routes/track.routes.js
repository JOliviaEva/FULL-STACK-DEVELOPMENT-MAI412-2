const router = require('express').Router();
const c = require('../controllers/track.controller');

router.get('/', c.list);
router.get('/meta', c.meta);
router.get('/:id', c.getOne);
router.post('/:id/play', c.play);

module.exports = router;
