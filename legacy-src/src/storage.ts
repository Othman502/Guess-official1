import type { AnswerRecord, BestScore, GameMode } from './types'
import { officials } from './data/loadOfficials'

const STORAGE_KEY = 'guess-official-syria-best'
const CATEGORY_BADGE_KEY = 'guess-official-show-category-on-portrait'
const SOUND_KEY = 'guess-official-syria-sound'
const AUTO_ADVANCE_KEY = 'guess-official-syria-auto-advance'
const CURRENT_ONLY_KEY = 'guess-official-syria-current-only'
const DAILY_KEY = 'guess-official-syria-daily'
const SURVIVAL_BEST_KEY = 'guess-official-syria-survival-best'
const MISTAKES_KEY = 'guess-official-syria-mistakes'
const MISTAKE_COUNTS_KEY = 'guess-official-syria-mistake-counts'
const BADGES_KEY = 'guess-official-syria-badges'
const MINISTERS_KEY = 'guess-official-syria-correct-ministers'
const ROUNDS_KEY = 'guess-official-syria-rounds-played'
const CATEGORIES_KEY = 'guess-official-syria-correct-categories'
const PERFECT_RUN_KEY = 'guess-official-syria-perfect-run'
const DARK_KEY = 'guess-official-syria-dark'
const DARK_PALETTE_KEY = 'guess-official-syria-dark-palette'

export const DARK_PALETTES = ['cream', 'ivory', 'slate', 'burgundy'] as const
export type DarkPalette = (typeof DARK_PALETTES)[number]
export const DEFAULT_DARK_PALETTE: DarkPalette = 'cream'
const BLUR_KEY = 'guess-official-syria-blur'
const INFO_KEY = 'guess-official-syria-quick-info'
const VALID_IDS = new Set(officials.map((item) => item.id))

export interface StoredAnswer {
  officialId: string
  selectedId: string | null
  correct: boolean
  timedOut: boolean
  skipped: boolean
  usedHint: boolean
  responseMs: number | null
  blurBonus: number
}

export interface DailyResult {
  date: string
  score: number
  total: number
  mode: GameMode
  rapidChallenge: boolean
  bestStreak: number
  answers: StoredAnswer[]
}

export function loadBestScore(): BestScore | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as BestScore
    if (
      typeof parsed.score !== 'number' ||
      typeof parsed.total !== 'number' ||
      typeof parsed.accuracy !== 'number'
    ) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function saveBestScore(next: BestScore): BestScore {
  const current = loadBestScore()
  const better =
    !current ||
    next.accuracy > current.accuracy ||
    (next.accuracy === current.accuracy && next.score > current.score)

  const value = better ? next : current
  localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  return value
}

export function loadShowCategoryOnPortrait(): boolean {
  try {
    return localStorage.getItem(CATEGORY_BADGE_KEY) === '1'
  } catch {
    return false
  }
}

export function saveShowCategoryOnPortrait(show: boolean) {
  try {
    localStorage.setItem(CATEGORY_BADGE_KEY, show ? '1' : '0')
  } catch {
    // Preference stays in memory if storage is unavailable.
  }
}

export function loadSoundEnabled(): boolean {
  try {
    const raw = localStorage.getItem(SOUND_KEY)
    if (raw == null) return true
    return raw !== '0'
  } catch {
    return true
  }
}

export function saveSoundEnabled(enabled: boolean) {
  try {
    localStorage.setItem(SOUND_KEY, enabled ? '1' : '0')
  } catch {
    // Preference stays in memory if storage is unavailable.
  }
}

function loadFlag(key: string, fallback: boolean): boolean {
  try {
    const raw = localStorage.getItem(key)
    if (raw == null) return fallback
    return raw === '1'
  } catch {
    return fallback
  }
}

function saveFlag(key: string, value: boolean) {
  try {
    localStorage.setItem(key, value ? '1' : '0')
  } catch {
    // Preference stays in memory if storage is unavailable.
  }
}

export function loadAutoAdvance(): boolean {
  return loadFlag(AUTO_ADVANCE_KEY, false)
}

export function saveAutoAdvance(enabled: boolean) {
  saveFlag(AUTO_ADVANCE_KEY, enabled)
}

export function loadCurrentOnly(): boolean {
  return loadFlag(CURRENT_ONLY_KEY, false)
}

export function saveCurrentOnly(enabled: boolean) {
  saveFlag(CURRENT_ONLY_KEY, enabled)
}

function cleanStoredAnswer(value: unknown): StoredAnswer | null {
  if (!value || typeof value !== 'object') return null
  const item = value as Record<string, unknown>
  if (typeof item.officialId !== 'string' || !VALID_IDS.has(item.officialId)) return null
  return {
    officialId: item.officialId,
    selectedId: typeof item.selectedId === 'string' ? item.selectedId : null,
    correct: Boolean(item.correct),
    timedOut: Boolean(item.timedOut),
    skipped: Boolean(item.skipped),
    usedHint: Boolean(item.usedHint),
    responseMs: typeof item.responseMs === 'number' && Number.isFinite(item.responseMs) ? item.responseMs : null,
    blurBonus: typeof item.blurBonus === 'number' && Number.isFinite(item.blurBonus) ? item.blurBonus : 0,
  }
}

