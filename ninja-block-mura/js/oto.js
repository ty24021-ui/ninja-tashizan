// 効果音。音声ファイルは使わず、その場で作る。まちがえたときの音は、いやな感じにならない短い音にする。
let context;

function tone(freq, length, type = "triangle", volume = 0.2, delay = 0, slideTo = null) {
  const at = context.currentTime + delay;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(context.destination);
  osc.start(at);
  osc.stop(at + length + 0.05);
}
const tune = (notes, step, length, delay = 0) =>
  notes.forEach((f, i) => tone(f, length, "triangle", 0.2, delay + i * step));

const SOUNDS = {
  tap: () => tone(700, 0.06, "sine", 0.14),
  hint: () => tune([523, 659], 0.12, 0.2),
  win: () => tune([1046, 1318, 1568], 0.09, 0.2),
  friend: () => tune([784, 988, 1175, 1568], 0.1, 0.25),
  throw: () => tone(900, 0.2, "sine", 0.1, 0, 2400),
  slash: () => tone(2400, 0.12, "sawtooth", 0.05, 0, 500),
  boom: () => { tone(140, 0.4, "square", 0.14, 0, 40); tone(320, 0.18, "sawtooth", 0.06, 0, 60); },
  fire: () => [0, 0.1, 0.2, 0.3].forEach((d) => tone(260, 0.16, "sawtooth", 0.05, d, 90)),
  ice: () => tune([1568, 2093, 2637], 0.08, 0.3),
  hurt: () => tone(330, 0.16, "triangle", 0.14, 0, 230),
  eat: () => { tone(300, 0.07, "square", 0.07); tone(340, 0.07, "square", 0.07, 0.12); tone(880, 0.2, "triangle", 0.15, 0.28); },
  boss: () => { tone(90, 0.3, "square", 0.12, 0, 60); tone(90, 0.3, "square", 0.12, 0.3, 60); },
  taiko: () => tone(150, 0.25, "sine", 0.3, 0, 70),
  hanabi: () => { tone(500, 0.2, "sine", 0.05, 0, 1200); tone(180, 0.3, "triangle", 0.12, 0.2, 60); },
  weapon: () => tune([523, 659, 784, 1046, 1318, 1568], 0.12, 0.4),
  put: () => tone(300, 0.09, "square", 0.08, 0, 190),
  back: () => tone(420, 0.1, "sine", 0.14, 0, 620),
  clear: () => tune([523, 659, 784, 1046], 0.14, 0.35),
};

export function play(name, on) {
  if (!on) return;
  try {
    context ??= new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === "suspended") context.resume();
    SOUNDS[name]();
  } catch {
    // 音が出せなくても、遊びは止めない。
  }
}
