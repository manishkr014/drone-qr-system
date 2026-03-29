const pool = require('../db');

async function getAuditLogs(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
    const action = req.query.action ? req.query.action.trim() : null;
    const username = req.query.username ? req.query.username.trim() : null;

    const offset = (page - 1) * limit;
    const queryParams = [];
    let paramIndex = 1;

    let whereConditions = [];

    if (action) {
      whereConditions.push(`action = $${paramIndex}`);
      queryParams.push(action);
      paramIndex++;
    }

    if (username) {
      whereConditions.push(`username ILIKE $${paramIndex}`);
      queryParams.push(`%${username}%`);
      paramIndex++;
    }

    const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';

    // Query total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM audit_logs
      ${whereClause}
    `;

    const countResult = await pool.query(countQuery, queryParams.slice(0, paramIndex - 1));
    const total = parseInt(countResult.rows[0].total);

    // Query paginated data
    const dataQuery = `
      SELECT 
        id,
        user_id,
        username,
        role,
        action,
        entity_type,
        entity_id,
        metadata,
        ip_address,
        created_at
      FROM audit_logs
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramIndex}
      OFFSET $${paramIndex + 1}
    `;

    queryParams.push(limit, offset);

    const dataResult = await pool.query(dataQuery, queryParams);

    res.status(200).json({
      total,
      page,
      limit,
      data: dataResult.rows || []
    });

  } catch (err) {
    console.error('Error fetching audit logs:', err);
    res.status(500).json({
      error: 'Failed to fetch audit logs',
      message: err.message
    });
  }
}

module.exports = { getAuditLogs };
