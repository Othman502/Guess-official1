import { officials } from './data/loadOfficials'
import { PLAYABLE_CATEGORIES, speedStats } from './game'
import {
  addRoundPlayed,
  loadCorrectCategories,
  loadCorrectMinisters,
  loadPerfectRun,
  loadRoundsPlayed,
  loadUnlockedBadges,
  saveCorrectCategories,
  saveCorrectMinisters,
  savePerfectRun,
  saveUnlockedBadges,
} from './storage'
import type { AnswerRecord, GameConfig } from './types'

const ROSTER_SIZE = officials.length
const HALF_ROSTER = Math.ceil(ROSTER_SIZE / 2)

export interface BadgeDef {
  id: string
  title: string
  honorific: string
  condition: string
}

export const BADGES: BadgeDef[] = [
  { id: 'first_round', title: 'خطوة أولى', honorific: 'متدرّب دبلوماسي', condition: 'أكملت أول جولة في وجوه الدولة' },
  { id: 'daily', title: 'مواظب يومي', honorific: 'ضابط مراسم', condition: 'أكملت تحدّي اليوم' },
  { id: 'perfect', title: 'علامة كاملة', honorific: 'مبعوث', condition: 'حققت 100٪ في جولة من 5 أسئلة فأكثر' },
  { id: 'rapid_perfect', title: 'برق التحدّي السريع ⚡', honorific: 'مبعوث خاص', condition: 'علامة كاملة (5+) في وضع التحدّي السريع (3 ثوانٍ)' },
  { id: 'survival_10', title: 'صامد في البقاء', honorific: 'مندوب', condition: 'وصلت لسلسلة 10 إجابات صحيحة في وضع حياة واحدة' },
  { id: 'ministers_10', title: 'خبير الوزراء', honorific: 'مستشار ثقافي', condition: 'أجبت بشكل صحيح على 10 وزراء مختلفين' },
  {
    id: 'discover_63',
    title: 'مكتشف نصف الدولة',
    honorific: 'قنصل',
    condition: `اكتشفت ${HALF_ROSTER} شخصية من أصل ${ROSTER_SIZE}`,
  },
  { id: 'discover_100', title: 'ذاكرة الدولة', honorific: 'أمين المراسم', condition: 'اكتشفت 100 شخصية أو أكثر' },
  { id: 'attache', title: 'سلسلة قصيرة', honorific: 'ملحق دبلوماسي', condition: '5 إجابات صحيحة متتالية في أي جولة' },
  { id: 'secretary_3', title: 'عشر جولات', honorific: 'سكرتير ثالث', condition: 'أكملت 10 جولات' },
  { id: 'secretary_2', title: 'سلسلة طويلة', honorific: 'سكرتير ثاني', condition: '20 إجابة صحيحة متتالية في أي جولة' },
  { id: 'secretary_1', title: 'خريطة كاملة', honorific: 'سكرتير أول', condition: 'جولة خمّن المحافظة تشمل المحافظات الـ14 بلا أخطاء' },
  { id: 'counselor', title: 'إجابة سريعة', honorific: 'مستشار', condition: 'متوسط زمن الإجابة أقل من ثانيتين في جولة من 10 أسئلة فأكثر' },
  { id: 'minister_plenipotentiary', title: 'كل الفئات', honorific: 'وزير مفوّض', condition: 'إجابة صحيحة واحدة على الأقل من كل فئة' },
  { id: 'charge_affaires', title: 'بقاء طويل', honorific: 'قائم بالأعمال', condition: 'سلسلة 20 في وضع حياة واحدة' },
  { id: 'ambassador', title: 'كمال متتالٍ', honorific: 'سفير', condition: 'علامة كاملة في 3 جولات متتالية، كل منها 5 أسئلة فأكثر' },
  {
    id: 'ambassador_extraordinary',
    title: 'اكتشاف كامل',
    honorific: 'سفير فوق العادة ومفوّض',
    condition: `اكتشفت كل الشخصيات (${ROSTER_SIZE})`,
  },
  { id: 'dean', title: 'كل الأوسمة', honorific: 'عميد السلك الدبلوماسي', condition: 'فتحت كل الأوسمة الأخرى' },
]

export function recordCorrectMinisters(answers: AnswerRecord[]): string[] {
  const current = new Set(loadCorrectMinisters())
  for (const answer of answers) {
    if (answer.correct && answer.official.category === 'ministers') current.add(answer.official.id)
  }
  return saveCorrectMinisters(Array.from(current))
}

function recordCorrectCategories(answers: AnswerRecord[]): string[] {
  const current = new Set(loadCorrectCategories())
  for (const answer of answers) {
    if (answer.correct) current.add(answer.official.category)
  }
  return saveCorrectCategories(Array.from(current))
}

