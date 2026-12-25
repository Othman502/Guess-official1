import { useMemo, useState } from 'react'
import { CATEGORY_PILL_LABELS, customChallengeUrl, displayName, officials, PLAYABLE_CATEGORIES, sortOfficialsByArabicName } from './game'
import type { CategoryId } from './types'

export function CustomChallenge({
  onExit,
  onPlay,
}: {
  onExit: () => void
  onPlay: (ids: string[], name: string) => void
}) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryId | 'all'>('all')
  const [selected, setSelected] = useState<string[]>([])
  const [name, setName] = useState('عثمان')
  const [shareUrl, setShareUrl] = useState('')
  const [copied, setCopied] = useState(false)

  const list = useMemo(() => {
    const needle = query.trim()
    return sortOfficialsByArabicName(
      officials.filter((item) => {
        if (category !== 'all' && item.category !== category) return false
        if (!needle) return true
        return item.name.includes(needle) || item.title.includes(needle) || item.nameEn.toLowerCase().includes(needle.toLowerCase())
      }),
    )
  }, [category, query])

  function toggle(id: string) {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id)
      if (prev.length >= 10) return prev
      return [...prev, id]
    })
    setShareUrl('')
  }

  function makeLink() {
    if (selected.length < 5) return
    const url = customChallengeUrl({ ids: selected, name: name.trim() || 'عثمان' })
    setShareUrl(url)
  }

  async function copyLink() {
    if (!shareUrl) return
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <main className="special-play custom-screen">
      <header className="special-play-bar custom-bar">
        <button type="button" className="ghost-btn custom-back" onClick={onExit}>→ رجوع</button>
        <strong>تحدّي من اختيارك</strong>
        <span>{selected.length}/10</span>
      </header>

      <section className="custom-card">
        <label className="custom-name">
          اسم المتحدّي
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={24} />
        </label>
      </section>

      <section className="custom-card">
        <input
          className="custom-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="ابحث بالاسم أو المنصب"
        />
        <div className="custom-filters">
          <button type="button" className={category === 'all' ? 'active' : ''} onClick={() => setCategory('all')}>الكل</button>
          {PLAYABLE_CATEGORIES.map((item) => (
            <button key={item} type="button" className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>
              {CATEGORY_PILL_LABELS[item]}
            </button>
          ))}
        </div>
      </section>

      <ul className="custom-list">
        {list.map((official) => (
          <li key={official.id}>
            <label>
              <input
                type="checkbox"
                checked={selected.includes(official.id)}
                onChange={() => toggle(official.id)}
              />
              <span>
                <strong>{displayName(official)}</strong>
                <em>{official.title}</em>
              </span>
            </label>
          </li>
        ))}
      </ul>

      <div className="custom-actions">
        <button type="button" className="primary-btn" disabled={selected.length < 5} onClick={() => onPlay(selected, name.trim() || 'عثمان')}>
          العب هذه المجموعة
        </button>
        <button type="button" className="ghost-btn" disabled={selected.length < 5} onClick={makeLink}>
          إنشاء رابط للأصدقاء
        </button>
        {shareUrl && (
          <button type="button" className="ghost-btn" onClick={() => void copyLink()}>
            {copied ? 'تم نسخ الرابط' : 'نسخ الرابط'}
          </button>
        )}
      </div>
    </main>
  )
}
