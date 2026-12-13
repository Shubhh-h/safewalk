import { useEffect, useState } from 'react'
import { BellRing, Check, Timer } from 'lucide-react'
import Dialog from './Dialog'

const key = 'safewalk:timer'

function getDeadline() {
  try {
    return Number(sessionStorage.getItem(key)) || null
  } catch {
    return null
  }
}

function remaining(until) {
  return Math.max(0, Math.ceil((until - Date.now()) / 1000))
}

function display(seconds) {
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
}

export default function WalkTimer({ open, onOpenChange }) {
  const [minutes, setMinutes] = useState(15)
  const [deadline, setDeadline] = useState(getDeadline)
  const [seconds, setSeconds] = useState(() => remaining(deadline))

  useEffect(() => {
    if (!deadline) return
    function tick() {
      const left = remaining(deadline)
      setSeconds(left)
      if (!left) {
        clearInterval(interval)
        onOpenChange(true)
      }
    }
    const interval = setInterval(tick, 1000)
    tick()
    return () => clearInterval(interval)
  }, [deadline, onOpenChange])

  function update(until) {
    setSeconds(remaining(until))
    setDeadline(until)
    try {
      if (until) sessionStorage.setItem(key, until)
      else sessionStorage.removeItem(key)
    } catch {
      // The countdown still runs if browser storage is disabled.
    }
    onOpenChange(false)
  }

  const done = deadline && seconds === 0
  return (
    <>
      {deadline && !open && (
        <button className="sw-btn sw-timer-float" onClick={() => onOpenChange(true)} aria-label="Open walk timer">
          <Timer size={18} /> {done ? 'Check in' : display(seconds)}
        </button>
      )}
      {open && (
        <Dialog title="Walk timer" onClose={() => done ? update(null) : onOpenChange(false)} className="sw-timer">
          {done ? <BellRing size={32} /> : <Timer size={32} />}
          <h2>{done ? 'Time to check in' : 'Walk timer'}</h2>
          <p>{done ? 'Your walk timer has ended. No messages have been sent.'
            : 'Get a reminder here when your time is up. Keep this tab open. The timer doesn’t alert anyone else.'}</p>
          {deadline ? (
            <>
              {!done && <strong role="timer">{display(seconds)}</strong>}
              <button className="sw-btn sw-primary" onClick={() => update(null)}>
                <Check size={18} />{done ? 'Dismiss reminder' : 'End walk'}
              </button>
            </>
          ) : (
            <form onSubmit={e => { e.preventDefault(); update(Date.now() + Number(minutes) * 60000) }}>
              <div className="sw-presets">
                {[10, 15, 30, 45].map(n => (
                  <button key={n} type="button" aria-pressed={Number(minutes) === n} onClick={() => setMinutes(n)}>{n} min</button>
                ))}
              </div>
              <label>Minutes
                <input required type="number" min="1" max="180" value={minutes} onChange={e => setMinutes(e.target.value)} />
              </label>
              <button className="sw-btn sw-primary">Start timer</button>
            </form>
          )}
        </Dialog>
      )}
    </>
  )
}
