import React, { useState, useContext } from 'react';
import { AppContext } from '../App';
import { ChevronIcon } from './Icons';

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { communityReports } = useContext(AppContext);

  if (collapsed) {
    return (
      <div className="surface-card sidebar-container" style={{ width: '48px', height: '100%', borderRadius: 0, borderTop: 'none', borderBottom: 'none', borderLeft: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '16px' }}>
        <button type="button" onClick={() => setCollapsed(false)} aria-label="Expand sidebar" style={{ color: 'var(--text-secondary)', padding: '6px' }}>
          <ChevronIcon direction="right" size={18} />
        </button>
      </div>
    );
  }

  return (
    <div className="surface-card sidebar-container" style={{ width: '280px', height: '100%', borderRadius: 0, borderTop: 'none', borderLeft: 'none', borderBottom: 'none', padding: '18px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1rem', fontWeight: '600' }}>Area Overview</h3>
        <button type="button" onClick={() => setCollapsed(true)} aria-label="Collapse sidebar" style={{ color: 'var(--text-muted)', padding: '4px' }}>
          <ChevronIcon direction="left" size={18} />
        </button>
      </div>

      <div style={{ background: 'var(--bg-elevated)', padding: '14px', borderRadius: '10px', border: '1px solid var(--border)' }}>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '10px', fontWeight: '600' }}>Live Telemetry</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '13px' }}>
          <span>Active Reports</span>
          <span className="tabular-nums" style={{ color: 'var(--text-primary)', fontWeight: '700' }}>{communityReports.length}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '13px', marginTop: '8px' }}>
          <span>Safe Zones</span>
          <span className="tabular-nums" style={{ color: 'var(--safety-green)', fontWeight: '700' }}>12</span>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '10px', fontWeight: '600' }}>Recent Activity</div>
        {communityReports.slice(0, 4).map((r, i) => (
          <div key={r.id || i} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
            <div style={{ fontSize: '12.5px', fontWeight: '600', color: 'var(--text-primary)' }}>{r.type}</div>
            <p style={{ margin: '3px 0 4px 0', fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.35 }}>{r.description}</p>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{r.formattedTime || 'Recently'}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
