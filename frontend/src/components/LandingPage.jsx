import { useEffect, useMemo, useRef, useState } from 'react'
import Lenis from 'lenis'
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion'
import { ArrowRight, Home, MapPin, Sparkles } from 'lucide-react'
import { useMediaQuery } from '../hooks/useMediaQuery'

const STATEMENT_SEGMENTS = [
  { text: 'Most', kind: 'word' },
  { text: 'hosts', kind: 'word' },
  { text: 'just', kind: 'word' },
  { text: 'guess', kind: 'word' },
  { text: 'their', kind: 'word' },
  { text: 'price.', kind: 'word' },
  { text: 'We', kind: 'word' },
  { text: 'look', kind: 'word' },
  { text: 'at', kind: 'word' },
  { text: 'your home', kind: 'pill-light' },
  { text: 'your amenities', kind: 'pill-light' },
  { text: 'and', kind: 'word' },
  { text: 'your', kind: 'word' },
  { text: 'neighborhood', kind: 'word' },
  { text: 'to', kind: 'word' },
  { text: 'give', kind: 'word' },
  { text: 'you', kind: 'word' },
  { text: 'one clear price.', kind: 'pill-dark' },
]

const GRAPH_TOGGLES = [
  { id: 'balcony', label: 'Balcony', shift: 2, boost: 14, price: 254 },
  { id: 'workspace', label: 'Workspace', shift: 1, boost: 9, price: 249 },
  { id: 'washer', label: 'Washer', shift: 3, boost: 16, price: 256 },
  { id: 'checkin', label: 'Self Check-In', shift: -1, boost: 6, price: 244 },
  { id: 'entire', label: 'Entire Place', shift: 5, boost: 28, price: 268 },
]

const BAR_COUNT = 36

const PORTAL_CARDS = [
  {
    id: 'studio',
    num: '01',
    tabName: 'Pricing Studio',
    title: 'Find your ideal nightly rate.',
    caption: 'Test layout, stay length, and features to get a clear price.',
  },
  {
    id: 'comps',
    num: '02',
    tabName: 'Comps Dossier',
    title: 'Compare with real neighbors.',
    caption: 'See nearby homes like yours without duplicate host spam.',
  },
  {
    id: 'market',
    num: '03',
    tabName: 'Market Analytics',
    title: 'Spot neighborhood trends.',
    caption: 'Explore local price ranges, room mixes, and guest demand.',
  },
  {
    id: 'validation',
    num: '04',
    tabName: 'Model Validation',
    title: 'See how accurate our numbers are.',
    caption: 'Check real test scores and error margins before you trust a rate.',
  },
]

function StatementSegment({ seg, idx, total, progress, isMobile, prefersReducedMotion }) {
  const start = (idx / total) * 0.72
  const end = Math.min(1, start + 0.28)
  const opacity = useTransform(progress, [start, end], [prefersReducedMotion ? 1 : 0.22, 1])
  const pillScale = useSpring(
    useTransform(
      progress,
      [Math.max(0, start - 0.05), Math.min(1, end + 0.1)],
      prefersReducedMotion ? [1, 1] : [0.92, 1.03]
    ),
    { stiffness: 280, damping: 22 }
  )
  const pillPadX = useSpring(
    useTransform(
      progress,
      [Math.max(0, start - 0.05), Math.min(1, end + 0.1)],
      isMobile ? [7, 12] : [8, 18]
    ),
    { stiffness: 280, damping: 22 }
  )

  if (seg.kind === 'pill-light') {
    return (
      <motion.span
        className="mx-1 inline-flex items-center gap-1.5 rounded-xl border border-[#E0DAD0] bg-white py-0.5 align-baseline italic text-[#D96B27] shadow-xs will-change-transform sm:mx-1.5 sm:rounded-2xl sm:py-1"
        style={{
          opacity,
          scale: pillScale,
          paddingLeft: pillPadX,
          paddingRight: pillPadX,
        }}
      >
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D96B27] sm:h-2 sm:w-2" />
        <span>{seg.text}</span>
      </motion.span>
    )
  }

  if (seg.kind === 'pill-dark') {
    return (
      <motion.span
        className="mx-1 inline-flex items-center gap-1.5 rounded-xl bg-[#141413] py-0.5 align-baseline text-white shadow-md will-change-transform sm:mx-1.5 sm:gap-2 sm:rounded-2xl sm:py-1"
        style={{
          opacity,
          scale: pillScale,
          paddingLeft: pillPadX,
          paddingRight: pillPadX,
        }}
      >
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D96B27] sm:h-2 sm:w-2" />
        <span>{seg.text}</span>
      </motion.span>
    )
  }

  return (
    <motion.span className="mr-1.5 inline-block sm:mr-2.5" style={{ opacity }}>
      {seg.text}
    </motion.span>
  )
}

