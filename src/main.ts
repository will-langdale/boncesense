import Phaser from 'phaser'
import { GuessingRound } from './round'
import { recordBest } from './score'

const words = ['Penguin', 'Tornado', 'Popcorn', 'Mermaid', 'Volcano', 'Pirate', 'Robot', 'Rainbow']

class Round extends Phaser.Scene {
  private refreshRound?: () => void

  update() {
    this.refreshRound?.()
  }

  create() {
    const ink = '#211949'
    const paper = '#fff7e6'
    const label = (x: number, y: number, value: string, size: number, color = ink) =>
      this.add.text(x, y, value, {
        fontFamily: 'Arial, sans-serif', fontStyle: 'bold', fontSize: size, color
      }).setOrigin(0.5)

    label(480, 65, '🐸 Boncesense', 32, '#c9baff')
    const board = this.add.graphics()
    board.fillStyle(0x8672ed).fillRoundedRect(84, 123, 792, 266, 36)
    board.fillStyle(0xfff7e6).fillRoundedRect(84, 112, 792, 266, 36)
    const status = label(480, 163, '', 24, '#674bc8')
    const prompt = label(480, 247, '', 82)
    const hint = label(480, 332, 'Hold the screen facing your teammates', 24)
    let best = 0
    let round: GuessingRound
    let finished = false

    function saveBest(score: number) {
      best = Math.max(best, score)
      try {
        best = recordBest(best, localStorage)
      } catch {
        // Storage may be blocked. Keep the session record in memory.
      }
    }

    function advance(correct: boolean) {
      if (finished) {
        if (correct) startRound()
        return
      }

      const now = performance.now()
      round.answer(correct, now)
      render(now)
    }

    const button = (x: number, color: number, text: string, correct: boolean) => {
      board.fillStyle(color).fillRoundedRect(x - 190, 420, 380, 84, 26)
      this.add.zone(x, 462, 380, 84).setInteractive({ useHandCursor: true })
        .on('pointerdown', () => advance(correct))
      return label(x, 462, text, 30)
    }
    const pass = button(274, 0xffa897, '←   Pass', false)
    const got = button(686, 0xbdf683, 'Got it   →', true)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') advance(event.key === 'ArrowRight')
    }
    this.input.keyboard?.on('keydown', onKeyDown)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard?.off('keydown', onKeyDown)
      this.refreshRound = undefined
    })

    function startRound() {
      const now = performance.now()
      round = new GuessingRound(() => Phaser.Utils.Array.Shuffle([...words]), now)
      finished = false
      pass.setText('←   Pass')
      got.setText('Got it   →')
      render(now)
    }

    function render(now: number) {
      const seconds = round.secondsRemaining(now)
      if (seconds === 0) {
        finished = true
        saveBest(round.score)
        status.setText('ROUND COMPLETE  •  0s')
        prompt.setText(String(round.score))
        hint.setText('Personal best  •  ' + best)
        pass.setText('Final score  ' + round.score)
        got.setText('Play again')
        return
      }

      status.setText('TIME LEFT  ' + seconds + 's')
      prompt.setText(round.word)
      hint.setText('Score  ' + round.score + '     •     Best  ' + best)
    }

    saveBest(0)
    startRound()
    this.refreshRound = () => {
      if (!finished) render(performance.now())
    }
  }
}

new Phaser.Game({
  type: Phaser.CANVAS, parent: 'game', width: 960, height: 540,
  backgroundColor: '#211949', scene: Round,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }
})
