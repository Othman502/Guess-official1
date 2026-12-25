import type { MilitaryRankId } from './records'

const GOLD = '#b9a779'
const BOARD = '#260f14'

function starPoints(cx: number, cy: number, radius: number): string {
  const points: string[] = []
  for (let i = 0; i < 5; i += 1) {
    const outer = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    const inner = outer + Math.PI / 5
    points.push(`${cx + Math.cos(outer) * radius},${cy + Math.sin(outer) * radius}`)
    points.push(`${cx + Math.cos(inner) * radius * 0.4},${cy + Math.sin(inner) * radius * 0.4}`)
  }
  return points.join(' ')
}

function Stars({ count, y }: { count: number; y: number }) {
  if (count <= 0) return null
  const gap = 11
  const start = 24 - ((count - 1) * gap) / 2
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <polygon key={index} points={starPoints(start + index * gap, y, 4.4)} fill={GOLD} />
      ))}
    </>
  )
}

function Eagle({ y }: { y: number }) {
  return <image href="/syrian-golden-eagle.svg" x="8" y={y} width="32" height="24" />
}

function Sabres({ y }: { y: number }) {
  return (
    <g stroke={GOLD} strokeWidth="1.7" strokeLinecap="round" fill="none">
      <path d={`M14 ${y + 12} L34 ${y}`} />
      <path d={`M34 ${y + 12} L14 ${y}`} />
      <path d={`M13.2 ${y + 13.2} L16.4 ${y + 10}`} />
      <path d={`M34.8 ${y + 13.2} L31.6 ${y + 10}`} />
    </g>
  )
}

function Chevrons() {
  return (
    <g fill="none" stroke={GOLD} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 28 L24 18 L36 28" />
      <path d="M12 38 L24 28 L36 38" />
      <path d="M12 48 L24 38 L36 48" />
    </g>
  )
}

function NcoBar() {
  return <rect x="10" y="52" width="28" height="4.2" rx="1.2" fill={GOLD} />
}

export function RankInsignia({
  rankId,
  size = 44,
  title,
}: {
  rankId: MilitaryRankId
  size?: number
  title?: string
}) {
  const width = Math.round(size * 0.75)
  return (
    <svg
      className="rank-insignia"
      viewBox="0 0 48 64"
      width={width}
      height={size}
      role="img"
      aria-label={title ?? 'شارة الرتبة'}
    >
      <rect x="1.4" y="1.4" width="45.2" height="61.2" rx="6" fill={BOARD} stroke={GOLD} strokeWidth="1.8" />
      {rankId === 'raqib' && <Chevrons />}
      {rankId === 'musaid' && (
        <>
          <Eagle y={14} />
          <NcoBar />
        </>
      )}
      {rankId === 'musaid-awwal' && (
        <>
          <Eagle y={6} />
          <Stars count={2} y={38} />
          <NcoBar />
        </>
      )}
      {rankId === 'mulazim' && <Stars count={1} y={32} />}
      {rankId === 'mulazim-awwal' && <Stars count={2} y={32} />}
      {rankId === 'naqib' && <Stars count={3} y={32} />}
      {rankId === 'raid' && <Eagle y={20} />}
      {rankId === 'muqaddam' && (
        <>
          <Eagle y={10} />
          <Stars count={1} y={44} />
        </>
      )}
      {rankId === 'aqid' && (
        <>
          <Eagle y={10} />
          <Stars count={2} y={44} />
        </>
      )}
      {rankId === 'amid' && (
        <>
          <Eagle y={8} />
          <Stars count={3} y={44} />
        </>
      )}
      {rankId === 'liwa' && (
        <>
          <Eagle y={8} />
          <Sabres y={38} />
        </>
      )}
      {rankId === 'imad' && (
        <>
          <Eagle y={4} />
          <Stars count={1} y={32} />
          <Sabres y={40} />
        </>
      )}
      {rankId === 'imad-awwal' && (
        <>
          <Eagle y={4} />
          <Stars count={2} y={32} />
          <Sabres y={40} />
        </>
      )}
      {rankId === 'fariq' && (
        <>
          <Eagle y={3} />
          <Stars count={3} y={31} />
          <Sabres y={41} />
        </>
      )}
    </svg>
  )
}
