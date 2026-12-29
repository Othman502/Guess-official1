/** Every 5 correct answers in a row raises the multiplier: 1-4 → x1, 5-9 → x2, 10-14 → x3, ... */
export function streakMultiplier(streak: number): number {
  if (streak < 5) return 1
  return 1 + Math.floor(streak / 5)
}

export function answerPoints(params: {
  correct: boolean
  responseMs: number | null
  budgetMs: number
  streakAfter: number
}): number {
  if (!params.correct) return 0
  const budget = Math.max(1, params.budgetMs)
  const used = params.responseMs == null ? budget : Math.max(0, params.responseMs)
  const speed = Math.max(0, Math.min(1, 1 - used / budget))
  const base = 100 + Math.round(speed * 50)
  return base * streakMultiplier(params.streakAfter)
}

export function roundPoints(answers: Array<{ correct: boolean; responseMs: number | null }>, budgetMs: number): number {
  let streak = 0
  let total = 0
  for (const answer of answers) {
    streak = answer.correct ? streak + 1 : 0
    total += answerPoints({
      correct: answer.correct,
      responseMs: answer.responseMs,
      budgetMs,
      streakAfter: streak,
    })
  }
  return total
}
