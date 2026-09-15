import React, { useContext } from 'react';
import { AppContext } from '../App';

const LiveCrimeAlertToast = () => {
  const { activeReport, setActiveReport, setRouteStart } = useContext(AppContext);

  if (!activeReport) return null;

  const handleFlyTo = () => {
    // Setting routeStart or triggering map flyto
    setRouteStart({ lat: activeReport.lat, lng: activeReport.lng });
  };

  return (
    <div className="glass-panel" style={{
      position: 'fixed', top: '75px', left: '50%', transform: 'translateX(-50%)',
      zIndex: 2000, width: 'min(92vw, 420px)', padding: '14px 20px',
      background: 'rgba(255, 23, 68, 0.95)', border: '2px solid #FFFFFF',
      boxShadow: '0 8px 30px rgba(255, 23, 68, 0.6)', borderRadius: '14px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '15px',
      animation: 'slideUp 0.3s ease'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ fontSize: '24px' }}>🚨</span>
        <div>
          <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            CRIME REPORTED LIVE!
          </div>
          <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#FFFFFF', marginTop: '2px' }}>
            {activeReport.type} — <span style={{ fontSize: '12px', fontWeight: 'normal' }}>{activeReport.formattedTime}</span>
          </div>
          <div style={{ fontSize: '11px', color: '#FFE0E6', marginTop: '2px' }}>
            {activeReport.description || 'Pulsing Red Marker added to map'}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-end' }}>
        <button 
          onClick={() => setActiveReport(null)}
          style={{ fontSize: '18px', color: '#FFFFFF', padding: '0 4px' }}
        >
          &times;
        </button>
      </div>
    </div>
  );
};

export default LiveCrimeAlertToast;
