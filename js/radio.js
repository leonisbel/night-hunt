// Original procedural vehicle radio. No samples, no copyrighted songs, no real artist names.
import { audio } from './audio.js';

export const STATIONS = [
  { id: 'bahia', name: 'Bahia Beat', style: 'reggaeton', bpm: 94 },
  { id: 'calle', name: 'Calle Menor', style: 'latin-trap', bpm: 86 },
  { id: 'sierra', name: 'Sierra Strings', style: 'corridos', bpm: 118 },
];

let on = false, station = 0, timer = 0, step = 0, gain = null;

function ctx() { audio.unlock(); return audio.ctx; }
function out() { return audio.master; }
function level() { return audio.muted ? 0.0001 : 0.22; }

function envGain(ac, t, peak, dur) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  return g;
}
function tone(ac, dest, t, freq, dur, type, peak) {
  const o = ac.createOscillator(), g = envGain(ac, t, peak, dur);
  o.type = type; o.frequency.setValueAtTime(freq, t);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
}
function noise(ac, dest, t, dur, peak, hp) {
  const n = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = envGain(ac, t, peak, dur);
  src.buffer = buf; f.type = 'highpass'; f.frequency.value = hp;
  src.connect(f); f.connect(g); g.connect(dest); src.start(t); src.stop(t + dur + 0.02);
}
function kick(ac, dest, t, peak) {
  const o = ac.createOscillator(), g = envGain(ac, t, peak, 0.18);
  o.type = 'sine'; o.frequency.setValueAtTime(148, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.16);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + 0.2);
}

function playStep(st, i, t) {
  const ac = ctx(); if (!ac || !gain) return;
  const dest = gain;
  if (st.style === 'reggaeton') {
    if (i % 4 === 0 || i % 8 === 3) kick(ac, dest, t, 0.55);
    if (i % 2 === 1) noise(ac, dest, t, 0.05, 0.16, 1800);
    if (i % 4 === 2) noise(ac, dest, t, 0.08, 0.22, 900);
    const bass = [55, 55, 65.4, 49];
    if (i % 2 === 0) tone(ac, dest, t, bass[(i / 2) % 4], 0.22, 'sawtooth', 0.12);
    if (i % 8 === 0) tone(ac, dest, t, 220, 0.18, 'square', 0.05);
    if (i % 8 === 4) tone(ac, dest, t, 261.6, 0.16, 'square', 0.045);
  } else if (st.style === 'latin-trap') {
    if (i % 8 === 0) kick(ac, dest, t, 0.62);
    if (i % 8 === 5) kick(ac, dest, t, 0.4);
    noise(ac, dest, t, 0.03, i % 2 ? 0.1 : 0.05, 5000);
    if (i % 4 === 2) noise(ac, dest, t, 0.07, 0.18, 1200);
    const bass = [41.2, 41.2, 49, 36.7];
    if (i % 4 === 0) tone(ac, dest, t, bass[(i / 4) % 4], 0.42, 'sine', 0.28);
    if (i % 8 === 3) tone(ac, dest, t, 311.1, 0.2, 'triangle', 0.05);
    if (i % 8 === 6) tone(ac, dest, t, 233.1, 0.22, 'triangle', 0.045);
  } else {
    if (i % 6 === 0) kick(ac, dest, t, 0.28);
    if (i % 3 === 1) noise(ac, dest, t, 0.04, 0.08, 2400);
    const bajo = [82.4, 98, 110, 123.5, 110, 98];
    tone(ac, dest, t, bajo[i % 6], 0.16, 'triangle', 0.11);
    if (i % 2 === 0) tone(ac, dest, t, bajo[i % 6] * 2, 0.12, 'sawtooth', 0.035);
    const lead = [329.6, 392, 440, 493.9, 440, 392, 349.2, 329.6];
    if (i % 2 === 0) tone(ac, dest, t, lead[(i / 2) % 8], 0.2, 'square', 0.04);
  }
}

function schedule() {
  if (!on) return;
  const ac = ctx(); if (!ac) return;
  const dest = out(); if (!dest) return;
  if (!gain) { gain = ac.createGain(); gain.gain.value = level(); gain.connect(dest); }
  else gain.gain.setTargetAtTime(level(), ac.currentTime, 0.04);
  const st = STATIONS[station];
  const stepDur = 60 / st.bpm / 2;
  playStep(st, step, ac.currentTime + 0.03);
  step = (step + 1) % 16;
  timer = setTimeout(schedule, stepDur * 1000);
}

export function radioState() { return { on, station, name: STATIONS[station].name, style: STATIONS[station].style }; }
export function setRadio(next) {
  on = !!next;
  if (!on) { clearTimeout(timer); timer = 0; if (gain) gain.gain.setTargetAtTime(0.0001, (ctx() || { currentTime: 0 }).currentTime, 0.05); return radioState(); }
  if (gain && ctx()) gain.gain.setTargetAtTime(level(), ctx().currentTime, 0.05);
  if (!timer) schedule();
  return radioState();
}
export function toggleRadio() { return setRadio(!on); }
export function cycleStation(dir = 1) {
  station = (station + dir + STATIONS.length) % STATIONS.length;
  step = 0;
  return radioState();
}
export function stopRadio() { setRadio(false); }
