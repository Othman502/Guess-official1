import { officials } from './data/loadOfficials'
import { sortByProgressiveDifficulty } from './difficulty'
import type {
  AnswerRecord,
  CategoryId,
  FriendChallenge,
  GameConfig,
  GameMode,
  Official,
  QuizQuestion,
  RankBadge,
  RoundLength,
} from './types'

export { officials }

export const TIMER_SECONDS = 7
export const RAPID_TIMER_SECONDS = 3
export const TYPE_TIMER_SECONDS = 12
export const TRUE_FALSE_SECONDS = 4
export const HINT_TIME_BONUS = 4
export const EXIT_RESUME_BONUS = 3
export const EXIT_RESUME_CAP = 15
export const SHARE_URL = 'https://guess-official.apps.grok.bot'

export const CATEGORY_ORDER: Array<CategoryId | 'all'> = [
  'all',
  'ministers',
  'governors',
  'authorities_banks',
  'state_companies',
  'diplomacy',
  'judiciary_assembly',
  'presidency',
  'military_security',
]

export const PLAYABLE_CATEGORIES: CategoryId[] = [
  'ministers',
  'governors',
  'authorities_banks',
  'state_companies',
  'diplomacy',
  'judiciary_assembly',
  'presidency',
  'military_security',
]

export const CATEGORY_PILL_LABELS: Record<CategoryId | 'all', string> = {
  all: 'عشوائي',
  ministers: 'الوزراء',
  governors: 'المحافظون',
  authorities_banks: 'الهيئات والمصارف',
  state_companies: 'الشركات الحكومية',
  diplomacy: 'الدبلوماسية',
  judiciary_assembly: 'القضاء ومجلس الشعب',
  presidency: 'الرئاسة ومستشارو الرئاسة',
  military_security: 'قادة الجيش والأمن الداخلي',
}

export const RANKS: RankBadge[] = [
  { min: 90, title: 'خبير في الشأن السوري', emoji: '🏛️' },
  { min: 70, title: 'متابع دقيق للأخبار', emoji: '📰' },
  { min: 45, title: 'معرفة جيدة', emoji: '👍' },
  { min: 0, title: 'يحتاج متابعة أكثر', emoji: '😅' },
]

export const RAPID_RANKS: RankBadge[] = [
  { min: 90, title: 'خبير التحدّي السريع', emoji: '⚡' },
  { min: 70, title: 'سريع البديهة', emoji: '⚡' },
]

export function photoUrl(official: Official): string {
  return `/${official.photo}`
}

export function pickAvoidingRecent(pool: Official[], count: number, recentIds: string[] = [], rand: () => number = Math.random): Official[] {
  const recent = new Set(recentIds)
  const fresh = shuffle(pool.filter((item) => !recent.has(item.id)), rand)
  const stale = shuffle(pool.filter((item) => recent.has(item.id)), rand)
  return [...fresh, ...stale].slice(0, Math.min(count, pool.length))
}

