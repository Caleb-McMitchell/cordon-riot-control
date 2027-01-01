// Dynamic procedural Web Audio API soundscape & layered tactical SFX

export class TacticalAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.musicVolumeGain = null;
    this.muted = false;
    this.volume = 0.7;
    this.musicVolume = 0.75;
    this.sfxVolume = 0.85;
    this._lastMenuHoverAt = 0;
    this.noiseBuffer = null;
    this.ambienceReady = false;
    this.ambience = {};

    // Procedural soundtrack engine (Main Menu, adaptive in-game score, and Debrief themes)
    this.musicReady = false;
    this.musicBus = null;
    this.musicFilter = null;
    this.musicGain = null;
    this.musicMode = 'none'; // 'none' | 'menu' | 'game' | 'victory' | 'defeat'
    this.musicIntensity = 0.12; // 0.0 -> 1.0 dynamically driven by live map state
    this.musicTargetIntensity = 0.12;
    this.musicPaused = false;
    this.musicDucked = false; // ducked during Tactical Briefing so input cues stay crisp
    this.musicStep = 0;
    this.musicNextNoteTime = 0;
    this.musicTimerId = null;
    this.musicFadeUntil = 0;
    this.musicFadingOut = false;
    this.musicPendingMode = null;
    this.musicFadeOutTimer = null;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVolume;
      this.sfxGain.connect(this.masterGain);

      this.musicVolumeGain = this.ctx.createGain();
      this.musicVolumeGain.gain.value = this.musicVolume * 1.2;
      this.musicVolumeGain.connect(this.masterGain);

      this.createNoiseBuffer();
      this.setupAmbience();
      this.setupMusicBus();

      const onRunning = () => {
        if (this.ctx && this.ctx.state === 'running' && this.musicReady && this.musicMode !== 'none') {
          if (this.musicNextNoteTime < this.ctx.currentTime) {
            this.musicNextNoteTime = this.ctx.currentTime + 0.04;
          }
          this.startMusicScheduler();
          this.updateMusicBus(true);
        }
      };
      this._onAudioRunning = onRunning;
      try {
        this.ctx.onstatechange = onRunning;
      } catch (_) {}
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      const res = this.ctx.resume();
      if (res && typeof res.then === 'function') {
        res.then(() => {
          this._onAudioRunning?.();
        }).catch(() => {});
      }
    }

    if (this.ctx && this.ctx.state === 'running' && this.musicReady && this.musicMode !== 'none') {
      if (this.musicNextNoteTime < this.ctx.currentTime) {
        this.musicNextNoteTime = this.ctx.currentTime + 0.04;
      }
      this.startMusicScheduler();
      this.updateMusicBus(true);
    }

    return Boolean(this.ctx && this.ctx.state === 'running');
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
    this.updateMusicBus();
  }

  setMusicVolume(val) {
    this.musicVolume = Math.max(0, Math.min(1, val));
    if (this.musicVolume > 0 && this.muted) {
      this.muted = false;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
      }
    }
    if (this.musicVolumeGain && this.ctx) {
      this.musicVolumeGain.gain.setTargetAtTime(this.musicVolume * 1.2, this.ctx.currentTime, 0.04);
    }
    this.updateMusicBus();
  }

  setSfxVolume(val) {
    this.sfxVolume = Math.max(0, Math.min(1, val));
    if (this.sfxVolume > 0 && this.muted) {
      this.muted = false;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
      }
    }
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.04);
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
    if (!this.musicFadingOut) {
      this.musicFadeUntil = 0;
    }
    this.updateMusicBus(true);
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
    const sfxOut = this.sfxGain || this.masterGain;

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
    crowdGain.connect(sfxOut);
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
    waterGain.connect(sfxOut);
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
    fireGain.connect(sfxOut);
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
    sirenGain.connect(sfxOut);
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
    if (!state) return;
    this.updateGameMusicIntensity(state);
    if (!this.ambienceReady || !this.ctx) return;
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
    const out = this.sfxGain || this.masterGain;
    if (this.muted || !this.ctx || !out) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + duration);
  }

  playNoise(duration, filterFreq = 1200, filterType = 'bandpass', gainVal = 0.08, q = 1.0) {
    const out = this.sfxGain || this.masterGain;
    if (this.muted || !this.ctx || !this.noiseBuffer || !out) return;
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
    gain.connect(out);
    src.start(now);
    src.stop(now + duration);
  }

  playMenuHover() {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const nowMs = performance.now();
    if (nowMs - this._lastMenuHoverAt < 55) return;
    this._lastMenuHoverAt = nowMs;
    // Crisp tactile command-console hover click
    this.playNoise(0.016, 3200, 'bandpass', 0.05, 2.6);
    this.playTone(1120, 620, 0.024, 'triangle', 0.04);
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
    // Dignified D-major ceremonial opening stinger that flows into the victorious debrief theme
    const notes = [587.33, 739.99, 880.0, 1174.66]; // D5, F#5, A5, D6
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, n, 0.28, 'triangle', 0.075), i * 115);
    });
  }

  playDefeat() {
    this.unlock();
    // Subdued, sombre D-minor command-room sign-off (soft sine/triangle + low sub-thud) that melts into the defeat theme
    this.playTone(146.83, 110.0, 0.72, 'sine', 0.055); // D3 -> A2 soft low drop
    this.playTone(73.42, 55.0, 0.85, 'sine', 0.065); // D2 -> A1 deep weight
    setTimeout(() => this.playTone(220.0, 174.61, 0.65, 'triangle', 0.036), 240); // A3 -> F3 quiet sigh
  }

  /* ==================== TACTICAL BRIEFING INPUT & TERMINAL SFX ==================== */

  playBriefingBootLine(isReady = false) {
    if (this.muted || !this.ctx || !this.masterGain) return;
    if (isReady) {
      this.playTone(740, 988, 0.09, 'triangle', 0.055);
      setTimeout(() => this.playTone(988, 1318, 0.14, 'triangle', 0.06), 70);
    } else {
      this.playTone(960, 1180, 0.036, 'sine', 0.035);
      this.playNoise(0.02, 3400, 'highpass', 0.02);
    }
  }

  playBriefingKey(label = '') {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const key = String(label || '').toUpperCase();
    if (key === 'SPACE') {
      // Deeper solid mechanical spacebar thock + switch snap
      this.playTone(155, 72, 0.055, 'triangle', 0.085);
      this.playNoise(0.026, 1750, 'bandpass', 0.06, 1.8);
      return;
    }
    // Crisp tactile mechanical keyboard switch press with subtle per-key pitch nuance
    const hash = key.length > 0 ? (key.charCodeAt(0) % 7) * 35 : 0;
    this.playTone(320 + hash * 0.5, 135, 0.036, 'triangle', 0.06);
    this.playNoise(0.022, 2650 + hash * 12, 'bandpass', 0.058, 2.4);
  }

  playBriefingClick(button = 'left') {
    if (this.muted || !this.ctx || !this.masterGain) return;
    if (button === 'right') {
      // Distinct slightly deeper microswitch click for Right-Click
      this.playNoise(0.022, 2050, 'bandpass', 0.07, 2.2);
      this.playTone(860, 440, 0.038, 'triangle', 0.065);
    } else {
      // Bright crisp microswitch snap for Left-Click
      this.playNoise(0.018, 3300, 'bandpass', 0.068, 2.5);
      this.playTone(1380, 690, 0.032, 'triangle', 0.058);
    }
  }

  playBriefingRelease() {
    if (this.muted || !this.ctx || !this.masterGain) return;
    // Soft subtle mouse-up switch release
    this.playNoise(0.014, 2900, 'highpass', 0.022);
  }

  playBriefingMenu(isSelect = false) {
    if (this.muted || !this.ctx || !this.masterGain) return;
    if (isSelect) {
      this.playTone(880, 1140, 0.05, 'triangle', 0.05);
    } else {
      this.playTone(540, 760, 0.055, 'sine', 0.045);
    }
  }

  /* ==================== PROCEDURAL SOUNDTRACK ENGINE ==================== */

  setupMusicBus() {
    if (!this.ctx || !this.masterGain || this.musicReady) return;
    this.musicReady = true;

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = 1.0;

    this.musicFilter = this.ctx.createBiquadFilter();
    this.musicFilter.type = 'lowpass';
    this.musicFilter.frequency.value = 1350;
    this.musicFilter.Q.value = 0.7;

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.0001;

    // Subtle dark command-room delay send for cinematic depth
    const delay = this.ctx.createDelay(0.6);
    delay.delayTime.value = 0.315;
    const delayFilter = this.ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 1050;
    const delayFeedback = this.ctx.createGain();
    delayFeedback.gain.value = 0.28;
    const delayWet = this.ctx.createGain();
    delayWet.gain.value = 0.24;

    this.musicBus.connect(this.musicFilter);
    this.musicFilter.connect(this.musicGain);

    this.musicFilter.connect(delay);
    delay.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delay);
    delayFilter.connect(delayWet);
    delayWet.connect(this.musicGain);

    const outDest = this.musicVolumeGain || this.masterGain;
    if (typeof this.ctx.createDynamicsCompressor === 'function') {
      this.musicCompressor = this.ctx.createDynamicsCompressor();
      this.musicCompressor.threshold.value = -10;
      this.musicCompressor.knee.value = 12;
      this.musicCompressor.ratio.value = 4;
      this.musicCompressor.attack.value = 0.008;
      this.musicCompressor.release.value = 0.18;
      this.musicGain.connect(this.musicCompressor);
      this.musicCompressor.connect(outDest);
    } else {
      this.musicGain.connect(outDest);
    }
  }

  isDebriefMode(mode = this.musicMode) {
    return mode === 'victory' || mode === 'defeat';
  }

  getMusicBusTarget(mode = this.musicMode) {
    let gain = 0.46;
    let cutoff = 1150;

    if (mode === 'menu') {
      gain = 0.48;
      cutoff = 1250;
    } else if (mode === 'victory') {
      gain = 0.50;
      cutoff = 1680;
    } else if (mode === 'defeat') {
      gain = 0.46;
      cutoff = 780;
    } else if (mode === 'game') {
      gain = 0.36 + this.musicIntensity * 0.38;
      cutoff = 820 + this.musicIntensity * 2880;
      if (this.musicPaused) {
        // Tactical Pause planning mood: warm muffled concentration filter
        gain *= 0.48;
        cutoff = 450;
      }
    }

    if (this.musicDucked) {
      // Tactical Briefing open: duck music cleanly so briefing input clicks stand out
      gain *= 0.22;
      cutoff = Math.min(cutoff, 520);
    }

    return { gain, cutoff };
  }

  setMusicMode(mode, options = {}) {
    const valid =
      mode === 'menu' || mode === 'game' || mode === 'victory' || mode === 'defeat'
        ? mode
        : 'none';
    const immediate = Boolean(options.immediate);

    // If a debrief fade-out is already underway, seamlessly redirect its handoff target
    if (this.musicFadingOut && !immediate && !this.isDebriefMode(valid)) {
      this.musicPendingMode = valid;
      return;
    }

    // Leaving a debrief tune fades it out smoothly before transitioning to the next soundtrack
    if (this.isDebriefMode(this.musicMode) && valid !== this.musicMode && !immediate) {
      this.fadeOutDebriefTo(valid, options.fadeOutSeconds ?? 0.9);
      return;
    }

    if (this.musicFadeOutTimer !== null) {
      clearTimeout(this.musicFadeOutTimer);
      this.musicFadeOutTimer = null;
    }
    this.musicFadingOut = false;
    this.musicPendingMode = null;

    if (this.musicMode === valid && !options.fadeInSeconds) {
      this.updateMusicBus();
      return;
    }

    const prevMode = this.musicMode;
    this.musicMode = valid;
    this.musicStep = 0;

    if (valid === 'none') {
      this.musicFadeUntil = 0;
      this.stopMusicScheduler();
      this.updateMusicBus(true);
      return;
    }

    if (valid === 'menu' || this.isDebriefMode(valid)) {
      this.musicPaused = false;
    }

    if (this.ctx && this.musicReady) {
      const fadeInSeconds =
        typeof options.fadeInSeconds === 'number'
          ? options.fadeInSeconds
          : valid === 'defeat'
            ? 1.6
            : valid === 'victory'
              ? 2.0
              : 0;

      if (fadeInSeconds > 0 && !this.muted && this.musicGain && this.musicFilter) {
        const now = this.ctx.currentTime;
        const isDefeat = valid === 'defeat';
        const dipDur = prevMode !== 'none' && prevMode !== valid ? 0.16 : 0.04;
        const breathDur = isDefeat ? 0.08 : 0.05;
        const startAt = now + dipDur + breathDur;
        const { gain: targetGain, cutoff: targetCutoff } = this.getMusicBusTarget(valid);
        const safeTarget = Math.max(0.001, targetGain);

        const gParam = this.musicGain.gain;
        const fParam = this.musicFilter.frequency;
        if (typeof gParam.cancelScheduledValues === 'function') gParam.cancelScheduledValues(now);
        if (typeof fParam.cancelScheduledValues === 'function') fParam.cancelScheduledValues(now);

        const currentGain = Math.max(0.0001, gParam.value || 0.0001);
        gParam.setValueAtTime(currentGain, now);
        gParam.exponentialRampToValueAtTime(0.0001, now + dipDur);
        gParam.setValueAtTime(0.0001, startAt);
        // Perceptual exponential bloom so the tune rises smoothly out of silence
        const midGain = Math.max(0.0005, safeTarget * (isDefeat ? 0.22 : 0.26));
        const midTime = startAt + fadeInSeconds * 0.42;
        gParam.exponentialRampToValueAtTime(midGain, midTime);
        gParam.exponentialRampToValueAtTime(safeTarget, startAt + fadeInSeconds);

        const startCutoff = isDefeat ? 260 : Math.min(420, targetCutoff);
        fParam.setValueAtTime(Math.max(200, fParam.value || startCutoff), now);
        fParam.linearRampToValueAtTime(startCutoff, startAt);
        fParam.exponentialRampToValueAtTime(Math.max(220, targetCutoff), startAt + fadeInSeconds);

        this.musicFadeUntil = startAt + fadeInSeconds;
        this.musicNextNoteTime = startAt;
        this.startMusicScheduler();
      } else {
        this.musicFadeUntil = 0;
        this.musicNextNoteTime = this.ctx.currentTime + 0.08;
        this.startMusicScheduler();
        this.updateMusicBus(true);
      }
    }
  }

  fadeOutDebriefTo(nextMode = 'none', fadeOutSeconds = 0.9) {
    const validNext =
      nextMode === 'menu' || nextMode === 'game' || nextMode === 'victory' || nextMode === 'defeat'
        ? nextMode
        : 'none';

    if (!this.isDebriefMode(this.musicMode)) {
      this.setMusicMode(validNext);
      return;
    }

    if (!this.ctx || !this.musicReady || this.muted || !this.musicGain || !this.musicFilter) {
      this.setMusicMode(validNext, {
        immediate: true,
        fadeInSeconds: validNext === 'none' ? 0 : 0.7,
      });
      return;
    }

    if (this.musicFadeOutTimer !== null) {
      clearTimeout(this.musicFadeOutTimer);
      this.musicFadeOutTimer = null;
    }

    this.musicFadingOut = true;
    this.musicPendingMode = validNext;

    const now = this.ctx.currentTime;
    const dur = Math.max(0.25, fadeOutSeconds);
    const gParam = this.musicGain.gain;
    const fParam = this.musicFilter.frequency;

    if (typeof gParam.cancelScheduledValues === 'function') gParam.cancelScheduledValues(now);
    if (typeof fParam.cancelScheduledValues === 'function') fParam.cancelScheduledValues(now);

    const currentGain = Math.max(0.0001, gParam.value || 0.25);
    gParam.setValueAtTime(currentGain, now);
    gParam.exponentialRampToValueAtTime(0.0001, now + dur);

    fParam.setValueAtTime(Math.max(240, fParam.value || 1000), now);
    fParam.exponentialRampToValueAtTime(240, now + dur);

    this.musicFadeUntil = now + dur + 0.08;

    this.musicFadeOutTimer = setTimeout(() => {
      this.musicFadeOutTimer = null;
      const target = this.musicPendingMode ?? 'none';
      this.musicFadingOut = false;
      this.musicPendingMode = null;
      this.musicFadeUntil = 0;
      this.setMusicMode(target, {
        immediate: true,
        fadeInSeconds: target === 'none' ? 0 : 0.75,
      });
    }, Math.round(dur * 1000));
  }

  setMusicDucked(ducked) {
    this.musicDucked = Boolean(ducked);
    this.updateMusicBus(true);
  }

  updateGameMusicIntensity(state) {
    if (!state) return;

    // While a deployment has ended, keep the victorious/defeated debrief theme playing undisturbed
    if (state.ended) {
      if (this.musicMode === 'game') this.setMusicMode('none');
      return;
    }

    this.musicPaused = Boolean(state.paused);

    // Compute real-time intensity (0.0 -> 1.0) driven strongly by escalation + active riot/fire/breach pressure
    let activeCount = 0;
    let rioterCount = 0;
    for (let i = 0; i < state.crowd.length; i++) {
      const p = state.crowd[i];
      if (!p.active) continue;
      activeCount++;
      if (p.state === 'rioter' || p.state === 'instigator') rioterCount++;
    }

    const esc = Math.max(0, Math.min(1, (state.escalation || 0) / 100));
    const riotRatio = activeCount > 0 ? rioterCount / activeCount : 0;
    const fireFactor = Math.min(1, (state.fires?.length || 0) / 3);
    const breachFactor =
      (state.breachCount > 0 ? 0.28 : 0) + (state.breachTimer > 0 ? Math.min(0.22, state.breachTimer * 0.035) : 0);

    const anyCombatTool = (state.squads || []).some(
      (s) =>
        !s.downed &&
        (s.batonCharging ||
          s.batonArcActive ||
          (s.waterActive && s.waterValveOpen) ||
          s.arrestTargetId !== null)
    );
    const gasFactor = (state.gasClouds?.length || 0) > 0 ? 0.12 : 0;
    const pressAlert = (state.journalists || []).some((j) => j.active && j.alertFlashTimer > 0) ? 0.08 : 0;
    const lowPr = (state.publicOpinion || 88) < 42 ? 0.08 : 0;
    const nightBonus = state.mission?.timeOfDay === 'night' ? 0.06 : 0;

    const rawTarget = Math.max(
      0.06,
      Math.min(
        1.0,
        esc * 0.78 +
          riotRatio * 0.24 +
          fireFactor * 0.2 +
          breachFactor +
          (anyCombatTool ? 0.16 : 0) +
          gasFactor +
          pressAlert +
          lowPr +
          nightBonus
      )
    );

    this.musicTargetIntensity = rawTarget;
    // Responsive escalation surge with smooth release
    const rate = rawTarget > this.musicIntensity ? 0.085 : 0.022;
    this.musicIntensity += (rawTarget - this.musicIntensity) * rate;
    this.updateMusicBus();
  }

  updateMusicBus(force = false) {
    if (!this.musicReady || !this.ctx || !this.musicGain || !this.musicFilter) return;
    const now = this.ctx.currentTime;

    if (this.muted || this.musicMode === 'none') {
      this.musicGain.gain.setTargetAtTime(0.0001, now, 0.28);
      return;
    }

    // Do not interrupt an active debrief fade-in or fade-out envelope
    if (!force && (this.musicFadingOut || now < this.musicFadeUntil)) {
      return;
    }

    const { gain: targetGain, cutoff: targetCutoff } = this.getMusicBusTarget(this.musicMode);

    this.musicGain.gain.setTargetAtTime(Math.max(0.0001, targetGain), now, 0.2);
    this.musicFilter.frequency.setTargetAtTime(targetCutoff, now, 0.22);
  }

  getCurrentMusicBpm() {
    if (this.musicMode === 'menu') return 76;
    if (this.musicMode === 'victory') return 82;
    if (this.musicMode === 'defeat') return 56;
    return this.musicPaused ? 86 : 86 + this.musicIntensity * 32;
  }

  startMusicScheduler() {
    if (!this.ctx || !this.musicReady || this.musicTimerId !== null) return;
    if (this.musicNextNoteTime < this.ctx.currentTime) {
      this.musicNextNoteTime = this.ctx.currentTime + 0.06;
    }
    this.musicTimerId = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.musicMode === 'none') return;
      const lookahead = 0.14;
      const bpm = this.getCurrentMusicBpm();
      const stepDur = 60 / bpm / 4; // 16th-note step
      // Guard against tab-sleep backlog bursts
      if (this.musicNextNoteTime < this.ctx.currentTime - 0.35) {
        this.musicNextNoteTime = this.ctx.currentTime + 0.04;
      }
      while (this.musicNextNoteTime < this.ctx.currentTime + lookahead) {
        this.scheduleMusicStep(this.musicStep, this.musicNextNoteTime, stepDur);
        this.musicNextNoteTime += stepDur;
        this.musicStep = (this.musicStep + 1) % 64;
      }
    }, 45);
  }

  stopMusicScheduler() {
    if (this.musicTimerId !== null) {
      clearInterval(this.musicTimerId);
      this.musicTimerId = null;
    }
  }

  scheduleMusicStep(step, time, stepDur) {
    if (this.muted || !this.musicBus) return;
    if (this.musicMode === 'menu') {
      this.scheduleMenuStep(step, time, stepDur);
    } else if (this.musicMode === 'game') {
      this.scheduleGameStep(step, time, stepDur);
    } else if (this.musicMode === 'victory') {
      this.scheduleVictoryStep(step, time, stepDur);
    } else if (this.musicMode === 'defeat') {
      this.scheduleDefeatStep(step, time, stepDur);
    }
  }

  /**
   * Strategic & serious Main Menu Theme (76 BPM, D minor, 4-bar evolving progression)
   * Dm -> Bbmaj7 -> Gm7 -> A7sus4 / A
   */
  scheduleMenuStep(step, time, stepDur) {
    const bar = Math.floor(step / 16); // 0..3
    const beatStep = step % 16;

    // 4-bar serious minor harmonic bed
    const barRoots = [73.42, 58.27, 49.0, 55.0]; // D2, Bb1, G1, A1
    const barPads = [
      [146.83, 220.0, 349.23], // Dm (D3, A3, F4)
      [116.54, 174.61, 293.66], // Bb (Bb2, F3, D4)
      [98.0, 146.83, 233.08], // Gm (G2, D3, Bb3)
      [110.0, 164.81, 277.18], // A (A2, E3, C#4)
    ];

    // Bar-start dark command pad + sub bass swell
    if (beatStep === 0) {
      this.triggerPadChord(barPads[bar], time, stepDur * 16.5, 0.085, 420);
      this.triggerBassPulse(barRoots[bar], time, stepDur * 14, 0.18, 190);
      // Deep muffled cinematic sub-kick on downbeat
      this.triggerKick(time, 0.14, 72);
    }

    // Restrained strategic 8th-note low pulse on root & fifth
    if (beatStep % 2 === 0) {
      const root = barRoots[bar];
      const freq = beatStep === 6 || beatStep === 14 ? root * 1.5 : root;
      const accent = beatStep % 4 === 0 ? 0.095 : 0.055;
      this.triggerBassPulse(freq, time, stepDur * 1.7, accent, 280);
    }

    // Subtle command-room metallic clock ticks
    if (beatStep === 4 || beatStep === 12) {
      this.triggerHat(time, 0.028, 3200, 0.032);
    } else if (beatStep === 10) {
      this.triggerTom(time, 92, 0.065);
    }

    // Serious solemn lead motif (sparse, brooding, memorable)
    // step -> frequency in Hz
    const motif = {
      0: 293.66, // D4
      4: 349.23, // F4
      8: 329.63, // E4
      12: 220.0, // A3
      16: 293.66, // D4
      22: 261.63, // C4
      26: 233.08, // Bb3
      30: 220.0, // A3
      32: 233.08, // Bb3
      38: 220.0, // A3
      42: 196.0, // G3
      46: 174.61, // F3
      48: 329.63, // E4
      54: 293.66, // D4
      58: 277.18, // C#4
      62: 220.0, // A3
    };
    if (motif[step]) {
      this.triggerMotifNote(motif[step], time, stepDur * 4.4, 0.095);
    }
  }

  /**
   * Adaptive In-Game Score (86->118 BPM, D minor, 4 high-contrast escalation layers)
   * Scales dramatically from calm stand-off -> escalating -> riot clash -> critical flashpoint
   */
  scheduleGameStep(step, time, stepDur) {
    const bar = Math.floor(step / 16);
    const beatStep = step % 16;
    const inten = this.musicIntensity;
    const paused = this.musicPaused;

    const barRoots = [73.42, 58.27, 65.41, 55.0]; // D2, Bb1, C2, A1
    const barChords = [
      [146.83, 220.0, 293.66], // Dm5/oct
      [116.54, 174.61, 233.08], // Bb
      [130.81, 196.0, 261.63], // C / Gm feel
      [110.0, 164.81, 233.08], // A / Bb Phrygian tension
    ];
    const root = barRoots[bar];

    // ---- LAYER 1 (Always on: Calm / Stand-Off tension bed) ----
    if (beatStep === 0) {
      this.triggerPadChord(barChords[bar], time, stepDur * 16.2, 0.072 + inten * 0.04, 340 + inten * 620);
      this.triggerBassPulse(root, time, stepDur * 7.5, 0.15, 200 + inten * 180);
    }
    if (beatStep === 8) {
      this.triggerBassPulse(root * 1.5, time, stepDur * 5.0, 0.09, 220 + inten * 160);
    }
    if (beatStep === 0 || beatStep === 8) {
      // Quiet tactical heartbeat pulse even while paused
      this.triggerHat(time, paused ? 0.014 : 0.022, 2400, 0.022);
    }

    // During Tactical Pause, hold on Layer 1 planning mood (calm focus)
    if (paused) return;

    // ---- LAYER 2 (Escalating > 0.18: Driving dark bassline ostinato & punchy pulse) ----
    const l2 = Math.max(0, Math.min(1, (inten - 0.16) / 0.3));
    if (l2 > 0.02) {
      const ostinatoPattern = [1, 1, 1, 1.189, 1, 0, 1.189, 1, 1.335, 1, 1.189, 1, 1.122, 0, 1.189, 1];
      const mult = ostinatoPattern[beatStep];
      if (mult > 0) {
        this.triggerBassPulse(
          root * mult,
          time,
          stepDur * 1.25,
          0.145 * l2,
          420 + inten * 950
        );
      }
      if (beatStep === 0 || beatStep === 8) {
        this.triggerKick(time, 0.21 * l2, 92);
      }
      if (beatStep % 2 === 0) {
        this.triggerHat(time, (beatStep % 4 === 2 ? 0.048 : 0.024) * l2, 4800, 0.026);
      }
    }

    // ---- LAYER 3 (Riot / Clash > 0.40: Heavy war-drums, sharp snare backbeats, dramatic brass stabs) ----
    const l3 = Math.max(0, Math.min(1, (inten - 0.38) / 0.3));
    if (l3 > 0.02) {
      if (beatStep === 4 || beatStep === 12) {
        this.triggerSnare(time, 0.16 * l3);
      }
      if (beatStep === 2 || beatStep === 6 || beatStep === 10 || beatStep === 14 || beatStep === 15) {
        const tomHz = beatStep === 15 ? 128 : beatStep === 14 ? 110 : 84;
        this.triggerTom(time, tomHz, (beatStep === 14 || beatStep === 15 ? 0.17 : 0.135) * l3);
      }
      if (beatStep === 0 || beatStep === 6 || beatStep === 12) {
        this.triggerBrassStab(barChords[bar], time, stepDur * 2.6, 0.098 * l3);
      }
    }

    // ---- LAYER 4 (Critical Flashpoint > 0.65: Relentless 16th-note minor arpeggio, double-kicks & brass fury) ----
    const l4 = Math.max(0, Math.min(1, (inten - 0.63) / 0.28));
    if (l4 > 0.02) {
      const arpSets = [
        [293.66, 349.23, 440.0, 329.63], // Dm9
        [233.08, 293.66, 349.23, 440.0], // Bbmaj7
        [261.63, 311.13, 392.0, 349.23], // Cm / tension
        [220.0, 277.18, 329.63, 466.16], // A7 / Bb9 urgent climax
      ];
      const arpNote = arpSets[bar][beatStep % 4];
      this.triggerMotifNote(arpNote, time, stepDur * 1.15, (beatStep % 4 === 0 ? 0.105 : 0.075) * l4);
      if (beatStep % 2 === 1) {
        this.triggerHat(time, 0.044 * l4, 6500, 0.02);
      }
      if (beatStep === 3 || beatStep === 10 || beatStep === 11 || beatStep === 14) {
        this.triggerKick(time, 0.19 * l4, 98);
      }
      if (beatStep === 7 || beatStep === 15) {
        this.triggerSnare(time, 0.115 * l4);
      }
      if (beatStep === 0 || beatStep === 8) {
        const highOct = barChords[bar].map((f) => f * 2);
        this.triggerBrassStab(highOct, time, stepDur * 2.2, 0.072 * l4);
      }
    }
  }

  /**
   * Victorious Debrief Theme (82 BPM, D major, 4-bar dignified ceremonial progression)
   * D -> Bm7 -> Gmaj7 -> A (Order Restored / Validation Passed)
   */
  scheduleVictoryStep(step, time, stepDur) {
    const bar = Math.floor(step / 16); // 0..3
    const beatStep = step % 16;

    const barRoots = [73.42, 61.74, 49.0, 55.0]; // D2, B1, G1, A1
    const barPads = [
      [146.83, 220.0, 293.66, 369.99], // D major (D3, A3, D4, F#4)
      [123.47, 185.0, 246.94, 293.66], // Bm7 (B2, F#3, B3, D4)
      [98.0, 146.83, 246.94, 369.99], // Gmaj7 (G2, D3, B3, F#4)
      [110.0, 164.81, 220.0, 277.18], // A major (A2, E3, A3, C#4)
    ];
    const barBrass = [
      [293.66, 369.99, 440.0], // D4, F#4, A4
      [246.94, 293.66, 369.99], // B3, D4, F#4
      [196.0, 246.94, 293.66], // G3, B3, D4
      [220.0, 277.18, 329.63], // A3, C#4, E4
    ];
    const root = barRoots[bar];

    // Warm resonant harmonic bed + dignified brass swell on key bars
    if (beatStep === 0) {
      this.triggerPadChord(barPads[bar], time, stepDur * 16.6, 0.095, 760);
      this.triggerBassPulse(root, time, stepDur * 10, 0.16, 260);
      this.triggerKick(time, 0.13, 78);
      if (bar === 0 || bar === 2) {
        this.triggerBrassStab(barBrass[bar], time, stepDur * 6.5, 0.055);
      }
    }

    // Stately bass & timpani cadence
    if (beatStep === 8) {
      this.triggerBassPulse(root * 1.5, time, stepDur * 6, 0.105, 300);
      this.triggerTom(time, 96, 0.075);
    } else if (beatStep === 14 && (bar === 1 || bar === 3)) {
      // Ceremonial timpani pickup into next bar
      this.triggerTom(time, 112, 0.068);
    }

    // Restrained crisp snare brush & shimmer hat
    if (beatStep === 4 || beatStep === 12) {
      this.triggerHat(time, 0.022, 4200, 0.036);
    }
    if (beatStep === 12 && (bar === 1 || bar === 3)) {
      this.triggerSnare(time, 0.048);
    }

    // Noble, resolving heroic lead melody (D major)
    const melody = {
      0: 293.66, // D4
      4: 369.99, // F#4
      8: 440.0, // A4
      12: 493.88, // B4
      16: 440.0, // A4
      22: 369.99, // F#4
      26: 293.66, // D4
      30: 329.63, // E4
      32: 392.0, // G4
      36: 493.88, // B4
      40: 440.0, // A4
      44: 369.99, // F#4
      48: 329.63, // E4
      54: 369.99, // F#4
      58: 329.63, // E4
      62: 277.18, // C#4 -> resolves cleanly to D4
    };
    if (melody[step]) {
      this.triggerMotifNote(melody[step], time, stepDur * 5.2, 0.105);
    }
  }

  /**
   * Defeated Debrief Theme (56 BPM, D natural minor, 4-bar sombre aftermath)
   * Dm(add9) -> Gm9 -> Gm/Bb -> Am7sus4 — echoes CORDON's Main Menu motif in dark quiet reflection
   */
  scheduleDefeatStep(step, time, stepDur) {
    const bar = Math.floor(step / 16); // 0..3
    const beatStep = step % 16;

    const barRoots = [73.42, 49.0, 58.27, 55.0]; // D2, G1, Bb1, A1
    const barPads = [
      [146.83, 174.61, 220.0, 329.63], // Dm(add9) — D3, F3, A3, E4 (aching minor tension)
      [98.0, 146.83, 174.61, 220.0], // Gm9 — G2, D3, F3, A3
      [116.54, 146.83, 196.0, 233.08], // Gm/Bb — Bb2, D3, G3, Bb3 (sombre first-inversion minor)
      [110.0, 146.83, 196.0, 220.0], // Am7sus4 — A2, D3, G3, A3 (unresolved hollow weight)
    ];
    const barLowBrass = [
      [146.83, 174.61, 220.0], // Dm dark low horn swell
      [98.0, 146.83, 174.61],
      [116.54, 146.83, 196.0], // Gm/Bb dark horn swell
      [110.0, 130.81, 164.81], // Am natural minor
    ];
    const root = barRoots[bar];

    // Deep atmospheric minor pad & slow sub-bass drone (matches CORDON's dark command-room palette)
    if (beatStep === 0) {
      this.triggerPadChord(barPads[bar], time, stepDur * 17.5, 0.095, 340);
      this.triggerBassPulse(root, time, stepDur * 15.5, 0.165, 135);
      // Distant dark low horn swell on bars 0 and 2 tying directly to the in-game & victory brass palette
      if (bar === 0 || bar === 2) {
        this.triggerBrassStab(barLowBrass[bar], time, stepDur * 9.5, 0.032);
      }
      // Very quiet deep muffled weight on alternate bar downbeats (no busy drum beat)
      if (bar === 0 || bar === 2) {
        this.triggerKick(time, 0.082, 54);
      }
    }

    // Subtle secondary dark pedal tone & distant hollow pulse
    if (beatStep === 8) {
      this.triggerBassPulse(root * 1.5, time, stepDur * 7.5, 0.058, 140);
    }
    if (beatStep === 12 && (bar === 1 || bar === 3)) {
      this.triggerTom(time, 64, 0.036);
    }

    // Sparse, slow bowed echo of CORDON's Main Menu motif (D-F-E-A) collapsing into natural minor
    const lament = {
      0: 349.23, // F4
      8: 329.63, // E4
      12: 293.66, // D4
      22: 261.63, // C4
      28: 220.0, // A3
      32: 233.08, // Bb3
      40: 220.0, // A3
      44: 196.0, // G3
      48: 261.63, // C4 (soft natural-minor sigh)
      56: 220.0, // A3 -> leaves quiet breath before returning to Dm
    };
    if (lament[step]) {
      this.triggerSombreLead(lament[step], time, stepDur * 8.2, 0.088);
    }
  }

  triggerSombreLead(freq, time, duration, gainVal) {
    if (!this.ctx || !this.musicBus) return;
    // Bowed low cello / muted horn voice: slow attack, warm low-pass roll-off, rich sub-octave warmth
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 0.5, time);
    osc2.detune.setValueAtTime(-4, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(260, time);
    filter.frequency.linearRampToValueAtTime(620, time + Math.min(0.45, duration * 0.35));
    filter.frequency.exponentialRampToValueAtTime(240, time + duration);

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainVal, time + Math.min(0.24, duration * 0.2));
    g.gain.setValueAtTime(gainVal * 0.82, time + duration * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(g);
    g.connect(this.musicBus);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + duration + 0.05);
    osc2.stop(time + duration + 0.05);
  }

  triggerPadChord(freqs, time, duration, gainVal, cutoff = 420) {
    if (!this.ctx || !this.musicBus) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff * 0.7, time);
    filter.frequency.linearRampToValueAtTime(cutoff, time + duration * 0.45);
    filter.frequency.linearRampToValueAtTime(cutoff * 0.65, time + duration);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainVal, time + Math.min(0.45, duration * 0.25));
    g.gain.setValueAtTime(gainVal * 0.88, time + duration * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    filter.connect(g);
    g.connect(this.musicBus);

    for (let i = 0; i < freqs.length; i++) {
      const osc = this.ctx.createOscillator();
      osc.type = i === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freqs[i], time);
      osc.detune.setValueAtTime((i - 1) * 5, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + duration + 0.04);
    }
  }

  triggerBassPulse(freq, time, duration, gainVal, cutoff = 300) {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff * 1.6, time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, cutoff * 0.6), time + duration);

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainVal, time + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(g);
    g.connect(this.musicBus);

    osc.start(time);
    sub.start(time);
    osc.stop(time + duration + 0.03);
    sub.stop(time + duration + 0.03);
  }

  triggerMotifNote(freq, time, duration, gainVal) {
    if (!this.ctx || !this.musicBus) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 0.5, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, time);
    filter.frequency.exponentialRampToValueAtTime(420, time + duration);

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainVal, time + 0.028);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(g);
    g.connect(this.musicBus);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + duration + 0.04);
    osc2.stop(time + duration + 0.04);
  }

  triggerBrassStab(freqs, time, duration, gainVal) {
    if (!this.ctx || !this.musicBus) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, time);
    filter.frequency.linearRampToValueAtTime(1250, time + 0.06);
    filter.frequency.exponentialRampToValueAtTime(340, time + duration);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainVal, time + 0.035);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    filter.connect(g);
    g.connect(this.musicBus);

    for (let i = 0; i < freqs.length; i++) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freqs[i], time);
      osc.detune.setValueAtTime((i - 1) * 7, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + duration + 0.03);
    }
  }

  triggerKick(time, gainVal = 0.16, startHz = 84) {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz, time);
    osc.frequency.exponentialRampToValueAtTime(36, time + 0.16);
    g.gain.setValueAtTime(gainVal, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.22);
    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + 0.24);
  }

  triggerTom(time, startHz = 95, gainVal = 0.12) {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(startHz, time);
    osc.frequency.exponentialRampToValueAtTime(startHz * 0.52, time + 0.18);
    g.gain.setValueAtTime(gainVal, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.21);
    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + 0.23);
  }

  triggerSnare(time, gainVal = 0.11) {
    if (!this.ctx || !this.musicBus || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1450, time);
    filter.Q.value = 1.1;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainVal, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.musicBus);
    src.start(time);
    src.stop(time + 0.13);

    const body = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(190, time);
    body.frequency.exponentialRampToValueAtTime(95, time + 0.08);
    bg.gain.setValueAtTime(gainVal * 0.65, time);
    bg.gain.exponentialRampToValueAtTime(0.0001, time + 0.09);
    body.connect(bg);
    bg.connect(this.musicBus);
    body.start(time);
    body.stop(time + 0.1);
  }

  triggerHat(time, gainVal = 0.03, freq = 4800, dur = 0.028) {
    if (!this.ctx || !this.musicBus || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(freq, time);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainVal, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.musicBus);
    src.start(time);
    src.stop(time + dur + 0.01);
  }

  getMusicDebugState() {
    const i = this.musicIntensity;
    const tier =
      this.musicMode === 'victory'
        ? 'DEBRIEF_VICTORY'
        : this.musicMode === 'defeat'
          ? 'DEBRIEF_DEFEAT'
          : i >= 0.74
            ? 'CRITICAL'
            : i >= 0.5
              ? 'RIOT'
              : i >= 0.24
                ? 'ESCALATING'
                : 'STANDOFF';
    return {
      mode: this.musicMode,
      intensity: Number(i.toFixed(3)),
      tier,
      bpm: Math.round(this.getCurrentMusicBpm()),
      paused: this.musicPaused,
      ducked: this.musicDucked,
      fadingOut: this.musicFadingOut,
      pendingMode: this.musicPendingMode,
      step: this.musicStep,
      running: this.musicTimerId !== null,
    };
  }
}
