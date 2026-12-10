import React, { useContext } from 'react';
import { AppContext } from '../App';
import { AlertTriangleIcon, CloseIcon } from './Icons';

const LiveCrimeAlertToast = () => {
  const { activeReport, setActiveReport, setMapFocusLocation, setActivePanel } = useContext(AppContext);

  if (!activeReport) return null;

  const handleFlyTo = () => {
    if (activeReport.lat && activeReport.lng) {
      setMapFocusLocation({ lat: activeReport.lat, lng: activeReport.lng });
      setActivePanel(null);
    }
  };

  return (
    <div
      className="surface-card live-crime-toast"
      onClick={handleFlyTo}
      style={{ cursor: 'pointer' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
        <span style={{ display: 'inline-flex', padding: '7px', borderRadius: '8px', background: 'rgba(255,255,255,0.14)', flexShrink: 0 }}>
          <AlertTriangleIcon size={18} color="#FFFFFF" />
        </span>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: '#FEE2E2', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Live Incident Alert · Tap to Locate
          </div>
          <div style={{ fontSize: '13.5px', fontWeight: '600', color: '#FFFFFF', marginTop: '1px' }}>
            {activeReport.type} <span style={{ fontSize: '11.5px', fontWeight: '400', color: '#FECACA' }}>· {activeReport.formattedTime || 'Just now'}</span>
          </div>
          <div style={{ fontSize: '12px', color: '#FEE2E2', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {activeReport.description || 'Incident marker added to map'}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setActiveReport(null);
        }}
        aria-label="Dismiss alert"
        style={{ color: '#FFFFFF', padding: '6px', flexShrink: 0, display: 'inline-flex' }}
      >
        <CloseIcon size={18} />
      </button>
    </div>
  );
};

export default LiveCrimeAlertToast;
