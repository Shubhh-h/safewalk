import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight, ArrowUp, Menu, X, Navigation, Play, Pause, Route, ScanLine, ShieldCheck,
  UsersRound, Timer, Plus,
} from 'lucide-react'
import CityScene from './CityScene'
import { Demo, HowItWorks } from './Walkthrough'
import './landing.css'

const links = [
  ['home', 'Home'], ['features', 'Features'], ['how-it-works', 'How it works'], ['faq', 'FAQ'],
]

const questions = [
  ['How is the trip score calculated?',
    'We sample daylight, nearby police stations and hospitals, street lighting and major roads along your route. Longer trips reduce the score. Red marks scores below 60. Road type is a proxy for traffic. Without local features we use daylight and trip length alone.'],
  ['Can SafeWalk guarantee a safe route?',
    'No. The prototype describes travel conditions. It cannot predict crime or verify conditions on the street.'],
  ['Do I need to share my location?',
    'No. You can type both addresses into the route planner. The planner requests device location only when you select “Use my location”. Searches and routes go to external mapping services. The server requests approximate map areas from OpenStreetMap providers outside the Delhi extract.'],
  ['What happens when my walk timer ends?',
    'You’ll see a reminder in this tab. You can switch to the map or reload the page during a countdown. Keep the tab open, since closing it ends the session. The timer doesn’t send messages or contact emergency services.'],
]

function Header({ active }) {
  const [menu, setMenu] = useState(false)
  const toggle = useRef(null)
  useEffect(() => {
    if (!menu) return
    function close(event) {
      if (event.key === 'Escape') {
        setMenu(false)
        toggle.current.focus()
      } else if (event.type === 'pointerdown' && !event.target.closest('.sw-header')) setMenu(false)
    }
    window.addEventListener('keydown', close)
    window.addEventListener('pointerdown', close)
    return () => {
      window.removeEventListener('keydown', close)
      window.removeEventListener('pointerdown', close)
    }
  }, [menu])

  return (
    <header className="sw-header">
      <div className="sw-width sw-header-row">
        <a className="sw-brand" href="#home" onClick={() => setMenu(false)} aria-label="SafeWalk home">
          <img src="/safewalk.svg" alt="" />Safe<span>Walk</span>
        </a>
        <nav id="sw-nav" aria-label="Main" data-open={menu}>
          {links.map(([id, text]) =>
            <a key={id} href={`#${id}`} onClick={() => setMenu(false)}
              aria-current={id === active ? 'location' : undefined}>{text}</a>)}
        </nav>
        <a className="sw-btn sw-primary sw-open" href="#app">Open app <ArrowUpRight size={19} /></a>
        <button className="sw-toggle" ref={toggle} onClick={() => setMenu(!menu)} aria-expanded={menu}
          aria-controls="sw-nav" aria-label={menu ? 'Close navigation' : 'Open navigation'}>
          {menu ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}

function Features({ showScore, onTimer }) {
  const features = [
    { title: 'Route planning', subtitle: 'Walk, bike, or ride', icon: Route, color: '#45efc0', href: '#app/route' },
    { title: 'Trip scores', subtitle: 'Compare travel times', icon: ShieldCheck, color: '#64b4ff', action: showScore },
    { title: 'Community reports', subtitle: 'See local updates', icon: UsersRound, color: '#b599ff', href: '#app/reports' },
    { title: 'Walk timer', subtitle: 'Set a check-in reminder', icon: Timer, color: '#ffc174', action: onTimer },
  ]
  return (
    <section className="sw-width sw-ribbon" id="features" aria-label="Features">
      {features.map(({ title, subtitle, icon: Icon, color, href, action }) => {
        const Control = href ? 'a' : 'button'
        return (
          <Control key={title} className="sw-feature" style={{ '--tint': color }} href={href} onClick={action}>
            <span className="sw-feature-icon"><Icon strokeWidth={1.8} /></span>
            <span><b>{title}</b><small>{subtitle}</small></span>
          </Control>
        )
      })}
    </section>
  )
}

function FAQ() {
  const [opened, setOpened] = useState(null)
  return (
    <section id="faq" className="sw-width sw-faq sw-reveal">
      <h2>Frequently asked<br />questions<span>.</span></h2>
      <div>
        {questions.map(([title, copy], index) => (
          <div className="sw-question" key={title}>
            <button aria-expanded={opened === index} aria-controls={`answer-${index}`}
              onClick={() => setOpened(opened === index ? null : index)}>
              {title}<Plus size={21} />
            </button>
            <div id={`answer-${index}`} aria-hidden={index !== opened}><p>{copy}</p></div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function LandingPage({ onTimer }) {
  const [demo, setDemo] = useState(null)
  const [active, setActive] = useState('home')
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id))
    function trackSection() {
      const line = Math.min(210, window.innerHeight * .3)
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const current = sections.findLast(section => section.getBoundingClientRect().top <= line)
      setActive(bottom ? 'faq' : current?.id || 'home')
    }
    const target = sections.find(section => section.id === location.hash.slice(1))
    if (target) target.scrollIntoView({ behavior: 'instant' })
    trackSection()
    window.addEventListener('scroll', trackSection, { passive: true })
    window.addEventListener('resize', trackSection)
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('sw-in')
        observer.unobserve(entry.target)
      }
    })
    document.querySelectorAll('.sw-reveal').forEach(item => observer.observe(item))
    return () => {
      window.removeEventListener('scroll', trackSection)
      window.removeEventListener('resize', trackSection)
      observer.disconnect()
    }
  }, [])

  return (
    <div id="home" className="sw-landing" data-paused={paused}>
      <Header active={active} />
      <main>
        <section className="sw-hero" aria-label="SafeWalk">
          <CityScene onPreview={setDemo} paused={paused || demo !== null} />
          <div className="sw-width sw-copy">
            <div className="sw-kicker"> Personal safety navigation</div>
            <h1>Plan your<br /><span>journey.</span></h1>
            <p>Compare travel times, check daylight along your route and set a reminder for your arrival.</p>
            <div className="sw-actions">
              <a className="sw-btn sw-primary" href="#app/route"><Navigation size={20} fill="currentColor" />Plan a route</a>
              <button className="sw-btn sw-secondary" onClick={() => setDemo(0)}><Play size={17} fill="currentColor" />View example</button>
            </div>
          </div>
          <button className="sw-motion" onClick={() => setPaused(!paused)}
            aria-label={paused ? 'Play route animation' : 'Pause route animation'}>
            {paused ? <Play size={13} fill="currentColor" /> : <Pause size={13} fill="currentColor" />} Route preview
          </button>
        </section>
        <Features showScore={() => setDemo(1)} onTimer={onTimer} />
        <HowItWorks />
        <FAQ />
      </main>
      <footer className="sw-width sw-footer">
        <a href="#home" className="sw-brand"><img src="/safewalk.svg" alt="" />Safe<span>Walk</span></a>
        <a href="#app" className="sw-footer-map"><ScanLine size={17} /> Open map</a>
        <a className="sw-circle" href="#home" aria-label="Back to top"><ArrowUp size={18} /></a>
      </footer>
      {demo !== null && <Demo start={demo} onClose={() => setDemo(null)} />}
    </div>
  )
}
