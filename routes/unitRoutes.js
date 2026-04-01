const express = require('express');
const { getAvailableUnits, updateUnitStatus } = require('../controllers/unitController');

const router = express.Router();

router.get('/available', getAvailableUnits);
router.put('/status', updateUnitStatus);

module.exports = router;
