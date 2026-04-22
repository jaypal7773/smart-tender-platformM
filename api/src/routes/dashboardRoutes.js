const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
    getDashboardStats,
    getTenderAnalytics,
    getPerformanceMetrics,
    getNotifications
} = require('../controllers/dashboardController');

// All dashboard routes require authentication
router.use(protect);

router.get('/stats', getDashboardStats);
router.get('/tender-analytics', getTenderAnalytics);
router.get('/performance', getPerformanceMetrics);
router.get('/notifications', getNotifications);

module.exports = router;