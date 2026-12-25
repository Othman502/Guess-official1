import { useEffect, useMemo, useState } from 'react'
import clueData from './data/whoami-clues.json'
import { displayName, officials, photoUrl, pickAvoidingRecent, pickDistractors, shuffle } from './game'
import { ModeHelpButton } from './ModeHelp'
import { loadRecentOfficialIds, saveLastRoundIds } from './progress'
import { hapticCorrect, hapticWrong } from './utils/haptics'
import { playCorrect, playWrong } from './utils/sound'
import type { Official } from './types'

const ROUND = 10
const CLUE_POINTS = [100, 80, 60, 40, 25]
const CLUE_XP = [3, 2, 1, 1, 1]

interface Clue {
  text: string
  source: string
}

interface ClueEntry {
  id: string
  clues: Clue[]
}

const cluesById = new Map((clueData as ClueEntry[]).map((entry) => [entry.id, entry.clues]))

function pointsForClue(index: number): number {
  return CLUE_POINTS[Math.min(index, CLUE_POINTS.length - 1)] ?? 25
}

function xpForClue(index: number): number {
  return CLUE_XP[Math.min(index, CLUE_XP.length - 1)] ?? 1
}

function buildRound() {
  const picked = pickAvoidingRecent(officials, ROUND, loadRecentOfficialIds())
  const usedAnswerIds = new Set<string>()
  const usedDistractorIds = new Set<string>()
  return picked.map((official) => {
    const distractors = pickDistractors(official, officials, usedAnswerIds, usedDistractorIds)
    usedAnswerIds.add(official.id)
    for (const distractor of distractors) usedDistractorIds.add(distractor.id)
    return {
      official,
      options: shuffle([official, ...distractors]),
      clues: cluesById.get(official.id) ?? [],
    }
  })
}

export function WhoAmIScreen({
  onExit,
  onCorrect,
}: {
  onExit: () => void
  onCorrect: (xp?: number) => void
}) {
  const deck = useMemo(() => buildRound(), [])
  useEffect(() => {
    saveLastRoundIds(deck.map((question) => question.official.id))
  }, [deck])
  const [index, setIndex] = useState(0)
  const [clueIndex, setClueIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [points, setPoints] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const question = deck[index]
  const done = index >= deck.length
  const revealedCount = picked && picked !== question?.official.id ? question?.clues.length ?? 0 : clueIndex + 1

  function choose(id: string) {
    if (!question || picked) return
    const correct = id === question.official.id
    setPicked(id)
    if (correct) {
      const gained = pointsForClue(clueIndex)
      setScore((prev) => prev + 1)
      setPoints((prev) => prev + gained)
      playCorrect()
      hapticCorrect()
      onCorrect(xpForClue(clueIndex))
    } else {
      playWrong()
      hapticWrong()
    }
  }

  if (done) {
    return (
      <main className="special-play screen-enter">
        <section className="special-play-done">
          <h2>انتهت جولة من أنا؟</h2>
          <p>
            {score}/{ROUND} · {points} نقطة
          </p>
          <button type="button" className="primary-btn" onClick={onExit}>
            العودة إلى أنماط أخرى
          </button>
        </section>
      </main>
    )
  }

  if (!question) return null

  const visibleClues = question.clues.slice(0, picked ? revealedCount : clueIndex + 1)
  const answered = Boolean(picked)
  const correct = picked === question.official.id

  return (
    <main className="special-play whoami-screen screen-enter">
      <header className="special-play-bar">
        <button type="button" className="ghost-btn" onClick={onExit}>
          → رجوع
        </button>
        <strong>من أنا؟</strong>
        <span>
          {index + 1}/{ROUND}
        </span>
        <ModeHelpButton id="whoami" />
      </header>
      <p className="special-play-prompt">
        {answered ? (correct ? `صحيح · ${pointsForClue(clueIndex)} نقطة` : 'غير صحيح') : `النقاط الآن: ${pointsForClue(clueIndex)}`}
      </p>
      <ol className="whoami-clues">
        {visibleClues.map((clue, clueNumber) => (
          <li key={`${question.official.id}-${clueNumber}`}>
            <span>{clue.text}</span>
            {answered && clue.source.startsWith('http') && (
              <a className="whoami-source" href={clue.source} target="_blank" rel="noreferrer">
                المصدر
              </a>
            )}
          </li>
        ))}
      </ol>
      {!answered && clueIndex + 1 < question.clues.length && (
        <button type="button" className="ghost-btn" onClick={() => setClueIndex((prev) => prev + 1)}>
          تلميح جديد
        </button>
      )}
      {answered && (
        <div className="whoami-reveal">
          <img src={photoUrl(question.official)} alt="" />
          <strong>{displayName(question.official)}</strong>
          <span>{question.official.title}</span>
        </div>
      )}
      <div className="flash-choices">
        {question.options.map((option: Official) => {
          const state = !picked ? '' : option.id === question.official.id ? 'correct' : option.id === picked ? 'wrong' : ''
          return (
            <button key={option.id} type="button" className={state} disabled={answered} onClick={() => choose(option.id)}>
              {displayName(option)}
            </button>
          )
        })}
      </div>
      {answered && (
        <button
          type="button"
          className="primary-btn"
          onClick={() => {
            setIndex((prev) => prev + 1)
            setClueIndex(0)
            setPicked(null)
          }}
        >
          {index + 1 >= ROUND ? 'عرض النتيجة' : 'السؤال التالي'}
        </button>
      )}
    </main>
  )
}
