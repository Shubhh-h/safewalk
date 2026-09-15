import React, { useContext } from 'react';
import { AppContext } from '../App';

const Navbar = () => {
  const { setActivePanel } = useContext(AppContext);
  return (
    <nav className="glass-panel" style={{ height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', zIndex: 60, borderRadius: 0, borderTop: 'none', borderLeft: 'none', borderRight: 'none' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.5rem', fontWeight: 'bold', color: '#FFFFFF' }}>
        🚶‍♀️ SafeWalk
      </div>
      <div style={{ flex: 1, maxWidth: '400px', margin: '0 20px' }}>
        <input type="text" placeholder="Search areas in India..." style={{ width: '100%' }} />
      </div>
      <div className="desktop-only" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <button onClick={() => setActivePanel('share-location')} style={{ background: 'var(--primary)', color: 'white', padding: '6px 14px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px' }} className="hover-glow">
          📍 Share Live Location
        </button>
        <button onClick={() => setActivePanel('advisor')} style={{ color: '#E2E8F0', fontWeight: '500' }}>AI Advisor</button>
        <button onClick={() => setActivePanel('reports')} style={{ color: '#E2E8F0', fontWeight: '500' }}>Reports</button>
        <button onClick={() => setActivePanel('contacts')} style={{ color: '#E2E8F0', fontWeight: '500' }}>Contacts</button>
      </div>
    </nav>
  );
};

export default Navbar;
