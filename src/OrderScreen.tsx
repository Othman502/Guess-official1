import { useEffect, useMemo, useRef, useState } from 'react'
import { displayName, officials, photoUrl, shuffle } from './game'
import { ModeHelpButton } from './ModeHelp'
import { streakMultiplier } from './points'
import { pickDistinctSenioritySet, seniorityLabel, seniorityLevel } from './seniority'
import { hapticCorrect, hapticWrong } from './utils/haptics'
import { playCorrect, playWrong } from './utils/sound'
import type { Official } from './types'

const LEVELS = [2, 3, 4, 5, 6] as const
const QUESTIONS_PER_LEVEL = 2
const TIMER_SECONDS = 25

function expectedOrder(list: Official[]): Official[] {
  return [...list].sort((a, b) => seniorityLevel(b) - seniorityLevel(a))
}

function hierarchyReason(list: Official[]): string {
  const ordered = expectedOrder(list)
  const lines = ordered.map((official, index) => {
    const level = seniorityLevel(official)
    const former = official.isFormer ? ' والمنصب السابق ينزل درجة عن المنصب الحالي نفسه' : ''
    return `${index + 1}. ${displayName(official)} — ${official.title} (${seniorityLabel(level)}${former})`
  })
  return `الترتيب من الأعلى إلى الأدنى حسب سلّم المناصب الموثّق:\n${lines.join('\n')}`
}

