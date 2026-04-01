const express = require('express');
const { getResourcesByDepartment, updateResourceStatus } = require('../controllers/resourceController');

const router = express.Router();

router.get('/:department_id', getResourcesByDepartment);
router.put('/update', updateResourceStatus);

module.exports = router;
