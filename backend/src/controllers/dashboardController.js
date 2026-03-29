/**
 * Dashboard Analytics Controller
 * Provides enterprise-level analytics for the UAV compliance system
 */

const pool = require('../db');

/**
 * Get Dashboard Analytics
 * 
 * GET /api/dashboard/analytics
 * 
 * Returns comprehensive metrics including:
 * - Drone statistics (total, active, compliance status)
 * - Incident metrics (total, open, resolved)
 * - Pilot information
 * 
 * Response:
 * {
 *   total_drones: number,
 *   active_drones: number,
 *   verified_compliance: number,
 *   pending_compliance: number,
 *   rejected_compliance: number,
 *   total_incidents: number,
 *   open_incidents: number,
 *   resolved_incidents: number,
 *   closed_incidents: number,
 *   total_pilots: number,
 *   recent_incidents: Array<Incident>,
 *   recent_drones: Array<Drone>
 * }
 */
async function getAnalytics(req, res) {
  try {
    const analytics = {};

    // Get total and active drones
    const dronesQuery = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE deleted_at IS NULL AND is_deleted = FALSE) as total_drones,
        COUNT(*) FILTER (WHERE deleted_at IS NULL AND is_deleted = FALSE AND status = 'active') as active_drones,
        COUNT(*) FILTER (WHERE deleted_at IS NULL AND is_deleted = FALSE AND compliance_status = 'verified') as verified_compliance,
        COUNT(*) FILTER (WHERE deleted_at IS NULL AND is_deleted = FALSE AND compliance_status = 'pending') as pending_compliance,
        COUNT(*) FILTER (WHERE deleted_at IS NULL AND is_deleted = FALSE AND compliance_status = 'rejected') as rejected_compliance
      FROM drones
    `);

    const droneMetrics = dronesQuery.rows[0];
    analytics.total_drones = parseInt(droneMetrics.total_drones);
    analytics.active_drones = parseInt(droneMetrics.active_drones);
    analytics.verified_compliance = parseInt(droneMetrics.verified_compliance);
    analytics.pending_compliance = parseInt(droneMetrics.pending_compliance);
    analytics.rejected_compliance = parseInt(droneMetrics.rejected_compliance);

    // Get incident metrics
    const incidentsQuery = await pool.query(`
      SELECT
        COUNT(*) as total_incidents,
        COUNT(*) FILTER (WHERE status = 'open') as open_incidents,
        COUNT(*) FILTER (WHERE status = 'resolved') as resolved_incidents,
        COUNT(*) FILTER (WHERE status = 'closed') as closed_incidents
      FROM incidents
    `);

    const incidentMetrics = incidentsQuery.rows[0];
    analytics.total_incidents = parseInt(incidentMetrics.total_incidents);
    analytics.open_incidents = parseInt(incidentMetrics.open_incidents);
    analytics.resolved_incidents = parseInt(incidentMetrics.resolved_incidents);
    analytics.closed_incidents = parseInt(incidentMetrics.closed_incidents);

    // Get total pilots
    const pilotsQuery = await pool.query(`
      SELECT COUNT(*) as total_pilots
      FROM remote_pilots
      WHERE status = 'active'
    `);

    analytics.total_pilots = parseInt(pilotsQuery.rows[0].total_pilots);

    // Get recent incidents (last 7 days)
    const recentIncidentsQuery = await pool.query(`
      SELECT
        i.id,
        i.drone_id,
        d.uid as drone_uid,
        d.model_name as drone_model,
        i.severity,
        i.status,
        i.description,
        i.created_at
      FROM incidents i
      LEFT JOIN drones d ON i.drone_id = d.id
      WHERE i.created_at >= NOW() - INTERVAL '7 days'
      ORDER BY i.created_at DESC
      LIMIT 10
    `);

    analytics.recent_incidents = recentIncidentsQuery.rows;

    // Get recent drones (last 7 days)
    const recentDronesQuery = await pool.query(`
      SELECT
        id,
        uid,
        model_name,
        manufacture_date,
        pilot_id,
        status,
        compliance_status,
        created_at
      FROM drones
      WHERE created_at >= NOW() - INTERVAL '7 days'
        AND (deleted_at IS NULL OR is_deleted = FALSE)
      ORDER BY created_at DESC
      LIMIT 10
    `);

    analytics.recent_drones = recentDronesQuery.rows;

    // Get incident breakdown by severity
    const severityQuery = await pool.query(`
      SELECT
        severity,
        COUNT(*) as count
      FROM incidents
      GROUP BY severity
    `);

    const severityMap = {};
    severityQuery.rows.forEach(row => {
      severityMap[row.severity] = parseInt(row.count);
    });
    analytics.incidents_by_severity = {
      low: severityMap['low'] || 0,
      medium: severityMap['medium'] || 0,
      high: severityMap['high'] || 0
    };

    res.status(200).json({
      success: true,
      data: analytics,
      timestamp: new Date()
    });

  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({
      error: 'Failed to fetch analytics',
      message: err.message
    });
  }
}

/**
 * Get Compliance Dashboard Metrics
 * 
 * GET /api/dashboard/compliance
 * 
 * Returns compliance-specific metrics
 */
async function getComplianceMetrics(req, res) {
  try {
    const metrics = {};

    // Get compliance status distribution
    const complianceQuery = await pool.query(`
      SELECT
        compliance_status,
        COUNT(*) as count
      FROM drones
      WHERE deleted_at IS NULL AND is_deleted = FALSE
      GROUP BY compliance_status
    `);

    const complianceMap = {};
    complianceQuery.rows.forEach(row => {
      complianceMap[row.compliance_status || 'unverified'] = parseInt(row.count);
    });

    metrics.compliance_distribution = complianceMap;

    // Get drone categories
    const categoryQuery = await pool.query(`
      SELECT
        category,
        COUNT(*) as count
      FROM drones
      WHERE deleted_at IS NULL AND is_deleted = FALSE AND category IS NOT NULL
      GROUP BY category
    `);

    metrics.drones_by_category = {};
    categoryQuery.rows.forEach(row => {
      metrics.drones_by_category[row.category] = parseInt(row.count);
    });

    // Get permission status
    const permissionQuery = await pool.query(`
      SELECT
        status,
        COUNT(*) as count
      FROM flight_permissions
      WHERE valid_until >= CURRENT_DATE
      GROUP BY status
    `);

    metrics.permissions_by_status = {};
    permissionQuery.rows.forEach(row => {
      metrics.permissions_by_status[row.status] = parseInt(row.count);
    });

    res.status(200).json({
      success: true,
      data: metrics
    });

  } catch (err) {
    console.error('Compliance metrics error:', err);
    res.status(500).json({
      error: 'Failed to fetch compliance metrics',
      message: err.message
    });
  }
}

module.exports = { getAnalytics, getComplianceMetrics };
