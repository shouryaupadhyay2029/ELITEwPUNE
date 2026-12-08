import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, CheckCircle2, HelpCircle, AlertTriangle } from 'lucide-react'
import { SAMPLE_REQUESTS, type SampleRequest } from '../data/samples'

gsap.registerPlugin(ScrollTrigger)

interface KolibrieCaseStackProps {
  onSelectSample: (sample: SampleRequest) => void
  onStartBlank: () => void
}

interface CaseCardData {
  id: string
  num: string
  title: string
  channel: string
  frameBg: string
  accentInk: string
  snippet: string
  stats: { confirmed: number; unclear: number; missing: number }
  sampleId?: string
}

const CASE_CARDS: CaseCardData[] = [
  {
    id: 'case-1',
    num: '01',
    title: 'BAKERY DM',
    channel: 'WHATSAPP · VAGUE BUDGET + ASAP',
    frameBg: '#ef4a23',
    accentInk: '#faf3e4',
    snippet:
      '“Need a modern website for my bakery ASAP. Should look clean & simple and let customers view our menu and message us on WhatsApp. Keep it affordable.”',
    stats: { confirmed: 3, unclear: 5, missing: 5 },
    sampleId: 'bakery-whatsapp',
  },
  {
    id: 'case-2',
    num: '02',
    title: 'FIVE WORDS',
    channel: 'CLASSIC PS BRIEF · ULTRA-VAGUE',
    frameBg: '#8fc6e8',
    accentInk: '#141110',
    snippet:
      '“Build a modern website quickly.” — Only 1 deliverable confirmed. 2 buzzwords trapped, 6 mandatory project decisions stamped To be confirmed.',
    stats: { confirmed: 1, unclear: 2, missing: 6 },
    sampleId: 'ps-classic',
  },
  {
    id: 'case-3',
    num: '03',
    title: 'BY FRIDAY',
    channel: 'SLACK DM · RELATIVE DEADLINE TRAP',
    frameBg: '#ffd46e',
    accentInk: '#141110',
    snippet:
      '“Need a portfolio site by Friday. Clean dark theme, 4 project case studies, and a contact form. I’ll send the project text tonight.”',
    stats: { confirmed: 5, unclear: 3, missing: 3 },
    sampleId: 'portfolio-friday',
  },
  {
    id: 'case-4',
    num: '04',
    title: 'LAUNCH EMAIL',
    channel: 'FOUNDER EMAIL · HIDDEN SCOPE CREEP',
    frameBg: '#b9c48a',
    accentInk: '#141110',
    snippet:
      '“Sleek landing page with class booking, trainer profiles, and Stripe payments. Budget ₹35,000... add blog/admin dashboard etc later.”',
    stats: { confirmed: 6, unclear: 5, missing: 2 },
    sampleId: 'agency-saas-email',
  },
  {
    id: 'case-5',
    num: '05',
    title: 'YOUR BRIEF',
    channel: 'LIVE BENCH · ZERO INTEGRATIONS',
    frameBg: '#f6a9c2',
    accentInk: '#141110',
    snippet:
      'Got a real messy client chat sitting in WhatsApp or Gmail right now? Click to open a blank proofreader sheet and verify every line live.',
    stats: { confirmed: 0, unclear: 0, missing: 0 },
  },
]

