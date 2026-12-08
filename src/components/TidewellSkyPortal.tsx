import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { TidewellPixelIcon } from './TidewellPixelIcons'

gsap.registerPlugin(ScrollTrigger)

const CLOUDFRONT_BASE =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/'

const SKY_PLATE_URL = `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(
  `${CLOUDFRONT_BASE}hf_20261118_061434_a222c9d2-715b-44b7-873f-0548d1624211.png`,
)}&w=2400&q=85`

const SKY_VIDEO_URL = `${CLOUDFRONT_BASE}hf_20261118_065029_a6ae2ebb-cd79-41fd-ae60-6b66fdda04ee.mp4`

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export function TidewellSkyPortal() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const mediaWrapRef = useRef<HTMLDivElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const deviceWrapRef = useRef<HTMLDivElement | null>(null)
  const deviceBodyRef = useRef<HTMLDivElement | null>(null)
  const blackoutRef = useRef<HTMLDivElement | null>(null)
  const labelRef = useRef<HTMLDivElement | null>(null)

  const [videoReady, setVideoReady] = useState(false)
  const [wordsRevealed, setWordsRevealed] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    const panel = panelRef.current
    const mediaWrap = mediaWrapRef.current
    const deviceWrap = deviceWrapRef.current
    const deviceBody = deviceBodyRef.current
    const blackout = blackoutRef.current
    if (!section || !panel || !mediaWrap || !deviceWrap || !deviceBody || !blackout) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion) {
      panel.style.clipPath = 'inset(0% 0% 0% 0% round 0px)'
      setWordsRevealed(true)
      return
    }

    let currentP = 0
    let rafId = 0
    let isVisible = false
    let revealed = false

    const video = videoRef.current
    if (video) {
      video.playbackRate = 0.6
    }

    // Gentle 1.6 rad/s floating sine bob + scroll-scrubbed 3D yaw (-11deg -> +11deg)
    const startTime = performance.now()
    const bobLoop = (now: number) => {
      if (isVisible) {
        const elapsed = (now - startTime) / 1000
        const yawT = clamp((currentP - 0.34) / 0.38, 0, 1)
        const yawDeg = -11 + yawT * 22
        const pitchDeg = 5 - yawT * 7
        const settleFade = 1 - clamp((currentP - 0.7) / 0.16, 0, 1)
        const bobPx = Math.sin(elapsed * 1.6) * 6.5 * settleFade
        deviceBody.style.transform = `translate3d(0, ${bobPx.toFixed(2)}px, 0) perspective(1000px) rotateY(${(yawDeg * settleFade).toFixed(2)}deg) rotateX(${(pitchDeg * settleFade).toFixed(2)}deg)`
      }
      rafId = window.requestAnimationFrame(bobLoop)
    }
    rafId = window.requestAnimationFrame(bobLoop)

    const applyProgress = (p: number) => {
      currentP = p
      const isMobile = window.innerWidth < 820

      // Phase 1 (0 -> 0.44): Rounded center dawn-sky window expands to full-bleed
      const growT = easeInOutCubic(clamp(p / 0.44, 0, 1))
      const topInset = (isMobile ? 28 : 26) * (1 - growT)
      const botInset = (isMobile ? 34 : 30) * (1 - growT)
      const sideInset = (isMobile ? 20 : 34) * (1 - growT)
      const radius = 18 * (1 - growT)
      panel.style.clipPath = `inset(${topInset.toFixed(2)}% ${sideInset.toFixed(2)}% ${botInset.toFixed(2)}% ${sideInset.toFixed(2)}% round ${radius.toFixed(1)}px)`

      // Sky plate + Kling clouds scale 1.18 -> 1.0 as window opens
      const mediaScale = 1.18 - 0.18 * growT
      mediaWrap.style.transform = `scale(${mediaScale.toFixed(4)})`

      // Phase 2 (>= 0.34): Reveal blur-unblur corner editorial headlines
      if (p >= 0.34 && !revealed) {
        revealed = true
        setWordsRevealed(true)
      } else if (p < 0.14 && revealed) {
        revealed = false
        setWordsRevealed(false)
      }

      // Phase 3 (0.72 -> 0.98): Dive smoothly into the Verifier Unit's obsidian CRT/OLED viewport (50% 44%)
      const zoomRaw = clamp((p - 0.72) / 0.25, 0, 1)
      const q = Math.pow(zoomRaw, 1.55)
      const baseScale = 0.62 + 0.38 * growT
      const devScale = baseScale * (1 + q * q * 11.5)
      deviceWrap.style.transform = `translate3d(-50%, -50%, 0) scale(${devScale.toFixed(4)})`

      if (labelRef.current) {
        labelRef.current.style.opacity = `${clamp(1 - zoomRaw * 3.2, 0, 1).toFixed(3)}`
      }

      // Fade blackout (#141110) smoothly as you enter the dark verifier viewport -> #guardrail
      const blackOpacity = clamp((q - 0.28) / 0.48, 0, 1)
      blackout.style.opacity = blackOpacity.toFixed(3)

      if (blackOpacity >= 0.65) {
        document.documentElement.setAttribute('data-kolibrie-theme', 'dark')
      } else if (p < 0.72) {
        document.documentElement.removeAttribute('data-kolibrie-theme')
      }
    }

    applyProgress(0)

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      refreshPriority: 2,
      invalidateOnRefresh: true,
      onToggle: (self) => {
        isVisible = self.isActive
        if (video) {
          if (self.isActive) {
            video.playbackRate = 0.6
            void video.play().catch(() => {})
          } else {
            video.pause()
          }
        }
      },
      onUpdate: (self) => {
        applyProgress(self.progress)
      },
    })

    return () => {
      st.kill()
      window.cancelAnimationFrame(rafId)
      video?.pause()
    }
  }, [])

  return (
    <section
      id="portal"
      ref={sectionRef}
      aria-label="Proofreading lens transition"
      className="relative h-[165vh] lg:h-[215vh]"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Resting Cream Backdrop Eyebrow visible BEFORE the dawn-sky window expands */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-10 z-0 flex flex-col items-center gap-2 px-4 text-center"
        >
          <span className="font-mono text-[10.5px] font-bold tracking-[0.16em] text-[#ef4a23] uppercase">
            03 / SCOPE VERIFIER UNIT · SCROLL TO DIVE INSIDE
          </span>
          <p className="font-serif text-xl tracking-[-0.02em] text-[#141110]/70 sm:text-2xl">
            Zoom past polite AI guesswork into deterministic code.
          </p>
        </div>

        {/* Expanding Dawn-Sky Clip-Path Window */}
        <div
          ref={panelRef}
          className="relative z-10 h-full w-full overflow-hidden bg-[#c0c9d9]"
          style={{
            clipPath: 'inset(26% 34% 30% 34% round 18px)',
            willChange: 'clip-path',
          }}
        >
          {/* Sky Plate + 0.6x Drifting Clouds Loop */}
          <div ref={mediaWrapRef} className="absolute -inset-[4%] will-change-transform">
            <img
              src={SKY_PLATE_URL}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <video
              ref={videoRef}
              src={SKY_VIDEO_URL}
              muted
              loop
              playsInline
              preload="metadata"
              onPlaying={() => setVideoReady(true)}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                videoReady ? 'opacity-[0.78]' : 'opacity-0'
              }`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#faf3e4]/15 via-transparent to-[#141110]/15"
            />
          </div>

          {/* Top-Left Blur-Unblur Editorial Headline */}
          <div className="pointer-events-none absolute top-20 left-5 z-20 sm:top-24 sm:left-10 lg:top-24 lg:left-12">
            <p className="flex flex-wrap gap-x-[0.26em] font-sans text-3xl font-medium tracking-[-0.035em] sm:text-5xl lg:text-[62px]">
              {[
                { text: 'Not', muted: true, delay: 0 },
                { text: 'just', muted: true, delay: 110 },
                { text: 'summaries', muted: false, delay: 220 },
              ].map((w) => (
                <span
                  key={w.text}
                  style={{ transitionDelay: `${w.delay}ms` }}
                  className={`inline-block transition-all duration-700 ease-out ${
                    w.muted ? 'text-[#7b7582]' : 'text-[#141110]'
                  } ${
                    wordsRevealed
                      ? 'translate-y-0 opacity-100 blur-0'
                      : 'translate-y-[0.35em] opacity-0 blur-[6px]'
                  }`}
                >
                  {w.text}
                </span>
              ))}
            </p>
          </div>

          {/* Bottom-Right Blur-Unblur Editorial Headline */}
          <div className="pointer-events-none absolute right-5 bottom-10 z-20 text-right sm:right-10 sm:bottom-12 lg:right-12 lg:bottom-14">
            <p className="flex flex-wrap justify-end gap-x-[0.26em] font-sans text-3xl font-medium tracking-[-0.035em] sm:text-5xl lg:text-[62px]">
              {[
                { text: 'Verified', muted: false, delay: 360 },
                { text: 'specs', muted: false, delay: 470 },
                { text: 'that', muted: true, delay: 580 },
                { text: 'hold', muted: false, delay: 690 },
              ].map((w) => (
                <span
                  key={w.text}
                  style={{ transitionDelay: `${w.delay}ms` }}
                  className={`inline-block transition-all duration-700 ease-out ${
                    w.muted ? 'text-[#7b7582]' : 'text-[#141110]'
                  } ${
                    wordsRevealed
                      ? 'translate-y-0 opacity-100 blur-0'
                      : 'translate-y-[0.35em] opacity-0 blur-[6px]'
                  }`}
                >
                  {w.text}
                </span>
              ))}
            </p>
          </div>

          {/* ORIGINAL BRIEFREADY MK-01 TACTILE HARDWARE VERIFIER UNIT (Replaces borrowed camera!) */}
          <div
            ref={deviceWrapRef}
            className="pointer-events-none absolute top-[50%] left-1/2 z-20 w-[min(82vw,340px)] sm:w-[390px] lg:w-[420px]"
            style={{
              transformOrigin: '50% 44%',
              transform: 'translate3d(-50%, -50%, 0) scale(0.62)',
              willChange: 'transform',
            }}
          >
            <div ref={deviceBodyRef} className="will-change-transform">
              {/* Outer Cream-Matte Anodized Chassis with 3D Extruded Bottom Lip & Specular Bevel */}
              <div
                role="img"
                aria-label="BriefReady MK-01 tactile hardware scope verifier displaying live quote span verification"
                className="relative rounded-[26px] border border-white/85 p-4 sm:p-5"
                style={{
                  background:
                    'linear-gradient(155deg, #fbf7ef 0%, #f1e9dc 52%, #e3d8c7 100%)',
                  boxShadow:
                    '0 10px 0 #cfc3b1, 0 11px 0 #b8ab97, 0 38px 54px -12px rgba(34, 28, 44, 0.38), inset 0 2px 1px rgba(255, 255, 255, 0.95), inset 0 -2px 5px rgba(20, 17, 16, 0.08)',
                }}
              >
                {/* Top Hardware Header Strip: Speaker Perforations + Model Stamp + LED + Anodized Tomato Key */}
                <div className="mb-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {/* Tactile 6-Dot Machined Speaker Grille */}
                    <div className="grid grid-cols-3 gap-[3.5px]" aria-hidden="true">
                      {Array.from({ length: 6 }).map((_, idx) => (
                        <span
                          key={idx}
                          className="h-[4px] w-[4px] rounded-full bg-[#141110]/35 shadow-[inset_0_1px_1px_rgba(0,0,0,0.45),0_1px_0_rgba(255,255,255,0.8)]"
                        />
                      ))}
                    </div>
                    <div className="leading-none">
                      <div className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-[#141110]/70 uppercase">
                        BRIEFREADY // MK-01
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[8.5px] font-semibold text-[#141110]/50 uppercase">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_#10b981]" />
                        <span>4-LAYER SPAN LOCK</span>
                      </div>
                    </div>
                  </div>

                  {/* Machined Tomato Anodized Hardware Button */}
                  <div className="flex items-center gap-2">
                    <span
                      className="rounded-full border border-[#141110]/15 bg-[#ffd46e] px-2 py-0.5 font-mono text-[8.5px] font-extrabold tracking-[0.06em] text-[#141110] uppercase"
                      style={{
                        boxShadow:
                          'inset 0 1px 0 rgba(255,255,255,0.7), 0 2px 0 rgba(20,17,16,0.2)',
                      }}
                    >
                      0 INVENTED
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-5 w-5 rounded-full border border-[#a82c0e]/40 bg-[#ef4a23]"
                      style={{
                        boxShadow:
                          'inset 0 2px 2px rgba(255,255,255,0.45), 0 2px 0 #a82c0e, 0 4px 8px rgba(239,74,35,0.35)',
                      }}
                    />
                  </div>
                </div>

                {/* Center Recessed Obsidian Glass Verifier Aperture (Zoom Target -> Seamless #141110 Night Entry!) */}
                <div
                  className="relative overflow-hidden rounded-[14px] border-2 border-[#141110] bg-[#141110] p-3.5 text-[#faf3e4] sm:p-4"
                  style={{
                    boxShadow:
                      'inset 0 4px 12px rgba(0,0,0,0.85), 0 1px 0 rgba(255,255,255,0.85)',
                  }}
                >
                  {/* Diagonal Glass Specular Glare */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 -right-8 h-32 w-48 rotate-12 bg-gradient-to-b from-white/[0.08] to-transparent"
                  />

                  {/* Screen Status Header */}
                  <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2 font-mono text-[9px] tracking-[0.1em] uppercase">
                    <span className="text-[#ef4a23]">● LIVE PROOF APERTURE</span>
                    <span className="text-[#faf3e4]/45">TEMP 0.1 · STRICT</span>
                  </div>

                  {/* Verified Live Evidence Readout Rows */}
                  <div className="space-y-2 font-mono text-[10.5px] sm:text-[11px]">
                    <div className="flex items-center justify-between gap-2 rounded bg-white/[0.04] px-2 py-1.5">
                      <span className="truncate text-[#b9c48a]">
                        [19..40] &ldquo;website for my bakery&rdquo;
                      </span>
                      <span className="shrink-0 rounded bg-[#b9c48a]/20 px-1.5 py-0.5 text-[8.5px] font-bold text-[#b9c48a]">
                        QUOTED
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded bg-white/[0.04] px-2 py-1.5">
                      <span className="truncate text-[#ffd46e]">
                        [12..18] &ldquo;modern&rdquo; · &ldquo;ASAP&rdquo;
                      </span>
                      <span className="shrink-0 rounded bg-[#ffd46e]/20 px-1.5 py-0.5 text-[8.5px] font-bold text-[#ffd46e]">
                        UNCLEAR
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded bg-white/[0.04] px-2 py-1.5">
                      <span className="truncate text-[#f6a9c2]">
                        AXIS 04 · Budget &amp; Ownership
                      </span>
                      <span className="shrink-0 rounded bg-[#f6a9c2]/20 px-1.5 py-0.5 text-[8.5px] font-bold text-[#f6a9c2]">
                        TBC
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Recessed Tactile Hardware Keys */}
                <div className="mt-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {[
                      { label: 'CONFIRMED', dot: '#b9c48a' },
                      { label: 'UNCLEAR', dot: '#ffd46e' },
                      { label: 'MISSING', dot: '#f6a9c2' },
                    ].map((key) => (
                      <span
                        key={key.label}
                        className="inline-flex items-center gap-1 rounded-[6px] border border-[#141110]/15 bg-[#faf5ec] px-2 py-1 font-mono text-[8px] font-bold tracking-[0.04em] text-[#141110]/80"
                        style={{
                          boxShadow:
                            '0 2px 0 rgba(20,17,16,0.16), inset 0 1px 0 rgba(255,255,255,0.9)',
                        }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: key.dot }}
                        />
                        {key.label}
                      </span>
                    ))}
                  </div>

                  {/* Subtle Optical Slot Engraving */}
                  <div
                    aria-hidden="true"
                    className="h-2.5 w-12 rounded-full bg-[#141110]/85 shadow-[inset_0_2px_3px_rgba(0,0,0,0.8),0_1px_0_rgba(255,255,255,0.8)]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Crisp Floating Proof Snapshot Tag */}
          <div
            ref={labelRef}
            className="pointer-events-none absolute bottom-10 left-5 z-20 hidden items-center gap-2 rounded-full border border-[#141110]/15 bg-[#faf3e4]/85 px-3.5 py-1.5 backdrop-blur-md sm:inline-flex lg:bottom-14 lg:left-12"
          >
            <TidewellPixelIcon name="shield" className="h-4 w-4" />
            <span className="font-mono text-[10.5px] font-bold tracking-[0.06em] text-[#141110] uppercase">
              MK-01 Scope Aperture · Diving into 4-Layer Guardrail
            </span>
          </div>

          {/* Seamless Lens-Blackout Veil -> #141110 Night Guardrail */}
          <div
            ref={blackoutRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 bg-[#141110] opacity-0"
            style={{ willChange: 'opacity' }}
          />
        </div>
      </div>
    </section>
  )
}
