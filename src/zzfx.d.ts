declare module 'zzfx' {
  export const ZZFX: {
    audioContext: AudioContext
    buildSamples(...parameters: number[]): number[]
    playSamples(channels: number[][]): AudioBufferSourceNode
  }
}