function ScrollBarItem({ bar, graphProgress, ripplePhase }) {
  const waveStart = (bar.index / BAR_COUNT) * 0.55
  const waveEnd = Math.min(1, waveStart + 0.42)
  const scrollScaleY = useTransform(graphProgress, [waveStart, waveEnd], [0.06, 1])

  return (
    <div className="flex h-full flex-1 items-end">
      <motion.div
        className={`w-full origin-bottom rounded-t-md will-change-transform ${
          bar.inSweetSpot
            ? 'bg-[#D96B27] shadow-[0_0_16px_rgba(217,107,39,0.28)]'
            : 'bg-[#E5E0D5]'
        }`}
        style={{ scaleY: scrollScaleY }}
        animate={{
          height: `${bar.heightPct + ripplePhase}%`,
        }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      />
    </div>
  )
}

function PortalDeckCard({
  card,
  idx,
  portalsProgress,
  onNavigateTab,
  prefersReducedMotion,
}) {
  const [hovered, setHovered] = useState(false)

  const pathLength = useTransform(portalsProgress, [0.05, 0.55], [0, 1])
  const dotX = useTransform(portalsProgress, [0.05, 0.55], [18, 134])
  const dotY = useTransform(portalsProgress, [0.05, 0.55], [56, 22])
  const layerGap = useTransform(portalsProgress, [0.05, 0.55], [2, 7])

  return (
    <motion.button
      type="button"
      onClick={() => onNavigateTab(card.id)}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={prefersReducedMotion ? undefined : { y: -6 }}
      transition={{
        opacity: { duration: 0.45, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] },
        y: { duration: 0.45, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] },
      }}
      className={`group flex h-full flex-col justify-between rounded-[22px] border bg-white p-4 text-left transition-[box-shadow,border-color] duration-300 cursor-pointer will-change-transform sm:p-5 ${
        hovered
          ? 'border-[#D96B27] shadow-[0_14px_34px_rgba(217,107,39,0.16)]'
          : 'border-[#E8E3D9] shadow-[0_4px_16px_rgba(20,20,19,0.04)]'
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="font-mono-label text-[10px] font-semibold uppercase tracking-wider text-[#7A756C]">
            {card.num} / {card.tabName}
          </span>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 font-mono-label text-[10px] font-semibold transition-all duration-300 sm:px-2.5 ${
              hovered
                ? 'translate-x-0 bg-[#D96B27] text-white opacity-100'
                : 'bg-[#F6F4EF] text-[#7A756C] opacity-90 sm:translate-x-1 sm:opacity-75'
            }`}
          >
            Open Tab →
          </span>
        </div>

        {/* Live Animated Preview Box */}
        <div className="mt-4 flex h-32 items-center justify-center rounded-2xl bg-[#F6F4EF] p-4">
          {card.id === 'studio' && (
            <svg viewBox="0 0 180 76" className="h-full w-full overflow-visible">
              <motion.path
                d="M10,56 C55,56 75,20 170,18"
                fill="none"
                stroke="#D96B27"
                strokeWidth="3"
                strokeLinecap="round"
                style={{ pathLength }}
              />
              <motion.circle
                cx={dotX}
                cy={dotY}
                r="6"
                fill="#141413"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            </svg>
          )}

          {card.id === 'comps' && (
            <div className="flex items-center gap-1.5 xl:gap-2">
              {[0, 1, 2, 3, 4].map((hIdx) => {
                const start = 0.08 + hIdx * 0.1
                const end = Math.min(1, start + 0.35)
                return (
                  <HouseBounceIcon
                    key={hIdx}
                    progress={portalsProgress}
                    start={start}
                    end={end}
                  />
                )
              })}
            </div>
          )}

          {card.id === 'market' && (
            <div className="flex w-28 flex-col items-center">
              {[
                { color: 'bg-[#D5CFC3]', w: 'w-20' },
                { color: 'bg-[#E9A686]', w: 'w-24' },
                { color: 'bg-[#D96B27]', w: 'w-28' },
                { color: 'bg-[#141413]', w: 'w-24' },
              ].map((layer, lIdx) => (
                <motion.div
                  key={lIdx}
                  className={`h-3.5 rounded-full ${layer.color} ${layer.w}`}
                  style={{ marginTop: lIdx === 0 ? 0 : layerGap }}
                />
              ))}
            </div>
          )}

          {card.id === 'validation' && (
            <svg viewBox="0 0 90 90" className="h-24 w-24">
              <circle
                cx="45"
                cy="45"
                r="32"
                fill="none"
                stroke="#E5E0D5"
                strokeWidth="6"
              />
              <motion.circle
                cx="45"
                cy="45"
                r="32"
                fill="none"
                stroke="#D96B27"
                strokeWidth="6"
                strokeLinecap="round"
                transform="rotate(-90 45 45)"
                style={{ pathLength }}
              />
              <circle cx="45" cy="45" r="7" fill="#141413" />
            </svg>
          )}
        </div>
      </div>

      <div className="mt-4">
        <h3 className="font-serif-display text-2xl leading-snug text-[#141413]">
          {card.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[#6B675E]">
          {card.caption}
        </p>
      </div>
    </motion.button>
  )
}

function HouseBounceIcon({ progress, start, end }) {
  const opacity = useTransform(progress, [start, end], [0.2, 1])
  const y = useTransform(progress, [start, end], [16, 0])
  const scale = useTransform(progress, [start, end], [0.72, 1])

  return (
    <motion.span
      style={{ opacity, y, scale }}
      className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#D96B27] text-white shadow-xs will-change-transform sm:h-7 sm:w-7 sm:rounded-xl xl:h-8 xl:w-8"
    >
      <Home className="h-3.5 w-3.5 xl:h-4 xl:w-4" />
    </motion.span>
  )
}

export default function LandingPage({ onNavigateTab }) {
  const lenisRef = useRef(null)
  const isMobile = useMediaQuery('(max-width: 767px)')
  const hasFinePointer = useMediaQuery('(pointer: fine)')
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const disableComplexMotion = isMobile || prefersReducedMotion

  // Lenis inertial smooth scrolling
  useEffect(() => {
    if (prefersReducedMotion) return
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    })
    lenisRef.current = lenis

    let rafId = null
    function raf(time) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      if (rafId != null) cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [prefersReducedMotion])

  // Global scroll + velocity
  const { scrollY } = useScroll()
  const smoothScrollY = useSpring(scrollY, { stiffness: 180, damping: 28 })
  const scrollVelocity = useVelocity(scrollY)
  const smoothVelocity = useSpring(scrollVelocity, { stiffness: 200, damping: 30 })
  const velocitySkew = useTransform(
    smoothVelocity,
    [-2000, 0, 2000],
    disableComplexMotion ? [0, 0, 0] : [-2.5, 0, 2.5]
  )

  // Cursor 3D tilt values (desktop fine pointer only)
  const cursorX = useMotionValue(0)
  const cursorY = useMotionValue(0)
  const tiltX = useSpring(
    useTransform(cursorY, [-1, 1], hasFinePointer && !prefersReducedMotion ? [6, -6] : [0, 0]),
    { stiffness: 220, damping: 24 }
  )
  const tiltY = useSpring(
    useTransform(cursorX, [-1, 1], hasFinePointer && !prefersReducedMotion ? [-7, 7] : [0, 0]),
    { stiffness: 220, damping: 24 }
  )

  useEffect(() => {
    if (!hasFinePointer || prefersReducedMotion) {
      cursorX.set(0)
      cursorY.set(0)
      return
    }
    const onMove = (e) => {
      cursorX.set((e.clientX / Math.max(1, window.innerWidth)) * 2 - 1)
      cursorY.set((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1)
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [cursorX, cursorY, hasFinePointer, prefersReducedMotion])

  // Hero split glide & card parallax scatter (disabled on mobile to avoid horizontal clip/shift)
  const line1X = useTransform(smoothScrollY, [0, 520], [0, disableComplexMotion ? 0 : -64])
  const line2X = useTransform(smoothScrollY, [0, 520], [0, disableComplexMotion ? 0 : 64])
  const card1X = useTransform(smoothScrollY, [0, 520], [0, disableComplexMotion ? 0 : -40])
  const card1Y = useTransform(smoothScrollY, [0, 520], [0, disableComplexMotion ? 0 : -24])
  const card2Y = useTransform(smoothScrollY, [0, 520], [0, disableComplexMotion ? 0 : 28])
  const card3X = useTransform(smoothScrollY, [0, 520], [0, disableComplexMotion ? 0 : 40])
  const card3Y = useTransform(smoothScrollY, [0, 520], [0, disableComplexMotion ? 0 : 20])

  // Section scroll-scrubbed targets
  const statementRef = useRef(null)
  const graphRef = useRef(null)
  const portalsRef = useRef(null)
  const ctaRef = useRef(null)

  const { scrollYProgress: statementProgress } = useScroll({
    target: statementRef,
    offset: ['start 0.92', 'start 0.24'],
  })
  const { scrollYProgress: graphProgress } = useScroll({
    target: graphRef,
    offset: ['start 0.92', 'start 0.35'],
  })
  const { scrollYProgress: portalsProgress } = useScroll({
    target: portalsRef,
    offset: ['start 0.92', 'start 0.28'],
  })
  const { scrollYProgress: ctaProgress } = useScroll({
    target: ctaRef,
    offset: ['start 0.95', 'start 0.35'],
  })

  // Section 5 CTA expand & Curtain footer parallax
  const ctaScale = useTransform(ctaProgress, [0, 1], [0.86, 1])
  const ctaRadius = useTransform(ctaProgress, [0, 1], [36, 26])
  const footerY = useTransform(ctaProgress, [0, 1], [-32, 0])
  const footerOpacity = useTransform(ctaProgress, [0, 1], [0.45, 1])

  // Interactive bar graph state & spring ripple pulse
  const [activeToggle, setActiveToggle] = useState('balcony')
  const [rippleTick, setRippleTick] = useState(0)

  const activeConfig = useMemo(
    () => GRAPH_TOGGLES.find((t) => t.id === activeToggle) || GRAPH_TOGGLES[0],
    [activeToggle]
  )

  useEffect(() => {
    setRippleTick((t) => t + 1)
  }, [activeToggle])

  const peakIndex = 17 + activeConfig.shift
  const pinPercent = `${((peakIndex + 0.5) / BAR_COUNT) * 100}%`

  const bars = useMemo(() => {
    return Array.from({ length: BAR_COUNT }, (_, i) => {
      const dist = Math.abs(i - peakIndex)
      const bell = Math.exp(-(dist * dist) / 19)
      const heightPct = Math.max(14, Math.min(94, 16 + bell * (64 + activeConfig.boost * 0.45)))
      const inSweetSpot = dist <= 3.1
      const ripple = rippleTick > 0 ? Math.cos(dist * 0.6) * 2.5 : 0
      return { index: i, heightPct, inSweetSpot, ripple }
    })
  }, [peakIndex, activeConfig.boost, rippleTick])

  // Magnetic CTA button spring values
  const magBtnRef = useRef(null)
  const rawMagX = useMotionValue(0)
  const rawMagY = useMotionValue(0)
  const magX = useSpring(rawMagX, { stiffness: 260, damping: 18 })
  const magY = useSpring(rawMagY, { stiffness: 260, damping: 18 })

  const handleMagneticMove = (e) => {
    if (!hasFinePointer || prefersReducedMotion) return
    const el = magBtnRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    rawMagX.set((e.clientX - (rect.left + rect.width / 2)) * 0.25)
    rawMagY.set((e.clientY - (rect.top + rect.height / 2)) * 0.28)
  }

  const handleMagneticLeave = () => {
    rawMagX.set(0)
    rawMagY.set(0)
  }

  const scrollToHowItWorks = () => {
    if (lenisRef.current && portalsRef.current) {
      lenisRef.current.scrollTo(portalsRef.current, { offset: -72 })
    } else {
      portalsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="bg-[#F6F4EF] text-[#141413]">
      {/* B. HERO SECTION */}
      <section className="relative mx-auto max-w-[1320px] px-4 pt-9 pb-14 sm:px-6 sm:pt-16 sm:pb-24 lg:pb-28">
        <div className="relative mx-auto max-w-4xl text-center">
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-[#E8E3D9] bg-white px-3.5 py-1.5 font-mono-label text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D96B27] shadow-xs"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#D96B27]" />
            <span>SMART AIRBNB PRICING</span>
          </motion.div>

          {/* Big Serif Headline: Masked upward reveal on load + split left/right scroll glide */}
          <h1 className="mt-5 font-serif-display text-[2.6rem] leading-[1.02] tracking-tight text-[#141413] sm:mt-6 sm:text-6xl md:text-7xl lg:text-[5.25rem] lg:leading-[0.98]">
            <span className="block overflow-hidden pb-1">
              <motion.span
                initial={{ y: '105%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
                style={{ x: line1X }}
                className="block will-change-transform"
              >
                Know the <span className="italic text-[#D96B27]">right price</span>
              </motion.span>
            </span>
            <span className="block overflow-hidden pt-1">
              <motion.span
                initial={{ y: '105%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.78, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                style={{ x: line2X }}
                className="block will-change-transform"
              >
                for every night.
              </motion.span>
            </span>
          </h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#5C5953] sm:mt-6 sm:text-lg"
          >
            Stop guessing what to charge. See what nearby stays earn and price your place with confidence.
          </motion.p>

          {/* Hero Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 flex flex-col items-center justify-center gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-3.5"
          >
            <button
              type="button"
              onClick={() => onNavigateTab('studio')}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D96B27] px-7 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#D96B27]/20 transition hover:bg-[#c55d1f] cursor-pointer sm:w-auto"
            >
              <span>Open Pricing Studio</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={scrollToHowItWorks}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#E0DAD0] bg-white px-7 py-3.5 text-sm font-semibold text-[#141413] shadow-xs transition hover:border-[#141413] cursor-pointer sm:w-auto"
            >
              <span>See How It Works</span>
            </button>
          </motion.div>
        </div>

        {/* 3 Clean Floating Cards (Parallax Scatter + 3D Cursor Tilt + Velocity Skew) */}
        <motion.div
          style={{ skewY: velocitySkew }}
          className="mt-10 grid grid-cols-1 gap-3.5 sm:mt-12 sm:gap-4 md:grid-cols-3 lg:mt-14"
        >
          {/* Card 1: Nearby Demand */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            style={{
              x: card1X,
              y: card1Y,
              rotateX: tiltX,
              rotateY: tiltY,
              transformPerspective: 900,
            }}
            className="rounded-[20px] border border-[#E8E3D9] bg-white p-5 shadow-[0_8px_24px_rgba(20,20,19,0.05)] will-change-transform"
          >
            <div className="flex items-center justify-between font-mono-label text-[10px] uppercase tracking-wider text-[#7A756C]">
              <span>Nearby Demand</span>
              <span className="h-2 w-2 rounded-full bg-[#D96B27]" />
            </div>
            <div className="mt-2.5 font-serif-display text-2xl text-[#141413] lg:text-3xl">
              High this weekend
            </div>
            <div className="mt-2 font-mono-label text-[11px] text-[#6B675E]">
              Bookings up across local listings
            </div>
          </motion.div>

          {/* Card 2: Suggested Rate */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.38 }}
            style={{
              y: card2Y,
              rotateX: tiltX,
              rotateY: tiltY,
              transformPerspective: 900,
            }}
            className="rounded-[20px] border border-[#E8E3D9] bg-white p-5 shadow-[0_8px_24px_rgba(20,20,19,0.05)] will-change-transform"
          >
            <div className="flex items-center justify-between font-mono-label text-[10px] uppercase tracking-wider text-[#7A756C]">
              <span>Suggested Rate</span>
              <Sparkles className="h-3.5 w-3.5 text-[#D96B27]" />
            </div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span className="font-sans text-3xl font-bold tracking-tight text-[#D96B27]">
                $240
              </span>
              <span className="font-mono-label text-xs text-[#7A756C]">/ night</span>
            </div>
            <div className="mt-2 font-mono-label text-[11px] text-[#6B675E]">
              Matched to similar homes nearby
            </div>
          </motion.div>

          {/* Card 3: Bottom-right Dark Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.46 }}
            style={{
              x: card3X,
              y: card3Y,
              rotateX: tiltX,
              rotateY: tiltY,
              transformPerspective: 900,
            }}
            className="rounded-[20px] bg-[#141413] p-5 text-[#F6F4EF] shadow-[0_12px_30px_rgba(20,20,19,0.16)] will-change-transform"
          >
            <div className="flex items-center justify-between font-mono-label text-[10px] uppercase tracking-wider text-[#A8A39B]">
              <span>Live Local Data</span>
              <span className="rounded bg-[#D96B27] px-1.5 py-0.5 text-[9px] font-semibold text-white">
                REAL
              </span>
            </div>
            <div className="mt-2.5 font-serif-display text-2xl leading-snug text-white">
              Updated live from real local listings
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* C. SECTION 2: FLOWING INK STATEMENT */}
      <section
        ref={statementRef}
        className="mx-auto max-w-[1320px] border-t border-[#E8E3D9] px-4 py-14 sm:px-6 sm:py-24 lg:py-28"
      >
        <div className="font-mono-label text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D96B27]">
          01 / WHY ESTIANCE
        </div>

        <p
          className="mt-4 max-w-5xl font-serif-display text-[1.8rem] leading-[1.34] tracking-tight sm:mt-5 sm:text-5xl sm:leading-[1.22] lg:text-[3.65rem]"
          data-testid="flowing-statement"
        >
          {STATEMENT_SEGMENTS.map((seg, idx) => (
            <StatementSegment
              key={idx}
              seg={seg}
              idx={idx}
              total={STATEMENT_SEGMENTS.length}
              progress={statementProgress}
              isMobile={isMobile}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </p>

        {/* 3 Reimagined Tactile Signal Pillar Cards */}
        <div className="mt-10 grid grid-cols-1 gap-3.5 sm:mt-14 md:grid-cols-3 md:gap-4">
          {/* Pillar 01: Your Home */}
          <div className="flex flex-col justify-between rounded-[20px] border border-[#E8E3D9] bg-white p-5 shadow-[0_4px_16px_rgba(20,20,19,0.03)] transition hover:border-[#D96B27]/50">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono-label text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D96B27]">
                  01 / YOUR HOME
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FAF8F4] text-[#141413]">
                  <Home className="h-3.5 w-3.5 text-[#D96B27]" />
                </span>
              </div>
              <h3 className="mt-2.5 font-serif-display text-2xl text-[#141413]">
                Space &amp; Layout
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[#5C5953]">
                Size, rooms, and layout compared with similar places.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#EFECE5] pt-3.5 font-mono-label text-[10px] text-[#5C5953]">
              <span className="rounded-md bg-[#F6F4EF] px-2 py-1">Entire Home</span>
              <span className="rounded-md bg-[#F6F4EF] px-2 py-1">2 Guests</span>
              <span className="rounded-md bg-[#F6F4EF] px-2 py-1">1BR · 1BA</span>
            </div>
          </div>

          {/* Pillar 02: Your Amenities */}
          <div className="flex flex-col justify-between rounded-[20px] border border-[#E8E3D9] bg-white p-5 shadow-[0_4px_16px_rgba(20,20,19,0.03)] transition hover:border-[#D96B27]/50">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono-label text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D96B27]">
                  02 / YOUR AMENITIES
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FDF3EE] text-[#D96B27]">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
              </div>
              <h3 className="mt-2.5 font-serif-display text-2xl text-[#141413]">
                Real Feature Lift
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[#5C5953]">
                See which features actually let you charge more.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#EFECE5] pt-3.5 font-mono-label text-[10px]">
              <span className="rounded-md bg-[#FDF3EE] px-2 py-1 font-semibold text-[#D96B27]">
                Washer +$16
              </span>
              <span className="rounded-md bg-[#FDF3EE] px-2 py-1 font-semibold text-[#D96B27]">
                Balcony +$14
              </span>
              <span className="rounded-md bg-[#F6F4EF] px-2 py-1 text-[#5C5953]">
                Workspace +$9
              </span>
            </div>
          </div>

          {/* Pillar 03: Your Area */}
          <div className="flex flex-col justify-between rounded-[20px] bg-[#141413] p-5 text-[#F6F4EF] shadow-[0_10px_24px_rgba(20,20,19,0.12)]">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono-label text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D96B27]">
                  03 / YOUR AREA
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[#D96B27]">
                  <MapPin className="h-3.5 w-3.5" />
                </span>
              </div>
              <h3 className="mt-2.5 font-serif-display text-2xl text-white">
                Local Neighbors
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[#C9C2B6]">
                Always matched with real stays in your neighborhood.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5 font-mono-label text-[10px] text-[#A8A39B]">
              <span>Haversine ≤ 2.0 km</span>
              <span className="rounded-full bg-[#D96B27] px-2 py-0.5 text-[9px] font-semibold text-white">
                0% HOST SPAM
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* D. SECTION 3: INTERACTIVE BAR GRAPH */}
      <section
        ref={graphRef}
        className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 sm:py-16"
      >
        <div className="flex flex-col justify-between gap-4 pb-6 lg:flex-row lg:items-end">
          <div>
            <div className="font-mono-label text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D96B27]">
              02 / INTERACTIVE PREVIEW
            </div>
            <h2 className="mt-1.5 font-serif-display text-3xl leading-tight text-[#141413] sm:text-4xl lg:text-5xl">
              Change one thing. Watch the price shift.
            </h2>
          </div>

          <div className="max-w-md">
            <p className="text-sm leading-relaxed text-[#5C5953]">
              Click any feature below to see how it moves your nightly rate, or jump straight into the full simulator.
            </p>
            <button
              type="button"
              onClick={() => onNavigateTab('studio')}
              className="mt-2 inline-flex items-center gap-1.5 font-mono-label text-xs font-semibold text-[#D96B27] transition hover:underline cursor-pointer"
            >
              <span>Try with your own listing →</span>
            </button>
          </div>
        </div>

        {/* Interactive Graph Card */}
        <div className="rounded-[22px] border border-[#E8E3D9] bg-white p-4 shadow-[0_6px_24px_rgba(20,20,19,0.04)] sm:rounded-[26px] sm:p-8">
          {/* Clean Live Feature + Price Readout Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE5] pb-4">
            <div>
              <div className="font-mono-label text-[10px] uppercase tracking-wider text-[#7A756C]">
                Selected Feature
              </div>
              <div className="mt-0.5 flex items-center gap-2">
                <span className="font-serif-display text-2xl text-[#141413] sm:text-3xl">
                  {activeConfig.label}
                </span>
                <span className="rounded-full bg-[#FDF3EE] px-2 py-0.5 font-mono-label text-[10px] font-semibold text-[#D96B27]">
                  +${activeConfig.boost}/nt
                </span>
              </div>
            </div>

            <div className="text-right">
              <div className="font-mono-label text-[10px] uppercase tracking-wider text-[#7A756C]">
                Estimated Rate
              </div>
              <div className="mt-0.5 font-sans text-2xl font-bold tracking-tight text-[#141413] sm:text-3xl">
                <span className="text-[#D96B27]">${activeConfig.price}</span>
                <span className="ml-1 font-mono-label text-xs font-normal text-[#7A756C]">
                  / night
                </span>
              </div>
            </div>
          </div>

          {/* Uncluttered Single-Rail Segmented Selector (Swipeable on Phone, Centered Dock on Tablet/Desktop) */}
          <div className="mt-4">
            <div
              className="no-scrollbar flex items-center gap-1.5 overflow-x-auto rounded-2xl bg-[#F6F4EF] p-1.5 snap-x sm:inline-flex sm:flex-wrap sm:rounded-full"
              role="tablist"
              aria-label="Preview feature toggles"
            >
              {GRAPH_TOGGLES.map((item) => {
                const active = activeToggle === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveToggle(item.id)}
                    className={`shrink-0 snap-start whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer sm:rounded-full sm:px-4 ${
                      active
                        ? 'bg-[#D96B27] text-white shadow-sm'
                        : 'text-[#5C5953] hover:bg-white hover:text-[#141413]'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 36-Bar Wave Chart with Gliding Orange Pin */}
          <div className="relative mt-8 pt-9 sm:mt-12 sm:pt-10">
            <motion.div
              className="pointer-events-none absolute top-0 z-10 -translate-x-1/2"
              animate={{ left: pinPercent }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              data-testid="graph-sweetspot-pin"
            >
              <div className="flex flex-col items-center">
                <div className="rounded-full bg-[#141413] px-2.5 py-0.5 font-mono-label text-[11px] font-semibold text-white shadow-sm">
                  ${activeConfig.price}
                </div>
                <div className="mt-1 h-2.5 w-2.5 rounded-full bg-[#D96B27] ring-4 ring-[#D96B27]/20" />
              </div>
            </motion.div>

            {/* Bars Container */}
            <div className="flex h-36 items-end gap-[3px] sm:h-48 sm:gap-1.5" data-testid="scroll-bar-graph">
              {bars.map((bar) => (
                <ScrollBarItem
                  key={bar.index}
                  bar={bar}
                  graphProgress={graphProgress}
                  ripplePhase={bar.ripple}
                />
              ))}
            </div>

            {/* Bottom Axis Labels */}
            <div className="mt-4 flex items-center justify-between border-t border-[#EFECE5] pt-3 font-mono-label text-[11px] font-semibold uppercase tracking-wider">
              <span className="text-[#7A756C]">Too Low</span>
              <span className="text-[#D96B27]">Sweet Spot</span>
              <span className="text-[#7A756C]">Too High</span>
            </div>
          </div>
        </div>
      </section>

      {/* E. SECTION 4: INTERACTIVE 4-TAB PORTAL DECK */}
      <section
        ref={portalsRef}
        className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 sm:py-20 lg:py-24"
      >
        <div className="flex flex-col justify-between gap-3 pb-7 sm:flex-row sm:items-end sm:gap-4 sm:pb-8">
          <div>
            <div className="font-mono-label text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D96B27]">
              03 / EXPLORE THE PLATFORM
            </div>
            <h2 className="mt-1.5 font-serif-display text-3xl leading-tight text-[#141413] sm:text-4xl lg:text-5xl">
              Explore every tool inside Estiance.
            </h2>
          </div>
          <span className="font-mono-label text-xs text-[#6B675E]">
            Tap any card to open that view directly
          </span>
        </div>

        {/* 4-Card Deck aligned level across all viewports */}
        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-4">
          {PORTAL_CARDS.map((card, idx) => (
            <PortalDeckCard
              key={card.id}
              card={card}
              idx={idx}
              portalsProgress={portalsProgress}
              onNavigateTab={onNavigateTab}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </section>

      {/* F. SECTION 5: EXPANDING DARK CTA BOX & CURTAIN-REVEAL FOOTER */}
      <section ref={ctaRef} className="relative z-10 mx-auto max-w-[1320px] px-4 pt-4 pb-8 sm:px-6 sm:pt-6">
        <motion.div
          style={{
            scale: prefersReducedMotion ? 1 : ctaScale,
            borderRadius: ctaRadius,
          }}
          className="mx-auto bg-[#141413] px-5 py-12 text-center text-[#F6F4EF] shadow-[0_20px_60px_rgba(20,20,19,0.22)] will-change-transform sm:px-12 sm:py-20"
        >
          <div className="font-mono-label text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D96B27]">
            GET STARTED
          </div>
          <h2 className="mx-auto mt-3 max-w-2xl font-serif-display text-3xl leading-[1.08] text-white sm:text-5xl lg:text-6xl">
            Ready to see what your place is worth?
          </h2>

          {/* Magnetic Cursor Pull CTA Button */}
          <div className="mt-7 flex justify-center sm:mt-8">
            <motion.button
              ref={magBtnRef}
              type="button"
              onClick={() => onNavigateTab('studio')}
              onMouseMove={handleMagneticMove}
              onMouseLeave={handleMagneticLeave}
              style={{ x: magX, y: magY }}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#D96B27] px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-[#D96B27]/30 transition-colors hover:bg-[#c55d1f] cursor-pointer will-change-transform sm:w-auto"
            >
              <span>Open Pricing Studio →</span>
            </motion.button>
          </div>

          {/* Quick Tab Links */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 font-mono-label text-xs text-[#A8A39B]">
            <button
              type="button"
              onClick={() => onNavigateTab('comps')}
              className="transition hover:text-white cursor-pointer"
            >
              Comps Dossier
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => onNavigateTab('market')}
              className="transition hover:text-white cursor-pointer"
            >
              Market Analytics
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => onNavigateTab('validation')}
              className="transition hover:text-white cursor-pointer"
            >
              Model Validation
            </button>
          </div>
        </motion.div>
      </section>

      {/* Curtain-Reveal Minimal Footer */}
      <motion.footer
        style={{ y: footerY, opacity: footerOpacity }}
        className="mx-auto max-w-[1320px] px-4 pt-4 pb-6 sm:px-6 sm:pb-8 will-change-transform"
      >
        <div className="flex flex-col items-start justify-between gap-6 border-t border-[#E8E3D9] pt-8 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#141413] font-serif-display text-sm font-semibold text-white">
                e
              </span>
              <span className="font-mono-label text-xs font-semibold tracking-[0.16em] text-[#141413]">
                ESTIANCE
              </span>
            </div>
            <p className="mt-2 text-sm text-[#5C5953]">Smart nightly pricing made simple.</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 font-mono-label text-xs text-[#5C5953]">
            {PORTAL_CARDS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onNavigateTab(c.id)}
                className="transition hover:text-[#D96B27] cursor-pointer"
              >
                {c.tabName}
              </button>
            ))}
          </div>
        </div>

        {/* Big Faded Editorial Watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-6 select-none overflow-hidden text-center sm:mt-8"
        >
          <span className="block bg-gradient-to-b from-[#141413]/[0.1] via-[#141413]/[0.05] to-transparent bg-clip-text font-serif-display text-[19vw] leading-[0.82] tracking-[0.06em] text-transparent sm:text-[15vw] lg:text-[12.25rem]">
            ESTIANCE
          </span>
        </div>
      </motion.footer>
    </div>
  )
}
