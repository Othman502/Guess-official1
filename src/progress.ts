import { officials, officialsInCategory, officialsInPlay } from './game'
import type { CategoryId } from './types'

const STORAGE_KEY = 'guess-official-syria-seen'
const LAST_ROUND_KEY = 'guess-official-syria-last-round'
const RECENT_ROUNDS_KEY = 'guess-official-syria-recent-rounds'
const RECENT_ROUND_LIMIT = 3
const VALID_IDS = new Set(officials.map((item) => item.id))

export type SeenStore = Record<string, string[]>

function emptyStore(): SeenStore {
  return { all: [] }
}

const OFFICIAL_CATEGORY = new Map(officials.map((item) => [item.id, item.category]))

function uniqueValidIds(ids: unknown): string[] {
  if (!Array.isArray(ids)) return []
  const seen = new Set<string>()
  const next: string[] = []
  for (const id of ids) {
    if (typeof id !== 'string' || !VALID_IDS.has(id) || seen.has(id)) continue
    seen.add(id)
    next.push(id)
  }
  return next
}

function pruneSeenStore(store: SeenStore): SeenStore {
  const next: SeenStore = {}
  for (const [key, ids] of Object.entries(store)) {
    if (!Array.isArray(ids)) continue
    next[key] = uniqueValidIds(ids)
  }

  const legacyGroups: Array<[string, Array<'diplomacy' | 'judiciary_assembly' | 'authorities_banks' | 'state_companies'>]> = [
    ['diplomacy_judiciary_edu', ['diplomacy', 'judiciary_assembly']],
    ['authorities_economy', ['authorities_banks', 'state_companies']],
  ]
  for (const [legacyKey, categories] of legacyGroups) {
    const legacy = next[legacyKey]
    if (!legacy?.length) {
      delete next[legacyKey]
      continue
    }
    for (const id of legacy) {
      const category = OFFICIAL_CATEGORY.get(id)
      if (!category || !categories.includes(category as (typeof categories)[number])) continue
      next[category] = Array.from(new Set([...(next[category] ?? []), id]))
    }
    delete next[legacyKey]
  }

  const discovered = uniqueValidIds(next.all ?? [])
  const known = new Set(discovered)
  for (const [key, ids] of Object.entries(next)) {
    if (key === 'all') continue
    for (const id of ids) {
      if (known.has(id)) continue
      known.add(id)
      discovered.push(id)
    }
  }
  next.all = discovered
  return next
}

function storesMatch(left: SeenStore, right: SeenStore): boolean {
  const keys = new Set([...Object.keys(left), ...Object.keys(right)])
  for (const key of keys) {
    const a = left[key] ?? []
    const b = right[key] ?? []
    if (a.length !== b.length || a.some((id, index) => id !== b[index])) return false
  }
  return true
}

export function loadSeenStore(): SeenStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyStore()
    const parsed = JSON.parse(raw) as SeenStore
    if (!parsed || typeof parsed !== 'object') return emptyStore()
    const pruned = pruneSeenStore(parsed)
    if (!storesMatch(parsed, pruned)) saveSeenStore(pruned)
    return pruned
  } catch {
    return emptyStore()
  }
}

export function saveSeenStore(store: SeenStore): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pruneSeenStore(store)))
}

export function loadLastRoundIds(): string[] {
  try {
    const raw = localStorage.getItem(LAST_ROUND_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((id): id is string => typeof id === 'string' && VALID_IDS.has(id))
  } catch {
    return []
  }
}

export function saveLastRoundIds(ids: string[]): void {
  const clean = Array.from(new Set(ids.filter((id) => VALID_IDS.has(id))))
  const rounds = loadRecentRounds()
  localStorage.setItem(LAST_ROUND_KEY, JSON.stringify(clean))
  rounds.push(clean)
  localStorage.setItem(RECENT_ROUNDS_KEY, JSON.stringify(rounds.slice(-RECENT_ROUND_LIMIT)))
}

function loadRecentRounds(): string[][] {
  try {
    const raw = localStorage.getItem(RECENT_ROUNDS_KEY)
    if (!raw) {
      const last = loadLastRoundIds()
      return last.length ? [last] : []
    }
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((round): round is unknown[] => Array.isArray(round))
      .map((round) => round.filter((id): id is string => typeof id === 'string' && VALID_IDS.has(id)))
      .slice(-RECENT_ROUND_LIMIT)
  } catch {
    return []
  }
}

export function loadRecentOfficialIds(): string[] {
  return Array.from(new Set(loadRecentRounds().flat()))
}

export function seenIdsFor(
  category: CategoryId | 'all',
  store = loadSeenStore(),
  excludedCategories: CategoryId[] = [],
): string[] {
  const poolIds = new Set(officialsInPlay(category, excludedCategories).map((item) => item.id))
  return uniqueValidIds(store[category] ?? []).filter((id) => poolIds.has(id))
}

export function discoveryProgress(
  category: CategoryId | 'all',
  store = loadSeenStore(),
  excludedCategories: CategoryId[] = [],
) {
  const total = officialsInPlay(category, excludedCategories).length
  const seen = Math.min(total, new Set(seenIdsFor(category, store, excludedCategories)).size)
  return { seen, total }
}

export function markOfficialsSeen(
  category: CategoryId | 'all',
  ids: string[],
  store = loadSeenStore(),
): SeenStore {
  const next: SeenStore = { ...store }
  const fresh = uniqueValidIds(ids)
  const merge = (key: string, extra: string[]) => {
    next[key] = uniqueValidIds([...(next[key] ?? []), ...extra])
  }

  merge(category, fresh)
  merge('all', fresh)

  if (category === 'all') {
    for (const official of officialsInCategory('all')) {
      if (fresh.includes(official.id)) merge(official.category, [official.id])
    }
  }

  saveSeenStore(next)
  return next
}

export function resetSeenProgress(category: CategoryId | 'all' = 'all'): SeenStore {
  if (category === 'all') {
    const cleared = emptyStore()
    saveSeenStore(cleared)
    return cleared
  }

  const store = loadSeenStore()
  const categoryIds = new Set(officialsInCategory(category).map((item) => item.id))
  const next: SeenStore = {
    ...store,
    [category]: [],
    all: (store.all ?? []).filter((id) => !categoryIds.has(id)),
  }
  saveSeenStore(next)
  return next
}

export function commitRoundSeen(
  category: CategoryId | 'all',
  shownIds: string[],
  nextSeenIds: string[],
  didReset: boolean,
): SeenStore {
  if (!didReset) return markOfficialsSeen(category, shownIds)

  const store = loadSeenStore()
  const next: SeenStore = { ...store, [category]: Array.from(new Set(nextSeenIds)) }

  if (category === 'all') {
    for (const key of Object.keys(next)) next[key] = []
    next.all = Array.from(new Set(nextSeenIds))
    for (const official of officialsInCategory('all')) {
      if (nextSeenIds.includes(official.id)) {
        next[official.category] = Array.from(
          new Set([...(next[official.category] ?? []), official.id]),
        )
      }
    }
  } else {
    const categoryIds = new Set(officialsInCategory(category).map((item) => item.id))
    next.all = Array.from(
      new Set([
        ...(store.all ?? []).filter((id) => !categoryIds.has(id)),
        ...nextSeenIds,
      ]),
    )
  }

  saveSeenStore(next)
  return next
}
