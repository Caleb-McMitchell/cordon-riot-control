// Dynamic procedural Web Audio API soundscape & layered tactical SFX

export class TacticalAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.muted = false;
    this.volume = 0.7;
    this.noiseBuffer = null;
    this.ambienceReady = false;
    this.ambience = {};
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
      this.createNoiseBuffer();
      this.setupAmbience();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.volume > 0 && this.muted) this.muted = false;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume,
        this.ctx.currentTime,
        0.04
      );
    }
    return this.muted;
  }

  createNoiseBuffer() {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate * 2.5;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    // Warm pink-ish noise for richer crowd murmur & water/fire loops
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.4));
    }
    this.noiseBuffer = buf;
  }

  setupAmbience() {
    if (!this.ctx || !this.noiseBuffer || this.ambienceReady) return;
    this.ambienceReady = true;

    // 1. Crowd murmur & rhythmic chant bed
    const crowdSrc = this.ctx.createBufferSource();
    crowdSrc.buffer = this.noiseBuffer;
    crowdSrc.loop = true;

    const crowdFilter = this.ctx.createBiquadFilter();
    crowdFilter.type = 'bandpass';
    crowdFilter.frequency.value = 340;
    crowdFilter.Q.value = 1.1;

    const crowdGain = this.ctx.createGain();
    crowdGain.gain.value = 0.0001;

    // Subtle rhythmic chant modulation
    const chantLfo = this.ctx.createOscillator();
    chantLfo.type = 'sine';
    chantLfo.frequency.value = 1.45;
    const chantDepth = this.ctx.createGain();
    chantDepth.gain.value = 45;
    chantLfo.connect(chantDepth);
    chantDepth.connect(crowdFilter.frequency);

    crowdSrc.connect(crowdFilter);
    crowdFilter.connect(crowdGain);
    crowdGain.connect(this.masterGain);
    crowdSrc.start();
    chantLfo.start();

    // 2. Water cannon continuous roar loop
    const waterSrc = this.ctx.createBufferSource();
    waterSrc.buffer = this.noiseBuffer;
    waterSrc.loop = true;
    const waterFilter = this.ctx.createBiquadFilter();
    waterFilter.type = 'bandpass';
    waterFilter.frequency.value = 1350;
    waterFilter.Q.value = 0.7;
    const waterGain = this.ctx.createGain();
    waterGain.gain.value = 0.0001;
    waterSrc.connect(waterFilter);
    waterFilter.connect(waterGain);
    waterGain.connect(this.masterGain);
    waterSrc.start();

    // 3. Fire crackle loop
    const fireSrc = this.ctx.createBufferSource();
    fireSrc.buffer = this.noiseBuffer;
    fireSrc.loop = true;
    const fireFilter = this.ctx.createBiquadFilter();
    fireFilter.type = 'highpass';
    fireFilter.frequency.value = 950;
    const fireGain = this.ctx.createGain();
    fireGain.gain.value = 0.0001;
    fireSrc.connect(fireFilter);
    fireFilter.connect(fireGain);
    fireGain.connect(this.masterGain);
    fireSrc.start();

    // 4. Distant police siren (subtle atmospheric wail)
    const sirenOsc = this.ctx.createOscillator();
    sirenOsc.type = 'sine';
    sirenOsc.frequency.value = 640;
    const sirenLfo = this.ctx.createOscillator();
    sirenLfo.type = 'sine';
    sirenLfo.frequency.value = 0.24;
    const sirenLfoGain = this.ctx.createGain();
    sirenLfoGain.gain.value = 175;
    sirenLfo.connect(sirenLfoGain);
    sirenLfoGain.connect(sirenOsc.frequency);

    const sirenFilter = this.ctx.createBiquadFilter();
    sirenFilter.type = 'lowpass';
    sirenFilter.frequency.value = 900;
    const sirenGain = this.ctx.createGain();
    sirenGain.gain.value = 0.0001;

    sirenOsc.connect(sirenFilter);
    sirenFilter.connect(sirenGain);
    sirenGain.connect(this.masterGain);
    sirenOsc.start();
    sirenLfo.start();

    this.ambience = {
      crowdGain,
      crowdFilter,
      waterGain,
      fireGain,
      sirenGain,
    };
  }

  updateAmbience(state) {
    if (!this.ambienceReady || !this.ctx || !state) return;
    const now = this.ctx.currentTime;
    const active = !state.paused && !state.ended && !this.muted;

    if (!active) {
      this.ambience.crowdGain.gain.setTargetAtTime(0.0001, now, 0.12);
      this.ambience.waterGain.gain.setTargetAtTime(0.0001, now, 0.1);
      this.ambience.fireGain.gain.setTargetAtTime(0.0001, now, 0.12);
      this.ambience.sirenGain.gain.setTargetAtTime(0.0001, now, 0.18);
      return;
    }

    const remaining = state.crowd.reduce((n, p) => n + (p.active ? 1 : 0), 0);
    const crowdRatio = Math.min(1, remaining / Math.max(1, state.stats.initialCrowd));
    const esc = state.escalation / 100;

    // Crowd murmur scales with crowd count + escalation
    const targetCrowd = crowdRatio * (0.045 + esc * 0.095);
    this.ambience.crowdGain.gain.setTargetAtTime(Math.max(0.0001, targetCrowd), now, 0.25);
    this.ambience.crowdFilter.frequency.setTargetAtTime(290 + esc * 260, now, 0.3);

    // Water cannon active stream roar
    const anyWater = state.squads.some((s) => !s.downed && s.waterActive && s.waterValveOpen);
    this.ambience.waterGain.gain.setTargetAtTime(anyWater ? 0.11 : 0.0001, now, 0.08);

    // Fire crackle
    const fireCount = state.fires.length;
    this.ambience.fireGain.gain.setTargetAtTime(
      fireCount > 0 ? Math.min(0.075, fireCount * 0.024) : 0.0001,
      now,
      0.2
    );

    // Distant siren on night missions or elevated riot escalation
    const isNight = state.mission.timeOfDay === 'night';
    const wantSiren = isNight || esc > 0.52;
    const sirenVol = wantSiren ? (isNight ? 0.011 : 0.007) * (0.4 + esc * 0.8) : 0.0001;
    this.ambience.sirenGain.gain.setTargetAtTime(sirenVol, now, 0.6);
  }

  playTone(freqStart, freqEnd, duration, type = 'sine', gainVal = 0.08) {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration);
  }

  playNoise(duration, filterFreq = 1200, filterType = 'bandpass', gainVal = 0.08, q = 1.0) {
    if (this.muted || !this.ctx || !this.noiseBuffer || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.value = q;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + duration);
  }

  playSelect() {
    this.unlock();
    this.playTone(760, 1020, 0.045, 'triangle', 0.055);
  }

  playRadioConfirm() {
    this.unlock();
    // Crisp tactical radio squelch + double-chirp
    this.playNoise(0.045, 2600, 'bandpass', 0.055, 2.2);
    this.playTone(1040, 1280, 0.05, 'sine', 0.045);
  }

  playGoCode() {
    this.unlock();
    // Crisp Door Kickers Go-Code radio execute chirp
    this.playNoise(0.05, 2800, 'bandpass', 0.06, 2.5);
    this.playTone(880, 1180, 0.06, 'triangle', 0.08);
    setTimeout(() => this.playTone(1320, 1560, 0.09, 'triangle', 0.08), 65);
  }

  playPauseToggle(paused) {
    this.unlock();
    if (paused) {
      this.playTone(540, 310, 0.08, 'triangle', 0.065);
    } else {
      this.playTone(320, 660, 0.08, 'triangle', 0.065);
    }
  }

  playFormationSwitch() {
    this.unlock();
    this.playNoise(0.05, 1100, 'bandpass', 0.04);
    this.playTone(440, 680, 0.065, 'triangle', 0.045);
  }

  playShieldBrace() {
    this.unlock();
    // Heavy polycarbonate lock-in thud
    this.playNoise(0.16, 620, 'lowpass', 0.15);
    this.playTone(165, 78, 0.18, 'triangle', 0.13);
  }

  playBatonCharge() {
    this.unlock();
    // Sharp whistle/draw click + aggressive low punch
    this.playNoise(0.11, 2100, 'bandpass', 0.08, 2.0);
    this.playTone(280, 440, 0.12, 'sawtooth', 0.06);
  }

  playBatonHit() {
    // Crisp solid baton strike crack
    this.playNoise(0.065, 1750, 'bandpass', 0.095, 1.5);
    this.playTone(210, 92, 0.075, 'triangle', 0.09);
  }

  playShieldDrum() {
    // Deep synchronized polycarbonate shield drumming beat (THOOM!)
    this.playTone(138, 62, 0.14, 'triangle', 0.13);
    this.playNoise(0.085, 880, 'bandpass', 0.09, 2.2);
  }

  playShieldHit() {
    // Hollow polycarbonate thump
    this.playNoise(0.075, 1450, 'bandpass', 0.075, 1.8);
    this.playTone(230, 115, 0.07, 'triangle', 0.065);
  }

  playOfficerHit() {
    this.playNoise(0.1, 520, 'lowpass', 0.11);
    this.playTone(150, 68, 0.11, 'sawtooth', 0.065);
  }

  playOfficerDown() {
    this.playTone(390, 140, 0.3, 'sawtooth', 0.085);
    this.playNoise(0.16, 950, 'bandpass', 0.07);
  }

  playMegaphone() {
    // Short distorted megaphone squawk
    this.playTone(880, 640, 0.12, 'sawtooth', 0.026);
    this.playNoise(0.09, 1900, 'bandpass', 0.025, 3.0);
  }

  playLauncher() {
    this.unlock();
    // Deep 40mm thoomp
    this.playTone(195, 68, 0.18, 'sine', 0.15);
    this.playNoise(0.14, 520, 'lowpass', 0.11);
  }

  playBatonRound() {
    this.unlock();
    // Crisp 37mm baton launcher pop-thump
    this.playTone(230, 74, 0.11, 'triangle', 0.13);
    this.playNoise(0.085, 920, 'bandpass', 0.11, 1.4);
  }

  playGasPop() {
    this.playTone(280, 115, 0.11, 'triangle', 0.08);
    this.playNoise(0.75, 2400, 'highpass', 0.08);
  }

  playFlashbang() {
    // Concussive snap + low boom
    this.playNoise(0.32, 1300, 'lowpass', 0.22);
    this.playTone(155, 38, 0.25, 'sine', 0.18);
    this.playTone(2900, 2200, 0.16, 'sine', 0.03);
  }

  playMolotov() {
    // Glass shatter + flame whoosh
    this.playNoise(0.14, 3400, 'highpass', 0.12);
    this.playNoise(0.38, 900, 'bandpass', 0.13);
    this.playTone(360, 85, 0.24, 'sawtooth', 0.07);
  }

  playWaterStart() {
    this.unlock();
    this.playNoise(0.32, 1500, 'bandpass', 0.11);
  }

  playExtinguish() {
    this.playNoise(0.45, 2900, 'highpass', 0.1);
  }

  playArrest() {
    // Zip-tie ratchet + confirmation chime
    this.playNoise(0.06, 3200, 'highpass', 0.05);
    this.playTone(660, 920, 0.08, 'sine', 0.07);
    setTimeout(() => this.playTone(920, 1240, 0.11, 'sine', 0.07), 75);
  }

  playCameraShutter() {
    // Crisp mechanical shutter click + brief flash capacitor chirp
    this.playNoise(0.032, 3600, 'bandpass', 0.06, 2.2);
    this.playTone(1850, 2600, 0.045, 'sine', 0.025);
  }

  playVictory() {
    this.unlock();
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, n, 0.24, 'triangle', 0.08), i * 110);
    });
  }

  playDefeat() {
    this.unlock();
    const notes = [330, 293, 246, 196];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, n * 0.96, 0.28, 'sawtooth', 0.065), i * 130);
    });
  }
}
