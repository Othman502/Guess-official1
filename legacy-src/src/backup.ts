const PREFIXES = ['guess-official-syria-', 'guess-official-show-category-on-portrait']

export function exportProgressCode(): string {
  const payload: Record<string, string> = {}
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i)
    if (!key) continue
    if (!PREFIXES.some((prefix) => key === prefix || key.startsWith(prefix))) continue
    const value = localStorage.getItem(key)
    if (value != null) payload[key] = value
  }
  return btoa(unescape(encodeURIComponent(JSON.stringify({ v: 1, data: payload }))))
}

export function parseProgressCode(code: string): Record<string, string> | null {
  try {
    const compact = code.replace(/\s+/g, '')
    if (!compact) return null
    const parsed = JSON.parse(decodeURIComponent(escape(atob(compact)))) as { v?: unknown; data?: unknown }
    if (parsed.v !== 1 || !parsed.data || typeof parsed.data !== 'object') return null
    const data = parsed.data as Record<string, unknown>
    const clean: Record<string, string> = {}
    for (const [key, value] of Object.entries(data)) {
      if (typeof value !== 'string') return null
      if (!PREFIXES.some((prefix) => key === prefix || key.startsWith(prefix))) return null
      clean[key] = value
    }
    return clean
  } catch {
    return null
  }
}

export function importProgressCode(data: Record<string, string>) {
  const existing: string[] = []
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i)
    if (key && PREFIXES.some((prefix) => key === prefix || key.startsWith(prefix))) existing.push(key)
  }
  for (const key of existing) localStorage.removeItem(key)
  for (const [key, value] of Object.entries(data)) localStorage.setItem(key, value)
}
