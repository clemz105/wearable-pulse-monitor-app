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