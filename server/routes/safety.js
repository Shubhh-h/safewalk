import { assess } from '../services/assessment.js';
import express from 'express';
import {


  getNearbyIncidents
} from '../services/safetyEngine.js';

const router = express.Router();

function validCoordinates(lat, lng) {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

router.post('/score', async (req, res) => {
  const { lat, lng, time } = req.body ?? {};

  if (!validCoordinates(lat, lng)) {
    return res.status(400).json({
      error: 'Valid numeric latitude and longitude are required.'
    });
  }

  if (time !== undefined && (typeof time !== 'string' || !Number.isFinite(Date.parse(time)))) {
    return res.status(400).json({ error: 'Time must be a valid date string.' });
  }

  try {
    const { points = [{lat,lng}], mode = 'walk' } = req.body;
    if (!Array.isArray(points) || !points.length || points.length > 400 ||
        points.some(p => !validCoordinates(p?.lat,p?.lng)) || !['walk','bike','cab'].includes(mode))
      return res.status(400).json({error:'Invalid journey'});
    const distance = req.body.distance;
    if(distance !== undefined && (!Number.isFinite(distance) || distance < 0 || distance > 5000))
      return res.status(400).json({error:'Invalid distance'});
    return res.json(await assess(points, mode, time ? Date.parse(time) : Date.now(),distance));
  } catch (error) {
    console.error('Safety score calculation failed:', error);
    return res.status(500).json({ error: 'Unable to calculate the safety score.' });
  }
});

router.get('/heatmap', (_req, res) => {
  try {
    return res.json([]);
  } catch (error) {
    console.error('Heatmap retrieval failed:', error);
    return res.status(500).json({ error: 'Unable to load heatmap data.' });
  }
});

router.post('/nearby', (req, res) => {
  const { lat, lng, radius = 2 } = req.body ?? {};

  if (!validCoordinates(lat, lng)) {
    return res.status(400).json({
      error: 'Valid numeric latitude and longitude are required.'
    });
  }

  if (typeof radius !== 'number' || !Number.isFinite(radius) || radius <= 0 || radius > 50) {
    return res.status(400).json({
      error: 'Radius must be greater than 0 and no more than 50 km.'
    });
  }

  try {
    return res.json(getNearbyIncidents(lat, lng, radius));
  } catch (error) {
    console.error('Nearby incident lookup failed:', error);
    return res.status(500).json({ error: 'Unable to retrieve nearby incidents.' });
  }
});

export default router;
