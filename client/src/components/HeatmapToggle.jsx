import React, { useContext } from 'react';
import { AppContext } from '../AppContext';

const HeatmapToggle = () => {
  const { heatmapVisible, setHeatmapVisible, reportsVisible, setReportsVisible, heatPoints } = useContext(AppContext);
  return (
    <div className="glass-panel map-layers" style={{ position: 'absolute', top: '20px', right: '20px', zIndex: 10, display: 'flex', gap: '10px', padding: '10px' }}>
      <button 
        onClick={() => setHeatmapVisible(!heatmapVisible)}
        aria-pressed={heatmapVisible}
        disabled={!heatPoints.length}
        style={{ padding: '8px 16px', borderRadius: '20px', background: heatmapVisible ? 'var(--primary)' : 'var(--bg-surface)' }}
      >
        {heatPoints.length ? 'Sample heatmap' : 'No heatmap data'}
      </button>
      <button 
        onClick={() => setReportsVisible(!reportsVisible)}
        aria-pressed={reportsVisible}
        style={{ padding: '8px 16px', borderRadius: '20px', background: reportsVisible ? 'var(--accent)' : 'var(--bg-surface)', color: reportsVisible ? 'black' : 'white' }}
      >
        Reports
      </button>
    </div>
  );
};

export default HeatmapToggle;
