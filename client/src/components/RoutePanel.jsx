import React, { useContext, useState } from 'react';
import { AppContext } from '../App';

const RoutePanel = () => {
  const { setRouteStart, setRouteEnd, routeMode, setRouteMode, routeScore, routeDistance, routeStart, setUserLocation } = useContext(AppContext);
  const [startText, setStartText] = useState('');
  const [endText, setEndText] = useState('');
  const [loading, setLoading] = useState(false);
  
  const geocode = async (query) => {
    if (!query || !query.trim()) return null;
    const cleanQuery = query.trim();
    try {
      let res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cleanQuery)}&limit=1`);
      let data = await res.json();
      
      // If query failed and lacks country name, try appending India for localized search context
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
          console.warn("Geolocation unavailable or denied, falling back to Delhi center", err);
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
        // Fallback default center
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
      alert("Could not find one of the locations. Please enter a valid place name or address (e.g. Connaught Place or Angul, Odisha).");
    }
    setLoading(false);
  };
  
  return (
    <div className="glass-panel slide-in-panel" style={{ position: 'absolute', top: '20px', left: '20px', zIndex: 10, padding: '20px', width: '320px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
      <h3 style={{ margin: 0 }}>Safe Route Planner</h3>
      
      <div style={{ display: 'flex', gap: '10px', background: 'var(--bg-surface)', padding: '5px', borderRadius: '10px' }}>
        <button 
          onClick={() => setRouteMode('walk')}
          className="hover-glow"
          style={{ flex: 1, padding: '8px', borderRadius: '8px', background: routeMode === 'walk' ? 'var(--primary)' : 'transparent', color: routeMode === 'walk' ? 'white' : 'var(--text-secondary)' }}
        >
          🚶 Walk
        </button>
        <button 
          onClick={() => setRouteMode('bike')}
          className="hover-glow"
          style={{ flex: 1, padding: '8px', borderRadius: '8px', background: routeMode === 'bike' ? 'var(--primary)' : 'transparent', color: routeMode === 'bike' ? 'white' : 'var(--text-secondary)' }}
        >
          🚲 Bike
        </button>
        <button 
          onClick={() => setRouteMode('cab')}
          className="hover-glow"
          style={{ flex: 1, padding: '8px', borderRadius: '8px', background: routeMode === 'cab' ? 'var(--primary)' : 'transparent', color: routeMode === 'cab' ? 'white' : 'var(--text-secondary)' }}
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
          style={{ width: '100%' }}
        />
        <div style={{ textAlign: 'right', marginTop: '4px' }}>
          <button 
            className="hover-glow" 
            style={{ fontSize: '12px', color: 'var(--accent)', cursor: 'pointer' }}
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
        style={{ width: '100%' }}
      />
      
      <button 
        className="hover-glow" 
        onClick={handleFindRoute}
        disabled={loading}
        style={{ background: 'var(--primary)', padding: '12px', borderRadius: '8px', color: 'white', fontWeight: 'bold', width: '100%' }}
      >
        {loading ? 'Calculating...' : 'Find Safest Route'}
      </button>

      {(routeScore !== null || routeDistance !== null) && (
        <div style={{ marginTop: '5px', padding: '15px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '10px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: '12px', color: '#94A3B8', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Route Analysis</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', marginTop: '4px', color: routeScore > 75 ? 'var(--safety-green)' : routeScore > 40 ? 'var(--warning-amber)' : 'var(--danger-red)' }}>
            Safety Score: {routeScore}/100
          </div>
          <div style={{ fontSize: '14px', marginTop: '6px', color: '#FFFFFF', fontWeight: '600' }}>
            Distance: {routeDistance} km
          </div>
        </div>
      )}
    </div>
  );
};

export default RoutePanel;
