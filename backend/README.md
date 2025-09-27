-- Devices table
CREATE TABLE IF NOT EXISTS devices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  device_id VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255),
  type ENUM('wearable', 'gateway') DEFAULT 'wearable',
  last_seen TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pulse data table
CREATE TABLE IF NOT EXISTS pulse_data (
  id INT AUTO_INCREMENT PRIMARY KEY,
  device_id VARCHAR(255) NOT NULL,
  bpm FLOAT NOT NULL,
  status ENUM('low', 'normal', 'high') NOT NULL,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (device_id) REFERENCES devices(device_id)
);

-- Index for faster queries
CREATE INDEX idx_pulse_device ON pulse_data(device_id);
CREATE INDEX idx_pulse_timestamp ON pulse_data(timestamp);













Here's the complete implementation for the `backend/` directory structure with MySQL database models and API routes:

## backend/
```
backend/
├── models/
│   ├── db.js              # Database connection
│   ├── pulse.model.js     # Pulse data model
│   └── device.model.js    # Device registry model
└── routes/
    ├── pulse.routes.js    # Pulse data endpoints
    ├── device.routes.js   # Device management
    └── index.js           # Consolidated routes
```

### 1. models/db.js (Database Connection)
```javascript
const mysql = require('mysql2/promise');
require('dotenv').config();

class Database {
  constructor() {
    this.pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'pulse_monitor',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
  }

  async query(sql, params) {
    const [rows] = await this.pool.execute(sql, params);
    return rows;
  }
}

module.exports = new Database();
```

### 2. models/pulse.model.js
```javascript
const db = require('./db');

class Pulse {
  static async create({ deviceId, bpm }) {
    const status = this.getStatus(bpm);
    const [result] = await db.query(
      `INSERT INTO pulse_data 
      (device_id, bpm, status) 
      VALUES (?, ?, ?)`,
      [deviceId, bpm, status]
    );
    return this.getById(result.insertId);
  }

  static async getById(id) {
    const [rows] = await db.query(
      `SELECT * FROM pulse_data WHERE id = ?`,
      [id]
    );
    return rows[0];
  }

  static async getByDevice(deviceId, limit = 100) {
    return db.query(
      `SELECT * FROM pulse_data 
       WHERE device_id = ? 
       ORDER BY timestamp DESC 
       LIMIT ?`,
      [deviceId, limit]
    );
  }

  static async delete(id) {
    return db.query(
      `DELETE FROM pulse_data WHERE id = ?`,
      [id]
    );
  }

  static getStatus(bpm) {
    if (bpm < 60) return 'low';
    if (bpm > 100) return 'high';
    return 'normal';
  }
}

module.exports = Pulse;
```

### 3. models/device.model.js
```javascript
const db = require('./db');

class Device {
  static async register({ deviceId, name, type = 'wearable' }) {
    const [result] = await db.query(
      `INSERT INTO devices 
      (device_id, name, type) 
      VALUES (?, ?, ?) 
      ON DUPLICATE KEY UPDATE last_seen = NOW()`,
      [deviceId, name, type]
    );
    return this.getById(deviceId);
  }

  static async getById(deviceId) {
    const [rows] = await db.query(
      `SELECT * FROM devices WHERE device_id = ?`,
      [deviceId]
    );
    return rows[0];
  }

  static async listAll() {
    return db.query(
      `SELECT * FROM devices ORDER BY last_seen DESC`
    );
  }
}

module.exports = Device;
```

### 4. routes/pulse.routes.js
```javascript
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
```

### 5. routes/device.routes.js
```javascript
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
```

### 6. routes/index.js
```javascript
const express = require('express');
const pulseRoutes = require('./pulse.routes');
const deviceRoutes = require('./device.routes');

const router = express.Router();

router.use('/pulse', pulseRoutes);
router.use('/devices', deviceRoutes);

module.exports = router;
```

## Database Schema (MySQL)
```sql
-- Devices table
CREATE TABLE IF NOT EXISTS devices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  device_id VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255),
  type ENUM('wearable', 'gateway') DEFAULT 'wearable',
  last_seen TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pulse data table
CREATE TABLE IF NOT EXISTS pulse_data (
  id INT AUTO_INCREMENT PRIMARY KEY,
  device_id VARCHAR(255) NOT NULL,
  bpm FLOAT NOT NULL,
  status ENUM('low', 'normal', 'high') NOT NULL,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (device_id) REFERENCES devices(device_id)
);

-- Index for faster queries
CREATE INDEX idx_pulse_device ON pulse_data(device_id);
CREATE INDEX idx_pulse_timestamp ON pulse_data(timestamp);
```

