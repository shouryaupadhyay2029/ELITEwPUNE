import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUp } from 'lucide-react'
import { TidewellPixelIcon, TidewellSparkle } from './TidewellPixelIcons'

gsap.registerPlugin(ScrollTrigger)

const STICKER_SHEET_URL = `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261118_061547_979f8673-f904-4102-90a0-6458bce33bc8.png',
)}&w=700&q=85`

// Exact Tidewell sprite crops: pearl [.625,.152,.863,.395], capsule [.094,.656,.418,.793]
const PEARL_STYLE = {
  backgroundImage: `url("${STICKER_SHEET_URL}")`,
  backgroundRepeat: 'no-repeat',
  backgroundSize: `${(100 / 0.238).toFixed(2)}% ${(100 / 0.243).toFixed(2)}%`,
  backgroundPosition: `${((0.625 / (1 - 0.238)) * 100).toFixed(2)}% ${((0.152 / (1 - 0.243)) * 100).toFixed(2)}%`,
}

const CAPSULE_STYLE = {
  backgroundImage: `url("${STICKER_SHEET_URL}")`,
  backgroundRepeat: 'no-repeat',
  backgroundSize: `${(100 / 0.324).toFixed(2)}% ${(100 / 0.137).toFixed(2)}%`,
  backgroundPosition: `${((0.094 / (1 - 0.324)) * 100).toFixed(2)}% ${((0.656 / (1 - 0.137)) * 100).toFixed(2)}%`,
}

interface TidewellManifestoProps {
  onBackToBench: () => void
}

