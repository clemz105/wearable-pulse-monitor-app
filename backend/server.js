// server.js
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());


// const routes = require('./routes');
// app.use('/api', routes);

// Simulated database
let pulseData = [
  { id: 1, userId: 'user1', bpm: 72, timestamp: '2023-05-15T10:00:00Z', status: 'normal' },
  { id: 2, userId: 'user1', bpm: 85, timestamp: '2023-05-15T10:05:00Z', status: 'elevated' }
];

// IoT Device Endpoint
app.post('/api/iot/pulse', (req, res) => {
  const { bpm, deviceId } = req.body;
  const newRecord = {
    id: pulseData.length + 1,
    userId: deviceId,
    bpm,
    timestamp: new Date().toISOString(),
    status: getStatus(bpm)
  };
  pulseData.push(newRecord);
  res.status(201).json(newRecord);
});

// CRUD Endpoints
app.get('/api/pulse', (req, res) => {
  res.json(pulseData);
});

app.get('/api/pulse/:id', (req, res) => {
  const record = pulseData.find(r => r.id === parseInt(req.params.id));
  if (!record) return res.status(404).send('Record not found');
  res.json(record);
});

app.post('/api/pulse', (req, res) => {
  const { userId, bpm } = req.body;
  const newRecord = {
    id: pulseData.length + 1,
    userId,
    bpm,
    timestamp: new Date().toISOString(),
    status: getStatus(bpm)
  };
  pulseData.push(newRecord);
  res.status(201).json(newRecord);
});

app.put('/api/pulse/:id', (req, res) => {
  const record = pulseData.find(r => r.id === parseInt(req.params.id));
  if (!record) return res.status(404).send('Record not found');
  
  const { bpm } = req.body;
  record.bpm = bpm;
  record.status = getStatus(bpm);
  record.timestamp = new Date().toISOString();
  
  res.json(record);
});

app.delete('/api/pulse/:id', (req, res) => {
  const index = pulseData.findIndex(r => r.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).send('Record not found');
  
  pulseData.splice(index, 1);
  res.status(204).send();
});

function getStatus(bpm) {
  if (bpm < 60) return 'low';
  if (bpm > 100) return 'high';
  return 'normal';
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});