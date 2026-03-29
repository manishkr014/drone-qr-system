const pool = require("../db");

exports.getPilots = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, name, gender, state, rpc_number, issued_by, issued_on, status
      FROM remote_pilots
      ORDER BY name ASC
    `);

    res.status(200).json(result.rows);

  } catch (error) {
    console.error("Error fetching pilots:", error);
    res.status(500).json({ error: "Failed to fetch pilots" });
  }
};

exports.createPilot = async (req, res) => {
  try {
    const { name, gender, state, rpc_number, issued_by, issued_on, status } = req.body;

    if (!name || !rpc_number) {
      return res.status(400).json({
        error: "name and rpc_number are required"
      });
    }

    const result = await pool.query(
      `INSERT INTO remote_pilots (name, gender, state, rpc_number, issued_by, issued_on, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [name, gender || null, state || null, rpc_number, issued_by || null, issued_on || null, status || 'active']
    );

    res.status(201).json({
      message: "Pilot registered successfully",
      pilot: result.rows[0]
    });

  } catch (error) {
    console.error("Error creating pilot:", error);
    if (error.code === '23505') {
      return res.status(409).json({ error: "A pilot with this RPC number already exists" });
    }
    res.status(500).json({ error: "Failed to create pilot" });
  }
};