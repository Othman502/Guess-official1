export type CategoryId =
  | 'presidency'
  | 'ministers'
  | 'governors'
  | 'military_security'
  | 'authorities_banks'
  | 'state_companies'
  | 'diplomacy'
  | 'judiciary_assembly'

export type GameMode = 'name' | 'role' | 'type'
export type RoundLength = number
export type Screen = 'home' | 'quiz' | 'results' | 'handoff' | 'versus' | 'odd' | 'map' | 'status' | 'tourney' | 'custom' | 'body' | 'favoritesEmpty' | 'structure' | 'whoami' | 'order' | 'bigscreen' | 'album'
export type Gender = 'male' | 'female'
export type PlayKind = 'standard' | 'daily' | 'survival' | 'mistakes' | 'friend' | 'blitz' | 'versus' | 'truefalse' | 'lives' | 'custom' | 'favorites'

export interface FriendChallenge {
  ids: string[]
  mode: GameMode
  rapidChallenge: boolean
  score: number
  total: number
}

export interface Official {
  id: string
  name: string
  nameEn: string
  title: string
  category: CategoryId
  categoryLabel: string
  hint: string
  photo: string
  source: string
  gender: Gender
  isFormer: boolean
  governorate?: string
  aliases?: string[]
  addedAt?: string | null
}

export interface QuizQuestion {
  official: Official
  options: Official[]
  prompt: string
  claim?: {
    name: string
    title: string
    isTrue: boolean
  }
}

export interface AnswerRecord {
  official: Official
  selectedId: string | null
  correct: boolean
  timedOut: boolean
  skipped: boolean
  usedHint: boolean
  responseMs: number | null
  blurBonus: number
}

export interface GameConfig {
  mode: GameMode
  category: CategoryId | 'all'
  roundLength: RoundLength
  excludedCategories: CategoryId[]
  rapidChallenge: boolean
  currentOnly: boolean
  playKind: PlayKind
  dailyDate: string | null
  friend: FriendChallenge | null
  blitzSeconds: 60 | null
  customCategories: CategoryId[]
}

export interface BestScore {
  score: number
  total: number
  accuracy: number
  mode: GameMode
  categoryLabel: string
}

export interface RankBadge {
  min: number
  title: string
  emoji: string
}