function KineticWord({
  text,
  muted = false,
  className = '',
}: {
  text: string
  muted?: boolean
  className?: string
}) {
  return (
    <span
      data-mf-word
      className={`inline-flex whitespace-nowrap ${
        muted ? 'text-[#6E7180]' : 'text-[#FAF3E4]'
      } ${className}`}
    >
      {Array.from(text).map((ch, idx) => (
        <span
          key={`${text}-${idx}`}
          data-mf-char
          className="inline-block will-change-transform"
          style={{ transformOrigin: 'bottom left' }}
        >
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </span>
  )
}

function KineticSticker({
  label,
  bg,
  ink = '#141110',
  rotate,
  small = false,
  withDot = false,
  className = '',
}: {
  label: string
  bg: string
  ink?: string
  rotate: number
  small?: boolean
  withDot?: boolean
  className?: string
}) {
  return (
    <span
      data-mf-pop
      data-mf-rot={rotate}
      style={{
        backgroundColor: bg,
        color: ink,
        transform: `rotate(${rotate}deg)`,
        boxShadow: '0 10px 24px rgba(0, 0, 0, 0.38)',
      }}
      className={`relative inline-flex shrink-0 items-center whitespace-nowrap rounded-[0.18em] font-sans font-semibold tracking-[-0.02em] will-change-transform ${
        small
          ? 'px-[0.58em] py-[0.26em] text-[0.26em] leading-none'
          : 'px-[0.6em] py-[0.26em] text-[0.42em] leading-none'
      } ${className}`}
    >
      {label}
      {withDot && (
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-[#141110]"
        />
      )}
    </span>
  )
}

export function TidewellManifesto({ onBackToBench }: TidewellManifestoProps) {
  const sectionRef = useRef<HTMLElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const progressBarRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    if (!section || !track) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const mm = gsap.matchMedia()

    // Desktop & Tablet Horizontal Manifesto Ribbon (Exact Tidewell character-drop + sticker spring pop!)
    mm.add('(min-width: 768px)', () => {
      if (reducedMotion) return

      const words = Array.from(track.querySelectorAll<HTMLElement>('[data-mf-word]'))
      const pops = Array.from(track.querySelectorAll<HTMLElement>('[data-mf-pop]'))

      const revealedWords = new Set<HTMLElement>()
      const revealedPops = new Set<HTMLElement>()

      // Pre-hide characters & stickers for Tidewell drop/pop reveal
      words.forEach((word) => {
        const chars = word.querySelectorAll('[data-mf-char]')
        gsap.set(chars, { opacity: 0, y: '0.52em', rotate: 14 })
      })
      pops.forEach((el) => {
        gsap.set(el, { opacity: 0, scale: 0, rotate: -14 })
      })

      const checkReveals = () => {
        const rect = section.getBoundingClientRect()
        if (rect.top > window.innerHeight * 0.25) return
        const threshold = window.innerWidth * 0.89

        words.forEach((word) => {
          if (revealedWords.has(word)) return
          if (word.getBoundingClientRect().left < threshold) {
            revealedWords.add(word)
            const chars = word.querySelectorAll('[data-mf-char]')
            gsap.to(chars, {
              opacity: 1,
              y: 0,
              rotate: 0,
              duration: 0.52,
              stagger: 0.032,
              ease: 'power3.out',
            })
          }
        })

        pops.forEach((el) => {
          if (revealedPops.has(el)) return
          if (el.getBoundingClientRect().left < threshold) {
            revealedPops.add(el)
            const targetRot = Number(el.dataset.mfRot ?? '0')
            gsap.to(el, {
              opacity: 1,
              scale: 1,
              rotate: targetRot,
              delay: 0.1,
              duration: 0.52,
              ease: 'back.out(1.7)',
            })
          }
        })
      }

      const getDistance = () => {
        const startX = window.innerWidth * 0.06
        const endX = -(track.scrollWidth - window.innerWidth * 0.88)
        return { startX, endX }
      }

      const { startX } = getDistance()
      gsap.set(track, { x: startX })

      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.65,
        refreshPriority: 0,
        invalidateOnRefresh: true,
        onEnter: () => {
          document.documentElement.setAttribute('data-kolibrie-theme', 'dark')
          checkReveals()
        },
        onEnterBack: () => {
          document.documentElement.setAttribute('data-kolibrie-theme', 'dark')
          checkReveals()
        },
        onUpdate: (self) => {
          const { startX: sx, endX: ex } = getDistance()
          const curX = sx + (ex - sx) * self.progress
          gsap.set(track, { x: curX })
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`
          }
          checkReveals()
        },
      })

      return () => {
        st.kill()
        words.forEach((word) =>
          gsap.set(word.querySelectorAll('[data-mf-char]'), { clearProps: 'all' }),
        )
        pops.forEach((el) => gsap.set(el, { clearProps: 'transform,opacity' }))
        gsap.set(track, { clearProps: 'transform' })
      }
    })

    return () => {
      mm.revert()
    }
  }, [])

  return (
    <section
      id="manifesto"
      ref={sectionRef}
      aria-label="BriefReady Manifesto"
      className="relative bg-[#141110] text-[#FAF3E4] md:h-[310vh]"
    >
      {/* Desktop Sticky Horizontal Manifesto Track (Exact Tidewell Kinetic Ribbon) */}
      <div className="hidden h-screen w-full overflow-hidden md:sticky md:top-0 md:flex md:items-center">
        {/* Subtle Editorial Eyebrow Top-Left */}
        <div className="pointer-events-none absolute top-10 left-10 flex items-center gap-2.5 font-mono text-[10.5px] font-bold tracking-[0.14em] text-[#8f867b] uppercase">
          <span className="h-2 w-2 rounded-full bg-[#ef4a23]" />
          <span>05 / THE ANTI-ASSUMPTION MANIFESTO · KEEP SCROLLING →</span>
        </div>

        {/* Horizontal Track */}
        <div
          ref={trackRef}
          className="flex flex-nowrap items-center gap-[0.34em] pr-[16vw] font-sans text-[clamp(48px,5.1vw,82px)] font-medium leading-none tracking-[-0.032em] will-change-transform"
        >
          {/* 1. Tidewell Two-Row Intro Block with 3 Tilted Micro-Stickers */}
          <div className="relative mr-[0.25em] flex shrink-0 flex-col gap-[0.22em] text-[0.72em]">
            <KineticSticker
              label="zero login"
              bg="#EFCEBE"
              rotate={-6}
              small
              className="!absolute -top-[1.15em] left-0"
            />
            <KineticSticker
              label="every fact quoted"
              bg="#EBC9AE"
              rotate={-4}
              small
              className="!absolute -top-[1.25em] left-[3.5em]"
            />
            <KineticSticker
              label="team to be confirmed"
              bg="#BAD9E6"
              rotate={4}
              small
              className="!absolute -bottom-[1.2em] left-[0.65em]"
            />

            <div className="flex items-center gap-[0.28em]">
              <KineticWord text="Turning" muted />
              <KineticWord text="vague chats" />
            </div>
            <div className="flex items-center gap-[0.28em]">
              <KineticWord text="into verified" />
              <KineticWord text="briefs." muted />
            </div>
          </div>

          {/* 2. Pixel Icon (Quote) */}
          <span data-mf-pop data-mf-rot={-10} className="inline-flex shrink-0">
            <TidewellPixelIcon name="quote" className="h-[1.05em] w-[1.05em]" />
          </span>

          {/* 3. Separating */}
          <KineticWord text="Separating" muted />

          {/* 4. Exact Tidewell Vertical Stacked Stickers */}
          <div className="mx-[0.06em] flex shrink-0 flex-col items-center gap-[0.14em]">
            <KineticSticker label="confirmed" bg="#B9C48A" rotate={-8} withDot />
            <KineticSticker label="not guessed" bg="#FFD46E" rotate={6} small />
          </div>

          {/* 5. facts from assumptions. */}
          <KineticWord text="facts" />
          <KineticWord text="from" muted />
          <KineticWord text="assumptions." />

          {/* 6. Tidewell Sparkle + 3D Pearl Trinket + Shield Pixel Icon */}
          <span data-mf-pop data-mf-rot={12} className="inline-flex shrink-0">
            <TidewellSparkle className="h-[0.42em] w-[0.42em]" />
          </span>
          <span
            data-mf-pop
            data-mf-rot={-8}
            aria-hidden="true"
            style={PEARL_STYLE}
            className="inline-block h-[0.82em] w-[0.82em] shrink-0 drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)]"
          />
          <span data-mf-pop data-mf-rot={6} className="inline-flex shrink-0">
            <TidewellPixelIcon name="shield" className="h-[0.95em] w-[0.95em]" />
          </span>

          {/* 7. Every claim — checked verbatim. (with floating accent sticker) */}
          <div className="relative flex shrink-0 items-center gap-[0.34em]">
            <KineticSticker
              label="span [start..end]"
              bg="#EFCEBE"
              rotate={-5}
              small
              className="!absolute -top-[1.4em] left-[0.2em]"
            />
            <KineticWord text="Every" />
            <KineticWord text="claim" />
            <KineticWord text="—" muted />
            <KineticWord text="checked" muted />
            <KineticWord text="verbatim." muted />
          </div>

          {/* 8. Sticker Cluster (Tomato + 3D Capsule Trinket + Magnifier + Sparkle + Pink TBC) */}
          <KineticSticker label="0 invented" bg="#EF4A23" ink="#FAF3E4" rotate={-8} />
          <span
            data-mf-pop
            data-mf-rot={-8}
            aria-hidden="true"
            style={CAPSULE_STYLE}
            className="inline-block h-[0.46em] w-[1.08em] shrink-0 drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)]"
          />
          <span data-mf-pop data-mf-rot={10} className="inline-flex shrink-0">
            <TidewellPixelIcon name="magnifier" className="h-[0.95em] w-[0.95em]" />
          </span>
          <span data-mf-pop data-mf-rot={-6} className="inline-flex shrink-0">
            <TidewellSparkle className="h-[0.38em] w-[0.38em]" />
          </span>
          <KineticSticker label="to be confirmed" bg="#F6A9C2" rotate={4} />

          {/* 9. Final Action Rhythm */}
          <KineticWord text="Paste" />
          <KineticWord text="once," />
          <KineticWord text="verify" muted />
          <KineticWord text="every" muted />
          <KineticWord text="span," />
          <KineticWord text="copy" />
          <KineticWord text="in" muted />
          <KineticWord text="one" muted />
          <KineticWord text="click." />

          {/* 10. Interactive Return-to-Bench Pill */}
          <button
            type="button"
            data-mf-pop
            data-mf-rot={0}
            onClick={onBackToBench}
            className="ml-[0.35em] inline-flex shrink-0 cursor-pointer items-center gap-2.5 rounded-full border-2 border-[#FAF3E4] bg-[#FAF3E4] px-[0.75em] py-[0.36em] font-mono text-[0.26em] font-bold tracking-[0.06em] text-[#141110] uppercase shadow-[0_14px_32px_rgba(0,0,0,0.45)] transition-transform hover:scale-105 hover:bg-[#FFD46E]"
          >
            <span>Open Brief Bench</span>
            <ArrowUp className="h-[1.2em] w-[1.2em]" />
          </button>
        </div>

        {/* Hairline Scroll Progress Track at Bottom of Manifesto Stage */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-10 bottom-10 left-10 h-[2px] overflow-hidden rounded-full bg-white/10"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-[#ef4a23] will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>

      {/* Mobile Compact Editorial Manifesto (Zero Horizontal Overflow) */}
      <div className="flex flex-col gap-6 px-5 py-20 md:hidden">
        <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#ef4a23] uppercase">
          05 / THE ANTI-ASSUMPTION MANIFESTO
        </span>

        <div className="flex flex-wrap gap-2">
          <span className="-rotate-3 rounded bg-[#EFCEBE] px-2.5 py-1 font-mono text-[11px] font-bold text-[#141110]">
            zero login
          </span>
          <span className="rotate-2 rounded bg-[#B9C48A] px-2.5 py-1 font-mono text-[11px] font-bold text-[#141110]">
            confirmed · not guessed
          </span>
          <span className="-rotate-2 rounded bg-[#EF4A23] px-2.5 py-1 font-mono text-[11px] font-bold text-[#FAF3E4]">
            0 invented
          </span>
          <span className="rotate-2 rounded bg-[#F6A9C2] px-2.5 py-1 font-mono text-[11px] font-bold text-[#141110]">
            to be confirmed
          </span>
        </div>

        <p className="font-sans text-3xl font-medium leading-[1.14] tracking-[-0.03em] text-[#FAF3E4]">
          <span className="text-[#6E7180]">Turning</span> vague chats into verified{' '}
          <span className="text-[#6E7180]">briefs.</span> Every claim{' '}
          <span className="text-[#6E7180]">checked verbatim.</span> Paste once, copy in one click.
        </p>

        <button
          type="button"
          onClick={onBackToBench}
          className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full bg-[#FAF3E4] px-5 py-2.5 font-mono text-xs font-bold text-[#141110] uppercase"
        >
          <span>Open Brief Bench</span>
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  )
}
