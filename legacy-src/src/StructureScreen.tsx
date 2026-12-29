import { useMemo, useState } from 'react'
import { displayName, officials, photoUrl } from './game'
import {
  branchIds,
  branchMatches,
  buildStructureTree,
  officialMatches,
  presidentOfficial,
  type StructureBranch,
} from './structureTree'
import type { Official } from './types'

export function StructureScreen({ onExit }: { onExit: () => void }) {
  const tree = useMemo(() => buildStructureTree(), [])
  const president = useMemo(() => presidentOfficial(), [])
  const allIds = useMemo(() => branchIds(tree), [tree])
  const [open, setOpen] = useState<Set<string>>(() => new Set(['presidency', 'government']))
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Official | null>(null)
  const needle = query.trim().toLowerCase()

  function toggle(id: string) {
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <main className="special-play structure-screen screen-enter">
      <header className="special-play-bar">
        <button type="button" className="ghost-btn" onClick={onExit}>
          → رجوع
        </button>
        <strong>الهيكل الحكومي</strong>
        <span>{officials.length}</span>
      </header>
      <p className="structure-lead">شجرة تعليمية من القائمة الموثّقة فقط. اضغط البطاقة لفتح بطاقة الشخصية.</p>
      <div className="structure-toolbar">
        <label className="structure-search">
          <span className="visually-hidden">ابحث في الهيكل</span>
          <input
            id="structure_query_filter"
            name="structure_query_filter"
            type="search"
            inputMode="search"
            enterKeyHint="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث عن اسم أو منصب..."
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            data-form-type="other"
          />
        </label>
        <div className="structure-toolbar-actions">
          <button type="button" className="ghost-btn" onClick={() => setOpen(new Set(allIds))}>
            توسيع الكل
          </button>
          <button type="button" className="ghost-btn" onClick={() => setOpen(new Set())}>
            طي الكل
          </button>
        </div>
      </div>

      <div className="org-tree">
        <button type="button" className="org-card is-president" onClick={() => setSelected(president)}>
          <img src={photoUrl(president)} alt="" />
          <span>
            <strong>{displayName(president)}</strong>
            <em>{president.title}</em>
          </span>
        </button>
        <div className="org-stem" aria-hidden="true" />
        <div className="org-branches">
          {tree.map((node) => (
            <OrgBranch
              key={node.id}
              node={node}
              open={open}
              query={needle}
              onToggle={toggle}
              onSelect={setSelected}
            />
          ))}
        </div>
      </div>

      {selected && (
        <div className="structure-card-backdrop" onClick={() => setSelected(null)}>
          <article
            className="structure-encyc-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="structure-card-name"
            onClick={(event) => event.stopPropagation()}
          >
            <img src={photoUrl(selected)} alt="" />
            <h2 id="structure-card-name">{displayName(selected)}</h2>
            <p dir="ltr">{selected.nameEn}</p>
            <p>{selected.title}</p>
            <p>
              {selected.categoryLabel} · {selected.isFormer ? 'منصب سابق' : 'منصب حالي'}
            </p>
            {selected.hint && <p className="structure-card-hint">{selected.hint}</p>}
            <button type="button" className="primary-btn" onClick={() => setSelected(null)}>
              إغلاق
            </button>
          </article>
        </div>
      )}
    </main>
  )
}

function OrgBranch({
  node,
  open,
  query,
  onToggle,
  onSelect,
}: {
  node: StructureBranch
  open: Set<string>
  query: string
  onToggle: (id: string) => void
  onSelect: (official: Official) => void
}) {
  if (!branchMatches(node, query)) return null
  const expanded = Boolean(query) || open.has(node.id)
  const people = node.officials.filter((item) => officialMatches(item, query) || !query)
  const visiblePeople = query ? node.officials.filter((item) => officialMatches(item, query) || node.label.includes(query)) : people

  return (
    <section className={`org-branch ${expanded ? 'is-open' : ''}`}>
      <button
        type="button"
        className="org-branch-toggle"
        aria-expanded={expanded}
        onClick={() => onToggle(node.id)}
      >
        <span>{node.label}</span>
        <em>{node.officials.length + node.children.reduce((sum, child) => sum + countPeople(child), 0)}</em>
      </button>
      <div className="org-branch-body">
        <div className="org-branch-inner">
          {visiblePeople.length > 0 && (
            <div className="org-cards">
              {visiblePeople.map((official) => (
                <button key={official.id} type="button" className="org-card" onClick={() => onSelect(official)}>
                  <img src={photoUrl(official)} alt="" />
                  <span>
                    <strong>{displayName(official)}</strong>
                    <em>{official.title}</em>
                  </span>
                </button>
              ))}
            </div>
          )}
          {node.children.length > 0 && (
            <div className="org-children">
              {node.children.map((child) => (
                <OrgBranch
                  key={child.id}
                  node={child}
                  open={open}
                  query={query}
                  onToggle={onToggle}
                  onSelect={onSelect}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function countPeople(node: StructureBranch): number {
  return node.officials.length + node.children.reduce((sum, child) => sum + countPeople(child), 0)
}
