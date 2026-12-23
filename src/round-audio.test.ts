import { expect, test } from 'bun:test'
import { timerBeat } from './round-audio'

test('the first tick is five seconds into every round', () => {
  for (const seconds of [30, 60, 90, 120]) {
    expect(timerBeat(seconds * 1000 - 4999)).toBe(seconds)
    expect(timerBeat(seconds * 1000 - 5000)).toBe(seconds - 5)
  }
})

test('tick every five seconds, every second from ten, then twice a second from three', () => {
  const beats = []
  for (let ms = 30_000; ms > 0; ms -= 10) {
    if (timerBeat(ms) !== timerBeat(ms + 10) && ms < 30_000) beats.push(ms / 1000)
  }
  expect(beats).toEqual([25, 20, 15, 10, 9, 8, 7, 6, 5, 4, 3, 2.5, 2, 1.5, 1, .5])
})
