const pool = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'supersecretkey';

/**
 * Login Controller
 * 
 * Authenticates user with username and password.
 * Returns JWT token if credentials are valid and user is active.
 * 
 * Request body:
 * {
 *   "username": string,
 *   "password": string
 * }
 * 
 * Response (200):
 * {
 *   "message": "Login successful",
 *   "token": "JWT_TOKEN",
 *   "username": "admin",
 *   "role_id": 1
 * }
 * 
 * Error Responses:
 * - 401: Invalid credentials (user not found or password mismatch)
 * - 403: User account inactive
 * - 400: Missing username or password
 * - 500: Server error
 */
exports.login = async (req, res) => {
  const { username, password } = req.body;

  // Input validation
  if (!username || !password) {
    return res.status(400).json({ 
      error: 'Username and password are required' 
    });
  }

  try {
    // Query user with role information
    // Only queries active, non-deleted users
    const result = await pool.query(
      `SELECT 
        u.id, 
        u.username, 
        u.password_hash, 
        u.role_id,
        u.is_active,
        r.name as role
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.id
       WHERE u.username = $1 AND u.is_deleted = FALSE`,
      [username]
    );

    // User not found
    if (result.rows.length === 0) {
      return res.status(401).json({ 
        error: 'Invalid credentials' 
      });
    }

    const user = result.rows[0];

    // Check if user account is active
    if (!user.is_active) {
      return res.status(403).json({ 
        error: 'User account is inactive' 
      });
    }

    // Verify password using bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({ 
        error: 'Invalid credentials' 
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.id, 
        username: user.username, 
        role_id: user.role_id,
        role: user.role 
      },
      SECRET,
      { expiresIn: '2h' }
    );

    // Return successful response
    res.status(200).json({
      message: 'Login successful',
      token,
      username: user.username,
      role_id: user.role_id,
      role: user.role
    });

  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ 
      error: 'Server error',
      message: err.message 
    });
  }
};
