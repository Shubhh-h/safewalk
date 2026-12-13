import {getScoreColor} from '../utils/safetyScoring'
const distance = d => d == null ? '—' : d+' m'
export default function SafetyScore({result}) {
  if(result.pending) return <div role="status" className="glass-panel map-score">Checking local features…</div>
  const area=result.areas[0], f=area.factors
  return <div role="status" className="glass-panel map-score">
    <div><strong style={{color:getScoreColor(area.score)}}>{area.light} · {area.score}/100</strong>
    {f ? <div className="area-details">
      <span>Police station</span><b>{distance(f.police)}</b>
      <span>Hospital</span><b>{distance(f.hospital)}</b>
      <span>Major road</span><b>{distance(f.road)}</b>
      <span>Lighting</span><b>{f.lighting}</b>
    </div> : <p>Daylight only</p>}
    <small>{f ? '© OpenStreetMap · '+area.date : 'Local features unavailable'}</small></div>
  </div>
}