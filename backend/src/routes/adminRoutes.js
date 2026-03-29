const express = require('express');
const router = express.Router();
const { getAllIncidents, getIncidentsByDroneUid, updateIncidentStatus } = require('../controllers/adminIncidentController');

router.get('/incidents', getAllIncidents);
router.get('/incidents/:uid', getIncidentsByDroneUid);
router.patch('/incidents/:id', updateIncidentStatus);

module.exports = router;
