import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../App';

const sampleIndiaIncidents = [
  { id: 1, city: 'Delhi', location: 'Connaught Place, New Delhi', type: 'Harassment', desc: 'Group loitering near metro gate 4 late at night.', time: '10 mins ago', severity: 'high', verified: true },
  { id: 2, city: 'Mumbai', location: 'Andheri West, Mumbai', type: 'Poor Lighting', desc: 'Streetlights out along SV Road stretch.', time: '25 mins ago', severity: 'medium', verified: true },
  { id: 3, city: 'Bengaluru', location: 'Koramangala 5th Block, Bengaluru', type: 'Theft', desc: 'Snatching incident reported near 80 Feet Road.', time: '42 mins ago', severity: 'high', verified: true },
  { id: 4, city: 'Kolkata', location: 'Park Street, Kolkata', type: 'Safe Zone', desc: 'Active police booth and CCTV surveillance verified.', time: '1 hour ago', severity: 'low', verified: true },
  { id: 5, city: 'Hyderabad', location: 'Banjara Hills Road 12, Hyderabad', type: 'Suspicious Activity', desc: 'Unidentified vehicle parked near residential park.', time: '2 hours ago', severity: 'medium', verified: false },
  { id: 6, city: 'Chennai', location: 'T Nagar, Chennai', type: 'Police Patrol', desc: 'Regular PCR van night patrolling active.', time: '3 hours ago', severity: 'low', verified: true },
  { id: 7, city: 'Pune', location: 'Viman Nagar, Pune', type: 'Poor Lighting', desc: 'Dark alleyway near Phoenix Marketcity back gate.', time: '4 hours ago', severity: 'medium', verified: true }
];

const CommunityReports = () => {
  const { setActivePanel, communityReports, setRouteStart, setRouteEnd } = useContext(AppContext);
  const [activeTab, setActiveTab] = useState('live-india'); // 'live-india' or 'user-reports'

  return (
    <div className="glass-panel" style={{
      position: 'fixed', right: '0', top: '60px', bottom: '0',
      width: 'min(92vw, 360px)', zIndex: 50, padding: '20px',
      display: 'flex', flexDirection: 'column', gap: '15px',
      animation: 'slideInRight 0.3s ease',
      borderRight: 'none', borderTop: 'none', borderBottom: 'none'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0, color: '#FFFFFF', fontWeight: 'bold' }}>🚨 India Crime Feed</h3>
        <button onClick={() => setActivePanel(null)} style={{ fontSize: '22px', color: '#94A3B8' }}>&times;</button>
      </div>

      <div style={{ display: 'flex', gap: '6px', background: 'rgba(30, 41, 59, 0.8)', padding: '4px', borderRadius: '8px' }}>
        <button 
          onClick={() => setActiveTab('live-india')}
          style={{ flex: 1, padding: '6px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', background: activeTab === 'live-india' ? 'var(--primary)' : 'transparent', color: activeTab === 'live-india' ? 'white' : '#94A3B8' }}
        >
          🇮🇳 Live India Feeds
        </button>
        <button 
          onClick={() => setActiveTab('user-reports')}
          style={{ flex: 1, padding: '6px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', background: activeTab === 'user-reports' ? 'var(--primary)' : 'transparent', color: activeTab === 'user-reports' ? 'white' : '#94A3B8' }}
        >
          💬 User Reports ({communityReports.length})
        </button>
      </div>

      <button 
        onClick={() => setActivePanel('add-report')} 
        style={{ background: 'var(--primary)', padding: '10px', borderRadius: '8px', color: 'white', fontWeight: 'bold', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
        className="hover-glow"
      >
        <span>+ Report Incident in Your Area</span>
      </button>

      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {activeTab === 'live-india' ? (
          sampleIndiaIncidents.map(item => (
            <div key={item.id} style={{ background: 'rgba(30, 41, 59, 0.7)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', fontWeight: 'bold', background: 'var(--primary)', color: 'white', padding: '2px 8px', borderRadius: '4px' }}>
                  {item.city}
                </span>
                <span style={{ fontSize: '10px', color: '#94A3B8' }}>{item.time}</span>
              </div>

              <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#FFFFFF', marginTop: '6px' }}>
                {item.type} — {item.location}
              </div>

              <p style={{ fontSize: '12px', color: '#CBD5E1', margin: '4px 0 0 0' }}>
                {item.desc}
              </p>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', fontSize: '10px' }}>
                <span style={{ color: item.severity === 'high' ? 'var(--danger-red)' : item.severity === 'medium' ? 'var(--warning-amber)' : 'var(--safety-green)', fontWeight: 'bold' }}>
                  ● {item.severity.toUpperCase()} RISK
                </span>
                {item.verified && <span style={{ color: 'var(--accent)' }}>✓ Police Verified</span>}
              </div>
            </div>
          ))
        ) : (
          communityReports.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px 10px', color: '#94A3B8', fontSize: '13px' }}>
              No community reports submitted yet today. Be the first to report an incident!
            </div>
          ) : (
            communityReports.map((r, idx) => (
              <div key={idx} style={{ background: 'rgba(30, 41, 59, 0.7)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)' }}>
                <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#FFFFFF' }}>{r.type}</div>
                <p style={{ fontSize: '12px', color: '#CBD5E1', margin: '4px 0' }}>{r.description}</p>
                <div style={{ fontSize: '10px', color: '#94A3B8' }}>By: {r.reporter_name || 'Anonymous'}</div>
              </div>
            ))
          )
        )}
      </div>
    </div>
  );
};

export default CommunityReports;
