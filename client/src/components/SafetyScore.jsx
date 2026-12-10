import React, { useContext } from 'react';
import { AppContext } from '../App';
import { getScoreColor, getScoreLabel } from '../utils/safetyScoring';
import { calculateDistance } from '../utils/geolocation';
import { formatDistance } from '../utils/navigation';
import { CloseIcon } from './Icons';

const SafetyScore = ({ score }) => {
  const { setSafetyScore, userLocation, selectedLocation } = useContext(AppContext);
  const color = getScoreColor(score);

  let distanceAwayText = null;
  if (userLocation && selectedLocation) {
    const km = calculateDistance(userLocation.lat, userLocation.lng, selectedLocation.lat, selectedLocation.lng);
    distanceAwayText = `${formatDistance(km * 1000)} away`;
  }

  return (
    <div className="surface-card safety-score-card">
      <div
        className="tabular-nums"
        style={{
          width: '44px',
          height: '44px',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '50%',
          border: `3px solid ${color}`,
          background: 'rgba(11, 17, 23, 0.7)',
          fontWeight: '700',
          fontSize: '15px',
          color,
        }}
      >
        {score}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          Area Safety: {getScoreLabel(score)}
        </div>
        <div className="tabular-nums" style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '1px' }}>
          {distanceAwayText || 'Tap route planner to navigate here'}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setSafetyScore(null)}
        aria-label="Dismiss safety score"
        style={{ color: 'var(--text-muted)', padding: '6px', display: 'inline-flex' }}
      >
        <CloseIcon size={16} />
      </button>
    </div>
  );
};

export default SafetyScore;
