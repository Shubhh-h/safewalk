import React, { useContext, useState } from 'react';
import { AppContext } from '../App';

const RoutePanel = () => {
  const { setRouteStart, setRouteEnd, routeMode, setRouteMode, routeScore, routeDistance, routeStart, setUserLocation } = useContext(AppContext);
  const [startText, setStartText] = useState('');
  const [endText, setEndText] = useState('');
  const [loading, setLoading] = useState(false);
  const [minimized, setMinimized] = useState(false);
  
  const geocode = async (query) => {
    if (!query || !query.trim()) return null;
    const cleanQuery = query.trim();
    try {
      let res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cleanQuery)}&limit=1`);
      let data = await res.json();
      
      if ((!data || data.length === 0) && !cleanQuery.includes(',')) {
        res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cleanQuery + ', India')}&limit=1`);
        data = await res.json();
      }

      if (data && data.length > 0) {
        return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
      }
      return null;
    } catch(e) {
      console.error('Geocoding failed', e);
      return null;
    }
  };

  const handleUseMyLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setRouteStart(loc);
          setUserLocation(loc);
          setStartText("My Location");
        },
        (err) => {
          console.warn("Geolocation unavailable, using default Delhi center", err);
          const defaultLoc = { lat: 28.6139, lng: 77.2090 };
          setRouteStart(defaultLoc);
          setUserLocation(defaultLoc);
          setStartText("Delhi Center (Default)");
        }
      );
    } else {
      const defaultLoc = { lat: 28.6139, lng: 77.2090 };
      setRouteStart(defaultLoc);
      setUserLocation(defaultLoc);
      setStartText("Delhi Center (Default)");
    }
  };

  const handleFindRoute = async () => {
    if (!startText || !endText) {
      alert("Please enter both start location and destination.");
      return;
    }
    setLoading(true);

    let startCoords = null;
    if (startText.trim().toLowerCase() === 'my location' || startText.trim().toLowerCase().includes('(default)')) {
      if (routeStart) {
        startCoords = routeStart;
      } else {
        startCoords = { lat: 28.6139, lng: 77.2090 };
        setRouteStart(startCoords);
      }
    } else {
      startCoords = await geocode(startText);
    }

    const endCoords = await geocode(endText);

    if (startCoords && endCoords) {
      setRouteStart(startCoords);
      setRouteEnd(endCoords);
    } else {
      alert("Could not find one of the locations. Please enter a valid place name or address.");
    }
    setLoading(false);
  };
  
  if (minimized) {
    return (
      <div 
        className="glass-panel route-panel-container"
        onClick={() => setMinimized(false)}
        style={{ cursor: 'pointer', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '10px' }}
      >
        <span style={{ fontSize: '16px' }}>🗺️</span>
        <span style={{ fontWeight: 'bold', fontSize: '13px', color: '#FFFFFF' }}>Safe Route Planner</span>
        <span style={{ fontSize: '12px', color: 'var(--accent)', marginLeft: 'auto' }}>Expand ▲</span>
      </div>
    );
  }

  return (
    <div className="glass-panel route-panel-container" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#FFFFFF' }}>Safe Route Planner</h3>
        <button 
          onClick={() => setMinimized(true)}
          style={{ fontSize: '12px', color: '#94A3B8', padding: '2px 8px', borderRadius: '4px', background: 'rgba(255,255,255,0.08)' }}
        >
          Minimize ▼
        </button>
      </div>
      
      <div style={{ display: 'flex', gap: '8px', background: 'var(--bg-surface)', padding: '4px', borderRadius: '8px' }}>
        <button 
          onClick={() => setRouteMode('walk')}
          style={{ flex: 1, padding: '6px', borderRadius: '6px', fontSize: '12px', fontWeight: '600', background: routeMode === 'walk' ? 'var(--primary)' : 'transparent', color: routeMode === 'walk' ? 'white' : 'var(--text-secondary)' }}
        >
          🚶 Walk
        </button>
        <button 
          onClick={() => setRouteMode('bike')}
          style={{ flex: 1, padding: '6px', borderRadius: '6px', fontSize: '12px', fontWeight: '600', background: routeMode === 'bike' ? 'var(--primary)' : 'transparent', color: routeMode === 'bike' ? 'white' : 'var(--text-secondary)' }}
        >
          🚲 Bike
        </button>
        <button 
          onClick={() => setRouteMode('cab')}
          style={{ flex: 1, padding: '6px', borderRadius: '6px', fontSize: '12px', fontWeight: '600', background: routeMode === 'cab' ? 'var(--primary)' : 'transparent', color: routeMode === 'cab' ? 'white' : 'var(--text-secondary)' }}
        >
          🚕 Cab
        </button>
      </div>

      <div>
        <input 
          type="text" 
          placeholder="Start location (e.g. Connaught Place)" 
          value={startText}
          onChange={(e) => setStartText(e.target.value)}
          style={{ width: '100%', fontSize: '13px' }}
        />
        <div style={{ textAlign: 'right', marginTop: '4px' }}>
          <button 
            style={{ fontSize: '11px', color: 'var(--accent)', cursor: 'pointer' }}
            onClick={handleUseMyLocation}
          >
            📍 Use my location
          </button>
        </div>
      </div>
      
      <input 
        type="text" 
        placeholder="Destination (e.g. India Gate or Angul)" 
        value={endText}
        onChange={(e) => setEndText(e.target.value)}
        style={{ width: '100%', fontSize: '13px' }}
      />
      
      <button 
        className="hover-glow" 
        onClick={handleFindRoute}
        disabled={loading}
        style={{ background: 'var(--primary)', padding: '10px', borderRadius: '8px', color: 'white', fontWeight: 'bold', width: '100%', fontSize: '13px' }}
      >
        {loading ? 'Calculating...' : 'Find Safest Route'}
      </button>

      {(routeScore !== null || routeDistance !== null) && (
        <div style={{ marginTop: '2px', padding: '12px', background: 'rgba(15, 23, 42, 0.85)', borderRadius: '10px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Route Analysis</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', marginTop: '2px', color: routeScore > 75 ? 'var(--safety-green)' : routeScore > 40 ? 'var(--warning-amber)' : 'var(--danger-red)' }}>
            Safety Score: {routeScore}/100
          </div>
          <div style={{ fontSize: '13px', marginTop: '4px', color: '#FFFFFF', fontWeight: '600' }}>
            Distance: {routeDistance} km
          </div>
        </div>
      )}
    </div>
  );
};

export default RoutePanel;
