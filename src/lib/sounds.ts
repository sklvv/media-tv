/**
 * Короткие звуки интерфейса через Web Audio (без аудиофайлов).
 * AudioContext создаётся лениво при первом клике (user gesture).
 */
let ctx: AudioContext | null = null

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null
  if (!ctx) {
    const Ctor = window.AudioContext || (window as any).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  }
  if (ctx.state === "suspended") void ctx.resume()
  return ctx
}

/** Сухой щелчок кнопки корпуса. */
export function playClick() {
  const c = ac()
  if (!c) return
  const t = c.currentTime
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = "square"
  osc.frequency.setValueAtTime(180, t)
  osc.frequency.exponentialRampToValueAtTime(70, t + 0.04)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(0.12, t + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06)
  osc.connect(gain).connect(c.destination)
  osc.start(t)
  osc.stop(t + 0.07)
}

// ── Статический шум (VHS-помехи) ──
let noiseSrc: AudioBufferSourceNode | null = null
let noiseGain: GainNode | null = null

/** Запускает зацикленный белый шум на заданной громкости (0..100). */
export function startNoise(volume: number) {
  const c = ac()
  if (!c || noiseSrc) return
  const buffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
  const ch = buffer.getChannelData(0)
  for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1

  const src = c.createBufferSource()
  src.buffer = buffer
  src.loop = true

  const lp = c.createBiquadFilter()
  lp.type = "lowpass"
  lp.frequency.value = 4200

  const gain = c.createGain()
  gain.gain.value = (volume / 100) * 0.05 // тихо — фоновый шёпот помех

  src.connect(lp).connect(gain).connect(c.destination)
  src.start()
  noiseSrc = src
  noiseGain = gain
}

export function setNoiseVolume(volume: number) {
  if (noiseGain) noiseGain.gain.value = (volume / 100) * 0.05
}

export function stopNoise() {
  noiseSrc?.stop()
  noiseSrc?.disconnect()
  noiseGain?.disconnect()
  noiseSrc = null
  noiseGain = null
}

/** Тяжёлый «клац» тумблера питания. */
export function playPowerClick() {
  const c = ac()
  if (!c) return
  const t = c.currentTime
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = "square"
  osc.frequency.setValueAtTime(120, t)
  osc.frequency.exponentialRampToValueAtTime(40, t + 0.08)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(0.22, t + 0.005)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12)
  osc.connect(gain).connect(c.destination)
  osc.start(t)
  osc.stop(t + 0.13)
}
