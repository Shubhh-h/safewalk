import { useEffect, useRef } from 'react'
import { Footprints, ShieldCheck } from 'lucide-react'
import city from '../assets/safewalk-city.webp'

// Coordinates follow the street centerline in the source artwork.
const street = 'M916 787 Q1126 657 1336 573 C1369 559 1368 537 1320 525 L1189 498 Q1132 484 1193 457 L1238 433 C1318 390 1427 446 1450 397 L1475 358'

function StreetLights() {
  return (
    <svg aria-hidden="true" className="sw-lights" viewBox="0 0 1774 887" preserveAspectRatio="none">
      <defs>
        <radialGradient id="signal">
          <stop stopColor="white" />
          <stop offset=".22" stopColor="#caffff" stopOpacity=".9" />
          <stop offset="1" stopColor="#16ffc5" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g fill="none" strokeLinecap="round">
        <path d={street} pathLength="100" stroke="#25ffba" strokeWidth="24" className="sw-tail" />
        <path d={street} pathLength="100" stroke="white" strokeWidth="9" className="sw-tail sw-tail-white" />
        <ellipse cx="916" cy="787" rx="33" ry="22" className="sw-pulse" />
        <ellipse cx="916" cy="787" rx="33" ry="22" className="sw-pulse sw-delay" />
        <ellipse cx="1475" cy="356" rx="102" ry="28" className="sw-pulse sw-destination" />
      </g>
      <circle r="51" fill="url(#signal)">
        <animateMotion dur="5s" repeatCount="indefinite" path={street} />
      </circle>
      <g className="sw-beacon">
        <ellipse cx="1475" cy="355" rx="65" ry="24" fill="url(#signal)" />
        <circle cx="1445" cy="85" r="26" fill="url(#signal)" />
        <circle cx="1580" cy="152" r="18" fill="url(#signal)" />
      </g>
    </svg>
  )
}

export default function CityScene({ onPreview, paused }) {
  const stage = useRef(null)
  useEffect(() => {
    const plane = stage.current
    const hero = plane.parentElement
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame
    function move(event) {
      if (event.pointerType !== 'mouse' || reduced.matches || paused) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect()
        plane.style.setProperty('--x', (event.clientX - rect.left) / rect.width - 0.5)
        plane.style.setProperty('--y', (event.clientY - rect.top) / rect.height - 0.5)
      })
    }
    function reset() {
      cancelAnimationFrame(frame)
      plane.style.removeProperty('--x')
      plane.style.removeProperty('--y')
    }
    hero.addEventListener('pointermove', move)
    hero.addEventListener('pointerleave', reset)
    return () => {
      reset()
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', reset)
    }
  }, [paused])

  return (
    <div className="sw-scene" ref={stage}>
      <div className="sw-city">
        <img src={city} alt="" width="1774" height="887" fetchPriority="high" />
        {!paused && <StreetLights />}
      </div>
      <button className="sw-float sw-rating" onClick={() => onPreview(1)}
        aria-label="Explore a sample trip score of 82 out of 100">
        <span className="sw-gauge">
          <svg viewBox="0 0 50 50" aria-hidden="true">
            <circle cx="25" cy="25" r="22" />
            <circle cx="25" cy="25" r="22" pathLength="100" />
          </svg>
          <ShieldCheck size={24} />
        </span>
        <span>Example score<strong>82<span>/100</span></strong></span>
      </button>
      <button className="sw-float sw-distance" onClick={() => onPreview(0)}
        aria-label="Explore a sample 12 minute walk of 0.9 kilometers">
        <Footprints size={21} />
        <b>12 min</b><i />0.9 km
      </button>
    </div>
  )
}
