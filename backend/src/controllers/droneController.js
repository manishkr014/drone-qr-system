const pool = require('../db');
const { generateUID } = require('../utils/uidGenerator');
const { generateQRCode } = require('../utils/qrGenerator');
const logAudit = require('../utils/auditLogger');
const path = require('path');
const fs = require('fs');

/**
 * Create new enterprise UAV with automatic UID, QR generation, and comprehensive compliance tracking
 * 
 * POST /api/drones
 * 
 * Manufacturing Fields:
 * - model_name (required): Drone model identifier
 * - manufacture_date (required): Date of manufacture
 * - serial_number: Serial number assigned at manufacturing
 * - production_batch (required): Production batch identifier (e.g., "B01")
 * - firmware_version: Firmware version installed
 * - config_version: Configuration version
 * - status: Drone status (default: 'active')
 * - pilot_id (optional): Assigned pilot ID
 * 
 * DGCA Registration Fields:
 * - uin: Unique Identification Number
 * - uas_model_name: UAS model name per DGCA
 * - uas_class: UAS class (e.g., C0, C1, C2, C3)
 * - category: Operation category
 * - sub_category: Sub-category
 * - all_up_weight: All up weight in kg
 * - dgca_issued_date: Date DGCA issued
 * - dgca_owner_name: DGCA owner name
 * - dgca_owner_state: DGCA owner state
 * - registry_status: Registry status (e.g., 'registered', 'unregistered')
 * 
 * Compliance Fields:
 * - compliance_status: Compliance verification status
 * - airworthiness_certificate: Airworthiness certificate reference
 * - safety_inspection_date: Date of safety inspection
 * 
 * Response: Created drone object with uid, qr_image_path, and all metadata
 */
async function createDrone(req, res) {
  try {
    const {
      // Manufacturing fields
      model_name,
      manufacture_date,
      serial_number,
      production_batch,
      firmware_version,
      config_version,
      status,
      pilot_id,
      // DGCA Registration fields
      uin,
      uas_model_name,
      uas_class,
      category,
      sub_category,
      all_up_weight,
      dgca_issued_date,
      dgca_owner_name,
      dgca_owner_state,
      registry_status,
      // Compliance fields
      compliance_status,
      airworthiness_certificate,
      safety_inspection_date
    } = req.body;

    // ===== VALIDATION =====
    
    // Validate required fields
    if (!model_name || !manufacture_date || !production_batch) {
      return res.status(400).json({
        error: 'model_name, manufacture_date, and production_batch are required',
        required: ['model_name', 'manufacture_date', 'production_batch']
      });
    }

    // Validate pilot_id if provided
    if (pilot_id) {
      const pilotCheck = await pool.query(
        'SELECT id FROM remote_pilots WHERE id = $1 AND status = $2',
        [pilot_id, 'active']
      );
      
      if (pilotCheck.rows.length === 0) {
        return res.status(404).json({
          error: 'Pilot not found or inactive'
        });
      }
    }

    // ===== UID AND QR GENERATION =====
    
    // Generate UID using new enterprise format: IN-{MODEL}-{BATCH}-{YEAR}-{RANDOM8HEX}
    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID(model_name, production_batch, year);

    // Generate QR code
    const qrImagePath = await generateQRCode(uid);

    // ===== DATABASE INSERT =====
    
    // Insert drone with all manufacturing, DGCA, and compliance data
    const droneResult = await pool.query(
      `INSERT INTO drones (
        uid,
        serial_number,
        model_name,
        manufacture_date,
        production_batch,
        firmware_version,
        config_version,
        pilot_id,
        qr_image_path,
        uin,
        uas_model_name,
        uas_class,
        category,
        sub_category,
        all_up_weight,
        dgca_issued_date,
        dgca_owner_name,
        dgca_owner_state,
        registry_status,
        compliance_status,
        airworthiness_certificate,
        safety_inspection_date,
        status,
        created_at,
        updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, NOW(), NOW()
      )
      RETURNING id, uid, serial_number, model_name, manufacture_date, production_batch, 
                firmware_version, config_version, pilot_id, qr_image_path,
                uin, uas_model_name, uas_class, category, sub_category, all_up_weight,
                dgca_issued_date, dgca_owner_name, dgca_owner_state, registry_status,
                compliance_status, airworthiness_certificate, safety_inspection_date,
                status, created_at, updated_at`,
      [
        uid,
        serial_number || null,
        model_name,
        manufacture_date,
        production_batch,
        firmware_version || null,
        config_version || null,
        pilot_id || null,
        qrImagePath,
        uin || null,
        uas_model_name || null,
        uas_class || null,
        category || null,
        sub_category || null,
        all_up_weight || null,
        dgca_issued_date || null,
        dgca_owner_name || null,
        dgca_owner_state || null,
        registry_status || null,
        compliance_status || null,
        airworthiness_certificate || null,
        safety_inspection_date || null,
        status || 'active'
      ]
    );

    const drone = droneResult.rows[0];

    // ===== AUDIT LOGGING =====
    
    // Log comprehensive audit entry
    await logAudit({
      user: req.user,
      action: 'CREATE_DRONE',
      entityType: 'DRONE',
      entityId: drone.id,
      metadata: {
        uid: drone.uid,
        serial_number: drone.serial_number,
        model_name: drone.model_name,
        production_batch: drone.production_batch,
        manufacture_date: drone.manufacture_date,
        uin: drone.uin,
        compliance_status: drone.compliance_status,
        pilot_id: pilot_id || null,
        status: drone.status
      },
      ip: req.ip
    });

    // ===== RESPONSE =====
    
    res.status(201).json({
      message: 'Drone created successfully',
      drone: drone
    });

  } catch (err) {
    console.error('Drone creation error:', err);
    res.status(500).json({
      error: 'Failed to create drone',
      message: err.message,
      details: process.env.NODE_ENV === 'development' ? err : undefined
    });
  }
}

