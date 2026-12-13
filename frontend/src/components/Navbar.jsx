import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, Home, Menu, X } from 'lucide-react'
import { useMediaQuery } from '../hooks/useMediaQuery'

const TABS = [
  { id: 'studio', label: 'Pricing Studio', hint: 'Nightly rate simulator' },
  { id: 'comps', label: 'Comps Dossier', hint: 'Host-deduped neighbors' },
  { id: 'market', label: 'Market Analytics', hint: 'Submarket trends & quantiles' },
  { id: 'validation', label: 'Model Validation', hint: 'CV leaderboard & leakage audit' },
]

export default function Navbar({ activeView, onSelectView }) {
  const isLanding = activeView === 'landing'
  const isMobile = useMediaQuery('(max-width: 767px)')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const headerRef = useRef(null)

  const { scrollY, scrollYProgress } = useScroll()
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  })
  const smoothScrollY = useSpring(scrollY, { stiffness: 200, damping: 28 })

  const landingMaxWidth = useTransform(smoothScrollY, [0, 180], [1320, 1080])
  const landingPadY = useTransform(smoothScrollY, [0, 180], [11, 8])
  const landingPadX = useTransform(smoothScrollY, [0, 180], [20, 14])

  // Close mobile menu when view changes or user clicks outside / presses Escape
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [activeView])

  useEffect(() => {
    if (!mobileMenuOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }
    const onPointerDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [mobileMenuOpen])

  const activeTabObj = TABS.find((t) => t.id === activeView)

  const handleMobileSelect = (viewId) => {
    setMobileMenuOpen(false)
    onSelectView(viewId)
  }

  return (
    <header ref={headerRef} className="sticky top-2.5 z-50 mx-auto px-3 sm:top-3 sm:px-6">
      <motion.div
        className="relative mx-auto overflow-hidden rounded-full bg-[#141413]/95 text-[#F6F4EF] backdrop-blur-md shadow-[0_12px_32px_rgba(20,20,19,0.16)]"
        style={{
          maxWidth: isLanding && !isMobile ? landingMaxWidth : 1320,
          paddingTop: isMobile ? 8 : isLanding ? landingPadY : 10,
          paddingBottom: isMobile ? 8 : isLanding ? landingPadY : 10,
          paddingLeft: isMobile ? 12 : isLanding ? landingPadX : 18,
          paddingRight: isMobile ? 12 : isLanding ? landingPadX : 18,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          {/* Brand Logo -> Returns to Landing Page */}
          <button
            type="button"
            onClick={() => handleMobileSelect('landing')}
            className="flex shrink-0 items-center gap-2 rounded-full pr-1.5 text-left transition hover:opacity-85 cursor-pointer sm:gap-2.5 sm:pr-2"
            aria-label="Return to Estiance home"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white font-serif-display text-lg font-semibold leading-none text-[#141413]">
              e
            </span>
            <span className="font-mono-label text-[11px] font-semibold tracking-[0.16em] text-white sm:text-xs">
              ESTIANCE
            </span>
          </button>

          {/* Desktop & Tablet Tabs (md+) */}
          <nav
            className="relative hidden items-center gap-0.5 md:flex lg:gap-1"
            aria-label="Primary sections"
          >
            {TABS.map((tab) => {
              const active = activeView === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectView(tab.id)}
                  className={`relative z-10 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer lg:px-3.5 lg:text-xs ${
                    active ? 'text-white' : 'text-[#A8A39B] hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-full bg-[#D96B27] shadow-sm"
                    />
                  )}
                  {tab.label}
                </button>
              )
            })}
          </nav>

          {/* Desktop CTA Pill (md+) */}
          <button
            type="button"
            onClick={() => onSelectView('studio')}
            className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#D96B27] px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-[#c55d1f] cursor-pointer md:inline-flex lg:px-4 lg:text-xs"
          >
            <span>Launch Studio</span>
          </button>

          {/* Mobile Controls (< md) */}
          <div className="flex items-center gap-1.5 md:hidden">
            {activeTabObj ? (
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="inline-flex max-w-[148px] items-center gap-1.5 truncate rounded-full bg-white/10 px-3 py-1.5 font-mono-label text-[10px] font-semibold uppercase tracking-wider text-white"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D96B27]" />
                <span className="truncate">{activeTabObj.label}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleMobileSelect('studio')}
                className="inline-flex items-center gap-1 rounded-full bg-[#D96B27] px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-[#c55d1f] cursor-pointer"
              >
                <span>Launch Studio</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/15 cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Thin terracotta scroll-progress bar along bottom edge */}
        {isLanding && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute right-5 bottom-0 left-5 h-[2px] origin-left rounded-full bg-[#D96B27] sm:right-6 sm:left-6"
            style={{ scaleX: smoothProgress }}
          />
        )}
      </motion.div>

      {/* Mobile Dropdown Navigation Drawer (< md) - floats over page content */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              aria-hidden="true"
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 -z-10 bg-[#141413]/20 backdrop-blur-[1px] md:hidden"
            />
            <motion.nav
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Mobile navigation"
              className="absolute inset-x-3 top-full z-50 mt-2 mx-auto max-w-[1320px] rounded-[22px] border border-white/10 bg-[#141413]/98 p-2.5 text-[#F6F4EF] shadow-[0_18px_40px_rgba(20,20,19,0.32)] backdrop-blur-md sm:inset-x-6 md:hidden"
            >
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => handleMobileSelect('landing')}
                  className={`flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-left transition cursor-pointer ${
                    isLanding
                      ? 'bg-[#D96B27] text-white'
                      : 'text-[#E8E3D9] hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Home className="h-4 w-4 shrink-0" />
                    <span className="text-sm font-semibold">Overview</span>
                  </span>
                  <span
                    className={`font-mono-label text-[10px] uppercase tracking-wider ${
                      isLanding ? 'text-white/90' : 'text-[#A8A39B]'
                    }`}
                  >
                    Home
                  </span>
                </button>

                {TABS.map((tab) => {
                  const active = activeView === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleMobileSelect(tab.id)}
                      className={`flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-left transition cursor-pointer ${
                        active
                          ? 'bg-[#D96B27] text-white'
                          : 'text-[#E8E3D9] hover:bg-white/10'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold">{tab.label}</div>
                        <div
                          className={`text-[11px] ${
                            active ? 'text-white/85' : 'text-[#A8A39B]'
                          }`}
                        >
                          {tab.hint}
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 opacity-80" />
                    </button>
                  )
                })}
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  )
}
