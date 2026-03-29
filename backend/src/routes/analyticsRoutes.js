const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/authMiddleware');
const { getDashboardStats, getFDRStats, getDroneAnalytics } = require('../controllers/analyticsController');

/**
 * GET /api/analytics/
 * Get dashboard statistics
 * Protected route - requires authentication
 */
router.get('/', authenticateToken, getDashboardStats);

/**
 * GET /api/analytics/fdr-stats
 * Get FDR flight data and anomaly statistics
 * Protected route - requires authentication
 */
router.get('/fdr-stats', authenticateToken, getFDRStats);

/**
 * GET /api/analytics/drone/:id
 * Get advanced analytics for a specific drone
 * Protected route - requires authentication
 */
router.get('/drone/:id', authenticateToken, getDroneAnalytics);

module.exports = router;