async function registerDrone(req, res) {
  try {
    const { manufacturer_id, model_name, manufacture_date } = req.body;

    const manufacturerResult = await pool.query(
      'SELECT dgca_code FROM manufacturers WHERE id = $1',
      [manufacturer_id]
    );

    if (manufacturerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Manufacturer not found' });
    }

    const year = new Date(manufacture_date).getFullYear();
    const uid = generateUID(model_name, year);

    const qrCodeUrl = await generateQRCode(uid);

    const droneResult = await pool.query(
      'INSERT INTO drones (uid, manufacturer_id, model_name, manufacture_date, status, qr_image_path) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uid, manufacturer_id, model_name, manufacture_date, 'active', qrCodeUrl]
    );

    res.status(201).json(droneResult.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

/**
 * Get all active drones with pagination, search, and filtering
 * 
 * Query Parameters:
 * - page: Page number (default: 1)
 * - limit: Results per page (default: 10)
 * - search: Search by uid or uin (case-insensitive)
 * - compliance_status: Filter by compliance status
 * 
 * Joins with remote_pilots table for pilot information
 * 
 * Returns:
 * {
 *   total: number,
 *   page: number,
 *   limit: number,
 *   data: Array<Drone>
 * }
 */
async function getDrones(req, res) {
  try {
    // Parse and validate query parameters
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
    const search = req.query.search ? req.query.search.trim() : null;
    const complianceStatus = req.query.compliance_status ? req.query.compliance_status.trim() : null;

    const offset = (page - 1) * limit;
    const queryParams = [];
    let paramIndex = 1;

    // Build base query conditions
    let whereConditions = ['d.deleted_at IS NULL'];

    // Add search condition
    if (search) {
      whereConditions.push(`(d.uid ILIKE $${paramIndex} OR d.uin ILIKE $${paramIndex})`);
      queryParams.push(`%${search}%`);
      paramIndex++;
    }

    // Add compliance filter condition
    if (complianceStatus) {
      whereConditions.push(`d.compliance_status = $${paramIndex}`);
      queryParams.push(complianceStatus);
      paramIndex++;
    }

    // Build final WHERE clause
    const whereClause = whereConditions.join(' AND ');

    // Query total count (without JOIN for performance)
    const countQuery = `
      SELECT COUNT(*) as total
      FROM drones d
      WHERE ${whereClause}
    `;

    const countResult = await pool.query(countQuery, queryParams);
    const total = parseInt(countResult.rows[0].total);

    // Query paginated data with pilot information via LEFT JOIN
    const dataQuery = `
      SELECT 
        d.id,
        d.uid,
        d.uin,
        d.model_name,
        d.manufacture_date,
        d.status,
        d.compliance_status,
        d.uas_model_name,
        d.uas_class,
        d.category,
        d.sub_category,
        d.all_up_weight,
        d.dgca_issued_date,
        d.dgca_owner_name,
        d.dgca_owner_state,
        d.registry_status,
        d.pilot_id,
        rp.name AS pilot_name,
        rp.rpc_number,
        rp.status AS pilot_status,
        d.created_at,
        d.updated_at
      FROM drones d
      LEFT JOIN remote_pilots rp ON d.pilot_id = rp.id
      WHERE ${whereClause}
      ORDER BY d.manufacture_date DESC NULLS LAST, d.id DESC
      LIMIT $${paramIndex}
      OFFSET $${paramIndex + 1}
    `;

    queryParams.push(limit, offset);

    const dataResult = await pool.query(dataQuery, queryParams);

    // Send response with pagination metadata
    res.status(200).json({
      total,
      page,
      limit,
      data: dataResult.rows || []
    });

  } catch (err) {
    console.error('Error fetching drones:', err);
    res.status(500).json({ 
      error: 'Failed to fetch drones',
      message: err.message 
    });
  }
}

async function assignPilot(req, res) {
  try {
    const { id } = req.params;
    const { pilot_id } = req.body;

    if (!pilot_id) {
      return res.status(400).json({ error: 'pilot_id is required' });
    }

    // Verify pilot exists
    const pilotCheck = await pool.query(
      'SELECT id FROM remote_pilots WHERE id = $1 AND status = $2',
      [pilot_id, 'active']
    );

    if (pilotCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Pilot not found or inactive' });
    }

    // Update drone with pilot assignment
    const result = await pool.query(
      `UPDATE drones
       SET pilot_id = $1,
           updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [pilot_id, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    await logAudit({
      user: req.user,
      action: 'ASSIGN_PILOT',
      entityType: 'DRONE',
      entityId: id,
      metadata: { pilot_id: pilot_id },
      ip: req.ip
    });

    res.status(200).json({
      message: 'Pilot assigned successfully',
      drone: result.rows[0]
    });

  } catch (err) {
    console.error('Error assigning pilot:', err);
    res.status(500).json({ error: 'Failed to assign pilot' });
  }
}

async function downloadQr(req, res) {
  try {
    const { id } = req.params;

    // Fetch UID from drones table
    const result = await pool.query(
      'SELECT uid FROM drones WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    const { uid } = result.rows[0];
    const filePath = path.join(__dirname, '../../uploads/qr', `${uid}.png`);

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'QR code file not found' });
    }

    // Send file as download
    res.download(filePath, `${uid}-qr.png`, (err) => {
      if (err) {
        console.error('Error downloading QR:', err);
        res.status(500).json({ error: 'Failed to download QR code' });
      }
    });

  } catch (err) {
    console.error('Error downloading QR:', err);
    res.status(500).json({ error: 'Failed to download QR code' });
  }
}

async function softDeleteDrone(req, res) {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'UPDATE drones SET is_deleted = TRUE, status = $1, updated_at = NOW() WHERE id = $2 RETURNING id',
      ['inactive', id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    await logAudit({
      user: req.user,
      action: 'SOFT_DELETE',
      entityType: 'DRONE',
      entityId: id,
      metadata: { status: 'inactive' },
      ip: req.ip
    });

    res.json({ message: 'Drone deactivated successfully' });
  } catch (err) {
    console.error('Error soft deleting drone:', err);
    res.status(500).json({ error: 'Failed to deactivate drone' });
  }
}

async function verifyCompliance(req, res) {
  try {
    const { id } = req.params;

    // Check if drone exists
    const droneExists = await pool.query(
      `SELECT id FROM drones WHERE id = $1 AND is_deleted = FALSE`,
      [id]
    );

    if (droneExists.rows.length === 0) {
      return res.status(404).json({ error: 'Drone not found' });
    }

    // Update compliance status to verified
    const result = await pool.query(
      `UPDATE drones
       SET compliance_status = 'verified',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING id, uid, uin, model_name, manufacture_date, status, compliance_status, created_at, updated_at`,
      [id]
    );

    await logAudit({
      user: req.user,
      action: 'VERIFY_COMPLIANCE',
      entityType: 'DRONE',
      entityId: id,
      metadata: { compliance_status: 'verified' },
      ip: req.ip
    });

    res.json({
      message: 'Drone compliance verified successfully',
      drone: result.rows[0]
    });

  } catch (err) {
    console.error('Error verifying compliance:', err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { createDrone, registerDrone, getDrones, assignPilot, downloadQr, softDeleteDrone, verifyCompliance };

