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