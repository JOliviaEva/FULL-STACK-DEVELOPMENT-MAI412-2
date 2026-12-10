const router = require('express').Router();
const c = require('../controllers/public.controller');

router.get('/trending', c.trending);
router.get('/stats', c.stats);

module.exports = router;
