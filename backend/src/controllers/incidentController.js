const pool = require('../db');

async function createIncident(req, res) {
  try {
    const { uid } = req.params;
    const { incident_type, description, reporter_contact } = req.body;

    // Get drone ID from UID
    const droneResult = await pool.query(
      'SELECT id FROM drones WHERE uid = $1',
      [uid]
    );

    if (droneResult.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    const drone_id = droneResult.rows[0].id;

    // Insert incident
    const incidentResult = await pool.query(
      'INSERT INTO incidents (drone_id, severity, description, reported_by) VALUES ($1, $2, $3, $4) RETURNING *',
      [drone_id, incident_type, description, reporter_contact]
    );

    res.status(201).json({
      message: 'Incident reported successfully',
      status: 'open',
      incident: incidentResult.rows[0]
    });
  } catch (err) {
    console.error('Incident creation error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { createIncident };
