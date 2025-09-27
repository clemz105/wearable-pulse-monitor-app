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
  const avgBpm = (bpmValues.reduce((sum, bpm) => sum + bpm, 0) / bpmValues.length) || 0;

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