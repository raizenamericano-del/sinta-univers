'use client';

/**
 * Universe Audio Engine
 * ---------------------
 * Seluruh musik dan sound effect dibuat secara prosedural dengan Web Audio API.
 * Tidak ada file audio eksternal, jadi tidak ada aset pihak ketiga yang dipakai.
 *
 * - "musik" = pad ambient + arpeggio lonceng + drone rendah + angin luar angkasa
 * - "sfx"   = sparkle, heartbeat, shooting star, portal, fanfare, dll.
 */

export type SfxName =
  | 'sparkle'
  | 'click'
  | 'heartbeat'
  | 'whoosh'
  | 'portal'
  | 'fanfare'
  | 'wish'
  | 'error'
  | 'chime'
  | 'pop'
  | 'unlock';

const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

type Chord = { notes: number[]; dur: number };

const PROGRESSION: Chord[] = [
  { notes: [50, 57, 62, 66, 69], dur: 9 }, // Dmaj9
  { notes: [47, 54, 59, 62, 66], dur: 9 }, // Bm9
  { notes: [43, 50, 55, 59, 62], dur: 9 }, // Gmaj9
  { notes: [45, 52, 57, 61, 64], dur: 9 } // Aadd9
];

const PENTATONIC = [74, 76, 78, 81, 83, 86, 88];

class UniverseAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private reverb: ConvolverNode | null = null;
  private reverbSend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private loopTimer: number | null = null;
  private chordIndex = 0;
  private nextChordTime = 0;
  private nextBellTime = 0;
  private musicOn = false;

  private _volume = 0.7;
  private _muted = false;

  get ready() {
    return this.ctx !== null;
  }
  get playing() {
    return this.musicOn;
  }
  get volume() {
    return this._volume;
  }
  get muted() {
    return this._muted;
  }

  /* ------------------------------------------------------------ graph setup */
  private build(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.ctx) return this.ctx;

    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;

    const ctx = new Ctor();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = this._muted ? 0 : this._volume;
    master.connect(ctx.destination);
    this.master = master;

    const musicBus = ctx.createGain();
    musicBus.gain.value = 0.0001;
    musicBus.connect(master);
    this.musicBus = musicBus;

    const sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.85;
    sfxBus.connect(master);
    this.sfxBus = sfxBus;

    // reverb from generated impulse response
    const convolver = ctx.createConvolver();
    convolver.buffer = this.makeImpulse(ctx, 3.4, 2.6);
    const reverbSend = ctx.createGain();
    reverbSend.gain.value = 0.5;
    reverbSend.connect(convolver);
    convolver.connect(master);
    this.reverb = convolver;
    this.reverbSend = reverbSend;

    this.noiseBuffer = this.makeNoise(ctx, 2);
    return ctx;
  }

  private makeImpulse(ctx: AudioContext, seconds: number, decay: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const buffer = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay);
      }
    }
    return buffer;
  }

  private makeNoise(ctx: AudioContext, seconds: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const buffer = ctx.createBuffer(1, length, rate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  /** Panggil dari gesture user pertama. */
  async unlock(): Promise<void> {
    const ctx = this.build();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        /* ignore */
      }
    }
  }

  setVolume(v: number) {
    this._volume = Math.min(1, Math.max(0, v));
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(
        this._muted ? 0 : this._volume,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  setMuted(m: boolean) {
    this._muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : this._volume, this.ctx.currentTime, 0.12);
    }
  }

  /* ------------------------------------------------------------------ music */
  async startMusic(): Promise<void> {
    const ctx = this.build();
    if (!ctx) return;
    await this.unlock();
    if (this.musicOn) return;
    this.musicOn = true;
    if (this.musicBus && ctx) {
      this.musicBus.gain.cancelScheduledValues(ctx.currentTime);
      this.musicBus.gain.setValueAtTime(Math.max(0.0001, this.musicBus.gain.value), ctx.currentTime);
      this.musicBus.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + 2.5);
    }
    this.startDrone();
    this.startWind();
    this.nextChordTime = ctx.currentTime + 0.4;
    this.nextBellTime = ctx.currentTime + 2.2;
    this.chordIndex = 0;
    this.schedulePad(true);

    if (this.loopTimer === null) {
      this.loopTimer = window.setInterval(() => this.tick(), 400);
    }
  }

  stopMusic(): void {
    const ctx = this.ctx;
    this.musicOn = false;
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (ctx && this.musicBus) {
      this.musicBus.gain.cancelScheduledValues(ctx.currentTime);
      this.musicBus.gain.setValueAtTime(Math.max(0.0001, this.musicBus.gain.value), ctx.currentTime);
      this.musicBus.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.6);
    }
  }

  toggleMusic(): boolean {
    if (this.musicOn) this.stopMusic();
    else void this.startMusic();
    return this.musicOn;
  }

  private tick() {
    const ctx = this.ctx;
    if (!ctx || !this.musicOn) return;
    if (ctx.state === 'suspended') return;
    const horizon = ctx.currentTime + 2;

    while (this.nextChordTime < horizon) {
      this.schedulePad(false);
    }
    while (this.nextBellTime < horizon) {
      const note = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)];
      this.bell(midiToFreq(note + 12), this.nextBellTime, 0.1, 1.6 + Math.random() * 1.4);
      this.nextBellTime += 1.7 + Math.random() * 2.1;
    }
  }

  private schedulePad(first: boolean) {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus) return;
    const chord = PROGRESSION[this.chordIndex % PROGRESSION.length];
    const start = this.nextChordTime;
    const attack = first ? 1.2 : 3.2;
    const release = 4.5;

    chord.notes.forEach((note, i) => {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.055 / (1 + i * 0.25), start + attack);
      gain.gain.setTargetAtTime(0.0001, start + chord.dur * 0.72, release / 3);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(760 + i * 220, start);
      filter.Q.value = 0.6;

      const detune = (i % 2 === 0 ? 1 : -1) * (3 + i);

      const oscA = ctx.createOscillator();
      oscA.type = 'sine';
      oscA.frequency.value = midiToFreq(note);
      oscA.detune.value = detune;

      const oscB = ctx.createOscillator();
      oscB.type = 'triangle';
      oscB.frequency.value = midiToFreq(note);
      oscB.detune.value = -detune * 1.6;
      const gainB = ctx.createGain();
      gainB.gain.value = 0.28;

      oscA.connect(filter);
      oscB.connect(gainB).connect(filter);
      filter.connect(gain);
      gain.connect(this.musicBus!);
      if (this.reverbSend) {
        const send = ctx.createGain();
        send.gain.value = 0.4;
        gain.connect(send).connect(this.reverbSend);
      }

      const stopAt = start + chord.dur + release;
      oscA.start(start);
      oscB.start(start);
      oscA.stop(stopAt + 0.2);
      oscB.stop(stopAt + 0.2);
      oscA.onended = () => {
        oscA.disconnect();
        oscB.disconnect();
        gain.disconnect();
      };
    });

    this.nextChordTime = start + chord.dur;
    this.chordIndex += 1;
  }

  private droneStarted = false;
  private startDrone() {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus || this.droneStarted) return;
    this.droneStarted = true;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 55;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.028;
    lfo.connect(lfoGain).connect(gain.gain);
    osc.connect(gain).connect(this.musicBus);
    osc.start();
    lfo.start();
  }

  private windStarted = false;
  private startWind() {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus || !this.noiseBuffer || this.windStarted) return;
    this.windStarted = true;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 620;
    bp.Q.value = 0.8;
    const gain = ctx.createGain();
    gain.gain.value = 0.022;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.045;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 380;
    lfo.connect(lfoGain).connect(bp.frequency);
    src.connect(bp).connect(gain).connect(this.musicBus);
    src.start();
    lfo.start();
  }

  private bell(freq: number, when: number, level = 0.12, decay = 1.8): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus) return;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = freq * 2.004;
    const g2 = ctx.createGain();
    g2.gain.value = 0.22;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(level, when + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + decay);

    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) pan.pan.value = Math.random() * 1.4 - 0.7;

    osc.connect(gain);
    osc2.connect(g2).connect(gain);
    if (pan) gain.connect(pan).connect(this.musicBus);
    else gain.connect(this.musicBus);
    if (this.reverbSend && pan) {
      const send = ctx.createGain();
      send.gain.value = 0.8;
      pan.connect(send).connect(this.reverbSend);
    }
    osc.start(when);
    osc2.start(when);
    osc.stop(when + decay + 0.1);
    osc2.stop(when + decay + 0.1);
    osc.onended = () => {
      osc.disconnect();
      osc2.disconnect();
      gain.disconnect();
    };
  }

  /* -------------------------------------------------------------------- sfx */
  private now(): number {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  private tone(
    freq: number,
    opts: {
      type?: OscillatorType;
      dur?: number;
      level?: number;
      when?: number;
      glideTo?: number;
      bus?: GainNode | null;
      reverb?: number;
    } = {}
  ) {
    const ctx = this.ctx;
    const bus = opts.bus ?? this.sfxBus;
    if (!ctx || !bus) return;
    const when = opts.when ?? this.now();
    const dur = opts.dur ?? 0.3;
    const osc = ctx.createOscillator();
    osc.type = opts.type ?? 'sine';
    osc.frequency.setValueAtTime(freq, when);
    if (opts.glideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.glideTo), when + dur);
    }
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(opts.level ?? 0.16, when + Math.min(0.03, dur / 3));
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(gain).connect(bus);
    if (this.reverbSend && opts.reverb) {
      const send = ctx.createGain();
      send.gain.value = opts.reverb;
      gain.connect(send).connect(this.reverbSend);
    }
    osc.start(when);
    osc.stop(when + dur + 0.05);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }

  private noiseBurst(
    opts: { dur?: number; level?: number; from?: number; to?: number; q?: number } = {}
  ) {
    const ctx = this.ctx;
    if (!ctx || !this.sfxBus || !this.noiseBuffer) return;
    const when = this.now();
    const dur = opts.dur ?? 0.6;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.playbackRate.value = 1;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = opts.q ?? 1.2;
    bp.frequency.setValueAtTime(opts.from ?? 500, when);
    bp.frequency.exponentialRampToValueAtTime(opts.to ?? 4200, when + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(opts.level ?? 0.09, when + dur * 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(bp).connect(gain).connect(this.sfxBus);
    if (this.reverbSend) {
      const send = ctx.createGain();
      send.gain.value = 0.7;
      gain.connect(send).connect(this.reverbSend);
    }
    src.start(when);
    src.stop(when + dur + 0.05);
    src.onended = () => {
      src.disconnect();
      gain.disconnect();
    };
  }

  play(name: SfxName): void {
    if (typeof window === 'undefined') return;
    const ctx = this.build();
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const t = this.now();

    switch (name) {
      case 'sparkle': {
        const notes = [1568, 2093, 2637, 3136];
        notes.forEach((f, i) =>
          this.tone(f, { type: 'sine', dur: 0.5, level: 0.07, when: t + i * 0.055, reverb: 0.7 })
        );
        break;
      }
      case 'click':
        this.tone(420, { type: 'triangle', dur: 0.1, level: 0.1, reverb: 0.2 });
        break;
      case 'pop':
        this.tone(740, { type: 'sine', dur: 0.16, level: 0.12, glideTo: 1180, reverb: 0.3 });
        break;
      case 'heartbeat':
        this.tone(58, { type: 'sine', dur: 0.28, level: 0.32 });
        this.tone(52, { type: 'sine', dur: 0.3, level: 0.22, when: t + 0.3 });
        break;
      case 'whoosh':
        this.noiseBurst({ dur: 0.8, level: 0.075, from: 340, to: 3400, q: 0.9 });
        this.tone(880, { type: 'sine', dur: 0.7, level: 0.03, glideTo: 220, reverb: 0.6 });
        break;
      case 'portal':
        this.tone(120, { type: 'sine', dur: 1.7, level: 0.16, glideTo: 960, reverb: 0.9 });
        this.tone(240, { type: 'triangle', dur: 1.5, level: 0.07, glideTo: 1440, reverb: 0.9 });
        this.noiseBurst({ dur: 1.8, level: 0.06, from: 220, to: 5200, q: 0.7 });
        break;
      case 'unlock':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          this.tone(f, { type: 'sine', dur: 1.1, level: 0.1, when: t + i * 0.1, reverb: 0.8 })
        );
        break;
      case 'fanfare':
        [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5].forEach((f, i) =>
          this.tone(f, { type: 'triangle', dur: 1.4, level: 0.08, when: t + i * 0.08, reverb: 0.8 })
        );
        this.noiseBurst({ dur: 1.2, level: 0.05, from: 900, to: 6000 });
        break;
      case 'wish':
        this.tone(392, { type: 'sine', dur: 2.2, level: 0.1, glideTo: 1568, reverb: 1 });
        this.tone(587.33, { type: 'sine', dur: 2.4, level: 0.06, when: t + 0.25, reverb: 1 });
        break;
      case 'chime':
        this.bell(1046.5, t, 0.13, 2.4);
        break;
      case 'error':
        this.tone(196, { type: 'triangle', dur: 0.2, level: 0.1 });
        this.tone(155, { type: 'triangle', dur: 0.3, level: 0.09, when: t + 0.16 });
        break;
    }
  }
}

let instance: UniverseAudio | null = null;

export function getAudio(): UniverseAudio {
  if (!instance) instance = new UniverseAudio();
  return instance;
}

export type { UniverseAudio };
