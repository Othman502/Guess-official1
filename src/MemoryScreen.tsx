import { useEffect, useMemo, useRef, useState } from 'react'
import { officials, photoUrl, shuffle } from './game'
import { playCorrect, playWrong } from './utils/sound'
import type { Official } from './types'

interface MemoryCard {
  key: string
  official: Official
  kind: 'face' | 'label'
}

function buildDeck(): MemoryCard[] {
  const picked = shuffle(officials).slice(0, 6)
  return shuffle(
    picked.flatMap((official) => [
      { key: `${official.id}-face`, official, kind: 'face' as const },
      { key: `${official.id}-label`, official, kind: 'label' as const },
    ]),
  )
}

export function MemoryScreen({ onExit }: { onExit: () => void }) {
  const [deck, setDeck] = useState(() => buildDeck())
  const [flipped, setFlipped] = useState<string[]>([])
  const [matched, setMatched] = useState<string[]>([])
  const [moves, setMoves] = useState(0)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [lock, setLock] = useState(false)
  const startedRef = useRef(0)
  const done = matched.length === deck.length

  useEffect(() => {
    if (startedRef.current === 0) startedRef.current = Date.now()
    if (done) return
    const timer = window.setInterval(() => setElapsedMs(Date.now() - startedRef.current), 200)
    return () => window.clearInterval(timer)
  }, [done])

  const cards = useMemo(() => deck, [deck])

  function flip(key: string) {
    if (lock || done || flipped.includes(key) || matched.includes(key)) return
    const next = [...flipped, key]
    setFlipped(next)
    if (next.length < 2) return
    setMoves((prev) => prev + 1)
    const [first, second] = next.map((item) => cards.find((card) => card.key === item))
    if (first && second && first.official.id === second.official.id && first.kind !== second.kind) {
      playCorrect()
      setMatched((prev) => [...prev, first.key, second.key])
      setFlipped([])
      return
    }
    playWrong()
    setLock(true)
    window.setTimeout(() => {
      setFlipped([])
      setLock(false)
    }, 700)
  }

  function restart() {
    setDeck(buildDeck())
    setFlipped([])
    setMatched([])
    setMoves(0)
    setElapsedMs(0)
    setLock(false)
    startedRef.current = Date.now()
    setElapsedMs(0)
  }

  return (
    <main className="special-play memory-screen">
      <header className="special-play-bar">
        <button type="button" className="ghost-btn" onClick={onExit}>→ رجوع</button>
        <strong>لعبة الذاكرة</strong>
        <span>{moves} حركة · {(elapsedMs / 1000).toFixed(1)} ث</span>
      </header>
      <div className="memory-grid">
        {cards.map((card) => {
          const open = flipped.includes(card.key) || matched.includes(card.key)
          return (
            <button
              key={card.key}
              type="button"
              className={`memory-card ${open ? 'is-open' : ''} ${matched.includes(card.key) ? 'is-matched' : ''}`}
              onClick={() => flip(card.key)}
            >
              {open ? (
                card.kind === 'face' ? (
                  <img src={photoUrl(card.official)} alt="" />
                ) : (
                  <span>
                    <strong>{card.official.name}</strong>
                    <em>{card.official.title}</em>
                  </span>
                )
              ) : (
                <img className="memory-back" src="/syrian-golden-eagle.svg" alt="" />
              )}
            </button>
          )
        })}
      </div>
      {done && (
        <div className="special-play-feedback">
          <p>اكتملت خلال {moves} حركة و{(elapsedMs / 1000).toFixed(1)} ثانية</p>
          <button type="button" className="primary-btn" onClick={restart}>جولة جديدة</button>
        </div>
      )}
    </main>
  )
}
