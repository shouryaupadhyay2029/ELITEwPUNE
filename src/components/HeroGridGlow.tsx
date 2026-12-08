import { useEffect, useRef } from 'react'

interface HeroGridGlowProps {
  containerRef: React.RefObject<HTMLElement | null>
}

interface CellState {
  energy: number
  ambientPhase: number
  ambientSpeed: number
  ambientThreshold: number
  hue: 'white' | 'emerald' | 'amber' | 'rose'
}

/**
 * Interactive & Living-Idle Small Square-Block Glow Matrix.
 * Renders a razor-sharp DPR-scaled grid of 30px square cells over the hero
 * video: individual small square blocks softly breathe/glow in idle state,
 * and ignite with smooth spring-like decay as the cursor glides across them.
 */
export function HeroGridGlow({ containerRef }: HeroGridGlowProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const CELL = 32
    let cols = 0
    let rows = 0
    let width = 0
    let height = 0
    let dpr = 1
    let cells: CellState[] = []
    let pointer = { x: -9999, y: -9999, active: false }
    let rafId = 0
    let isVisible = true

    const buildGrid = () => {
      const rect = container.getBoundingClientRect()
      width = Math.max(1, Math.floor(rect.width))
      height = Math.max(1, Math.floor(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      cols = Math.ceil(width / CELL)
      rows = Math.ceil(height / CELL)
      const total = cols * rows
      cells = new Array(total)

      for (let i = 0; i < total; i++) {
        const r = Math.random()
        const hue: CellState['hue'] =
          r < 0.72 ? 'white' : r < 0.84 ? 'emerald' : r < 0.93 ? 'amber' : 'rose'
        cells[i] = {
          energy: 0,
          ambientPhase: Math.random() * Math.PI * 2,
          ambientSpeed: 0.45 + Math.random() * 0.9,
          ambientThreshold: 0.78 + Math.random() * 0.19,
          hue,
        }
      }
    }

    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect()
      pointer = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      }
    }

    const onMouseLeave = () => {
      pointer.active = false
    }

    const ro = new ResizeObserver(buildGrid)
    ro.observe(container)
    buildGrid()

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.02 },
    )
    io.observe(container)

    container.addEventListener('mousemove', onMouseMove, { passive: true })
    container.addEventListener('mouseleave', onMouseLeave, { passive: true })

    const getColor = (hue: CellState['hue'], alpha: number) => {
      switch (hue) {
        case 'emerald':
          // Kolibrie Sage (#B9C48A)
          return `rgba(185, 196, 138, ${alpha})`
        case 'amber':
          // Kolibrie Butter (#FFD46E)
          return `rgba(255, 212, 110, ${alpha})`
        case 'rose':
          // Kolibrie Tomato (#EF4A23)
          return `rgba(239, 74, 35, ${alpha})`
        default:
          // Kolibrie Warm Cream (#FAF3E4)
          return `rgba(250, 243, 228, ${alpha})`
      }
    }

    let lastTime = performance.now()

    const render = (now: number) => {
      rafId = requestAnimationFrame(render)
      if (!isVisible || document.hidden) return

      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now
      const tSec = now * 0.001

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // 1. Subtle warm cream micro-square grid lines
      ctx.strokeStyle = 'rgba(250, 243, 228, 0.048)'
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let x = 0; x <= width; x += CELL) {
        ctx.moveTo(x + 0.5, 0)
        ctx.lineTo(x + 0.5, height)
      }
      for (let y = 0; y <= height; y += CELL) {
        ctx.moveTo(0, y + 0.5)
        ctx.lineTo(width, y + 0.5)
      }
      ctx.stroke()

      // 2. Excite small square blocks around pointer
      if (pointer.active && !reducedMotion) {
        const pCol = Math.floor(pointer.x / CELL)
        const pRow = Math.floor(pointer.y / CELL)
        const radius = 3
        for (let r = Math.max(0, pRow - radius); r <= Math.min(rows - 1, pRow + radius); r++) {
          for (let c = Math.max(0, pCol - radius); c <= Math.min(cols - 1, pCol + radius); c++) {
            const cx = c * CELL + CELL * 0.5
            const cy = r * CELL + CELL * 0.5
            const dist = Math.hypot(cx - pointer.x, cy - pointer.y)
            const maxDist = CELL * 3.1
            if (dist < maxDist) {
              const boost = Math.pow(1 - dist / maxDist, 1.8)
              const idx = r * cols + c
              if (cells[idx]) {
                cells[idx].energy = Math.max(cells[idx].energy, boost)
              }
            }
          }
        }
      }

      // 3. Draw glowing small square blocks (ambient breathing + interactive cursor trail)
      for (let r = 0; r < rows; r++) {
        const y = r * CELL
        // Slightly favor middle/upper horizon zone so text remains crisp and readable
        const ny = (y + CELL * 0.5) / height
        const verticalMask = ny < 0.08 ? ny / 0.08 : ny > 0.9 ? (1 - ny) / 0.1 : 1

        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c
          const cell = cells[idx]
          if (!cell) continue

          // Smooth decay of interactive energy
          if (cell.energy > 0.002) {
            cell.energy *= Math.exp(-3.4 * dt)
          } else {
            cell.energy = 0
          }

          // Living ambient twinkle for sparse individual square blocks
          let ambient = 0
          if (!reducedMotion) {
            const wave = Math.sin(tSec * cell.ambientSpeed + cell.ambientPhase) * 0.5 + 0.5
            if (wave > cell.ambientThreshold) {
              ambient = ((wave - cell.ambientThreshold) / (1 - cell.ambientThreshold)) * 0.36
            }
          } else if (cell.ambientThreshold > 0.94) {
            ambient = 0.14
          }

          const intensity = Math.min(1, (ambient + cell.energy * 0.85) * verticalMask)
          if (intensity <= 0.015) continue

          const x = c * CELL
          const inset = 2
          const size = CELL - inset * 2

          // Soft luminous fill inside the small square block
          ctx.fillStyle = getColor(cell.hue, intensity * 0.17)
          ctx.fillRect(x + inset, y + inset, size, size)

          // Crisp glowing 1px inner square border
          ctx.strokeStyle = getColor(cell.hue, intensity * 0.42)
          ctx.lineWidth = 1
          ctx.strokeRect(x + inset + 0.5, y + inset + 0.5, size - 1, size - 1)

          // Tiny corner pinpoint specular when brightly lit
          if (intensity > 0.38) {
            ctx.fillStyle = `rgba(250, 243, 228, ${(intensity - 0.35) * 0.65})`
            ctx.fillRect(x + inset, y + inset, 2, 2)
          }
        }
      }
    }

    rafId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
      io.disconnect()
      container.removeEventListener('mousemove', onMouseMove)
      container.removeEventListener('mouseleave', onMouseLeave)
    }
  }, [containerRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2]"
    />
  )
}
