const rad = Math.PI / 180
const km = (a,b) => 111.2 * Math.hypot(a.lat-b.lat, (a.lng-b.lng)*Math.cos(a.lat*rad))

// Approximate solar elevation at the actual location and UTC instant.
export function daylight(p, time) {
  const d = time / 86400000 - 10957.5
  const g = (357.529 + .98560028*d)*rad
  const longitude = (280.459 + .98564736*d + 1.915*Math.sin(g) + .02*Math.sin(2*g))*rad
  const dec = Math.asin(Math.sin(23.44*rad)*Math.sin(longitude))
  const hour = (280.46 + 360.985647*d + p.lng)*rad -
    Math.atan2(Math.cos(23.44*rad)*Math.sin(longitude),Math.cos(longitude))
  const sun = Math.sin(p.lat*rad)*Math.sin(dec)+Math.cos(p.lat*rad)*Math.cos(dec)*Math.cos(hour)
  return sun < -.105 ? 'Night' : sun < .06 ? 'Twilight' : 'Daylight'
}


// Prototype trip index. These weights describe exposure, not crime probability.
export function assess(path, mode, time, routeKm) {
  const speed = {walk:4.8,bike:15,cab:25}[mode]
  const distances = [0]
  for(let i=1;i<path.length;i++) distances.push(distances.at(-1)+km(path[i-1],path[i]))
  const length = distances.at(-1)
  const distance = routeKm ?? length
  const minutes = distance/speed*60
  const count = Math.min(120,Math.ceil(length/.25))
  const areas = []
  let j=1
  for(let i=0;i<=count;i++){
    const fraction = count ? i/count : 0
    const at = length*fraction
    let p = path[0]
    if(i){
      while(distances[j]<at) j++
      const t = (at-distances[j-1])/(distances[j]-distances[j-1])
      p={lat:path[j-1].lat*(1-t)+path[j].lat*t,lng:path[j-1].lng*(1-t)+path[j].lng*t}
    }
    const light = daylight(p,time+60000*minutes*fraction)
    const score = {Daylight:85,Twilight:70,Night:55}[light]
    areas.push({...p,light,score})
  }
  const average = areas.reduce((sum,a)=>sum+a.score,0)/areas.length
  const score = Math.round(average-Math.min(20,distance*.65+minutes*.16))
  return {score,minutes:Math.round(minutes),areas}
}
