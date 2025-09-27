wearable-pulse-monitor/
├── **firmware/**           # Microcontroller code (ESP32/nRF52840)
│   ├── platformio.ini      # Build configuration
│   └── src/
│       ├── main.cpp        # Main firmware (sensor + WiFi/BLE)
│       ├── pulse_sensor.h  # MAX30102/AD8232 driver
│       └── wifi_mqtt.h     # Network communication
├── **backend/**            # Node.js server
│   ├── server.js           # Express API + IoT endpoints
│   ├── models/             # Database models (MSQL)
│   └── routes/             # API routes (pulse, devices)
├── **frontend/**           # React dashboard
│   ├── public/             # Static files
│   └── src/
│       ├── components/     # UI components
│       ├── services/       # API/WebSocket clients
│       └── App.js          # Main application
└── **hardware/**           # Circuit designs
    ├── schematics/         # KiCad/Eagle files
    └── enclosure/          # 3D-printed case designs






    # Wearable Pulse Rate Monitoring IoT System - Full Stack Implementation

Below is a complete implementation of a CRUD web application using React, HTML, CSS, and IoT integration for a wearable pulse rate monitoring system. This solution includes:
- Frontend with React
- Backend API (simulated)
- IoT device communication
- Database operations
- Styling with CSS

## 1. Backend Server (Node.js/Express)

First, let's create a simple backend server to handle our CRUD operations.

```javascript
// server.js
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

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
```

## 2. React Frontend Application

### App Structure
```
src/
├── components/
│   ├── PulseChart.js
│   ├── PulseForm.js
│   ├── PulseList.js
│   ├── PulseStats.js
│   └── IoTConnection.js
├── App.js
├── App.css
├── index.js
└── index.css
```

### index.js
```javascript
import React from 'react';
import ReactDOM from 'react-dom';
import App from './App';
import './index.css';

ReactDOM.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
  document.getElementById('root')
);
```

### App.js
```javascript
import React, { useState, useEffect } from 'react';
import PulseList from './components/PulseList';
import PulseForm from './components/PulseForm';
import PulseChart from './components/PulseChart';
import PulseStats from './components/PulseStats';
import IoTConnection from './components/IoTConnection';
import './App.css';

function App() {
  const [pulseData, setPulseData] = useState([]);
  const [currentRecord, setCurrentRecord] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [deviceId, setDeviceId] = useState('');

  useEffect(() => {
    fetchPulseData();
  }, []);

  const fetchPulseData = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/pulse');
      const data = await response.json();
      setPulseData(data);
    } catch (error) {
      console.error('Error fetching pulse data:', error);
    }
  };

  const handleSelectRecord = (record) => {
    setCurrentRecord(record);
  };

  const handleDeleteRecord = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/pulse/${id}`, {
        method: 'DELETE'
      });
      fetchPulseData();
    } catch (error) {
      console.error('Error deleting record:', error);
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      const method = currentRecord ? 'PUT' : 'POST';
      const url = currentRecord 
        ? `http://localhost:5000/api/pulse/${currentRecord.id}`
        : 'http://localhost:5000/api/pulse';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      const data = await response.json();
      fetchPulseData();
      setCurrentRecord(null);
    } catch (error) {
      console.error('Error saving record:', error);
    }
  };

  const handleIoTData = (data) => {
    setPulseData(prev => [...prev, data]);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Wearable Pulse Rate Monitoring</h1>
      </header>
      
      <div className="app-content">
        <div className="left-panel">
          <IoTConnection 
            isConnected={isConnected}
            setIsConnected={setIsConnected}
            deviceId={deviceId}
            setDeviceId={setDeviceId}
            onDataReceived={handleIoTData}
          />
          
          <PulseForm 
            currentRecord={currentRecord}
            onSubmit={handleFormSubmit}
          />
          
          <PulseStats pulseData={pulseData} />
        </div>
        
        <div className="right-panel">
          <PulseChart pulseData={pulseData} />
          
          <PulseList 
            pulseData={pulseData}
            onSelect={handleSelectRecord}
            onDelete={handleDeleteRecord}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
```

### IoTConnection.js (IoT Integration Component)
```javascript
import React, { useState, useEffect } from 'react';
import './IoTConnection.css';

const IoTConnection = ({ isConnected, setIsConnected, deviceId, setDeviceId, onDataReceived }) => {
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationInterval, setSimulationInterval] = useState(null);

  const handleConnect = () => {
    if (!deviceId.trim()) {
      alert('Please enter a device ID');
      return;
    }
    setIsConnected(true);
    startSimulation();
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    stopSimulation();
  };

  const startSimulation = () => {
    if (isSimulating) return;
    
    setIsSimulating(true);
    const interval = setInterval(() => {
      // Simulate pulse data (random between 60-100 for normal, occasional spikes)
      const baseBpm = Math.floor(Math.random() * 40) + 60;
      const spike = Math.random() > 0.9 ? Math.floor(Math.random() * 30) + 10 : 0;
      const bpm = baseBpm + spike;
      
      const newData = {
        userId: deviceId,
        bpm,
        timestamp: new Date().toISOString(),
        status: getStatus(bpm)
      };
      
      // In a real app, this would come from WebSocket or MQTT
      fetch('http://localhost:5000/api/iot/pulse', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bpm, deviceId }),
      })
      .then(response => response.json())
      .then(data => onDataReceived(data));
      
    }, 5000); // Send data every 5 seconds
    
    setSimulationInterval(interval);
  };

  const stopSimulation = () => {
    if (simulationInterval) {
      clearInterval(simulationInterval);
      setSimulationInterval(null);
    }
    setIsSimulating(false);
  };

  const getStatus = (bpm) => {
    if (bpm < 60) return 'low';
    if (bpm > 100) return 'high';
    return 'normal';
  };

  useEffect(() => {
    return () => {
      if (simulationInterval) {
        clearInterval(simulationInterval);
      }
    };
  }, [simulationInterval]);

  return (
    <div className="iot-connection">
      <h2>IoT Device Connection</h2>
      <div className="connection-controls">
        <input
          type="text"
          value={deviceId}
          onChange={(e) => setDeviceId(e.target.value)}
          placeholder="Enter Device ID"
          disabled={isConnected}
        />
        
        {!isConnected ? (
          <button onClick={handleConnect}>Connect Device</button>
        ) : (
          <button onClick={handleDisconnect}>Disconnect</button>
        )}
      </div>
      
      <div className="connection-status">
        Status: <span className={isConnected ? 'connected' : 'disconnected'}>
          {isConnected ? 'Connected' : 'Disconnected'}
        </span>
      </div>
      
      {isConnected && (
        <div className="simulation-status">
          <p>Simulating real-time data...</p>
          <button onClick={isSimulating ? stopSimulation : startSimulation}>
            {isSimulating ? 'Stop Simulation' : 'Start Simulation'}
          </button>
        </div>
      )}
    </div>
  );
};

export default IoTConnection;
```

### PulseForm.js
```javascript
import React, { useState, useEffect } from 'react';
import './PulseForm.css';

const PulseForm = ({ currentRecord, onSubmit }) => {
  const [formData, setFormData] = useState({
    userId: '',
    bpm: ''
  });

  useEffect(() => {
    if (currentRecord) {
      setFormData({
        userId: currentRecord.userId,
        bpm: currentRecord.bpm.toString()
      });
    } else {
      setFormData({
        userId: '',
        bpm: ''
      });
    }
  }, [currentRecord]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      userId: formData.userId,
      bpm: parseInt(formData.bpm)
    });
  };

  return (
    <div className="pulse-form">
      <h2>{currentRecord ? 'Edit Record' : 'Add New Record'}</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>User ID:</label>
          <input
            type="text"
            name="userId"
            value={formData.userId}
            onChange={handleChange}
            required
          />
        </div>
        
        <div className="form-group">
          <label>Pulse Rate (BPM):</label>
          <input
            type="number"
            name="bpm"
            value={formData.bpm}
            onChange={handleChange}
            min="30"
            max="200"
            required
          />
        </div>
        
        <button type="submit">
          {currentRecord ? 'Update' : 'Add'} Record
        </button>
        
        {currentRecord && (
          <button 
            type="button" 
            className="cancel-button"
            onClick={() => onSubmit(null)}
          >
            Cancel
          </button>
        )}
      </form>
    </div>
  );
};

export default PulseForm;
```

### PulseList.js
```javascript
import React from 'react';
import './PulseList.css';

const PulseList = ({ pulseData, onSelect, onDelete }) => {
  return (
    <div className="pulse-list">
      <h2>Pulse Rate History</h2>
      <table>
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>User ID</th>
            <th>BPM</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {pulseData.map(record => (
            <tr key={record.id} className={`status-${record.status}`}>
              <td>{new Date(record.timestamp).toLocaleString()}</td>
              <td>{record.userId}</td>
              <td>{record.bpm}</td>
              <td>
                <span className={`status-badge ${record.status}`}>
                  {record.status}
                </span>
              </td>
              <td>
                <button onClick={() => onSelect(record)}>Edit</button>
                <button onClick={() => onDelete(record.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PulseList;
```

### PulseChart.js
```javascript
import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import './PulseChart.css';

const PulseChart = ({ pulseData }) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    if (pulseData.length > 0) {
      const ctx = chartRef.current.getContext('2d');
      
      // Prepare data for chart
      const labels = pulseData.map(record => 
        new Date(record.timestamp).toLocaleTimeString()
      );
      const data = pulseData.map(record => record.bpm);
      const backgroundColors = pulseData.map(record => 
        record.status === 'high' ? 'rgba(255, 99, 132, 0.6)' :
        record.status === 'low' ? 'rgba(54, 162, 235, 0.6)' :
        'rgba(75, 192, 192, 0.6)'
      );

      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      chartInstance.current = new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: 'Pulse Rate (BPM)',
            data: data,
            backgroundColor: backgroundColors,
            borderColor: 'rgba(75, 192, 192, 1)',
            borderWidth: 1,
            tension: 0.1,
            pointRadius: 5,
            pointHoverRadius: 7
          }]
        },
        options: {
          responsive: true,
          scales: {
            y: {
              beginAtZero: false,
              min: Math.max(0, Math.min(...data) - 10),
              max: Math.max(...data) + 10
            }
          },
          plugins: {
            tooltip: {
              callbacks: {
                label: function(context) {
                  const record = pulseData[context.dataIndex];
                  return `BPM: ${record.bpm} (${record.status})`;
                }
              }
            }
          }
        }
      });
    }

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [pulseData]);

  return (
    <div className="pulse-chart">
      <h2>Pulse Rate Trend</h2>
      <canvas ref={chartRef}></canvas>
    </div>
  );
};

export default PulseChart;
```

### PulseStats.js
```javascript
import React from 'react';
import './PulseStats.css';

const PulseStats = ({ pulseData }) => {
  if (pulseData.length === 0) {
    return (
      <div className="pulse-stats">
        <h2>Statistics</h2>
        <p>No data available</p>
      </div>
    );
  }

  const bpmValues = pulseData.map(record => record.bpm);
  const currentBpm = bpmValues[bpmValues.length - 1];
  const minBpm = Math.min(...bpmValues);
  const maxBpm = Math.max(...bpmValues);
  const avgBpm = (bpmValues.reduce((sum, bpm) => sum + bpm, 0) / bpmValues.length;

  const statusCounts = pulseData.reduce((acc, record) => {
    acc[record.status] = (acc[record.status] || 0) + 1;
    return acc;
  }, {});

  const getStatusClass = (bpm) => {
    if (bpm < 60) return 'low';
    if (bpm > 100) return 'high';
    return 'normal';
  };

  return (
    <div className="pulse-stats">
      <h2>Statistics</h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Current BPM</h3>
          <p className={`value ${getStatusClass(currentBpm)}`}>{currentBpm}</p>
        </div>
        
        <div className="stat-card">
          <h3>Average BPM</h3>
          <p className={`value ${getStatusClass(avgBpm)}`}>{avgBpm.toFixed(1)}</p>
        </div>
        
        <div className="stat-card">
          <h3>Minimum BPM</h3>
          <p className={`value ${getStatusClass(minBpm)}`}>{minBpm}</p>
        </div>
        
        <div className="stat-card">
          <h3>Maximum BPM</h3>
          <p className={`value ${getStatusClass(maxBpm)}`}>{maxBpm}</p>
        </div>
      </div>
      
      <div className="status-distribution">
        <h3>Status Distribution</h3>
        <div className="status-bars">
          {Object.entries(statusCounts).map(([status, count]) => (
            <div key={status} className="status-bar">
              <div className="status-label">{status}</div>
              <div className="bar-container">
                <div 
                  className={`bar ${status}`}
                  style={{ width: `${(count / pulseData.length) * 100}%` }}
                ></div>
              </div>
              <div className="status-count">{count} ({Math.round((count / pulseData.length) * 100)}%)</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PulseStats;
```

## 3. CSS Styling

### App.css
```css
/* Main App Styles */
body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  margin: 0;
  padding: 0;
  background-color: #f5f7fa;
  color: #333;
}

