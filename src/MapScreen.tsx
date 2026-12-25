import { useMemo, useState } from 'react'
import { officials, photoUrl, shuffle } from './game'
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

const MAP_SHAPES: Record<(typeof GOVERNORATES)[number], string> = {
  الحسكة: 'M248 28 L332 36 L338 92 L292 108 L246 86 Z',
  الرقة: 'M196 78 L248 70 L246 86 L292 108 L268 132 L214 124 Z',
  حلب: 'M148 42 L214 36 L248 28 L246 70 L196 78 L154 72 Z',
  إدلب: 'M108 58 L148 42 L154 72 L132 98 L102 88 Z',
  اللاذقية: 'M78 78 L108 58 L102 88 L92 118 L70 108 Z',
  طرطوس: 'M70 108 L92 118 L98 156 L72 162 L58 132 Z',
  حماة: 'M132 98 L154 72 L196 78 L214 124 L176 138 L128 128 Z',
  'دير الزور': 'M268 132 L292 108 L338 92 L346 168 L300 196 L248 168 Z',
  حمص: 'M98 156 L128 128 L176 138 L214 124 L248 168 L220 214 L150 206 L108 188 Z',
  'ريف دمشق': 'M108 188 L150 206 L220 214 L206 248 L156 256 L112 236 Z',
  دمشق: 'M156 214 L178 210 L184 232 L162 238 Z',
  القنيطرة: 'M92 214 L112 236 L108 258 L86 250 Z',
  درعا: 'M112 236 L156 256 L168 286 L118 292 L96 262 Z',
  السويداء: 'M168 286 L206 248 L232 268 L214 300 L176 304 Z',
}

function governors(): Official[] {
  return officials.filter((item) => item.category === 'governors' && item.title.startsWith('محافظ ') && item.governorate)
}

export function MapScreen({
  onExit,
  onCorrect,
}: {
  onExit: () => void
  onCorrect: () => void
}) {
  const deck = useMemo(() => shuffle(governors()), [])
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const current = deck[index]
  const done = !current

  function choose(name: string) {
    if (!current || picked) return
    setPicked(name)
    if (name === current.governorate) {
      setScore((prev) => prev + 1)
      playCorrect()
      onCorrect()
    } else {
      playWrong()
    }
  }

  function next() {
    setPicked(null)
    setIndex((prev) => prev + 1)
  }

  return (
    <main className="special-play map-screen">
      <header className="special-play-bar">
        <button type="button" className="ghost-btn" onClick={onExit}>→ رجوع</button>
        <strong>خريطة سوريا — المحافظون</strong>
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
              <strong>{current.name}</strong>
              <span>{current.title}</span>
            </div>
          </div>
          <svg className="syria-map" viewBox="0 0 370 320" role="img" aria-label="خريطة المحافظات السورية">
            {GOVERNORATES.map((name) => {
              const state = !picked ? '' : name === current.governorate ? 'is-correct' : picked === name ? 'is-wrong' : ''
              return (
                <path
                  key={name}
                  d={MAP_SHAPES[name]}
                  className={state}
                  onClick={() => choose(name)}
                >
                  <title>{name}</title>
                </path>
              )
            })}
          </svg>
          <div className="map-pills">
            {GOVERNORATES.map((name) => {
              const state = !picked ? '' : name === current.governorate ? 'is-correct' : picked === name ? 'is-wrong' : ''
              return (
                <button key={name} type="button" className={state} disabled={Boolean(picked)} onClick={() => choose(name)}>
                  {name}
                </button>
              )
            })}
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
