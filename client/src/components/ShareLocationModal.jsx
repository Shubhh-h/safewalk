import React, { useState, useContext } from 'react';
import { AppContext } from '../App';
import { ShareIcon, CloseIcon, MessageIcon } from './Icons';

const ShareLocationModal = () => {
  const { setActivePanel, userLocation, setUserLocation } = useContext(AppContext);
  const [isSharing, setIsSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareLink] = useState(() => {
    const trackingId = 'sw_' + Math.random().toString(36).substring(2, 9);
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return `${origin}/?track=${trackingId}`;
  });
  const [watchId, setWatchId] = useState(null);

  const toggleLiveSharing = () => {
    if (!isSharing) {
      if (navigator.geolocation) {
        const id = navigator.geolocation.watchPosition(
          (pos) => {
            setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          },
          (err) => console.warn('Live tracking error:', err),
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
        setWatchId(id);
        setIsSharing(true);
      } else {
        alert('Geolocation is not supported by your browser.');
      }
    } else {
      if (watchId) navigator.geolocation.clearWatch(watchId);
      setIsSharing(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(`Follow my live trip on SafeWalk:\n${shareLink}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  return (
    <div className="modal-backdrop" onClick={() => setActivePanel(null)}>
      <div className="surface-card modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShareIcon size={17} color="var(--primary-light)" />
            <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.05rem' }}>Share Live Trip</h3>
          </div>
          <button type="button" onClick={() => setActivePanel(null)} aria-label="Close share location" style={{ color: 'var(--text-muted)', padding: '4px' }}>
            <CloseIcon size={18} />
          </button>
        </div>

        <div style={{ background: isSharing ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-elevated)', border: `1px solid ${isSharing ? 'var(--safety-green)' : 'var(--border)'}`, padding: '14px', borderRadius: '10px', textAlign: 'center' }}>
          <div style={{ fontSize: '13px', color: isSharing ? 'var(--safety-green)' : 'var(--text-secondary)', fontWeight: '700', letterSpacing: '0.3px' }}>
            {isSharing ? 'LIVE TRACKING ACTIVE' : 'TRACKING PAUSED'}
          </div>
          <p className="tabular-nums" style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
            {isSharing
              ? `GPS: ${userLocation ? `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}` : 'Acquiring position...'}`
              : 'Broadcast your live GPS coordinates to family while walking.'}
          </p>
          <button
            type="button"
            onClick={toggleLiveSharing}
            style={{
              marginTop: '12px',
              background: isSharing ? 'var(--danger-red-dark)' : 'var(--safety-green)',
              color: '#FFFFFF',
              padding: '11px 18px',
              borderRadius: '10px',
              fontWeight: '600',
              width: '100%',
              minHeight: '42px',
              fontSize: '13.5px',
            }}
          >
            {isSharing ? 'Stop Live Sharing' : 'Start Live Location Sharing'}
          </button>
        </div>

        <div>
          <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600', display: 'block', marginBottom: '6px', letterSpacing: '0.4px' }}>
            TRACKING LINK
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input type="text" readOnly value={shareLink} style={{ flex: 1, minWidth: 0, fontSize: '12px' }} />
            <button type="button" onClick={handleCopy} className="hover-glow" style={{ background: 'var(--primary)', padding: '10px 14px', borderRadius: '10px', color: '#FFFFFF', fontWeight: '600', fontSize: '13px', flexShrink: 0, minHeight: '42px' }}>
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleWhatsAppShare}
          style={{ background: '#16A34A', color: '#FFFFFF', padding: '11px', borderRadius: '10px', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', minHeight: '44px', fontSize: '13.5px' }}
        >
          <MessageIcon size={16} />
          <span>Share via WhatsApp</span>
        </button>

        <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center' }}>
          Tracking link automatically expires after 2 hours.
        </div>
      </div>
    </div>
  );
};

export default ShareLocationModal;
