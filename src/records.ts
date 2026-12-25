import type { AnswerRecord, CategoryId } from './types'
import { CATEGORY_PILL_LABELS } from './game'

const CALM_KEY = 'guess-official-syria-calm'
const LEADERBOARD_KEY = 'guess-official-syria-blitz-board'
const PLAYER_NAME_KEY = 'guess-official-syria-player-name'
const STATS_KEY = 'guess-official-syria-stats'
const MATCH_BEST_KEY = 'guess-official-syria-match-best'
const VERSUS_NAMES_KEY = 'guess-official-syria-versus-names'
const ZOOM_KEY = 'guess-official-syria-zoom'
const FONT_KEY = 'guess-official-syria-font'
const FAVORITES_KEY = 'guess-official-syria-favorites'
const MASTERY_KEY = 'guess-official-syria-mastery'
const SHOW_NAME_KEY = 'guess-official-syria-show-name'
const SHOW_POSITION_KEY = 'guess-official-syria-show-position'
const SHOW_GOVERNORATE_KEY = 'guess-official-syria-show-governorate'
const XP_KEY = 'guess-official-syria-xp'
const XP_UNIT_KEY = 'guess-official-syria-xp-unit'
const DAILY_STREAK_KEY = 'guess-official-syria-daily-streak'
const LIVES_BEST_KEY = 'guess-official-syria-lives-best'
const VOLUME_KEY = 'guess-official-syria-volume'
const LAST_VOLUME_KEY = 'guess-official-syria-volume-last'
const BW_KEY = 'guess-official-syria-bw'
const SORT_KEY = 'guess-official-syria-sort'
const CONFIRM_EXIT_KEY = 'guess-official-syria-confirm-exit'
const CELEBRATED_RANK_KEY = 'guess-official-syria-celebrated-rank'

export type OfficialSort = 'alpha' | 'undiscovered' | 'mistakes'

export type SoundVolume = 0 | 0.25 | 0.6 | 1

export type RankTier = 'صف ضباط' | 'ضباط أعوان' | 'ضباط قادة' | 'ضباط أمراء'

export type MilitaryRankId =
  | 'raqib'
  | 'musaid'
  | 'musaid-awwal'
  | 'mulazim'
  | 'mulazim-awwal'
  | 'naqib'
  | 'raid'
  | 'muqaddam'
  | 'aqid'
  | 'amid'
  | 'liwa'
  | 'imad'
  | 'imad-awwal'
  | 'fariq'

export const RANK_CORRECT_STEP = 25

export const XP_RANKS = [
  { id: 'raqib', min: 0, title: 'رقيب', tier: 'صف ضباط' },
  { id: 'musaid', min: 25, title: 'مساعد', tier: 'صف ضباط' },
  { id: 'musaid-awwal', min: 50, title: 'مساعد أول', tier: 'صف ضباط' },
  { id: 'mulazim', min: 75, title: 'ملازم', tier: 'ضباط أعوان' },
  { id: 'mulazim-awwal', min: 100, title: 'ملازم أول', tier: 'ضباط أعوان' },
  { id: 'naqib', min: 125, title: 'نقيب', tier: 'ضباط أعوان' },
  { id: 'raid', min: 150, title: 'رائد', tier: 'ضباط قادة' },
  { id: 'muqaddam', min: 175, title: 'مقدّم', tier: 'ضباط قادة' },
  { id: 'aqid', min: 200, title: 'عقيد', tier: 'ضباط قادة' },
  { id: 'amid', min: 225, title: 'عميد', tier: 'ضباط أمراء' },
  { id: 'liwa', min: 250, title: 'لواء', tier: 'ضباط أمراء' },
  { id: 'imad', min: 275, title: 'عماد', tier: 'ضباط أمراء' },
  { id: 'imad-awwal', min: 300, title: 'عماد أول', tier: 'ضباط أمراء' },
  { id: 'fariq', min: 325, title: 'فريق', tier: 'ضباط أمراء' },
] as const

export const RANK_TIERS: RankTier[] = ['صف ضباط', 'ضباط أعوان', 'ضباط قادة', 'ضباط أمراء']

function migrateXpToCorrectAnswers() {
  try {
    if (localStorage.getItem(XP_UNIT_KEY) === 'correct') return
    const raw = localStorage.getItem(XP_KEY)
    if (raw != null) {
      const value = Number(raw)
      if (Number.isFinite(value) && value > 0) {
        // The previous ladder awarded 10 XP, or 15 for a fast answer.
        localStorage.setItem(XP_KEY, String(Math.floor(value / 10)))
      }
    }
    localStorage.setItem(XP_UNIT_KEY, 'correct')
  } catch {
    // Keep the stored total if storage is unavailable.
  }
}

