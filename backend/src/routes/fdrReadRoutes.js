const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken } = require('../middleware/authMiddleware');

// GET FDR logs by drone ID
router.get('/drone/:id', authenticateToken, async (req, res) => {
  try {
    const droneId = req.params.id;

    const result = await pool.query(
      `SELECT *
       FROM fdr_logs
       WHERE drone_id = $1
       ORDER BY flight_start DESC`,
      [droneId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('FDR fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch FDR logs' });
  }
});

module.exports = router;
