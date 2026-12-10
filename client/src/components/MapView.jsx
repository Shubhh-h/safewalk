import React, { useEffect, useContext, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap, LayersControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import 'leaflet.heat';
import 'leaflet-routing-machine';
import { AppContext } from '../App';
import { crimeData } from '../data/seedCrimeData';
import { calculateSafetyScore } from '../utils/safetyScoring';
import { estimateDurationSeconds, formatDistance, normalizeRouteSteps } from '../utils/navigation';

// Custom User Location Marker
const customIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%233B82F6" width="28px" height="28px"><circle cx="12" cy="12" r="9" fill="%233B82F6" stroke="%23FFFFFF" stroke-width="3"/></svg>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -14],
});

// Live Incident Marker
const redCrimeIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="30px" height="30px"><circle cx="16" cy="16" r="12" fill="%23EF4444" opacity="0.32"><animate attributeName="r" values="8;14;8" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.7;0.15;0.7" dur="1.8s" repeatCount="indefinite"/></circle><circle cx="16" cy="16" r="6.5" fill="%23EF4444" stroke="%23FFFFFF" stroke-width="2"/></svg>',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  popupAnchor: [0, -15],
});

const HeatmapLayer = ({ data, visible }) => {
  const map = useMap();
  const heatLayerRef = useRef(null);

  useEffect(() => {
    if (!heatLayerRef.current) {
      const points = data.map(p => [p.lat, p.lng, p.severity * 0.2]);
      heatLayerRef.current = L.heatLayer(points, { radius: 25, blur: 15, maxZoom: 17 });
    }

    if (visible) {
      heatLayerRef.current.addTo(map);
    } else if (map.hasLayer(heatLayerRef.current)) {
      map.removeLayer(heatLayerRef.current);
    }

    return () => {
      if (heatLayerRef.current && map.hasLayer(heatLayerRef.current)) {
        map.removeLayer(heatLayerRef.current);
      }
    };
  }, [map, data, visible]);

  return null;
};

const MapEvents = () => {
  const map = useMap();
  const { setSelectedLocation, setSafetyScore } = useContext(AppContext);

  useEffect(() => {
    const handleClick = (e) => {
      const { lat, lng } = e.latlng;
      setSelectedLocation({ lat, lng });
      setSafetyScore(calculateSafetyScore(lat, lng, crimeData));
    };
    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [map, setSelectedLocation, setSafetyScore]);
  return null;
};

const FlyToReport = () => {
  const map = useMap();
  const { activeReport, mapFocusLocation } = useContext(AppContext);

  useEffect(() => {
    if (activeReport && activeReport.lat && activeReport.lng) {
      map.flyTo([activeReport.lat, activeReport.lng], 15, { duration: 1.2 });
    }
  }, [map, activeReport]);

  useEffect(() => {
    if (mapFocusLocation && mapFocusLocation.lat && mapFocusLocation.lng) {
      map.flyTo([mapFocusLocation.lat, mapFocusLocation.lng], 15, { duration: 1.0 });
    }
  }, [map, mapFocusLocation]);

  return null;
};

const RoutingLayer = () => {
  const map = useMap();
  const {
    routeStart,
    routeEnd,
    routeMode,
    setRouteScore,
    setRouteDistance,
    setRouteDistanceMeters,
    setRouteDurationSeconds,
    setRouteSteps,
    setActiveStepIndex,
  } = useContext(AppContext);
  const routingControlRef = useRef(null);

  useEffect(() => {
    if (!routeStart || !routeEnd) return;

    if (routingControlRef.current) {
      map.removeControl(routingControlRef.current);
    }

    const profile = routeMode === 'walk' ? 'foot' : routeMode === 'bike' ? 'bike' : 'driving';

    routingControlRef.current = L.Routing.control({
      waypoints: [
        L.latLng(routeStart.lat, routeStart.lng),
        L.latLng(routeEnd.lat, routeEnd.lng)
      ],
      router: L.Routing.osrmv1({
        serviceUrl: 'https://router.project-osrm.org/route/v1',
        profile: profile
      }),
      lineOptions: {
        styles: [
          { color: '#1E3A8A', weight: 8, opacity: 0.55 },
          { color: '#3B82F6', weight: 5, opacity: 0.95 }
        ]
      },
      show: false,
      addWaypoints: false,
      routeWhileDragging: false,
      fitSelectedRoutes: true
    }).addTo(map);

    routingControlRef.current.on('routesfound', async function(e) {
      const route = e.routes[0];
      const summary = route.summary;
      const distMeters = summary.totalDistance || 0;
      const coords = route.coordinates || [];

      setRouteDistanceMeters(distMeters);
      setRouteDistance((distMeters / 1000).toFixed(2));
      setRouteDurationSeconds(estimateDurationSeconds(distMeters, routeMode, summary.totalTime));
      setRouteSteps(normalizeRouteSteps(route.instructions || [], coords));
      setActiveStepIndex(0);

      const step = Math.floor(coords.length / 5) || 1;
      let totalScore = 0;
      let scoreCount = 0;

      for (let i = 0; i < coords.length; i += step) {
        try {
          const res = await fetch('/api/safety/score', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lat: coords[i].lat, lng: coords[i].lng })
          });
          const data = await res.json();
          if (typeof data.score === 'number') {
            totalScore += data.score;
            scoreCount++;
          }
        } catch {
          totalScore += calculateSafetyScore(coords[i].lat, coords[i].lng, crimeData);
          scoreCount++;
        }
      }
      setRouteScore(scoreCount > 0 ? Math.round(totalScore / scoreCount) : 100);
    });

    return () => {
      if (routingControlRef.current) {
        map.removeControl(routingControlRef.current);
        routingControlRef.current = null;
      }
    };
  }, [map, routeStart, routeEnd, routeMode, setRouteDistance, setRouteDistanceMeters, setRouteDurationSeconds, setRouteScore, setRouteSteps, setActiveStepIndex]);

  return null;
};

