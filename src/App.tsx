import { useEffect, useRef, useState } from 'react'
import { Github, Linkedin } from 'lucide-react'
import { footer, headings, intro, now, photos, previously, profile, projects, type Project, type Role } from './content'

function CornerArrow({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 2.5v5a2.5 2.5 0 0 0 2.5 2.5h7" />
      <path d="M10 7l3 3-3 3" />
    </svg>
  )
}

function OutArrow({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 11.5l7-7" />
      <path d="M5.5 4.5h6v6" />
    </svg>
  )
}

/* The theme icon stays the same in both themes and takes the text color, so it inverts with the
   page. The half-disc's radius (10) is the ring's radius plus half its stroke, so the filled side
   ends flush with the ring's outer edge. */
function HalfCircle() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 2a10 10 0 0 0 0 20z" fill="currentColor" />
    </svg>
  )
}

function IconLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  const external = href.startsWith('http')
  return (
    <a className="social" href={href} aria-label={label} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
      <span className="icon-face">{children}</span>
      <span className="tip" aria-hidden="true">{label}</span>
    </a>
  )
}

function Intro() {
  const last = intro.paragraphs.length - 1
  if (last < 0) return null
  return (
    <div className="intro">
      {intro.paragraphs.map((text, i) => (
        <p key={i}>
          {text}
          {i === last && intro.contact && <> <code className="contact">{intro.contact}</code>{intro.contactEnd}</>}
        </p>
      ))}
    </div>
  )
}

function Header() {
  return (
    <header className="header">
      <div className="header-text">
        {profile.name && <h1 className="name">{profile.name}</h1>}
        {profile.title && <p className="role-title">{profile.title}</p>}
        <Intro />
        <div className="links">
          {profile.githubUrl && <IconLink href={profile.githubUrl} label="GitHub"><Github /></IconLink>}
          {profile.linkedinUrl && <IconLink href={profile.linkedinUrl} label="LinkedIn"><Linkedin /></IconLink>}
        </div>
      </div>
      <div className="avatar">{profile.photo && <img src={profile.photo} alt={profile.photoAlt} draggable={false} />}</div>
    </header>
  )
}

function RoleRow({ r }: { r: Role }) {
  return (
    <li className="role-row">
      <CornerArrow className="row-arrow" />
      <p className="role-line">
        {r.role && <>{r.role} </>}
        <span className="role-place">
          {r.logo && <img src={r.logo} alt="" />}
          {r.place}
        </span>
        {r.nda && <> - {headings.signedNda}</>}
      </p>
    </li>
  )
}

function RoleList({ id, heading, rows }: { id: string; heading: string; rows: Role[] }) {
  if (rows.length === 0) return null
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{heading}</h2>
      <ul className="role-list">{rows.map((r) => <RoleRow key={r.place} r={r} />)}</ul>
    </section>
  )
}

