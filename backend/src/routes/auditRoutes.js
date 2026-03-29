const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { getAuditLogs } = require('../controllers/auditController');

/*
  ============================================
  GET /api/audit-logs
  Fetch Audit Logs (Protected)
  Query params: page, limit, action, username
  ============================================
*/
router.get('/audit-logs', authenticateToken, requireRole(['superadmin', 'auditor']), getAuditLogs);

module.exports = router;