.app-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.app-header {
  text-align: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e1e4e8;
}

.app-header h1 {
  color: #2c3e50;
  margin: 0;
}

.app-content {
  display: flex;
  gap: 20px;
}

.left-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.right-panel {
  flex: 2;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Responsive layout */
@media (max-width: 768px) {
  .app-content {
    flex-direction: column;
  }
  
  .left-panel, .right-panel {
    flex: 1;
  }
}
```

### IoTConnection.css
```css
.iot-connection {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.iot-connection h2 {
  margin-top: 0;
  color: #2c3e50;
  font-size: 1.2rem;
}

.connection-controls {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.connection-controls input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.connection-controls button {
  padding: 8px 16px;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.connection-controls button:hover {
  background-color: #2980b9;
}

.connection-status {
  margin-bottom: 15px;
  font-size: 14px;
}

.connection-status span {
  font-weight: bold;
}

.connection-status .connected {
  color: #27ae60;
}

.connection-status .disconnected {
  color: #e74c3c;
}

.simulation-status {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.simulation-status p {
  margin-top: 0;
  font-size: 14px;
  color: #7f8c8d;
}

.simulation-status button {
  padding: 6px 12px;
  background-color: #2ecc71;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  transition: background-color 0.2s;
}

.simulation-status button:hover {
  background-color: #27ae60;
}
```

### PulseForm.css
```css
.pulse-form {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.pulse-form h2 {
  margin-top: 0;
  color: #2c3e50;
  font-size: 1.2rem;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-size: 14px;
  color: #7f8c8d;
}

.form-group input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.pulse-form button {
  padding: 8px 16px;
  background-color: #2ecc71;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  margin-right: 10px;
  transition: background-color 0.2s;
}

.pulse-form button:hover {
  background-color: #27ae60;
}

.cancel-button {
  background-color: #e74c3c !important;
}

.cancel-button:hover {
  background-color: #c0392b !important;
}
```

### PulseList.css
```css
.pulse-list {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow-x: auto;
}

.pulse-list h2 {
  margin-top: 0;
  color: #2c3e50;
  font-size: 1.2rem;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 15px;
  font-size: 14px;
}

th, td {
  padding: 12px 15px;
  text-align: left;
  border-bottom: 1px solid #e1e4e8;
}

th {
  background-color: #f8f9fa;
  font-weight: 600;
  color: #2c3e50;
}

tr:hover {
  background-color: #f8f9fa;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.normal {
  background-color: #d5f5e3;
  color: #27ae60;
}

.status-badge.high {
  background-color: #fadbd8;
  color: #e74c3c;
}

.status-badge.low {
  background-color: #d6eaf8;
  color: #2980b9;
}

.status-normal {
  background-color: rgba(46, 204, 113, 0.1);
}

.status-high {
  background-color: rgba(231, 76, 60, 0.1);
}

.status-low {
  background-color: rgba(52, 152, 219, 0.1);
}

button {
  padding: 6px 12px;
  margin-right: 5px;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  transition: background-color 0.2s;
}

button:hover {
  background-color: #2980b9;
}

button:last-child {
  margin-right: 0;
  background-color: #e74c3c;
}

button:last-child:hover {
  background-color: #c0392b;
}
```

### PulseChart.css
```css
.pulse-chart {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.pulse-chart h2 {
  margin-top: 0;
  color: #2c3e50;
  font-size: 1.2rem;
  margin-bottom: 20px;
}
```

### PulseStats.css
```css
.pulse-stats {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.pulse-stats h2 {
  margin-top: 0;
  color: #2c3e50;
  font-size: 1.2rem;
  margin-bottom: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  margin-bottom: 20px;
}

.stat-card {
  background-color: #f8f9fa;
  border-radius: 6px;
  padding: 15px;
  text-align: center;
}

.stat-card h3 {
  margin-top: 0;
  margin-bottom: 10px;
  font-size: 14px;
  color: #7f8c8d;
}

.stat-card .value {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
}

.stat-card .value.normal {
  color: #27ae60;
}

.stat-card .value.high {
  color: #e74c3c;
}

.stat-card .value.low {
  color: #3498db;
}

.status-distribution h3 {
  font-size: 16px;
  margin-bottom: 15px;
  color: #2c3e50;
}

.status-bar {
  margin-bottom: 10px;
}

.status-label {
  font-size: 13px;
  margin-bottom: 5px;
  color: #7f8c8d;
}

.bar-container {
  height: 20px;
  background-color: #ecf0f1;
  border-radius: 10px;
  overflow: hidden;
}

.bar {
  height: 100%;
}

.bar.normal {
  background-color: #2ecc71;
}

.bar.high {
  background-color: #e74c3c;
}

.bar.low {
  background-color: #3498db;
}

.status-count {
  font-size: 12px;
  color: #95a5a6;
  margin-top: 3px;
  text-align: right;
}
```

## 4. Running the Application

1. **Install Dependencies**:
   ```bash
   npm install express cors body-parser
   npm install react-chartjs-2 chart.js
   ```

2. **Start the Backend Server**:
   ```bash
   node server.js
   ```

3. **Start the React Application**:
   ```bash
   npm start
   ```

4. **Access the Application**:
   - Open `http://localhost:3000` in your browser
   - The backend will be running on `http://localhost:5000`

## 5. IoT Device Simulation

The application includes a built-in IoT device simulator that:
- Connects/disconnects a virtual device
- Simulates pulse rate data with random values
- Sends data to the backend every 5 seconds
- Includes occasional spikes to simulate real-world variability

## 6. Features

- **Real-time Monitoring**: Chart updates as new data arrives
- **CRUD Operations**: Create, Read, Update, Delete pulse records
- **Device Management**: Connect/disconnect IoT devices
- **Data Visualization**: Interactive chart with status indicators
- **Statistics Dashboard**: Shows current, average, min, max BPM
- **Status Tracking**: Classifies readings as normal, high, or low
- **Responsive Design**: Works on desktop and mobile devices

This complete implementation provides a foundation you can extend with additional features like user authentication, alerts/notifications, or integration with real IoT hardware."# wearable-pulse-monitor-app" 