export function loadXp(): number {
  migrateXpToCorrectAnswers()
  try {
    const value = Number(localStorage.getItem(XP_KEY) ?? '0')
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
  } catch {
    return 0
  }
}

export function addXp(amount: number): number {
  migrateXpToCorrectAnswers()
  const next = loadXp() + Math.max(0, Math.floor(amount))
  try {
    localStorage.setItem(XP_KEY, String(next))
  } catch {
    // XP stays in memory if storage is unavailable.
  }
  return next
}

export function rankForXp(xp: number) {
  let current: (typeof XP_RANKS)[number] = XP_RANKS[0]
  let next: (typeof XP_RANKS)[number] | null = XP_RANKS[1] ?? null
  for (let index = 0; index < XP_RANKS.length; index += 1) {
    if (xp >= XP_RANKS[index].min) {
      current = XP_RANKS[index]
      next = XP_RANKS[index + 1] ?? null
    }
  }
  const span = next ? next.min - current.min : 1
  const progress = next ? Math.max(0, Math.min(1, (xp - current.min) / span)) : 1
  const remaining = next ? Math.max(0, next.min - xp) : 0
  return {
    id: current.id,
    title: current.title,
    tier: current.tier,
    nextTitle: next?.title ?? null,
    nextTier: next?.tier ?? null,
    progress,
    xp,
    nextMin: next?.min ?? null,
    min: current.min,
    remaining,
  }
}

export function xpForCorrect(_fast = false): number {
  return 1
}

export function formatArabicNumber(value: number): string {
  return String(Math.max(0, Math.floor(value))).replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[Number(digit)] ?? digit)
}

export function rankRequirementLabel(min: number): string {
  if (min <= 0) return 'من البداية'
  return `${formatArabicNumber(min)} إجابة صحيحة`
}

export function rankProgressLabel(rank: ReturnType<typeof rankForXp>): string {
  if (!rank.nextTitle) {
    return `${formatArabicNumber(rank.xp)} إجابة صحيحة · أعلى رتبة`
  }
  return `${formatArabicNumber(rank.xp)} إجابة صحيحة · تبقّى ${formatArabicNumber(rank.remaining)} لرتبة ${rank.nextTitle}`
}

function shiftDateKey(dateKey: string, days: number): string {
  const [year, month, day] = dateKey.split('-').map(Number)
  const date = new Date(Date.UTC(year, (month ?? 1) - 1, (day ?? 1) + days))
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, '0')
  const d = String(date.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function loadDailyStreak(): { lastDate: string | null; streak: number } {
  const parsed = readJson<{ lastDate?: string; streak?: number }>(DAILY_STREAK_KEY, {})
  return {
    lastDate: typeof parsed.lastDate === 'string' ? parsed.lastDate : null,
    streak: typeof parsed.streak === 'number' && parsed.streak > 0 ? Math.floor(parsed.streak) : 0,
  }
}

export function recordDailyStreak(dateKey: string): number {
  const current = loadDailyStreak()
  if (current.lastDate === dateKey) return current.streak
  const streak = current.lastDate === shiftDateKey(dateKey, -1) ? current.streak + 1 : 1
  writeJson(DAILY_STREAK_KEY, { lastDate: dateKey, streak })
  return streak
}

export function loadLivesBest(): number {
  try {
    const value = Number(localStorage.getItem(LIVES_BEST_KEY) ?? '0')
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
  } catch {
    return 0
  }
}

export function saveLivesBest(streak: number): number {
  const next = Math.max(loadLivesBest(), Math.max(0, Math.floor(streak)))
  try {
    localStorage.setItem(LIVES_BEST_KEY, String(next))
  } catch {
    // Best streak stays in memory if storage is unavailable.
  }
  return next
}

export function loadSoundVolume(): SoundVolume {
  try {
    const raw = localStorage.getItem(VOLUME_KEY)
    if (raw == null) return loadLegacySoundOn() ? 0.6 : 0
    const value = Number(raw)
    if (value === 0 || value === 0.25 || value === 0.6 || value === 1) return value
    return 0.6
  } catch {
    return 0.6
  }
}

function loadLegacySoundOn(): boolean {
  try {
    const raw = localStorage.getItem('guess-official-syria-sound')
    if (raw == null) return true
    return raw !== '0'
  } catch {
    return true
  }
}

export function saveSoundVolume(volume: SoundVolume) {
  try {
    localStorage.setItem(VOLUME_KEY, String(volume))
    if (volume > 0) localStorage.setItem(LAST_VOLUME_KEY, String(volume))
  } catch {
    // Volume stays in memory if storage is unavailable.
  }
}

export function loadOfficialSort(): OfficialSort {
  try {
    const raw = localStorage.getItem(SORT_KEY)
    if (raw === 'undiscovered' || raw === 'mistakes' || raw === 'alpha') return raw
    return 'alpha'
  } catch {
    return 'alpha'
  }
}

export function saveOfficialSort(sort: OfficialSort) {
  try {
    localStorage.setItem(SORT_KEY, sort)
  } catch {
    // Preference stays in memory if storage is unavailable.
  }
}

export function loadBwPortraits(): boolean {
  try {
    return localStorage.getItem(BW_KEY) === '1'
  } catch {
    return false
  }
}

export function saveBwPortraits(enabled: boolean) {
  try {
    localStorage.setItem(BW_KEY, enabled ? '1' : '0')
  } catch {
    // Preference stays in memory if storage is unavailable.
  }
}

export function loadLastSoundVolume(): SoundVolume {
  try {
    const value = Number(localStorage.getItem(LAST_VOLUME_KEY) ?? '0.6')
    if (value === 0.25 || value === 0.6 || value === 1) return value
    return 0.6
  } catch {
    return 0.6
  }
}

export interface LeaderboardEntry {
  id: string
  name: string
  score: number
  accuracy: number
  date: string
  duration: 60
}

export interface CategoryStat {
  answered: number
  correct: number
}

export interface PersonalStats {
  rounds: number
  answered: number
  correct: number
  fastestMs: number | null
  slowestMs: number | null
  speedTotalMs: number
  speedCount: number
  bestStreak: number
  categories: Partial<Record<CategoryId, CategoryStat>>
}

const EMPTY_STATS: PersonalStats = {
  rounds: 0,
  answered: 0,
  correct: 0,
  fastestMs: null,
  slowestMs: null,
  speedTotalMs: 0,
  speedCount: 0,
  bestStreak: 0,
  categories: {},
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Records stay in memory if storage is unavailable.
  }
}

