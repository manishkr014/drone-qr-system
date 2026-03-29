const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

/*
GET ALL PERMISSIONS
*/
router.get(
  '/',
  authenticateToken,
  authorizeRoles('superadmin', 'quality_manager'),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT * FROM flight_permissions ORDER BY created_at DESC`
      );
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

/*
APPROVE PERMISSION
Only if status = pending
*/
router.put(
  '/:id/approve',
  authenticateToken,
  authorizeRoles('superadmin', 'quality_manager'),
  async (req, res) => {
    const { id } = req.params;

    try {
      const result = await pool.query(
        `UPDATE flight_permissions
         SET status = 'approved',
             approved_by = $1,
             approved_at = CURRENT_TIMESTAMP
         WHERE id = $2 AND status = 'pending'
         RETURNING *`,
        [req.user.id, id]
      );

      if (result.rows.length === 0) {
        return res.status(400).json({ error: 'Permission must be pending to approve' });
      }

      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

/*
REJECT PERMISSION
*/
router.put(
  '/:id/reject',
  authenticateToken,
  authorizeRoles('superadmin', 'quality_manager'),
  async (req, res) => {
    const { id } = req.params;
    const { rejected_reason } = req.body;

    try {
      const result = await pool.query(
        `UPDATE flight_permissions
         SET status = 'rejected',
             rejected_reason = $1
         WHERE id = $2 AND status = 'pending'
         RETURNING *`,
        [rejected_reason, id]
      );

      if (result.rows.length === 0) {
        return res.status(400).json({ error: 'Permission must be pending to reject' });
      }

      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

/*
ACTIVATE PERMISSION
Only if status = approved
*/
router.put(
  '/:id/activate',
  authenticateToken,
  authorizeRoles('superadmin', 'quality_manager'),
  async (req, res) => {
    const { id } = req.params;

    try {
      const result = await pool.query(
        `UPDATE flight_permissions
         SET status = 'active'
         WHERE id = $1 AND status = 'approved'
         RETURNING *`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(400).json({ error: 'Permission must be approved before activation' });
      }

      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

/*
GET PERMISSIONS FOR A DRONE
*/
router.get(
  '/drone/:drone_id',
  authenticateToken,
  authorizeRoles('superadmin', 'quality_manager'),
  async (req, res) => {
    const { drone_id } = req.params;

    try {
      const result = await pool.query(
        `SELECT * FROM flight_permissions
         WHERE drone_id = $1
         ORDER BY valid_from DESC`,
        [drone_id]
      );

      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

module.exports = router;