export function loadDailyResult(date: string): DailyResult | null {
  try {
    const raw = localStorage.getItem(DAILY_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as DailyResult
    if (!parsed || parsed.date !== date || !Array.isArray(parsed.answers)) return null
    const answers = parsed.answers.map(cleanStoredAnswer).filter((item): item is StoredAnswer => item !== null)
    if (answers.length === 0) return null
    return {
      date: parsed.date,
      score: answers.filter((item) => item.correct).length,
      total: answers.length,
      mode: parsed.mode === 'role' ? 'role' : 'name',
      rapidChallenge: Boolean(parsed.rapidChallenge),
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      answers,
    }
  } catch {
    return null
  }
}

export function saveDailyResult(result: DailyResult) {
  try {
    localStorage.setItem(DAILY_KEY, JSON.stringify(result))
  } catch {
    // Daily completion stays in memory if storage is unavailable.
  }
}

export function storeAnswers(answers: AnswerRecord[]): StoredAnswer[] {
  return answers.map((item) => ({
    officialId: item.official.id,
    selectedId: item.selectedId,
    correct: item.correct,
    timedOut: item.timedOut,
    skipped: item.skipped,
    usedHint: item.usedHint,
    responseMs: item.responseMs,
    blurBonus: item.blurBonus ?? 0,
  }))
}

export function restoreAnswers(stored: StoredAnswer[]): AnswerRecord[] {
  const byId = new Map(officials.map((item) => [item.id, item]))
  return stored.flatMap((item) => {
    const official = byId.get(item.officialId)
    if (!official) return []
    return [{
      official,
      selectedId: item.selectedId,
      correct: item.correct,
      timedOut: item.timedOut,
      skipped: item.skipped,
      usedHint: item.usedHint,
      responseMs: item.responseMs,
      blurBonus: item.blurBonus ?? 0,
    }]
  })
}

export function loadSurvivalBest(): number {
  try {
    const raw = localStorage.getItem(SURVIVAL_BEST_KEY)
    const value = raw == null ? 0 : Number(raw)
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
  } catch {
    return 0
  }
}

export function saveSurvivalBest(streak: number): number {
  const next = Math.max(loadSurvivalBest(), Math.max(0, Math.floor(streak)))
  try {
    localStorage.setItem(SURVIVAL_BEST_KEY, String(next))
  } catch {
    // Best streak stays in memory if storage is unavailable.
  }
  return next
}

export function loadMistakes(): string[] {
  try {
    const raw = localStorage.getItem(MISTAKES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return Array.from(new Set(parsed.filter((id): id is string => typeof id === 'string' && VALID_IDS.has(id))))
  } catch {
    return []
  }
}

export function saveMistakes(ids: string[]) {
  const clean = Array.from(new Set(ids.filter((id) => VALID_IDS.has(id))))
  try {
    localStorage.setItem(MISTAKES_KEY, JSON.stringify(clean))
  } catch {
    // Mistakes stay in memory if storage is unavailable.
  }
  return clean
}

export function loadMistakeCounts(): Record<string, number> {
  const counts: Record<string, number> = {}
  try {
    const raw = localStorage.getItem(MISTAKE_COUNTS_KEY)
    const parsed = raw ? (JSON.parse(raw) as unknown) : null
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      for (const [id, value] of Object.entries(parsed as Record<string, unknown>)) {
        if (!VALID_IDS.has(id) || typeof value !== 'number' || !Number.isFinite(value) || value <= 0) continue
        counts[id] = Math.floor(value)
      }
    }
  } catch {
    // Counts stay empty if storage is unavailable.
  }
  for (const id of loadMistakes()) {
    if (!counts[id]) counts[id] = 1
  }
  return counts
}

function saveMistakeCounts(counts: Record<string, number>) {
  try {
    localStorage.setItem(MISTAKE_COUNTS_KEY, JSON.stringify(counts))
  } catch {
    // Counts stay in memory if storage is unavailable.
  }
}

export function addMistake(id: string): string[] {
  if (VALID_IDS.has(id)) {
    const counts = loadMistakeCounts()
    counts[id] = (counts[id] ?? 0) + 1
    saveMistakeCounts(counts)
  }
  return saveMistakes([...loadMistakes(), id])
}

export function removeMistake(id: string): string[] {
  return saveMistakes(loadMistakes().filter((item) => item !== id))
}

export function clearMistakes(): string[] {
  try {
    localStorage.removeItem(MISTAKES_KEY)
    localStorage.removeItem(MISTAKE_COUNTS_KEY)
  } catch {
    // Mistakes stay until storage is available again.
  }
  return []
}

export function loadUnlockedBadges(): string[] {
  try {
    const raw = localStorage.getItem(BADGES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((id): id is string => typeof id === 'string')
  } catch {
    return []
  }
}

export function saveUnlockedBadges(ids: string[]) {
  const clean = Array.from(new Set(ids))
  try {
    localStorage.setItem(BADGES_KEY, JSON.stringify(clean))
  } catch {
    // Badges stay in memory if storage is unavailable.
  }
  return clean
}

export function loadCorrectMinisters(): string[] {
  try {
    const raw = localStorage.getItem(MINISTERS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return Array.from(new Set(parsed.filter((id): id is string => typeof id === 'string' && VALID_IDS.has(id))))
  } catch {
    return []
  }
}

export function loadRoundsPlayed(): number {
  try {
    const value = Number(localStorage.getItem(ROUNDS_KEY))
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
  } catch {
    return 0
  }
}

export function addRoundPlayed(): number {
  const next = loadRoundsPlayed() + 1
  try {
    localStorage.setItem(ROUNDS_KEY, String(next))
  } catch {
    // Round count stays in memory if storage is unavailable.
  }
  return next
}

export function loadCorrectCategories(): string[] {
  try {
    const raw = localStorage.getItem(CATEGORIES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return Array.from(new Set(parsed.filter((id): id is string => typeof id === 'string')))
  } catch {
    return []
  }
}

export function saveCorrectCategories(ids: string[]) {
  const clean = Array.from(new Set(ids))
  try {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(clean))
  } catch {
    // Category progress stays in memory if storage is unavailable.
  }
  return clean
}

export function loadPerfectRun(): number {
  try {
    const value = Number(localStorage.getItem(PERFECT_RUN_KEY))
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
  } catch {
    return 0
  }
}

export function savePerfectRun(value: number) {
  try {
    localStorage.setItem(PERFECT_RUN_KEY, String(Math.max(0, Math.floor(value))))
  } catch {
    // Perfect-run count stays in memory if storage is unavailable.
  }
}

export function loadDarkMode(): boolean {
  return loadFlag(DARK_KEY, false)
}

export function saveDarkMode(enabled: boolean) {
  saveFlag(DARK_KEY, enabled)
}

export function loadDarkPalette(): DarkPalette {
  try {
    const raw = localStorage.getItem(DARK_PALETTE_KEY)
    if (raw && (DARK_PALETTES as readonly string[]).includes(raw)) return raw as DarkPalette
  } catch {
    // Fall through to the cream default.
  }
  return DEFAULT_DARK_PALETTE
}

export function saveDarkPalette(palette: DarkPalette) {
  try {
    localStorage.setItem(DARK_PALETTE_KEY, palette)
  } catch {
    // Preference stays in memory if storage is unavailable.
  }
}

export function loadBlurChallenge(): boolean {
  return loadFlag(BLUR_KEY, false)
}

export function saveBlurChallenge(enabled: boolean) {
  saveFlag(BLUR_KEY, enabled)
}

export function loadQuickInfo(): boolean {
  try {
    const raw = localStorage.getItem(INFO_KEY)
    if (raw == null) return true
    return raw === '1'
  } catch {
    return true
  }
}

export function saveQuickInfo(enabled: boolean) {
  saveFlag(INFO_KEY, enabled)
}

export function resetPlayProgress() {
  const keys = [
    'guess-official-syria-best',
    'guess-official-syria-seen',
    'guess-official-syria-last-round',
    DAILY_KEY,
    SURVIVAL_BEST_KEY,
    MISTAKES_KEY,
    MISTAKE_COUNTS_KEY,
    MINISTERS_KEY,
    ROUNDS_KEY,
    CATEGORIES_KEY,
    PERFECT_RUN_KEY,
    'guess-official-syria-blitz-board',
    'guess-official-syria-stats',
    'guess-official-syria-match-best',
    'guess-official-syria-daily-streak',
    'guess-official-syria-lives-best',
    'guess-official-syria-recent-rounds',
    'guess-official-syria-paused-round',
    'guess-official-syria-correct-rates',
  ]
  try {
    for (const key of keys) localStorage.removeItem(key)
  } catch {
    // Progress stays until storage is available again.
  }
}

export function saveCorrectMinisters(ids: string[]) {
  const clean = Array.from(new Set(ids.filter((id) => VALID_IDS.has(id))))
  try {
    localStorage.setItem(MINISTERS_KEY, JSON.stringify(clean))
  } catch {
    // Minister progress stays in memory if storage is unavailable.
  }
  return clean
}

const PAUSED_ROUND_KEY = 'guess-official-syria-paused-round'

export function savePausedRound(snapshot: unknown) {
  try {
    localStorage.setItem(PAUSED_ROUND_KEY, JSON.stringify(snapshot))
  } catch {
    // The paused round stays in memory if storage is unavailable.
  }
}

export function loadPausedRound<T>(): T | null {
  try {
    const raw = localStorage.getItem(PAUSED_ROUND_KEY)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function clearPausedRoundStore() {
  try {
    localStorage.removeItem(PAUSED_ROUND_KEY)
  } catch {
    // Ignore storage failures.
  }
}
