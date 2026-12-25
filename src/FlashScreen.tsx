import { useEffect, useMemo, useState } from 'react'
import { officials, photoUrl, questionsFromOfficials, shuffle } from './game'
import { playCorrect, playWrong } from './utils/sound'
import type { QuizQuestion } from './types'

const FLASH_MS = 1500
const ROUND_COUNT = 5

export function FlashScreen({
  onExit,
  onCorrect,
}: {
  onExit: () => void
  onCorrect: () => void
}) {
  const questions = useMemo<QuizQuestion[]>(
    () => questionsFromOfficials(shuffle(officials).slice(0, ROUND_COUNT), 'name'),
    [],
  )
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [hidden, setHidden] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)
  const question = questions[index]
  const done = !question

  useEffect(() => {
    const timer = window.setTimeout(() => setHidden(true), FLASH_MS)
    return () => window.clearTimeout(timer)
  }, [index])

  function choose(id: string) {
    if (!question || !hidden || picked) return
    setPicked(id)
    if (id === question.official.id) {
      setScore((prev) => prev + 1)
      playCorrect()
      onCorrect()
    } else {
      playWrong()
    }
  }

  return (
    <main className="special-play flash-screen">
      <header className="special-play-bar">
        <button type="button" className="ghost-btn" onClick={onExit}>→ رجوع</button>
        <strong>تحدّي الومضة</strong>
        <span>{done ? `${score}/${ROUND_COUNT}` : `${index + 1}/${ROUND_COUNT}`}</span>
      </header>
      {done || !question ? (
        <section className="special-play-done">
          <p>النتيجة {score} من {ROUND_COUNT}</p>
          <button type="button" className="primary-btn" onClick={onExit}>العودة إلى أنماط أخرى</button>
        </section>
      ) : (
        <>
          <div className={`flash-stage ${hidden ? 'is-hidden' : ''}`}>
            {hidden ? (
              <div className="flash-emblem" aria-label="الصورة مخفية">
                <img src="/syrian-golden-eagle.svg" alt="" />
              </div>
            ) : (
              <img className="flash-photo" src={photoUrl(question.official)} alt="" />
            )}
          </div>
          <div className="flash-choices">
            {question.options.map((option) => {
              const state = !picked
                ? ''
                : option.id === question.official.id
                  ? 'is-correct'
                  : picked === option.id
                    ? 'is-wrong'
                    : 'is-dim'
              return (
                <button
                  key={option.id}
                  type="button"
                  className={state}
                  disabled={!hidden || Boolean(picked)}
                  onClick={() => choose(option.id)}
                >
                  {option.name}
                </button>
              )
            })}
          </div>
          {picked && (
            <button
              type="button"
              className="primary-btn"
              onClick={() => {
                setHidden(false)
                setPicked(null)
                setIndex((prev) => prev + 1)
              }}
            >
              {index + 1 >= ROUND_COUNT ? 'عرض النتيجة' : 'السؤال التالي'}
            </button>
          )}
        </>
      )}
    </main>
  )
}
