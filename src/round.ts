export const defaultRoundSeconds = 60

export class GuessingRound {
  private deck: string[]
  private readonly deadline: number
  private points = 0

  constructor(private readonly shuffleDeck: () => string[], now: number, durationSeconds = defaultRoundSeconds) {
    this.deck = shuffleDeck()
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

  answer(correct: boolean, now: number) {
    if (now >= this.deadline) return
    if (correct) this.points++

    const previousWord = this.deck.pop()
    if (this.deck.length === 0) {
      this.deck = this.shuffleDeck()
      const next = this.deck.length - 1
      if (next > 0 && this.deck[next] === previousWord) {
        this.deck[next] = this.deck[0]
        this.deck[0] = previousWord
      }
    }
  }
}
