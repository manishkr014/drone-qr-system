const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');
const { 
  createDrone,
  getDrones, 
  assignPilot, 
  downloadQr, 
  softDeleteDrone, 
  verifyCompliance 
} = require('../controllers/droneController');

/*
  ============================================
  POST /api/drones
  Create New Drone (Manufacturing Workflow)
  Route: /drones
  Method: POST
  Access: superadmin, compliance_manager
  ============================================
*/
router.post('/drones', 
  authenticateToken, 
  authorizeRoles('superadmin', 'compliance_manager'),
  createDrone
);

/*
  ============================================
  GET /api/drones
  Fetch All Active Drones (Protected)
  Query params: page, limit, search, compliance_status
  ============================================
*/
router.get('/drones', authenticateToken, getDrones);

/*
  ============================================
  DELETE /api/drones/:id
  Soft Delete Drone
  ============================================
*/
router.delete('/drones/:id', authenticateToken, authorizeRoles('superadmin'), async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `UPDATE drones
       SET is_deleted = TRUE,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING id`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    res.json({ message: 'Drone soft deleted successfully' });

  } catch (err) {
    console.error('Delete Drone Error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

/*
  ============================================
  PUT /api/drones/:id/verify
  Verify Drone Compliance (Admin Only)
  ============================================
*/
router.put('/drones/:id/verify', authenticateToken, authorizeRoles('superadmin', 'compliance_manager'), verifyCompliance);

/*
  ============================================
  PUT /api/drones/:id/assign-pilot
  Assign Pilot to Drone
  ============================================
*/
router.put('/drones/:id/assign-pilot', authenticateToken, authorizeRoles('superadmin', 'compliance_manager'), assignPilot);

/*
  ============================================
  GET /api/drones/:id/qr
  Download QR Code for Drone
  ============================================
*/
router.get('/drones/:id/qr', authenticateToken, downloadQr);

/*
  ============================================
  PUT /api/drones/:id/delete
  Soft Delete Drone
  ============================================
*/
router.put('/drones/:id/delete', authenticateToken, authorizeRoles('superadmin'), softDeleteDrone);

module.exports = router;
