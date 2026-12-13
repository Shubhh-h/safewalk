import { useEffect, useState } from 'react';
import { AppContext } from './AppContext';
import { apiFetch } from './utils/api';
import '@fontsource-variable/space-grotesk';
import 'leaflet/dist/leaflet.css';
import './App.css';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import MapView from './components/MapView';
import RoutePanel from './components/RoutePanel';

import SOSButton from './components/SOSButton';
import SOSActiveScreen from './components/SOSActiveScreen';
import EmergencyContacts from './components/EmergencyContacts';
import CommunityReports from './components/CommunityReports';
import ReportModal from './components/ReportModal';
import SafetyAdvisor from './components/SafetyAdvisor';
import SafetyScore from './components/SafetyScore';

function App() {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [routeStart, setRouteStart] = useState(null);
  const [routeEnd, setRouteEnd] = useState(null);
  const [activePanel, setActivePanel] = useState(() => window.location.hash === '#app/reports' ? 'reports' : null);
  const [sosActive, setSosActive] = useState(false);
  const [safetyScore, setSafetyScore] = useState(null);
  const [communityReports, setCommunityReports] = useState([]);
  const [reportStatus, setReportStatus] = useState('loading');
  const [request, setRequest] = useState(0);
  const [reportFocus, setReportFocus] = useState(null);
  const [heatPoints] = useState([]);
  const [heatmapVisible, setHeatmapVisible] = useState(true);
  const [reportsVisible, setReportsVisible] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [routeMode, setRouteMode] = useState('walk');
  const [departure,setDeparture] = useState('');
  const [analysis,setAnalysis] = useState(null);
  const [routeScore, setRouteScore] = useState(null);
  const [routeDistance, setRouteDistance] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal, cache: 'no-store' };
    apiFetch('/api/reports', options)
      .then(res => res.json())
      .then(data => {
        if (!Array.isArray(data)) throw new Error();
        setCommunityReports(data.filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng)));
        setReportStatus('ready');
      })
      .catch(() => { if (!controller.signal.aborted) setReportStatus('error'); });

    return () => controller.abort();
  }, [request]);

  function refreshReports() {
    setReportStatus('loading');
    setRequest(value => value + 1);
  }

  const contextValue = {
    selectedLocation, setSelectedLocation,
    routeStart, setRouteStart,
    routeEnd, setRouteEnd,
    activePanel, setActivePanel,
    sosActive, setSosActive,
    safetyScore, setSafetyScore,
    communityReports, reportStatus, refreshReports, reportFocus, setReportFocus, heatPoints,
    heatmapVisible, setHeatmapVisible,
    reportsVisible, setReportsVisible,
    userLocation, setUserLocation,
    routeMode, setRouteMode,
    departure,setDeparture,analysis,setAnalysis,
    routeScore, setRouteScore,
    routeDistance, setRouteDistance
  };

  return (
    <AppContext.Provider value={contextValue}>
      <div className="app-container">
        {sosActive && <SOSActiveScreen />}
        <Navbar />
        <div className="main-content">
          <Sidebar />
          <div className="map-area">
            <MapView />
            <RoutePanel />
            
            <SOSButton />
            {safetyScore !== null && <SafetyScore result={safetyScore} />}
          </div>
        </div>
        {activePanel === 'contacts' && <EmergencyContacts />}
        {activePanel === 'reports' && <CommunityReports />}
        {activePanel === 'add-report' && <ReportModal />}
        {activePanel === 'advisor' && <SafetyAdvisor />}
      </div>
    </AppContext.Provider>
  );
}

export default App;
