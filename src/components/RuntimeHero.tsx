import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AlertTriangle, ArrowDown, Check, HelpCircle, Sparkles } from 'lucide-react'
import { HeroGridGlow } from './HeroGridGlow'

interface RuntimeHeroProps {
  savedCount: number
  onScrollTo: (sectionId: string) => void
  onOpenHistory: () => void
  onQuickTryClassic: () => void
}

interface StatItem {
  glyph: string
  target: number
  suffix: string
  decimals: number
  label: string
  delay: string
}

const HERO_STATS: StatItem[] = [
  { glyph: '<', target: 4, suffix: ' Layers', decimals: 0, label: 'Deterministic Guardrail', delay: '0.50s' },
  { glyph: '%', target: 100, suffix: '%', decimals: 0, label: 'Verbatim Quote Checked', delay: '0.58s' },
  { glyph: '*', target: 0, suffix: '', decimals: 0, label: 'Assumptions Invented', delay: '0.66s' },
  { glyph: '#', target: 6, suffix: ' Axes', decimals: 0, label: 'Missing-Scope Audited', delay: '0.74s' },
]

function AnimatedStatValue({
  target,
  suffix,
  decimals,
  index,
}: {
  target: number
  suffix: string
  decimals: number
  index: number
}) {
  const [value, setValue] = useState<number>(target)

  useEffect(() => {
    if (target === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target)
      return
    }
    setValue(0)
    const duration = 700 + index * 90
    const start = performance.now()
    let rafId = 0

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setValue(target * eased)
      if (t < 1) rafId = requestAnimationFrame(step)
      else setValue(target)
    }
    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [target, index])

  return (
    <span className="tabular-nums">
      {decimals > 0 ? value.toFixed(decimals) : Math.round(value)}
      {suffix}
    </span>
  )
}

