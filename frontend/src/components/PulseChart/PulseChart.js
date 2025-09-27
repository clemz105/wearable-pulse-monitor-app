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