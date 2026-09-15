import React, { useState } from 'react';

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  
  if (collapsed) {
    return (
      <div className="glass-panel sidebar-container" style={{ width: '50px', height: '100%', borderRadius: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '20px' }}>
        <button onClick={() => setCollapsed(false)} style={{ color: '#FFFFFF', fontSize: '18px' }}>&rarr;</button>
      </div>
    );
  }

  return (
    <div className="glass-panel sidebar-container" style={{ width: '320px', height: '100%', borderRadius: 0, borderTop: 'none', borderLeft: 'none', borderBottom: 'none', padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0, color: '#FFFFFF', fontWeight: 'bold' }}>Area Info</h3>
        <button onClick={() => setCollapsed(true)} style={{ color: '#94A3B8', fontSize: '18px' }}>&larr;</button>
      </div>
      <div style={{ background: 'rgba(30, 41, 59, 0.85)', padding: '15px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)' }}>
        <h4 style={{ margin: '0 0 10px 0', color: '#FFFFFF' }}>Quick Stats</h4>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#E2E8F0', fontWeight: '500' }}>
          <span>Total Reports</span>
          <span style={{ color: '#FFFFFF', fontWeight: 'bold' }}>124</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#E2E8F0', fontWeight: '500', marginTop: '6px' }}>
          <span>Safe Zones</span>
          <span style={{ color: 'var(--safety-green)', fontWeight: 'bold' }}>12</span>
        </div>
      </div>
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <h4 style={{ margin: '0 0 10px 0', color: '#FFFFFF' }}>Recent Activity</h4>
        <div style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
          <p style={{ margin: '0 0 5px 0', fontSize: '0.9rem', color: '#F1F5F9' }}>Safe zone verified near Connaught Place</p>
          <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>2 hours ago</span>
        </div>
        <div style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
          <p style={{ margin: '0 0 5px 0', fontSize: '0.9rem', color: '#F1F5F9' }}>Poor lighting reported in Karol Bagh</p>
          <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>5 hours ago</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
