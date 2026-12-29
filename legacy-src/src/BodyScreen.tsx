import { useEffect, useMemo, useRef, useState } from 'react'
import { buildBodyQuestions, displayName, photoUrl, preloadPortrait, TIMER_SECONDS, type BodyQuestion } from './game'
import { loadRecentOfficialIds, saveLastRoundIds } from './progress'
import { hapticCorrect, hapticCountdown, hapticWrong } from './utils/haptics'
import { playCorrect, playTimeout, playTimerTick, playWrong } from './utils/sound'
import type { AnswerRecord } from './types'

const CHOICE_NUMBERS = ['1', '2', '3', '4'] as const

export function BodyScreen({
  confirmExit,
  soundOn,
  onToggleSound,
  onExit,
  onCorrect,
  onWrong,
  onComplete,
}: {
  confirmExit: boolean
  soundOn: boolean
  onToggleSound: () => void
  onExit: () => void
  onCorrect: () => void
  onWrong: (officialId: string) => void
  onComplete: (answers: AnswerRecord[]) => void
}) {
  const deck = useMemo(() => buildBodyQuestions(8, Math.random, loadRecentOfficialIds()), [])
  useEffect(() => {
    saveLastRoundIds(deck.map((item) => item.official.id))
  }, [deck])
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [timedOut, setTimedOut] = useState(false)
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS)
  const [timerHaptic, setTimerHaptic] = useState<0 | 1 | 2 | 3>(0)
  const [portraitReady, setPortraitReady] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [answers, setAnswers] = useState<AnswerRecord[]>([])
  const revealedRef = useRef(false)
  const startedAt = useRef(0)
  const budgetRef = useRef(TIMER_SECONDS)
  const lastTick = useRef<number | null>(null)
  const current = deck[index]
  const done = !current

  useEffect(() => {
    for (const offset of [0, 1, 2]) {
      const upcoming = deck[index + offset]
      if (upcoming) preloadPortrait(upcoming.official)
    }
  }, [deck, index])

  useEffect(() => {
    if (!current || revealed || !portraitReady || confirmOpen) return
    startedAt.current = Date.now()
    const budget = budgetRef.current
    const timer = window.setInterval(() => {
      const left = Math.max(0, budget - (Date.now() - startedAt.current) / 1000)
      budgetRef.current = left
      setTimeLeft(left)
      const shown = Math.ceil(left)
      if (shown >= 1 && shown <= 3 && lastTick.current !== shown) {
        lastTick.current = shown
        playTimerTick(shown === 1)
        hapticCountdown(shown as 1 | 2 | 3)
        setTimerHaptic(shown as 1 | 2 | 3)
      }
      if (left <= 0) {
        window.clearInterval(timer)
        choose(null, true)
      }
    }, 80)
    return () => {
      budgetRef.current = Math.max(0, budget - (Date.now() - startedAt.current) / 1000)
      window.clearInterval(timer)
    }
    // The answer lock is tracked with a ref so a timeout cannot double-count.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, revealed, portraitReady, confirmOpen, index])

  function choose(choiceId: string | null, timeout: boolean) {
    if (!current || revealedRef.current || !portraitReady) return
    revealedRef.current = true
    const correct = choiceId === current.answer
    const responseMs = timeout
      ? TIMER_SECONDS * 1000
      : Math.max(0, Math.round((TIMER_SECONDS - budgetRef.current) * 1000))
    setSelectedId(choiceId)
    setRevealed(true)
    setTimedOut(timeout)
    setTimerHaptic(0)
    if (correct) {
      setScore((prev) => prev + 1)
      setStreak((prev) => prev + 1)
      playCorrect()
      hapticCorrect()
      onCorrect()
    } else {
      setStreak(0)
      if (timeout) playTimeout()
      else playWrong()
      hapticWrong()
      onWrong(current.official.id)
    }
    setAnswers((prev) => [
      ...prev,
      {
        official: current.official,
        selectedId: choiceId,
        correct,
        timedOut: timeout,
        skipped: false,
        usedHint: false,
        responseMs,
        blurBonus: 0,
      },
    ])
  }

  function goNext() {
    if (index + 1 >= deck.length) {
      onComplete(answers)
      return
    }
    revealedRef.current = false
    setIndex((prev) => prev + 1)
    setSelectedId(null)
    setRevealed(false)
    setTimedOut(false)
    setTimeLeft(TIMER_SECONDS)
    budgetRef.current = TIMER_SECONDS
    lastTick.current = null
    setTimerHaptic(0)
    setPortraitReady(false)
  }

  function requestExit() {
    if (done) {
      onExit()
      return
    }
    if (confirmExit) {
      setConfirmOpen(true)
      return
    }
    onExit()
  }

  return (
    <main className="quiz screen-enter body-quiz">
      <div className="quiz-bar">
        <div className="quiz-bar-start">
          <button type="button" className="quiz-exit" onClick={requestExit} aria-label="رجوع">
            → رجوع
          </button>
          <button
            type="button"
            className="quiz-sound"
            onClick={onToggleSound}
            aria-pressed={soundOn}
            aria-label={soundOn ? 'كتم المؤثرات الصوتية' : 'تشغيل المؤثرات الصوتية'}
          >
            {soundOn ? '🔊' : '🔇'}
          </button>
        </div>
        <div className="quiz-bar-stats">
          <span>{done ? `${score}/${deck.length}` : `${index + 1}/${deck.length}`}</span>
          <span aria-hidden="true">·</span>
          <span>{`النقاط ${score}`}</span>
          <span aria-hidden="true">·</span>
          <span className={`streak ${streak > 1 ? 'hot' : ''}`}>🔥 {streak}</span>
          <span className="rapid-pill">أي جهة يتبع؟</span>
        </div>
        <span className={`timer-pill ${timeLeft <= 2 && !revealed ? 'urgent' : ''} ${timerHaptic ? `haptic-${timerHaptic}` : ''}`}>
          <span className="timer-value">{portraitReady && !done ? `${Math.ceil(timeLeft)} ث` : '…'}</span>
        </span>
      </div>

      <div className="progress-track" aria-hidden="true">
        <span style={{ width: `${done ? 100 : ((index + (revealed ? 1 : 0)) / deck.length) * 100}%` }} />
      </div>
      <div className={`timer-track ${timeLeft <= 2 && !revealed ? 'urgent' : ''}`}>
        <span style={{ width: `${Math.max(0, Math.min(1, timeLeft / TIMER_SECONDS)) * 100}%` }} />
      </div>

      {done || !current ? (
        <section className="special-play-done">
          <p>النتيجة {score} من {deck.length}</p>
          <button type="button" className="primary-btn" onClick={onExit}>العودة إلى أنماط أخرى</button>
        </section>
      ) : (
        <BodyQuestionView
          question={current}
          index={index}
          selectedId={selectedId}
          revealed={revealed}
          timedOut={timedOut}
          portraitReady={portraitReady}
          onPortraitReady={() => setPortraitReady(true)}
          onSelect={(id) => choose(id, false)}
          onNext={goNext}
          last={index + 1 >= deck.length}
        />
      )}

      {confirmOpen && (
        <div className="rules-backdrop" onClick={() => setConfirmOpen(false)}>
          <div
            className="rules-card friend-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="body-exit-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="rules-head">
              <img className="rules-eagle" src="/Syrian_logo_icon_gold.svg" alt="" width={36} height={28} />
              <div className="rules-heading">
                <h2 id="body-exit-title">هل تريد الخروج من الجولة؟</h2>
                <p className="rules-subtitle">الجولة</p>
              </div>
            </div>
            <div className="friend-body">
              <p>يمكنك متابعة اللعب، أو الخروج والعودة إلى أنماط أخرى.</p>
              <button type="button" className="primary-btn" onClick={() => setConfirmOpen(false)}>
                متابعة اللعب
              </button>
              <button type="button" className="results-home-btn" onClick={onExit}>
                خروج
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

function BodyQuestionView({
  question,
  index,
  selectedId,
  revealed,
  timedOut,
  portraitReady,
  onPortraitReady,
  onSelect,
  onNext,
  last,
}: {
  question: BodyQuestion
  index: number
  selectedId: string | null
  revealed: boolean
  timedOut: boolean
  portraitReady: boolean
  onPortraitReady: () => void
  onSelect: (id: string) => void
  onNext: () => void
  last: boolean
}) {
  const { official, options, answer } = question
  return (
    <>
      <section className="quiz-stage question-enter" key={`${index}-${official.id}`}>
        <div className="quiz-visual">
          <img className="quiz-eagle" src="/syrian-golden-eagle.svg" alt="" width={56} height={42} />
          <article className="portrait-card photo-card">
            <div className="portrait-frame">
              <img
                className={`portrait ${portraitReady ? 'is-ready' : ''}`}
                src={photoUrl(official)}
                alt=""
                onLoad={onPortraitReady}
                onError={onPortraitReady}
              />
            </div>
            <strong className="body-official-name">{displayName(official)}</strong>
          </article>
          <p className="body-prompt">أي جهة يتبع؟</p>
        </div>
        <div className="choices">
          {options.map((option, optionIndex) => {
            const isCorrect = option.id === answer
            const isSelected = option.id === selectedId
            let state = ''
            if (revealed && isCorrect) state = 'correct'
            else if (revealed && isSelected && !isCorrect) state = 'wrong'
            else if (revealed) state = 'dim'
            return (
              <button
                key={option.id}
                type="button"
                className={`choice ${state}`}
                disabled={revealed || !portraitReady}
                onClick={() => onSelect(option.id)}
              >
                <span className="choice-top">
                  {state === 'correct' || state === 'wrong' ? (
                    <>
                      <span className="choice-mark" aria-hidden="true">{state === 'correct' ? '✓' : '✕'}</span>
                      <span className="choice-verdict">{state === 'correct' ? 'صحيح' : 'خطأ'}</span>
                    </>
                  ) : (
                    <span className="choice-number">{CHOICE_NUMBERS[optionIndex]}</span>
                  )}
                </span>
                <span className="choice-label">
                  <span className="choice-name-ar">{option.label}</span>
                </span>
              </button>
            )
          })}
        </div>
      </section>
      {revealed && (
        <aside className={`feedback ${timedOut ? 'timeout' : selectedId === answer ? 'ok' : 'bad'}`}>
          <p className="feedback-line">
            <strong>{timedOut ? 'انتهى الوقت' : selectedId === answer ? 'إجابة صحيحة ✓' : 'إجابة غير صحيحة'}</strong>
            <span>{displayName(official)} · {answer}</span>
          </p>
          <button type="button" className="primary-btn next-btn" onClick={onNext}>
            {last ? 'عرض النتيجة ←' : 'السؤال التالي ←'}
          </button>
        </aside>
      )}
    </>
  )
}
