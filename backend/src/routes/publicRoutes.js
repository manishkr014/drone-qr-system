const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/uav/:uid', async (req, res) => {
  const { uid } = req.params;

  try {
    // Fetch drone by UID with all required fields and LEFT JOIN remote pilot
    const droneResult = await pool.query(
      `SELECT 
         d.id, d.uid, d.uin, d.uas_model_name, d.uas_class,
         d.category, d.sub_category, d.all_up_weight,
         d.dgca_issued_date, d.dgca_owner_name,
         d.dgca_owner_state, d.registry_status,
         d.compliance_status, d.model_name, d.manufacture_date,
         d.status, d.created_at,
         rp.id as pilot_id, rp.name as pilot_name, rp.gender, rp.state as pilot_state,
         rp.rpc_number, rp.issued_by, rp.issued_on, rp.status as pilot_status
       FROM drones d
       LEFT JOIN remote_pilots rp ON d.pilot_id = rp.id
       WHERE d.uid = $1 AND d.is_deleted = FALSE`,
      [uid]
    );

    if (droneResult.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    const drone = droneResult.rows[0];

    // Build DGCA registry object from drone data
    const dgcaRegistry = {
      uid: drone.uid,
      uin: drone.uin,
      uas_model_name: drone.uas_model_name,
      uas_class: drone.uas_class,
      category: drone.category,
      sub_category: drone.sub_category,
      all_up_weight: drone.all_up_weight,
      dgca_issued_date: drone.dgca_issued_date,
      dgca_owner_name: drone.dgca_owner_name,
      dgca_owner_state: drone.dgca_owner_state,
      registry_status: drone.registry_status,
      compliance_status: drone.compliance_status
    };

    // Fetch active flight permission
    const permissionResult = await pool.query(
      `SELECT * FROM flight_permissions
       WHERE drone_id = $1
       AND status = 'active'
       AND valid_from <= CURRENT_TIMESTAMP
       AND valid_until >= CURRENT_TIMESTAMP
       ORDER BY valid_until DESC
       LIMIT 1`,
      [drone.id]
    );

    const permission = permissionResult.rows[0] || null;

    // Build pilot object from drone data if pilot_id is not null
    let pilot = null;
    if (drone.pilot_id !== null) {
      pilot = {
        id: drone.pilot_id,
        name: drone.pilot_name,
        gender: drone.gender,
        state: drone.pilot_state,
        rpc_number: drone.rpc_number,
        issued_by: drone.issued_by,
        issued_on: drone.issued_on,
        status: drone.pilot_status
      };
    }

    // Build response structure
    res.json({
      drone: {
        uid: drone.uid,
        uin: drone.uin,
        model_name: drone.model_name,
        manufacture_date: drone.manufacture_date,
        status: drone.status,
        compliance_status: drone.compliance_status
      },
      dgca_registry: dgcaRegistry,
      permission: permission ? {
        id: permission.id,
        status: permission.status,
        valid_from: permission.valid_from,
        valid_until: permission.valid_until,
        permission_reference: permission.permission_reference
      } : null,
      pilot: pilot
    });

  } catch (err) {
    console.error('QR Resolve Error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/uav/:uid/incidents', async (req, res) => {
  const { uid } = req.params;
  const { incident_type, description, reporter_contact } = req.body;

  if (!incident_type || !description) {
    return res.status(400).json({
      error: 'incident_type and description are required'
    });
  }

  try {
    const droneResult = await pool.query(
      `SELECT id FROM drones
       WHERE uid = $1 AND is_deleted = FALSE`,
      [uid]
    );

    if (droneResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Drone not found'
      });
    }

    const drone_id = droneResult.rows[0].id;

    const result = await pool.query(
      `INSERT INTO incidents
       (drone_id, reported_by, description, severity)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        drone_id,
        reporter_contact || null,
        description,
        incident_type
      ]
    );

    res.status(201).json({
      message: 'Incident reported successfully',
      incident: result.rows[0]
    });

  } catch (err) {
    console.error('Incident Report Error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