export function loadCalmTraining(): boolean {
  try {
    return localStorage.getItem(CALM_KEY) === '1'
  } catch {
    return false
  }
}

export function saveCalmTraining(enabled: boolean) {
  try {
    localStorage.setItem(CALM_KEY, enabled ? '1' : '0')
  } catch {
    // Preference stays in memory if storage is unavailable.
  }
}

export function loadPlayerName(): string {
  try {
    const raw = localStorage.getItem(PLAYER_NAME_KEY)?.trim()
    return raw || 'لاعب'
  } catch {
    return 'لاعب'
  }
}

export function savePlayerName(name: string) {
  const clean = name.trim() || 'لاعب'
  try {
    localStorage.setItem(PLAYER_NAME_KEY, clean)
  } catch {
    // Name stays in memory if storage is unavailable.
  }
  return clean
}

export function loadLeaderboard(duration: 60 = 60): LeaderboardEntry[] {
  const all = readJson<LeaderboardEntry[]>(LEADERBOARD_KEY, [])
  if (!Array.isArray(all)) return []
  return all
    .filter((item) => item && item.duration === duration && typeof item.score === 'number')
    .sort((left, right) => right.score - left.score || right.accuracy - left.accuracy || left.date.localeCompare(right.date))
    .slice(0, 10)
}

export function saveLeaderboardEntry(entry: Omit<LeaderboardEntry, 'id'>): LeaderboardEntry[] {
  const all = readJson<LeaderboardEntry[]>(LEADERBOARD_KEY, [])
  const next: LeaderboardEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: entry.name.trim() || 'لاعب',
  }
  const merged = [...(Array.isArray(all) ? all : []), next]
  const kept = merged
    .filter((item) => item.duration === 60)
    .sort((left, right) => right.score - left.score || right.accuracy - left.accuracy)
    .slice(0, 10)
  writeJson(LEADERBOARD_KEY, kept)
  savePlayerName(next.name)
  return loadLeaderboard(60)
}

export function renameLeaderboardEntry(id: string, name: string, duration: 60 = 60): LeaderboardEntry[] {
  const all = readJson<LeaderboardEntry[]>(LEADERBOARD_KEY, [])
  const clean = name.trim() || 'لاعب'
  writeJson(
    LEADERBOARD_KEY,
    (Array.isArray(all) ? all : []).map((item) => (item.id === id ? { ...item, name: clean } : item)),
  )
  savePlayerName(clean)
  return loadLeaderboard(duration)
}

