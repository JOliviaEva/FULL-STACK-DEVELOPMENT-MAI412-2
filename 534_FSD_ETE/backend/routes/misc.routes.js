const router = require('express').Router();
const rec = require('../controllers/recommendation.controller');
const analytics = require('../controllers/analytics.controller');

router.get('/recommendations', rec.list);
router.get('/analytics/overview', analytics.overview);

module.exports = router;
