import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import { AlertTriangleIcon, PhoneIcon, MapPinIcon } from './Icons';

const SOSActiveScreen = () => {
  const { setSosActive, userLocation } = useContext(AppContext);
  const [sent, setSent] = useState(false);

  const contacts = (() => {
    try { return JSON.parse(localStorage.getItem('sw_contacts') || '[]'); }
    catch { return []; }
  })();

  const handleShareLocation = () => {
    const lat = userLocation?.lat || '28.6139';
    const lng = userLocation?.lng || '77.2090';
    const mapsLink = `https://maps.google.com/?q=${lat},${lng}`;
    const msg = encodeURIComponent(`EMERGENCY: I need help. My live location: ${mapsLink}`);

    if (contacts.length > 0) {
      window.open(`https://wa.me/${contacts[0].phone.replace(/[^0-9]/g, '')}?text=${msg}`, '_blank');
    } else {
      window.open(`https://wa.me/?text=${msg}`, '_blank');
    }
    setSent(true);
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, height: '100dvh',
      background: 'rgba(127, 29, 29, 0.98)',
      zIndex: 3000, overflowY: 'auto',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      color: '#FFFFFF',
      padding: 'calc(24px + env(safe-area-inset-top)) 20px calc(24px + env(safe-area-inset-bottom))',
      textAlign: 'center',
      animation: 'fadeIn 0.25s ease'
    }}>
      <div style={{
        width: '68px',
        height: '68px',
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.14)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '14px',
      }}>
        <AlertTriangleIcon size={34} color="#FFFFFF" />
      </div>
      <h1 style={{ fontSize: 'clamp(1.5rem, 6vw, 2.4rem)', fontWeight: '800', letterSpacing: '1px', marginBottom: '8px' }}>
        Emergency Mode Active
      </h1>
      <p style={{ fontSize: '14px', color: 'rgba(254, 226, 226, 0.85)', marginBottom: '26px', maxWidth: '340px' }}>
        Call emergency services immediately or share your live coordinates with a trusted contact.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%', maxWidth: '340px', marginBottom: '24px' }}>
        <a href="tel:112" style={{ textDecoration: 'none', width: '100%' }}>
          <button type="button" style={{ width: '100%', background: '#FFFFFF', color: '#991B1B', padding: '15px 24px', borderRadius: '12px', fontSize: '1.05rem', fontWeight: '800', minHeight: '52px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <PhoneIcon size={18} />
            <span>Call 112 (Emergency)</span>
          </button>
        </a>

        {contacts.length > 0 ? (
          <a href={`tel:${contacts[0].phone}`} style={{ textDecoration: 'none', width: '100%' }}>
            <button type="button" style={{ width: '100%', background: 'rgba(0,0,0,0.35)', color: '#FFFFFF', padding: '15px 24px', borderRadius: '12px', fontSize: '1rem', fontWeight: '600', minHeight: '52px', border: '1.5px solid rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <PhoneIcon size={17} />
              <span>Call {contacts[0].name}</span>
            </button>
          </a>
        ) : (
          <a href="tel:1091" style={{ textDecoration: 'none', width: '100%' }}>
            <button type="button" style={{ width: '100%', background: 'rgba(0,0,0,0.35)', color: '#FFFFFF', padding: '15px 24px', borderRadius: '12px', fontSize: '1rem', fontWeight: '600', minHeight: '52px', border: '1.5px solid rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <PhoneIcon size={17} />
              <span>Women Helpline 1091</span>
            </button>
          </a>
        )}

        <button
          type="button"
          onClick={handleShareLocation}
          style={{ width: '100%', background: sent ? 'var(--safety-green)' : 'rgba(0,0,0,0.35)', color: '#FFFFFF', padding: '15px 24px', borderRadius: '12px', fontSize: '1rem', fontWeight: '600', minHeight: '52px', border: '1.5px solid rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
        >
          <MapPinIcon size={17} />
          <span>{sent ? 'Location Shared' : 'Share Live Location'}</span>
        </button>
      </div>

      {contacts.length === 0 && (
        <div style={{ fontSize: '12px', color: 'rgba(254, 226, 226, 0.75)', marginBottom: '16px' }}>
          Add emergency contacts via the phone icon in the top bar for one-tap calling.
        </div>
      )}

      <button
        type="button"
        onClick={() => setSosActive(false)}
        style={{ background: 'transparent', border: '1.5px solid rgba(255,255,255,0.45)', color: '#FFFFFF', padding: '11px 28px', borderRadius: '999px', fontSize: '13.5px', fontWeight: '600', minHeight: '44px' }}
      >
        I&apos;m Safe — Deactivate SOS
      </button>
    </div>
  );
};

export default SOSActiveScreen;
