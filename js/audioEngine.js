/**
 * Zero-dependency Web Audio API polyphonic music box & sound-effects synthesizer.
 * Works offline and on GitHub Pages without external audio files.
 */

const NOTE_FREQ = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5,
};

const TRACKS = {
  birthday: {
    tempoMs: 360,
    notes: [
      ['D4', 0.75], ['D4', 0.25], ['E4', 1], ['D4', 1], ['G4', 1], ['Fs5', 2],
      ['D4', 0.75], ['D4', 0.25], ['E4', 1], ['D4', 1], ['A4', 1], ['G4', 2],
      ['D4', 0.75], ['D4', 0.25], ['D5', 1], ['B4', 1], ['G4', 1], ['E4', 1], ['D4', 1.5],
      ['C5', 0.75], ['C5', 0.25], ['B4', 1], ['G4', 1], ['A4', 1], ['G4', 2.2],
    ],
  },
  september: {
    tempoMs: 420,
    notes: [
      ['E5', 1], ['D5', 1], ['B4', 1], ['G4', 1.5], ['A4', 0.5], ['B4', 2],
      ['D5', 1], ['E5', 1], ['G5', 1.5], ['E5', 0.5], ['D5', 2],
      ['B4', 1], ['A4', 1], ['G4', 1], ['E4', 1.5], ['G4', 0.5], ['A4', 2],
      ['B4', 1], ['D5', 1], ['E5', 1.5], ['D5', 0.5], ['G4', 2.5],
    ],
  },
  starlight: {
    tempoMs: 380,
    notes: [
      ['C5', 1], ['E5', 1], ['G5', 1], ['A5', 1.5], ['G5', 0.5], ['E5', 1],
      ['D5', 1], ['F5', 1], ['A5', 1], ['G5', 2], ['E5', 1],
      ['C5', 1], ['D5', 1], ['E5', 1], ['G5', 1.5], ['E5', 0.5], ['D5', 1],
      ['E5', 1], ['D5', 1], ['C5', 2.5], ['G4', 0.5],
    ],
  },
};

export class KeepsakeAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.isPlayingTrack = false;
    this.currentTrack = 'birthday';
    this.timerId = null;
    this.stepIndex = 0;
    this.onNoteCallback = null;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (this.enabled) {
      this.ensureContext();
    } else {
      this.stopTrack();
    }
  }

  playTone(freq, duration = 0.65, volume = 0.1, type = 'sine', delay = 0) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !freq) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    // Music-box bell harmonic
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.exponentialRampToValueAtTime(volume * 0.22, now + 0.012);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.45);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration + 0.05);
  }

  playLightSwitchChime() {
    if (!this.enabled) return;
    [NOTE_FREQ.G4, NOTE_FREQ.B4, NOTE_FREQ.D5, NOTE_FREQ.G5].forEach((f, i) => {
      this.playTone(f, 0.9, 0.08, 'sine', i * 0.09);
    });
  }

  playCandlePuff() {
    if (!this.enabled) return;
    this.playTone(NOTE_FREQ.E5, 0.35, 0.07, 'sine', 0);
    this.playTone(NOTE_FREQ.G5, 0.45, 0.05, 'triangle', 0.07);
  }

  playGiftSparkle() {
    if (!this.enabled) return;
    [NOTE_FREQ.C5, NOTE_FREQ.E5, NOTE_FREQ.G5, NOTE_FREQ.B5, NOTE_FREQ.C6].forEach((f, i) => {
      this.playTone(f, 0.7, 0.075, 'sine', i * 0.065);
    });
  }

  playStarPing(starIndex = 0) {
    if (!this.enabled) return;
    const scale = [
      NOTE_FREQ.C5, NOTE_FREQ.D5, NOTE_FREQ.E5, NOTE_FREQ.G5,
      NOTE_FREQ.A5, NOTE_FREQ.B5, NOTE_FREQ.C6, NOTE_FREQ.G5, NOTE_FREQ.C6,
    ];
    const freq = scale[starIndex % scale.length];
    this.playTone(freq, 0.95, 0.085, 'sine', 0);
  }

  playLanternRelease() {
    if (!this.enabled) return;
    this.playTone(NOTE_FREQ.D5, 1.1, 0.07, 'sine', 0);
    this.playTone(NOTE_FREQ.A5, 1.3, 0.06, 'sine', 0.14);
  }

  selectTrack(trackId) {
    if (!TRACKS[trackId]) return;
    const wasPlaying = this.isPlayingTrack;
    this.stopTrack();
    this.currentTrack = trackId;
    this.stepIndex = 0;
    if (wasPlaying && this.enabled) {
      this.startTrack(this.onNoteCallback);
    }
  }

  startTrack(onNoteCallback) {
    this.onNoteCallback = onNoteCallback || this.onNoteCallback;
    this.enabled = true;
    this.ensureContext();
    this.stopTrack();
    this.isPlayingTrack = true;
    this.stepIndex = 0;

    const scheduleNext = () => {
      if (!this.isPlayingTrack || !this.enabled) return;
      const track = TRACKS[this.currentTrack] || TRACKS.birthday;
      const [noteName, beats] = track.notes[this.stepIndex % track.notes.length];
      const freq = NOTE_FREQ[noteName] || NOTE_FREQ.G4;
      const durSec = Math.max(0.45, (beats * track.tempoMs) / 1000 * 1.45);
      this.playTone(freq, durSec, 0.085, 'sine', 0);
      if (this.onNoteCallback) {
        this.onNoteCallback(freq, this.stepIndex % track.notes.length);
      }
      this.stepIndex = (this.stepIndex + 1) % track.notes.length;
      this.timerId = window.setTimeout(scheduleNext, beats * track.tempoMs);
    };

    scheduleNext();
  }

  stopTrack() {
    this.isPlayingTrack = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }
}
