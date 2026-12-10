import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import { formatRelativeTime } from '../utils/navigation';
import { AlertTriangleIcon, CloseIcon, PlusIcon } from './Icons';

const sampleIndiaIncidents = [
  { id: 1, city: 'Delhi', location: 'Connaught Place, New Delhi', type: 'Harassment', desc: 'Group loitering near metro gate 4 late at night.', time: '10m ago', severity: 'high', verified: true },
  { id: 2, city: 'Mumbai', location: 'Andheri West, Mumbai', type: 'Poor Lighting', desc: 'Streetlights out along SV Road stretch.', time: '25m ago', severity: 'medium', verified: true },
  { id: 3, city: 'Bengaluru', location: 'Koramangala 5th Block, Bengaluru', type: 'Theft', desc: 'Snatching incident reported near 80 Feet Road.', time: '42m ago', severity: 'high', verified: true },
  { id: 4, city: 'Kolkata', location: 'Park Street, Kolkata', type: 'Safe Zone', desc: 'Active police booth and CCTV surveillance verified.', time: '1h ago', severity: 'low', verified: true },
  { id: 5, city: 'Hyderabad', location: 'Banjara Hills Road 12, Hyderabad', type: 'Suspicious Activity', desc: 'Unidentified vehicle parked near residential park.', time: '2h ago', severity: 'medium', verified: false },
  { id: 6, city: 'Chennai', location: 'T Nagar, Chennai', type: 'Police Patrol', desc: 'Regular PCR van night patrolling active.', time: '3h ago', severity: 'low', verified: true },
];

const CommunityReports = () => {
  const { setActivePanel, communityReports, setMapFocusLocation } = useContext(AppContext);
  const [activeTab, setActiveTab] = useState('user-reports');

  const handleViewOnMap = (r) => {
    if (r.lat && r.lng) {
      setMapFocusLocation({ lat: r.lat, lng: r.lng });
      setActivePanel(null);
    }
  };

  const severityColor = (sev) => (sev === 'high' ? 'var(--danger-red)' : sev === 'medium' ? 'var(--warning-amber)' : 'var(--safety-green)');

  return (
    <div className="surface-card side-drawer" style={{ padding: '16px 18px', gap: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertTriangleIcon size={17} color="var(--danger-red)" />
          <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1rem' }}>Live Safety Feed</h3>
        </div>
        <button type="button" onClick={() => setActivePanel(null)} aria-label="Close reports" style={{ color: 'var(--text-muted)', padding: '4px', display: 'inline-flex' }}>
          <CloseIcon size={18} />
        </button>
      </div>

      <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-primary)', padding: '4px', borderRadius: '10px', border: '1px solid var(--border)' }}>
        <button
          type="button"
          onClick={() => setActiveTab('user-reports')}
          style={{
            flex: 1,
            padding: '7px 6px',
            borderRadius: '7px',
            fontSize: '12px',
            fontWeight: '600',
            background: activeTab === 'user-reports' ? 'var(--primary)' : 'transparent',
            color: activeTab === 'user-reports' ? '#FFFFFF' : 'var(--text-muted)',
          }}
        >
          Live Map ({communityReports.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('live-india')}
          style={{
            flex: 1,
            padding: '7px 6px',
            borderRadius: '7px',
            fontSize: '12px',
            fontWeight: '600',
            background: activeTab === 'live-india' ? 'var(--primary)' : 'transparent',
            color: activeTab === 'live-india' ? '#FFFFFF' : 'var(--text-muted)',
          }}
        >
          City Alerts
        </button>
      </div>

      <button
        type="button"
        onClick={() => setActivePanel('add-report')}
        style={{
          background: 'var(--danger-red-dark)',
          padding: '11px',
          borderRadius: '10px',
          color: '#FFFFFF',
          fontWeight: '600',
          fontSize: '13px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '7px',
          minHeight: '42px',
        }}
      >
        <PlusIcon size={15} />
        <span>Report Live Incident</span>
      </button>

      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', paddingBottom: '6px' }}>
        {activeTab === 'user-reports' ? (
          communityReports.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px 10px', color: 'var(--text-muted)', fontSize: '13px' }}>
              No live reports yet. Tap &ldquo;Report Live Incident&rdquo; to alert nearby walkers.
            </div>
          ) : (
            communityReports.map((r, idx) => (
              <div
                key={r.id || idx}
                onClick={() => handleViewOnMap(r)}
                style={{
                  background: 'var(--bg-elevated)',
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)' }}>{r.type}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    {r.formattedTime || formatRelativeTime(r.created_at)}
                  </span>
                </div>
                <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', margin: '5px 0', lineHeight: 1.4 }}>{r.description}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', fontSize: '11px' }}>
                  <span style={{ color: severityColor(r.severity), fontWeight: '600' }}>
                    {r.severity === 'high' ? 'High Risk' : r.severity === 'low' ? 'Safe Zone' : 'Caution'}
                  </span>
                  {r.lat && <span style={{ color: 'var(--primary-light)', fontWeight: '600' }}>Locate on map</span>}
                </div>
              </div>
            ))
          )
        ) : (
          sampleIndiaIncidents.map((item) => (
            <div key={item.id} style={{ background: 'var(--bg-elevated)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', fontWeight: '600', background: 'rgba(59, 130, 246, 0.16)', color: 'var(--primary-light)', padding: '2px 8px', borderRadius: '5px' }}>
                  {item.city}
                </span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.time}</span>
              </div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', marginTop: '6px' }}>
                {item.type} — {item.location}
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '4px 0 0 0', lineHeight: 1.4 }}>
                {item.desc}
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', fontSize: '11px' }}>
                <span style={{ color: severityColor(item.severity), fontWeight: '600' }}>
                  {item.severity.toUpperCase()} RISK
                </span>
                {item.verified && <span style={{ color: 'var(--safety-green)' }}>Verified</span>}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CommunityReports;
