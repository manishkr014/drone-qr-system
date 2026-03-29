const pool = require('../db');

async function getAllIncidents(req, res) {
  try {
    const result = await pool.query(
      'SELECT * FROM incidents ORDER BY incident_time DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function getIncidentsByDroneUid(req, res) {
  try {
    const { uid } = req.params;

    // Get drone id from uid
    const droneResult = await pool.query(
      'SELECT id FROM drones WHERE uid = $1',
      [uid]
    );

    if (droneResult.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    const drone_id = droneResult.rows[0].id;

    // Get incidents for this drone
    const result = await pool.query(
      'SELECT * FROM incidents WHERE drone_id = $1 ORDER BY incident_time DESC',
      [drone_id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function updateIncidentStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const result = await pool.query(
      'UPDATE incidents SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { getAllIncidents, getIncidentsByDroneUid, updateIncidentStatus };