const MapView = () => {
  const { heatmapVisible, userLocation, communityReports, activeReport, routeSteps, activeStepIndex, selectedLocation } = useContext(AppContext);
  const activeTurn = routeSteps[activeStepIndex];

  return (
    <div style={{ height: '100%', width: '100%', position: 'absolute', top: 0, left: 0, zIndex: 0 }}>
      <MapContainer center={[28.6139, 77.2090]} zoom={12} style={{ height: '100%', width: '100%' }} zoomControl={false}>
        <LayersControl position="bottomleft">
          <LayersControl.BaseLayer checked name="Dark Map">
            <TileLayer
              className="dark-map-tiles"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
            />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Street Map (OSM)">
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
            />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Satellite">
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
            />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Terrain">
            <TileLayer
              url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://opentopomap.org">OpenTopoMap</a>'
            />
          </LayersControl.BaseLayer>
        </LayersControl>

        <HeatmapLayer data={crimeData} visible={heatmapVisible} />
        <RoutingLayer />
        <MapEvents />
        <FlyToReport />

        {userLocation && (
          <Marker position={[userLocation.lat, userLocation.lng]} icon={customIcon}>
            <Popup>Your current location</Popup>
          </Marker>
        )}

        {selectedLocation && (
          <CircleMarker
            center={[selectedLocation.lat, selectedLocation.lng]}
            radius={7}
            pathOptions={{ color: '#FFFFFF', weight: 2, fillColor: '#3B82F6', fillOpacity: 0.9 }}
          />
        )}

        {activeTurn?.latLng && (
          <CircleMarker
            center={[activeTurn.latLng.lat, activeTurn.latLng.lng]}
            radius={11}
            pathOptions={{ color: '#FFFFFF', weight: 3, fillColor: '#10B981', fillOpacity: 0.95 }}
          >
            <Popup>
              <div style={{ fontSize: '12px', fontWeight: '600', color: '#0F172A' }}>
                {activeTurn.text}
                {activeTurn.distance > 0 ? ` (${formatDistance(activeTurn.distance)})` : ''}
              </div>
            </Popup>
          </CircleMarker>
        )}

        {communityReports.map((r, idx) => (
          <Marker key={r.id || idx} position={[r.lat, r.lng]} icon={redCrimeIcon}>
            <Popup defaultOpen={r.id === activeReport?.id}>
              <div style={{ padding: '4px', maxWidth: '220px' }}>
                <div style={{ fontWeight: 'bold', color: '#DC2626', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {r.type || 'Incident Reported'}
                </div>
                <div style={{ fontSize: '11px', color: '#64748B', marginTop: '3px' }}>
                  Reported: {r.formattedTime || 'Recently'}
                </div>
                <div style={{ fontSize: '12px', color: '#0F172A', marginTop: '6px', fontWeight: '500', lineHeight: '1.4' }}>
                  {r.description || 'Incident logged at this location.'}
                </div>
                <div style={{ fontSize: '10px', color: '#64748B', marginTop: '6px', borderTop: '1px solid #E2E8F0', paddingTop: '4px' }}>
                  Reporter: {r.reporter_name || 'Community Member'}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;

