import Phaser from 'phaser'
import { recordBest } from './score'

const words = ['Penguin', 'Tornado', 'Popcorn', 'Mermaid', 'Volcano', 'Pirate', 'Robot', 'Rainbow']

class Round extends Phaser.Scene {
  create() {
    const deck = Phaser.Utils.Array.Shuffle([...words])
    const ink = '#211949'
    const paper = '#fff7e6'
    const label = (x: number, y: number, value: string, size: number, color = ink) =>
      this.add.text(x, y, value, {
        fontFamily: 'Arial, sans-serif', fontStyle: 'bold', fontSize: size, color
      }).setOrigin(0.5)

    label(480, 65, '✦   BONCESENSE   ✦', 32, '#c9baff')
    const board = this.add.graphics()
    board.fillStyle(0x8672ed).fillRoundedRect(84, 123, 792, 266, 36)
    board.fillStyle(0xfff7e6).fillRoundedRect(84, 112, 792, 266, 36)
    const status = label(480, 163, '', 24, '#674bc8')
    const prompt = label(480, 247, '', 82)
    const hint = label(480, 332, 'Hold the screen facing your teammates', 24)
    let score = 0
    let best = 0

    function advance(correct: boolean) {
      if (!deck.length) {
        if (!correct) return
        deck.push(...Phaser.Utils.Array.Shuffle([...words]))
        score = 0
      } else {
        if (correct) score++
        deck.pop()
      }
      best = Math.max(best, score)
      try {
        best = recordBest(best, localStorage)
      } catch {
        // Storage may be blocked. Keep the session record in memory.
      }
      render()
    }

    const button = (x: number, color: number, text: string, correct: boolean) => {
      board.fillStyle(color).fillRoundedRect(x - 190, 420, 380, 84, 26)
      this.add.zone(x, 462, 380, 84).setInteractive({ useHandCursor: true })
        .on('pointerdown', () => advance(correct))
      return label(x, 462, text, 30)
    }
    const pass = button(274, 0xffa897, '←   Pass', false)
    const got = button(686, 0xbdf683, 'Got it   →', true)
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      if (event.repeat) return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') advance(event.key === 'ArrowRight')
    })

    function render() {
      const playing = deck.length > 0
      status.setText(playing ? 'CARD  ' + (words.length - deck.length + 1) + ' / ' + words.length : 'ROUND COMPLETE')
      prompt.setText(deck.at(-1) ?? score + ' / ' + words.length)
      if (!playing) hint.setText('Personal best  •  ' + best)
      else if (deck.length < words.length) hint.setText('Score  ' + score + '     •     Best  ' + best)
      else hint.setText('Hold the screen facing your teammates')
      pass.setText(playing ? '←   Pass' : 'Final score  ' + score)
      got.setText(playing ? 'Got it   →' : 'Play again')
    }
    render()
  }
}

new Phaser.Game({
  type: Phaser.CANVAS, parent: 'game', width: 960, height: 540,
  backgroundColor: '#211949', scene: Round,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }
})