export function KolibrieCaseStack({
  onSelectSample,
  onStartBlank,
}: KolibrieCaseStackProps) {
  const sectionRef = useRef<HTMLElement | null>(null)
  const pinRef = useRef<HTMLDivElement | null>(null)
  const stackRootRef = useRef<HTMLDivElement | null>(null)
  const badgeRef = useRef<HTMLDivElement | null>(null)
  const leftCopyRef = useRef<HTMLDivElement | null>(null)
  const underlinePathRef = useRef<SVGPathElement | null>(null)
  const slideRefs = useRef<(HTMLButtonElement | null)[]>([])
  const cursorPillRef = useRef<HTMLDivElement | null>(null)

  const [activeIndex, setActiveIndex] = useState(0)
  const [cursorActive, setCursorActive] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    const pin = pinRef.current
    const stackRoot = stackRootRef.current
    const badge = badgeRef.current
    if (!section || !pin || !stackRoot) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches

    // Choreographed editorial reveal for left column + hand-drawn SVG underline
    const revealCtx = gsap.context(() => {
      if (reducedMotion || !leftCopyRef.current) return
      const maskLines = leftCopyRef.current.querySelectorAll('[data-case-line]')
      const tlIn = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          once: true,
        },
      })

      tlIn.from(maskLines, {
        yPercent: 115,
        opacity: 0,
        duration: 0.95,
        stagger: 0.1,
        ease: 'expo.out',
      })

      if (underlinePathRef.current) {
        const len = underlinePathRef.current.getTotalLength()
        gsap.set(underlinePathRef.current, {
          strokeDasharray: len,
          strokeDashoffset: len,
        })
        tlIn.to(
          underlinePathRef.current,
          {
            strokeDashoffset: 0,
            duration: 0.85,
            ease: 'power3.inOut',
          },
          0.26,
        )
      }
    }, section)

    const mm = gsap.matchMedia()

    mm.add('(min-width: 1024px)', () => {
      const slides = slideRefs.current.filter(Boolean) as HTMLButtonElement[]
      const count = slides.length
      if (count < 2) return

      const DEPTH = 120
      const OFFSET = 38

      // Exact #5 Kolibrie initial 3D stack placement
      slides.forEach((el, b) => {
        gsap.set(el, {
          z: -b * DEPTH,
          y: -b * OFFSET,
          zIndex: count - b,
          autoAlpha: 1,
        })
      })

      const tl = gsap.timeline({ paused: true })

      for (let b = 0; b < count - 1; b++) {
        const dropDistance = Math.max(640, window.innerHeight * 0.92)
        tl.to(
          slides[b],
          {
            y: `+=${dropDistance}`,
            rotation: b % 2 === 0 ? -4 : 4,
            duration: 1,
            ease: 'power2.in',
          },
          b,
        )
        tl.to(
          slides[b],
          {
            autoAlpha: 0,
            duration: 0.25,
            ease: 'none',
          },
          b + 0.72,
        )

        for (let k = b + 1; k < count; k++) {
          const newIdx = k - b - 1
          tl.to(
            slides[k],
            {
              z: -newIdx * DEPTH,
              y: -newIdx * OFFSET,
              duration: 1,
              ease: 'none',
            },
            b,
          )
        }
      }

      if (badge) {
        tl.to(
          badge,
          {
            rotation: 180,
            duration: count - 1,
            ease: 'none',
          },
          0,
        )
      }

      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: () => `+=${window.innerHeight * 0.95 * (count - 1)}`,
        pin,
        pinSpacing: true,
        scrub: 0.3,
        refreshPriority: 3,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          tl.progress(self.progress)
          const idx = Math.min(count - 1, Math.round(self.progress * (count - 1)))
          setActiveIndex(idx)
        },
      })

      // Exact #5 Kolibrie 3D Mouse Tilt over the pinned stage
      let cleanupTilt: (() => void) | undefined
      if (finePointer && !reducedMotion) {
        const rotXTo = gsap.quickTo(stackRoot, 'rotationX', {
          duration: 0.6,
          ease: 'power3.out',
        })
        const rotYTo = gsap.quickTo(stackRoot, 'rotationY', {
          duration: 0.6,
          ease: 'power3.out',
        })

        const onMove = (e: MouseEvent) => {
          const rect = pin.getBoundingClientRect()
          const rx = -((e.clientY - rect.top) / rect.height - 0.5) * 7
          const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 11
          rotXTo(rx)
          rotYTo(ry)
        }
        const onLeave = () => {
          rotXTo(0)
          rotYTo(0)
        }
        pin.addEventListener('mousemove', onMove, { passive: true })
        pin.addEventListener('mouseleave', onLeave, { passive: true })
        cleanupTilt = () => {
          pin.removeEventListener('mousemove', onMove)
          pin.removeEventListener('mouseleave', onLeave)
        }
      }

      return () => {
        st.kill()
        tl.kill()
        cleanupTilt?.()
        slides.forEach((el) => gsap.set(el, { clearProps: 'transform,opacity,visibility,zIndex' }))
      }
    })

    // Exact #5 Kolibrie Butter-Yellow Floating Marquee Cursor Pill
    let cleanupCursor: (() => void) | undefined
    const pill = cursorPillRef.current
    if (pill && finePointer) {
      const xTo = gsap.quickTo(pill, 'x', { duration: 0.32, ease: 'power3.out' })
      const yTo = gsap.quickTo(pill, 'y', { duration: 0.32, ease: 'power3.out' })
      const onPointerMove = (e: PointerEvent) => {
        xTo(e.clientX)
        yTo(e.clientY)
      }
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      cleanupCursor = () => window.removeEventListener('pointermove', onPointerMove)
    }

    return () => {
      revealCtx.revert()
      mm.revert()
      cleanupCursor?.()
    }
  }, [])

  function handleCardClick(card: CaseCardData) {
    setCursorActive(false)
    if (card.sampleId) {
      const found = SAMPLE_REQUESTS.find((s) => s.id === card.sampleId)
      if (found) {
        onSelectSample(found)
        return
      }
    }
    onStartBlank()
  }

  return (
    <section id="cases" ref={sectionRef} className="relative border-t border-ink/10">
      {/* Butter-Yellow Floating Cursor Marquee Label (Exact #5 Kolibrie) */}
      <div
        ref={cursorPillRef}
        aria-hidden="true"
        className={`kolibrie-cursor-pill hidden lg:block ${cursorActive ? 'is-active' : ''}`}
      >
        <div className="kolibrie-cursor-track py-1.5 font-display text-[13px] font-bold tracking-[-0.01em] uppercase">
          <span className="px-2.5 whitespace-nowrap">Load into Bench →</span>
          <span className="px-2.5 whitespace-nowrap">Load into Bench →</span>
          <span className="px-2.5 whitespace-nowrap">Load into Bench →</span>
          <span className="px-2.5 whitespace-nowrap">Load into Bench →</span>
        </div>
      </div>

      {/* Pinned 2-Column Stage (38fr / 62fr on Desktop, Stacked on Mobile) */}
      <div
        ref={pinRef}
        className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 lg:h-screen lg:min-h-[680px] lg:max-h-[960px] lg:grid-cols-12 lg:gap-8 lg:px-10 lg:py-0"
      >
        {/* Left Editorial Column (38%) */}
        <div ref={leftCopyRef} className="flex flex-col items-start gap-5 lg:col-span-5">
          <div className="overflow-hidden">
            <span
              data-case-line
              className="block font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#ef4a23] uppercase"
            >
              02 / KOLIBRIE CASE DECK · SCROLL TO PEEL
            </span>
          </div>

          <div className="overflow-hidden">
            <p
              data-case-line
              className="max-w-sm font-serif text-2xl leading-[1.12] tracking-[-0.025em] text-current opacity-85 sm:text-[28px]"
            >
              Made to be clarified twice. Five real-world scoping traps dissected on our desk.
            </p>
          </div>

          <div className="relative">
            <h2 className="kolibrie-heading text-6xl text-current sm:text-7xl xl:text-[92px]">
              <span className="block overflow-hidden pb-1">
                <span data-case-line className="block">
                  LATEST
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span data-case-line className="kolibrie-serif-alt block font-normal">
                  AUDITS
                </span>
              </span>
            </h2>
            {/* Exact #5 Kolibrie Hand-Drawn Tomato SVG Underline */}
            <svg
              viewBox="0 0 310 40"
              preserveAspectRatio="none"
              className="mt-1 h-4 w-52 text-[#ef4a23] sm:w-64"
              aria-hidden="true"
            >
              <path
                ref={underlinePathRef}
                d="M5 20.9999C26.7762 16.2245 49.5532 11.5572 71.7979 14.6666C84.9553 16.5057 97.0392 21.8432 109.987 24.3888C116.413 25.6523 123.012 25.5143 129.042 22.6388C135.981 19.3303 142.586 15.1422 150.092 13.3333C156.799 11.7168 161.702 14.6225 167.887 16.8333C181.562 21.7212 194.975 22.6234 209.252 21.3888C224.678 20.0548 239.912 17.991 255.42 18.3055C272.027 18.6422 288.409 18.867 305 17.9999"
                fill="none"
                stroke="currentColor"
                strokeWidth="9"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <span className="rounded-full border border-current/15 px-3 py-1 font-mono text-[11px] font-semibold tabular-nums">
              0{activeIndex + 1} / 0{CASE_CARDS.length}
            </span>
            <span className="font-mono text-[11px] opacity-65">
              Click any card to run it live in the Bench ↑
            </span>
          </div>
        </div>

        {/* Right 3D Card Stack Stage (62%) */}
        <div
          className="relative flex flex-col gap-5 lg:col-span-7 lg:block lg:h-[78vh] lg:max-h-[700px]"
          style={{ perspective: '1400px' }}
        >
          <div
            ref={stackRootRef}
            className="flex flex-col gap-5 lg:relative lg:h-full lg:w-full"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {CASE_CARDS.map((card, i) => (
              <button
                key={card.id}
                ref={(el) => {
                  slideRefs.current[i] = el
                }}
                type="button"
                onClick={() => handleCardClick(card)}
                onMouseEnter={() => setCursorActive(true)}
                onMouseLeave={() => setCursorActive(false)}
                style={{ backgroundColor: card.frameBg }}
                className="group relative w-full cursor-pointer rounded-none p-3.5 text-left shadow-[0_22px_48px_-18px_rgba(20,17,16,0.34)] transition-shadow hover:shadow-[0_28px_60px_-14px_rgba(20,17,16,0.48)] lg:absolute lg:top-1/2 lg:left-1/2 lg:aspect-[1.72] lg:w-[min(78vh,49vw)] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:p-4"
              >
                {/* Inner Editorial Plate inside Solid Sharp Kolibrie Color Frame */}
                <div className="relative flex h-full min-h-[240px] flex-col justify-between overflow-hidden rounded-none bg-[#141110] p-5 text-[#faf3e4] sm:p-6">
                  {/* Subtle top color glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full opacity-25 blur-3xl"
                    style={{ backgroundColor: card.frameBg }}
                  />

                  {/* Top Metadata Bar */}
                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="rounded px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.08em] uppercase"
                      style={{ backgroundColor: card.frameBg, color: card.accentInk }}
                    >
                      CASE {card.num} · {card.channel}
                    </span>

                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#ffd46e] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <span>Load Live</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  {/* Quoted Snippet */}
                  <p className="relative z-10 my-4 font-serif text-lg leading-snug text-[#faf3e4]/92 sm:text-xl lg:text-[22px]">
                    {card.snippet}
                  </p>

                  {/* Bottom Title + Verified Counters */}
                  <div className="relative z-10 flex flex-wrap items-end justify-between gap-3 border-t border-white/10 pt-3">
                    <div
                      className="kolibrie-heading text-3xl text-[#faf3e4] sm:text-4xl lg:text-[48px]"
                      style={{ textShadow: '0 2px 16px rgba(0,0,0,0.35)' }}
                    >
                      {card.title}
                    </div>

                    {card.sampleId ? (
                      <div className="flex items-center gap-2 font-mono text-[10.5px] tabular-nums">
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-1 text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          {card.stats.confirmed}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-2 py-1 text-amber-300">
                          <AlertTriangle className="h-3 w-3" />
                          {card.stats.unclear}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded bg-rose-500/15 px-2 py-1 text-rose-300">
                          <HelpCircle className="h-3 w-3" />
                          {card.stats.missing} TBC
                        </span>
                      </div>
                    ) : (
                      <span className="rounded bg-white/12 px-2.5 py-1 font-mono text-[10.5px] font-semibold text-[#f6a9c2] uppercase">
                        Paste Custom Request →
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Exact #5 Kolibrie Rotating Tomato Circular Stamp SVG Badge */}
          <div
            ref={badgeRef}
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 z-20 hidden h-28 w-28 lg:block"
          >
            <svg viewBox="0 0 200 200" className="h-full w-full drop-shadow-lg">
              <circle cx="100" cy="100" r="96" fill="#ef4a23" />
              <defs>
                <path
                  id="kolibrieBadgeRing"
                  d="M 100,100 m -70,0 a 70,70 0 1,1 140,0 a 70,70 0 1,1 -140,0"
                />
              </defs>
              <text
                fill="#faf3e4"
                fontSize="21"
                fontWeight="800"
                fontFamily="Archivo, sans-serif"
                letterSpacing="3"
              >
                <textPath href="#kolibrieBadgeRing" textLength="430">
                  PASTE · VERIFY · EDIT · COPY ·
                </textPath>
              </text>
              {/* Center cream outline sun */}
              <circle cx="100" cy="100" r="16" fill="none" stroke="#faf3e4" strokeWidth="5" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <line
                  key={deg}
                  x1="100"
                  y1="72"
                  x2="100"
                  y2="62"
                  stroke="#faf3e4"
                  strokeWidth="5"
                  strokeLinecap="round"
                  transform={`rotate(${deg} 100 100)`}
                />
              ))}
            </svg>
          </div>
        </div>
      </div>
    </section>
  )
}
