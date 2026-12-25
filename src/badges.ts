import { officials } from './data/loadOfficials'
import { loadCorrectMinisters, loadUnlockedBadges, saveCorrectMinisters, saveUnlockedBadges } from './storage'
import type { AnswerRecord, GameConfig } from './types'

const EASTERN_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']

function easternNumber(value: number): string {
  return String(value).replace(/\d/g, (digit) => EASTERN_DIGITS[Number(digit)] ?? digit)
}

const ROSTER_SIZE = officials.length
const HALF_ROSTER = Math.ceil(ROSTER_SIZE / 2)

export interface BadgeDef {
  id: string
  title: string
  condition: string
}

export const BADGES: BadgeDef[] = [
  { id: 'first_round', title: 'خطوة أولى', condition: 'أكملت أول جولة في وجوه الدولة' },
  { id: 'perfect', title: 'علامة كاملة', condition: 'حققت ١٠٠٪ في جولة من ٥ أسئلة فأكثر' },
  { id: 'rapid_perfect', title: 'برق التحدّي السريع ⚡', condition: 'علامة كاملة (٥+) في وضع التحدّي السريع (٣ ثوانٍ)' },
  { id: 'survival_10', title: 'صامد في البقاء', condition: 'وصلت لسلسلة ١٠ إجابات صحيحة في وضع حياة واحدة' },
  { id: 'daily', title: 'مواظب يومي', condition: 'أكملت تحدّي اليوم' },
  { id: 'ministers_10', title: 'خبير الوزراء', condition: 'أجبت بشكل صحيح على ١٠ وزراء مختلفين' },
  {
    id: 'discover_63',
    title: 'مكتشف نصف الدولة',
    condition: `اكتشفت ${easternNumber(HALF_ROSTER)} شخصية من أصل ${easternNumber(ROSTER_SIZE)}`,
  },
  { id: 'discover_100', title: 'ذاكرة الدولة', condition: 'اكتشفت ١٠٠ شخصية أو أكثر' },
]

export function recordCorrectMinisters(answers: AnswerRecord[]): string[] {
  const current = new Set(loadCorrectMinisters())
  for (const answer of answers) {
    if (answer.correct && answer.official.category === 'ministers') current.add(answer.official.id)
  }
  return saveCorrectMinisters(Array.from(current))
}

export function evaluateBadges(params: {
  config: GameConfig
  answers: AnswerRecord[]
  bestStreak: number
  discovered: number
}): BadgeDef[] {
  const unlocked = new Set(loadUnlockedBadges())
  const ministers = recordCorrectMinisters(params.answers)
  const total = params.answers.length
  const score = params.answers.filter((item) => item.correct).length
  const perfect = total >= 5 && score === total
  const earned = new Set<string>()

  if (total > 0) earned.add('first_round')
  if (perfect) earned.add('perfect')
  if (perfect && params.config.rapidChallenge) earned.add('rapid_perfect')
  if (params.config.playKind === 'survival' && params.bestStreak >= 10) earned.add('survival_10')
  if (params.config.playKind === 'daily' && total > 0) earned.add('daily')
  if (ministers.length >= 10) earned.add('ministers_10')
  if (params.discovered >= HALF_ROSTER) earned.add('discover_63')
  if (params.discovered >= 100) earned.add('discover_100')

  const fresh = BADGES.filter((badge) => earned.has(badge.id) && !unlocked.has(badge.id))
  if (fresh.length > 0) {
    saveUnlockedBadges([...unlocked, ...fresh.map((badge) => badge.id)])
  }
  return fresh
}
