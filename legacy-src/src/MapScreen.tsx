import { useEffect, useMemo, useRef, useState } from 'react'
import { displayName, officials, photoUrl, shuffle } from './game'
import { saveLastRoundIds } from './progress'
import { DAMASCUS_MARKER, SYRIA_MAP_PATHS, SYRIA_MAP_VIEWBOX } from './syriaMap'
import { playCorrect, playWrong } from './utils/sound'
import type { Official } from './types'

const GOVERNORATES = [
  'دمشق',
  'ريف دمشق',
  'حلب',
  'حمص',
  'حماة',
  'اللاذقية',
  'طرطوس',
  'إدلب',
  'درعا',
  'السويداء',
  'القنيطرة',
  'دير الزور',
  'الرقة',
  'الحسكة',
] as const

function governors(): Official[] {
  return officials.filter((item) => item.category === 'governors' && item.title.startsWith('محافظ ') && item.governorate)
}

export function MapScreen({
  onExit,
  onCorrect,
  onComplete,
}: {
  onExit: () => void
  onCorrect: () => void
  onComplete: (result: { score: number; total: number; governorates: number; answers: { official: Official; correct: boolean }[] }) => void
}) {
  const answersRef = useRef<{ official: Official; correct: boolean }[]>([])
  const deck = useMemo(() => shuffle(governors()), [])
  useEffect(() => {
    saveLastRoundIds(deck.map((item) => item.id))
  }, [deck])
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const current = deck[index]
  const done = !current

  function choose(name: string) {
    if (!current || picked) return
    setPicked(name)
    const correct = name === current.governorate
    answersRef.current.push({ official: current, correct })
    if (correct) {
      setScore((prev) => prev + 1)
      playCorrect()
      onCorrect()
    } else {
      playWrong()
    }
  }

  function next() {
    const finished = index + 1 >= deck.length
    setPicked(null)
    if (finished) {
      const answers = answersRef.current
      onComplete({
        score: answers.filter((item) => item.correct).length,
        total: deck.length,
        governorates: new Set(deck.map((item) => item.governorate).filter(Boolean)).size,
        answers,
      })
    }
    setIndex((prev) => prev + 1)
  }

  function stateFor(name: string) {
    if (!picked || !current) return ''
    if (name === current.governorate) return 'is-correct'
    if (picked === name) return 'is-wrong'
    return ''
  }

  return (
    <main className="special-play map-screen">
      <header className="special-play-bar">
        <button type="button" className="ghost-btn" onClick={onExit}>→ رجوع</button>
        <strong>خمّن المحافظة</strong>
        <span>{done ? `${score}/${deck.length}` : `${index + 1}/${deck.length}`}</span>
      </header>
      {done || !current ? (
        <section className="special-play-done">
          <p>النتيجة {score} من {deck.length}</p>
          <button type="button" className="primary-btn" onClick={onExit}>العودة إلى أنماط أخرى</button>
        </section>
      ) : (
        <>
          <div className="map-governor">
            <img src={photoUrl(current)} alt="" />
            <div>
              <strong>{displayName(current)}</strong>
              <span>{current.title}</span>
            </div>
          </div>
          <svg className="syria-map" viewBox={SYRIA_MAP_VIEWBOX} role="img" aria-label="خريطة المحافظات السورية">
            {GOVERNORATES.map((name) => (
              <path
                key={name}
                d={SYRIA_MAP_PATHS[name]}
                className={stateFor(name)}
                onClick={() => choose(name)}
              >
                <title>{name}</title>
              </path>
            ))}
            <circle
              className={`damascus-marker ${stateFor('دمشق')}`}
              cx={DAMASCUS_MARKER.x}
              cy={DAMASCUS_MARKER.y}
              r={DAMASCUS_MARKER.r}
              onClick={() => choose('دمشق')}
            >
              <title>دمشق</title>
            </circle>
          </svg>
          <div className="map-pills">
            {GOVERNORATES.map((name) => (
              <button key={name} type="button" className={stateFor(name)} disabled={Boolean(picked)} onClick={() => choose(name)}>
                {name}
              </button>
            ))}
          </div>
          {picked && (
            <div className="special-play-feedback">
              <p>
                {picked === current.governorate ? 'صحيح' : 'غير صحيح'} · محافظة {current.governorate}
              </p>
              <button type="button" className="primary-btn" onClick={next}>
                {index + 1 >= deck.length ? 'عرض النتيجة' : 'المحافظ التالي'}
              </button>
            </div>
          )}
        </>
      )}
    </main>
  )
}
