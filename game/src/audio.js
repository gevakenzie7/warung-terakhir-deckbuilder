// Tiny original WebAudio sounds: kettle clicks, wok sizzles, coin clinks.
// No files, no network — just oscillators shaped like a night warung.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.08, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  playCard() { tone(520, 0.09, "triangle", 0.06, 780); },
  hit() { tone(160, 0.14, "square", 0.07, 70); tone(90, 0.18, "sine", 0.1, 50); },
  block() { tone(300, 0.1, "triangle", 0.07, 240); },
  heal() { tone(523, 0.16, "sine", 0.06); tone(784, 0.2, "sine", 0.06, null, 0.09); },
  coin() { tone(1320, 0.07, "square", 0.04); tone(1760, 0.12, "square", 0.04, null, 0.06); },
  hurt() { tone(220, 0.2, "sawtooth", 0.06, 110); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, "triangle", 0.07, null, i * 0.11)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, "triangle", 0.07, null, i * 0.16)); },
  turn() { tone(392, 0.08, "sine", 0.05, 523); },
};
