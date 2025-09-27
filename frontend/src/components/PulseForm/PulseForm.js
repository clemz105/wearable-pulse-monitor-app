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