export function highestHonorific(unlocked: string[]): string | null {
  let title: string | null = null
  for (const badge of BADGES) {
    if (unlocked.includes(badge.id)) title = badge.honorific
  }
  return title
}

export function nextHonorificProgress(unlocked: string[], discovered: number): {
  honorific: string
  current: number
  total: number
} {
  const next = BADGES.find((badge) => !unlocked.includes(badge.id)) ?? BADGES[BADGES.length - 1]
  const raw = badgeProgress(next.id, discovered)
  if (raw) {
    const [current, total] = raw.split('/').map((part) => Number(part))
    if (Number.isFinite(current) && Number.isFinite(total) && total > 0) {
      return { honorific: next.honorific, current, total }
    }
  }
  return {
    honorific: next.honorific,
    current: unlocked.length,
    total: BADGES.length,
  }
}

export function badgeProgress(id: string, discovered: number): string | null {
  if (id === 'ministers_10') return `${Math.min(loadCorrectMinisters().length, 10)}/10`
  if (id === 'discover_63') return `${Math.min(discovered, HALF_ROSTER)}/${HALF_ROSTER}`
  if (id === 'discover_100') return `${Math.min(discovered, 100)}/100`
  if (id === 'secretary_3') return `${Math.min(loadRoundsPlayed(), 10)}/10`
  if (id === 'minister_plenipotentiary') {
    const have = loadCorrectCategories().filter((item) => PLAYABLE_CATEGORIES.includes(item as (typeof PLAYABLE_CATEGORIES)[number])).length
    return `${have}/${PLAYABLE_CATEGORIES.length}`
  }
  if (id === 'ambassador') return `${Math.min(loadPerfectRun(), 3)}/3`
  if (id === 'ambassador_extraordinary') return `${Math.min(discovered, ROSTER_SIZE)}/${ROSTER_SIZE}`
  if (id === 'dean') {
    const unlocked = new Set(loadUnlockedBadges())
    const others = BADGES.filter((badge) => badge.id !== 'dean')
    return `${others.filter((badge) => unlocked.has(badge.id)).length}/${others.length}`
  }
  return null
}

export function evaluateBadges(params: {
  config: GameConfig
  answers: AnswerRecord[]
  bestStreak: number
  discovered: number
  mapPerfect?: boolean
  countRound?: boolean
}): BadgeDef[] {
  const unlocked = new Set(loadUnlockedBadges())
  const ministers = recordCorrectMinisters(params.answers)
  const categories = recordCorrectCategories(params.answers)
  const rounds = params.countRound === false ? loadRoundsPlayed() : addRoundPlayed()
  const total = params.answers.length
  const score = params.answers.filter((item) => item.correct).length
  const perfect = total >= 5 && score === total
  const perfectRun = perfect ? loadPerfectRun() + 1 : 0
  if (params.countRound !== false) savePerfectRun(perfectRun)
  const speeds = speedStats(params.answers)
  const earned = new Set<string>()

  if (total > 0 || rounds > 0) earned.add('first_round')
  if (perfect) earned.add('perfect')
  if (perfect && params.config.rapidChallenge) earned.add('rapid_perfect')
  if (params.config.playKind === 'survival' && params.bestStreak >= 10) earned.add('survival_10')
  if (params.config.playKind === 'daily' && total > 0) earned.add('daily')
  if (ministers.length >= 10) earned.add('ministers_10')
  if (params.discovered >= HALF_ROSTER) earned.add('discover_63')
  if (params.discovered >= 100) earned.add('discover_100')
  if (params.bestStreak >= 5) earned.add('attache')
  if (rounds >= 10) earned.add('secretary_3')
  if (params.bestStreak >= 20) earned.add('secretary_2')
  if (params.mapPerfect) earned.add('secretary_1')
  if (total >= 10 && speeds.average != null && speeds.average < 2000) earned.add('counselor')
  if (PLAYABLE_CATEGORIES.every((category) => categories.includes(category))) earned.add('minister_plenipotentiary')
  if (params.config.playKind === 'survival' && params.bestStreak >= 20) earned.add('charge_affaires')
  if (perfectRun >= 3) earned.add('ambassador')
  if (params.discovered >= ROSTER_SIZE) earned.add('ambassador_extraordinary')

  const unlockedAfter = new Set([...unlocked, ...earned])
  if (BADGES.filter((badge) => badge.id !== 'dean').every((badge) => unlockedAfter.has(badge.id))) {
    earned.add('dean')
  }

  const fresh = BADGES.filter((badge) => earned.has(badge.id) && !unlocked.has(badge.id))
  if (fresh.length > 0) {
    saveUnlockedBadges([...unlocked, ...fresh.map((badge) => badge.id)])
  }
  return fresh
}
