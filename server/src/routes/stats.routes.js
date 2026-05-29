const express = require('express');
const router = express.Router();
const { getOverallStats, getHeatmap, getCategoryBreakdown, getWeeklyProgress } = require('../controllers/stats.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);

router.get('/overview', getOverallStats);
router.get('/heatmap', getHeatmap);
router.get('/categories', getCategoryBreakdown);
router.get('/weekly', getWeeklyProgress);

module.exports = router;
