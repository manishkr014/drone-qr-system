const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');
const os = require('os');

/**
 * Get the local network IP address of this machine.
 * Used so QR codes work when scanned from phones on the same WiFi.
 */
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Skip internal (loopback) and non-IPv4 addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

async function generateQRCode(uid) {
  try {
    const uploadDir = path.join(__dirname, '../../uploads/qr');

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, `${uid}.png`);

    // Use FRONTEND_URL env variable, or auto-detect local network IP
    const frontendBase = process.env.FRONTEND_URL || `http://${getLocalIP()}:5173`;
    const qrURL = `${frontendBase}/uav/${uid}`;

    console.log(`📱 QR Code URL: ${qrURL}`);

    await QRCode.toFile(filePath, qrURL);

    return `uploads/qr/${uid}.png`;
  } catch (error) {
    console.error('QR Generation Error:', error);
    throw error;
  }
}

module.exports = { generateQRCode };