export function RuntimeHero({
  savedCount,
  onScrollTo,
  onOpenHistory,
  onQuickTryClassic,
}: RuntimeHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeNav, setActiveNav] = useState<'home' | 'workspace' | 'cases' | 'guardrail'>('home')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    const onResize = () => {
      if (window.innerWidth > 720) setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const navItems: {
    id: 'home' | 'workspace' | 'cases' | 'guardrail'
    num: string
    label: string
    target: string
  }[] = [
    { id: 'home', num: '01', label: 'Overview', target: 'hero' },
    { id: 'workspace', num: '02', label: 'Bench', target: 'workspace' },
    { id: 'cases', num: '03', label: 'Cases', target: 'cases' },
    { id: 'guardrail', num: '04', label: 'Guardrail', target: 'guardrail' },
  ]

  function handleNavClick(id: 'home' | 'workspace' | 'cases' | 'guardrail', target: string) {
    setActiveNav(id)
    setMenuOpen(false)
    onScrollTo(target)
  }

  return (
    <section id="hero" ref={heroRef} className="rt-hero">
      {/* Exact CloudFront full-bleed ambient looping video */}
      <video
        className="rt-bg-video"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      >
        <source
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260809_012548_ef22562c-c0ae-4816-ad9d-f8922af4e6a7.mp4"
          type="video/mp4"
        />
      </video>
      <div className="rt-video-vignette" aria-hidden="true" />
      <HeroGridGlow containerRef={heroRef} />

      {/* 1) FIGARO-Inspired Edge-to-Edge Editorial Serif Navbar (Zero Pills, Pure Typography) */}
      <header className="figaro-header">
        <div className="figaro-grid">
          {/* Col 1: Oversized High-Contrast Serif Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('home', 'hero')}
            aria-label="BriefReady Home"
            className="figaro-wordmark cursor-pointer text-left"
          >
            BRIEFREADY
          </button>

          {/* Col 2: Left-Center Editorial Pair (Bench · Cases) */}
          <div className="hidden items-baseline gap-4 md:flex">
            <button
              type="button"
              onClick={() => handleNavClick('workspace', 'workspace')}
              className={`figaro-link ${activeNav === 'workspace' ? 'is-active' : ''}`}
            >
              Bench
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('cases', 'cases')}
              className={`figaro-link ${activeNav === 'cases' ? 'is-active' : ''}`}
            >
              Cases
            </button>
          </div>

          {/* Col 3: Center Accented Signature Link (Guardrail) */}
          <div className="hidden items-baseline justify-center md:flex">
            <button
              type="button"
              onClick={() => handleNavClick('guardrail', 'guardrail')}
              className={`figaro-link figaro-link-accent ${
                activeNav === 'guardrail' ? 'is-active' : ''
              }`}
            >
              Guardrail
            </button>
          </div>

          {/* Col 4: Right-Center Utility Pair (Drafts · Audit) */}
          <div className="hidden items-baseline gap-4 md:flex">
            <button
              type="button"
              onClick={onOpenHistory}
              className="figaro-link tabular-nums"
            >
              Drafts ({savedCount})
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('workspace', 'workspace')}
              className="figaro-link"
            >
              Audit
            </button>
          </div>

          {/* Col 5: Far-Right 2-Line Editorial Descriptor */}
          <div className="hidden text-left font-inter text-[12.5px] leading-[1.24] tracking-[-0.01em] text-[#faf3e4]/90 lg:block">
            <div>Evidence-Grounded Brief Review,</div>
            <div className="text-[#faf3e4]/70">Zero Silent Assumptions</div>
          </div>

          {/* Mobile Minimal Text Controls (≤768px — Zero Chunky Pills) */}
          <div className="flex items-center justify-end gap-4 md:hidden">
            <button
              type="button"
              onClick={onOpenHistory}
              className="figaro-link text-[13px] tabular-nums"
            >
              Drafts ({savedCount})
            </button>
            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
              className="figaro-link figaro-link-accent text-[13px]"
            >
              {menuOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Editorial Menu Sheet */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-25 flex flex-col justify-start bg-black/88 px-6 pt-20 backdrop-blur-md md:hidden"
            onClick={() => setMenuOpen(false)}
          >
            <motion.nav
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col border-t border-white/15"
              onClick={(e) => e.stopPropagation()}
            >
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id, item.target)}
                  className="flex items-baseline justify-between border-b border-white/10 py-4 text-left"
                >
                  <span className="font-serif text-2xl tracking-[-0.01em] text-white">
                    {item.label}
                  </span>
                  <span className="font-mono text-[11px] text-white/45">{item.num}</span>
                </button>
              ))}
              <div className="pt-5 font-inter text-xs leading-relaxed text-white/60">
                Evidence-Grounded Brief Review, Zero Silent Assumptions
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2) Center Hero Composition (Exact #3 hierarchy — zero cards, pure signal) */}
      <div className="relative z-10 mx-auto flex w-full max-w-[920px] flex-1 flex-col items-center justify-center py-6 text-center">
        {/* Exact #3 Overlapping Padded Avatar Rings + Status Pill */}
        <div className="rt-trust-row rt-anim" style={{ ['--d' as string]: '0.05s' }}>
          <span className="rt-ring relative z-[1]" title="Confirmed with verbatim quote">
            <span className="rt-ring-inner">
              <Check className="h-3.5 w-3.5 stroke-[2.8] text-[#0B6E4F]" />
            </span>
          </span>
          <span className="rt-ring relative z-[2]" title="Unclear buzzwords flagged">
            <span className="rt-ring-inner">
              <AlertTriangle className="h-3.5 w-3.5 stroke-[2.4] text-[#B45309]" />
            </span>
          </span>
          <span className="rt-ring relative z-[4]" title="Missing decisions marked To be confirmed">
            <span className="rt-ring-inner">
              <HelpCircle className="h-3.5 w-3.5 stroke-[2.4] text-[#BE123C]" />
            </span>
          </span>
          <span className="rt-trust-pill">
            Team To Be Confirmed · Zero Silent Assumptions
          </span>
        </div>

        {/* Exact #3 BubbledotICG-FinePos Solid White Two-Line Headline */}
        <h1 className="rt-headline">
          <span className="rt-headline-line" style={{ animationDelay: '0.12s' }}>
            Clear Briefs
          </span>
          <span className="rt-headline-line" style={{ animationDelay: '0.30s' }}>
            Zero Assumptions
          </span>
        </h1>

        {/* Crisp 2-line Subhead tailored specifically to BriefReady */}
        <p className="rt-subhead rt-anim" style={{ ['--d' as string]: '0.28s' }}>
          Paste any vague client chat or email to separate confirmed requirements,
          unclear wording, and missing decisions—before work begins.
        </p>

        {/* Exact #3 White Glowing Pill CTA + Quick-Test Action */}
        <div
          className="rt-anim mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-7"
          style={{ ['--d' as string]: '0.40s' }}
        >
          <button
            type="button"
            onClick={() => handleNavClick('workspace', 'workspace')}
            className="rt-cta-primary"
          >
            <span>Open Brief Bench</span>
            <ArrowDown className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onQuickTryClassic}
            className="rt-cta-secondary"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#ffd46e]" />
            <span>Try &ldquo;Build a modern website quickly&rdquo;</span>
          </button>
        </div>
      </div>

      {/* 3) Bottom 4 Dot-Matrix Telemetry Stats (Exact #3 layout & glyphs) */}
      <div className="relative z-10 mx-auto grid w-full max-w-[920px] grid-cols-2 gap-4 pt-2 pb-1 md:grid-cols-4">
        {HERO_STATS.map((stat, i) => (
          <div
            key={stat.label}
            className="rt-anim flex flex-col items-center gap-1 text-center"
            style={{ ['--d' as string]: stat.delay }}
          >
            <span className="rt-stat-glyph" aria-hidden="true">
              {stat.glyph}
            </span>
            <div className="font-inter text-[clamp(18px,2.2vw,26px)] font-medium tracking-[-0.025em] text-[#faf3e4]">
              <AnimatedStatValue
                target={stat.target}
                suffix={stat.suffix}
                decimals={stat.decimals}
                index={i}
              />
            </div>
            <div className="font-inter text-[clamp(11px,1.2vw,12.5px)] text-[#b9afa2]">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
