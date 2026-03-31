import React, { useState, useEffect, useRef } from 'react'
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion'

// ─── Global CSS ──────────────────────────────────────────────────────────────
const GLOBAL_CSS = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body {
    background: #0d0d0d;
    color: #f0f0f0;
    font-family: 'JetBrains Mono', monospace;
    overflow-x: hidden;
  }
  .r { font-family: 'Rajdhani', sans-serif; }

  /* PCB grid texture */
  .pcb {
    background-image:
      repeating-linear-gradient(0deg, transparent, transparent 49px, rgba(0,255,100,0.03) 49px, rgba(0,255,100,0.03) 50px),
      repeating-linear-gradient(90deg, transparent, transparent 49px, rgba(0,255,100,0.03) 49px, rgba(0,255,100,0.03) 50px);
  }

  /* RGB wave on keycaps */
  @keyframes rgb-wave {
    0%   { box-shadow: 0 0 14px 4px rgba(255,20,60,0.8),  inset 0 2px 0 rgba(255,255,255,0.09), inset 0 -5px 0 rgba(0,0,0,0.85), 0 6px 0 rgba(0,0,0,0.9); }
    16%  { box-shadow: 0 0 14px 4px rgba(255,140,0,0.8),  inset 0 2px 0 rgba(255,255,255,0.09), inset 0 -5px 0 rgba(0,0,0,0.85), 0 6px 0 rgba(0,0,0,0.9); }
    33%  { box-shadow: 0 0 14px 4px rgba(230,230,0,0.8),  inset 0 2px 0 rgba(255,255,255,0.09), inset 0 -5px 0 rgba(0,0,0,0.85), 0 6px 0 rgba(0,0,0,0.9); }
    50%  { box-shadow: 0 0 14px 4px rgba(0,255,80,0.8),   inset 0 2px 0 rgba(255,255,255,0.09), inset 0 -5px 0 rgba(0,0,0,0.85), 0 6px 0 rgba(0,0,0,0.9); }
    66%  { box-shadow: 0 0 14px 4px rgba(0,140,255,0.8),  inset 0 2px 0 rgba(255,255,255,0.09), inset 0 -5px 0 rgba(0,0,0,0.85), 0 6px 0 rgba(0,0,0,0.9); }
    83%  { box-shadow: 0 0 14px 4px rgba(120,0,255,0.8),  inset 0 2px 0 rgba(255,255,255,0.09), inset 0 -5px 0 rgba(0,0,0,0.85), 0 6px 0 rgba(0,0,0,0.9); }
    100% { box-shadow: 0 0 14px 4px rgba(255,20,60,0.8),  inset 0 2px 0 rgba(255,255,255,0.09), inset 0 -5px 0 rgba(0,0,0,0.85), 0 6px 0 rgba(0,0,0,0.9); }
  }
  .rgb { animation: rgb-wave 2.6s linear infinite; }

  /* Dim keys (non-nav) have subtler glow */
  @keyframes rgb-dim {
    0%   { box-shadow: 0 0 6px 2px rgba(255,20,60,0.25),  inset 0 2px 0 rgba(255,255,255,0.06), inset 0 -4px 0 rgba(0,0,0,0.8), 0 5px 0 rgba(0,0,0,0.9); }
    16%  { box-shadow: 0 0 6px 2px rgba(255,140,0,0.25),  inset 0 2px 0 rgba(255,255,255,0.06), inset 0 -4px 0 rgba(0,0,0,0.8), 0 5px 0 rgba(0,0,0,0.9); }
    33%  { box-shadow: 0 0 6px 2px rgba(230,230,0,0.25),  inset 0 2px 0 rgba(255,255,255,0.06), inset 0 -4px 0 rgba(0,0,0,0.8), 0 5px 0 rgba(0,0,0,0.9); }
    50%  { box-shadow: 0 0 6px 2px rgba(0,255,80,0.25),   inset 0 2px 0 rgba(255,255,255,0.06), inset 0 -4px 0 rgba(0,0,0,0.8), 0 5px 0 rgba(0,0,0,0.9); }
    66%  { box-shadow: 0 0 6px 2px rgba(0,140,255,0.25),  inset 0 2px 0 rgba(255,255,255,0.06), inset 0 -4px 0 rgba(0,0,0,0.8), 0 5px 0 rgba(0,0,0,0.9); }
    83%  { box-shadow: 0 0 6px 2px rgba(120,0,255,0.25),  inset 0 2px 0 rgba(255,255,255,0.06), inset 0 -4px 0 rgba(0,0,0,0.8), 0 5px 0 rgba(0,0,0,0.9); }
    100% { box-shadow: 0 0 6px 2px rgba(255,20,60,0.25),  inset 0 2px 0 rgba(255,255,255,0.06), inset 0 -4px 0 rgba(0,0,0,0.8), 0 5px 0 rgba(0,0,0,0.9); }
  }
  .rgb-dim { animation: rgb-dim 2.6s linear infinite; }

  /* Blink cursor */
  @keyframes blink { 0%,100% { opacity: 1; } 50% { opacity: 0; } }
  .cursor::after { content: '▋'; animation: blink 1s step-end infinite; color: #00ff88; margin-left: 2px; }

  /* Ripple */
  @keyframes ripple-out {
    0%   { transform: translate(-50%,-50%) scale(0); opacity: 1; }
    100% { transform: translate(-50%,-50%) scale(18); opacity: 0; }
  }
  .ripple {
    position: absolute; width: 8px; height: 8px; border-radius: 50%;
    border: 2px solid rgba(0,255,200,0.9); pointer-events: none;
    animation: ripple-out 0.65s ease-out forwards;
  }

  /* RGB progress bar */
  @keyframes rgb-bar {
    0%   { background-position: 0% 50%; }
    100% { background-position: 200% 50%; }
  }
  .rgb-bar {
    background: linear-gradient(90deg,#ff1e3c,#ff8c00,#ffe600,#00ff50,#008cff,#7800ff,#ff1e3c);
    background-size: 200% auto;
    animation: rgb-bar 3s linear infinite;
  }

  /* Horizontal scroll songs */
  .hscroll { overflow-x: auto; scrollbar-width: thin; scrollbar-color: #3a3a40 #0d0d0d; }
  .hscroll::-webkit-scrollbar { height: 4px; }
  .hscroll::-webkit-scrollbar-thumb { background: #3a3a40; border-radius: 2px; }

  ::-webkit-scrollbar { width: 5px; }
  ::-webkit-scrollbar-track { background: #0d0d0d; }
  ::-webkit-scrollbar-thumb { background: #3a3a40; border-radius: 3px; }

  /* XP bar shimmer */
  @keyframes shimmer {
    0%   { transform: translateX(-100%); }
    100% { transform: translateX(300%); }
  }
`

// ─── Audio ───────────────────────────────────────────────────────────────────
const playClick = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const n = ~~(ctx.sampleRate * 0.08)
    const buf = ctx.createBuffer(1, n, ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.5) * 0.6
    const src = ctx.createBufferSource(); src.buffer = buf
    const g = ctx.createGain(); g.gain.value = 0.8
    src.connect(g); g.connect(ctx.destination); src.start()
    src.onended = () => ctx.close()
  } catch (_) {}
}

const playType = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const n = ~~(ctx.sampleRate * 0.022)
    const buf = ctx.createBuffer(1, n, ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 7) * 0.22
    const src = ctx.createBufferSource(); src.buffer = buf
    const g = ctx.createGain(); g.gain.value = 0.4
    src.connect(g); g.connect(ctx.destination); src.start()
    src.onended = () => ctx.close()
  } catch (_) {}
}

// ─── Hooks ────────────────────────────────────────────────────────────────────
function useTypewriter(text, speed = 52, active = true, withSound = false, delay = 0) {
  const [out, setOut] = useState('')
  const state = useRef({ idx: 0, iv: null, t: null })
  useEffect(() => {
    if (!active) { state.current.idx = 0; setOut(''); return }
    state.current.idx = 0; setOut('')
    state.current.t = setTimeout(() => {
      state.current.iv = setInterval(() => {
        state.current.idx++
        setOut(text.slice(0, state.current.idx))
        if (withSound && state.current.idx % 2 === 0) playType()
        if (state.current.idx >= text.length) clearInterval(state.current.iv)
      }, speed)
    }, delay)
    return () => { clearTimeout(state.current.t); clearInterval(state.current.iv) }
  }, [text, speed, active, delay])
  return out
}

function useCountUp(target, active = false, duration = 1600) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!active) return
    const t0 = performance.now()
    const go = ts => {
      const p = Math.min((ts - t0) / duration, 1)
      setV(~~((1 - Math.pow(1 - p, 3)) * target))
      if (p < 1) requestAnimationFrame(go)
    }
    requestAnimationFrame(go)
  }, [active, target, duration])
  return v
}

// ─── Keyboard Layout ──────────────────────────────────────────────────────────
const U = 46  // base unit px
const G = 4   // gap px

// null = spacer
const ROWS = [
  [
    { l: 'ESC', w: 1, nav: 'hero' }, null,
    { l: 'F1', w: 1, nav: 'about' }, { l: 'F2', w: 1, nav: 'skills' },
    { l: 'F3', w: 1, nav: 'projects' }, { l: 'F4', w: 1, nav: 'experience' }, null,
    { l: 'F5', w: 1, nav: 'songs' }, { l: 'F6', w: 1, nav: 'poems' },
    { l: 'F7', w: 1, nav: 'gaming' }, { l: 'F8', w: 1 }, null,
    { l: 'F9', w: 1 }, { l: 'F10', w: 1 }, { l: 'F11', w: 1 }, { l: 'F12', w: 1 },
  ],
  [
    { l: '`', w: 1 }, { l: '1', w: 1 }, { l: '2', w: 1 }, { l: '3', w: 1 },
    { l: '4', w: 1 }, { l: '5', w: 1 }, { l: '6', w: 1 }, { l: '7', w: 1 },
    { l: '8', w: 1 }, { l: '9', w: 1 }, { l: '0', w: 1 }, { l: '-', w: 1 },
    { l: '=', w: 1 }, { l: '⌫', w: 2 },
  ],
  [
    { l: 'TAB', w: 1.5 }, { l: 'Q', w: 1 }, { l: 'W', w: 1 }, { l: 'E', w: 1 },
    { l: 'R', w: 1 }, { l: 'T', w: 1 }, { l: 'Y', w: 1 }, { l: 'U', w: 1 },
    { l: 'I', w: 1 }, { l: 'O', w: 1 }, { l: 'P', w: 1 }, { l: '[', w: 1 },
    { l: ']', w: 1 }, { l: '\\', w: 1.5 },
  ],
  [
    { l: 'CAPS', w: 1.75 }, { l: 'A', w: 1 }, { l: 'S', w: 1 }, { l: 'D', w: 1 },
    { l: 'F', w: 1 }, { l: 'G', w: 1 }, { l: 'H', w: 1 }, { l: 'J', w: 1 },
    { l: 'K', w: 1 }, { l: 'L', w: 1 }, { l: ';', w: 1 }, { l: "'", w: 1 },
    { l: 'ENTER', w: 2.25, nav: 'contact' },
  ],
  [
    { l: '⇑', w: 2.25 }, { l: 'Z', w: 1 }, { l: 'X', w: 1 }, { l: 'C', w: 1 },
    { l: 'V', w: 1 }, { l: 'B', w: 1 }, { l: 'N', w: 1 }, { l: 'M', w: 1 },
    { l: ',', w: 1 }, { l: '.', w: 1 }, { l: '/', w: 1 }, { l: '⇑', w: 2.75 },
  ],
  [
    { l: 'CTRL', w: 1.5 }, { l: '⊞', w: 1.25 }, { l: 'ALT', w: 1.5 },
    { l: '', w: 7.25, space: true },
    { l: 'ALT', w: 1.5 }, { l: 'FN', w: 1.25 }, { l: 'CTRL', w: 1.5 },
  ],
]

const NAV_MINI = [
  { l: 'ESC', sub: 'Home', nav: 'hero' },
  { l: 'F1', sub: 'About', nav: 'about' },
  { l: 'F2', sub: 'Skills', nav: 'skills' },
  { l: 'F3', sub: 'Proj', nav: 'projects' },
  { l: 'F4', sub: 'Exp', nav: 'experience' },
  { l: 'F5', sub: 'Songs', nav: 'songs' },
  { l: 'F6', sub: 'Poems', nav: 'poems' },
  { l: 'F7', sub: 'Game', nav: 'gaming' },
  { l: '↵', sub: 'Contact', nav: 'contact' },
]

// ─── Ripple ───────────────────────────────────────────────────────────────────
function Ripple({ x, y }) {
  return <span className="ripple" style={{ left: x, top: y }} />
}

// ─── Keycap ───────────────────────────────────────────────────────────────────
function Keycap({ label, widthU = 1, heightU = 1, delayS = 0, nav, bright = false, mini = false, subLabel }) {
  const [pressed, setPressed] = useState(false)
  const [ripples, setRipples] = useState([])

  const isInteractive = !!nav
  const w = mini ? 40 : widthU * U + (widthU - 1) * G
  const h = mini ? 38 : heightU * U

  const handlePointerDown = (e) => {
    if (!isInteractive) return
    playClick()
    setPressed(true)
    const rect = e.currentTarget.getBoundingClientRect()
    const id = Date.now() + Math.random()
    setRipples(p => [...p, { id, x: e.clientX - rect.left, y: e.clientY - rect.top }])
    setTimeout(() => setRipples(p => p.filter(r => r.id !== id)), 700)
    setTimeout(() => setPressed(false), 160)
    document.getElementById(nav)?.scrollIntoView({ behavior: 'smooth' })
  }

  const isSpace = label === ''
  const fs = mini ? 9 : Math.max(8, Math.min(13, (widthU * U) / (label.length * 0.9 + 1)))

  return (
    <motion.div
      onPointerDown={handlePointerDown}
      animate={pressed ? { scaleY: 0.82, y: 3 } : { scaleY: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 700, damping: 22 }}
      className={bright ? 'rgb' : 'rgb-dim'}
      style={{
        width: w,
        minWidth: w,
        height: h,
        borderRadius: mini ? 4 : 6,
        background: isSpace
          ? 'linear-gradient(180deg, #222228 0%, #1a1a1e 100%)'
          : `linear-gradient(170deg, #3e3e46 0%, #2a2a2e 55%, #222226 100%)`,
        border: '1px solid rgba(255,255,255,0.07)',
        cursor: isInteractive ? 'pointer' : 'default',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        userSelect: 'none',
        animationDelay: `${delayS}s`,
        flexShrink: 0,
        gap: 1,
      }}
      whileHover={isInteractive ? { filter: 'brightness(1.25)' } : undefined}
    >
      {subLabel && (
        <span className="r" style={{ fontSize: 7, color: 'rgba(255,255,255,0.45)', lineHeight: 1 }}>
          {subLabel}
        </span>
      )}
      <span
        className="r"
        style={{
          fontSize: fs,
          fontWeight: 700,
          color: isInteractive ? '#f0f0f0' : '#b0b0b8',
          letterSpacing: '0.04em',
          lineHeight: 1,
          textAlign: 'center',
          pointerEvents: 'none',
        }}
      >
        {isSpace ? '     SPACE     ' : label}
      </span>
      {ripples.map(r => <Ripple key={r.id} x={r.x} y={r.y} />)}
    </motion.div>
  )
}

// ─── Full Keyboard ────────────────────────────────────────────────────────────
function FullKeyboard() {
  const wrapRef = useRef(null)
  const [scale, setScale] = useState(1)

  // Keyboard natural width ≈ 15 * 46 + 14 * 4 = 746px
  const KBD_W = 15 * U + 14 * G

  useEffect(() => {
    const resize = () => {
      const avail = (wrapRef.current?.parentElement?.clientWidth ?? window.innerWidth) - 40
      setScale(Math.min(1, avail / KBD_W))
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [KBD_W])

  return (
    <div ref={wrapRef} style={{ width: KBD_W * scale, height: (ROWS.length * (U + G) + 24) * scale, position: 'relative' }}>
      <div
        style={{
          transformOrigin: 'top left',
          transform: `scale(${scale})`,
          width: KBD_W,
          background: '#1a1a1f',
          borderRadius: 12,
          padding: 12,
          border: '2px solid #2a2a30',
          boxShadow: '0 0 60px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.04)',
          display: 'flex',
          flexDirection: 'column',
          gap: G,
        }}
      >
        {ROWS.map((row, ri) => {
          let cumW = 0
          return (
            <div key={ri} style={{ display: 'flex', gap: G, alignItems: 'flex-end' }}>
              {row.map((k, ki) => {
                if (k === null) {
                  return <div key={ki} style={{ width: U * 0.6, flexShrink: 0 }} />
                }
                const delayS = (cumW * 0.07) % 2.6
                const el = (
                  <Keycap
                    key={ki}
                    label={k.l}
                    widthU={k.w}
                    delayS={delayS}
                    nav={k.nav}
                    bright={!!k.nav}
                    heightU={k.space ? 1 : 1}
                  />
                )
                cumW += k.w
                return el
              })}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Mini Nav Bar ─────────────────────────────────────────────────────────────
function MiniNavBar({ visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: -64, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -64, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 34 }}
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
            background: 'rgba(13,13,13,0.92)',
            borderBottom: '1px solid #2a2a30',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '8px 16px',
            gap: 6,
          }}
        >
          {NAV_MINI.map((k, i) => (
            <Keycap
              key={k.nav}
              label={k.l}
              subLabel={k.sub}
              widthU={1}
              delayS={i * 0.1}
              nav={k.nav}
              bright
              mini
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ─── Scroll Reveal ────────────────────────────────────────────────────────────
function ScrollReveal({ color = '#0088ff', children }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0.82, 1, 1, 0.92])
  const opacity = useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [0.15, 1, 1, 0.3])

  return (
    <div ref={ref} style={{ overflow: 'hidden', margin: '0 0' }}>
      <motion.div
        style={{ scale, opacity }}
        transition={{ ease: 'easeOut' }}
      >
        {children || (
          <div style={{
            height: 280,
            background: `linear-gradient(135deg, #0d0d0d 0%, ${color}22 50%, #0d0d0d 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute', inset: 0,
              backgroundImage: `repeating-linear-gradient(45deg, ${color}08 0, ${color}08 1px, transparent 0, transparent 50%)`,
              backgroundSize: '20px 20px',
            }} />
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              border: `2px solid ${color}44`,
              boxShadow: `0 0 40px ${color}33`,
            }} />
          </div>
        )}
      </motion.div>
    </div>
  )
}

// ─── Section Wrapper ──────────────────────────────────────────────────────────
function Section({ id, children, style }) {
  return (
    <section
      id={id}
      className="pcb"
      style={{
        minHeight: '100vh',
        padding: '100px 24px 80px',
        position: 'relative',
        ...style,
      }}
    >
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        {children}
      </div>
    </section>
  )
}

function SectionTitle({ label, keyLabel, color = '#00ff88' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 56 }}>
      <div style={{
        background: `linear-gradient(170deg, #3e3e46, #2a2a2e)`,
        border: `1px solid ${color}55`,
        boxShadow: `0 0 18px ${color}44, inset 0 2px 0 rgba(255,255,255,0.07), inset 0 -4px 0 rgba(0,0,0,0.7)`,
        borderRadius: 6, padding: '6px 14px',
        fontFamily: 'Rajdhani, sans-serif',
        fontWeight: 700, fontSize: 13,
        color: color,
        letterSpacing: '0.08em',
      }}>
        {keyLabel}
      </div>
      <h2 className="r" style={{ fontSize: 36, fontWeight: 700, color: '#f0f0f0', letterSpacing: '-0.01em' }}>
        {label}
      </h2>
      <div style={{ flex: 1, height: 1, background: `linear-gradient(90deg, ${color}44, transparent)` }} />
    </div>
  )
}

// ─── HERO ─────────────────────────────────────────────────────────────────────
function HeroSection() {
  const line1 = useTypewriter('Full-Stack Developer', 70, true, true, 400)
  const line2 = useTypewriter('& Creative Legend', 70, line1.length >= 19, true, 200)

  return (
    <section
      id="hero"
      className="pcb"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '80px 24px 60px',
        gap: 40,
      }}
    >
      {/* Display screen */}
      <div style={{
        background: '#060810',
        border: '2px solid #1e2030',
        borderRadius: 10,
        padding: '24px 40px',
        width: '100%',
        maxWidth: 720,
        boxShadow: 'inset 0 0 60px rgba(0,100,50,0.08), 0 0 40px rgba(0,0,0,0.6)',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Scanline overlay */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.06) 2px, rgba(0,0,0,0.06) 4px)',
        }} />
        <div style={{ fontSize: 11, color: '#00ff8860', letterSpacing: '0.3em', marginBottom: 12, fontFamily: 'Rajdhani, sans-serif' }}>
          PORTFOLIO_v3.2.0 — READY
        </div>
        <h1 className="r" style={{ fontSize: 'clamp(28px, 5vw, 48px)', fontWeight: 700, color: '#f0f0f0', lineHeight: 1.1, minHeight: '2.3em' }}>
          <span style={{ display: 'block', color: '#00ff88' }}>{line1}{line1.length < 19 && <span className="cursor" style={{ color: '#00ff88' }} />}</span>
          <span style={{ display: 'block', color: '#f0f0f0' }}>{line2}{line1.length >= 19 && line2.length < 17 && <span className="cursor" />}</span>
        </h1>
        <p style={{ fontSize: 12, color: '#707088', marginTop: 16, letterSpacing: '0.08em', fontStyle: 'italic' }}>
          "Every key is a skill. Every keystroke is a story."
        </p>
      </div>

      {/* Full Keyboard */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.8, ease: 'easeOut' }}
        style={{ display: 'flex', justifyContent: 'center', width: '100%' }}
      >
        <FullKeyboard />
      </motion.div>

      {/* Scroll hint */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        style={{ color: '#40405a', fontSize: 11, letterSpacing: '0.2em', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}
      >
        <span>SCROLL TO EXPLORE</span>
        <span style={{ fontSize: 16 }}>↓</span>
      </motion.div>
    </section>
  )
}

// ─── ABOUT ────────────────────────────────────────────────────────────────────
function StatCounter({ value, suffix, label, active, color }) {
  const count = useCountUp(value, active)
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={active ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5 }}
      style={{
        background: 'linear-gradient(170deg, #222228, #1a1a1e)',
        border: `1px solid ${color}33`,
        borderRadius: 8, padding: '20px 24px',
        textAlign: 'center',
        boxShadow: `0 0 20px ${color}18`,
        flex: '1 1 140px',
      }}
    >
      <div className="r" style={{ fontSize: 38, fontWeight: 700, color, lineHeight: 1 }}>
        {count}{suffix}
      </div>
      <div style={{ fontSize: 10, color: '#70708a', marginTop: 6, letterSpacing: '0.12em' }}>{label}</div>
    </motion.div>
  )
}

function AboutSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  const bio = useTypewriter(
    "I'm a full-stack developer who types at 130 WPM and thinks in components. When not shipping features, I'm writing songs, conquering virtual worlds, and crafting mechanical keyboard builds that would make Cherry MX blush.",
    28, inView, false, 200
  )
  const stats = [
    { value: 5, suffix: '+', label: 'YEARS CODING', color: '#00ff88' },
    { value: 24, suffix: '+', label: 'PROJECTS SHIPPED', color: '#00aaff' },
    { value: 12, suffix: '', label: 'SONGS WRITTEN', color: '#ff00cc' },
    { value: 500, suffix: '+', label: 'HOURS GAMING', color: '#ff8c00' },
  ]

  return (
    <Section id="about">
      <SectionTitle label="About Me" keyLabel="F1" color="#00ff88" />
      <div ref={ref} style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
        {/* Monitor mockup */}
        <div style={{
          background: '#060810',
          border: '2px solid #1e2030',
          borderRadius: 12,
          padding: '32px 36px',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: 'inset 0 0 80px rgba(0,50,30,0.07)',
        }}>
          <div style={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.04) 3px, rgba(0,0,0,0.04) 4px)',
          }} />
          <div style={{ fontSize: 10, color: '#00ff8870', letterSpacing: '0.25em', marginBottom: 16, fontFamily: 'Rajdhani, sans-serif' }}>
            $ cat bio.txt
          </div>
          <p style={{
            fontSize: 'clamp(14px, 2vw, 17px)',
            lineHeight: 1.8, color: '#c8c8d8', minHeight: '5em',
            fontFamily: 'JetBrains Mono, monospace',
          }}>
            <span style={{ color: '#00ff88' }}>{'> '}</span>
            {bio}
            {bio.length < 220 && <span className="cursor" />}
          </p>
          {/* Monitor stand */}
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
            <div style={{ width: 60, height: 8, background: '#1e1e24', borderRadius: 4 }} />
          </div>
        </div>
        {/* Stats */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {stats.map((s, i) => (
            <StatCounter key={i} {...s} active={inView} />
          ))}
        </div>
      </div>
    </Section>
  )
}

// ─── SKILLS ───────────────────────────────────────────────────────────────────
const SKILL_ROWS = [
  [
    { name: 'React', level: 95, color: '#61DAFB' },
    { name: 'TypeScript', level: 90, color: '#3178C6' },
    { name: 'Node.js', level: 88, color: '#68A063' },
    { name: 'Python', level: 82, color: '#F7CA3E' },
    { name: 'Next.js', level: 87, color: '#f0f0f0' },
  ],
  [
    { name: 'Tailwind', level: 93, color: '#38BDF8' },
    { name: 'PostgreSQL', level: 80, color: '#336791' },
    { name: 'Docker', level: 75, color: '#2496ED' },
    { name: 'GraphQL', level: 72, color: '#E10098' },
    { name: 'AWS', level: 70, color: '#FF9900' },
  ],
  [
    { name: 'Figma', level: 85, color: '#A259FF' },
    { name: 'Three.js', level: 68, color: '#049EF4' },
    { name: 'Framer', level: 88, color: '#05F' },
    { name: 'Rust', level: 55, color: '#CE422B' },
    { name: 'Go', level: 60, color: '#00ACD7' },
  ],
]

function SkillKey({ name, level, color }) {
  const [hovered, setHovered] = useState(false)
  return (
    <motion.div
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      animate={hovered ? { y: -6, filter: 'brightness(1.3)' } : { y: 0, filter: 'brightness(1)' }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      style={{
        background: `linear-gradient(170deg, #3e3e48, #2a2a2e)`,
        border: `1px solid ${color}44`,
        borderRadius: 8, padding: '14px 16px',
        minWidth: 100, flex: '1 1 100px',
        boxShadow: hovered
          ? `0 0 20px ${color}66, inset 0 2px 0 rgba(255,255,255,0.08), inset 0 -5px 0 rgba(0,0,0,0.7), 0 8px 0 rgba(0,0,0,0.5)`
          : `inset 0 2px 0 rgba(255,255,255,0.06), inset 0 -4px 0 rgba(0,0,0,0.7), 0 5px 0 rgba(0,0,0,0.5)`,
        cursor: 'default',
        transition: 'box-shadow 0.2s',
      }}
    >
      <div className="r" style={{ fontSize: 15, fontWeight: 700, color: '#f0f0f0', marginBottom: 10 }}>{name}</div>
      <div style={{ height: 4, background: '#1a1a1e', borderRadius: 2, overflow: 'hidden' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${level}%` }}
          transition={{ delay: 0.3, duration: 1, ease: 'easeOut' }}
          style={{ height: '100%', background: color, borderRadius: 2 }}
        />
      </div>
      <div style={{ fontSize: 9, color: '#60607a', marginTop: 5, textAlign: 'right' }}>{level}%</div>
    </motion.div>
  )
}

function SkillsSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  return (
    <Section id="skills" style={{ background: '#0a0a0e' }}>
      <SectionTitle label="Skills" keyLabel="F2" color="#38BDF8" />
      <div ref={ref} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {SKILL_ROWS.map((row, ri) => (
          <div key={ri} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {row.map((s, i) => (
              <motion.div
                key={s.name}
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: ri * 0.1 + i * 0.06, duration: 0.4 }}
                style={{ flex: '1 1 90px' }}
              >
                <SkillKey {...s} />
              </motion.div>
            ))}
          </div>
        ))}
      </div>
    </Section>
  )
}

// ─── PROJECTS ─────────────────────────────────────────────────────────────────
const PROJECTS = [
  {
    name: 'KeyboardOS',
    desc: 'Open-source firmware config tool for custom mechanical boards',
    stack: ['React', 'TypeScript', 'Electron', 'WebUSB'],
    diff: 'Hard', diffColor: '#ff8c00',
    gh: 'https://github.com',
    live: 'https://example.com',
  },
  {
    name: 'SynthWave Studio',
    desc: 'In-browser DAW with 808 drums, synthesizers and audio effects',
    stack: ['Node.js', 'WebAudio API', 'React', 'Tone.js'],
    diff: 'Medium', diffColor: '#ffe600',
    gh: 'https://github.com',
    live: 'https://example.com',
  },
  {
    name: 'QuestDB Dashboard',
    desc: 'Real-time analytics dashboard for gaming metrics and telemetry',
    stack: ['Python', 'FastAPI', 'D3.js', 'PostgreSQL'],
    diff: 'Hard', diffColor: '#ff8c00',
    gh: 'https://github.com',
    live: 'https://example.com',
  },
  {
    name: 'PixelForge',
    desc: 'GPU-accelerated image pipeline with real-time GLSL shader editor',
    stack: ['Next.js', 'Three.js', 'GLSL', 'WebGL2'],
    diff: 'Expert', diffColor: '#ff1e3c',
    gh: 'https://github.com',
    live: 'https://example.com',
  },
]

function ProjectCard({ project, index }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: -24 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ delay: index * 0.1, duration: 0.45 }}
      style={{
        background: '#0a0d0a',
        border: '1px solid #1e2818',
        borderRadius: 8,
        padding: '20px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <span className="r" style={{ fontSize: 18, fontWeight: 700, color: '#00ff88' }}>{project.name}</span>
        <span style={{
          fontSize: 10, fontWeight: 700, letterSpacing: '0.1em',
          color: project.diffColor, border: `1px solid ${project.diffColor}55`,
          borderRadius: 4, padding: '2px 8px', background: `${project.diffColor}11`,
        }}>
          {project.diff.toUpperCase()}
        </span>
      </div>
      <p style={{ fontSize: 12, color: '#8888a0', lineHeight: 1.6 }}>{project.desc}</p>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {project.stack.map(s => (
          <span key={s} style={{
            fontSize: 10, color: '#60ff88', border: '1px solid #00ff8830',
            borderRadius: 4, padding: '2px 7px', background: '#00ff8810',
            fontFamily: 'Rajdhani, sans-serif', fontWeight: 600, letterSpacing: '0.05em',
          }}>{s}</span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
        {[{ label: '↗ GitHub', href: project.gh }, { label: '▶ Live', href: project.live }].map(btn => (
          <a key={btn.label} href={btn.href} target="_blank" rel="noopener noreferrer"
            onClick={playClick}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              background: 'linear-gradient(170deg, #2a2a30, #1e1e24)',
              border: '1px solid #3a3a40', borderRadius: 5,
              padding: '5px 12px', fontSize: 11, color: '#c0c0d0',
              textDecoration: 'none', cursor: 'pointer',
              boxShadow: 'inset 0 -3px 0 rgba(0,0,0,0.6)',
              fontFamily: 'Rajdhani, sans-serif', fontWeight: 600,
            }}
          >
            {btn.label}
          </a>
        ))}
      </div>
    </motion.div>
  )
}

function ProjectsSection() {
  return (
    <Section id="projects">
      <SectionTitle label="Projects" keyLabel="F3" color="#00ff88" />
      {/* Terminal frame */}
      <div style={{
        background: '#080c08',
        border: '1px solid #1a2a1a',
        borderRadius: 10,
        overflow: 'hidden',
        boxShadow: '0 0 40px rgba(0,0,0,0.5)',
      }}>
        {/* Terminal title bar */}
        <div style={{
          background: '#111611', borderBottom: '1px solid #1a2a1a',
          padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 8,
        }}>
          {['#ff5f57', '#febc2e', '#28c840'].map((c, i) => (
            <div key={i} style={{ width: 12, height: 12, borderRadius: '50%', background: c }} />
          ))}
          <span style={{ marginLeft: 8, fontSize: 11, color: '#3a5a3a', fontFamily: 'Rajdhani, sans-serif', letterSpacing: '0.1em' }}>
            ~/projects — quest-log
          </span>
        </div>
        <div style={{ padding: '8px 0 16px' }}>
          <div style={{ padding: '8px 24px 16px', fontSize: 11, color: '#3a6a3a' }}>
            $ ls -la ./projects
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '0 16px' }}>
            {PROJECTS.map((p, i) => <ProjectCard key={p.name} project={p} index={i} />)}
          </div>
        </div>
      </div>
    </Section>
  )
}

// ─── EXPERIENCE ───────────────────────────────────────────────────────────────
const EXPERIENCE = [
  {
    version: 'v3.2', company: 'Nexus Systems', role: 'Senior Developer',
    period: '2023 — Present', color: '#00ff88',
    patches: [
      'Architected real-time keyboard config dashboard (50k MAU)',
      'Reduced bundle size 60% via code splitting + tree shaking',
      'Led cross-functional team of 5 across 3 time zones',
      'Established TypeScript migration — zero runtime type errors',
    ],
  },
  {
    version: 'v2.1', company: 'CodeForge', role: 'Full-Stack Engineer',
    period: '2021 — 2023', color: '#00aaff',
    patches: [
      'Built REST/GraphQL APIs serving 50k+ daily active users',
      'Integrated Stripe payments — $2M+ transactions processed',
      'Migrated 80k-line legacy codebase to TypeScript',
      'Cut API response time 40% with Redis caching layer',
    ],
  },
  {
    version: 'v1.0', company: 'PixelLabs', role: 'Junior Developer',
    period: '2019 — 2021', color: '#ff8c00',
    patches: [
      'Shipped first production deployment (survived!)',
      'Built internal tooling adopted by the entire company',
      'Discovered the joy of mechanical keyboards (life changed)',
      'Contributed first open-source PR merged upstream',
    ],
  },
]

function ExperienceSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  return (
    <Section id="experience" style={{ background: '#0a0a0e' }}>
      <SectionTitle label="Experience" keyLabel="F4" color="#00aaff" />
      <div ref={ref} style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {EXPERIENCE.map((exp, i) => (
          <motion.div
            key={exp.version}
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: i * 0.15, duration: 0.5 }}
            style={{ display: 'flex', gap: 24, paddingBottom: 40, position: 'relative' }}
          >
            {/* Timeline line */}
            {i < EXPERIENCE.length - 1 && (
              <div style={{
                position: 'absolute', left: 30, top: 48, bottom: 0, width: 1,
                background: `linear-gradient(${exp.color}44, transparent)`,
              }} />
            )}
            {/* Version badge */}
            <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <div style={{
                background: `linear-gradient(170deg, #3a3a42, #2a2a2e)`,
                border: `1px solid ${exp.color}55`,
                boxShadow: `0 0 16px ${exp.color}33, inset 0 -4px 0 rgba(0,0,0,0.7)`,
                borderRadius: 6, padding: '6px 10px',
                fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, fontSize: 13,
                color: exp.color, letterSpacing: '0.06em', width: 60, textAlign: 'center',
              }}>
                {exp.version}
              </div>
            </div>
            {/* Content */}
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap', marginBottom: 6 }}>
                <span className="r" style={{ fontSize: 20, fontWeight: 700, color: '#f0f0f0' }}>{exp.role}</span>
                <span className="r" style={{ fontSize: 15, color: exp.color }}>@ {exp.company}</span>
                <span style={{ fontSize: 10, color: '#50506a', letterSpacing: '0.1em', marginLeft: 'auto' }}>{exp.period}</span>
              </div>
              <div style={{
                background: '#0d0d12', border: '1px solid #1a1a22',
                borderRadius: 6, padding: '12px 16px',
                display: 'flex', flexDirection: 'column', gap: 6,
              }}>
                {exp.patches.map((p, pi) => (
                  <div key={pi} style={{ display: 'flex', gap: 10, fontSize: 12, color: '#8888a0', alignItems: 'flex-start' }}>
                    <span style={{ color: exp.color, flexShrink: 0, marginTop: 1 }}>+</span>
                    <span style={{ lineHeight: 1.5 }}>{p}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}

// ─── SONGS ────────────────────────────────────────────────────────────────────
const SONGS = [
  { title: 'Midnight Protocol', mood: 'synthwave', color: '#8800ff', emoji: '🌃' },
  { title: 'Circuit Breaker', mood: 'electronic', color: '#0088ff', emoji: '⚡' },
  { title: 'Tactile Dreams', mood: 'ambient', color: '#00ccaa', emoji: '🌊' },
  { title: 'RGB Requiem', mood: 'orchestral', color: '#ff00cc', emoji: '🎼' },
  { title: 'Clicky Keys', mood: 'indie pop', color: '#ff8800', emoji: '🎹' },
  { title: 'Firmware Blues', mood: 'lo-fi', color: '#4488ff', emoji: '💙' },
]

function ArtisanKey({ song, index }) {
  const [hovered, setHovered] = useState(false)
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      style={{
        flexShrink: 0,
        width: 150,
        height: 170,
        background: `linear-gradient(160deg, #3a3a44, #1e1e24)`,
        border: `2px solid ${song.color}44`,
        borderRadius: 14,
        boxShadow: hovered
          ? `0 0 30px ${song.color}66, inset 0 3px 0 rgba(255,255,255,0.1), inset 0 -7px 0 rgba(0,0,0,0.7), 0 10px 0 rgba(0,0,0,0.5)`
          : `0 0 12px ${song.color}22, inset 0 3px 0 rgba(255,255,255,0.06), inset 0 -7px 0 rgba(0,0,0,0.7), 0 8px 0 rgba(0,0,0,0.5)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        transition: 'box-shadow 0.2s',
      }}
      animate={hovered ? { y: -8 } : { y: 0 }}
    >
      {/* Artisan legend top accent */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 4,
        background: `linear-gradient(90deg, transparent, ${song.color}, transparent)`,
      }} />
      <div style={{ fontSize: 36 }}>{song.emoji}</div>
      <div className="r" style={{
        fontSize: 13, fontWeight: 700, color: '#f0f0f0',
        textAlign: 'center', padding: '0 12px', lineHeight: 1.3,
      }}>
        {song.title}
      </div>
      <div style={{
        fontSize: 10, color: song.color, letterSpacing: '0.15em',
        textTransform: 'uppercase',
      }}>
        {song.mood}
      </div>
      {hovered && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          style={{
            position: 'absolute', bottom: 18,
            width: 32, height: 32, borderRadius: '50%',
            background: song.color,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, color: '#fff',
          }}
          onClick={playClick}
        >
          ▶
        </motion.div>
      )}
    </motion.div>
  )
}

function SongsSection() {
  return (
    <Section id="songs">
      <SectionTitle label="Songs" keyLabel="F5" color="#ff00cc" />
      <p style={{ fontSize: 12, color: '#60607a', marginBottom: 24, letterSpacing: '0.05em' }}>
        // artisan keycap collection — each song is unique
      </p>
      <div className="hscroll" style={{ paddingBottom: 16 }}>
        <div style={{ display: 'flex', gap: 14, paddingBottom: 8, width: 'max-content' }}>
          {SONGS.map((s, i) => <ArtisanKey key={s.title} song={s} index={i} />)}
        </div>
      </div>
    </Section>
  )
}

// ─── POEMS ────────────────────────────────────────────────────────────────────
const POEMS = [
  {
    title: 'The Keyboard Manifesto',
    lines: [
      'In the click of keys, I find my voice,',
      'Each keystroke deliberate, each word a choice.',
      'The PCB hums beneath my fingertips,',
      'As code and poetry fall from my lips.',
    ],
    color: '#8844ff',
  },
  {
    title: 'Debug Mode',
    lines: [
      'Three AM, the screen glows blue,',
      'A single semicolon hides from view.',
      'But I will find you, little bug,',
      'And fix you like a keycap snug.',
    ],
    color: '#0088ff',
  },
]

function PoemCard({ poem, pIndex }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const [linesDone, setLinesDone] = useState(0)

  useEffect(() => {
    if (!inView) return
    let i = 0
    const iv = setInterval(() => {
      i++
      setLinesDone(i)
      if (i >= poem.lines.length) clearInterval(iv)
    }, 900)
    return () => clearInterval(iv)
  }, [inView, poem.lines.length])

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0 }}
      animate={inView ? { opacity: 1 } : {}}
      transition={{ duration: 0.4 }}
      style={{
        background: '#0a0810',
        border: `1px solid ${poem.color}33`,
        borderRadius: 10, padding: '28px 32px',
        flex: '1 1 300px',
        position: 'relative', overflow: 'hidden',
      }}
    >
      {/* Watermark */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.025, pointerEvents: 'none',
        backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 23px, rgba(255,255,255,0.8) 23px, rgba(255,255,255,0.8) 24px), repeating-linear-gradient(90deg, transparent, transparent 39px, rgba(255,255,255,0.4) 39px, rgba(255,255,255,0.4) 40px)',
        backgroundSize: '40px 24px',
      }} />
      <div style={{
        fontSize: 9, color: poem.color, letterSpacing: '0.2em',
        marginBottom: 20, fontFamily: 'Rajdhani, sans-serif', fontWeight: 700,
      }}>
        — {poem.title.toUpperCase()} —
      </div>
      {poem.lines.map((line, li) => (
        <PoemLine
          key={li}
          line={line}
          active={linesDone > li}
          isLast={li === poem.lines.length - 1 && linesDone >= poem.lines.length}
          color={poem.color}
          index={li}
        />
      ))}
    </motion.div>
  )
}

function PoemLine({ line, active, isLast, color, index }) {
  const text = useTypewriter(line, 42, active, true, 100)
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={active ? { opacity: 1 } : {}}
      transition={{ duration: 0.3 }}
      style={{
        fontSize: 'clamp(13px, 2vw, 16px)',
        color: '#c8c8d8', lineHeight: 1.9,
        fontStyle: 'italic',
        minHeight: '1.9em',
        borderLeft: active ? `2px solid ${color}44` : '2px solid transparent',
        paddingLeft: 12, marginBottom: 4,
        transition: 'border-color 0.4s',
      }}
    >
      {text}
      {active && isLast && <span className="cursor" style={{ marginLeft: 2 }} />}
      {active && !isLast && text.length < line.length && <span className="cursor" style={{ marginLeft: 2 }} />}
    </motion.div>
  )
}

function PoemsSection() {
  return (
    <Section id="poems" style={{ background: '#09080f' }}>
      <SectionTitle label="Poems" keyLabel="F6" color="#8844ff" />
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        {POEMS.map((p, i) => <PoemCard key={p.title} poem={p} pIndex={i} />)}
      </div>
    </Section>
  )
}

// ─── GAMING ───────────────────────────────────────────────────────────────────
const ACHIEVEMENTS = [
  { name: 'First Deploy', desc: 'Survived first production push', rank: 'BRONZE', color: '#cd7f32', emoji: '🥉' },
  { name: '100 Commits', desc: 'Consistency is the real skill', rank: 'SILVER', color: '#c0c0c0', emoji: '🥈' },
  { name: 'Bug Slayer', desc: 'Fixed that 3AM production crash', rank: 'GOLD', color: '#ffd700', emoji: '🥇' },
  { name: 'OSS Legend', desc: 'Open source PR merged upstream', rank: 'LEGEND', color: '#ff00cc', emoji: '🌈' },
]

const XP_BARS = [
  { label: 'Frontend Mastery', xp: 92, color: '#61DAFB' },
  { label: 'Backend Engineering', xp: 85, color: '#68A063' },
  { label: 'DevOps & Cloud', xp: 72, color: '#FF9900' },
  { label: 'Creative Arts', xp: 88, color: '#ff00cc' },
]

function XPBar({ label, xp, color, active }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontSize: 11, color: '#8080a0' }}>
        <span className="r" style={{ fontWeight: 600, fontSize: 13 }}>{label}</span>
        <span style={{ color }}>{xp}/100 XP</span>
      </div>
      <div style={{ height: 8, background: '#1a1a22', borderRadius: 4, overflow: 'hidden', position: 'relative' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={active ? { width: `${xp}%` } : {}}
          transition={{ delay: 0.3, duration: 1.2, ease: 'easeOut' }}
          className="rgb-bar"
          style={{ height: '100%', borderRadius: 4, position: 'relative' }}
        >
          <div style={{
            position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 4,
          }}>
            <motion.div
              animate={{ x: ['-100%', '300%'] }}
              transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
              style={{
                position: 'absolute', inset: 0, width: '30%',
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
              }}
            />
          </div>
        </motion.div>
      </div>
    </div>
  )
}

function GamingSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <Section id="gaming">
      <SectionTitle label="Gaming" keyLabel="F7" color="#ff1e3c" />
      <div ref={ref} style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
        {/* Left: Stats + XP */}
        <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Player card */}
          <div style={{
            background: 'linear-gradient(135deg, #1a0a0a, #0d0d0d)',
            border: '1px solid #ff1e3c33', borderRadius: 10, padding: '20px 24px',
            boxShadow: '0 0 30px rgba(255,30,60,0.1)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
              <div style={{
                width: 48, height: 48, borderRadius: 8,
                background: 'linear-gradient(135deg, #ff1e3c, #8800ff)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22,
              }}>⚔️</div>
              <div>
                <div className="r" style={{ fontSize: 18, fontWeight: 700, color: '#f0f0f0' }}>Full-Stack Warrior</div>
                <div style={{ fontSize: 10, color: '#ff1e3c', letterSpacing: '0.12em' }}>LEVEL 42 — LEGENDARY</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 16, fontSize: 11 }}>
              <div><span style={{ color: '#ff8c00' }}>XP:</span> <span style={{ color: '#f0f0f0' }}>10,234</span></div>
              <div><span style={{ color: '#00ff88' }}>Rank:</span> <span style={{ color: '#f0f0f0' }}>Diamond</span></div>
              <div><span style={{ color: '#00aaff' }}>Hours:</span> <span style={{ color: '#f0f0f0' }}>500+</span></div>
            </div>
          </div>
          {/* XP Bars */}
          <div style={{
            background: '#0d0d12', border: '1px solid #1a1a22',
            borderRadius: 10, padding: '20px 24px',
          }}>
            <div className="r" style={{ fontSize: 12, color: '#40405a', letterSpacing: '0.1em', marginBottom: 16 }}>
              SKILL TREE — ACTIVE STATS
            </div>
            {XP_BARS.map((bar, i) => (
              <motion.div
                key={bar.label}
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 1 } : {}}
                transition={{ delay: i * 0.1 }}
              >
                <XPBar {...bar} active={inView} />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right: Achievements */}
        <div style={{ flex: '1 1 300px' }}>
          <div className="r" style={{ fontSize: 12, color: '#40405a', letterSpacing: '0.1em', marginBottom: 16 }}>
            SAVED MACROS — ACHIEVEMENTS UNLOCKED
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {ACHIEVEMENTS.map((ach, i) => (
              <motion.div
                key={ach.name}
                initial={{ opacity: 0, x: 30 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: i * 0.12, duration: 0.4 }}
                style={{
                  background: `linear-gradient(135deg, ${ach.color}0d, #0d0d12)`,
                  border: `1px solid ${ach.color}33`,
                  borderRadius: 8, padding: '14px 18px',
                  display: 'flex', alignItems: 'center', gap: 14,
                  boxShadow: `0 0 16px ${ach.color}14`,
                }}
              >
                <span style={{ fontSize: 28 }}>{ach.emoji}</span>
                <div style={{ flex: 1 }}>
                  <div className="r" style={{ fontSize: 15, fontWeight: 700, color: '#f0f0f0' }}>{ach.name}</div>
                  <div style={{ fontSize: 11, color: '#70708a', marginTop: 2 }}>{ach.desc}</div>
                </div>
                <div style={{
                  fontSize: 9, fontWeight: 700, letterSpacing: '0.12em',
                  color: ach.color, border: `1px solid ${ach.color}55`,
                  borderRadius: 4, padding: '3px 8px',
                  fontFamily: 'Rajdhani, sans-serif',
                }}>
                  {ach.rank}
                </div>
              </motion.div>
            ))}
          </div>
          {/* Active Quests */}
          <div style={{
            background: '#0d0d12', border: '1px solid #1a1a22',
            borderRadius: 8, padding: '16px 18px', marginTop: 12,
          }}>
            <div className="r" style={{ fontSize: 11, color: '#40405a', letterSpacing: '0.1em', marginBottom: 10 }}>
              ACTIVE QUESTS
            </div>
            {['Build the Perfect Portfolio ← YOU ARE HERE', 'Master TypeScript Generics', 'Ship a Side Project'].map((q, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, fontSize: 11, color: '#8888a0', marginBottom: 6, alignItems: 'center' }}>
                <span style={{ color: '#ff8c00', fontSize: 8 }}>◆</span>
                <span style={{ lineHeight: 1.4 }}>{q}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  )
}

// ─── CONTACT ──────────────────────────────────────────────────────────────────
function ContactSection() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [enterPressed, setEnterPressed] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    playClick()
    setEnterPressed(true)
    setTimeout(() => { setEnterPressed(false); setSubmitted(true) }, 300)
  }

  const inputStyle = {
    width: '100%',
    background: '#080810',
    border: '1px solid #2a2a38',
    borderRadius: 6,
    padding: '10px 14px',
    color: '#f0f0f0',
    fontSize: 13,
    fontFamily: 'JetBrains Mono, monospace',
    outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  }

  const fieldStyle = {
    background: '#0d0d16',
    border: '1px solid #1e1e2a',
    borderRadius: 8, padding: '14px 16px',
  }

  return (
    <Section id="contact" style={{ background: '#09080f' }}>
      <SectionTitle label="Contact" keyLabel="↵" color="#ffd700" />
      <div style={{ maxWidth: 600 }}>
        <div style={{
          background: '#0a0a14',
          border: '1px solid #2a2a38',
          borderRadius: 12, overflow: 'hidden',
          boxShadow: '0 0 40px rgba(0,0,0,0.5)',
        }}>
          {/* Config software titlebar */}
          <div style={{
            background: '#0f0f1a', borderBottom: '1px solid #1e1e2a',
            padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 8,
          }}>
            {['#ff5f57', '#febc2e', '#28c840'].map((c, i) => (
              <div key={i} style={{ width: 11, height: 11, borderRadius: '50%', background: c }} />
            ))}
            <span style={{ marginLeft: 8, fontSize: 11, color: '#404060', fontFamily: 'Rajdhani, sans-serif', letterSpacing: '0.1em' }}>
              KeyConfig Pro — Configure Connection
            </span>
          </div>

          {!submitted ? (
            <form onSubmit={handleSubmit} style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { key: 'name', label: 'KEY: FROM', placeholder: 'Your name...', type: 'text' },
                { key: 'email', label: 'BIND: REPLY-TO', placeholder: 'your@email.com', type: 'email' },
              ].map(field => (
                <div key={field.key} style={fieldStyle}>
                  <div style={{ fontSize: 9, color: '#ffd70077', letterSpacing: '0.2em', marginBottom: 8, fontFamily: 'Rajdhani, sans-serif', fontWeight: 700 }}>
                    {field.label}
                  </div>
                  <input
                    type={field.type}
                    placeholder={field.placeholder}
                    required
                    value={form[field.key]}
                    onChange={e => setForm(p => ({ ...p, [field.key]: e.target.value }))}
                    style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = '#ffd70066'; e.target.style.boxShadow = '0 0 12px rgba(255,215,0,0.15)' }}
                    onBlur={e => { e.target.style.borderColor = '#2a2a38'; e.target.style.boxShadow = 'none' }}
                  />
                </div>
              ))}
              <div style={fieldStyle}>
                <div style={{ fontSize: 9, color: '#ffd70077', letterSpacing: '0.2em', marginBottom: 8, fontFamily: 'Rajdhani, sans-serif', fontWeight: 700 }}>
                  MACRO SEQUENCE: MESSAGE
                </div>
                <textarea
                  placeholder="Type your message..."
                  required
                  rows={4}
                  value={form.message}
                  onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                  style={{ ...inputStyle, resize: 'vertical', minHeight: 100 }}
                  onFocus={e => { e.target.style.borderColor = '#ffd70066'; e.target.style.boxShadow = '0 0 12px rgba(255,215,0,0.15)' }}
                  onBlur={e => { e.target.style.borderColor = '#2a2a38'; e.target.style.boxShadow = 'none' }}
                />
              </div>

              {/* Giant ENTER submit key */}
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
                <motion.button
                  type="submit"
                  animate={enterPressed ? { scaleY: 0.82, y: 5 } : { scaleY: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 700, damping: 22 }}
                  whileHover={{ filter: 'brightness(1.3)', boxShadow: '0 0 30px rgba(255,215,0,0.5), inset 0 2px 0 rgba(255,255,255,0.1), inset 0 -6px 0 rgba(0,0,0,0.7), 0 8px 0 rgba(0,0,0,0.5)' }}
                  style={{
                    background: 'linear-gradient(170deg, #4a4420, #2e2a10)',
                    border: '1px solid #ffd70066',
                    borderRadius: 8, padding: '16px 48px',
                    boxShadow: '0 0 20px rgba(255,215,0,0.3), inset 0 2px 0 rgba(255,255,255,0.08), inset 0 -6px 0 rgba(0,0,0,0.7), 0 7px 0 rgba(0,0,0,0.5)',
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 10,
                  }}
                >
                  <span className="r" style={{ fontSize: 18, fontWeight: 700, color: '#ffd700', letterSpacing: '0.1em' }}>
                    ↵ ENTER — SEND
                  </span>
                </motion.button>
              </div>
            </form>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ padding: 48, textAlign: 'center' }}
            >
              <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
              <div className="r" style={{ fontSize: 22, fontWeight: 700, color: '#00ff88', marginBottom: 8 }}>
                Message Transmitted
              </div>
              <div style={{ fontSize: 12, color: '#60608a' }}>Your macro has been saved. I'll respond shortly.</div>
            </motion.div>
          )}
        </div>

        {/* Social links */}
        <div style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
          {[
            { label: 'GitHub', color: '#f0f0f0', icon: '⌥' },
            { label: 'LinkedIn', color: '#0A66C2', icon: '⌘' },
            { label: 'Twitter', color: '#1DA1F2', icon: '⇧' },
            { label: 'Discord', color: '#5865F2', icon: '⌃' },
          ].map(s => (
            <motion.div
              key={s.label}
              whileHover={{ y: -4, filter: 'brightness(1.3)' }}
              onClick={playClick}
              style={{
                background: 'linear-gradient(170deg, #3a3a42, #2a2a2e)',
                border: `1px solid ${s.color}44`,
                borderRadius: 7, padding: '8px 16px',
                boxShadow: `inset 0 2px 0 rgba(255,255,255,0.06), inset 0 -4px 0 rgba(0,0,0,0.7), 0 5px 0 rgba(0,0,0,0.5)`,
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
              }}
            >
              <span style={{ fontSize: 14, color: s.color }}>{s.icon}</span>
              <span className="r" style={{ fontSize: 13, fontWeight: 600, color: '#d0d0e0' }}>{s.label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  )
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [navVisible, setNavVisible] = useState(false)
  const heroRef = useRef(null)

  useEffect(() => {
    const onScroll = () => {
      const heroH = heroRef.current?.offsetHeight ?? window.innerHeight
      setNavVisible(window.scrollY > heroH * 0.6)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <MiniNavBar visible={navVisible} />

      <div ref={heroRef}>
        <HeroSection />
      </div>

      <ScrollReveal color="#00ff88" />
      <AboutSection />

      <ScrollReveal color="#38BDF8" />
      <SkillsSection />

      <ScrollReveal color="#00ff88" />
      <ProjectsSection />

      <ScrollReveal color="#00aaff" />
      <ExperienceSection />

      <ScrollReveal color="#ff00cc" />
      <SongsSection />

      <ScrollReveal color="#8844ff" />
      <PoemsSection />

      <ScrollReveal color="#ff1e3c" />
      <GamingSection />

      <ScrollReveal color="#ffd700" />
      <ContactSection />

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid #1a1a22',
        padding: '24px',
        textAlign: 'center',
        fontSize: 11,
        color: '#30304a',
        letterSpacing: '0.1em',
        fontFamily: 'Rajdhani, sans-serif',
      }}>
        BUILT WITH REACT + FRAMER MOTION + TAILWIND — 100% MECHANICAL KEYBOARD APPROVED ⌨️
      </footer>
    </>
  )
}