export function loadPersonalStats(): PersonalStats {
  const parsed = readJson<PersonalStats>(STATS_KEY, EMPTY_STATS)
  if (!parsed || typeof parsed.rounds !== 'number') return { ...EMPTY_STATS, categories: {} }
  return {
    rounds: parsed.rounds || 0,
    answered: parsed.answered || 0,
    correct: parsed.correct || 0,
    fastestMs: typeof parsed.fastestMs === 'number' ? parsed.fastestMs : null,
    slowestMs: typeof parsed.slowestMs === 'number' ? parsed.slowestMs : null,
    speedTotalMs: typeof parsed.speedTotalMs === 'number' && parsed.speedTotalMs > 0 ? parsed.speedTotalMs : 0,
    speedCount: typeof parsed.speedCount === 'number' && parsed.speedCount > 0 ? Math.floor(parsed.speedCount) : 0,
    bestStreak: parsed.bestStreak || 0,
    categories: parsed.categories ?? {},
  }
}

export function recordPersonalStats(answers: AnswerRecord[], bestStreak: number): PersonalStats {
  const current = loadPersonalStats()
  const next: PersonalStats = {
    ...current,
    rounds: current.rounds + 1,
    categories: { ...current.categories },
  }
  for (const answer of answers) {
    if (answer.skipped) continue
    next.answered += 1
    if (answer.correct) next.correct += 1
    if (answer.correct && answer.responseMs != null) {
      next.fastestMs = next.fastestMs == null ? answer.responseMs : Math.min(next.fastestMs, answer.responseMs)
      next.slowestMs = next.slowestMs == null ? answer.responseMs : Math.max(next.slowestMs, answer.responseMs)
      next.speedTotalMs += answer.responseMs
      next.speedCount += 1
    }
    const category = answer.official.category
    const prev = next.categories[category] ?? { answered: 0, correct: 0 }
    next.categories[category] = {
      answered: prev.answered + 1,
      correct: prev.correct + (answer.correct ? 1 : 0),
    }
  }
  next.bestStreak = Math.max(next.bestStreak, bestStreak)
  writeJson(STATS_KEY, next)
  return next
}

export function statsAccuracy(stats: PersonalStats): number {
  if (stats.answered <= 0) return 0
  return Math.round((stats.correct / stats.answered) * 100)
}

export function statsAverageMs(stats: PersonalStats): number | null {
  if (stats.speedCount <= 0) return null
  return Math.round(stats.speedTotalMs / stats.speedCount)
}

export function categoryAccuracy(stat: CategoryStat | undefined): number {
  if (!stat || stat.answered <= 0) return 0
  return Math.round((stat.correct / stat.answered) * 100)
}

export function strongestAndWeakest(stats: PersonalStats): {
  strongest: CategoryId | null
  weakest: CategoryId | null
} {
  const ranked = (Object.keys(CATEGORY_PILL_LABELS) as Array<CategoryId | 'all'>)
    .filter((id): id is CategoryId => id !== 'all')
    .map((id) => ({ id, stat: stats.categories[id] }))
    .filter((item) => (item.stat?.answered ?? 0) >= 3)
    .sort((left, right) => {
      const delta = categoryAccuracy(right.stat) - categoryAccuracy(left.stat)
      if (delta !== 0) return delta
      return (right.stat?.answered ?? 0) - (left.stat?.answered ?? 0)
    })
  return {
    strongest: ranked[0]?.id ?? null,
    weakest: ranked.length > 1 ? ranked[ranked.length - 1]?.id ?? null : null,
  }
}

export function loadMatchBestMs(): number | null {
  try {
    const raw = localStorage.getItem(MATCH_BEST_KEY)
    const value = raw == null ? NaN : Number(raw)
    return Number.isFinite(value) && value > 0 ? value : null
  } catch {
    return null
  }
}

export function saveMatchBestMs(elapsedMs: number): number {
  const current = loadMatchBestMs()
  const next = current == null ? elapsedMs : Math.min(current, elapsedMs)
  try {
    localStorage.setItem(MATCH_BEST_KEY, String(Math.round(next)))
  } catch {
    // Best time stays in memory if storage is unavailable.
  }
  return next
}

export function loadVersusNames(): [string, string] {
  const parsed = readJson<[string, string]>(VERSUS_NAMES_KEY, ['اللاعب ١', 'اللاعب ٢'])
  if (!Array.isArray(parsed)) return ['اللاعب ١', 'اللاعب ٢']
  return [parsed[0]?.trim() || 'اللاعب ١', parsed[1]?.trim() || 'اللاعب ٢']
}

