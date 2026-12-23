import Phaser from 'phaser'
import type { Mood } from './bonce'

const ink = 0x100c17
const pink = 0xff76ab
const lime = 0x98fa38

export function createBoard(scene: Phaser.Scene, answer: (correct: boolean) => void) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const metrics = document.createElement('canvas').getContext('2d')!
  const paper = scene.add.graphics()
  const frog = scene.add.image(480, 65, 'smug')
  const label = (size: number, display = false) => scene.add.text(480, 0, '', {
    fontFamily: display ? '"Luckiest Guy", sans-serif' : 'Nunito, sans-serif',
    fontStyle: display ? 'normal' : '1000', fontSize: size, color: '#160e25', align: 'center',
  }).setOrigin(.5)
  const status = label(32, true)
  const prompt = label(128).setLineSpacing(-12)
  const hint = label(28)
  const bubble = scene.add.graphics()
  const aside = label(28, true).setWordWrapWidth(255).setPosition(0, 3)
  const speech = scene.add.container(0, 0, [bubble, aside]).setAngle(-5).setVisible(false)
  let portrait = false
  let showButtons = false
  let mood: Mood = 'smug'
  let word = ''

  function spring(target: Phaser.GameObjects.Image | Phaser.GameObjects.Container) {
    scene.tweens.killTweensOf(target)
    if (reduced.matches) return
    const scale = target.scaleX
    target.setScale(scale * .82)
    scene.tweens.add({ targets: target, scale, duration: 320, ease: 'Back.Out' })
  }

  function react(next: Mood, line = '', force = false) {
    if (next === mood && aside.text === line && !force) return
    speech.setVisible(Boolean(line))
    aside.setText(line)
    if (line) {
      aside.setScale(Math.min(1, 178 / aside.width, 44 / aside.height))
      const w = aside.displayWidth / 2 + 13
      bubble.clear()
      for (const [pad, color] of [[5, ink], [0, 0xffed3c]]) {
        bubble.fillStyle(color).fillRoundedRect(-w - pad, -24 - pad, 2 * (w + pad), 48 + pad * 2, 9)
        bubble.fillTriangle(w - 19, 6 - pad, w + 17 + pad, 20 + pad, w - 22, 18 + pad)
      }
      spring(speech.setScale(portrait ? 1.28 : 1))
    }
    mood = next
    frog.setTexture(next).setDisplaySize(portrait ? 300 : 154, portrait ? 235 : 120)
    frog.setAngle(next === 'pass' ? 10 : next === 'streak' ? -12 : -4)
    spring(frog)
  }

  function card(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, color: number) {
    g.fillStyle(ink).fillRoundedRect(x - 5, y - 5, w + 10, h + 19, 17)
    g.fillStyle(color).fillRoundedRect(x, y, w, h, 12)
  }

  function button(x: number, color: number, correct: boolean) {
    const shape = scene.add.graphics()
    const caption = label(38, true).setPosition(0, 5)
    const group = scene.add.container(x, 462, [shape, caption])
    const zone = scene.add.zone(x, 462, 380, 84).setInteractive({ useHandCursor: true })
    zone.on('pointerup', () => {
      if (!showButtons) return
      spring(group.setScale(1))
      answer(correct)
    })
    return (finished: boolean) => {
      const y = portrait ? 875 : 462
      const height = portrait ? 148 : 84
      group.setVisible(showButtons).setY(y)
      if (!showButtons) {
        zone.disableInteractive()
        return
      }
      zone.setY(y).setSize(380, height).setInteractive({ useHandCursor: true })
      card(shape.clear(), -190, -height / 2, 380, height, color)
      // Keep the touch zone fixed while the button face springs back.
      shape.lineStyle(5, 0xffffff, .55).lineBetween(-159, -height / 2 + 9, 159, -height / 2 + 9)
      caption.setFontSize(portrait ? 51 : 38).setText(
        finished ? (correct ? 'Play again' : 'Change list') : (correct ? 'Got it' : 'Pass')
      )
    }
  }
  const left = button(274, pink, false)
  const right = button(686, lime, true)

  // Use the actual font metrics, including spaces and punctuation. Keep whole words
  // together and choose the largest scale that fits both dimensions.
  function fit(text: string) {
    word = text
    const width = 806
    const height = (portrait ? 316 : 143) + (showButtons ? 0 : portrait ? 150 : 82)
    // Search for the largest type that fits before rasterising the final lines.
    metrics.font = '1000 100px Nunito, sans-serif'
    const words = text.split(' ')
    const widths = words.map(part => metrics.measureText(part).width)
    const space = metrics.measureText(' ').width
    let lines = [text]
    let low = 1
    let high = height
    while (low <= high) {
      const size = Math.floor((low + high) / 2)
      const limit = width * 100 / size
      const candidate = [words[0]]
      let used = widths[0]
      for (let i = 1; i < words.length; i++) {
        if (used + space + widths[i] <= limit) {
          candidate[candidate.length - 1] += ' ' + words[i]
          used += space + widths[i]
        } else {
          candidate.push(words[i])
          used = widths[i]
        }
      }
      if (widths.some(w => w > limit) || size * candidate.length > height) {
        high = size - 1
      } else {
        lines = candidate
        low = size + 1
      }
    }
    prompt.setText(lines).setScale(Math.min(width / prompt.width, height / prompt.height))
    scene.game.canvas.setAttribute('aria-label', text)
  }

  function layout(tall: boolean, visible: boolean, finished: boolean) {
    portrait = tall
    showButtons = visible
    const top = tall ? 211 : 100
    const height = tall ? (visible ? 524 : 674) : (visible ? 277 : 359)
    card(paper.clear(), 42, top, 876, height, 0xfff5db)
    // A strip of chequered tape sits outside the prompt and timer lanes.
    for (const side of [-1, 1]) {
      paper.save().translateCanvas(480 + side * 416, top + 17).rotateCanvas(side * .62)
      for (let i = 0; i < 8; i++) {
        paper.fillStyle(i % 2 ? ink : 0xffffff).fillRect(i * 11 - 44, -11, 11, 11)
        paper.fillStyle(i % 2 ? 0xffffff : ink).fillRect(i * 11 - 44, 0, 11, 11)
      }
      paper.restore()
    }
    frog.setY(tall ? 123 : 62)
    speech.setPosition(tall ? 165 : 270, tall ? 123 : 54)
    react(mood, aside.text, true)
    status.setY(top + (tall ? 71 : 42)).setFontSize(tall ? 54 : 34)
    prompt.setY(top + height / 2 + 3)
    hint.setY(top + height - (tall ? 60 : 36)).setFontSize(tall ? 46 : 29)
    hint.setScale(Math.min(1, 810 / hint.width))
    left(finished)
    right(finished)
    if (word) fit(word)
  }

  function show(text: string, message: string, footer: string, urgent = false) {
    if (word !== text) fit(text)
    if (status.text !== message) status.setText(message).setColor(urgent ? '#bc164d' : '#6523bb')
    if (hint.text !== footer) {
      hint.setText(footer)
      hint.setScale(Math.min(1, 810 / hint.width))
    }
  }
  return { layout, show, react }
}
