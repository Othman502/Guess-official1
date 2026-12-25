import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CATEGORY_ORDER, CATEGORY_PILL_LABELS, displayName, isRecentlyAdded, officials, photoUrl, sortOfficialsForDisplay } from './game'
import { loadSeenStore, seenIdsFor } from './progress'
import { loadFavorites, loadOfficialSort, toggleFavorite } from './records'
import { loadMistakeCounts } from './storage'
import { SuggestUpdate } from './SuggestUpdate'
import type { CategoryId } from './types'

const PANEL_EXIT_MS = 180

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function Encyclopedia({ onClose }: { onClose: () => void }) {
  const [category, setCategory] = useState<CategoryId | 'all' | 'favorites'>('all')
  const [favorites, setFavorites] = useState(() => loadFavorites())
  const [closing, setClosing] = useState(false)
  const closingRef = useRef(false)
  const closeTimer = useRef<number | null>(null)
  const favoriteSet = useMemo(() => new Set(favorites), [favorites])
  const list = useMemo(() => {
    const source =
      category === 'favorites'
        ? officials.filter((item) => favoriteSet.has(item.id))
        : category === 'all'
          ? officials
          : officials.filter((item) => item.category === category)
    return sortOfficialsForDisplay(
      source,
      loadOfficialSort(),
      seenIdsFor('all', loadSeenStore()),
      loadMistakeCounts(),
    )
  }, [category, favoriteSet])

  function requestClose() {
    if (closingRef.current) return
    if (prefersReducedMotion()) {
      onClose()
      return
    }
    closingRef.current = true
    setClosing(true)
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null
      onClose()
    }, PANEL_EXIT_MS)
  }

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current)
    }
  }, [])

  return createPortal(
    <div className={`rules-backdrop ${closing ? 'is-closing' : ''}`} onClick={requestClose}>
      <div
        className={`rules-card encyclopedia-card ${closing ? 'is-closing' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="encyclopedia-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="rules-head">
          <img className="rules-eagle" src="/Syrian_logo_icon_gold.svg" alt="" width={36} height={28} />
          <div className="rules-heading">
            <h2 id="encyclopedia-title">موسوعة وجوه الدولة</h2>
            <p className="rules-subtitle" dir="ltr">
              {list.length} / {officials.length}
            </p>
          </div>
          <button type="button" className="rules-close" onClick={requestClose} aria-label="إغلاق">
            ✕
          </button>
        </div>
        <div className="encyclopedia-filters">
          <button
            type="button"
            className={`pill ${category === 'all' ? 'active' : ''}`}
            onClick={() => setCategory('all')}
          >
            الكل
          </button>
          <button
            type="button"
            className={`pill ${category === 'favorites' ? 'active' : ''}`}
            onClick={() => setCategory('favorites')}
          >
            المفضّلة ★
          </button>
          {CATEGORY_ORDER.filter((item): item is CategoryId => item !== 'all').map((item) => (
            <button
              key={item}
              type="button"
              className={`pill ${category === item ? 'active' : ''}`}
              onClick={() => setCategory(item)}
            >
              {CATEGORY_PILL_LABELS[item]}
            </button>
          ))}
        </div>
        <ul className="encyclopedia-list">
          {list.map((official) => (
            <li key={official.id}>
              <img src={photoUrl(official)} alt="" />
              <div>
                <strong>
                  {displayName(official)}
                  {isRecentlyAdded(official) ? <span className="new-tag">جديد</span> : null}
                </strong>
                <span dir="ltr">{official.nameEn}</span>
                <span>{official.title}</span>
                <span>{official.categoryLabel}</span>
                <em>{official.isFormer ? 'منصب سابق' : 'منصب حالي'}</em>
              </div>
              <button
                type="button"
                className={`favorite-btn ${favoriteSet.has(official.id) ? 'is-on' : ''}`}
                aria-pressed={favoriteSet.has(official.id)}
                aria-label={favoriteSet.has(official.id) ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                onClick={() => setFavorites(toggleFavorite(official.id))}
              >
                ★
              </button>
            </li>
          ))}
        </ul>
        <SuggestUpdate />
      </div>
    </div>,
    document.body,
  )
}
