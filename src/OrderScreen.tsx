import { useMemo, useState } from 'react'
import { officials, photoUrl, shuffle } from './game'
import { pickDistinctSenioritySet, seniorityLevel } from './seniority'
import { hapticCorrect, hapticWrong } from './utils/haptics'
import { playCorrect, playWrong } from './utils/sound'
import type { Official } from './types'

const ROUND = 5

export function OrderScreen({
  onExit,
  onCorrect,
}: {
  onExit: () => void
  onCorrect: () => void
}) {
  const [size, setSize] = useState(2)
  const [started, setStarted] = useState(false)
  const questions = useMemo(() => {
    if (!started) return []
    const next: Official[][] = []
    for (let i = 0; i < ROUND; i += 1) {
      const set = pickDistinctSenioritySet(officials, size)
      if (set) next.push(set)
    }
    return next
  }, [size, started])
  const [index, setIndex] = useState(0)
  const [order, setOrder] = useState<string[]>([])
  const [locked, setLocked] = useState(false)
  const [score, setScore] = useState(0)
  const current = questions[index]
  const shown = useMemo(() => (current ? shuffle(current) : []), [current])

  function start() {
    setStarted(true)
    setIndex(0)
    setOrder([])
    setLocked(false)
    setScore(0)
  }

  function tap(id: string) {
    if (!current || locked) return
    if (size === 2) {
      const higher = [...current].sort((a, b) => seniorityLevel(b) - seniorityLevel(a))[0]
      const correct = id === higher.id
      setLocked(true)
      if (correct) {
        setScore((prev) => prev + 1)
        playCorrect()
        hapticCorrect()
        onCorrect()
      } else {
        playWrong()
        hapticWrong()
      }
      return
    }
    setOrder((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  function confirmOrder() {
    if (!current || order.length !== current.length) return
    const expected = [...current].sort((a, b) => seniorityLevel(b) - seniorityLevel(a)).map((item) => item.id)
    const correct = expected.every((id, i) => id === order[i])
    setLocked(true)
    if (correct) {
      setScore((prev) => prev + 1)
      playCorrect()
      hapticCorrect()
      onCorrect()
    } else {
      playWrong()
      hapticWrong()
    }
  }

  if (!started) {
    return (
      <main className="special-play screen-enter">
        <header className="special-play-bar">
          <button type="button" className="ghost-btn" onClick={onExit}>
            → رجوع
          </button>
          <strong>رتّبهم حسب المنصب</strong>
          <span />
        </header>
        <section className="tourney-setup">
          <div className="tourney-count">
            <span>عدد الشخصيات في السؤال</span>
            <div className="tourney-stepper">
              <button type="button" onClick={() => setSize((prev) => Math.max(2, prev - 1))} disabled={size <= 2}>
                −
              </button>
              <strong>{size}</strong>
              <button type="button" onClick={() => setSize((prev) => Math.min(6, prev + 1))} disabled={size >= 6}>
                +
              </button>
            </div>
          </div>
          <p className="special-play-prompt">
            {size === 2 ? 'مع شخصيتين تضغط على صاحب المنصب الأعلى.' : 'مع 3 شخصيات فأكثر ترتّب من الأعلى إلى الأدنى.'}
          </p>
          <button type="button" className="primary-btn" onClick={start}>
            ابدأ
          </button>
        </section>
      </main>
    )
  }

  if (!current) {
    return (
      <main className="special-play screen-enter">
        <section className="special-play-done">
          <h2>انتهت جولة الترتيب</h2>
          <p>
            {score}/{questions.length}
          </p>
          <button type="button" className="primary-btn" onClick={onExit}>
            العودة إلى أنماط أخرى
          </button>
        </section>
      </main>
    )
  }

  return (
    <main className="special-play order-screen screen-enter">
      <header className="special-play-bar">
        <button type="button" className="ghost-btn" onClick={onExit}>
          → رجوع
        </button>
        <strong>رتّبهم حسب المنصب</strong>
        <span>
          {index + 1}/{questions.length}
        </span>
      </header>
      <p className="special-play-prompt">
        {size === 2 ? 'من صاحب المنصب الأعلى؟' : 'اضغط الأسماء من المنصب الأعلى إلى الأدنى.'}
      </p>
      <div className="order-list">
        {(size === 2 ? current : shown).map((official) => {
          const rank = order.indexOf(official.id)
          return (
            <button
              key={official.id}
              type="button"
              className={`order-card ${rank >= 0 ? 'is-picked' : ''}`}
              onClick={() => tap(official.id)}
              disabled={locked}
            >
              <img src={photoUrl(official)} alt="" />
              <span>
                <strong>{official.name}</strong>
                <em>{locked ? official.title : 'المنصب مخفي حتى الإجابة'}</em>
              </span>
              {rank >= 0 && <b>{rank + 1}</b>}
            </button>
          )
        })}
      </div>
      {size > 2 && !locked && (
        <button type="button" className="primary-btn" disabled={order.length !== current.length} onClick={confirmOrder}>
          تأكيد الترتيب
        </button>
      )}
      {locked && (
        <button
          type="button"
          className="primary-btn"
          onClick={() => {
            setIndex((prev) => prev + 1)
            setOrder([])
            setLocked(false)
          }}
        >
          {index + 1 >= questions.length ? 'عرض النتيجة' : 'السؤال التالي'}
        </button>
      )}
    </main>
  )
}
