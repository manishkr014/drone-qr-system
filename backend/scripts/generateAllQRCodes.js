/**
 * Bulk QR Code Generation Script
 * Generates QR codes for all non-deleted drones
 * 
 * Usage: node scripts/generateAllQRCodes.js
 */

require('dotenv').config({ path: '../.env' });
const { Pool } = require('pg');
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  port: 5432,
});

/**
 * Generate QR code for drone
 * @param {string} uid - Unique drone identifier
 * @returns {Promise<string>} - Path to saved QR image
 */
async function generateQRCode(uid) {
  const qrDir = path.join(__dirname, '../uploads/qr');
  
  // Create directory if it doesn't exist
  if (!fs.existsSync(qrDir)) {
    fs.mkdirSync(qrDir, { recursive: true });
    console.log(`✓ Created QR directory: ${qrDir}`);
  }

  const qrContent = `http://localhost:5173/uav/${uid}`;
  const fileName = `${uid}.png`;
  const filePath = path.join(qrDir, fileName);

  try {
    await QRCode.toFile(filePath, qrContent, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 300,
      margin: 2
    });

    return `/uploads/qr/${fileName}`;
  } catch (err) {
    throw new Error(`Failed to generate QR for ${uid}: ${err.message}`);
  }
}

/**
 * Main execution function
 */
async function generateAllQRCodes() {
  try {
    console.log('🚀 Starting bulk QR code generation...\n');

    // Fetch all non-deleted drones
    const dronesResult = await pool.query(
      `SELECT id, uid FROM drones 
       WHERE deleted_at IS NULL OR is_deleted = FALSE
       ORDER BY created_at DESC`
    );

    const drones = dronesResult.rows;
    console.log(`📊 Found ${drones.length} drones to process\n`);

    if (drones.length === 0) {
      console.log('ℹ️ No drones found to process');
      await pool.end();
      process.exit(0);
    }

    let successCount = 0;
    let failureCount = 0;

    // Generate QR for each drone
    for (const drone of drones) {
      try {
        // Generate QR image
        const qrImagePath = await generateQRCode(drone.uid);

        // Update database with qr_image_path
        await pool.query(
          `UPDATE drones 
           SET qr_image_path = $1, updated_at = NOW()
           WHERE id = $2`,
          [qrImagePath, drone.id]
        );

        console.log(`✅ [${successCount + 1}/${drones.length}] ${drone.uid} - QR generated and saved`);
        successCount++;
      } catch (err) {
        console.error(`❌ [${successCount + failureCount + 1}/${drones.length}] ${drone.uid} - Error: ${err.message}`);
        failureCount++;
      }
    }

    console.log(`\n🎉 Bulk QR Generation Complete`);
    console.log(`✅ Success: ${successCount}`);
    console.log(`❌ Failed: ${failureCount}`);

    await pool.end();
    process.exit(failureCount > 0 ? 1 : 0);
  } catch (err) {
    console.error('💥 Fatal error:', err);
    await pool.end();
    process.exit(1);
  }
}

// Run the script
generateAllQRCodes();
