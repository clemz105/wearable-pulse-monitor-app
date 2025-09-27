const express = require('express');
const Pulse = require('../models/pulse.model');
const router = express.Router();

// IoT Device Endpoint
router.post('/iot/pulse', async (req, res) => {
  try {
    const { deviceId, bpm } = req.body;
    if (!deviceId || !bpm) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const record = await Pulse.create({ deviceId, bpm });
    res.status(201).json(record);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// CRUD Endpoints
router.get('/', async (req, res) => {
  try {
    const { deviceId, limit } = req.query;
    const data = deviceId 
      ? await Pulse.getByDevice(deviceId, limit)
      : await db.query('SELECT * FROM pulse_data ORDER BY timestamp DESC LIMIT ?', [limit || 100]);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Pulse.delete(req.params.id);
    res.status(204).end();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;