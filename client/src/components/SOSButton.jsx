import React, { useContext, useState } from 'react';
import { AppContext } from '../App';

const SOSButton = () => {
  const { setSosActive } = useContext(AppContext);
  const [held, setHeld] = useState(false);
  const [holdTimer, setHoldTimer] = useState(null);

  const handleMouseDown = () => {
    setHeld(true);
    const t = setTimeout(() => {
      setSosActive(true);
      setHeld(false);
    }, 1200); // 1.2s hold to trigger
    setHoldTimer(t);
  };

  const handleMouseUp = () => {
    setHeld(false);
    if (holdTimer) clearTimeout(holdTimer);
  };

  return (
    <div className="sos-floating-wrap">
      {held && (
        <div style={{ background: 'rgba(0,0,0,0.8)', color: 'white', fontSize: '11px', padding: '4px 10px', borderRadius: '8px', whiteSpace: 'nowrap', animation: 'fadeIn 0.2s ease' }}>
          Hold to activate SOS…
        </div>
      )}
      <button
        type="button"
        className="sos-floating-btn"
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleMouseDown}
        onTouchEnd={handleMouseUp}
        onTouchCancel={handleMouseUp}
        style={{
          backgroundColor: held ? '#CC0033' : 'var(--danger-red)',
          boxShadow: held ? '0 0 30px rgba(255,23,68,0.9)' : '0 4px 20px rgba(255,23,68,0.5)',
          transform: held ? 'scale(0.95)' : 'scale(1)',
        }}
      >
        SOS
      </button>
      <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.75)', textAlign: 'center', textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>Hold 1s</span>
    </div>
  );
};

export default SOSButton;