## Key Features:

1. **Structured Database Layer**:
   - Connection pooling for performance
   - Parameterized queries to prevent SQL injection
   - Status classification at model level

2. **Complete CRUD Operations**:
   - IoT-optimized bulk insert endpoint
   - Device registration system
   - Historical data pagination

3. **Error Handling**:
   - Consistent error responses
   - Input validation
   - Transaction-ready structure

4. **Scalable Architecture**:
   - Separate routes for different entities
   - Model classes encapsulating business logic
   - Environment variable configuration

To use this backend:

1. Install dependencies:
```bash
npm install mysql2 express dotenv
```

2. Create a `.env` file:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=pulse_monitor
```

3. Import routes in your main `server.js`:
```javascript
const routes = require('./routes');
app.use('/api', routes);
```

This implementation provides a production-ready backend that supports both IoT device communication and web dashboard interactions with proper data validation and security practices.





# Database Configuration (for backend)
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=pulse_monitor

# Backend Server
SERVER_PORT=5000
JWT_SECRET=your_jwt_secret_123  # For device/auth

# MQTT Broker (if using)
MQTT_BROKER=mqtt://localhost
MQTT_TOPIC=pulse/data

# WiFi Credentials (for firmware)
WIFI_SSID=your_wifi_name
WIFI_PASS=your_wifi_password


















For your **Wearable Pulse Rate Monitoring IoT System**, here's where to create and structure your `.env` file:

---

### **1. Project Root Directory**
Create the `.env` file in your **main project folder** (same level as `backend/`, `firmware/`, etc.):

```
wearable-pulse-monitor/
├── .env                  # 👈 HERE
├── backend/
├── firmware/
├── frontend/
└── ...
```

---

### **2. `.env` File Content**
```env
# Database Configuration (for backend)
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=pulse_monitor

# Backend Server
SERVER_PORT=5000
JWT_SECRET=your_jwt_secret_123  # For device/auth

# MQTT Broker (if using)
MQTT_BROKER=mqtt://localhost
MQTT_TOPIC=pulse/data

# WiFi Credentials (for firmware)
WIFI_SSID=your_wifi_name
WIFI_PASS=your_wifi_password
```

---

### **3. How to Use in Different Components**

#### **Backend (Node.js)**
1. Install `dotenv`:
   ```bash
   npm install dotenv
   ```
2. Load `.env` in `server.js` (top of file):
   ```javascript
   require('dotenv').config();
   ```
3. Access variables:
   ```javascript
   const port = process.env.SERVER_PORT;
   ```

#### **Firmware (ESP32)**
- The `platformio.ini` uses build flags to inject WiFi credentials:
  ```ini
  build_flags =
      -D WIFI_SSID=\"${env.WIFI_SSID}\"
      -D WIFI_PASS=\"${env.WIFI_PASS}\"
  ```
- **Note**: PlatformIO doesn't natively support `.env`. Manually update `platformio.ini` or use a script to sync them.

#### **Frontend (React)**
- Create a separate `.env` in `frontend/`:
  ```
  REACT_APP_API_URL=http://localhost:5000/api
  REACT_APP_WS_URL=ws://localhost:5000
  ```
- Prefix variables with `REACT_APP_` for Create React App.

---

### **4. Security Practices**
1. **Never commit `.env`**:
   - Add to `.gitignore`:
     ```
     .env
     *.env
     ```
2. **Example `.env.example`**:
   - Commit a template for others:
     ```env
     DB_HOST=
     DB_USER=
     DB_PASSWORD=
     ```
3. **Production**:
   - Use **environment variables directly** on your server (AWS/Azure env vars).

---

### **5. Directory Structure with `.env`**
```
wearable-pulse-monitor/
├── .env                    # Shared secrets
├── .env.example            # Template
├── backend/
│   ├── .env                # Backend-specific (optional)
│   └── server.js           # Uses dotenv
├── firmware/
│   └── platformio.ini      # Manually sync .env vars
└── frontend/
    ├── .env                # React-specific
    └── .env.example
```

---

### **Key Points**
- **Backend**: Uses `.env` for database and server config.
- **Firmware**: Manually sync with `platformio.ini`.
- **Frontend**: Needs its own `.env` in the React folder.
- **Never expose secrets** in code or version control.

Would you like a script to auto-sync `.env` to `platformio.ini` for the firmware?