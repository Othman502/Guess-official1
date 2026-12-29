import { useMemo, useState } from 'react'
import { CATEGORY_PILL_LABELS, displayName, officials, photoUrl, PLAYABLE_CATEGORIES, shuffle } from './game'
import { playCorrect, playWrong } from './utils/sound'
import type { CategoryId, Official } from './types'

const ROUND_COUNT = 5

interface OddQuestion {
  faces: Official[]
  oddId: string
  shared: CategoryId
}

function buildQuestion(): OddQuestion {
  const genders = shuffle(['male', 'female'] as const)
  for (const gender of genders) {
    const eligible = PLAYABLE_CATEGORIES.filter(
      (category) => officials.filter((item) => item.category === category && item.gender === gender).length >= 3,
    )
    if (eligible.length === 0) continue
    const shared = shuffle(eligible)[0]
    const trio = shuffle(officials.filter((item) => item.category === shared && item.gender === gender)).slice(0, 3)
    const oddPool = officials.filter((item) => item.category !== shared && item.gender === gender)
    const odd = shuffle(oddPool)[0]
    if (!shared || trio.length < 3 || !odd) continue
    return { faces: shuffle([...trio, odd]), oddId: odd.id, shared }
  }
  const shared = 'ministers'
  const trio = shuffle(officials.filter((item) => item.category === shared)).slice(0, 3)
  const odd = shuffle(officials.filter((item) => item.category !== shared))[0] ?? officials[0]
  return { faces: shuffle([...trio, odd]), oddId: odd.id, shared }
}

export function OddScreen({
  onExit,
  onCorrect,
}: {
  onExit: () => void
  onCorrect: () => void
}) {
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [question, setQuestion] = useState(() => buildQuestion())
  const [picked, setPicked] = useState<string | null>(null)
  const done = index >= ROUND_COUNT
  const odd = useMemo(
    () => question.faces.find((item) => item.id === question.oddId) ?? question.faces[0],
    [question],
  )

  function choose(id: string) {
    if (picked || done) return
    const correct = id === question.oddId
    setPicked(id)
    if (correct) {
      setScore((prev) => prev + 1)
      playCorrect()
      onCorrect()
    } else {
      playWrong()
    }
  }

  function next() {
    if (index + 1 >= ROUND_COUNT) {
      setIndex(ROUND_COUNT)
      return
    }
    setIndex((prev) => prev + 1)
    setQuestion(buildQuestion())
    setPicked(null)
  }

  return (
    <main className="special-play odd-screen">
      <header className="special-play-bar">
        <button type="button" className="ghost-btn" onClick={onExit}>→ رجوع</button>
        <strong>تحدّي الدخيل</strong>
        <span>{done ? `${score}/${ROUND_COUNT}` : `${index + 1}/${ROUND_COUNT}`}</span>
      </header>
      {done ? (
        <section className="special-play-done">
          <p>النتيجة {score} من {ROUND_COUNT}</p>
          <button type="button" className="primary-btn" onClick={onExit}>العودة إلى أنماط أخرى</button>
        </section>
      ) : (
        <>
          <p className="special-play-prompt">اختر الوجه الدخيل بين الأربعة</p>
          <div className="odd-grid">
            {question.faces.map((face) => {
              const revealed = Boolean(picked)
              const isOdd = face.id === question.oddId
              const state = !revealed ? '' : isOdd ? 'is-odd' : picked === face.id ? 'is-wrong' : 'is-dim'
              return (
                <button
                  key={face.id}
                  type="button"
                  className={`odd-face ${state}`}
                  onClick={() => choose(face.id)}
                  disabled={revealed}
                >
                  <img src={photoUrl(face)} alt="" />
                </button>
              )
            })}
          </div>
          {picked && odd && (
            <div className="special-play-feedback">
              <p>الفئة المشتركة: {CATEGORY_PILL_LABELS[question.shared]}</p>
              <p>
                الدخيل: {displayName(odd)} · {CATEGORY_PILL_LABELS[odd.category]} · {odd.title}
              </p>
              <button type="button" className="primary-btn" onClick={next}>
                {index + 1 >= ROUND_COUNT ? 'عرض النتيجة' : 'السؤال التالي'}
              </button>
            </div>
          )}
        </>
      )}
    </main>
  )
}
