import { useState } from 'react'

const WELCOME_KEY = 'guess-official-syria-welcome'

const SLIDES = [
  {
    title: 'خمّن الوجه أو المنصب',
    text: 'تظهر صورة موثّقة، وتختار الاسم أو صاحب المنصب من أربع إجابات.',
  },
  {
    title: 'الوقت والرتب',
    text: 'الجولة العادية 7 ثوانٍ لكل سؤال. كل إجابة صحيحة تقرّبك من الرتبة التالية.',
  },
  {
    title: 'أنماط أخرى والموسوعة',
    text: 'من أنماط أخرى تجرّب تحديات خاصة، ومن الموسوعة تراجع الشخصيات والمفضلة.',
  },
]

export function loadWelcomeDone(): boolean {
  try {
    return localStorage.getItem(WELCOME_KEY) === '1'
  } catch {
    return false
  }
}

export function saveWelcomeDone() {
  try {
    localStorage.setItem(WELCOME_KEY, '1')
  } catch {
    // Welcome stays dismissed for this session if storage is unavailable.
  }
}

export function WelcomeSlides({ onDone }: { onDone: () => void }) {
  const [index, setIndex] = useState(0)
  const slide = SLIDES[index]
  const last = index === SLIDES.length - 1

  function finish() {
    saveWelcomeDone()
    onDone()
  }

  return (
    <div className="welcome-backdrop" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <div className="welcome-card">
        <img src="/Syrian_logo_icon_gold.svg" alt="" width={42} height={32} />
        <p className="welcome-kicker">وجوه الدولة</p>
        <h2 id="welcome-title">{slide.title}</h2>
        <p>{slide.text}</p>
        <div className="welcome-dots" aria-hidden="true">
          {SLIDES.map((item, slideIndex) => (
            <span key={item.title} className={slideIndex === index ? 'is-on' : ''} />
          ))}
        </div>
        <div className="welcome-actions">
          <button type="button" className="ghost-btn" onClick={finish}>
            تخطّي
          </button>
          <button
            type="button"
            className="primary-btn"
            onClick={() => {
              if (last) finish()
              else setIndex((prev) => prev + 1)
            }}
          >
            {last ? 'ابدأ' : 'التالي'}
          </button>
        </div>
      </div>
    </div>
  )
}
