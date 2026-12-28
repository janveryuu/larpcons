/** Small sounds made on the spot, so there is nothing to download. Silent until someone turns them on. */
let audio: AudioContext | undefined
let on = false

export function setSound(value: boolean): void {
  on = value
  if (on) {
    audio ??= new AudioContext()
    void audio.resume()
  }
}

function tone(from: number, to: number, length: number, volume: number, type: OscillatorType = "sine", wait = 0): void {
  if (!on || !audio) return
  const start = audio.currentTime + wait
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(from, start)
  osc.frequency.exponentialRampToValueAtTime(to, start + length)
  gain.gain.setValueAtTime(volume, start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  osc.connect(gain).connect(audio.destination)
  osc.start(start)
  osc.stop(start + length)
}

export const keySound = (): void => {
  tone(190, 70, 0.07, 0.22)
  tone(2400, 900, 0.018, 0.05, "square")
}
export const slotSound = (): void => {
  tone(130, 45, 0.14, 0.4)
  tone(900, 300, 0.03, 0.05, "square")
}
/** Each collection starts on its own note. */
export const bootSound = (index: number): void => {
  const note = 262 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][index]! / 12)
  tone(note, note, 0.12, 0.08, "triangle", 0.05)
  tone(note * 1.5, note * 1.5, 0.3, 0.08, "triangle", 0.15)
}
