const wipe = document.querySelector<HTMLElement>('#wipe')!
const game = document.querySelector<HTMLElement>('#game')!
const header = document.querySelector('header')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const coverMs = 280
const duration = 800
let frame = 0

export function cancelTransition() {
  cancelAnimationFrame(frame)
  wipe.getAnimations().forEach(animation => animation.cancel())
  wipe.classList.remove('preparing')
  game.inert = header.inert = false
}

// Only the outgoing screen is inert. The new controls work as soon as they appear.
export function transition(screen: 'setup' | 'play' | 'report', swap: () => void, complete?: () => void) {
  cancelTransition()
  if (reduced.matches) {
    swap()
    complete?.()
    return
  }

  game.inert = header.inert = true
  wipe.dataset.screen = screen
  wipe.classList.add('preparing')
  const sweep = wipe.animate([
    // The leading checker strip is already visible on the first frame.
    { transform: 'translateX(calc(-100% + 7dvh + 9vmin)) skewX(-7deg)' },
    { transform: 'translateX(0) skewX(-7deg)', offset: coverMs / duration },
    { transform: 'translateX(calc(100% + 18px)) skewX(-7deg)' },
  ], duration)
  sweep.pause()

  let previous: number | undefined
  let elapsed = 0
  let covered = false
  function advance(timestamp: number) {
    // Draw the fully covered frame before doing layout or changing the canvas.
    if (!covered && (elapsed === coverMs || reduced.matches)) {
      covered = true
      game.inert = header.inert = false
      swap()
      previous = timestamp
    }
    // Limit jumps after a stall, including the one caused by the swap itself.
    if (previous !== undefined) elapsed += Math.min(50, timestamp - previous)
    previous = timestamp
    if (!covered) elapsed = Math.min(elapsed, coverMs)
    if (elapsed >= duration || reduced.matches) {
      cancelTransition()
      complete?.()
      return
    }
    sweep.currentTime = elapsed
    frame = requestAnimationFrame(advance)
  }
  frame = requestAnimationFrame(advance)
}
