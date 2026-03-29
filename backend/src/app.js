const express = require('express');
const cors = require('cors');
const path = require('path');
const pool = require('./db');
const fdrReadRoutes = require('./routes/fdrReadRoutes');

const app = express();

app.use(cors());
app.use(express.json());

/* =========================================
   🔥 STATIC FILE SERVING (IMPORTANT FIX)
   ========================================= */
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

/* =========================================
   ROUTES
   ========================================= */

app.use('/api/permissions', require('./routes/permissionRoutes'));
app.use('/api/permissions', require('./routes/permissionAdminRoutes'));

const droneRoutes = require('./routes/droneRoutes');
const auditRoutes = require('./routes/auditRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Drone QR Backend is running'
  });
});

app.get('/db-test', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({
      status: 'DB connected',
      time: result.rows[0].now
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database connection failed' });
  }
});

app.use('/api', droneRoutes);
app.use('/api', auditRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api', require('./routes/pilotRoutes'));
app.use('/api/fdr', fdrReadRoutes);
app.use('/', require('./routes/publicRoutes'));
app.use('/admin', require('./routes/adminRoutes'));
app.use('/auth', require('./routes/authRoutes'));
app.use('/api/firmware', require('./routes/firmwareRoutes'));
app.use('/api/drone-config', require('./routes/droneConfigRoutes'));
app.use('/api/incidents', require('./routes/incidentAdminRoutes'));

module.exports = app;