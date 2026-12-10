const router = require('express').Router();
const c = require('../controllers/feedback.controller');

router.route('/').get(c.list).post(c.set);
router.get('/liked', c.liked);
router.delete('/:trackId', c.remove);

module.exports = router;
