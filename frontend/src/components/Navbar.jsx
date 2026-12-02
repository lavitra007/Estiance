import { motion, useScroll, useSpring, useTransform } from 'framer-motion'

const TABS = [
  { id: 'studio', label: 'Pricing Studio' },
  { id: 'comps', label: 'Comps Dossier' },
  { id: 'market', label: 'Market Analytics' },
  { id: 'validation', label: 'Model Validation' },
]

export default function Navbar({ activeView, onSelectView }) {
  const isLanding = activeView === 'landing'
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

  return (
    <header className="sticky top-3 z-50 mx-auto px-4 sm:px-6">
      <motion.div
        className="relative mx-auto overflow-hidden rounded-full bg-[#141413]/95 text-[#F6F4EF] backdrop-blur-md shadow-[0_12px_32px_rgba(20,20,19,0.16)]"
        style={{
          maxWidth: isLanding ? landingMaxWidth : 1320,
          paddingTop: isLanding ? landingPadY : 10,
          paddingBottom: isLanding ? landingPadY : 10,
          paddingLeft: isLanding ? landingPadX : 18,
          paddingRight: isLanding ? landingPadX : 18,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Brand Logo -> Returns to Landing Page */}
          <button
            type="button"
            onClick={() => onSelectView('landing')}
            className="flex items-center gap-2.5 rounded-full pr-2 text-left transition hover:opacity-85 cursor-pointer"
            aria-label="Return to Estiance home"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white font-serif-display text-lg font-semibold leading-none text-[#141413]">
              e
            </span>
            <span className="font-mono-label text-xs font-semibold tracking-[0.16em] text-white">
              ESTIANCE
            </span>
          </button>

          {/* 4 App Tabs with Framer Motion layoutId shared-element pill */}
          <nav
            className="relative flex items-center gap-1 overflow-x-auto"
            aria-label="Primary sections"
          >
            {TABS.map((tab) => {
              const active = activeView === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectView(tab.id)}
                  className={`relative z-10 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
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

          {/* Launch Studio Terracotta CTA Pill */}
          <button
            type="button"
            onClick={() => onSelectView('studio')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#D96B27] px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#c55d1f] cursor-pointer"
          >
            <span>Launch Studio</span>
          </button>
        </div>

        {/* Thin terracotta scroll-progress bar along bottom edge */}
        {isLanding && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute right-6 bottom-0 left-6 h-[2px] origin-left rounded-full bg-[#D96B27]"
            style={{ scaleX: smoothProgress }}
          />
        )}
      </motion.div>
    </header>
  )
}
