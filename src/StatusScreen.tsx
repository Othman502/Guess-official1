import { useEffect, useMemo, useState } from 'react'
import { officials, photoUrl, shuffle } from './game'
import { playCorrect, playWrong } from './utils/sound'
import type { Official } from './types'

const ROUND_COUNT = 8
const TIMER_SECONDS = 5

function buildDeck(): Official[] {
  const former = officials.filter((item) => item.isFormer)
  const current = shuffle(officials.filter((item) => !item.isFormer))
  const half = Math.ceil(ROUND_COUNT / 2)
  const formerPicks = Array.from({ length: half }, (_, index) => former[index % Math.max(former.length, 1)]).filter(Boolean)
  const currentPicks = current.slice(0, ROUND_COUNT - formerPicks.length)
  return shuffle([...formerPicks, ...currentPicks])
}

export function StatusScreen({
  onExit,
  onCorrect,
}: {
  onExit: () => void
  onCorrect: () => void
}) {
  const deck = useMemo(() => buildDeck(), [])
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [picked, setPicked] = useState<'current' | 'former' | 'timeout' | null>(null)
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS)
  const current = deck[index]
  const done = !current

  useEffect(() => {
    if (!current || picked) return
    const started = Date.now()
    const timer = window.setInterval(() => {
      const left = Math.max(0, TIMER_SECONDS - (Date.now() - started) / 1000)
      setTimeLeft(left)
      if (left <= 0) {
        window.clearInterval(timer)
        setPicked('timeout')
        playWrong()
      }
    }, 100)
    return () => window.clearInterval(timer)
  }, [current, picked])

  function choose(answer: 'current' | 'former') {
    if (!current || picked) return
    const correct = answer === 'former' ? current.isFormer : !current.isFormer
    setPicked(answer)
    if (correct) {
      setScore((prev) => prev + 1)
      playCorrect()
      onCorrect()
    } else {
      playWrong()
    }
  }

  return (
    <main className="special-play status-screen">
      <header className="special-play-bar">
        <button type="button" className="ghost-btn" onClick={onExit}>→ رجوع</button>
        <strong>الحالي أم السابق؟</strong>
        <span>{done ? `${score}/${deck.length}` : `${Math.ceil(timeLeft)} ث`}</span>
      </header>
      {done || !current ? (
        <section className="special-play-done">
          <p>النتيجة {score} من {deck.length}</p>
          <button type="button" className="primary-btn" onClick={onExit}>العودة إلى أنماط أخرى</button>
        </section>
      ) : (
        <>
          <div className="status-card">
            <img src={photoUrl(current)} alt="" />
            <strong>{current.name}</strong>
            <span>{current.title}</span>
          </div>
          <div className="status-actions">
            <button type="button" disabled={Boolean(picked)} onClick={() => choose('current')}>حالي</button>
            <button type="button" disabled={Boolean(picked)} onClick={() => choose('former')}>سابق</button>
          </div>
          {picked && (
            <div className="special-play-feedback">
              <p>{current.isFormer ? 'هذا المنصب سابق' : 'هذا المنصب حالي'}</p>
              <button type="button" className="primary-btn" onClick={() => { setPicked(null); setTimeLeft(TIMER_SECONDS); setIndex((prev) => prev + 1) }}>
                {index + 1 >= deck.length ? 'عرض النتيجة' : 'التالي'}
              </button>
            </div>
          )}
        </>
      )}
    </main>
  )
}
