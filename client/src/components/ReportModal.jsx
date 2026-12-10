import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import { geocodeLocation } from '../utils/geolocation';
import { AlertTriangleIcon, CrosshairIcon, MapPinIcon, CloseIcon } from './Icons';

const INCIDENT_TYPES = [
  { value: 'Harassment', label: 'Harassment' },
  { value: 'Theft', label: 'Theft / Snatching' },
  { value: 'Poor Lighting', label: 'Poor Lighting' },
  { value: 'Suspicious Activity', label: 'Suspicious' },
  { value: 'Assault', label: 'Assault / Danger' },
  { value: 'Safe Zone', label: 'Safe Zone' },
];

const ReportModal = () => {
  const {
    setActivePanel,
    upsertReport,
    userLocation,
    setUserLocation,
    selectedLocation,
    setMapFocusLocation,
  } = useContext(AppContext);

  const [type, setType] = useState('Harassment');
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [locationText, setLocationText] = useState(() => (selectedLocation ? 'Pinned Map Location' : ''));
  const [coordsOverride, setCoordsOverride] = useState(() => selectedLocation || null);
  const [submitting, setSubmitting] = useState(false);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(loc);
        setCoordsOverride(loc);
        setLocationText(`My GPS (${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)})`);
      },
      () => {
        alert('Could not access GPS. Please enter a landmark or tap a point on the map.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleUseMapPin = () => {
    if (!selectedLocation) return;
    setCoordsOverride(selectedLocation);
    setLocationText(`Pinned Location (${selectedLocation.lat.toFixed(4)}, ${selectedLocation.lng.toFixed(4)})`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) {
      alert('Please describe what is happening.');
      return;
    }

    setSubmitting(true);
    let targetCoords = coordsOverride;

    if (!targetCoords && locationText.trim()) {
      const geo = await geocodeLocation(locationText);
      if (geo) {
        targetCoords = { lat: geo.lat, lng: geo.lng };
      }
    }

    if (!targetCoords) {
      targetCoords = userLocation || { lat: 28.6315, lng: 77.2167 };
    }

    const payload = {
      lat: targetCoords.lat,
      lng: targetCoords.lng,
      type,
      description: locationText.trim() && !locationText.startsWith('My GPS') && !locationText.startsWith('Pinned')
        ? `${locationText.trim()}: ${description.trim()}`
        : description.trim(),
      reporter_name: reporterName.trim() || 'Community Member',
    };

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.report) {
        upsertReport({ ...data.report, formattedTime: 'Just now' }, true);
      } else {
        throw new Error('Server rejected report');
      }
    } catch {
      upsertReport(
        {
          id: Date.now(),
          ...payload,
          formattedTime: 'Just now',
          severity: type === 'Harassment' || type === 'Assault' || type === 'Theft' ? 'high' : type === 'Safe Zone' ? 'low' : 'medium',
        },
        true
      );
    }

    setMapFocusLocation({ lat: targetCoords.lat, lng: targetCoords.lng });
    setSubmitting(false);
    setActivePanel(null);
  };

  return (
    <div className="modal-backdrop" onClick={() => setActivePanel(null)}>
      <div className="surface-card modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangleIcon size={18} color="var(--danger-red)" />
            <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.05rem' }}>Report Live Incident</h3>
          </div>
          <button type="button" onClick={() => setActivePanel(null)} aria-label="Close report form" style={{ color: 'var(--text-muted)', padding: '4px' }}>
            <CloseIcon size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600', display: 'block', marginBottom: '6px', letterSpacing: '0.4px' }}>
              INCIDENT CATEGORY
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px' }}>
              {INCIDENT_TYPES.map((item) => {
                const active = type === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setType(item.value)}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      fontSize: '12.5px',
                      fontWeight: '600',
                      textAlign: 'left',
                      background: active ? 'rgba(239, 68, 68, 0.18)' : 'var(--bg-primary)',
                      border: `1px solid ${active ? 'var(--danger-red)' : 'var(--border)'}`,
                      color: active ? '#FFFFFF' : 'var(--text-secondary)',
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px', gap: '8px' }}>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600', letterSpacing: '0.4px' }}>
                LOCATION
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={handleUseGps}
                  style={{ fontSize: '11.5px', color: 'var(--primary-light)', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  <CrosshairIcon size={12} /> My GPS
                </button>
                {selectedLocation && (
                  <button
                    type="button"
                    onClick={handleUseMapPin}
                    style={{ fontSize: '11.5px', color: 'var(--safety-green)', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <MapPinIcon size={12} /> Map Pin
                  </button>
                )}
              </div>
            </div>
            <input
              type="text"
              value={locationText}
              onChange={(e) => {
                setLocationText(e.target.value);
                setCoordsOverride(null);
              }}
              placeholder="Landmark, street, or tap My GPS"
              style={{ width: '100%', fontSize: '13px' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600', display: 'block', marginBottom: '5px', letterSpacing: '0.4px' }}>
              DETAILS
            </label>
            <textarea
              placeholder="What happened? Include lighting, crowd, or safety context..."
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{ width: '100%', fontSize: '13px' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600', display: 'block', marginBottom: '5px', letterSpacing: '0.4px' }}>
              REPORTER (OPTIONAL)
            </label>
            <input
              type="text"
              placeholder="Anonymous"
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
              style={{ width: '100%', fontSize: '13px' }}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            style={{
              background: 'var(--danger-red-dark)',
              padding: '12px',
              borderRadius: '10px',
              color: '#FFFFFF',
              fontWeight: '600',
              fontSize: '14px',
              marginTop: '4px',
              minHeight: '44px',
            }}
          >
            {submitting ? 'Publishing Live Alert...' : 'Publish Live Report'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReportModal;
