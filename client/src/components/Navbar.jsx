import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import { geocodeLocation } from '../utils/geolocation';
import { calculateSafetyScore } from '../utils/safetyScoring';
import { crimeData } from '../data/seedCrimeData';
import { ShieldIcon, SearchIcon, PhoneIcon, AlertTriangleIcon, ShareIcon } from './Icons';

const Navbar = () => {
  const { setActivePanel, setMapFocusLocation, setSelectedLocation, setSafetyScore } = useContext(AppContext);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim() || searching) return;
    setSearching(true);
    const coords = await geocodeLocation(searchQuery);
    setSearching(false);
    if (coords) {
      setMapFocusLocation({ lat: coords.lat, lng: coords.lng });
      setSelectedLocation({ lat: coords.lat, lng: coords.lng });
      setSafetyScore(calculateSafetyScore(coords.lat, coords.lng, crimeData));
      setActivePanel(null);
    } else {
      alert('Location not found. Try a neighborhood or city in India.');
    }
  };

  return (
    <nav className="surface-card navbar">
      <div className="navbar-brand" onClick={() => setActivePanel(null)} style={{ cursor: 'pointer' }}>
        <span className="navbar-brand-badge">
          <ShieldIcon size={17} />
        </span>
        <span className="navbar-brand-text">SafeWalk</span>
      </div>

      <form className="navbar-search-form" onSubmit={handleSearch}>
        <input
          type="search"
          enterKeyHint="search"
          placeholder="Search area or landmark..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="navbar-search-input"
        />
        <button
          type="submit"
          disabled={searching}
          className="navbar-search-btn"
          aria-label="Search area"
        >
          {searching ? <span style={{ fontSize: '12px' }}>...</span> : <SearchIcon size={16} />}
        </button>
      </form>

      {/* Mobile quick access to Emergency Contacts */}
      <button
        type="button"
        className="mobile-only"
        onClick={() => setActivePanel('contacts')}
        aria-label="Emergency Contacts"
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border-strong)',
          borderRadius: '10px',
          height: '38px',
          width: '38px',
          color: 'var(--text-primary)',
          flexShrink: 0,
        }}
      >
        <PhoneIcon size={16} />
      </button>

      <div className="desktop-only" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <button
          type="button"
          onClick={() => setActivePanel('add-report')}
          style={{
            background: 'rgba(239, 68, 68, 0.14)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            color: '#FCA5A5',
            padding: '7px 12px',
            borderRadius: '9px',
            fontWeight: '600',
            fontSize: '13px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <AlertTriangleIcon size={14} />
          <span>Report Live</span>
        </button>
        <button
          type="button"
          onClick={() => setActivePanel('share-location')}
          style={{
            background: 'var(--primary)',
            color: '#FFFFFF',
            padding: '7px 13px',
            borderRadius: '9px',
            fontWeight: '600',
            fontSize: '13px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
          }}
          className="hover-glow"
        >
          <ShareIcon size={14} />
          <span>Share Trip</span>
        </button>
        <button type="button" onClick={() => setActivePanel('advisor')} style={{ color: 'var(--text-secondary)', fontWeight: '500', fontSize: '13px', padding: '6px 10px' }}>
          Advisor
        </button>
        <button type="button" onClick={() => setActivePanel('reports')} style={{ color: 'var(--text-secondary)', fontWeight: '500', fontSize: '13px', padding: '6px 10px' }}>
          Live Feed
        </button>
        <button type="button" onClick={() => setActivePanel('contacts')} style={{ color: 'var(--text-secondary)', fontWeight: '500', fontSize: '13px', padding: '6px 10px' }}>
          Contacts
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
