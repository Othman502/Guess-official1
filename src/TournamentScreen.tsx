import { useMemo, useState } from 'react'
import { officials, photoUrl, questionsFromOfficials, shuffle } from './game'
import { playCorrect, playWrong } from './utils/sound'
import type { QuizQuestion } from './types'

type Phase = 'setup' | 'handoff' | 'play' | 'matchdone' | 'champion'

interface Match {
  a: string
  b: string
  winner?: string
  scoreA?: number
  scoreB?: number
}

function openingRound(names: string[]): Match[] {
  const first: Match[] = []
  for (let i = 0; i < names.length; i += 2) first.push({ a: names[i], b: names[i + 1] })
  return first
}

function stageLabel(size: 4 | 8, roundIndex: number): string {
  const opening = size === 8 ? 3 : 2
  const stage = opening - roundIndex
  if (stage <= 1) return 'النهائي'
  if (stage === 2) return 'نصف النهائي'
  return 'ربع النهائي'
}

export function TournamentScreen({
  onExit,
  onCorrect,
}: {
  onExit: () => void
  onCorrect: () => void
}) {
  const [size, setSize] = useState<4 | 8>(4)
  const [names, setNames] = useState<string[]>(['لاعب 1', 'لاعب 2', 'لاعب 3', 'لاعب 4'])
  const [rounds, setRounds] = useState<Match[][]>([])
  const [roundIndex, setRoundIndex] = useState(0)
  const [matchIndex, setMatchIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('setup')
  const [turn, setTurn] = useState<0 | 1>(0)
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [qIndex, setQIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [scores, setScores] = useState<[number, number]>([0, 0])
  const [decidedWinner, setDecidedWinner] = useState<string | null>(null)
  const [championName, setChampionName] = useState<string | null>(null)

  const match = rounds[roundIndex]?.[matchIndex]
  const currentPlayer = match ? (turn === 0 ? match.a : match.b) : ''
  const question = questions[qIndex]
  const champion = championName ?? rounds.at(-1)?.[0]?.winner

  const roundLabel = useMemo(() => {
    if (rounds.length === 0) return ''
    return stageLabel(size, roundIndex)
  }, [roundIndex, rounds.length, size])

  function resize(next: 4 | 8) {
    setSize(next)
    setNames(Array.from({ length: next }, (_, index) => names[index] || `لاعب ${index + 1}`))
  }

  function start() {
    const clean = names.map((name, index) => name.trim() || `لاعب ${index + 1}`)
    setNames(clean)
    setRounds([openingRound(shuffle(clean))])
    setRoundIndex(0)
    setMatchIndex(0)
    setPhase('handoff')
    setTurn(0)
    setScores([0, 0])
    setDecidedWinner(null)
    setChampionName(null)
  }

  function beginTurn() {
    setQuestions(questionsFromOfficials(shuffle(officials).slice(0, 5), 'name'))
    setQIndex(0)
    setScore(0)
    setPicked(null)
    setPhase('play')
  }

  function choose(id: string) {
    if (!question || picked) return
    setPicked(id)
    if (id === question.official.id) {
      setScore((prev) => prev + 1)
      playCorrect()
      onCorrect()
    } else {
      playWrong()
    }
  }

  function advanceQuestion() {
    if (qIndex + 1 < questions.length) {
      setQIndex((prev) => prev + 1)
      setPicked(null)
      return
    }
    const nextScores: [number, number] = turn === 0 ? [score, scores[1]] : [scores[0], score]
    setScores(nextScores)
    if (turn === 0) {
      setTurn(1)
      setPhase('handoff')
      return
    }
    const winner =
      nextScores[0] === nextScores[1]
        ? Math.random() < 0.5
          ? match?.a
          : match?.b
        : nextScores[0] > nextScores[1]
          ? match?.a
          : match?.b
    const resolved = winner ?? match?.a ?? ''
    setDecidedWinner(resolved)
    setRounds((prev) => {
      const copy = prev.map((round) => round.map((item) => ({ ...item })))
      const current = copy[roundIndex]?.[matchIndex]
      if (current) {
        current.winner = resolved
        current.scoreA = nextScores[0]
        current.scoreB = nextScores[1]
      }
      return copy
    })
    setPhase('matchdone')
  }

  function continueBracket() {
    const currentRound = rounds[roundIndex] ?? []
    const settled = currentRound.map((item, index) =>
      index === matchIndex && decidedWinner ? { ...item, winner: decidedWinner } : item,
    )
    if (matchIndex + 1 < settled.length) {
      setRounds((prev) => {
        const copy = prev.map((round) => round.map((item) => ({ ...item })))
        if (copy[roundIndex] && decidedWinner) copy[roundIndex][matchIndex] = {
          ...copy[roundIndex][matchIndex],
          winner: decidedWinner,
          scoreA: scores[0],
          scoreB: scores[1],
        }
        return copy
      })
      setMatchIndex((prev) => prev + 1)
      setTurn(0)
      setScores([0, 0])
      setDecidedWinner(null)
      setPhase('handoff')
      return
    }
    const winners = settled.map((item) => item.winner).filter((item): item is string => Boolean(item))
    if (winners.length <= 1) {
      setChampionName(winners[0] ?? decidedWinner)
      setPhase('champion')
      return
    }
    const nextRound: Match[] = []
    for (let i = 0; i < winners.length; i += 2) nextRound.push({ a: winners[i], b: winners[i + 1] })
    setRounds((prev) => {
      const copy = prev.map((round) => round.map((item) => ({ ...item })))
      if (copy[roundIndex] && decidedWinner) {
        copy[roundIndex][matchIndex] = {
          ...copy[roundIndex][matchIndex],
          winner: decidedWinner,
          scoreA: scores[0],
          scoreB: scores[1],
        }
      }
      return [...copy, nextRound]
    })
    setRoundIndex((prev) => prev + 1)
    setMatchIndex(0)
    setTurn(0)
    setScores([0, 0])
    setDecidedWinner(null)
    setPhase('handoff')
  }

  const bracketRound = rounds[roundIndex] ?? []

  return (
    <main className="special-play tourney-screen">
      <header className="special-play-bar">
        <button type="button" className="ghost-btn" onClick={onExit}>→ رجوع</button>
        <strong>بطولة الشلّة</strong>
        <span>{phase === 'setup' ? `${size} لاعبين` : roundLabel}</span>
      </header>

      {phase === 'setup' && (
        <section className="tourney-setup">
          <div className="segmented">
            <button type="button" className={size === 4 ? 'active' : ''} onClick={() => resize(4)}>٤ لاعبين</button>
            <button type="button" className={size === 8 ? 'active' : ''} onClick={() => resize(8)}>٨ لاعبين</button>
          </div>
          {names.map((name, index) => (
            <input
              key={index}
              value={name}
              maxLength={18}
              onChange={(event) => setNames((prev) => prev.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)))}
            />
          ))}
          <button type="button" className="primary-btn" onClick={start}>ابدأ البطولة</button>
        </section>
      )}

      {(phase === 'handoff' || phase === 'matchdone') && bracketRound.length > 0 && (
        <ol className="tourney-bracket" aria-label="جدول البطولة">
          {bracketRound.map((item, index) => (
            <li
              key={`${item.a}-${item.b}-${index}`}
              className={`${index === matchIndex ? 'is-current' : ''} ${item.winner ? 'is-done' : ''}`}
            >
              <span>{item.a} × {item.b}</span>
              <span>{item.winner ? `تأهل ${item.winner}` : index === matchIndex ? 'الآن' : 'لاحقاً'}</span>
            </li>
          ))}
        </ol>
      )}

      {phase === 'handoff' && match && (
        <section className="special-play-done">
          <p>سلّم الجوال إلى</p>
          <h2>{currentPlayer}</h2>
          <p>{match.a} × {match.b}</p>
          <button type="button" className="primary-btn" onClick={beginTurn}>أنا {currentPlayer}</button>
        </section>
      )}

      {phase === 'play' && question && (
        <>
          <p className="special-play-prompt">{currentPlayer} · سؤال {qIndex + 1}/5 · {score} نقطة</p>
          <img className="tourney-photo" src={photoUrl(question.official)} alt="" />
          <div className="flash-choices">
            {question.options.map((option) => {
              const state = !picked ? '' : option.id === question.official.id ? 'is-correct' : picked === option.id ? 'is-wrong' : 'is-dim'
              return (
                <button key={option.id} type="button" className={state} disabled={Boolean(picked)} onClick={() => choose(option.id)}>
                  {option.name}
                </button>
              )
            })}
          </div>
          {picked && (
            <button type="button" className="primary-btn" onClick={advanceQuestion}>
              {qIndex + 1 >= questions.length ? 'إنهاء الدور' : 'السؤال التالي'}
            </button>
          )}
        </>
      )}

      {phase === 'matchdone' && match && (
        <section className="special-play-done">
          <p>{match.a} {scores[0]} — {scores[1]} {match.b}</p>
          <h2>يتأهل {decidedWinner ?? match.winner ?? match.a}</h2>
          <button type="button" className="primary-btn" onClick={continueBracket}>متابعة البطولة</button>
        </section>
      )}

      {phase === 'champion' && (
        <section className="special-play-done tourney-champion">
          <img src="/syrian-golden-eagle.svg" alt="" />
          <p>بطل البطولة 🏆</p>
          <h2>{champion}</h2>
          <button type="button" className="primary-btn" onClick={onExit}>العودة إلى أنماط أخرى</button>
        </section>
      )}
    </main>
  )
}
