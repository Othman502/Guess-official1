import { useEffect, useMemo, useState } from 'react'
import { displayName, officials, photoUrl, pickAvoidingRecent, questionsFromOfficials } from './game'
import { loadRecentOfficialIds, saveLastRoundIds } from './progress'
import { hapticCorrect, hapticWrong } from './utils/haptics'
import { playCorrect, playWrong } from './utils/sound'
import type { Official } from './types'

const ROUND = 5

function cluePoints(stage: number): number {
  if (stage <= 1) return 30
  if (stage === 2) return 20
  return 10
}

export function WhoAmIScreen({
  onExit,
  onCorrect,
}: {
  onExit: () => void
  onCorrect: () => void
}) {
  const deck = useMemo(() => questionsFromOfficials(pickAvoidingRecent(officials, ROUND, loadRecentOfficialIds()), 'name'), [])
  useEffect(() => {
    saveLastRoundIds(deck.map((question) => question.official.id))
  }, [deck])
  const [index, setIndex] = useState(0)
  const [stage, setStage] = useState(1)
  const [score, setScore] = useState(0)
  const [points, setPoints] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const question = deck[index]
  const done = index >= deck.length

  function choose(id: string) {
    if (!question || picked) return
    const correct = id === question.official.id
    setPicked(id)
    if (correct) {
      setScore((prev) => prev + 1)
      setPoints((prev) => prev + cluePoints(stage))
      playCorrect()
      hapticCorrect()
      onCorrect()
    } else {
      playWrong()
      hapticWrong()
    }
  }

  if (done) {
    return (
      <main className="special-play screen-enter">
        <section className="special-play-done">
          <h2>انتهت جولة من أنا؟</h2>
          <p>
            {score}/{ROUND} · {points} نقطة
          </p>
          <button type="button" className="primary-btn" onClick={onExit}>
            العودة إلى أنماط أخرى
          </button>
        </section>
      </main>
    )
  }

  return (
    <main className="special-play whoami-screen screen-enter">
      <header className="special-play-bar">
        <button type="button" className="ghost-btn" onClick={onExit}>
          → رجوع
        </button>
        <strong>من أنا؟</strong>
        <span>
          {index + 1}/{ROUND}
        </span>
      </header>
      <p className="special-play-prompt">القرائن من البيانات الموثّقة فقط. التخمين المبكر يمنح نقاطاً أكثر.</p>
      <ol className="whoami-clues">
        <li>الفئة: {question.official.categoryLabel}</li>
        {stage >= 2 && <li>المنصب: {question.official.title}</li>}
        {stage >= 3 && (
          <li>
            <img src={photoUrl(question.official)} alt="" />
          </li>
        )}
      </ol>
      {!picked && stage < 3 && (
        <button type="button" className="ghost-btn" onClick={() => setStage((prev) => prev + 1)}>
          القرينة التالية
        </button>
      )}
      <div className="flash-choices">
        {question.options.map((option: Official) => {
          const state = !picked ? '' : option.id === question.official.id ? 'correct' : option.id === picked ? 'wrong' : ''
          return (
            <button key={option.id} type="button" className={state} disabled={Boolean(picked)} onClick={() => choose(option.id)}>
              {displayName(option)}
            </button>
          )
        })}
      </div>
      {picked && (
        <button
          type="button"
          className="primary-btn"
          onClick={() => {
            setIndex((prev) => prev + 1)
            setStage(1)
            setPicked(null)
          }}
        >
          {index + 1 >= ROUND ? 'عرض النتيجة' : 'السؤال التالي'}
        </button>
      )}
    </main>
  )
}
