import { useEffect, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, MapPin, Pause, Play, RotateCcw, ShieldCheck, Timer } from 'lucide-react'
import Dialog from './Dialog'
import './walkthrough.css'

const steps = [
  {
    title: 'Choose your route',
    copy: 'Enter your starting point and destination. Choose whether you’re walking, cycling, or taking a cab.',
    icon: MapPin, label: 'Station → Park', detail: '12 min walk · 0.9 km',
  },
  {
    title: 'Check the area',
    copy: 'Choose a departure time to see daylight along the route. Red marks points below 60.',
    icon: ShieldCheck, label: 'Trip score', detail: '82 out of 100',
  },
  {
    title: 'Set a walk timer',
    copy: 'Pick a check-in time before you leave. Keep the tab open for a personal reminder when the countdown ends.',
    icon: Timer, label: 'Walk timer', detail: '15 min reminder',
  },
]

// Project a small grid into an isometric scene. Each block has a different skyline.
function Building({ x, y, height, width }) {
  const w = width
  const h = height
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill="#142f49" d={`M-${w} 0 l${w} ${w/2} v-${h} l-${w} -${w/2}Z`} />
      <path fill="#0b1e36" d={`M${w} 0 l-${w} ${w/2} v-${h} l${w} -${w/2}Z`} />
      <path fill="#244969" d={`M-${w} -${h} l${w} -${w/2} ${w} ${w/2} -${w} ${w/2}Z`} />
      {Array.from({ length: Math.floor((h - 3) / 6) }, (_, i) =>
        <path key={i} strokeDasharray="3 3" strokeWidth="1.6"
          stroke={(x + i) % 4 ? '#4085a6' : '#edae62'}
          d={`M-${w-3} -${5 + i*6 - 1.5} l${w-6} ${w/2-3}`} />)}
    </g>
  )
}

const skyline = Array.from({ length: 36 }, (_, index) => {
  const a = index % 6
  const b = Math.floor(index / 6)
  const x = (a - b) * 54
  const y = (a + b - 5) * 27
  const h = (a + b < 5 ? 24 : 9) + ((index * 37) % (a + b < 5 ? 65 : 14))
  return (
    <g key={index} transform={`translate(${x} ${y})`}>
      <path d="M-48 0 L0 -24 48 0 0 24Z" fill="#10243b" stroke="#23415c" />
      <Building x={0} y={-9} width={21} height={h} />
      <Building x={-18} y={4} width={16} height={h * 0.6} />
      <Building x={16} y={5} width={17} height={h * 0.8} />
    </g>
  )
})

function MiniCity({ step }) {
  const { icon: Icon, label, detail } = steps[step]
  return (
    <div className={`sw-model sw-model-${step}`} aria-hidden="true">
      <svg className="sw-blocks" viewBox="-310 -224 620 424">
        <g stroke="#376589" strokeWidth=".7" strokeLinejoin="round">{skyline}</g>
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path className="sw-road" stroke="#41ffce" strokeWidth="5"
            pathLength="1" d="M-162 81 L-67 34 Q-54 27 -67 20 L-95 6 Q-108 0 -95 -6 L-13 -47 Q0 -54 13 -47 L41 -34 Q54 -27 67 -34 L162 -81" />
          <ellipse className="sw-map-ring" cx="162" cy="-81" rx="28" ry="14" stroke="#60ffcf" strokeWidth="2" />
        </g>
        <ellipse cx="-162" cy="81" rx="11" ry="7" fill="white" stroke="#1cffbe" strokeWidth="4" />
        <g className="sw-model-pin">
          <path fill="#4affc8" d="M162 -83 C153 -94 137 -114 137 -130 A25 25 0 0 1 187 -130 C187 -114 171 -94 162 -83Z" />
          <path stroke="#052633" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M151 -131 l8 8 14 -15" />
        </g>
      </svg>
      <div key={step} className="sw-model-info">
        <Icon size={24} />
        <div><b>{label}</b><span>{detail}</span></div>
      </div>
      <small>Sample walk</small>
    </div>
  )
}

export function HowItWorks() {
  const [step, setStep] = useState(0)
  return (
    <section id="how-it-works" className="sw-width sw-how sw-reveal">
      <div>
        <h2>How it works<span>.</span></h2>
        {steps.map(({ title, copy }, index) => (
          <div key={title} className="sw-step" data-active={index === step}>
            <button aria-expanded={index === step} aria-controls={`step-${index}`} onClick={() => setStep(index)}>
              <span>0{index + 1}</span>{title}
            </button>
            <div id={`step-${index}`} aria-hidden={index !== step}><p>{copy}</p></div>
          </div>
        ))}
      </div>
      <MiniCity step={step} />
    </section>
  )
}

export function Demo({ start, onClose }) {
  const [step, setStep] = useState(start)
  const [playing, setPlaying] = useState(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [ended, setEnded] = useState(false)

  useEffect(() => {
    if (!playing) return
    const timeout = setTimeout(() => {
      if (step < steps.length - 1) setStep(step + 1)
      else {
        setPlaying(false)
        setEnded(true)
      }
    }, 6000)
    return () => clearTimeout(timeout)
  }, [playing, step])

  function select(index) {
    setStep(index)
    setPlaying(false)
    setEnded(false)
  }

  return (
    <Dialog className="sw-demo" title="SafeWalk demo" onClose={onClose}>
      <MiniCity step={step} />
      <div className="sw-demo-bottom">
        <div className="sw-demo-track">
          {steps.map(({ title }, index) => (
            <button key={title} aria-label={title} aria-current={step === index ? 'step' : undefined}
              onClick={() => select(index)} data-lit={step >= index} />
          ))}
        </div>
        <div aria-live="polite" className="sw-demo-step">
          <h2>{steps[step].title}</h2>
          <p>{steps[step].copy}</p>
        </div>
        <div className="sw-demo-controls">
          <button className="sw-circle" aria-label="Previous step" disabled={!step} onClick={() => select(step - 1)}>
            <ChevronLeft size={18} />
          </button>
          <button className="sw-circle" aria-label={ended ? 'Replay' : playing ? 'Pause demo' : 'Play demo'}
            onClick={() => {
              if (ended) setStep(0)
              setEnded(false)
              setPlaying(!playing)
            }}>
            {ended ? <RotateCcw size={17} /> : playing ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button className="sw-circle" aria-label="Next step" disabled={step === steps.length - 1} onClick={() => select(step + 1)}>
            <ChevronRight size={18} />
          </button>
          <a className="sw-btn sw-primary" href="#app/route">Plan a route <ArrowRight size={17} /></a>
        </div>
      </div>
    </Dialog>
  )
}
