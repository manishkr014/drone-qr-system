const express = require('express');
const router = express.Router();
const pool = require('../db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../../uploads/permissions');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

/*
  ============================================
  POST /api/permissions
  Upload DGCA Permission
  ============================================
*/
router.post('/', authenticateToken, authorizeRoles('superadmin'), upload.single('document'), async (req, res) => {
  const { drone_id, permission_reference, valid_from, valid_until } = req.body;

  if (!drone_id || !permission_reference || !valid_from || !valid_until) {
    return res.status(400).json({
      error: 'All fields are required'
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO flight_permissions 
       (drone_id, permission_reference, valid_from, valid_until, document_path, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING *`,
      [
        drone_id,
        permission_reference,
        valid_from,
        valid_until,
        req.file ? req.file.path : null
      ]
    );

    res.status(201).json({
      message: 'Permission uploaded successfully',
      permission: result.rows[0]
    });

  } catch (err) {
    console.error('Permission Upload Error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

/*
  ============================================
  GET /api/permissions/:drone_id
  Fetch permissions for drone
  ============================================
*/
router.get('/:drone_id', authenticateToken, async (req, res) => {
  const { drone_id } = req.params;

  try {
    const result = await pool.query(
      `SELECT * FROM flight_permissions
       WHERE drone_id = $1
       ORDER BY valid_until DESC`,
      [drone_id]
    );

    res.json(result.rows);

  } catch (err) {
    console.error('Fetch Permission Error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
