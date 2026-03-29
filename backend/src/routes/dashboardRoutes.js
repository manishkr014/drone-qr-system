/**
 * Dashboard Routes
 * Analytics and metrics endpoints for the UAV compliance system
 */

const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { getAnalytics, getComplianceMetrics } = require('../controllers/dashboardController');

/*
  ============================================
  GET /api/dashboard/analytics
  Get Dashboard Analytics
  ============================================
*/
router.get('/analytics', authenticateToken, getAnalytics);

/*
  ============================================
  GET /api/dashboard/compliance
  Get Compliance Metrics
  ============================================
*/
router.get('/compliance', 
  authenticateToken, 
  requireRole(['superadmin', 'compliance_manager', 'auditor']),
  getComplianceMetrics
);

module.exports = router;
