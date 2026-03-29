const pool = require('../db');

async function logAudit({ user, action, entityType, entityId, metadata, ip }) {
  try {
    await pool.query(
      `INSERT INTO audit_logs (user_id, username, role, action, entity_type, entity_id, metadata, ip_address, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())`,
      [
        user.id,
        user.username,
        user.role,
        action,
        entityType,
        entityId,
        JSON.stringify(metadata || {}),
        ip
      ]
    );
  } catch (err) {
    console.error('Audit logging error:', err);
  }
}

module.exports = logAudit;
