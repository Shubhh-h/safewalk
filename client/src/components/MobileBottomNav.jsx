import React, { useContext } from 'react';
import { AppContext } from '../App';

const MobileBottomNav = () => {
  const { activePanel, setActivePanel, setSosActive } = useContext(AppContext);

  return (
    <div className="mobile-bottom-nav glass-panel">
      <button 
        onClick={() => setActivePanel(null)}
        style={{ color: activePanel === null ? 'var(--accent)' : '#94A3B8' }}
      >
        <span style={{ fontSize: '18px' }}>🗺️</span>
        <span>Map</span>
      </button>

      <button 
        onClick={() => setActivePanel('share-location')}
        style={{ color: activePanel === 'share-location' ? 'var(--accent)' : '#94A3B8' }}
      >
        <span style={{ fontSize: '18px' }}>📍</span>
        <span>Share</span>
      </button>

      <button 
        onClick={() => setSosActive(true)}
        style={{ color: 'var(--danger-red)', fontWeight: 'bold' }}
      >
        <span style={{ fontSize: '20px' }}>🚨</span>
        <span style={{ color: 'var(--danger-red)' }}>SOS</span>
      </button>

      <button 
        onClick={() => setActivePanel('advisor')}
        style={{ color: activePanel === 'advisor' ? 'var(--accent)' : '#94A3B8' }}
      >
        <span style={{ fontSize: '18px' }}>🤖</span>
        <span>Advisor</span>
      </button>

      <button 
        onClick={() => setActivePanel('reports')}
        style={{ color: activePanel === 'reports' ? 'var(--accent)' : '#94A3B8' }}
      >
        <span style={{ fontSize: '18px' }}>📋</span>
        <span>Reports</span>
      </button>
    </div>
  );
};

export default MobileBottomNav;
