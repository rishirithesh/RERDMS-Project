const express = require('express');
const {
    createIncident,
    getIncident,
    getActiveIncidents,
    updateIncidentStatus,
    assignUnit,
    getAssignedUnits
} = require('../controllers/incidentController');

const router = express.Router();

// Specific routes first
router.get('/active', getActiveIncidents);
router.post('/assign-unit', assignUnit);

router.route('/')
    .post(createIncident);

router.route('/:id')
    .get(getIncident);

router.put('/:id/status', updateIncidentStatus);
router.get('/:id/units', getAssignedUnits);

module.exports = router;
