import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Code2, Cpu, FileCheck2, ScanSearch, Terminal, TrainFront } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

interface ParallaxCard {
  id: string
  side: 'left' | 'right'
  topPct: number
  offset: string
  rotate: number
  speed: number
  tag: string
  tagBg: string
  tagInk: string
  title: string
  body: string
  icon: typeof Cpu
}

const GUARDRAIL_CARDS: ParallaxCard[] = [
  {
    id: 'l1',
    side: 'left',
    topPct: 6,
    offset: '3vw',
    rotate: -4,
    speed: 1.0,
    tag: 'LAYER 01',
    tagBg: '#ef4a23',
    tagInk: '#faf3e4',
    title: 'Schema-Constrained Extraction',
    body: 'Low-temperature JSON decoding pulls deliverables, features, constraints, dates, and responsibilities strictly from input text.',
    icon: Cpu,
  },
  {
    id: 'l2',
    side: 'right',
    topPct: 10,
    offset: '3.5vw',
    rotate: 4,
    speed: 0.85,
    tag: 'LAYER 02',
    tagBg: '#ffd46e',
    tagInk: '#141110',
    title: 'Deterministic Quote-Span Verifier',
    body: 'Computes exact [start..end] offsets in raw text. Any claim lacking a verbatim source span is auto-demoted out of Confirmed.',
    icon: ScanSearch,
  },
  {
    id: 'l3',
    side: 'left',
    topPct: 36,
    offset: '5vw',
    rotate: 3.5,
    speed: 1.25,
    tag: 'LAYER 03',
    tagBg: '#8fc6e8',
    tagInk: '#141110',
    title: 'Ambiguity & 6-Axis Auditor',
    body: 'Flags subjective traps ("modern", "ASAP", "simple") and checks 6 mandatory scoping axes so missing decisions are never skipped.',
    icon: Code2,
  },
  {
    id: 'l4',
    side: 'right',
    topPct: 42,
    offset: '4vw',
    rotate: -3.5,
    speed: 1.1,
    tag: 'LAYER 04',
    tagBg: '#b9c48a',
    tagInk: '#141110',
    title: 'Confirmed-Only Brief Compiler',
    body: 'Deterministic code—not a freeform prompt—assembles the brief & checklist, stamping unresolved gaps "To be confirmed".',
    icon: FileCheck2,
  },
  {
    id: 'p1',
    side: 'left',
    topPct: 68,
    offset: '3.5vw',
    rotate: -3,
    speed: 0.9,
    tag: 'SOLO TRACK · NPM LIVE',
    tagBg: '#f6a9c2',
    tagInk: '#141110',
    title: 'BLACKBOX',
    body: 'Localhost flight recorder & causal time-travel debugger with AI MCP crash dossiers. Built & shipped solo by Shourya Upadhyay.',
    icon: Terminal,
  },
  {
    id: 'p2',
    side: 'right',
    topPct: 72,
    offset: '4.5vw',
    rotate: 4,
    speed: 1.05,
    tag: 'SOLO TRACK · FASTAPI',
    tagBg: '#ef4a23',
    tagInk: '#faf3e4',
    title: 'TEJAS + MoD DRONES',
    body: 'React + TypeScript + FastAPI GIS railway safety radar & deterministic 20Hz simulation engine — same engineering rigor.',
    icon: TrainFront,
  },
]

