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