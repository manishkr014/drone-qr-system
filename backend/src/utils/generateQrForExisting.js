require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });
const pool = require("../db");
const QRCode = require("qrcode");
const fs = require("fs");
const path = require("path");
const os = require("os");

/**
 * Get local network IP so QR codes work on phones
 */
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === "IPv4" && !iface.internal) {
        return iface.address;
      }
    }
  }
  return "localhost";
}

/**
 * Regenerate QR codes for ALL existing drones
 * Uses the network IP so QR codes work when scanned from phones
 */
async function regenerateAllQrCodes() {
  try {
    // Ensure QR directory exists
    const qrDir = path.join(__dirname, "../../uploads/qr");
    if (!fs.existsSync(qrDir)) {
      fs.mkdirSync(qrDir, { recursive: true });
      console.log("Created QR directory at:", qrDir);
    }

    // Get frontend base URL
    const localIP = getLocalIP();
    const frontendBase = process.env.FRONTEND_URL || `http://${localIP}:5173`;

    console.log(`\n🌐 Using frontend base URL: ${frontendBase}`);
    console.log(`📡 Local IP detected: ${localIP}\n`);

    // Query ALL drones (not deleted)
    const result = await pool.query(
      `SELECT id, uid FROM drones WHERE is_deleted = FALSE OR is_deleted IS NULL`
    );

    if (result.rows.length === 0) {
      console.log("No drones found in database.");
      process.exit(0);
    }

    console.log(`Found ${result.rows.length} drone(s). Regenerating QR codes...\n`);

    let success = 0;
    let failed = 0;

    // Generate QR for each drone
    for (const drone of result.rows) {
      try {
        const qrUrl = `${frontendBase}/uav/${drone.uid}`;
        const filePath = path.join(qrDir, `${drone.uid}.png`);
        const relativePath = `uploads/qr/${drone.uid}.png`;

        // Generate QR code
        await QRCode.toFile(filePath, qrUrl, {
          width: 300,
          margin: 2,
          color: {
            dark: "#000000",
            light: "#FFFFFF",
          },
        });

        // Update database with relative path
        await pool.query(
          `UPDATE drones SET qr_image_path = $1, updated_at = NOW() WHERE id = $2`,
          [relativePath, drone.id]
        );

        console.log(`  ✅ ${drone.uid} → ${qrUrl}`);
        success++;
      } catch (err) {
        console.error(`  ❌ ${drone.uid}: ${err.message}`);
        failed++;
      }
    }

    console.log(`\n========================================`);
    console.log(`✅ Success: ${success}`);
    console.log(`❌ Failed:  ${failed}`);
    console.log(`📱 QR codes now point to: ${frontendBase}/uav/{uid}`);
    console.log(`========================================\n`);

    process.exit(0);
  } catch (err) {
    console.error("Fatal error:", err);
    process.exit(1);
  }
}

regenerateAllQrCodes();
