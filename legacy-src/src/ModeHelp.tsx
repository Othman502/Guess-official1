import { useState } from 'react'
import { createPortal } from 'react-dom'
import { MODE_HELP } from './modeHelp'

export function ModeHelpButton({ id }: { id: string }) {
  const help = MODE_HELP[id]
  const [open, setOpen] = useState(false)
  if (!help) return null

  return (
    <>
      <button
        type="button"
        className="mode-help-btn"
        aria-label={`شرح ${help.title}`}
        aria-haspopup="dialog"
        onClick={(event) => {
          event.preventDefault()
          event.stopPropagation()
          setOpen(true)
        }}
        onPointerDown={(event) => {
          event.stopPropagation()
        }}
      >
        ؟
      </button>
      {open &&
        createPortal(
          <div
            className="mode-help-backdrop"
            onClick={() => setOpen(false)}
            onPointerDown={(event) => event.stopPropagation()}
          >
            <article
              className="mode-help-sheet"
              role="dialog"
              aria-modal="true"
              aria-labelledby={`mode-help-${id}`}
              onClick={(event) => event.stopPropagation()}
            >
              <header className="mode-help-head">
                <h2 id={`mode-help-${id}`}>{help.title}</h2>
                <button type="button" className="rules-close" onClick={() => setOpen(false)} aria-label="إغلاق">
                  ✕
                </button>
              </header>
              <div className="mode-help-body">
                <section>
                  <h3>ما هذا الوضع؟</h3>
                  <p>{help.what}</p>
                </section>
                <section>
                  <h3>كيف تلعب؟</h3>
                  <ol>
                    {help.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </section>
                <section>
                  <h3>النقاط والمساعدة والوقت</h3>
                  <p>{help.scoring}</p>
                </section>
                <section>
                  <h3>نصيحة</h3>
                  <p>{help.tip}</p>
                </section>
              </div>
              <button type="button" className="primary-btn" onClick={() => setOpen(false)}>
                حسناً
              </button>
            </article>
          </div>,
          document.body,
        )}
    </>
  )
}
