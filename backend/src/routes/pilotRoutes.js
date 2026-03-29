const express = require('express');
const router = express.Router();
const { getPilots, createPilot } = require('../controllers/pilotController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/pilots', authenticateToken, getPilots);
router.post('/pilots', authenticateToken, authorizeRoles('superadmin', 'compliance_manager'), createPilot);

module.exports = router;
