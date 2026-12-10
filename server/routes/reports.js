import express from 'express';
import { queryAll, queryGet, runSql } from '../services/database.js';

const router = express.Router();
const sseClients = new Set();

function deriveSeverity(type) {
  if (type === 'Harassment' || type === 'Assault' || type === 'Theft') return 'high';
  if (type === 'Safe Zone' || type === 'Police Patrol') return 'low';
  return 'medium';
}

function enrichReport(row) {
  return {
    ...row,
    severity: deriveSeverity(row.type),
  };
}

function broadcastReport(report) {
  const payload = `event: new-report\ndata: ${JSON.stringify(report)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(payload);
    } catch {
      sseClients.delete(client);
    }
  }
}

router.get('/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
  res.write(': connected\n\n');

  sseClients.add(res);
  const keepAlive = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(keepAlive);
      sseClients.delete(res);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(keepAlive);
    sseClients.delete(res);
  });
});

router.get('/', (req, res) => {
  try {
    const reports = queryAll(`SELECT * FROM community_reports WHERE expires_at > datetime('now') ORDER BY created_at DESC, id DESC`);
    res.json(reports.map(enrichReport));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', (req, res) => {
  const { lat, lng, type, description, reporter_name, duration_hours = 24 } = req.body;

  if (lat === undefined || lng === undefined || !type) {
    return res.status(400).json({ error: 'Lat, Lng, and Type are required' });
  }

  try {
    const info = runSql(
      `INSERT INTO community_reports (lat, lng, type, description, reporter_name, expires_at) VALUES (?, ?, ?, ?, ?, datetime('now', ?))`,
      [Number(lat), Number(lng), type, description || '', reporter_name || 'Anonymous', `+${Number(duration_hours) || 24} hours`]
    );
    const created = queryGet(`SELECT * FROM community_reports WHERE id = ?`, [info.lastInsertRowid]);
    const enriched = created
      ? enrichReport(created)
      : enrichReport({
          id: info.lastInsertRowid,
          lat: Number(lat),
          lng: Number(lng),
          type,
          description: description || '',
          reporter_name: reporter_name || 'Anonymous',
          created_at: new Date().toISOString(),
        });

    broadcastReport(enriched);
    res.json({ success: true, id: enriched.id, report: enriched });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

