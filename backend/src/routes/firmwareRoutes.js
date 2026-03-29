const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

/*
  POST /api/firmware
  Create New Firmware Version
*/
router.post('/', authenticateToken, authorizeRoles('superadmin'), async (req, res) => {
  const { version, hash_signature, release_date } = req.body;

  if (!version || !hash_signature) {
    return res.status(400).json({
      error: 'version and hash_signature are required'
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO firmware (version, hash_signature, release_date)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [version, hash_signature, release_date || null]
    );

    res.status(201).json({
      message: 'Firmware created successfully',
      firmware: result.rows[0]
    });

  } catch (err) {
    console.error('Firmware Creation Error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

/*
  GET /api/firmware
  Fetch All Firmware Versions
*/
router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM firmware
       ORDER BY created_at DESC`
    );

    res.json(result.rows);

  } catch (err) {
    console.error('Fetch Firmware Error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