export function KolibrieDarkShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Exact #5 Kolibrie Smooth Dark-Theme Polarity Transition (Cream <-> Night over 0.7s)
    const themeTrigger = ScrollTrigger.create({
      trigger: section,
      start: 'top 65%',
      end: 'bottom bottom',
      refreshPriority: 1,
      onEnter: () => document.documentElement.setAttribute('data-kolibrie-theme', 'dark'),
      onEnterBack: () => document.documentElement.setAttribute('data-kolibrie-theme', 'dark'),
      onLeaveBack: () => document.documentElement.removeAttribute('data-kolibrie-theme'),
    })

    // Layered Parallax Rising Cards on Desktop (Exact #5 Kolibrie "Meet the flock" depth)
    const mm = gsap.matchMedia()
    if (!reducedMotion) {
      mm.add('(min-width: 1024px)', () => {
        const tweens = cardRefs.current.map((el, idx) => {
          if (!el) return null
          const speed = GUARDRAIL_CARDS[idx]?.speed ?? 1
          const dist = 200 * speed
          return gsap.fromTo(
            el,
            { y: dist },
            {
              y: -dist,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          )
        })

        return () => {
          tweens.forEach((tw) => tw?.kill())
        }
      })
    }

    return () => {
      themeTrigger.kill()
      mm.revert()
      document.documentElement.removeAttribute('data-kolibrie-theme')
    }
  }, [])

  return (
    <section
      id="guardrail"
      ref={sectionRef}
      className="relative border-t border-current/10 lg:min-h-[210vh]"
    >
      {/* Centered Sticky Headline + Exact #5 Kolibrie Cream/Tomato Oval Script Stamp */}
      <div className="relative z-10 flex flex-col items-center justify-center px-4 py-20 text-center lg:sticky lg:top-0 lg:h-screen lg:py-0">
        <div className="relative flex max-w-xl flex-col items-center gap-4">
          {/* Exact #5 Kolibrie Rotated Oval Stamp Sticker */}
          <div
            aria-hidden="true"
            className="mb-1 -rotate-8 lg:absolute lg:-top-20 lg:-left-16 lg:mb-0"
          >
            <svg viewBox="0 0 228 136" className="h-20 w-34 drop-shadow-md sm:h-24 sm:w-40">
              <ellipse
                cx="114"
                cy="68"
                rx="104"
                ry="56"
                fill="#faf3e4"
                stroke="#ef4a23"
                strokeWidth="9"
              />
              <text
                x="114"
                y="82"
                textAnchor="middle"
                fill="#ef4a23"
                fontSize="44"
                fontFamily="Yellowtail, cursive"
                transform="rotate(-7 114 68)"
              >
                BriefReady
              </text>
            </svg>
          </div>

          <p className="font-serif text-2xl tracking-[-0.02em] opacity-85 sm:text-3xl">
            The engine behind the quotes
          </p>

          <h2 className="kolibrie-heading text-5xl sm:text-7xl lg:text-[92px]">
            <span className="kolibrie-serif-alt font-normal">MEET</span>{' '}
            <span>THE</span>{' '}
            <span className="kolibrie-serif-alt font-normal">
              GUARDRAIL
            </span>
          </h2>

          <p className="max-w-md font-serif text-lg leading-snug opacity-80 sm:text-xl">
            Four deterministic layers, one solo builder. Built so vague client chats become
            verified specs before the coffee goes cold.
          </p>

          <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-current/20 px-4 py-1.5 font-mono text-[11px] font-semibold tracking-[0.06em] uppercase">
            <span className="h-2 w-2 rounded-full bg-[#ef4a23]" />
            <span>Team To Be Confirmed · Shourya Upadhyay (USAR, GGSIPU)</span>
          </div>
        </div>
      </div>

      {/* Layered Rising Parallax Cards (Desktop: absolute flanking columns; Mobile: clean 2-col grid) */}
      <div className="relative z-20 mx-auto grid max-w-[1440px] grid-cols-1 gap-4 px-4 pb-20 sm:grid-cols-2 lg:pointer-events-none lg:absolute lg:inset-0 lg:block lg:max-w-none lg:p-0">
        {GUARDRAIL_CARDS.map((card, i) => {
          const Icon = card.icon
          return (
            <div
              key={card.id}
              ref={(el) => {
                cardRefs.current[i] = el
              }}
              style={{
                ['--desk-top' as string]: `${card.topPct}%`,
                ['--desk-offset' as string]: card.offset,
                ['--desk-rot' as string]: `${card.rotate}deg`,
              }}
              className={`kolibrie-float-card pointer-events-auto relative rounded-none border-4 border-[#faf3e4] bg-[#1e1a18] p-5 pb-8 text-[#faf3e4] shadow-[0_24px_50px_-14px_rgba(0,0,0,0.65)] transition-transform duration-300 hover:scale-[1.04] lg:absolute lg:w-[270px] xl:w-[300px] ${
                card.side === 'left' ? 'kolibrie-float-left' : 'kolibrie-float-right'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-[3px] px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.08em] uppercase"
                  style={{ backgroundColor: card.tagBg, color: card.tagInk }}
                >
                  <Icon className="h-3 w-3" />
                  0{i + 1}
                </span>
                <span className="font-mono text-[10px] text-[#faf3e4]/50 uppercase">Verified</span>
              </div>

              <h3 className="mt-3.5 font-display text-lg font-extrabold tracking-[-0.02em] text-[#faf3e4] uppercase">
                {card.title}
              </h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#d7cec2]">
                {card.body}
              </p>

              {/* Exact #5 Kolibrie Bubbly Titan One Tomato-with-Cream-Stroke Sticker (Like Sem / Jules!) */}
              <div
                aria-hidden="true"
                style={{ transform: `rotate(${card.side === 'left' ? -5 : 5}deg)` }}
                className="kolibrie-sticker-name pointer-events-none absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-[28px]"
              >
                {card.tag.replace('SOLO TRACK · ', '').replace('NPM LIVE', 'BLACKBOX').replace('FASTAPI', 'TEJAS')}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
