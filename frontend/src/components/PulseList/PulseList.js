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