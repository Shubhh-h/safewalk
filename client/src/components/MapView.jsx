import { getScoreColor } from '../utils/safetyScoring';
import React, { useEffect, useContext, useRef } from 'react';
import { MapContainer, TileLayer, Marker, CircleMarker, Popup, useMap, LayersControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import 'leaflet.heat';
import { AppContext } from '../AppContext';
import { assess } from '../utils/tripConditions';
import { apiFetch } from '../utils/api';

async function getConditions(points,mode,departure,distance,signal) {
  const time=departure ? Date.parse(departure) : Date.now()
  try {
    const response=await apiFetch('/api/safety/score',{method:'POST',signal,cache:'no-store',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...points[0],points,mode,distance,time:new Date(time).toISOString()})})
    return await response.json()
  } catch {
    return assess(points,mode,time,distance)
  }
}

const customIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%236C5CE7" width="24px" height="24px"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32]
});


const HeatmapLayer = ({ data, visible }) => {
  const map = useMap();
  const heatLayerRef = useRef(null);

  useEffect(() => {
    const points = (data || [])
      .filter(
        (p) =>
          Number.isFinite(Number(p.lat)) &&
          Number.isFinite(Number(p.lng))
      )
      .map((p) => [
        Number(p.lat),
        Number(p.lng),
        Math.max(0.1, Number(p.severity ?? p.weight ?? 1) * 0.2),
      ]);

    let layer = heatLayerRef.current;

    if (!layer) {
      layer = L.heatLayer([], {
        radius: 25,
        blur: 15,
        maxZoom: 17,
      });
      heatLayerRef.current = layer;
    }

    if (visible && !map.hasLayer(layer)) {
      layer.addTo(map);
    } else if (!visible && map.hasLayer(layer)) {
      map.removeLayer(layer);
    }

    if (visible) {
      layer.setLatLngs(points);
    }

    return () => {
      if (map.hasLayer(layer)) {
        map.removeLayer(layer);
      }
    };
  }, [map, data, visible]);

  return null;
};


const MapEvents = () => {
  const map = useMap();
  const { setSelectedLocation, setSafetyScore, departure, reportFocus } = useContext(AppContext);

  useEffect(() => {
    if (reportFocus) map.flyTo([reportFocus.lat, reportFocus.lng], 16);
  }, [map, reportFocus]);

  useEffect(() => {
    let controller;
    const handleMapClick = async ({latlng: {lat,lng}}) => {
      setSelectedLocation({lat,lng});
      controller?.abort()
      controller=new AbortController()
      const {signal}=controller
      setSafetyScore({pending:true})
      const result=await getConditions([{lat,lng}],'walk',departure,undefined,signal)
      if(!signal.aborted) setSafetyScore(result)
    };
    map.on('click', handleMapClick);
    return () => {
      controller?.abort();
      map.off('click', handleMapClick);

    };
  }, [map, setSelectedLocation, setSafetyScore, departure]);

  return null;
};

