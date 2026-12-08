import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Exact #5 Kolibrie Studio 8 Tomato Abstract Geometric SVG Marks Marquee
 * with ScrollTrigger direction-flipping velocity + scrubbed horizontal drift.
 */
export function KolibrieIconMarquee() {
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const driftRef = useRef<HTMLDivElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const wrapper = wrapperRef.current
    const drift = driftRef.current
    const track = trackRef.current
    if (!wrapper || !drift || !track) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      // Continuous seamless infinite loop
      const loop = gsap.to(track, {
        xPercent: -50,
        duration: 24,
        ease: 'none',
        repeat: -1,
      })

      // Exact #5 Kolibrie: flip direction smoothly based on scroll direction
      ScrollTrigger.create({
        trigger: wrapper,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const dir = self.direction === -1 ? -1 : 1
          gsap.to(loop, {
            timeScale: dir * (1 + Math.min(1.6, Math.abs(self.getVelocity()) / 1400)),
            duration: 0.45,
            ease: 'power2.out',
            overwrite: true,
          })
        },
      })

      // Subtle scrubbed horizontal drift across scroll
      gsap.fromTo(
        drift,
        { xPercent: 4 },
        {
          xPercent: -4,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapper,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.4,
          },
        },
      )
    }, wrapper)

    return () => ctx.revert()
  }, [])

  const icons = [
    (
      <svg key="arches" viewBox="0 0 64 64" className="h-9 w-9 sm:h-11 sm:w-11" fill="none">
        <path
          d="M12 52V28a10 10 0 0 1 20 0v24M32 52V28a10 10 0 0 1 20 0v24"
          stroke="#ef4a23"
          strokeWidth="8"
          strokeLinecap="round"
        />
      </svg>
    ),
    (
      <svg key="sparkle" viewBox="0 0 64 64" className="h-9 w-9 sm:h-11 sm:w-11" fill="#ef4a23">
        <path d="M32 4C35 22 42 29 60 32C42 35 35 42 32 60C29 42 22 35 4 32C22 29 29 22 32 4Z" />
      </svg>
    ),
    (
      <svg key="cross-circle" viewBox="0 0 64 64" className="h-9 w-9 sm:h-11 sm:w-11" fill="none">
        <circle cx="32" cy="32" r="22" stroke="#ef4a23" strokeWidth="6.5" />
        <path d="M32 10v44M10 32h44" stroke="#ef4a23" strokeWidth="6.5" />
      </svg>
    ),
    (
      <svg key="asterisk" viewBox="0 0 64 64" className="h-9 w-9 sm:h-11 sm:w-11" fill="none">
        <path
          d="M32 8v48M11.2 20l41.6 24M52.8 20L11.2 44"
          stroke="#ef4a23"
          strokeWidth="7.5"
          strokeLinecap="round"
        />
      </svg>
    ),
    (
      <svg key="double-d" viewBox="0 0 64 64" className="h-9 w-9 sm:h-11 sm:w-11" fill="#ef4a23">
        <path d="M6 14h11a18 18 0 0 1 0 36H6V14zm26 0h11a18 18 0 0 1 0 36H32V14z" />
      </svg>
    ),
    (
      <svg key="waves" viewBox="0 0 64 64" className="h-9 w-9 sm:h-11 sm:w-11" fill="none">
        <path
          d="M8 20c6-5 12-5 18 0s12 5 18 0 8-3 12 0M8 33c6-5 12-5 18 0s12 5 18 0 8-3 12 0M8 46c6-5 12-5 18 0s12 5 18 0 8-3 12 0"
          stroke="#ef4a23"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
    ),
    (
      <svg key="diamonds" viewBox="0 0 64 64" className="h-9 w-9 sm:h-11 sm:w-11" fill="#ef4a23">
        <rect x="26" y="8" width="12" height="12" transform="rotate(45 32 14)" />
        <rect x="26" y="44" width="12" height="12" transform="rotate(45 32 50)" />
        <rect x="8" y="26" width="12" height="12" transform="rotate(45 14 32)" />
        <rect x="44" y="26" width="12" height="12" transform="rotate(45 50 32)" />
      </svg>
    ),
    (
      <svg key="halfsun" viewBox="0 0 64 64" className="h-9 w-9 sm:h-11 sm:w-11" fill="#ef4a23">
        <path d="M12 34a20 20 0 0 1 40 0H12z" />
        <rect x="10" y="39" width="44" height="5" rx="2.5" />
        <rect x="14" y="48" width="36" height="5" rx="2.5" />
      </svg>
    ),
  ]

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="overflow-hidden border-y-2 border-[#141110]/12 bg-[#faf3e4] py-5"
    >
      <div ref={driftRef} className="-ml-[8%] w-[116%]">
        <div ref={trackRef} className="flex w-max items-center will-change-transform">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center">
              {icons.map((icon, idx) => (
                <div
                  key={`${dup}-${idx}`}
                  className="mx-7 flex h-14 w-16 shrink-0 items-center justify-center transition-transform duration-300 hover:scale-110 sm:mx-11 sm:w-20"
                >
                  {icon}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
