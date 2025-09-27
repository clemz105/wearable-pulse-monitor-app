const express = require('express');
const pulseRoutes = require('./pulse.routes');
const deviceRoutes = require('./device.routes');

const router = express.Router();

router.use('/pulse', pulseRoutes);
router.use('/devices', deviceRoutes);

module.exports = router;