// Signed degrees from vertical. Trigger angles are relative to rest.
// See research/tilt/findings.md for the replay and limitations.
export const tiltDefaults = {
  acceptAngleDeg: -45,
  minNodSpeedDegPerSec: 150, // 0 disables the speed requirement for historical replays.
  passAngleDeg: 45,
  restingAngleDeg: 0,
  neutralAngleDeg: 20,
  neutralDurationMs: 120,
  cooldownMs: 300,
} as const

export type TiltSettings = { [K in keyof typeof tiltDefaults]: number }
