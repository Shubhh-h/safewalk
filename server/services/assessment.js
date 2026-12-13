import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { assess as trip } from '../../client/src/utils/tripConditions.js'

// OSM contributors, ODbL. Store only geometry and tags needed for scoring in memory.
function features(data) {
  if (!data.elements || data.remark) throw new Error('Incomplete OSM response')
  const rows = []
  for (const e of data.elements) {
    const t = e.tags || {}
    if (t.amenity === 'hospital' || t.amenity === 'police') {
      const b = e.bounds
      const p = b ? {lat:(b.minlat+b.maxlat)/2,lon:(b.minlon+b.maxlon)/2} : e
      rows.push({kind:t.amenity,a:p,b:p})
    } else if (t.highway === 'street_lamp') {
      rows.push({kind:'lit',a:e,b:e})
    } else if (e.geometry) {
      const major = /^(primary|secondary|tertiary|trunk|motorway)$/.test(t.highway)
      for (let i=1;i<e.geometry.length;i++) {
        const a=e.geometry[i-1], b=e.geometry[i]
        if (major) rows.push({kind:'road',a,b})
        if (['yes','no'].includes(t.lit)) rows.push({kind:t.lit==='yes'?'lit':'unlit',a,b})
      }
    }
  }
  return {rows,date:data.osm3s?.timestamp_osm_base?.slice(0,10)}
}

const delhi = features(JSON.parse(gunzipSync(readFileSync(new URL('../data/delhi.osm.json.gz',import.meta.url)))))
const tiles = new Map()
async function lookup(p) {
  if(p.lat>28.50 && p.lat<28.74 && p.lng>77.09 && p.lng<77.34) return delhi
  const lat=Math.round(p.lat*50)/50, lng=Math.round(p.lng*50)/50
  const key=lat+','+lng
  const hit=tiles.get(key)
  if(hit && hit.until>Date.now()) return hit.data
  const query='[out:json][timeout:10][bbox:'+[lat-.03,lng-.03,lat+.03,lng+.03].join(',')+'];(nwr[amenity~"^(police|hospital)$"];node[highway=street_lamp];way[highway~"^(primary|secondary|trunk|motorway|tertiary)$"];way[highway][lit];);out geom;'
  const url=process.env.OVERPASS_URL || 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
  const data=fetch(url+'?data='+encodeURIComponent(query),{signal:AbortSignal.timeout(12000)})
    .then(r=>{if(!r.ok) throw new Error('Map service unavailable');return r.json()})
    .then(features).catch(()=>{tiles.delete(key);return null})
  if(tiles.size>=20) tiles.delete(tiles.keys().next().value)
  tiles.set(key,{data,until:Date.now()+3600000})
  return data
}

// Distance to the closest point on each road segment, in local metres.
export function localFactors(p, rows) {
  const scale=111200*Math.cos(p.lat*Math.PI/180)
  const nearest={police:Infinity,hospital:Infinity,lit:Infinity,unlit:Infinity,road:Infinity}
  for(const {kind,a,b} of rows){
    if(Math.min(a.lat,b.lat)>p.lat+.018 || Math.max(a.lat,b.lat)<p.lat-.018) continue
    const x=(a.lon-p.lng)*scale,y=(a.lat-p.lat)*111200
    const dx=(b.lon-a.lon)*scale,dy=(b.lat-a.lat)*111200
    const t=Math.max(0,Math.min(1,-(x*dx+y*dy)/(dx*dx+dy*dy||1)))
    nearest[kind]=Math.min(nearest[kind],Math.hypot(x+t*dx,y+t*dy))
  }
  const metres=(d,max)=>d<=max?Math.round(d):null
  return {police:metres(nearest.police,1800),hospital:metres(nearest.hospital,1800),
    road:metres(nearest.road,600),lighting:Math.min(nearest.lit,nearest.unlit)>65?'Unknown':
    nearest.lit<nearest.unlit?'Mapped lit':'Mapped unlit'}
}

export function adjust(area,f) {
  const proximity=(distance,radius)=>distance==null?0:1-distance/radius
  const facilities=10*proximity(f.police,1800)+8*proximity(f.hospital,1800)
  const lighting=(f.lighting==='Mapped lit'?1:f.lighting==='Mapped unlit'?-1:0)*
    (area.light==='Daylight'?0:10)
  const traffic=8*proximity(f.road,600)
  return Math.round(area.score-6+facilities+lighting-traffic)
}

export async function assess(points,mode,time,distance) {
  const result=trip(points,mode,time,distance)
  const maxLookups=4
  const requests=new Map()
  const areas=await Promise.all(result.areas.map(async a=>{
    const key=a.lat>28.50 && a.lat<28.74 && a.lng>77.09 && a.lng<77.34?'delhi':
      Math.round(a.lat*50)+','+Math.round(a.lng*50)
    if(!requests.has(key) && requests.size<maxLookups) requests.set(key,lookup(a))
    const tile=await requests.get(key)
    if(!tile) return a
    const factors=localFactors(a,tile.rows)
    if(factors.lighting==='Unknown' && [factors.police,factors.hospital,factors.road].every(d=>d===null)) return a
    return {...a,score:adjust(a,factors),factors,date:tile.date}
  }))
  const delta=areas.reduce((sum,a,i)=>sum+a.score-result.areas[i].score,0)/areas.length
  return {...result,areas,score:Math.max(0,Math.min(100,Math.round(result.score+delta)))}
}
