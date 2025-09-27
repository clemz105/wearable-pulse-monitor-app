const express = require('express');
const Device = require('../models/device.model');
const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { deviceId, name } = req.body;
    if (!deviceId) {
      return res.status(400).json({ error: 'Device ID is required' });
    }

    const device = await Device.register({
      deviceId,
      name: name || `Device-${deviceId.slice(0, 4)}`
    });
    res.status(201).json(device);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const devices = await Device.listAll();
    res.json(devices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;