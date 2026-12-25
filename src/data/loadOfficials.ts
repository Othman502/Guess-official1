import officialsData from './officials.json'
import type { CategoryId, Gender, Official } from '../types'

const CATEGORIES = new Set<CategoryId>([
  'presidency',
  'ministers',
  'governors',
  'military_security',
  'authorities_banks',
  'state_companies',
  'diplomacy',
  'judiciary_assembly',
])

function isGender(value: unknown): value is Gender {
  return value === 'male' || value === 'female'
}

function isOfficial(value: unknown): value is Official {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return (
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    typeof item.nameEn === 'string' &&
    item.nameEn.trim().length > 0 &&
    typeof item.title === 'string' &&
    typeof item.category === 'string' &&
    CATEGORIES.has(item.category as CategoryId) &&
    typeof item.categoryLabel === 'string' &&
    typeof item.hint === 'string' &&
    typeof item.photo === 'string' &&
    item.photo.startsWith('images/') &&
    typeof item.source === 'string' &&
    isGender(item.gender) &&
    typeof item.isFormer === 'boolean'
  )
}

if (!Array.isArray(officialsData) || officialsData.length === 0 || !officialsData.every(isOfficial)) {
  throw new Error('officials.json does not match the expected roster schema')
}

const GOVERNORATES = [
  'ريف دمشق',
  'دير الزور',
  'اللاذقية',
  'القنيطرة',
  'السويداء',
  'طرطوس',
  'الحسكة',
  'دمشق',
  'حلب',
  'حمص',
  'حماة',
  'إدلب',
  'درعا',
  'الرقة',
] as const

/** Attach a governorate only when the verified title names exactly one. */
function governorateFromTitle(title: string): string | undefined {
  const hits = GOVERNORATES.filter((name) => title.includes(name))
  const unique = hits.filter((name) => !hits.some((other) => other !== name && other.includes(name)))
  return unique.length === 1 ? unique[0] : undefined
}

/** Single import point for the officials dataset so it can grow without touching game UI. */
export const officials: Official[] = officialsData.map((official) => {
  const governorate = governorateFromTitle(official.title)
  const addedAt = typeof (official as { addedAt?: unknown }).addedAt === 'string' ? (official as { addedAt: string }).addedAt : null
  return {
    ...official,
    addedAt,
    ...(governorate ? { governorate } : {}),
  }
})
