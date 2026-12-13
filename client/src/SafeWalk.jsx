import { lazy, Suspense, useEffect, useState } from 'react'
import LandingPage from './landing/LandingPage'
import WalkTimer from './landing/WalkTimer'

const MapApp = lazy(async () => {
  // Leaflet plugins expect the global to exist when their module is evaluated.
  window.L = (await import('leaflet')).default
  return import('./App')
})

function isMapPage() {
  return location.hash.startsWith('#app') ||
    (!location.hash && ['route', 'sos'].includes(new URLSearchParams(location.search).get('action')))
}

export default function SafeWalk() {
  const [inMap, setInMap] = useState(isMapPage)
  const [timerOpen, setTimerOpen] = useState(false)

  useEffect(() => {
    function navigate() {
      setInMap(isMapPage())
      setTimerOpen(false)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  return (
    <>
      {inMap ? (
        <Suspense fallback={<div className="sw-loading" role="status">Opening map…</div>}>
          <MapApp />
        </Suspense>
      ) : <LandingPage onTimer={() => setTimerOpen(true)} />}
      <WalkTimer open={timerOpen} onOpenChange={setTimerOpen} />
    </>
  )
}