function ProjectCard({ p, active, onHover }: { p: Project; active: boolean; onHover: (on: boolean) => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [hasClip, setHasClip] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [poster, setPoster] = useState(`/montages/${p.slug}.jpg`)
  const href = p.liveUrl || p.codeUrl
  const subtitle = p.role || p.category
  useEffect(() => {
    const v = video.current
    if (!v) return
    if (active) v.play().catch(() => {})
    else {
      v.pause()
      v.currentTime = 0
    }
  }, [active, hasClip])
  // Touch pointers fire enter without a matching leave, so only a mouse hover picks the playing card.
  const hover = (on: boolean) => (e: React.PointerEvent) => { if (e.pointerType === 'mouse') onHover(on) }
  const media = (
    <>
      {hasClip && (
        <video
          ref={video}
          src={`/montages/${p.slug}.mp4`}
          muted
          loop={!p.clipOnce}
          playsInline
          preload="metadata"
          onError={() => setHasClip(false)}
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      )}
      {/* The clip's own poster when it exists, otherwise the card's screenshot; it fades out once the clip plays. */}
      {poster && (
        <img
          className={playing ? 'poster hidden' : 'poster'}
          src={poster}
          alt={p.title}
          draggable={false}
          loading="lazy"
          onError={() => setPoster(poster === p.image ? '' : p.image)}
        />
      )}
    </>
  )
  return (
    <li className="card" onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
      {href ? (
        <a className="media" href={href} target="_blank" rel="noreferrer" aria-label={p.title}>{media}</a>
      ) : (
        <div className="media">{media}</div>
      )}
      <div className="card-text">
        <div className="card-head">
          <span className={p.logo ? 'mark' : 'mark bare'} aria-hidden="true">
            {p.logo ? <img className="mark-rest" src={p.logo} alt="" /> : <OutArrow className="mark-rest" />}
            <OutArrow className="mark-hover" />
          </span>
          <div className="card-name">
            <h3>{p.title}</h3>
            {subtitle && <span className="card-role">- {subtitle}</span>}
          </div>
          {(p.ongoing || p.year) && <span className="card-year">{p.ongoing ? headings.ongoing : p.year}</span>}
          {p.liveUrl && p.codeUrl && (
            <a className="card-code" href={p.codeUrl} target="_blank" rel="noreferrer" aria-label={`${headings.code}: ${p.title}`}><Github /></a>
          )}
        </div>
        {p.line && <p className="card-line">{p.line}</p>}
      </div>
    </li>
  )
}

/* One clip plays at a time: the hovered card's, or else the on-screen card nearest its focus line.
   Under reduced motion only hover plays a clip. */
function ProjectGrid() {
  const list = useRef<HTMLUListElement>(null)
  const [hovered, setHovered] = useState<number | null>(null)
  const [focused, setFocused] = useState<number | null>(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const pick = () => {
      frame = 0
      const cards = Array.from(list.current?.children ?? []) as HTMLElement[]
      const vh = window.innerHeight
      let best: number | null = null
      let bestGap = Infinity
      cards.forEach((card, i) => {
        const r = card.getBoundingClientRect()
        if (r.bottom <= 0 || r.top >= vh) return
        const row = cards.filter((c) => c.offsetTop === card.offsetTop)
        // In a two-card row the left card's line sits lower than the right card's, so scrolling down plays the left clip and then the right one.
        const line = row.length < 2 ? 0.5 : row[0] === card ? 0.6 : 0.4
        const gap = Math.abs((r.top + r.bottom) / 2 - vh * line)
        if (gap < bestGap) {
          bestGap = gap
          best = i
        }
      })
      setFocused(best)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(pick) }
    pick()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])
  const current = hovered ?? focused
  return (
    <ul className="cards" ref={list}>
      {projects.map((p, i) => <ProjectCard key={p.slug} p={p} active={current === i} onHover={(on) => setHovered(on ? i : null)} />)}
    </ul>
  )
}

/* Five empty frames hold the stack's place until Sett supplies photos. --n tells the stylesheet how
   many frames share the row. A frame takes keyboard focus only once its photo has alt text, so
   focus never lands on a frame a screen reader cannot name. */
function PhotoStack() {
  const slots = photos.length > 0 ? photos : [null, null, null, null, null]
  return (
    <section className="photos" aria-hidden={photos.length === 0} style={{ '--n': slots.length } as React.CSSProperties}>
      {slots.map((ph, i) => (
        <div className="photo" key={ph?.src ?? i} tabIndex={ph?.alt ? 0 : undefined}>
          {ph ? <img src={ph.src} alt={ph.alt} loading="lazy" draggable={false} /> : <div className="photo-empty" />}
        </div>
      ))}
    </section>
  )
}

/* index.html applies the saved or OS theme before the first paint; this button reads it from <html> and saves each press. */
function ThemeToggle() {
  const [light, setLight] = useState(() => document.documentElement.dataset.theme === 'light')
  useEffect(() => {
    const root = document.documentElement
    if (light) root.dataset.theme = 'light'
    else delete root.dataset.theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim())
  }, [light])
  const toggle = () => {
    const next = !light
    setLight(next)
    // Storage throws when the browser blocks site data; the theme still switches for this visit.
    try { localStorage.setItem('theme', next ? 'light' : 'dark') } catch {}
  }
  return (
    <button type="button" className="theme-toggle" aria-label="Light mode" aria-pressed={light} onClick={toggle}>
      <HalfCircle />
    </button>
  )
}

export default function App() {
  return (
    <>
      <ThemeToggle />
      <main className="page">
        <Header />
        <div className="roles">
          <RoleList id="now" heading={headings.now} rows={now} />
          <RoleList id="previously" heading={headings.previously} rows={previously} />
        </div>
        <section className="work" aria-labelledby="projects">
          <h2 id="projects">{headings.projects}</h2>
          <ProjectGrid />
        </section>
        <PhotoStack />
        <footer className="footer muted">{footer.line}{footer.year}</footer>
      </main>
    </>
  )
}
