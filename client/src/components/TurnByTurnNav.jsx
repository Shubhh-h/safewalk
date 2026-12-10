import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../App';
import { calculateDistance } from '../utils/geolocation';
import { formatDistance, formatDuration, speakNavigationText } from '../utils/navigation';
import { TurnArrowIcon, VolumeIcon, ChevronIcon, CloseIcon } from './Icons';

const TurnByTurnNav = () => {
  const {
    routeSteps,
    activeStepIndex,
    setActiveStepIndex,
    routeDistanceMeters,
    routeDurationSeconds,
    routeScore,
    routeMode,
    userLocation,
    setMapFocusLocation,
    routeEditing,
    setRouteEditing,
    clearRoute,
  } = useContext(AppContext);

  const [stepsExpanded, setStepsExpanded] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);

  const hasSteps = Array.isArray(routeSteps) && routeSteps.length > 0;
  const currentStep = hasSteps ? routeSteps[Math.min(activeStepIndex, routeSteps.length - 1)] : null;
  const nextStep = hasSteps && activeStepIndex + 1 < routeSteps.length ? routeSteps[activeStepIndex + 1] : null;

  // Auto-advance step when user's live GPS approaches the current turn point
  useEffect(() => {
    if (!hasSteps || !userLocation || !currentStep?.latLng) return;
    const distKm = calculateDistance(
      userLocation.lat,
      userLocation.lng,
      currentStep.latLng.lat,
      currentStep.latLng.lng
    );
    if (distKm <= 0.035 && activeStepIndex + 1 < routeSteps.length) {
      const nextIdx = activeStepIndex + 1;
      setActiveStepIndex(nextIdx);
      if (voiceEnabled && routeSteps[nextIdx]) {
        const s = routeSteps[nextIdx];
        speakNavigationText(s.distance > 0 ? `${s.text} in ${formatDistance(s.distance)}` : s.text);
      }
    }
  }, [hasSteps, userLocation, currentStep, activeStepIndex, routeSteps, setActiveStepIndex, voiceEnabled]);

  if (!hasSteps) return null;

  // Compute remaining distance from current step onward
  const remainingMeters = routeSteps
    .slice(activeStepIndex)
    .reduce((sum, s) => sum + (s.distance || 0), 0) || routeDistanceMeters || 0;

  const selectStep = (idx, focus = true) => {
    const clamped = Math.max(0, Math.min(routeSteps.length - 1, idx));
    setActiveStepIndex(clamped);
    const step = routeSteps[clamped];
    if (focus && step?.latLng) {
      setMapFocusLocation({ lat: step.latLng.lat, lng: step.latLng.lng });
    }
    if (voiceEnabled && step) {
      speakNavigationText(step.distance > 0 ? `In ${formatDistance(step.distance)}, ${step.text}` : step.text);
    }
  };

  const toggleVoice = () => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    if (next && currentStep) {
      speakNavigationText(
        currentStep.distance > 0
          ? `In ${formatDistance(currentStep.distance)}, ${currentStep.text}`
          : currentStep.text
      );
    } else if (!next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const scoreColor = routeScore >= 75 ? 'var(--safety-green)' : routeScore >= 45 ? 'var(--warning-amber)' : 'var(--danger-red)';
  const modeLabel = routeMode === 'walk' ? 'Walk' : routeMode === 'bike' ? 'Bike' : 'Cab';

  return (
    <div className={`turn-nav-container ${routeEditing ? 'turn-nav-hidden-mobile' : ''}`}>
      <div className="surface-card turn-nav-card">
        {/* Primary Active Turn Banner */}
        <div className="turn-nav-header">
          <div className="turn-nav-arrow-badge">
            <TurnArrowIcon kind={currentStep.kind} size={22} color="#FFFFFF" />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
              <span className="tabular-nums" style={{ fontSize: '13px', fontWeight: '700', color: 'var(--safety-green)' }}>
                {currentStep.kind === 'arrive' ? 'Destination' : `In ${formatDistance(currentStep.distance)}`}
              </span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Step {activeStepIndex + 1}/{routeSteps.length}
              </span>
            </div>
            <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', lineHeight: 1.35, marginTop: '2px' }}>
              {currentStep.text}
            </div>
            {nextStep && (
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Then: {nextStep.text}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            <button
              type="button"
              onClick={toggleVoice}
              title={voiceEnabled ? 'Mute voice guidance' : 'Enable voice guidance'}
              aria-label={voiceEnabled ? 'Mute voice guidance' : 'Enable voice guidance'}
              className="icon-btn"
              style={{
                background: voiceEnabled ? 'var(--primary)' : 'var(--bg-elevated)',
                color: '#FFFFFF',
                borderColor: voiceEnabled ? 'var(--primary)' : 'var(--border)',
              }}
            >
              <VolumeIcon muted={!voiceEnabled} size={16} />
            </button>

            <button
              type="button"
              onClick={() => setStepsExpanded(!stepsExpanded)}
              title={stepsExpanded ? 'Hide all turns' : 'Show all turns'}
              aria-label={stepsExpanded ? 'Hide all turns' : 'Show all turns'}
              className="icon-btn"
            >
              <ChevronIcon direction={stepsExpanded ? 'up' : 'down'} size={16} />
            </button>
          </div>
        </div>

        {/* Route Distance, ETA & Controls Footer */}
        <div className="turn-nav-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', minWidth: 0 }}>
            <span className="tabular-nums" style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)' }}>
              {formatDistance(remainingMeters)}
            </span>
            <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>·</span>
            <span className="tabular-nums" style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)' }}>
              {formatDuration(routeDurationSeconds)} ({modeLabel})
            </span>
            {routeScore !== null && (
              <span
                className="tabular-nums"
                style={{
                  fontSize: '11px',
                  fontWeight: '700',
                  color: scoreColor,
                  background: 'rgba(255,255,255,0.06)',
                  padding: '2px 7px',
                  borderRadius: '6px',
                  border: '1px solid var(--border)',
                }}
              >
                Safety {routeScore}/100
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => selectStep(activeStepIndex - 1)}
              disabled={activeStepIndex === 0}
              className="turn-step-btn"
              aria-label="Previous turn"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => selectStep(activeStepIndex + 1)}
              disabled={activeStepIndex >= routeSteps.length - 1}
              className="turn-step-btn"
              aria-label="Next turn"
            >
              Next
            </button>
            <button
              type="button"
              onClick={() => setRouteEditing(true)}
              className="turn-step-btn mobile-only"
              style={{ color: 'var(--primary-light)' }}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={clearRoute}
              className="turn-step-btn"
              aria-label="End navigation"
              style={{ color: '#FCA5A5', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
            >
              <CloseIcon size={13} />
            </button>
          </div>
        </div>

        {/* Expandable Full Turn-by-Turn Steps List */}
        {stepsExpanded && (
          <div className="turn-steps-list">
            {routeSteps.map((step, idx) => {
              const isCurrent = idx === activeStepIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => {
                    selectStep(idx, true);
                    setStepsExpanded(false);
                  }}
                  className={`turn-step-row ${isCurrent ? 'active' : ''}`}
                >
                  <div className="turn-step-row-icon">
                    <TurnArrowIcon kind={step.kind} size={15} color={isCurrent ? '#FFFFFF' : '#94A3B8'} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: isCurrent ? '600' : '500', color: isCurrent ? '#FFFFFF' : 'var(--text-secondary)' }}>
                      {step.text}
                    </div>
                  </div>
                  <span className="tabular-nums" style={{ fontSize: '11.5px', fontWeight: '600', color: 'var(--text-muted)', flexShrink: 0 }}>
                    {step.distance > 0 ? formatDistance(step.distance) : 'End'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default TurnByTurnNav;
