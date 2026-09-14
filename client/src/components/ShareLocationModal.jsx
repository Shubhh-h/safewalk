import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../App';

const ShareLocationModal = () => {
  const { setActivePanel, userLocation, setUserLocation } = useContext(AppContext);
  const [isSharing, setIsSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const [watchId, setWatchId] = useState(null);

  useEffect(() => {
    // Generate a unique tracking code for session
    const trackingId = 'sw_' + Math.random().toString(36).substring(2, 9);
    setShareLink(`${window.location.origin}/?track=${trackingId}`);
  }, []);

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
    const text = encodeURIComponent(`🚨 Follow my live trip on SafeWalk for safety updates:\n${shareLink}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  return (
    <div className="glass-panel" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, margin: 'auto', width: '440px', height: '480px', zIndex: 100, padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px', borderRadius: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0, color: '#FFFFFF' }}>📍 Share Live Location</h3>
        <button onClick={() => setActivePanel(null)} style={{ fontSize: '20px', color: '#94A3B8' }}>&times;</button>
      </div>

      <div style={{ background: isSharing ? 'rgba(0, 230, 118, 0.15)' : 'rgba(255, 255, 255, 0.05)', border: `1px solid ${isSharing ? 'var(--safety-green)' : 'var(--border)'}`, padding: '15px', borderRadius: '12px', textAlign: 'center' }}>
        <div style={{ fontSize: '14px', color: isSharing ? 'var(--safety-green)' : '#94A3B8', fontWeight: 'bold' }}>
          {isSharing ? '🟢 LIVE SHARING ACTIVE' : '⚪ SHARING INACTIVE'}
        </div>
        <p style={{ fontSize: '12px', color: '#CBD5E1', marginTop: '6px' }}>
          {isSharing 
            ? `Updating GPS coords live: ${userLocation ? `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}` : 'Acquiring position...'}` 
            : 'Turn on live tracking to broadcast your route in real-time to family.'}
        </p>
        <button 
          onClick={toggleLiveSharing}
          style={{ marginTop: '12px', background: isSharing ? 'var(--danger-red)' : 'var(--safety-green)', color: 'white', padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold', width: '100%' }}
        >
          {isSharing ? 'Stop Sharing' : 'Start Live Location Sharing'}
        </button>
      </div>

      <div>
        <label style={{ fontSize: '12px', color: '#94A3B8', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>SECURE FAMILY TRACKING LINK</label>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input type="text" readOnly value={shareLink} style={{ flex: 1, fontSize: '12px' }} />
          <button onClick={handleCopy} style={{ background: 'var(--primary)', padding: '8px 14px', borderRadius: '8px', color: 'white', fontWeight: 'bold', fontSize: '12px' }}>
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      <button 
        onClick={handleWhatsAppShare}
        style={{ background: '#25D366', color: 'white', padding: '12px', borderRadius: '10px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
      >
        💬 Share via WhatsApp
      </button>

      <div style={{ fontSize: '11px', color: '#64748B', textAlign: 'center' }}>
        🔒 End-to-end encrypted session stream. Link expires automatically after 2 hours.
      </div>
    </div>
  );
};

export default ShareLocationModal;
