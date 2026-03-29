const pool = require('../db');

/**
 * Get Dashboard Statistics
 * Returns key metrics for the dashboard
 */
async function getDashboardStats(req, res) {
  try {
    // Get total drones (not deleted)
    const dronesResult = await pool.query(
      'SELECT COUNT(*) as total FROM drones WHERE is_deleted = false'
    );
    const total_drones = parseInt(dronesResult.rows[0].total);

    // Get active drones
    const activeResult = await pool.query(
      "SELECT COUNT(*) as total FROM drones WHERE status = 'active' AND is_deleted = false"
    );
    const active_drones = parseInt(activeResult.rows[0].total);

    // Get total incidents
    const incidentsResult = await pool.query(
      'SELECT COUNT(*) as total FROM incidents'
    );
    const total_incidents = parseInt(incidentsResult.rows[0].total);

    // Get active pilots
    const pilotsResult = await pool.query(
      "SELECT COUNT(*) as total FROM remote_pilots WHERE status = 'active'"
    );
    const active_pilots = parseInt(pilotsResult.rows[0].total);

    res.json({
      total_drones,
      active_drones,
      total_incidents,
      active_pilots
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      error: 'Failed to fetch dashboard statistics'
    });
  }
}

/**
 * Get FDR Statistics
 * Returns flight data and anomaly metrics
 */
async function getFDRStats(req, res) {
  try {
    // Get total flights
    const flightsResult = await pool.query(
      'SELECT COUNT(*) as total FROM fdr_logs'
    );
    const total_flights = parseInt(flightsResult.rows[0].total);

    // Get total distance
    const distanceResult = await pool.query(
      'SELECT COALESCE(SUM(total_distance), 0) as total FROM fdr_logs'
    );
    const total_distance = parseFloat(distanceResult.rows[0].total);

    // Get average altitude
    const altitudeResult = await pool.query(
      'SELECT COALESCE(AVG(max_altitude), 0) as avg FROM fdr_logs'
    );
    const avg_altitude = parseFloat(altitudeResult.rows[0].avg);

    // Get crash count
    const crashesResult = await pool.query(
      'SELECT COUNT(*) as total FROM fdr_logs WHERE crash_detected = true'
    );
    const crashes = parseInt(crashesResult.rows[0].total);

    res.json({
      total_flights,
      total_distance,
      avg_altitude,
      crashes
    });
  } catch (error) {
    console.error('FDR stats error:', error);
    res.status(500).json({
      error: 'Failed to fetch FDR statistics'
    });
  }
}

/**
 * Get Drone-Specific Analytics
 * Returns advanced analytics for a specific drone
 * Filters by drone_id from fdr_logs table
 */
async function getDroneAnalytics(req, res) {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: 'Drone ID is required' });
    }

    // Single optimized query for all metrics
    const result = await pool.query(
      `SELECT
        COALESCE(COUNT(*), 0) as total_flights,
        COALESCE(SUM(total_distance), 0) as total_distance,
        COALESCE(AVG(max_altitude), 0) as avg_altitude,
        COALESCE(AVG(max_speed), 0) as avg_speed,
        COALESCE(SUM(CASE WHEN crash_detected THEN 1 ELSE 0 END), 0) as crashes,
        COALESCE(SUM(CASE WHEN geofence_breach THEN 1 ELSE 0 END), 0) as geofence_breaches,
        COALESCE(AVG(battery_start - battery_end), 0) as battery_avg_usage
       FROM fdr_logs
       WHERE drone_id = $1`,
      [id]
    );

    const row = result.rows[0];

    res.json({
      total_flights: parseInt(row.total_flights),
      total_distance: parseFloat(row.total_distance),
      avg_altitude: parseFloat(row.avg_altitude),
      avg_speed: parseFloat(row.avg_speed),
      crashes: parseInt(row.crashes),
      geofence_breaches: parseInt(row.geofence_breaches),
      battery_avg_usage: parseFloat(row.battery_avg_usage)
    });
  } catch (error) {
    console.error('Drone analytics error:', error);
    res.status(500).json({
      error: 'Failed to fetch drone analytics'
    });
  }
}

module.exports = { getDashboardStats, getFDRStats, getDroneAnalytics };
