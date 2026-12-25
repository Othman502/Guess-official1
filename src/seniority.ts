import type { Official } from './types'

/**
 * Explicit seniority ladder derived only from verified titles and categories.
 * Higher number = higher position. Officials who share a level are never
 * placed in the same ordering question, so every set has a unique order.
 *
 * 100 رئيس الجمهورية
 * 90  رئيس مجلس الشعب / رئيس المحكمة الدستورية العليا
 * 85  مفتي عام الجمهورية
 * 80  وزير / وزيرة
 * 75  رئيس هيئة الأركان / رئيس جهاز الاستخبارات / قائد القوات الجوية
 * 70  نائب وزير / معاون وزير / معاون الأمين العام
 * 65  الأمين العام لرئاسة الجمهورية
 * 60  محافظ
 * 55  نائب محافظ
 * 52  قائد منطقة عسكرية / قائد فيلق / قائد الأمن الداخلي
 * 50  سفير / المندوب الدائم
 * 48  نائب قائد فيلق / قائد فرقة
 * 45  القائم بأعمال سفارة
 * 40  حاكم المصرف / رئيس هيئة / النائب العام / رؤساء لجان المجلس
 * 35  نائب رئيس مجلس الشعب / النائب الأول لحاكم المصرف / معاون رئيس هيئة
 * 30  رئيس تنفيذي أو مدير عام لشركة أو مؤسسة
 * 28  مستشار
 * 27  عضو مجلس الشعب / عضو مجلس الإفتاء / عضو لجنة
 * 26  متحدث رسمي / ممثل / مبعوثة
 * 24  مدير / أمين سر / نائب رئيس لجنة
 * 22  معاون مدير مكتب
 * Former office-holders sit one step below the same current title.
 */
export function seniorityLevel(official: Official): number {
  const title = official.title
  let level = 22
  if (title.startsWith('رئيس الجمهورية')) level = 100
  else if (title.startsWith('رئيس مجلس الشعب') || title.startsWith('رئيس المحكمة الدستورية')) level = 90
  else if (title.startsWith('مفتي عام')) level = 85
  else if (official.category === 'ministers' && (title.startsWith('وزير') || title.startsWith('وزيرة'))) level = 80
  else if (
    title.startsWith('رئيس هيئة الأركان') ||
    title.startsWith('رئيس جهاز الاستخبارات') ||
    title.startsWith('قائد القوات الجوية')
  ) {
    level = 75
  } else if (title.startsWith('نائب وزير') || title.startsWith('معاون وزير') || title.startsWith('معاون الأمين العام')) {
    level = 70
  } else if (title.startsWith('الأمين العام لرئاسة') || title.startsWith('الأمين العام السابق لرئاسة')) level = 65
  else if (title.startsWith('محافظ ')) level = 60
  else if (title.startsWith('نائب محافظ')) level = 55
  else if (
    title.startsWith('قائد المنطقة') ||
    title.startsWith('قائد الفيلق') ||
    title.startsWith('قائد الأمن الداخلي') ||
    title.startsWith('مدير مديرية الأمن')
  ) {
    level = 52
  } else if (title.startsWith('سفير') || title.startsWith('المندوب الدائم')) level = 50
  else if (title.startsWith('نائب قائد') || title.startsWith('قائد الفرقة')) level = 48
  else if (title.includes('القائم بأعمال سفارة')) level = 45
  else if (
    title.startsWith('حاكم مصرف') ||
    title.startsWith('رئيس الهيئة') ||
    title.startsWith('رئيس هيئة') ||
    title.startsWith('المدير العام للهيئة') ||
    title.startsWith('النائب العام') ||
    title.startsWith('رئيس اللجنة العليا') ||
    title.startsWith('رئيس لجنة') ||
    title.startsWith('رئيس محكمة')
  ) {
    level = 40
  } else if (
    title.startsWith('النائب الأول') ||
    title.startsWith('النائب الثاني لرئيس مجلس') ||
    title.startsWith('معاون رئيس')
  ) {
    level = 35
  } else if (
    title.startsWith('الرئيس التنفيذي') ||
    title.startsWith('المدير العام') ||
    title.startsWith('مدير عام')
  ) {
    level = 30
  } else if (title.includes('مستشار')) level = 28
  else if (title.startsWith('عضو ')) level = 27
  else if (title.includes('متحدث') || title.startsWith('ممثل') || title.startsWith('المبعوثة')) level = 26
  else if (title.startsWith('مدير') || title.startsWith('أمين سر') || title.startsWith('نائب رئيس')) level = 24
  else if (title.startsWith('معاون مدير')) level = 22

  return official.isFormer ? level - 1 : level
}

export function seniorityLabel(level: number): string {
  if (level >= 100) return 'رئيس الجمهورية'
  if (level >= 90) return 'رئيس مجلس أو محكمة عليا'
  if (level >= 85) return 'مفتي عام'
  if (level >= 80) return 'وزير'
  if (level >= 75) return 'قيادة عسكرية أو أمنية عليا'
  if (level >= 70) return 'نائب أو معاون وزير'
  if (level >= 65) return 'أمين عام الرئاسة'
  if (level >= 60) return 'محافظ'
  if (level >= 55) return 'نائب محافظ'
  if (level >= 52) return 'قائد منطقة أو أمن داخلي'
  if (level >= 50) return 'سفير أو مندوب دائم'
  if (level >= 48) return 'نائب قائد أو قائد فرقة'
  if (level >= 45) return 'قائم بأعمال سفارة'
  if (level >= 40) return 'رئيس هيئة أو جهة قضائية'
  if (level >= 35) return 'نائب رئيس جهة'
  if (level >= 30) return 'رئيس تنفيذي أو مدير عام'
  if (level >= 28) return 'مستشار'
  if (level >= 27) return 'عضو مجلس أو لجنة'
  if (level >= 26) return 'متحدث أو ممثل'
  if (level >= 24) return 'مدير أو أمين سر'
  return 'معاون مدير'
}

export function pickDistinctSenioritySet(pool: Official[], size: number, rand: () => number = Math.random): Official[] | null {
  const byLevel = new Map<number, Official[]>()
  for (const official of pool) {
    const level = seniorityLevel(official)
    const list = byLevel.get(level) ?? []
    list.push(official)
    byLevel.set(level, list)
  }
  const levels = [...byLevel.keys()]
  if (levels.length < size) return null
  for (let i = levels.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1))
    ;[levels[i], levels[j]] = [levels[j], levels[i]]
  }
  return levels.slice(0, size).map((level) => {
    const list = byLevel.get(level) ?? []
    return list[Math.floor(rand() * list.length)]
  })
}
