import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import { geocodeLocation } from '../utils/geolocation';
import { formatDistance, formatDuration } from '../utils/navigation';
import { NavigationIcon, CrosshairIcon, ChevronIcon } from './Icons';

const RoutePanel = () => {
  const {
    setRouteStart,
    setRouteEnd,
    routeMode,
    setRouteMode,
    routeScore,
    routeDistanceMeters,
    routeDurationSeconds,
    routeStart,
    setUserLocation,
    routeSteps,
    routeEditing,
    setRouteEditing,
    clearRoute,
  } = useContext(AppContext);

  const [startText, setStartText] = useState('');
  const [endText, setEndText] = useState('');
  const [loading, setLoading] = useState(false);
  const [minimized, setMinimized] = useState(() => (typeof window !== 'undefined' ? window.innerWidth <= 768 : false));

  const hasActiveNav = routeSteps && routeSteps.length > 0;
  const isExpandedOnMobile = routeEditing || !minimized;

  const handleUseMyLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setRouteStart(loc);
          setUserLocation(loc);
          setStartText('My Location');
        },
        (err) => {
          console.warn('Geolocation unavailable, using default Delhi center', err);
          const defaultLoc = { lat: 28.6139, lng: 77.2090 };
          setRouteStart(defaultLoc);
          setUserLocation(defaultLoc);
          setStartText('Delhi Center (Default)');
        }
      );
    } else {
      const defaultLoc = { lat: 28.6139, lng: 77.2090 };
      setRouteStart(defaultLoc);
      setUserLocation(defaultLoc);
      setStartText('Delhi Center (Default)');
    }
  };

  const handleFindRoute = async () => {
    if (!startText || !endText) {
      alert('Please enter both start location and destination.');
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
      startCoords = await geocodeLocation(startText);
    }

    const endCoords = await geocodeLocation(endText);

    if (startCoords && endCoords) {
      setRouteStart(startCoords);
      setRouteEnd(endCoords);
      setRouteEditing(false);
      if (typeof window !== 'undefined' && window.innerWidth <= 768) {
        setMinimized(true);
      }
    } else {
      alert('Could not find one of the locations. Please enter a valid place name or address.');
    }
    setLoading(false);
  };

  const handleCollapse = () => {
    setMinimized(true);
    setRouteEditing(false);
  };

  // On mobile when turn-by-turn nav is active and not editing, hide RoutePanel so TurnByTurnNav owns the top slot
  if (hasActiveNav && !routeEditing && typeof window !== 'undefined' && window.innerWidth <= 768) {
    return null;
  }

  if (!isExpandedOnMobile) {
    return (
      <div
        className={`surface-card route-panel-container ${hasActiveNav && !routeEditing ? 'route-panel-hidden-nav' : ''}`}
        onClick={() => setMinimized(false)}
        style={{
          cursor: 'pointer',
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          minHeight: '44px',
        }}
      >
        <span style={{ color: 'var(--primary-light)', display: 'inline-flex' }}>
          <NavigationIcon size={16} />
        </span>
        {routeDistanceMeters ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0, fontSize: '12.5px', fontWeight: '600' }}>
            <span className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {formatDistance(routeDistanceMeters)} · {formatDuration(routeDurationSeconds)}
            </span>
            {routeScore !== null && (
              <span className="tabular-nums" style={{ color: routeScore >= 75 ? 'var(--safety-green)' : routeScore >= 45 ? 'var(--warning-amber)' : 'var(--danger-red)' }}>
                Safety {routeScore}
              </span>
            )}
          </div>
        ) : (
          <span style={{ fontWeight: '600', fontSize: '13px', color: 'var(--text-primary)', flex: 1 }}>
            Plan Safe Route
          </span>
        )}
        <span style={{ fontSize: '12px', color: 'var(--primary-light)', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          Open <ChevronIcon direction="down" size={14} />
        </span>
      </div>
    );
  }

  return (
    <div
      className={`surface-card route-panel-container ${hasActiveNav && !routeEditing ? 'route-panel-hidden-nav' : ''}`}
      style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <NavigationIcon size={16} color="var(--primary-light)" />
          <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-primary)' }}>Route Planner</h3>
        </div>
        <button
          type="button"
          onClick={handleCollapse}
          style={{
            fontSize: '12px',
            color: 'var(--text-secondary)',
            padding: '5px 10px',
            borderRadius: '7px',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <span>Hide</span>
          <ChevronIcon direction="up" size={13} />
        </button>
      </div>

      <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-primary)', padding: '4px', borderRadius: '10px', border: '1px solid var(--border)' }}>
        {[
          { id: 'walk', label: 'Walk' },
          { id: 'bike', label: 'Bike' },
          { id: 'cab', label: 'Cab' },
        ].map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => setRouteMode(mode.id)}
            style={{
              flex: 1,
              padding: '7px 6px',
              borderRadius: '7px',
              fontSize: '12.5px',
              fontWeight: '600',
              minHeight: '34px',
              background: routeMode === mode.id ? 'var(--primary)' : 'transparent',
              color: routeMode === mode.id ? '#FFFFFF' : 'var(--text-muted)',
            }}
          >
            {mode.label}
          </button>
        ))}
      </div>

      <div>
        <input
          type="text"
          placeholder="Start location (e.g. Connaught Place)"
          value={startText}
          onChange={(e) => setStartText(e.target.value)}
          style={{ width: '100%', fontSize: '13px' }}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '5px' }}>
          <button
            type="button"
            style={{
              fontSize: '12px',
              color: 'var(--primary-light)',
              padding: '2px 4px',
              fontWeight: '600',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
            }}
            onClick={handleUseMyLocation}
          >
            <CrosshairIcon size={13} />
            <span>Use my location</span>
          </button>
        </div>
      </div>

      <input
        type="text"
        placeholder="Destination (e.g. India Gate)"
        value={endText}
        onChange={(e) => setEndText(e.target.value)}
        style={{ width: '100%', fontSize: '13px' }}
      />

      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          type="button"
          className="hover-glow"
          onClick={handleFindRoute}
          disabled={loading}
          style={{
            flex: 1,
            background: 'var(--primary)',
            padding: '11px',
            borderRadius: '10px',
            color: '#FFFFFF',
            fontWeight: '600',
            fontSize: '13.5px',
            minHeight: '42px',
          }}
        >
          {loading ? 'Calculating...' : 'Find Safest Route'}
        </button>

        {hasActiveNav && (
          <button
            type="button"
            onClick={() => {
              clearRoute();
              setStartText('');
              setEndText('');
            }}
            style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              color: 'var(--text-secondary)',
              padding: '0 12px',
              borderRadius: '10px',
              fontSize: '12.5px',
              fontWeight: '600',
            }}
          >
            Clear
          </button>
        )}
      </div>

      {routeDistanceMeters !== null && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '8px',
            padding: '10px',
            background: 'var(--bg-primary)',
            borderRadius: '10px',
            border: '1px solid var(--border)',
            textAlign: 'center',
          }}
        >
          <div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Distance</div>
            <div className="tabular-nums" style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', marginTop: '2px' }}>
              {formatDistance(routeDistanceMeters)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Est. Time</div>
            <div className="tabular-nums" style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', marginTop: '2px' }}>
              {formatDuration(routeDurationSeconds)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Safety</div>
            <div
              className="tabular-nums"
              style={{
                fontSize: '14px',
                fontWeight: '700',
                marginTop: '2px',
                color: routeScore >= 75 ? 'var(--safety-green)' : routeScore >= 45 ? 'var(--warning-amber)' : 'var(--danger-red)',
              }}
            >
              {routeScore !== null ? `${routeScore}/100` : '—'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoutePanel;
