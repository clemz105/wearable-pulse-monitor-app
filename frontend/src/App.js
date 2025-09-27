import React, { useState, useEffect } from 'react';
import PulseList from './components/PulseList/PulseList';
import PulseForm from './components/PulseForm/PulseForm';
import PulseChart from './components/PulseChart/PulseChart';
import PulseStats from './components/PulseStats/PulseStats';
import IoTConnection from './components/IoTConnection/IoTConnection';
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