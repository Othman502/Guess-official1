import { useMemo, useState } from 'react'
import { displayName, officials, photoUrl, pickAvoidingRecent, questionsFromOfficials, shuffle } from './game'
import { loadRecentOfficialIds } from './progress'
import { InfoTip } from './InfoTip'
import { playCorrect, playWrong } from './utils/sound'
import type { QuizQuestion } from './types'

type Phase = 'setup' | 'handoff' | 'play' | 'matchdone' | 'champion'

interface Match {
  a: string
  b: string
  winner?: string
  scoreA?: number
  scoreB?: number
  bye?: boolean
}

interface Eliminated {
  name: string
  round: number
  score: number
}

function defaultName(index: number): string {
  return `لاعب ${index + 1}`
}

function openingRound(names: string[]): Match[] {
  const first: Match[] = []
  for (let i = 0; i < names.length; i += 2) {
    if (i + 1 < names.length) first.push({ a: names[i], b: names[i + 1] })
    else first.push({ a: names[i], b: '', winner: names[i], bye: true, scoreA: 0, scoreB: 0 })
  }
  return first
}

function stageLabel(playersLeft: number): string {
  if (playersLeft <= 2) return 'النهائي'
  if (playersLeft <= 4) return 'نصف النهائي'
  return 'ربع النهائي'
}

function playersInRound(round: Match[]): number {
  return round.reduce((count, match) => count + (match.bye ? 1 : 2), 0)
}

export function TournamentScreen({
  onExit,
  onCorrect,
}: {
  onExit: () => void
  onCorrect: () => void
}) {
  const [size, setSize] = useState(2)
  const [names, setNames] = useState<string[]>([defaultName(0), defaultName(1)])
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
  const [eliminated, setEliminated] = useState<Eliminated[]>([])

  const match = rounds[roundIndex]?.[matchIndex]
  const currentPlayer = match ? (turn === 0 ? match.a : match.b) : ''
  const question = questions[qIndex]
  const champion = championName ?? rounds.at(-1)?.[0]?.winner

  const roundLabel = useMemo(() => {
    const round = rounds[roundIndex]
    if (!round) return ''
    return stageLabel(playersInRound(round))
  }, [roundIndex, rounds])

  const standings = useMemo(() => {
    if (!champion) return []
    const rest = [...eliminated].sort((left, right) => right.round - left.round || right.score - left.score)
    return [champion, ...rest.map((item) => item.name)]
  }, [champion, eliminated])

  function resize(next: number) {
    const clamped = Math.max(2, Math.min(8, next))
    setSize(clamped)
    setNames(Array.from({ length: clamped }, (_, index) => names[index] || defaultName(index)))
  }

  function start() {
    const clean = names.map((name, index) => name.trim() || defaultName(index))
    setNames(clean)
    const first = openingRound(shuffle(clean))
    setRounds([first])
    setRoundIndex(0)
    setMatchIndex(0)
    setTurn(0)
    setScores([0, 0])
    setDecidedWinner(null)
    setChampionName(null)
    setEliminated([])
    if (first[0]?.bye) {
      setPhase('matchdone')
      setDecidedWinner(first[0].a)
    } else {
      setPhase('handoff')
    }
  }

  function beginTurn() {
    setQuestions(questionsFromOfficials(pickAvoidingRecent(officials, 5, loadRecentOfficialIds()), 'name'))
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
    const loser = resolved === match?.a ? match?.b : match?.a
    setDecidedWinner(resolved)
    if (loser) {
      setEliminated((prev) => [...prev, { name: loser, round: roundIndex, score: resolved === match?.a ? nextScores[1] : nextScores[0] }])
    }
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
      const nextMatch = settled[matchIndex + 1]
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
        return copy
      })
      setMatchIndex((prev) => prev + 1)
      setTurn(0)
      setScores([0, 0])
      if (nextMatch?.bye) {
        setDecidedWinner(nextMatch.a)
        setPhase('matchdone')
      } else {
        setDecidedWinner(null)
        setPhase('handoff')
      }
      return
    }
    const winners = settled.map((item) => item.winner).filter((item): item is string => Boolean(item))
    if (winners.length <= 1) {
      setChampionName(winners[0] ?? decidedWinner)
      setPhase('champion')
      return
    }
    const nextRound = openingRound(winners)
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
    if (nextRound[0]?.bye) {
      setDecidedWinner(nextRound[0].a)
      setPhase('matchdone')
    } else {
      setDecidedWinner(null)
      setPhase('handoff')
    }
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
          <div className="tourney-count">
            <span className="info-inline">
              عدد اللاعبين
              <InfoTip text="اختر من لاعبين إلى 8. كل مباراة 5 أسئلة لكل لاعب، والأعلى نقاطاً يتأهل. عند التعادل يُختار المتأهل عشوائياً. إذا كان العدد فردياً في دور ما، يتأهل لاعب مباشرة بلا مباراة. تظهر النتيجة النهائية بترتيب الإقصاء." />
            </span>
            <div className="tourney-stepper">
              <button type="button" onClick={() => resize(size - 1)} disabled={size <= 2} aria-label="إنقاص اللاعبين">−</button>
              <strong>{size}</strong>
              <button type="button" onClick={() => resize(size + 1)} disabled={size >= 8} aria-label="زيادة اللاعبين">+</button>
            </div>
          </div>
          {names.map((name, index) => (
            <input
              key={index}
              value={name}
              maxLength={18}
              placeholder={defaultName(index)}
              aria-label={`اسم ${defaultName(index)}`}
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
              <span>{item.bye ? `${item.a} · تأهل مباشر` : `${item.a} × ${item.b}`}</span>
              <span>{item.winner ? `تأهل ${item.winner}` : index === matchIndex ? 'الآن' : 'لاحقاً'}</span>
            </li>
          ))}
        </ol>
      )}

      {phase === 'handoff' && match && !match.bye && (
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
                  {displayName(option)}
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
          {match.bye ? (
            <>
              <p>العدد فردي في هذا الدور</p>
              <h2>يتأهل {decidedWinner ?? match.a} مباشرة</h2>
            </>
          ) : (
            <>
              <p>{match.a} {scores[0]} — {scores[1]} {match.b}</p>
              <h2>يتأهل {decidedWinner ?? match.winner ?? match.a}</h2>
            </>
          )}
          <button type="button" className="primary-btn" onClick={continueBracket}>متابعة البطولة</button>
        </section>
      )}

      {phase === 'champion' && (
        <section className="special-play-done tourney-champion">
          <img src="/syrian-golden-eagle.svg" alt="" />
          <p>بطل البطولة</p>
          <h2>{champion}</h2>
          <ol className="tourney-standings" aria-label="الترتيب النهائي">
            {standings.map((name, index) => (
              <li key={`${name}-${index}`}>
                <span>{index + 1}</span>
                <strong>{name}</strong>
              </li>
            ))}
          </ol>
          <button type="button" className="primary-btn" onClick={onExit}>العودة إلى أنماط أخرى</button>
        </section>
      )}
    </main>
  )
}