const RoutingLayer = () => {
  const map = useMap();
  const { routeStart, routeEnd, routeMode, departure, setAnalysis, setRouteScore, setRouteDistance } = useContext(AppContext);
  const routingControlRef = useRef(null);

  useEffect(() => {
    setAnalysis(null); setRouteDistance(null); setRouteScore(null);
    if (!routeStart || !routeEnd) {
      setRouteScore(null);
      setRouteDistance(null);
      return undefined;
    }

    if (routingControlRef.current) {
      map.removeControl(routingControlRef.current);
      routingControlRef.current = null;
    }

    let cancelled = false;
    const controller=new AbortController();
    const profile = routeMode === 'walk' ? 'foot' : routeMode === 'bike' ? 'bike' : 'driving';

    routingControlRef.current = L.Routing.control({
      waypoints: [
        L.latLng(routeStart.lat, routeStart.lng),
        L.latLng(routeEnd.lat, routeEnd.lng)
      ],
      router: L.Routing.osrmv1({
        serviceUrl: 'https://router.project-osrm.org/route/v1',
        profile
      }),
      lineOptions: { styles: [
        { color: '#053a42', weight: 9, opacity: 0.8 },
        { color: '#73afff', weight: 5, opacity: 1 }
      ] },
      createMarker: (_, waypoint) => L.marker(waypoint.latLng, { icon: customIcon }),
      show: false,
      addWaypoints: false,
      routeWhileDragging: false,
      fitSelectedRoutes: false
    }).addTo(map);

    routingControlRef.current.on('routesfound', async (event) => {
      if (cancelled) return;
      const route = event.routes?.[0];
      if (!route) {
        setRouteScore(null);
        return;
      }

      setRouteDistance((route.summary.totalDistance / 1000).toFixed(2));
      setRouteScore(null);

      const coords = route.coordinates || [];
      if (coords.length) {
        map.fitBounds(L.latLngBounds(coords), {
          paddingTopLeft: [map.getSize().x > 700 ? 365 : 32, 102],
          paddingBottomRight: [56, 75],
          maxZoom: 17,
        });
      }
      if (!coords.length) return;
      const stride = Math.ceil(coords.length / 390);
      const points = coords.filter((_,i)=>i%stride===0 || i===coords.length-1).map(({lat,lng})=>({lat,lng}));
      const result = await getConditions(points,routeMode,departure,route.summary.totalDistance/1000,controller.signal);
      if(cancelled) return;
      setAnalysis(result);
      setRouteScore(result.score);
    });

    return () => {
      controller.abort();
      cancelled = true;
      if (routingControlRef.current) {
        map.removeControl(routingControlRef.current);
        routingControlRef.current = null;
      }
    };
  }, [map, routeStart, routeEnd, routeMode, departure, setAnalysis, setRouteScore, setRouteDistance]);

  return null;
};

const MapView = () => {
  const { analysis, safetyScore, heatmapVisible, heatPoints, reportsVisible, communityReports, selectedLocation, userLocation } = useContext(AppContext);

  return (
    <div style={{ height: '100%', width: '100%', position: 'absolute', top: 0, left: 0, zIndex: 0 }}>
      <MapContainer center={[28.6139, 77.2090]} zoom={12} style={{ height: '100%', width: '100%' }} zoomControl={false}>
        <LayersControl position="bottomleft">
          <LayersControl.BaseLayer checked name="Dark Mode">
            <TileLayer className="map-night" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>' />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Satellite">
            <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" attribution='&copy; <a href="https://www.esri.com/">Esri</a>' />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Terrain">
            <TileLayer url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://opentopomap.org">OpenTopoMap</a>' />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Transit & Roads (OSM)">
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>' />
          </LayersControl.BaseLayer>
        </LayersControl>
        {heatmapVisible && heatPoints.length > 0 && <HeatmapLayer data={heatPoints} visible />}
        {analysis?.areas.filter(a=>a.score!==null && a.score<60).map((a,i)=>
          <CircleMarker key={i} center={a} radius={14} pathOptions={{color:getScoreColor(a.score),fillOpacity:.42}}>
            <Popup>Trip conditions · {a.score}/100 · {a.light}</Popup>
          </CircleMarker>)}
        {selectedLocation && <CircleMarker center={selectedLocation} radius={14}
          pathOptions={{ color: getScoreColor(safetyScore?.score), fillColor: safetyScore?.score != null && safetyScore.score<60 ? '#ff3838':'#526b86', fillOpacity: 1 }} />}
        {reportsVisible && communityReports.map(report => (
          <Marker key={report.id} position={[report.lat, report.lng]} icon={customIcon}>
            <Popup><strong>{report.type}</strong><br />{report.description}</Popup>
          </Marker>
        ))}
        <RoutingLayer />
        <MapEvents />
        {userLocation && (
          <Marker position={[userLocation.lat, userLocation.lng]} icon={customIcon}>
            <Popup>You are here</Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
};

export default MapView;
