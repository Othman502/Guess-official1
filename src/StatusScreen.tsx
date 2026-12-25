import { useEffect, useMemo, useState } from 'react'
import { displayName, officials, photoUrl, pickAvoidingRecent, shuffle } from './game'
import { loadRecentOfficialIds, saveLastRoundIds } from './progress'
import { playCorrect, playWrong } from './utils/sound'
import type { Official } from './types'

const ROUND_COUNT = 8
const TIMER_SECONDS = 5

function buildDeck(): Official[] {
  const former = pickAvoidingRecent(officials.filter((item) => item.isFormer), Math.ceil(ROUND_COUNT / 2), loadRecentOfficialIds())
  const current = pickAvoidingRecent(
    officials.filter((item) => !item.isFormer),
    ROUND_COUNT - former.length,
    loadRecentOfficialIds(),
  )
  return shuffle([...former, ...current])
}

export function StatusScreen({
  onExit,
  onCorrect,
}: {
  onExit: () => void
  onCorrect: () => void
}) {
  const deck = useMemo(() => buildDeck(), [])
  useEffect(() => {
    saveLastRoundIds(deck.map((item) => item.id))
  }, [deck])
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
            <strong>{displayName(current)}</strong>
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
