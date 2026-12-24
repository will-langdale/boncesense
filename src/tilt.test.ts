import { expect, test } from 'bun:test'
import { TiltGesture } from './tilt'

test('one card per tilt in either direction, even with rapid crossings of upright', () => {
  const tilt = new TiltGesture()

  expect(tilt.sample(140, 0, 0)).toBeUndefined()
  expect(tilt.sample(90, 0, 10)).toBeUndefined()
  tilt.sample(90, 0, 50)
  tilt.sample(110, 0, 90)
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
  tilt.sample(90, 0, 250)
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

test('slow drift down cannot score even with a late flick, but a fresh nod can', () => {
  const tilt = new TiltGesture()
  for (let i = 0; i <= 45; i++) {
    expect(tilt.sample(90 + i, 0, i * 20)).toBeUndefined()
  }
  expect(tilt.sample(160, 0, 920)).toBeUndefined()
  expect(tilt.sample(160, 0, 1300)).toBeUndefined()
  tilt.sample(90, 0, 1320)
  tilt.sample(90, 0, 1360)
  tilt.sample(110, 0, 1400)
  expect(tilt.sample(135, 0, 1440)).toBe(true)
})

test('slow upward motion still passes at 45 degrees', () => {
  const tilt = new TiltGesture()
  for (let i = 0; i < 45; i++) expect(tilt.sample(90 - i, 0, i * 20)).toBeUndefined()
  expect(tilt.sample(45, 0, 900)).toBe(false)
})

test('nod requires 150 degrees per second over at least 60 contiguous ms', () => {
  function nod(start: number, middle: number, end: number) {
    const tilt = new TiltGesture()
    tilt.sample(90, 0, 0)
    tilt.sample(start, 0, 200)
    tilt.sample(130, 0, 200 + middle)
    return tilt.sample(135, 0, 200 + end)
  }
  expect(nod(120, 50, 100)).toBe(true)
  expect(nod(121, 50, 100)).toBeUndefined()
  expect(nod(126, 30, 60)).toBe(true)
  expect(nod(110, 30, 59)).toBeUndefined()
  expect(nod(110, 51, 90)).toBeUndefined()
})
