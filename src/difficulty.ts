import type { CategoryId, Official } from './types'

const RATE_KEY = 'guess-official-syria-correct-rates'

/**
 * Progressive difficulty heuristic, using only existing roster fields plus
 * the player's local correct-rate:
 * 1. Category seniority: presidency and ministers are treated as more widely
 *    known; companies, diplomacy, and former office-holders are treated as harder.
 * 2. Current office-holders rank easier than former ones.
 * 3. After two local answers, a low personal correct-rate raises difficulty.
 * Standard rounds keep the chosen officials, then sort easier → harder.
 */
const CATEGORY_EASE: Record<CategoryId, number> = {
  presidency: 0,
  ministers: 1,
  military_security: 2,
  governors: 3,
  judiciary_assembly: 4,
  diplomacy: 5,
  authorities_banks: 6,
  state_companies: 7,
}

interface RateStat {
  answered: number
  correct: number
}

function readRates(): Record<string, RateStat> {
  try {
    const raw = localStorage.getItem(RATE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, RateStat>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function recordOfficialRates(answers: Array<{ official: Official; correct: boolean; skipped: boolean }>) {
  const rates = readRates()
  for (const answer of answers) {
    if (answer.skipped) continue
    const prev = rates[answer.official.id] ?? { answered: 0, correct: 0 }
    rates[answer.official.id] = {
      answered: prev.answered + 1,
      correct: prev.correct + (answer.correct ? 1 : 0),
    }
  }
  try {
    localStorage.setItem(RATE_KEY, JSON.stringify(rates))
  } catch {
    // Rates stay in memory if storage is unavailable.
  }
}

export function officialDifficulty(official: Official, rates = readRates()): number {
  const seniority = CATEGORY_EASE[official.category] ?? 4
  const former = official.isFormer ? 2 : 0
  const stat = rates[official.id]
  const miss =
    stat && stat.answered >= 2 ? (1 - stat.correct / stat.answered) * 4 : 0
  return seniority + former + miss
}

export function sortByProgressiveDifficulty(officials: Official[]): Official[] {
  const rates = readRates()
  return [...officials].sort((left, right) => {
    const delta = officialDifficulty(left, rates) - officialDifficulty(right, rates)
    if (delta !== 0) return delta
    return left.name.localeCompare(right.name, 'ar')
  })
}
