// A soft plucked-string bed in a five-note scale, generated here, so there is no licence to clear on any platform.
import { writeFileSync } from 'node:fs';
export function music(file, secs, seed = 7) {
  const R = 44100, n = Math.ceil(secs * R), out = new Float32Array(n);
  let s = seed; const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const pluck = (at, f, vol, len) => { // Karplus-Strong string
    const N = Math.round(R / f), b = new Float32Array(N); let last = 0; for (let i = 0; i < N; i++) { last = last * 0.55 + (rnd() * 2 - 1) * 0.45; b[i] = last; }
    const a = Math.round(at * R), m = Math.min(n - a, Math.round(len * R)); for (let i = 0; i < m; i++) { const j = i % N, v = b[j]; b[j] = (v + b[(j + 1) % N]) * 0.4985; out[a + i] += v * vol; }
  };
  const scale = [0, 2, 4, 7, 9, 12, 14, 16], root = 196, beat = 60 / 84, hz = (k) => root * 2 ** (k / 12); let at = 0, bar = 0, idx = 3;
  while (at < secs - 0.5) {
    pluck(at, hz([0, -3, -5, 0][bar % 4]) / 2, 0.5, 3);
    for (let k = 0; k < 8; k++) { if (k && rnd() < 0.3) continue; idx = Math.max(0, Math.min(7, idx + Math.round(rnd() * 4 - 2))); pluck(at + (k * beat) / 2, hz(scale[idx]), 0.32 + rnd() * 0.12, 2.2); }
    at += beat * 4; bar++;
  }
  const pcm = Buffer.alloc(44 + n * 2); pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + n * 2, 4); pcm.write('WAVEfmt ', 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(R, 24); pcm.writeUInt32LE(R * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(n * 2, 40);
  const d1 = Math.round(0.23 * R); for (let i = d1; i < n; i++) out[i] += out[i - d1] * 0.22;
  let peak = 0; for (const v of out) peak = Math.max(peak, Math.abs(v));
  for (let i = 0; i < n; i++) { const fade = Math.min(1, i / (0.05 * R), (n - i) / (1.2 * R)); pcm.writeInt16LE(Math.round((out[i] / peak) * 0.75 * fade * 32767), 44 + i * 2); }
  writeFileSync(file, pcm);
}
