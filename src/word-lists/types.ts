import type { ClueMode, DeckId, TopicId } from './decks.ts'

export const difficulties = ['Easy', 'Medium', 'Hard'] as const
export type Difficulty = typeof difficulties[number]

export type DeckContent = {
  name: string
  words: Record<Difficulty, readonly string[]>
  instruction?: string
}

type PerformanceMode = Exclude<ClueMode, 'describe'>

export type LocaleContent = {
  difficultyLabels: Record<Difficulty, string>
  topicLabels: Record<TopicId, string>
  modeLabels: Record<PerformanceMode, string>
  modeInstructions: Record<PerformanceMode, string>
  decks: Partial<Record<DeckId, DeckContent>>
}
