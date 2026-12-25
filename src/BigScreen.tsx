import { useEffect, useMemo, useState } from 'react'
import { displayName, officials, photoUrl, pickAvoidingRecent, questionsFromOfficials } from './game'
import { loadRecentOfficialIds, saveLastRoundIds } from './progress'
import type { Official } from './types'

export function BigScreen({ onExit }: { onExit: () => void }) {
  const [teams, setTeams] = useState(2)
  const [names, setNames] = useState(['فريق 1', 'فريق 2'])
  const [started, setStarted] = useState(false)
  const [scores, setScores] = useState<number[]>([0, 0])
  const [turn, setTurn] = useState(0)
  const deck = useMemo(() => questionsFromOfficials(pickAvoidingRecent(officials, 10, loadRecentOfficialIds()), 'name'), [])
  useEffect(() => {
    saveLastRoundIds(deck.map((question) => question.official.id))
  }, [deck])
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const question = deck[index]

  function resize(next: number) {
    const size = Math.max(1, Math.min(4, next))
    setTeams(size)
    setNames((prev) => Array.from({ length: size }, (_, i) => prev[i] || `فريق ${i + 1}`))
    setScores(Array.from({ length: size }, () => 0))
  }

  if (!started) {
    return (
      <main className="special-play bigscreen screen-enter">
        <header className="special-play-bar">
          <button type="button" className="ghost-btn" onClick={onExit}>
            → رجوع
          </button>
          <strong>وضع الشاشة الكبيرة</strong>
          <span />
        </header>
        <section className="tourney-setup">
          <div className="tourney-count">
            <span>عدد الفرق</span>
            <div className="tourney-stepper">
              <button type="button" onClick={() => resize(teams - 1)} disabled={teams <= 1}>
                −
              </button>
              <strong>{teams}</strong>
              <button type="button" onClick={() => resize(teams + 1)} disabled={teams >= 4}>
                +
              </button>
            </div>
          </div>
          {names.map((name, i) => (
            <input
              key={i}
              value={name}
              maxLength={18}
              onChange={(event) => setNames((prev) => prev.map((item, idx) => (idx === i ? event.target.value : item)))}
            />
          ))}
          <button type="button" className="primary-btn" onClick={() => setStarted(true)}>
            ابدأ العرض
          </button>
        </section>
      </main>
    )
  }

  if (!question) {
    return (
      <main className="special-play bigscreen screen-enter">
        <section className="special-play-done">
          <h2>انتهى العرض</h2>
          {names.map((name, i) => (
            <p key={name}>
              {name}: {scores[i] ?? 0}
            </p>
          ))}
          <button type="button" className="primary-btn" onClick={onExit}>
            العودة إلى أنماط أخرى
          </button>
        </section>
      </main>
    )
  }

  return (
    <main className="special-play bigscreen screen-enter">
      <header className="special-play-bar">
        <button type="button" className="ghost-btn" onClick={onExit}>
          → رجوع
        </button>
        <strong>الشاشة الكبيرة</strong>
        <span>
          {index + 1}/{deck.length}
        </span>
      </header>
      <div className="big-scoreboard">
        {names.map((name, i) => (
          <button
            key={name}
            type="button"
            className={turn === i ? 'is-turn' : ''}
            onClick={() => setTurn(i)}
          >
            {name} · {scores[i] ?? 0}
          </button>
        ))}
      </div>
      <img className="big-photo" src={photoUrl(question.official)} alt="" />
      <div className="big-choices">
        {question.options.map((option: Official) => (
          <div key={option.id} className={revealed && option.id === question.official.id ? 'is-answer' : ''}>
            {revealed ? displayName(option) : '؟'}
          </div>
        ))}
      </div>
      {!revealed ? (
        <button type="button" className="primary-btn" onClick={() => setRevealed(true)}>
          أظهر الإجابة
        </button>
      ) : (
        <div className="big-actions">
          <button
            type="button"
            className="primary-btn"
            onClick={() => {
              setScores((prev) => prev.map((value, i) => (i === turn ? value + 1 : value)))
              setIndex((prev) => prev + 1)
              setRevealed(false)
              setTurn((prev) => (prev + 1) % names.length)
            }}
          >
            نقطة لـ {names[turn]}
          </button>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => {
              setIndex((prev) => prev + 1)
              setRevealed(false)
              setTurn((prev) => (prev + 1) % names.length)
            }}
          >
            بدون نقطة
          </button>
        </div>
      )}
    </main>
  )
}
