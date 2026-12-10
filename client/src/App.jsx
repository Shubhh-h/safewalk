import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import MapView from './components/MapView';
import RoutePanel from './components/RoutePanel';
import TurnByTurnNav from './components/TurnByTurnNav';
import HeatmapToggle from './components/HeatmapToggle';
import SOSButton from './components/SOSButton';
import SOSActiveScreen from './components/SOSActiveScreen';
import EmergencyContacts from './components/EmergencyContacts';
import CommunityReports from './components/CommunityReports';
import ReportModal from './components/ReportModal';
import SafetyAdvisor from './components/SafetyAdvisor';
import SafetyScore from './components/SafetyScore';
import ShareLocationModal from './components/ShareLocationModal';
import MobileBottomNav from './components/MobileBottomNav';
import LiveCrimeAlertToast from './components/LiveCrimeAlertToast';
import { formatRelativeTime } from './utils/navigation';

export const AppContext = React.createContext();

const initialReports = [
  { id: 101, lat: 28.6315, lng: 77.2167, type: 'Harassment', description: 'Group loitering near CP inner circle exit.', reporter_name: 'Night Worker', formattedTime: '12m ago', severity: 'high' },
  { id: 102, lat: 28.6431, lng: 77.2113, type: 'Poor Lighting', description: 'Street lights complete outage in Paharganj main road.', reporter_name: 'Local Resident', formattedTime: '28m ago', severity: 'medium' },
  { id: 103, lat: 28.6519, lng: 77.1907, type: 'Suspicious Activity', description: 'Suspicious loitering near Karol Bagh market alleyway.', reporter_name: 'Shopkeeper', formattedTime: '45m ago', severity: 'medium' }
];

const normalizeReport = (r) => ({
  ...r,
  formattedTime: r.formattedTime || formatRelativeTime(r.created_at),
  severity: r.severity || (r.type === 'Harassment' || r.type === 'Assault' || r.type === 'Theft' ? 'high' : r.type === 'Safe Zone' ? 'low' : 'medium'),
});

function App() {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [routeStart, setRouteStart] = useState(null);
  const [routeEnd, setRouteEnd] = useState(null);
  const [activePanel, setActivePanel] = useState(null);
  const [sosActive, setSosActive] = useState(false);
  const [safetyScore, setSafetyScore] = useState(null);
  const [communityReports, setCommunityReports] = useState(initialReports);
  const [heatmapVisible, setHeatmapVisible] = useState(true);
  const [reportsVisible, setReportsVisible] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [routeMode, setRouteMode] = useState('walk');
  const [routeScore, setRouteScore] = useState(null);
  const [routeDistance, setRouteDistance] = useState(null);
  const [routeDistanceMeters, setRouteDistanceMeters] = useState(null);
  const [routeDurationSeconds, setRouteDurationSeconds] = useState(null);
  const [routeSteps, setRouteSteps] = useState([]);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [routeEditing, setRouteEditing] = useState(false);
  const [activeReport, setActiveReport] = useState(null);
  const [mapFocusLocation, setMapFocusLocation] = useState(null);

  const upsertReport = useCallback((incoming, showToast = false) => {
    const normalized = normalizeReport(incoming);
    setCommunityReports((prev) => {
      if (prev.some((item) => item.id === normalized.id)) {
        return prev;
      }
      return [normalized, ...prev];
    });
    if (showToast) {
      setActiveReport(normalized);
    }
  }, []);

  useEffect(() => {
    let active = true;

    fetch('/api/reports')
      .then((res) => (res.ok ? res.json() : []))
      .then((rows) => {
        if (!active || !Array.isArray(rows) || rows.length === 0) return;
        const serverNormalized = rows.map(normalizeReport);
        setCommunityReports((prev) => {
          const existingIds = new Set(serverNormalized.map((r) => r.id));
          const fallback = prev.filter((r) => !existingIds.has(r.id));
          return [...serverNormalized, ...fallback];
        });
      })
      .catch(() => {
        // Offline / fallback to initialReports
      });

    let eventSource = null;
    try {
      eventSource = new EventSource('/api/reports/stream');
      eventSource.addEventListener('new-report', (event) => {
        try {
          const parsed = JSON.parse(event.data);
          upsertReport(parsed, true);
        } catch {
          // Ignore malformed event
        }
      });
    } catch {
      // Ignore SSE errors if backend unavailable
    }

    return () => {
      active = false;
      if (eventSource) eventSource.close();
    };
  }, [upsertReport]);

  const clearRoute = useCallback(() => {
    setRouteStart(null);
    setRouteEnd(null);
    setRouteScore(null);
    setRouteDistance(null);
    setRouteDistanceMeters(null);
    setRouteDurationSeconds(null);
    setRouteSteps([]);
    setActiveStepIndex(0);
    setRouteEditing(false);
  }, []);

  const contextValue = {
    selectedLocation, setSelectedLocation,
    routeStart, setRouteStart,
    routeEnd, setRouteEnd,
    activePanel, setActivePanel,
    sosActive, setSosActive,
    safetyScore, setSafetyScore,
    communityReports, setCommunityReports,
    upsertReport,
    heatmapVisible, setHeatmapVisible,
    reportsVisible, setReportsVisible,
    userLocation, setUserLocation,
    routeMode, setRouteMode,
    routeScore, setRouteScore,
    routeDistance, setRouteDistance,
    routeDistanceMeters, setRouteDistanceMeters,
    routeDurationSeconds, setRouteDurationSeconds,
    routeSteps, setRouteSteps,
    activeStepIndex, setActiveStepIndex,
    routeEditing, setRouteEditing,
    clearRoute,
    activeReport, setActiveReport,
    mapFocusLocation, setMapFocusLocation
  };

  return (
    <AppContext.Provider value={contextValue}>
      <div className="app-container">
        {sosActive && <SOSActiveScreen />}
        <Navbar />
        <div className="main-content">
          <Sidebar />
          <div className={`map-area ${routeSteps.length > 0 ? 'has-route' : ''}`}>
            <MapView />
            <RoutePanel />
            <TurnByTurnNav />
            <HeatmapToggle />
            <SOSButton />
            {safetyScore && <SafetyScore score={safetyScore} />}
          </div>
        </div>
        {activeReport && <LiveCrimeAlertToast />}
        {activePanel === 'contacts' && <EmergencyContacts />}
        {activePanel === 'reports' && <CommunityReports />}
        {activePanel === 'add-report' && <ReportModal />}
        {activePanel === 'advisor' && <SafetyAdvisor />}
        {activePanel === 'share-location' && <ShareLocationModal />}
        <MobileBottomNav />
      </div>
    </AppContext.Provider>
  );
}

export default App;

