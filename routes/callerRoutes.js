const express = require('express');
const { createCaller, getCaller } = require('../controllers/callerController');

const router = express.Router();

router.post('/', createCaller);
router.get('/:id', getCaller);

module.exports = router;
