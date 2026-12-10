import React, { useContext } from 'react';
import { AppContext } from '../App';
import { CrosshairIcon, FlameIcon, AlertTriangleIcon, ListIcon } from './Icons';

const HeatmapToggle = () => {
  const { heatmapVisible, setHeatmapVisible, setActivePanel, communityReports, setUserLocation, setMapFocusLocation } = useContext(AppContext);

  const handleLocateMe = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setUserLocation(loc);
          setMapFocusLocation({ ...loc });
        },
        () => {
          const fallback = { lat: 28.6139, lng: 77.2090 };
          setUserLocation(fallback);
          setMapFocusLocation({ ...fallback });
        }
      );
    }
  };

  return (
    <div className="surface-card heatmap-toggle">
      <button
        type="button"
        onClick={handleLocateMe}
        title="Center on my location"
        aria-label="Center on my location"
        style={{
          padding: '6px 10px',
          borderRadius: '18px',
          fontSize: '12px',
          fontWeight: '600',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border)',
          color: 'var(--text-primary)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
        }}
      >
        <CrosshairIcon size={14} />
        <span className="desktop-only">Locate</span>
      </button>

      <button
        type="button"
        onClick={() => setHeatmapVisible(!heatmapVisible)}
        style={{
          padding: '6px 12px',
          borderRadius: '18px',
          fontSize: '12px',
          fontWeight: '600',
          background: heatmapVisible ? 'rgba(239, 68, 68, 0.2)' : 'var(--bg-elevated)',
          border: heatmapVisible ? '1px solid rgba(239, 68, 68, 0.45)' : '1px solid var(--border)',
          color: heatmapVisible ? '#FCA5A5' : 'var(--text-secondary)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
        }}
      >
        <FlameIcon size={14} />
        <span className="desktop-only">{heatmapVisible ? 'Heatmap On' : 'Heatmap Off'}</span>
        <span className="mobile-only">{heatmapVisible ? 'Heat' : 'Heat Off'}</span>
      </button>

      <button
        type="button"
        className="desktop-only"
        onClick={() => setActivePanel('reports')}
        style={{
          padding: '6px 12px',
          borderRadius: '18px',
          fontSize: '12px',
          fontWeight: '600',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border)',
          color: 'var(--text-secondary)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
        }}
      >
        <ListIcon size={14} />
        <span className="tabular-nums">Reports{communityReports.length > 0 ? ` (${communityReports.length})` : ''}</span>
      </button>

      <button
        type="button"
        className="mobile-only"
        onClick={() => setActivePanel('add-report')}
        style={{
          padding: '6px 10px',
          borderRadius: '18px',
          fontSize: '12px',
          fontWeight: '600',
          background: 'var(--danger-red-dark)',
          color: '#FFFFFF',
          alignItems: 'center',
          gap: '4px',
        }}
      >
        <AlertTriangleIcon size={13} />
        <span>Report</span>
      </button>
    </div>
  );
};

export default HeatmapToggle;
