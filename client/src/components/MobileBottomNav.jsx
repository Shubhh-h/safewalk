import React, { useContext } from 'react';
import { AppContext } from '../App';
import { NavigationIcon, ShareIcon, MessageIcon, ListIcon, AlertTriangleIcon } from './Icons';

const MobileBottomNav = () => {
  const { activePanel, setActivePanel, setSosActive } = useContext(AppContext);

  const navItemStyle = (isActive) => ({
    color: isActive ? 'var(--primary-light)' : 'var(--text-muted)',
    fontWeight: isActive ? '600' : '500',
    borderTop: isActive ? '2px solid var(--primary-light)' : '2px solid transparent',
  });

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <button
        type="button"
        onClick={() => setActivePanel(null)}
        style={navItemStyle(activePanel === null)}
      >
        <NavigationIcon size={18} />
        <span>Map</span>
      </button>

      <button
        type="button"
        onClick={() => setActivePanel(activePanel === 'share-location' ? null : 'share-location')}
        style={navItemStyle(activePanel === 'share-location')}
      >
        <ShareIcon size={18} />
        <span>Share</span>
      </button>

      <button
        type="button"
        onClick={() => setSosActive(true)}
        style={{
          color: '#FFFFFF',
          fontWeight: '700',
          borderTop: '2px solid transparent',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '28px',
            borderRadius: '14px',
            background: 'var(--danger-red)',
            boxShadow: '0 2px 10px rgba(239, 68, 68, 0.45)',
          }}
        >
          <AlertTriangleIcon size={15} color="#FFFFFF" />
        </span>
        <span style={{ color: '#FCA5A5', fontSize: '10px', letterSpacing: '0.4px' }}>SOS</span>
      </button>

      <button
        type="button"
        onClick={() => setActivePanel(activePanel === 'advisor' ? null : 'advisor')}
        style={navItemStyle(activePanel === 'advisor')}
      >
        <MessageIcon size={18} />
        <span>Advisor</span>
      </button>

      <button
        type="button"
        onClick={() => setActivePanel(activePanel === 'reports' ? null : 'reports')}
        style={navItemStyle(activePanel === 'reports')}
      >
        <ListIcon size={18} />
        <span>Reports</span>
      </button>
    </nav>
  );
};

export default MobileBottomNav;
