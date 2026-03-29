const express = require('express');
const router = express.Router();
const pool = require('../db');
const crypto = require('crypto');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

/*
  POST /api/drone-config
  Assign Firmware & Config to Drone
*/
router.post('/', authenticateToken, authorizeRoles('superadmin'), async (req, res) => {
  const { drone_id, firmware_id, parameters_json } = req.body;

  if (!drone_id || !firmware_id) {
    return res.status(400).json({
      error: 'drone_id and firmware_id are required'
    });
  }

  try {
    const configString = JSON.stringify(parameters_json || {});
    const config_hash = crypto
      .createHash('sha256')
      .update(configString)
      .digest('hex');

    const result = await pool.query(
      `INSERT INTO drone_config 
       (drone_id, firmware_id, config_hash, parameters_json)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [drone_id, firmware_id, config_hash, parameters_json || {}]
    );

    res.status(201).json({
      message: 'Firmware assigned to drone successfully',
      config: result.rows[0]
    });

  } catch (err) {
    console.error('Drone Config Error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
