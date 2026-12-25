import { CATEGORY_PILL_LABELS, officials, PLAYABLE_CATEGORIES, photoUrl, sortOfficialsByArabicName } from './game'
import { loadSeenStore, seenIdsFor } from './progress'

export function AlbumScreen({ onExit }: { onExit: () => void }) {
  const seen = new Set(seenIdsFor('all', loadSeenStore()))
  return (
    <main className="special-play album-screen screen-enter">
      <header className="special-play-bar">
        <button type="button" className="ghost-btn" onClick={onExit}>
          → رجوع
        </button>
        <strong>ألبوم الشخصيات</strong>
        <span>
          {seen.size}/{officials.length}
        </span>
      </header>
      {PLAYABLE_CATEGORIES.map((category) => {
        const group = sortOfficialsByArabicName(officials.filter((item) => item.category === category))
        const found = group.filter((item) => seen.has(item.id)).length
        return (
          <section key={category} className="album-group">
            <h2>
              {CATEGORY_PILL_LABELS[category]} · {found}/{group.length}
            </h2>
            <div className="album-grid">
              {group.map((official, index) => {
                const open = seen.has(official.id)
                return (
                  <figure key={official.id} className={open ? 'is-open' : 'is-locked'}>
                    {open ? <img src={photoUrl(official)} alt="" /> : <span className="album-slot">{index + 1}</span>}
                    <figcaption>{open ? official.name : 'غير مكتشفة'}</figcaption>
                  </figure>
                )
              })}
            </div>
          </section>
        )
      })}
    </main>
  )
}