export function saveVersusNames(names: [string, string]) {
  writeJson(VERSUS_NAMES_KEY, [names[0].trim() || 'اللاعب ١', names[1].trim() || 'اللاعب ٢'])
}

export function loadZoomChallenge(): boolean {
  try {
    return localStorage.getItem(ZOOM_KEY) === '1'
  } catch {
    return false
  }
}

export function saveZoomChallenge(enabled: boolean) {
  try {
    localStorage.setItem(ZOOM_KEY, enabled ? '1' : '0')
  } catch {
    // Preference stays in memory if storage is unavailable.
  }
}

export function loadLargeFont(): boolean {
  try {
    return localStorage.getItem(FONT_KEY) === 'large'
  } catch {
    return false
  }
}

export function saveLargeFont(enabled: boolean) {
  try {
    localStorage.setItem(FONT_KEY, enabled ? 'large' : 'normal')
  } catch {
    // Preference stays in memory if storage is unavailable.
  }
}

export function loadShowName(): boolean {
  try {
    return localStorage.getItem(SHOW_NAME_KEY) === '1'
  } catch {
    return false
  }
}

export function saveShowName(enabled: boolean) {
  try {
    localStorage.setItem(SHOW_NAME_KEY, enabled ? '1' : '0')
  } catch {
    // Preference stays in memory if storage is unavailable.
  }
}

export function loadShowPosition(): boolean {
  try {
    return localStorage.getItem(SHOW_POSITION_KEY) === '1'
  } catch {
    return false
  }
}

export function saveShowPosition(enabled: boolean) {
  try {
    localStorage.setItem(SHOW_POSITION_KEY, enabled ? '1' : '0')
  } catch {
    // Preference stays in memory if storage is unavailable.
  }
}

export function loadShowGovernorate(): boolean {
  try {
    return localStorage.getItem(SHOW_GOVERNORATE_KEY) === '1'
  } catch {
    return false
  }
}

export function saveShowGovernorate(enabled: boolean) {
  try {
    localStorage.setItem(SHOW_GOVERNORATE_KEY, enabled ? '1' : '0')
  } catch {
    // Preference stays in memory if storage is unavailable.
  }
}

export function loadFavorites(): string[] {
  const parsed = readJson<string[]>(FAVORITES_KEY, [])
  return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : []
}

export function toggleFavorite(id: string): string[] {
  const current = loadFavorites()
  const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
  writeJson(FAVORITES_KEY, next)
  return next
}

export function loadMasteredCategories(): string[] {
  const parsed = readJson<string[]>(MASTERY_KEY, [])
  return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : []
}

export function saveMasteredCategory(category: string): string[] {
  const next = Array.from(new Set([...loadMasteredCategories(), category]))
  writeJson(MASTERY_KEY, next)
  return next
}

export function loadConfirmExit(): boolean {
  try {
    const raw = localStorage.getItem(CONFIRM_EXIT_KEY)
    return raw == null ? true : raw === '1'
  } catch {
    return true
  }
}

export function saveConfirmExit(enabled: boolean) {
  try {
    localStorage.setItem(CONFIRM_EXIT_KEY, enabled ? '1' : '0')
  } catch {
    // Preference stays in memory if storage is unavailable.
  }
}

export function seedCelebratedRank(xp: number) {
  try {
    if (localStorage.getItem(CELEBRATED_RANK_KEY) != null) return
    localStorage.setItem(CELEBRATED_RANK_KEY, String(rankForXp(xp).min))
  } catch {
    // Celebration state stays in memory if storage is unavailable.
  }
}

export function loadCelebratedRankMin(): number {
  seedCelebratedRank(loadXp())
  try {
    const value = Number(localStorage.getItem(CELEBRATED_RANK_KEY) ?? '0')
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
  } catch {
    return 0
  }
}

export function saveCelebratedRankMin(min: number) {
  try {
    localStorage.setItem(CELEBRATED_RANK_KEY, String(Math.max(0, Math.floor(min))))
  } catch {
    // Celebration state stays in memory if storage is unavailable.
  }
}

export function resetExtraProgress() {
  const keys = [LEADERBOARD_KEY, STATS_KEY, MATCH_BEST_KEY, MASTERY_KEY, XP_KEY, XP_UNIT_KEY, DAILY_STREAK_KEY, LIVES_BEST_KEY, CELEBRATED_RANK_KEY]
  try {
    for (const key of keys) localStorage.removeItem(key)
  } catch {
    // Extra progress stays until storage is available again.
  }
}
