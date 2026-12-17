import { useEffect, useId, useState } from 'react'
import { MapPin } from 'lucide-react'
import './PlaceInput.css'

async function searchPlaces(query, signal, indiaOnly) {
  const params = new URLSearchParams({q:query, limit:24, lang:'en'})
  // The bounding box includes neighbouring countries, so verify each result too.
  if (indiaOnly) params.set('bbox','68,6,98,37.6')
  const response = await fetch('https://photon.komoot.io/api/?'+params, {signal,cache:'no-store'})
  if (!response.ok) throw new Error('Search unavailable')
  const {features} = await response.json()
  const choices = new Map()
  for (const feature of features) {
    const p = feature.properties
    const indian = p.countrycode?.toLowerCase() === 'in' || p.country === 'India'
    if (indiaOnly && !indian) continue
    const [lng, lat] = feature.geometry.coordinates
    const name = p.name || p.street
    if (!name || !Number.isFinite(lat) || !Number.isFinite(lng)) continue
    const parts = [...new Set([name, p.street, p.district, p.city, p.county, p.state, p.postcode, p.country].filter(Boolean))]
    const type = (p.type === 'house' ? p.osm_value : p.type)?.replaceAll('_',' ')
    const label = parts.join(', ')
    const key = label + '|' + type
    if (!choices.has(key)) choices.set(key, {indian, name, type, label, address:parts.slice(1).join(', '), coords:{lat,lng}})
  }
  return [...choices.values()].sort((a,b)=>Number(b.indian)-Number(a.indian)).slice(0,6)
}

async function suggestions(query, signal) {
  const places = await searchPlaces(query, signal, true)
  return places.length ? places : searchPlaces(query, signal, false)
}

export default function PlaceInput({label, value, onChange, autoFocus, disabled}) {
  const id = useId()
  const [open,setOpen] = useState(false)
  const [items,setItems] = useState([])
  const [active,setActive] = useState(-1)
  const [message,setMessage] = useState('')
  const query = value.trim()

  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const places = await suggestions(query,controller.signal)
        if (controller.signal.aborted) return
        setItems(places)
        setMessage(places.length ? '' : 'No matches. Try adding a city or postcode.')
      } catch {
        if (!controller.signal.aborted) setMessage('Suggestions unavailable. You can still enter a full address.')
      }
    }, 400)
    return () => { clearTimeout(timer); controller.abort() }
  },[open,query])

  useEffect(()=>{
    if (open) document.getElementById(active < 0 ? id : id+'-'+active)?.scrollIntoView({block:'nearest'})
  },[active,open,items,id])

  function search(text) {
    setItems([])
    setMessage('Searching…')
    setActive(-1)
    setOpen(text.trim().length >= 3)
  }

  function select(place) {
    setOpen(false)
    onChange(place.label,place.coords)
  }

  function handleKey(event) {
    if (event.key === 'Escape') setOpen(false)
    if (event.key === 'ArrowDown' && !open) {
      event.preventDefault()
      search(value)
      return
    }
    if (!open || !items.length) return
    if (event.key === 'Enter' && active >= 0) {
      event.preventDefault()
      select(items[active])
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setActive(event.key === 'ArrowDown' ? (active+1)%items.length : active<=0 ? items.length-1 : active-1)
    }
  }

  return <div className="place-field">
    <input role="combobox" aria-label={label} placeholder={label} autoComplete="off"
      aria-autocomplete="list" aria-expanded={open} aria-controls={open?id:undefined}
      aria-activedescendant={open && active>=0 ? id+'-'+active : undefined}
      value={value} autoFocus={autoFocus} disabled={disabled} onKeyDown={handleKey}
      onBlur={()=>setOpen(false)} onFocus={()=>{if(value!=='My Location') search(value)}}
      onChange={e=>{
        const text=e.target.value
        onChange(text,null)
        if(text.trim()!==query || !open) search(text)
      }} />
    {open && <div className="place-options">
      {message && <div role="status">{message}</div>}
      <div id={id} role="listbox" aria-label={label+' suggestions'}>
        {items.map((place,i)=><div key={i} id={id+'-'+i} role="option" aria-selected={active===i}
          onMouseDown={e=>e.preventDefault()} onClick={()=>select(place)}>
          <MapPin size={16} aria-hidden="true"/>
          <div><strong>{place.name}</strong> <em>{place.type}</em><small>{place.address}</small></div>
        </div>)}
      </div>
      {items.length>0 && <footer>Photon · © OpenStreetMap contributors</footer>}
    </div>}
  </div>
}
