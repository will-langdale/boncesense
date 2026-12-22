export const defaultRoundSeconds = 60

export class GuessingRound {
  private deck: string[]
  private deadline: number
  private points = 0

  constructor(private readonly shuffleDeck: () => string[], now: number, durationSeconds = defaultRoundSeconds, previousWord?: string) {
    this.deck = this.deal(previousWord)
    this.deadline = now + durationSeconds * 1000
  }

  get word() {
    return this.deck[this.deck.length - 1]
  }

  get score() {
    return this.points
  }

  secondsRemaining(now: number) {
    return Math.ceil(this.millisecondsRemaining(now) / 1000)
  }

  millisecondsRemaining(now: number) {
    return Math.max(0, this.deadline - now)
  }

  extend(milliseconds: number) {
    this.deadline += milliseconds
  }

  answer(correct: boolean, now: number) {
    if (now >= this.deadline) return
    if (correct) this.points++

    const previousWord = this.deck.pop()
    if (this.deck.length === 0) this.deck = this.deal(previousWord)
  }

  private deal(previousWord?: string) {
    const deck = this.shuffleDeck()
    const next = deck.length - 1
    if (next > 0 && deck[next] === previousWord) {
      deck[next] = deck[0]
      deck[0] = previousWord
    }
    return deck
  }
}
