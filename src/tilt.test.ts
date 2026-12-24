import { expect, test } from 'bun:test'
import { TiltGesture } from './tilt'

test('one card per tilt in either direction, even with rapid crossings of upright', () => {
  const tilt = new TiltGesture()

  expect(tilt.sample(140, 0, 0)).toBeUndefined()
  expect(tilt.sample(90, 0, 10)).toBeUndefined()
  expect(tilt.sample(140, 0, 130)).toBe(true)

  expect(tilt.sample(140, 0, 150)).toBeUndefined()
  expect(tilt.sample(90, 0, 170)).toBeUndefined()
  expect(tilt.sample(40, 0, 190)).toBeUndefined()
  expect(tilt.sample(90, 0, 400)).toBeUndefined()
  expect(tilt.sample(40, 0, 500)).toBeUndefined()

  expect(tilt.sample(90, 0, 510)).toBeUndefined()
  expect(tilt.sample(69, 0, 610)).toBeUndefined()
  expect(tilt.sample(40, 0, 640)).toBeUndefined()
  expect(tilt.sample(90, 0, 650)).toBeUndefined()
  expect(tilt.sample(40, 0, 770)).toBe(false)
  expect(tilt.sample(40, 0, 1300)).toBeUndefined()
})

test('resetting the orientation clears upright progress and keeps the cooldown', () => {
  const tilt = new TiltGesture()
  tilt.sample(0, 90, 0)
  expect(tilt.sample(0, 40, 120)).toBe(false)
  tilt.reset()
  tilt.sample(0, 90, 130)
  expect(tilt.sample(0, 40, 270)).toBeUndefined()
  tilt.sample(0, 90, 450)
  tilt.reset()
  expect(tilt.sample(0, 40, 600)).toBeUndefined()
})

test('ignores scans, accepts threshold angles and rearms at the neutral edge', () => {
  const tilt = new TiltGesture()
  tilt.sample(90, 0, 0)
  expect(tilt.sample(130, 0, 120)).toBeUndefined()
  expect(tilt.sample(46, 0, 200)).toBeUndefined()
  expect(tilt.sample(135, 0, 300)).toBe(true)
  tilt.sample(110, 0, 600)
  expect(tilt.sample(45, 0, 720)).toBe(false)
})

test('slowly raising the screen through the observed scan range leaves the card in play', () => {
  const tilt = new TiltGesture()
  for (let degrees = 0; degrees <= 40; degrees++) {
    expect(tilt.sample(90 - degrees, 0, degrees * 60)).toBeUndefined()
  }
  expect(tilt.sample(90, 0, 3000)).toBeUndefined()
  expect(tilt.sample(30, 0, 3150)).toBe(false)
})
