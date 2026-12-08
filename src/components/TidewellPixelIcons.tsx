import type { CSSProperties } from 'react'

export type PixelIconName = 'quote' | 'shield' | 'magnifier' | 'spark' | 'doc' | 'check'

const PALETTE: Record<string, string> = {
  k: '#141110', // espresso ink
  b: '#7DA3BB', // Tidewell harbour blue
  w: '#FAF3E4', // Kolibrie cream
  p: '#DDAD95', // Tidewell peach
  t: '#EF4A23', // Kolibrie tomato
  y: '#FFD46E', // Kolibrie butter
  s: '#B9C48A', // Kolibrie sage
}

const GRIDS: Record<PixelIconName, string[]> = {
  quote: [
    '.........',
    '.kkk.kkk.',
    'kbbk.kbbk',
    'kbwk.kbwk',
    'kbbk.kbbk',
    '.kk...kk.',
    '..k....k.',
    '.k....k..',
    '.........',
  ],
  shield: [
    '...kkk...',
    '.kkssskk.',
    'ksswwwssk',
    'kswkkkwsk',
    'ksswkwssk',
    '.ksswssk.',
    '..ksssk..',
    '...kkk...',
    '....k....',
  ],
  magnifier: [
    '..kkkk...',
    '.kbbbbk..',
    'kbwwbbbk.',
    'kbwbbbbk.',
    '.kbbbbk..',
    '..kkkkk..',
    '.....kpk.',
    '......kpk',
    '.......kk',
  ],
  spark: [
    '....t....',
    '.p..k..p.',
    '...kyk...',
    '..kyyyk..',
    'tkyywykkt',
    '..kyyyk..',
    '...kyk...',
    '.p..k..p.',
    '....t....',
  ],
  doc: [
    '.kkkkkk..',
    'kwwwwwkk.',
    'kwbbbwkwk',
    'kwwwwwwwk',
    'kwbbbbbwk',
    'kwwwwwwwk',
    'kwtttwbwk',
    'kwwwwwwwk',
    '.kkkkkkk.',
  ],
  check: [
    '..kkkkk..',
    '.ksssssk.',
    'ksssssswk',
    'ksswkswsk',
    'ksswwwssk',
    'kssswsssk',
    '.ksssssk.',
    '..kkkkk..',
    '.........',
  ],
}

interface TidewellPixelIconProps {
  name: PixelIconName
  className?: string
  style?: CSSProperties
}

export function TidewellPixelIcon({ name, className, style }: TidewellPixelIconProps) {
  const rows = GRIDS[name]
  return (
    <svg
      viewBox="0 0 9 9"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
      style={style}
    >
      {rows.map((row, y) =>
        Array.from(row).map((ch, x) => {
          const fill = PALETTE[ch]
          if (!fill) return null
          return <rect key={`${x}-${y}`} x={x} y={y} width={1.03} height={1.03} fill={fill} />
        }),
      )}
    </svg>
  )
}

export function TidewellSparkle({
  className,
  color = '#F4E3D3',
}: {
  className?: string
  color?: string
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={className}
      fill={color}
    >
      <path d="M10 0c.8 5.6 3.6 8.6 10 10-6.4 1.4-9.2 4.4-10 10-.8-5.6-3.6-8.6-10-10 6.4-1.4 9.2-4.4 10-10z" />
    </svg>
  )
}
