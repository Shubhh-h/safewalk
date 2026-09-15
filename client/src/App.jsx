import React, { useState, useEffect } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import MapView from './components/MapView';
import RoutePanel from './components/RoutePanel';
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

export const AppContext = React.createContext();

const initialReports = [
  { id: 101, lat: 28.6315, lng: 77.2167, type: 'Harassment', description: 'Group loitering near CP inner circle exit.', reporter_name: 'Night Worker', formattedTime: 'Just Now (11:20 AM)', severity: 'high' },
  { id: 102, lat: 28.6431, lng: 77.2113, type: 'Poor Lighting', description: 'Street lights complete outage in Paharganj main road.', reporter_name: 'Local Resident', formattedTime: '15 mins ago', severity: 'medium' },
  { id: 103, lat: 28.6519, lng: 77.1907, type: 'Suspicious Activity', description: 'Suspicious loitering near Karol Bagh market alleyway.', reporter_name: 'Shopkeeper', formattedTime: '45 mins ago', severity: 'medium' }
];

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
  const [activeReport, setActiveReport] = useState(null);

  const contextValue = {
    selectedLocation, setSelectedLocation,
    routeStart, setRouteStart,
    routeEnd, setRouteEnd,
    activePanel, setActivePanel,
    sosActive, setSosActive,
    safetyScore, setSafetyScore,
    communityReports, setCommunityReports,
    heatmapVisible, setHeatmapVisible,
    reportsVisible, setReportsVisible,
    userLocation, setUserLocation,
    routeMode, setRouteMode,
    routeScore, setRouteScore,
    routeDistance, setRouteDistance,
    activeReport, setActiveReport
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
