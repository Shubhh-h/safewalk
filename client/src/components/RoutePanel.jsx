import PlaceInput from './PlaceInput';
import React, { useContext, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { AppContext } from '../AppContext';

const RoutePanel = () => {
  const { setRouteStart, setRouteEnd, routeMode, setRouteMode, analysis, departure, setDeparture, setSafetyScore, setSelectedLocation, routeScore, routeDistance } = useContext(AppContext);
  const [startText, setStartText] = useState('');
  const [endText, setEndText] = useState('');
  const [loading, setLoading] = useState(false);
  const [destination, setDestination] = useState(null);
  const [origin, setOrigin] = useState(null);
  const [collapsed, setCollapsed] = useState(() => window.location.hash === '#app/reports');
  
  const geocode = async (query) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`);
      const data = await res.json();
      if (data && data.length > 0) return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
      return null;
    } catch(e) {
      console.error('Geocoding failed', e);
      return null;
    }
  };

  const handleFindRoute = async () => {
    if (!startText.trim() || !endText.trim()) {
      alert('Enter both a starting point and a destination.');
      return;
    }

    setLoading(true);
    try {
      // Defer the large routing plugin until a route is actually requested.
      const [startCoords, endCoords] = await Promise.all([
        origin || geocode(startText.trim()),
        destination || geocode(endText.trim()),
        import('leaflet-routing-machine'),
        import('leaflet-routing-machine/dist/leaflet-routing-machine.css')
      ]);

      if (!startCoords || !endCoords) {
        alert('Could not find one of the locations. Try a more specific address.');
        return;
      }

      setRouteStart(startCoords);
      setRouteEnd(endCoords);
    } catch (error) {
      console.error('Route search failed:', error);
      alert('Route search failed. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="glass-panel slide-in-panel map-planner" style={{ position: 'absolute', top: '20px', left: '20px', zIndex: 10, padding: '20px', width: '320px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
      <button className="planner-toggle" aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}>
        Route planner {collapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
      </button>
      {!collapsed && <>
      
      <div style={{ display: 'flex', gap: '10px', background: 'var(--bg-surface)', padding: '5px', borderRadius: '10px' }}>
        <button 
          onClick={() => setRouteMode('walk')}
          className="hover-glow"
          style={{ flex: 1, padding: '8px', borderRadius: '8px', background: routeMode === 'walk' ? 'var(--primary)' : 'transparent', color: routeMode === 'walk' ? 'white' : 'var(--text-secondary)' }}
        >
          Walk
        </button>
        <button 
          onClick={() => setRouteMode('bike')}
          className="hover-glow"
          style={{ flex: 1, padding: '8px', borderRadius: '8px', background: routeMode === 'bike' ? 'var(--primary)' : 'transparent', color: routeMode === 'bike' ? 'white' : 'var(--text-secondary)' }}
        >
          Bike
        </button>
        <button 
          onClick={() => setRouteMode('cab')}
          className="hover-glow"
          style={{ flex: 1, padding: '8px', borderRadius: '8px', background: routeMode === 'cab' ? 'var(--primary)' : 'transparent', color: routeMode === 'cab' ? 'white' : 'var(--text-secondary)' }}
        >
          Cab
        </button>
      </div>

      <label style={{fontSize:13}}>Departure · device time (blank for now)
        <input type="datetime-local" value={departure} style={{width:'100%',colorScheme:'dark',marginTop:6}}
          onChange={e=>{setDeparture(e.target.value);setSafetyScore(null);setSelectedLocation(null)}} />
      </label>
      <PlaceInput label="Start location" value={startText} disabled={loading}
        autoFocus={window.location.hash === '#app/route' && window.innerWidth > 760}
        onChange={(text, coords) => { setStartText(text); setOrigin(coords); }}
      />
      <button 
        className="hover-glow" 
        style={{ fontSize: '12px', color: 'var(--accent)', textAlign: 'right' }}
        onClick={() => {
          if (!navigator.geolocation) {
            alert('Geolocation is not supported by this browser.');
            return;
          }
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              setOrigin({ lat: pos.coords.latitude, lng: pos.coords.longitude });
              setStartText('My Location');
            },
            (error) => {
              console.error('Location permission/error:', error);
              alert('Could not get your location. Check browser permission and try again.');
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
          );
        }}
      >
        Use my location
      </button>
      
      <PlaceInput label="Destination" value={endText} disabled={loading}
        onChange={(text, coords) => { setEndText(text); setDestination(coords); }}
      />
      
      <button 
        className="hover-glow" 
        onClick={handleFindRoute}
        disabled={loading}
        style={{ background: 'var(--primary)', padding: '12px', borderRadius: '8px', color: 'white', fontWeight: 'bold' }}
      >
        {loading ? 'Calculating...' : 'Find route'}
      </button>

      {(routeScore !== null || routeDistance !== null) && (
        <div style={{ marginTop: '10px', padding: '15px', background: 'rgba(0,0,0,0.3)', borderRadius: '10px', textAlign: 'center' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Route Analysis</div>
          {routeScore !== null ? (
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: routeScore < 60 ? '#ff5656' : '#c5dafa' }}>
              Trip score {routeScore}/100
            </div>
          ) : (
            <div role="status" style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Calculating trip conditions…</div>
          )}
          <div style={{ fontSize: '14px', marginTop: '5px' }}>
            {routeDistance} km {analysis?.minutes != null && ' · ~'+analysis.minutes+' min'}
            {analysis && <p>{[...new Set(analysis.areas.map(a=>a.light))].join(' → ')}</p>}
            {analysis && <small>Local features at {analysis.areas.filter(a=>a.factors).length} of {analysis.areas.length} points</small>}
          </div>
        </div>
      )}
      <small style={{ color: 'var(--text-secondary)' }}>Red marks estimates below 60. Prototype using mapped features, daylight and trip length.</small>
      </>}
    </div>
  );
};

export default RoutePanel;
