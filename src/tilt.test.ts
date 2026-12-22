import { expect, test } from 'bun:test'
import { TiltGesture } from './tilt'

test('one card per tilt in either direction, even with rapid crossings of upright', () => {
  const tilt = new TiltGesture()

  expect(tilt.sample(125, 0, 0)).toBeUndefined()
  expect(tilt.sample(90, 0, 10)).toBeUndefined()
  expect(tilt.sample(125, 0, 130)).toBe(true)

  expect(tilt.sample(125, 0, 150)).toBeUndefined()
  expect(tilt.sample(90, 0, 170)).toBeUndefined()
  expect(tilt.sample(55, 0, 190)).toBeUndefined()
  expect(tilt.sample(90, 0, 400)).toBeUndefined()
  expect(tilt.sample(55, 0, 500)).toBeUndefined()

  expect(tilt.sample(90, 0, 510)).toBeUndefined()
  expect(tilt.sample(70, 0, 610)).toBeUndefined()
  expect(tilt.sample(55, 0, 640)).toBeUndefined()
  expect(tilt.sample(90, 0, 650)).toBeUndefined()
  expect(tilt.sample(55, 0, 770)).toBe(false)
  expect(tilt.sample(55, 0, 1300)).toBeUndefined()
})

test('resetting the orientation clears upright progress and keeps the cooldown', () => {
  const tilt = new TiltGesture()
  tilt.sample(0, 90, 0)
  expect(tilt.sample(0, 55, 120)).toBe(false)
  tilt.reset()
  tilt.sample(0, 90, 130)
  expect(tilt.sample(0, 55, 270)).toBeUndefined()
  tilt.sample(0, 90, 450)
  tilt.reset()
  expect(tilt.sample(0, 55, 600)).toBeUndefined()
})
