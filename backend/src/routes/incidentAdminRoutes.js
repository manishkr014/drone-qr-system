const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

/*
GET ALL INCIDENTS (Admin)
*/
router.get(
  '/',
  authenticateToken,
  authorizeRoles('superadmin', 'quality_manager'),
  async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT * FROM incidents ORDER BY created_at DESC`
      );
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

/*
ASSIGN INVESTIGATOR
Only allowed if status = open
*/
router.put(
  '/:id/assign',
  authenticateToken,
  authorizeRoles('superadmin', 'quality_manager'),
  async (req, res) => {
    const { id } = req.params;

    try {
      const result = await pool.query(
        `UPDATE incidents
         SET investigator_id = $1,
             status = 'under_investigation'
         WHERE id = $2 AND status = 'open'
         RETURNING *`,
        [req.user.id, id]
      );

      if (result.rows.length === 0) {
        return res.status(400).json({
          error: 'Incident must be in OPEN state to assign'
        });
      }

      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

/*
RESOLVE INCIDENT
Only allowed if status = under_investigation
*/
router.put(
  '/:id/resolve',
  authenticateToken,
  authorizeRoles('superadmin', 'quality_manager'),
  async (req, res) => {
    const { id } = req.params;
    const { resolution_notes, root_cause, corrective_action } = req.body;

    try {
      const result = await pool.query(
        `UPDATE incidents
         SET resolution_notes = $1,
             root_cause = $2,
             corrective_action = $3,
             status = 'resolved',
             resolved_at = CURRENT_TIMESTAMP
         WHERE id = $4 AND status = 'under_investigation'
         RETURNING *`,
        [resolution_notes, root_cause, corrective_action, id]
      );

      if (result.rows.length === 0) {
        return res.status(400).json({
          error: 'Incident must be under investigation to resolve'
        });
      }

      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

/*
CLOSE INCIDENT
Only allowed if status = resolved
*/
router.put(
  '/:id/close',
  authenticateToken,
  authorizeRoles('superadmin', 'quality_manager'),
  async (req, res) => {
    const { id } = req.params;

    try {
      const result = await pool.query(
        `UPDATE incidents
         SET status = 'closed',
             closed_at = CURRENT_TIMESTAMP
         WHERE id = $1 AND status = 'resolved'
         RETURNING *`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(400).json({
          error: 'Incident must be resolved before closing'
        });
      }

      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

module.exports = router;
