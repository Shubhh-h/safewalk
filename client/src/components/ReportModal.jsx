import React, { useContext, useState } from 'react';
import { AppContext } from '../App';

const ReportModal = () => {
  const { setActivePanel, communityReports, setCommunityReports, setActiveReport, userLocation } = useContext(AppContext);
  const [type, setType] = useState('Harassment');
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [locationText, setLocationText] = useState('Connaught Place, Delhi');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!description.trim()) {
      alert("Please provide a brief description of the incident.");
      return;
    }

    // Default to userLocation or Delhi center coordinates
    const lat = userLocation ? userLocation.lat : 28.6315 + (Math.random() * 0.02 - 0.01);
    const lng = userLocation ? userLocation.lng : 77.2167 + (Math.random() * 0.02 - 0.01);
    const now = new Date();
    const formattedTime = `Just Now (${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`;

    const newReport = {
      id: Date.now(),
      lat,
      lng,
      type,
      description,
      reporter_name: reporterName || 'Community Member',
      formattedTime,
      severity: type === 'Harassment' || type === 'Assault' ? 'high' : 'medium'
    };

    setCommunityReports([newReport, ...communityReports]);
    setActiveReport(newReport);
    setActivePanel(null);
  };

  return (
    <div className="glass-panel" style={{
      position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
      width: 'min(92vw, 440px)', zIndex: 200, padding: '25px',
      display: 'flex', flexDirection: 'column', gap: '15px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0, color: '#FFFFFF', fontWeight: 'bold' }}>🚨 Report Real-Time Crime</h3>
        <button onClick={() => setActivePanel(null)} style={{ fontSize: '20px', color: '#94A3B8' }}>&times;</button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div>
          <label style={{ fontSize: '12px', color: '#94A3B8', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>INCIDENT TYPE</label>
          <select 
            value={type} 
            onChange={(e) => setType(e.target.value)}
            style={{ width: '100%', fontSize: '13px' }}
          >
            <option value="Harassment">🚨 Harassment / Stalking</option>
            <option value="Theft">👜 Theft / Robbery</option>
            <option value="Poor Lighting">💡 Poorly Lit / Dark Spot</option>
            <option value="Suspicious Activity">👁️ Suspicious Activity</option>
            <option value="Assault">⚠️ Assault / Danger Zone</option>
            <option value="Safe Zone">🛡️ Verified Safe Zone</option>
          </select>
        </div>

        <div>
          <label style={{ fontSize: '12px', color: '#94A3B8', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>LOCATION / LANDMARK</label>
          <input 
            type="text" 
            value={locationText}
            onChange={(e) => setLocationText(e.target.value)}
            placeholder="e.g. Connaught Place Gate 4"
            style={{ width: '100%', fontSize: '13px' }}
          />
        </div>

        <div>
          <label style={{ fontSize: '12px', color: '#94A3B8', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>WHAT HAPPENED? (REAL-TIME DETAILS)</label>
          <textarea 
            placeholder="Describe what occurred, time, and safety notes..." 
            rows="3" 
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{ width: '100%', fontSize: '13px' }}
          />
        </div>

        <div>
          <label style={{ fontSize: '12px', color: '#94A3B8', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>YOUR NAME (OPTIONAL)</label>
          <input 
            type="text" 
            placeholder="Anonymous or Your Name"
            value={reporterName}
            onChange={(e) => setReporterName(e.target.value)}
            style={{ width: '100%', fontSize: '13px' }}
          />
        </div>

        <button 
          type="submit"
          className="hover-glow"
          style={{ background: 'var(--danger-red)', padding: '12px', borderRadius: '10px', color: 'white', fontWeight: 'bold', fontSize: '14px', marginTop: '6px' }}
        >
          🚨 Broadcast Live Crime Alert
        </button>
      </form>
    </div>
  );
};

export default ReportModal;