export function OrderScreen({
  onExit,
  onCorrect,
}: {
  onExit: () => void
  onCorrect: () => void
}) {
  const [started, setStarted] = useState(false)
  const [timerOn, setTimerOn] = useState(false)
  const questions = useMemo(() => {
    if (!started) return []
    const next: Official[][] = []
    for (const size of LEVELS) {
      for (let i = 0; i < QUESTIONS_PER_LEVEL; i += 1) {
        const set = pickDistinctSenioritySet(officials, size)
        if (set) next.push(set)
      }
    }
    return next
  }, [started])
  const [index, setIndex] = useState(0)
  const [cards, setCards] = useState<Official[]>([])
  const [picked, setPicked] = useState<string | null>(null)
  const [locked, setLocked] = useState(false)
  const [score, setScore] = useState(0)
  const [points, setPoints] = useState(0)
  const [streak, setStreak] = useState(0)
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS)
  const [reveal, setReveal] = useState('')
  const dragId = useRef<string | null>(null)
  const cardsRef = useRef<Official[]>([])
  const streakRef = useRef(0)
  const lockedRef = useRef(false)
  const current = questions[index]
  cardsRef.current = cards
  streakRef.current = streak
  lockedRef.current = locked
  const level = current ? LEVELS[Math.min(LEVELS.length - 1, Math.floor(index / QUESTIONS_PER_LEVEL))] : 2

  useEffect(() => {
    if (!current) return
    setCards(shuffle(current))
    setPicked(null)
    setLocked(false)
    setReveal('')
    setTimeLeft(TIMER_SECONDS)
  }, [current])

  useEffect(() => {
    if (!started || !timerOn || locked || !current) return
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer)
          finish(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [started, timerOn, locked, current, index])

  function swap(a: string, b: string) {
    setCards((prev) => {
      const next = [...prev]
      const i = next.findIndex((item) => item.id === a)
      const j = next.findIndex((item) => item.id === b)
      if (i < 0 || j < 0) return prev
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
  }

  function tap(id: string) {
    if (locked) return
    if (!picked) {
      setPicked(id)
      return
    }
    if (picked === id) {
      setPicked(null)
      return
    }
    swap(picked, id)
    setPicked(null)
  }

  function finish(timedOut = false) {
    if (!current || lockedRef.current) return
    const liveCards = cardsRef.current
    const expected = expectedOrder(current)
    const correctSlots = timedOut ? 0 : liveCards.filter((card, i) => card.id === expected[i]?.id).length
    const perfect = !timedOut && correctSlots === current.length
    const nextStreak = perfect ? streakRef.current + 1 : 0
    const gained = timedOut ? 0 : (correctSlots * 10 + (perfect ? 25 : 0)) * streakMultiplier(nextStreak)
    lockedRef.current = true
    setLocked(true)
    setStreak(nextStreak)
    setPoints((prev) => prev + gained)
    setReveal(
      timedOut
        ? `انتهى الوقت.\n${hierarchyReason(current)}`
        : `${perfect ? 'ترتيب كامل.' : `بطاقات صحيحة: ${correctSlots} من ${current.length}.`} +${gained} نقطة\n${hierarchyReason(current)}`,
    )
    if (perfect) {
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
          <ModeHelpButton id="order" />
        </header>
        <section className="tourney-setup">
          <p className="special-play-prompt">المستويات تكبر من شخصيتين إلى 6. اسحب البطاقات أو اضغط بطاقتين للتبديل.</p>
          <button
            type="button"
            className={`ghost-btn ${timerOn ? 'is-on' : ''}`}
            aria-pressed={timerOn}
            onClick={() => setTimerOn((prev) => !prev)}
          >
            المؤقّت الاختياري: {timerOn ? `مفعّل · ${TIMER_SECONDS} ث` : 'متوقف'}
          </button>
          <button type="button" className="primary-btn" onClick={() => setStarted(true)}>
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
            {score}/{questions.length} · {points} نقطة
          </p>
          <button type="button" className="primary-btn" onClick={onExit}>
            العودة إلى أنماط أخرى
          </button>
        </section>
      </main>
    )
  }

  const expected = locked ? expectedOrder(current) : []

  return (
    <main className="special-play order-screen screen-enter">
      <header className="special-play-bar">
        <button type="button" className="ghost-btn" onClick={onExit}>
          → رجوع
        </button>
        <strong>رتّبهم حسب المنصب</strong>
        <span>
          مستوى {level} · {index + 1}/{questions.length}
        </span>
        <ModeHelpButton id="order" />
      </header>
      <p className="special-play-prompt">رتّب من المنصب الأعلى في الأعلى إلى الأدنى في الأسفل.</p>
      <p className="order-meta">
        {points} نقطة · سلسلة {streak}
        {timerOn ? ` · ${timeLeft} ث` : ''}
      </p>
      <div className="order-list">
        {cards.map((official, slot) => {
          const placed = locked && expected[slot]?.id === official.id
          const missed = locked && expected[slot]?.id !== official.id
          return (
            <button
              key={official.id}
              type="button"
              data-order-id={official.id}
              className={`order-card ${picked === official.id ? 'is-picked' : ''} ${placed ? 'is-correct' : ''} ${missed ? 'is-wrong' : ''}`}
              onClick={() => tap(official.id)}
              onPointerDown={(event) => {
                if (locked) return
                dragId.current = official.id
                event.currentTarget.setPointerCapture(event.pointerId)
              }}
              onPointerUp={(event) => {
                const over = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-order-id]')
                const targetId = over?.getAttribute('data-order-id')
                if (dragId.current && targetId && targetId !== dragId.current) swap(dragId.current, targetId)
                dragId.current = null
              }}
              disabled={locked}
            >
              <b>{slot + 1}</b>
              <img src={photoUrl(official)} alt="" />
              <span>
                <strong>{displayName(official)}</strong>
                <em>{locked ? official.title : 'اسحب أو اضغط للتبديل'}</em>
              </span>
            </button>
          )
        })}
      </div>
      {!locked && (
        <button type="button" className="primary-btn" onClick={() => finish(false)}>
          تأكيد الترتيب
        </button>
      )}
      {locked && (
        <>
          <pre className="order-reveal">{reveal}</pre>
          <button
            type="button"
            className="primary-btn"
            onClick={() => setIndex((prev) => prev + 1)}
          >
            {index + 1 >= questions.length ? 'عرض النتيجة' : 'السؤال التالي'}
          </button>
        </>
      )}
    </main>
  )
}
