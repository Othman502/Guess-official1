import { CATEGORY_PILL_LABELS, officials, PLAYABLE_CATEGORIES, photoUrl, sortOfficialsByArabicName } from './game'
import type { Official } from './types'

export function StructureScreen({ onExit }: { onExit: () => void }) {
  return (
    <main className="special-play structure-screen screen-enter">
      <header className="special-play-bar">
        <button type="button" className="ghost-btn" onClick={onExit}>
          → رجوع
        </button>
        <strong>الهيكل الحكومي</strong>
        <span>{officials.length}</span>
      </header>
      <p className="structure-lead">تجميع تعليمي من القائمة الموثّقة فقط: الفئة، ثم الاسم والمنصب كما هما محفوظان.</p>
      {PLAYABLE_CATEGORIES.map((category) => {
        const group = sortOfficialsByArabicName(officials.filter((item) => item.category === category))
        return (
          <section key={category} className="structure-group">
            <h2>
              {CATEGORY_PILL_LABELS[category]} · {group.length}
            </h2>
            <ul>
              {group.map((official) => (
                <StructureRow key={official.id} official={official} />
              ))}
            </ul>
          </section>
        )
      })}
    </main>
  )
}

function StructureRow({ official }: { official: Official }) {
  return (
    <li>
      <img src={photoUrl(official)} alt="" width={40} height={40} loading="lazy" decoding="async" />
      <span>
        <strong>{official.name}</strong>
        <em>{official.title}</em>
      </span>
    </li>
  )
}