export function shuffle<T>(items: T[], rand: () => number = Math.random): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function hashSeed(text: string): number {
  let hash = 2166136261
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function seededRandom(seedText: string): () => number {
  let seed = hashSeed(seedText) || 1
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function todayKey(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatDailyDate(dateKey: string): string {
  return dateKey.replaceAll('-', '/')
}

export function officialsInCategory(category: CategoryId | 'all'): Official[] {
  if (category === 'all') return officials
  return officials.filter((item) => item.category === category)
}

function categoryPool(
  category: CategoryId | 'all',
  excludedCategories: CategoryId[] = [],
): Official[] {
  const pool = officialsInCategory(category)
  if (category !== 'all' || excludedCategories.length === 0) return pool
  const blocked = new Set(excludedCategories)
  return pool.filter((item) => !blocked.has(item.category))
}

export function currentOnlyFallsBack(
  category: CategoryId | 'all',
  excludedCategories: CategoryId[] = [],
  currentOnly = false,
): boolean {
  if (!currentOnly) return false
  const pool = categoryPool(category, excludedCategories)
  const current = pool.filter((item) => !item.isFormer)
  return current.length < 4 && pool.length > current.length
}

export function officialsInPlay(
  category: CategoryId | 'all',
  excludedCategories: CategoryId[] = [],
  currentOnly = false,
): Official[] {
  const pool = categoryPool(category, excludedCategories)
  if (!currentOnly) return pool
  const current = pool.filter((item) => !item.isFormer)
  if (current.length < 4) return pool
  return current
}

export function officialsForConfig(
  config: Pick<GameConfig, 'category' | 'excludedCategories' | 'currentOnly' | 'customCategories'>,
): Official[] {
  const custom = config.customCategories ?? []
  if (custom.length < 2) {
    return officialsInPlay(config.category, config.excludedCategories, config.currentOnly)
  }
  const allowed = new Set(custom)
  const pool = officials.filter((item) => allowed.has(item.category))
  if (!config.currentOnly) return pool
  const current = pool.filter((item) => !item.isFormer)
  if (current.length < 4) return pool
  return current
}

function arabicNameSortKey(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/^[أإآٱ]/, 'ا')
    .trim()
}

export function sortOfficialsByArabicName(list: Official[]): Official[] {
  return [...list].sort((left, right) =>
    arabicNameSortKey(left.name).localeCompare(arabicNameSortKey(right.name), 'ar', {
      sensitivity: 'base',
    }),
  )
}

export type OfficialSortMode = 'alpha' | 'undiscovered' | 'mistakes'

export function sortOfficialsForDisplay(
  list: Official[],
  mode: OfficialSortMode,
  seenIds: Iterable<string> = [],
  mistakeCounts: Record<string, number> = {},
): Official[] {
  const alphabetical = sortOfficialsByArabicName(list)
  if (mode === 'alpha') return alphabetical
  const seen = seenIds instanceof Set ? seenIds : new Set(seenIds)
  return [...alphabetical].sort((left, right) => {
    if (mode === 'undiscovered') {
      const leftSeen = seen.has(left.id) ? 1 : 0
      const rightSeen = seen.has(right.id) ? 1 : 0
      if (leftSeen !== rightSeen) return leftSeen - rightSeen
      return 0
    }
    return (mistakeCounts[right.id] ?? 0) - (mistakeCounts[left.id] ?? 0)
  })
}

export function categoryCount(
  category: CategoryId | 'all',
  excludedCategories: CategoryId[] = [],
  currentOnly = false,
): number {
  return officialsInPlay(category, excludedCategories, currentOnly).length
}

const RANDOM_ROUND_LENGTHS = [5, 10, 15, 20, 25, 30]

export function roundLengthOptions(poolSize: number, category: CategoryId | 'all'): number[] {
  if (category === 'all') {
    const available = RANDOM_ROUND_LENGTHS.filter((count) => count <= poolSize)
    if (available.length > 0) return available
    return poolSize > 0 ? [poolSize] : []
  }
  if (poolSize >= 25) return [15, 20, 25]
  if (poolSize >= 22) return [15, 20, poolSize]
  if (poolSize >= 16) return [8, 12, poolSize]
  if (poolSize === 12) return [4, 8, 12]
  if (poolSize >= 11) return [5, 10, poolSize]
  if (poolSize >= 6) {
    return [...new Set([Math.round(poolSize * 0.5), Math.round(poolSize * 0.75), poolSize])].filter(
      (count) => count > 0,
    )
  }
  return poolSize > 0 ? [poolSize] : []
}

export function snapRoundLength(current: number, options: number[]): number {
  if (options.includes(current)) return current
  const notAbove = options.filter((count) => count <= current)
  return notAbove.at(-1) ?? options[0] ?? current
}

export function normalizeGameConfig(config: GameConfig): GameConfig {
  const currentOnly = Boolean(config.currentOnly)
  const playKind = config.playKind ?? 'standard'
  const customCategories = Array.isArray(config.customCategories)
    ? config.customCategories.filter((item, index, list) => PLAYABLE_CATEGORIES.includes(item) && list.indexOf(item) === index)
    : []
  const poolSize = officialsForConfig({ ...config, currentOnly, customCategories }).length
  const options = roundLengthOptions(poolSize, customCategories.length >= 2 ? 'all' : config.category)
  return {
    ...config,
    currentOnly,
    playKind,
    customCategories,
    dailyDate: config.dailyDate ?? null,
    friend: config.friend ?? null,
    blitzSeconds: config.blitzSeconds === 60 || config.playKind === 'blitz' ? 60 : null,
    roundLength: playKind === 'standard' ? snapRoundLength(config.roundLength, options) : config.roundLength,
    rapidChallenge: Boolean(config.rapidChallenge),
  }
}

export function timerSecondsFor(config: Pick<GameConfig, 'rapidChallenge' | 'mode' | 'playKind'>): number {
  if (config.playKind === 'truefalse') return TRUE_FALSE_SECONDS
  if (config.mode === 'type') return TYPE_TIMER_SECONDS
  return config.rapidChallenge ? RAPID_TIMER_SECONDS : TIMER_SECONDS
}

export function buildTrueFalseQuestions(
  pool: Official[],
  count: number,
  rand: () => number = Math.random,
): QuizQuestion[] {
  const picked = shuffle(pool, rand).slice(0, Math.min(count, pool.length))
  return picked.map((official) => {
    const isTrue = rand() >= 0.5
    const decoyPool = pool.filter((item) => item.id !== official.id && item.gender === official.gender)
    const decoy = decoyPool[Math.floor(rand() * decoyPool.length)] ?? official
    const shown = isTrue || decoy.id === official.id ? official : decoy
    return {
      official,
      options: [official],
      prompt: '',
      claim: {
        name: shown.name,
        title: shown.title,
        isTrue: shown.id === official.id,
      },
    }
  })
}

export function resolveRoundSize(
  category: CategoryId | 'all',
  roundLength: RoundLength,
  excludedCategories: CategoryId[] = [],
  currentOnly = false,
): number {
  return Math.min(roundLength, categoryCount(category, excludedCategories, currentOnly))
}

export function isFemaleOfficial(official: Official): boolean {
  return official.gender === 'female'
}

function tenureMarker(official: Official): string {
  const female = isFemaleOfficial(official)
  if (official.isFormer) return female ? 'السابقة' : 'السابق'
  return female ? 'الحالية' : 'الحالي'
}

function titleAlreadyMarked(title: string): boolean {
  return /السابق|السابقة|الحالي|الحالية/.test(title)
}

export function roleTitle(official: Official): string {
  const title = official.title.trim().replace(/[؟?]+$/u, '')
  if (titleAlreadyMarked(title)) return title
  const marker = tenureMarker(official)
  if (official.isFormer) {
    const linked = title.match(/^(.+?)\s+(ل.+)$/u)
    if (linked) return `${linked[1]} ${marker} ${linked[2]}`
  }
  return `${title} ${marker}`
}

export function roleQuestion(official: Official): string {
  return `${isFemaleOfficial(official) ? 'من هي' : 'من هو'} ${roleTitle(official)}؟`
}

function cleanTitle(title: string): string {
  return title
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function affiliationFor(official: Official): string {
  const title = cleanTitle(official.title)

  const governor = title.match(/(?:نائب\s+)?محافظ\s+(.+)$/u)
  if (governor?.[1]) return `محافظة ${governor[1].trim()}`

  if (/أوقاف طرطوس/.test(title)) return 'وزارة الأوقاف'

  const minister = title.match(/^وزير(?:ة)?\s+(.+)$/u)
  if (minister?.[1]) {
    const body = minister[1]
      .replace(/\s+ورئيس هيئة الاستثمار السورية$/u, '')
      .replace(/\s+ومدير مكتب الأمن الوطني$/u, '')
      .trim()
    return body === 'الخارجية' ? 'وزارة الخارجية والمغتربين' : `وزارة ${body}`
  }

  const deputyMinister = title.match(/^(?:معاون|نائب)\s+وزير\s+(.+?)(?:\s+لشؤون|\s+للشؤون|$)/u)
  if (deputyMinister?.[1]) {
    const body = deputyMinister[1].trim()
    return body === 'الخارجية' ? 'وزارة الخارجية والمغتربين' : `وزارة ${body}`
  }

  if (/وزارة الداخلية/.test(title)) return 'وزارة الداخلية'
  if (/وزارة الدفاع/.test(title)) return 'وزارة الدفاع'
  if (/وزارة الخارجية/.test(title)) return 'وزارة الخارجية والمغتربين'

  if (/الأمم المتحدة/.test(title)) return 'البعثة السورية لدى الأمم المتحدة'
  const embassy = title.match(/سفارة(?: الجمهورية العربية السورية)?(?: سوريا)?\s+(?:في|لدى)\s+(.+)$/u)
  if (embassy?.[1]) return `سفارة سوريا في ${embassy[1].trim()}`
  const ambassador = title.match(/سفير(?:ة)? الجمهورية العربية السورية لدى\s+(.+)$/u)
  if (ambassador?.[1]) return `سفارة سوريا في ${ambassador[1].trim()}`

  if (/مصرف سوريا المركزي/.test(title)) return 'مصرف سوريا المركزي'
  if (/منافذ/.test(title)) return 'الهيئة العامة للمنافذ والجمارك'
  if (/طيران المدني|الطيران المدني/.test(title)) return 'الهيئة العامة للطيران المدني'
  if (/إذاعة|الإذاعة|تلفزيون|التلفزيون/.test(title)) return 'الهيئة العامة للإذاعة والتلفزيون'
  if (/رقابة والتفتيش|الرقابة والتفتيش/.test(title)) return 'الهيئة المركزية للرقابة والتفتيش'
  if (/مفقودين|المفقودين/.test(title)) return 'الهيئة الوطنية للمفقودين'
  if (/عدالة الانتقالية|العدالة الانتقالية/.test(title) && /هيئة|لعدالة|للعدالة/.test(title)) return 'الهيئة الوطنية للعدالة الانتقالية'
  if (/تخطيط والإحصاء|التخطيط والإحصاء/.test(title)) return 'هيئة التخطيط والإحصاء'
  if (/غرفة تجارة دمشق/.test(title)) return 'غرفة تجارة دمشق'
  if (/طاقة الذرية|الطاقة الذرية/.test(title)) return 'هيئة الطاقة الذرية السورية'
  if (/استثمار السورية|هيئة الاستثمار/.test(title)) return 'هيئة الاستثمار السورية'

  if (/بترول|البترول/.test(title)) return 'الشركة السورية للبترول'
  if (/كهرباء|الكهرباء/.test(title)) return 'الشركة السورية للكهرباء'
  if (/قابضة للطيران|القابضة للطيران/.test(title)) return 'الشركة السورية القابضة للطيران'
  if (/مناطق الحرة|المناطق الحرة/.test(title)) return 'مؤسسة المناطق الحرة'
  if (/سانا|أنباء|للأنباء/.test(official.title)) return 'الوكالة العربية السورية للأنباء'

  if (/انتخابات مجلس الشعب/.test(title)) return 'اللجنة العليا لانتخابات مجلس الشعب'
  if (/مجلس الشعب/.test(title)) return 'مجلس الشعب السوري'
  if (/محكمة الدستورية|المحكمة الدستورية/.test(title)) return 'المحكمة الدستورية العليا'
  if (/نائب العام|النائب العام/.test(title)) return 'النيابة العامة'
  if (/محكمة الجنايات/.test(title)) return 'محكمة الجنايات الرابعة بدمشق'

  if (/أركان|هيئة الأركان/.test(title)) return 'هيئة الأركان العامة'
  if (/استخبارات|الاستخبارات/.test(title)) return 'جهاز الاستخبارات العامة'
  if (/مكتب الأمن الوطني/.test(title)) return 'مكتب الأمن الوطني'
  const security = title.match(/الأمن الداخلي في(?: محافظة)?\s+(.+)$/u)
  if (security?.[1]) return `الأمن الداخلي في ${security[1].trim()}`
  const region = title.match(/المنطقة العسكرية\s+(.+)$/u)
  if (region?.[1]) return `المنطقة العسكرية ${region[1].trim()}`
  if (/القوات الجوية/.test(title)) return 'القوات الجوية'
  if (/فيلق|الفيلق|فرقة|الفرقة/.test(title)) return 'الجيش العربي السوري'

  if (/مجلس الإفتاء الأعلى/.test(title)) return 'مجلس الإفتاء الأعلى'
  if (/مفتي عام/.test(title)) return 'الإفتاء العام'
  if (/السلم الأهلي/.test(title)) return 'اللجنة العليا للحفاظ على السلم الأهلي'
  if (/الصندوق السيادي/.test(title)) return 'الصندوق السيادي السوري'
  if (/رئاسة الجمهورية|رئيس الجمهورية/.test(title)) return 'رئاسة الجمهورية'

  return official.categoryLabel
}

export interface BodyChoice {
  id: string
  label: string
}

export interface BodyQuestion {
  official: Official
  answer: string
  options: BodyChoice[]
}

export function bodyChoicesFor(
  official: Official,
  rand: () => number = Math.random,
): BodyQuestion {
  const answer = affiliationFor(official)
  const pool = Array.from(
    new Set(
      officials
        .filter((item) => item.id !== official.id)
        .map((item) => affiliationFor(item))
        .filter((label) => label && label !== answer),
    ),
  )
  const distractors = shuffle(pool, rand).slice(0, 3)
  const options = shuffle([answer, ...distractors], rand).map((label) => ({ id: label, label }))
  return { official, answer, options }
}

export function buildBodyQuestions(
  count = 8,
  rand: () => number = Math.random,
  recentIds: string[] = [],
): BodyQuestion[] {
  return pickAvoidingRecent(officials, count, recentIds, rand)
    .map((official) => bodyChoicesFor(official, rand))
}

const DISPLAY_PREFIXES = [
  'العميد الركن',
  'اللواء الركن',
  'العميد',
  'اللواء',
  'الدكتور',
  'الدكتورة',
  'المهندس',
  'المهندسة',
  'القاضي',
  'الشيخ',
  'السيد',
  'السيدة',
  'د.',
  'د ',
]

/** Bare personal name for UI. Underlying roster names stay unchanged. */
export function displayName(official: Official | string): string {
  let name = (typeof official === 'string' ? official : official.name).trim()
  name = name.replace(/\s*[([][^)\]]*[)\]]\s*/g, ' ').replace(/\s*[«"“][^»"”]*[»"”]\s*/g, ' ').replace(/\s+/g, ' ').trim()
  let changed = true
  while (changed) {
    changed = false
    for (const prefix of DISPLAY_PREFIXES) {
      if (name === prefix) continue
      if (name.startsWith(prefix)) {
        const rest = name.slice(prefix.length).replace(/^[.\s]+/, '').trim()
        if (rest) {
          name = rest
          changed = true
          break
        }
      }
    }
  }
  return name
}

export function optionLabel(official: Official, mode: GameMode): string {
  return mode === 'name' || mode === 'role' ? displayName(official) : official.title
}

export function pickDistractors(
  correct: Official,
  pool: Official[],
  usedAnswerIds: Set<string>,
  usedDistractorIds: Set<string>,
  rand: () => number = Math.random,
  sameSector = false,
): Official[] {
  const wantFemale = isFemaleOfficial(correct)
  const sameGender = pool.filter(
    (item) => item.id !== correct.id && isFemaleOfficial(item) === wantFemale,
  )
  const unused = (item: Official) =>
    !usedAnswerIds.has(item.id) && !usedDistractorIds.has(item.id)
  const notPreviousAnswer = (item: Official) => !usedAnswerIds.has(item.id)

  const sameSectorGender = sameGender.filter((item) => item.category === correct.category)
  const tiers = sameSector
    ? [
        sameSectorGender.filter((item) => unused(item)),
        sameSectorGender.filter((item) => notPreviousAnswer(item)),
        sameSectorGender,
        sameGender.filter((item) => unused(item)),
        sameGender,
      ]
    : [
        sameGender.filter((item) => unused(item) && item.category === correct.category),
        sameGender.filter((item) => unused(item)),
        sameGender.filter((item) => notPreviousAnswer(item)),
        sameGender,
      ]

  const picked: Official[] = []
  const seen = new Set<string>([correct.id])
  const rosterGender = officials.filter(
    (item) => item.id !== correct.id && isFemaleOfficial(item) === wantFemale,
  )

  for (const tier of [...tiers, rosterGender]) {
    for (const candidate of shuffle(tier, rand)) {
      if (picked.length >= 3) return picked
      if (seen.has(candidate.id)) continue
      seen.add(candidate.id)
      picked.push(candidate)
    }
  }

  return picked
}

export interface RoundSelection {
  officials: Official[]
  nextSeenIds: string[]
  didReset: boolean
}

export function selectFromPool(
  pool: Official[],
  roundLength: RoundLength,
  seenIds: string[] = [],
  previousRoundIds: string[] = [],
): RoundSelection {
  const size = Math.min(Math.max(1, roundLength), pool.length)
  const poolIds = new Set(pool.map((item) => item.id))
  const seen = seenIds.filter((id) => poolIds.has(id))
  const unseen = pool.filter((item) => !seen.includes(item.id))
  const previous = new Set(previousRoundIds.filter((id) => poolIds.has(id)))
  if (unseen.length >= size) {
    const picked = shuffle(unseen).slice(0, size)
    return {
      officials: shuffle(picked),
      nextSeenIds: Array.from(new Set([...seen, ...picked.map((item) => item.id)])),
      didReset: false,
    }
  }
  const picked = shuffle(unseen)
  const pickedIds = new Set(picked.map((item) => item.id))
  const remaining = pool.filter((item) => !pickedIds.has(item.id))
  const preferred = shuffle(remaining.filter((item) => !previous.has(item.id)))
  const fallback = shuffle(remaining.filter((item) => previous.has(item.id)))
  picked.push(...[...preferred, ...fallback].slice(0, Math.max(0, size - picked.length)))
  return {
    officials: shuffle(picked),
    nextSeenIds: picked.map((item) => item.id),
    didReset: true,
  }
}

export function selectRoundOfficials(
  category: CategoryId | 'all',
  roundLength: RoundLength,
  seenIds: string[],
  excludedCategories: CategoryId[] = [],
  previousRoundIds: string[] = [],
  currentOnly = false,
): RoundSelection {
  const pool = officialsInPlay(category, excludedCategories, currentOnly)
  const size = resolveRoundSize(category, roundLength, excludedCategories, currentOnly)
  const poolIds = new Set(pool.map((item) => item.id))
  const seen = seenIds.filter((id) => poolIds.has(id))
  const unseen = pool.filter((item) => !seen.includes(item.id))
  const previous = new Set(previousRoundIds.filter((id) => poolIds.has(id)))

  if (unseen.length >= size) {
    const picked = shuffle(unseen).slice(0, size)
    return {
      officials: shuffle(picked),
      nextSeenIds: Array.from(new Set([...seen, ...picked.map((item) => item.id)])),
      didReset: false,
    }
  }

  const picked = shuffle(unseen)
  const pickedIds = new Set(picked.map((item) => item.id))
  const remaining = pool.filter((item) => !pickedIds.has(item.id))
  const preferred = shuffle(remaining.filter((item) => !previous.has(item.id)))
  const fallback = shuffle(remaining.filter((item) => previous.has(item.id)))
  picked.push(...[...preferred, ...fallback].slice(0, Math.max(0, size - picked.length)))

  return {
    officials: shuffle(picked),
    nextSeenIds: picked.map((item) => item.id),
    didReset: true,
  }
}

export function buildQuestions(
  config: GameConfig,
  seenIds: string[] = [],
  previousRoundIds: string[] = [],
): { questions: QuizQuestion[]; nextSeenIds: string[]; didReset: boolean } {
  const customPool = (config.customCategories ?? []).length >= 2 ? officialsForConfig(config) : null
  const selection = customPool
    ? selectFromPool(customPool, config.roundLength, seenIds, previousRoundIds)
    : selectRoundOfficials(
        config.category,
        config.roundLength,
        seenIds,
        config.excludedCategories,
        previousRoundIds,
        config.currentOnly,
      )
  return {
    questions: questionsFromOfficials(sortByProgressiveDifficulty(selection.officials), config.mode),
    nextSeenIds: selection.nextSeenIds,
    didReset: selection.didReset,
  }
}

export function isRecentlyAdded(official: Official, now = Date.now()): boolean {
  if (!official.addedAt) return false
  const stamp = Date.parse(official.addedAt)
  if (!Number.isFinite(stamp)) return false
  return now - stamp <= 1000 * 60 * 60 * 24 * 21
}

export function questionsFromOfficials(
  picked: Official[],
  mode: GameMode,
  rand: () => number = Math.random,
  sameSector = false,
): QuizQuestion[] {
  const usedAnswerIds = new Set<string>()
  const usedDistractorIds = new Set<string>()

  return picked.map((official) => {
    const distractors = pickDistractors(official, officials, usedAnswerIds, usedDistractorIds, rand, sameSector)
    usedAnswerIds.add(official.id)
    for (const distractor of distractors) usedDistractorIds.add(distractor.id)
    return {
      official,
      options: shuffle([official, ...distractors], rand),
      prompt: mode === 'role' ? roleQuestion(official) : '',
    }
  })
}

export function dailyOfficials(dateKey: string): Official[] {
  return shuffle(officials, seededRandom(`daily:${dateKey}`)).slice(0, 5)
}

export function officialsByIds(ids: string[]): Official[] {
  const byId = new Map(officials.map((item) => [item.id, item]))
  return ids.flatMap((id) => {
    const official = byId.get(id)
    return official ? [official] : []
  })
}

export function nextSurvivalOfficial(
  pool: Official[],
  previousId: string | null,
  rand: () => number = Math.random,
): Official | null {
  if (pool.length === 0) return null
  const choices = previousId && pool.length > 1 ? pool.filter((item) => item.id !== previousId) : pool
  return shuffle(choices, rand)[0] ?? null
}

export function rankForAccuracy(accuracy: number, rapidChallenge = false): RankBadge {
  if (rapidChallenge) {
    const rapidRank = RAPID_RANKS.find((rank) => accuracy >= rank.min)
    if (rapidRank) return rapidRank
  }
  return RANKS.find((rank) => accuracy >= rank.min) ?? RANKS[RANKS.length - 1]
}

export function accuracyPercent(correct: number, total: number): number {
  if (total === 0) return 0
  return Math.round((correct / total) * 100)
}

export function hintsForRound(totalQuestions: number): number {
  return Math.max(1, Math.floor(totalQuestions / 5))
}

export function questionCountPhrase(count: number): string {
  if (count === 1) return 'سؤال واحد'
  if (count === 2) return 'سؤالان'
  if (count >= 3 && count <= 10) return `${count} أسئلة`
  return `${count} سؤالاً`
}

export function modeLabel(mode: GameMode): string {
  if (mode === 'role') return 'من صاحب المنصب؟'
  if (mode === 'type') return 'كتابة الاسم — للخبراء'
  return 'خمّن من الصورة'
}

export function officialInfoLine(official: Official): string {
  const status = official.isFormer
    ? official.gender === 'female'
      ? 'سابقة'
      : 'سابق'
    : official.gender === 'female'
      ? 'حالية'
      : 'حالي'
  return [roleTitle(official), official.categoryLabel, status, official.hint]
    .filter(Boolean)
    .join(' · ')
}

export function blurBonusFor(responseMs: number | null, budgetMs: number, correct: boolean): number {
  if (!correct || responseMs == null || budgetMs <= 0) return 0
  const remaining = Math.max(0, 1 - responseMs / budgetMs)
  if (remaining < 0.4) return Math.round(remaining * 4)
  return Math.round(remaining * 8)
}

export type ZoomDifficulty = 'easy' | 'medium' | 'hard'

export const ZOOM_ORIGINS = ['18% 34%', '82% 34%', '50% 16%', '46% 80%', '8% 52%', '92% 46%'] as const

export function zoomOriginFor(officialId: string, index: number): string {
  let hash = 0
  const key = `${officialId}:${index}`
  for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) >>> 0
  return ZOOM_ORIGINS[hash % ZOOM_ORIGINS.length]
}

export function zoomScales(difficulty: ZoomDifficulty): number[] {
  if (difficulty === 'easy') return [5, 3.7, 2.6, 1.7, 1]
  if (difficulty === 'hard') return [6, 4.8, 3.6, 2.6, 1.7, 1]
  return [5.5, 4.2, 3.1, 2.2, 1.4, 1]
}

export function zoomStepIndex(timeLeft: number, budget: number, steps: number): number {
  if (budget <= 0 || steps <= 1) return Math.max(0, steps - 1)
  const elapsed = Math.max(0, Math.min(1, 1 - timeLeft / budget))
  return Math.min(steps - 1, Math.floor(elapsed * steps))
}

export function zoomPointFactor(step: number, steps: number): number {
  const early = Math.max(0, steps - 1 - step)
  return 1 + early * 0.4
}

export function blurForTime(timeLeft: number, budget: number): number {
  const steps = [30, 24, 18, 12, 6, 0]
  if (budget <= 0) return 0
  const elapsed = Math.max(0, Math.min(1, 1 - timeLeft / budget))
  const index = Math.min(steps.length - 1, Math.floor(elapsed * steps.length))
  return steps[index]
}

const HONORIFIC_TOKENS = new Set(['لواء', 'عميد', 'دكتور', 'دكتوره', 'شيخ', 'قاضي', 'ركن', 'د'])

function normalizeNameToken(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/^ال/, '')
    .trim()
}

export function normalizeTypedName(value: string): string {
  return value
    .replace(/[()[\]{}.,،:;«»"'`]/g, ' ')
    .split(/\s+/)
    .map((part) => normalizeNameToken(part))
    .filter(Boolean)
    .join(' ')
}

function nameTokens(value: string): string[] {
  const normalized = normalizeTypedName(value)
  return normalized ? normalized.split(' ') : []
}

function stripLeadingHonorifics(tokens: string[]): string[] {
  let index = 0
  while (index < tokens.length && HONORIFIC_TOKENS.has(tokens[index])) index += 1
  return tokens.slice(index)
}

function levenshtein(left: string, right: string): number {
  if (left === right) return 0
  if (!left.length) return right.length
  if (!right.length) return left.length
  const prev = Array.from({ length: right.length + 1 }, (_, index) => index)
  for (let i = 1; i <= left.length; i += 1) {
    let diagonal = prev[0]
    prev[0] = i
    for (let j = 1; j <= right.length; j += 1) {
      const nextDiagonal = prev[j]
      const cost = left[i - 1] === right[j - 1] ? 0 : 1
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diagonal + cost)
      diagonal = nextDiagonal
    }
  }
  return prev[right.length]
}

function allowedDistance(guess: string, target: string): number {
  if (guess.includes(' ') || target.includes(' ')) return 2
  const length = Math.max(guess.replaceAll(' ', '').length, target.replaceAll(' ', '').length)
  if (length >= 6) return 2
  if (length >= 3) return 1
  return 0
}

function closeEnough(guess: string, target: string): boolean {
  if (!guess || !target) return false
  if (guess === target) return true
  const allowed = allowedDistance(guess, target)
  if (allowed === 0) return false
  return levenshtein(guess, target) <= allowed
}

function tokenMatchesAny(guessToken: string, targets: string[]): boolean {
  return targets.some((target) => closeEnough(guessToken, target))
}

function rosterNameTokens(): Set<string> {
  return new Set(
    officials.flatMap((item) => [
      ...stripLeadingHonorifics(nameTokens(item.name)),
      ...(item.aliases ?? []).flatMap((alias) => stripLeadingHonorifics(nameTokens(alias))),
    ]),
  )
}

const ROSTER_NAME_TOKENS = rosterNameTokens()

function tokenMatchesOfficial(guessToken: string, accepted: string[]): boolean {
  if (accepted.includes(guessToken)) return true
  // A correctly typed name that belongs to someone else is not treated as a typo.
  if (ROSTER_NAME_TOKENS.has(guessToken)) return false
  return tokenMatchesAny(guessToken, accepted)
}

function nameMatchesTokens(officialName: string, guess: string): boolean {
  const typedTokens = nameTokens(guess)
  if (typedTokens.length === 0) return false

  const officialTokens = nameTokens(officialName)
  const accepted = stripLeadingHonorifics(officialTokens)
  if (accepted.length === 0) return false

  const typed = typedTokens.join(' ')
  const full = accepted.join(' ')
  const originalFull = officialTokens.join(' ')
  const firstLast = accepted.length >= 2 ? `${accepted[0]} ${accepted[accepted.length - 1]}` : full
  if (typed === full || typed === originalFull || typed === firstLast) return true

  const contentTokens = typedTokens.filter((token) => !HONORIFIC_TOKENS.has(token))
  if (contentTokens.length === 0) {
    return typedTokens.every((token) => tokenMatchesOfficial(token, accepted))
  }
  return contentTokens.every((token) => tokenMatchesOfficial(token, accepted))
}

export function nameMatchesGuess(official: Official, guess: string): boolean {
  if (nameMatchesTokens(official.name, guess)) return true
  return (official.aliases ?? []).some((alias) => nameMatchesTokens(alias, guess))
}

export function categoryLabel(category: CategoryId | 'all'): string {
  return CATEGORY_PILL_LABELS[category]
}

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

export function officialMatchesQuery(official: Official, query: string): boolean {
  const needle = normalizeSearchText(query)
  if (!needle) return true
  const haystack = normalizeSearchText(
    [official.name, official.nameEn, official.title, official.categoryLabel, ...(official.aliases ?? [])].join(' '),
  )
  return haystack.includes(needle)
}

export function formatSpeed(ms: number | null | undefined): string {
  if (ms == null || !Number.isFinite(ms)) return '—'
  return `${(ms / 1000).toFixed(1)} ث`
}

export function answeredSpeeds(answers: AnswerRecord[]): number[] {
  return answers.flatMap((item) =>
    !item.timedOut && !item.skipped && typeof item.responseMs === 'number' ? [item.responseMs] : [],
  )
}

export function speedStats(answers: AnswerRecord[]): {
  fastest: number | null
  average: number | null
  slowest: number | null
} {
  const times = answeredSpeeds(answers)
  if (times.length === 0) return { fastest: null, average: null, slowest: null }
  const total = times.reduce((sum, value) => sum + value, 0)
  return {
    fastest: Math.min(...times),
    average: total / times.length,
    slowest: Math.max(...times),
  }
}

export function formatAnswerSeconds(ms: number | null | undefined): string {
  if (ms == null || !Number.isFinite(ms)) return '—'
  return `${(ms / 1000).toFixed(1)}s`
}

export function reviewSpeedLabel(answer: AnswerRecord): string {
  if (answer.skipped) return 'تخطّي'
  if (answer.timedOut) return 'انتهى الوقت'
  return formatAnswerSeconds(answer.responseMs)
}

function toBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

function fromBase64Url(value: string): string | null {
  try {
    const padded = value.replaceAll('-', '+').replaceAll('_', '/')
    const pad = padded.length % 4 === 0 ? '' : '='.repeat(4 - (padded.length % 4))
    const binary = atob(padded + pad)
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
    return new TextDecoder().decode(bytes)
  } catch {
    return null
  }
}

export function encodeChallenge(challenge: FriendChallenge): string {
  return toBase64Url(JSON.stringify({
    i: challenge.ids,
    m: challenge.mode === 'role' ? 1 : challenge.mode === 'type' ? 2 : 0,
    r: challenge.rapidChallenge ? 1 : 0,
    s: challenge.score,
    t: challenge.total,
  }))
}

export function decodeChallenge(raw: string): FriendChallenge | null {
  const json = fromBase64Url(raw)
  if (!json) return null
  try {
    const parsed = JSON.parse(json) as { i?: unknown; m?: unknown; r?: unknown; s?: unknown; t?: unknown }
    if (!Array.isArray(parsed.i) || parsed.i.length === 0) return null
    const ids = parsed.i.filter((id): id is string => typeof id === 'string')
    const known = officialsByIds(ids)
    if (known.length !== ids.length || ids.length === 0) return null
    const score = typeof parsed.s === 'number' ? parsed.s : Number(parsed.s)
    const total = typeof parsed.t === 'number' ? parsed.t : Number(parsed.t)
    if (!Number.isFinite(score) || !Number.isFinite(total) || total !== ids.length) return null
    return {
      ids,
      mode: parsed.m === 1 ? 'role' : parsed.m === 2 ? 'type' : 'name',
      rapidChallenge: parsed.r === 1,
      score: Math.max(0, Math.min(ids.length, Math.round(score))),
      total: ids.length,
    }
  } catch {
    return null
  }
}

export interface CustomChallenge {
  ids: string[]
  name: string
}

export function encodeCustomChallenge(challenge: CustomChallenge): string {
  return toBase64Url(JSON.stringify({ i: challenge.ids, n: challenge.name }))
}

export function decodeCustomChallenge(raw: string): CustomChallenge | null {
  try {
    const decoded = fromBase64Url(raw)
    if (!decoded) return null
    const parsed = JSON.parse(decoded) as { i?: unknown; n?: unknown }
    if (!Array.isArray(parsed.i)) return null
    const ids = parsed.i.filter((id): id is string => typeof id === 'string')
    const known = new Set(officials.map((item) => item.id))
    const clean = ids.filter((id) => known.has(id))
    if (clean.length < 5 || clean.length > 10) return null
    const name = typeof parsed.n === 'string' && parsed.n.trim() ? parsed.n.trim().slice(0, 24) : 'عثمان'
    return { ids: clean, name }
  } catch {
    return null
  }
}

export function readCustomParam(search = window.location.search): CustomChallenge | null {
  const raw = new URLSearchParams(search).get('custom')
  if (!raw) return null
  return decodeCustomChallenge(raw)
}

export function customChallengeUrl(challenge: CustomChallenge): string {
  return `${SHARE_URL}/?custom=${encodeCustomChallenge(challenge)}`
}

export function readChallengeParam(search = window.location.search): FriendChallenge | null {
  const raw = new URLSearchParams(search).get('ch')
  if (!raw) return null
  return decodeChallenge(raw)
}

export function challengeShareText(challenge: FriendChallenge): string {
  const url = `${SHARE_URL}/?ch=${encodeChallenge(challenge)}`
  return `تحدّيك في وجوه الدولة! جبت ${challenge.score}/${challenge.total} — جرب نفس الأسئلة: ${url}`
}

export function dailyShareText(params: {
  dateKey: string
  answers: AnswerRecord[]
}): string {
  const total = params.answers.length
  const correct = params.answers.filter((item) => item.correct).length
  const squares = params.answers.map((item) => (item.correct ? '🟨' : '⬛')).join('')
  const average = speedStats(params.answers).average
  return [
    `وجوه الدولة — تحدّي اليوم (${formatDailyDate(params.dateKey)}) • ${correct}/${total}`,
    squares,
    `متوسط السرعة: ${formatSpeed(average)}`,
    SHARE_URL,
  ].join('\n')
}

export function shareDetailLines(answers: AnswerRecord[]): string[] {
  return answers.map((item, index) => {
    const mark = item.correct ? '✓' : item.skipped ? '–' : '✕'
    const seconds = item.skipped ? 'تخطّي' : item.timedOut ? 'انتهى الوقت' : formatAnswerSeconds(item.responseMs)
    return `${index + 1}. ${mark} ${displayName(item.official)} · ${seconds}`
  })
}

export function shareSummary(params: {
  config: GameConfig
  answers: AnswerRecord[]
  bestStreak: number
  detailed?: boolean
  playerRank?: { title: string; tier: string }
}): string {
  const average = speedStats(params.answers).average
  if (params.config.playKind === 'daily') {
    const daily = dailyShareText({
      dateKey: params.config.dailyDate ?? todayKey(),
      answers: params.answers,
    })
    if (!params.detailed) return daily
    return [daily, 'تفاصيل الإجابات:', ...shareDetailLines(params.answers)].join('\n')
  }

  const total = params.answers.length
  const correct = params.answers.filter((item) => item.correct).length
  const accuracy = accuracyPercent(correct, total)
  const skipped = params.answers.filter((item) => item.skipped).length
  const rank = rankForAccuracy(accuracy, params.config.rapidChallenge)
  const kindLine =
    params.config.playKind === 'survival'
      ? 'حياة واحدة'
        : params.config.playKind === 'mistakes'
        ? 'مراجعة أغلاطك'
        : params.config.playKind === 'friend'
          ? 'تحدّي صديق'
          : params.config.playKind === 'blitz'
            ? 'سباق الزمن 60 ثانية'
      : params.config.playKind === 'lives'
        ? '3 أرواح'
        : params.config.playKind === 'favorites'
          ? 'مراجعة المفضلة'
          : ''
  const modeLine = [
    modeLabel(params.config.mode),
    categoryLabel(params.config.category),
    params.config.rapidChallenge ? 'تحدّي سريع ⚡' : '',
    kindLine,
  ]
    .filter(Boolean)
    .join(' · ')
  return [
    'وجوه الدولة — مسابقة الشخصيات السورية',
    modeLine,
    params.config.playKind === 'survival'
      ? `السلسلة: ${params.bestStreak}`
      : `النتيجة: ${correct} من ${total} (${accuracy}٪)`,
    skipped > 0 ? `تم تخطي: ${skipped}` : '',
    `أفضل سلسلة: 🔥 ${params.bestStreak}`,
    `متوسط السرعة: ${formatSpeed(average)}`,
    params.playerRank
      ? `الرتبة: ${params.playerRank.title} · ${params.playerRank.tier}`
      : params.config.playKind === 'survival'
        ? ''
        : `الرتبة: ${rank.title} ${rank.emoji}`,
    ...(params.detailed ? ['تفاصيل الإجابات:', ...shareDetailLines(params.answers)] : []),
    SHARE_URL,
  ].filter(Boolean).join('\n')
}

const portraitPreloads = new Map<string, Promise<void>>()

export function preloadPortrait(official: Official): void {
  const src = photoUrl(official)
  if (portraitPreloads.has(src)) return
  const image = new Image()
  image.src = src
  const ready =
    typeof image.decode === 'function'
      ? image.decode().then(() => undefined).catch(() => undefined)
      : new Promise<void>((resolve) => {
          image.onload = () => resolve()
          image.onerror = () => resolve()
        })
  portraitPreloads.set(src, ready)
}
