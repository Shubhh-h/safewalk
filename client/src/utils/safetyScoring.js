import { calculateDistance } from './geolocation.js';

export const getNearbyIncidents = (lat, lng, crimeData, radiusKm = 2) => {
  return crimeData.filter(c => calculateDistance(lat, lng, c.lat, c.lng) <= radiusKm);
};

export const getScoreColor = score => score == null ? '#94a3b8' : score < 60 ? '#ff3838' : '#aac8ed'
export const getScoreLabel = score => score == null ? 'Unrated' : score < 60 ? 'Below threshold' : 'Above threshold'
