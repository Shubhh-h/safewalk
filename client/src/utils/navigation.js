export const formatDistance = (meters) => {
  if (meters === null || meters === undefined || Number.isNaN(meters)) return '—';
  const m = Math.max(0, Math.round(meters));
  if (m < 1000) {
    const rounded = m >= 100 ? Math.round(m / 10) * 10 : m;
    return `${rounded} m`;
  }
  const km = m / 1000;
  return km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`;
};

export const formatDuration = (seconds) => {
  if (seconds === null || seconds === undefined || Number.isNaN(seconds)) return '—';
  const mins = Math.max(1, Math.round(seconds / 60));
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hrs} hr ${rem} min` : `${hrs} hr`;
};

export const estimateDurationSeconds = (distanceMeters, mode, osrmSeconds) => {
  if (!distanceMeters || distanceMeters <= 0) return 0;
  if (mode === 'walk') return Math.round(distanceMeters / 1.33); // ~4.8 km/h
  if (mode === 'bike') return Math.round(distanceMeters / 4.17); // ~15 km/h
  if (osrmSeconds && osrmSeconds > 0) return Math.round(osrmSeconds);
  return Math.round(distanceMeters / 7.78); // ~28 km/h urban cab
};

export const formatRelativeTime = (value) => {
  if (!value) return 'Recently';
  // Handle SQLite UTC datetime strings cleanly
  const normalized = typeof value === 'string' && !value.includes('T') && !value.endsWith('Z')
    ? value.replace(' ', 'T') + 'Z'
    : value;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return String(value);

  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
};

export const getManeuverKind = (instr) => {
  const type = (instr?.type || '').toLowerCase();
  const mod = (instr?.modifier || '').toLowerCase();
  const text = (instr?.text || '').toLowerCase();

  if (type.includes('destination') || text.includes('arrived') || text.includes('destination')) return 'arrive';
  if (type.includes('roundabout') || type.includes('rotary')) return 'roundabout';
  if (mod.includes('uturn') || text.includes('u-turn')) return 'uturn';
  if (mod.includes('slight left') || text.includes('slight left')) return 'slight-left';
  if (mod.includes('slight right') || text.includes('slight right')) return 'slight-right';
  if (mod.includes('sharp left') || mod === 'left' || text.includes('turn left')) return 'left';
  if (mod.includes('sharp right') || mod === 'right' || text.includes('turn right')) return 'right';
  return 'straight';
};

export const normalizeRouteSteps = (instructions = [], coords = []) => {
  return instructions.map((instr, idx) => {
    const coord = coords[instr.index] || coords[Math.min(idx, Math.max(0, coords.length - 1))] || null;
    const road = instr.road ? ` onto ${instr.road}` : '';
    const fallbackText = instr.text || `Continue${road}`;
    return {
      id: idx,
      text: fallbackText,
      road: instr.road || '',
      distance: instr.distance || 0,
      time: instr.time || 0,
      kind: getManeuverKind(instr),
      latLng: coord ? { lat: coord.lat, lng: coord.lng } : null,
    };
  });
};

export const speakNavigationText = (text) => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.02;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on unsupported mobile browsers
  }
};
