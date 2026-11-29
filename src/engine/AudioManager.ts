export interface AudioVolumes {
  master: number;
  ambient: number;
  sfx: number;
  ui: number;
  isMuted: boolean;
}

export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private uiGain: GainNode | null = null;

  // Active procedural ambient loops
  private windNode: AudioNode | null = null;
  private cyberHumOsc: OscillatorNode | null = null;

  private volumes: AudioVolumes = {
    master: 0.8,
    ambient: 0.6,
    sfx: 0.85,
    ui: 0.7,
    isMuted: false,
  };

  constructor() {
    // Lazy initialization on first user interaction
  }

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.volumes.isMuted ? 0 : this.volumes.master;
        this.masterGain.connect(this.ctx.destination);

        this.ambientGain = this.ctx.createGain();
        this.ambientGain.gain.value = this.volumes.ambient;
        this.ambientGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.volumes.sfx;
        this.sfxGain.connect(this.masterGain);

        this.uiGain = this.ctx.createGain();
        this.uiGain.gain.value = this.volumes.ui;
        this.uiGain.connect(this.masterGain);

        this.startAmbientSoundscape();
      }
    } else if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setVolumes(volumes: Partial<AudioVolumes>) {
    this.volumes = { ...this.volumes, ...volumes };
    if (!this.ctx) return;

    if (this.masterGain) {
      this.masterGain.gain.value = this.volumes.isMuted ? 0 : this.volumes.master;
    }
    if (this.ambientGain) {
      this.ambientGain.gain.value = this.volumes.ambient;
    }
    if (this.sfxGain) {
      this.sfxGain.gain.value = this.volumes.sfx;
    }
    if (this.uiGain) {
      this.uiGain.gain.value = this.volumes.ui;
    }
  }

  public getVolumes(): AudioVolumes {
    return { ...this.volumes };
  }

  /**
   * Generates dynamic wind and subtle ambient noise procedurally.
   */
  private startAmbientSoundscape() {
    if (!this.ctx || !this.ambientGain) return;

    try {
      // Procedural Wind (Brown Noise Buffer)
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 1.5;
      }

      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const windFilter = this.ctx.createBiquadFilter();
      windFilter.type = 'lowpass';
      windFilter.frequency.value = 320;

      // LFO to modulate wind gusts
      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 0.15;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(windFilter.frequency);
      lfo.start();

      const windGain = this.ctx.createGain();
      windGain.gain.value = 0.12;

      whiteNoise.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(this.ambientGain);
      whiteNoise.start();
      this.windNode = windGain;

      // Cyber Hum Drone
      this.cyberHumOsc = this.ctx.createOscillator();
      this.cyberHumOsc.type = 'sine';
      this.cyberHumOsc.frequency.value = 55; // 55Hz Low A Drone
      const humGain = this.ctx.createGain();
      humGain.gain.value = 0.04;
      this.cyberHumOsc.connect(humGain);
      humGain.connect(this.ambientGain);
      this.cyberHumOsc.start();
    } catch (e) {
      console.warn('Ambient audio could not be initialized:', e);
    }
  }

  // =========================================================================
  // SFX PROCEDURAL SYNTHESIZERS
  // =========================================================================

  /**
   * Footstep transient sound.
   */
  public playFootstep(surface: 'grass' | 'stone' | 'metal' = 'stone') {
    this.initContext();
    if (!this.ctx || !this.sfxGain || this.volumes.isMuted) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    const now = this.ctx.currentTime;

    if (surface === 'grass') {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(180, now);
      osc.frequency.setValueAtTime(90, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.08);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    } else if (surface === 'metal') {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, now);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.09);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    } else {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(350, now);
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.08);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    }

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  /**
   * Jump Launch Sound.
   */
  public playJump() {
    this.initContext();
    if (!this.ctx || !this.sfxGain || this.volumes.isMuted) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.18);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  /**
   * Landing impact.
   */
  public playLand() {
    this.initContext();
    if (!this.ctx || !this.sfxGain || this.volumes.isMuted) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.12);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  /**
   * Coin pickup chime (harmonic dual ding).
   */
  public playCoin() {
    this.initContext();
    if (!this.ctx || !this.sfxGain || this.volumes.isMuted) return;

    const now = this.ctx.currentTime;
    const freqs = [987.77, 1318.51]; // B5 -> E6

    freqs.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);

      gain.gain.setValueAtTime(0.22, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.35);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.36);
    });
  }

  /**
   * Gem pickup arpeggio.
   */
  public playGem() {
    this.initContext();
    if (!this.ctx || !this.sfxGain || this.volumes.isMuted) return;

    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5 - E5 - G5 - C6

    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);

      gain.gain.setValueAtTime(0.25, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.4);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.42);
    });
  }

  /**
   * Key pickup.
   */
  public playKey() {
    this.initContext();
    if (!this.ctx || !this.sfxGain || this.volumes.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1760, now); // A6
    osc.frequency.exponentialRampToValueAtTime(2349, now + 0.2);

    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  /**
   * Chest Unlocking.
   */
  public playChestOpen() {
    this.initContext();
    if (!this.ctx || !this.sfxGain || this.volumes.isMuted) return;

    const now = this.ctx.currentTime;

    // Heavy thud
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.frequency.setValueAtTime(90, now);
    osc1.frequency.exponentialRampToValueAtTime(30, now + 0.25);
    gain1.gain.setValueAtTime(0.4, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc1.connect(gain1);
    gain1.connect(this.sfxGain);
    osc1.start(now);
    osc1.stop(now + 0.26);

    // Shimmer fanfare
    setTimeout(() => {
      this.playGem();
    }, 150);
  }

  /**
   * Portal Activation Surge.
   */
  public playPortalActivate() {
    this.initContext();
    if (!this.ctx || !this.sfxGain || this.volumes.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.8);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.3, now + 0.4);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.86);
  }

  /**
   * Success Fanfare.
   */
  public playSuccess() {
    this.initContext();
    if (!this.ctx || !this.uiGain || this.volumes.isMuted) return;

    const now = this.ctx.currentTime;
    const chords = [
      [523.25, 659.25, 783.99], // C Major
      [659.25, 830.61, 987.77], // E Major
      [783.99, 987.77, 1174.66, 1567.98] // G Major triumphant
    ];

    chords.forEach((chord, chordIdx) => {
      chord.forEach((note) => {
        if (!this.ctx || !this.uiGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note, now + chordIdx * 0.18);

        gain.gain.setValueAtTime(0.2, now + chordIdx * 0.18);
        gain.gain.exponentialRampToValueAtTime(0.001, now + chordIdx * 0.18 + 0.6);

        osc.connect(gain);
        gain.connect(this.uiGain);
        osc.start(now + chordIdx * 0.18);
        osc.stop(now + chordIdx * 0.18 + 0.62);
      });
    });
  }

  /**
   * Correct Answer Chime — bright ascending pentatonic arpeggio (D5→F#5→A5→D6).
   * Warm and rewarding, distinctly different from coin.
   */
  public playCorrectAnswer() {
    this.initContext();
    if (!this.ctx || !this.uiGain || this.volumes.isMuted) return;

    const now = this.ctx.currentTime;
    // D5 -> F#5 -> A5 -> D6  (D Major pentatonic)
    const notes = [587.33, 739.99, 880.0, 1174.66];
    const delays = [0, 0.055, 0.11, 0.17];

    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.uiGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + delays[idx];

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0, t);
      gain.gain.linearRampToValueAtTime(0.28, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);

      osc.connect(gain);
      gain.connect(this.uiGain);
      osc.start(t);
      osc.stop(t + 0.52);
    });

    // Sparkle overtone shimmer on top
    setTimeout(() => {
      if (!this.ctx || !this.uiGain) return;
      const shim = this.ctx.createOscillator();
      const shimGain = this.ctx.createGain();
      const t2 = this.ctx.currentTime;
      shim.type = 'sine';
      shim.frequency.setValueAtTime(2637.0, t2); // E7 sparkle
      shimGain.gain.setValueAtTime(0.08, t2);
      shimGain.gain.exponentialRampToValueAtTime(0.001, t2 + 0.3);
      shim.connect(shimGain);
      shimGain.connect(this.uiGain);
      shim.start(t2);
      shim.stop(t2 + 0.31);
    }, 180);
  }

  /**
   * Incorrect Answer Buzz — descending minor two-tone thud.
   * Low, brief, clearly "wrong" but not harsh or discouraging.
   */
  public playIncorrectAnswer() {
    this.initContext();
    if (!this.ctx || !this.uiGain || this.volumes.isMuted) return;

    const now = this.ctx.currentTime;

    // Low thud #1
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(220, now);
    osc1.frequency.exponentialRampToValueAtTime(110, now + 0.18);
    gain1.gain.setValueAtTime(0.25, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc1.connect(gain1);
    gain1.connect(this.uiGain);
    osc1.start(now);
    osc1.stop(now + 0.23);

    // Low thud #2 (minor second below, 0.1s later)
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(196, now + 0.1);
    osc2.frequency.exponentialRampToValueAtTime(98, now + 0.28);
    gain2.gain.setValueAtTime(0.18, now + 0.1);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc2.connect(gain2);
    gain2.connect(this.uiGain);
    osc2.start(now + 0.1);
    osc2.stop(now + 0.33);
  }

  /**
   * Exam Passed Fanfare — triumphant five-note ascending motif.
   */
  public playExamPassed() {
    this.initContext();
    if (!this.ctx || !this.uiGain || this.volumes.isMuted) return;

    const now = this.ctx.currentTime;
    // C5 → E5 → G5 → C6 → E6 triumphant ascent
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
    const delays = [0, 0.14, 0.28, 0.42, 0.60];

    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.uiGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + delays[idx];

      osc.type = idx === 4 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      const vol = idx === 4 ? 0.35 : 0.22;
      gain.gain.setValueAtTime(0.0, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7);

      osc.connect(gain);
      gain.connect(this.uiGain);
      osc.start(t);
      osc.stop(t + 0.72);
    });
  }

  /**
   * Exam Failed — gentle descending motif, encouraging not punishing.
   */
  public playExamFailed() {
    this.initContext();
    if (!this.ctx || !this.uiGain || this.volumes.isMuted) return;

    const now = this.ctx.currentTime;
    // A4 → F4 → D4 gentle descent
    const notes = [440, 349.23, 293.66];
    const delays = [0, 0.2, 0.4];

    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.uiGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + delays[idx];

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);

      osc.connect(gain);
      gain.connect(this.uiGain);
      osc.start(t);
      osc.stop(t + 0.52);
    });
  }

  /**
   * UI Click.
   */
  public playUiClick() {
    this.initContext();
    if (!this.ctx || !this.uiGain || this.volumes.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.04);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(this.uiGain);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  private voiceGender: 'male' | 'female' = 'male';
  private activeVoiceAudio: HTMLAudioElement | null = null;

  public setVoiceGender(gender: 'male' | 'female') {
    this.voiceGender = gender;
  }

  public getVoiceGender(): 'male' | 'female' {
    return this.voiceGender;
  }

  private playAudioClip(url: string, onEnded?: () => void, _fallbackText?: string) {
    // NOTE: Web Speech API fallback intentionally removed — it sounds robotic.
    // If the MP3 fails, we simply call onEnded() silently.
    if (typeof window === 'undefined' || this.volumes.isMuted) {
      onEnded?.();
      return;
    }

    this.stopTeacherSpeech();

    const embedded = (window as unknown as { __EMBEDDED_ASSETS__?: Record<string, string> }).__EMBEDDED_ASSETS__;
    const cleanKey = url.split('?')[0].replace(/^\.\//, '').replace(/^\//, '');
    const resolvedUrl = (embedded && embedded[cleanKey]) ? embedded[cleanKey] : url;

    try {
      const audio = new Audio(resolvedUrl);
      audio.volume = Math.min(1, Math.max(0.1, this.volumes.master * this.volumes.ui));
      audio.onended = () => {
        if (this.activeVoiceAudio === audio) this.activeVoiceAudio = null;
        onEnded?.();
      };
      audio.onerror = () => {
        if (this.activeVoiceAudio === audio) this.activeVoiceAudio = null;
        onEnded?.(); // silent fail — no robotic fallback
      };
      this.activeVoiceAudio = audio;
      void audio.play().catch(() => {
        onEnded?.(); // silent fail — no robotic fallback
      });
    } catch {
      onEnded?.();
    }
  }

  public playWelcomeVoice(gender: 'male' | 'female') {
    this.setVoiceGender(gender);
    const fallback = gender === 'male'
      ? 'أهلاً بيك يا بطل، أنا معاك في الرحلة!'
      : 'أهلاً بيك يا بطل، أنا معاك في الرحلة!';
    const base = import.meta.env.BASE_URL || '/';
    this.playAudioClip(`${base}audio/feedback/welcome_${gender}.mp3`, undefined, fallback);
  }

  public playLessonPodcast(stageId: string, mode: 'podcast' | 'male' | 'female', onEnded?: () => void, fallbackText?: string) {
    // 'podcast' = ElevenLabs two-friends dialogue (best quality, human voices)
    // 'male' / 'female' = also play the podcast file; individual gender files are edge-tts fallbacks
    // We always prefer the ElevenLabs podcast for best quality.
    const preferPodcast = true; // set false to use per-gender files
    const fileMode = preferPodcast ? 'podcast' : mode;
    const cb = Date.now();
    const base = import.meta.env.BASE_URL || '/';
    this.playAudioClip(`${base}audio/lessons/${stageId}_${fileMode}.mp3?v=${cb}`, onEnded, fallbackText);
  }

  private pickVoice(lang: 'en' | 'ar', gender: 'male' | 'female'): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    const maleHints = ['shakir', 'hamed', 'maged', 'naayf', 'tarik', 'male', 'david', 'mark', 'guy'];
    const femaleHints = ['salma', 'zariyah', 'laila', 'mariam', 'hoda', 'female', 'zira', 'hazel', 'aria', 'sara'];
    const hints = gender === 'male' ? maleHints : femaleHints;

    if (lang === 'ar') {
      const egVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('ar-eg'));
      const arVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('ar'));
      const pool = egVoices.length > 0 ? egVoices : arVoices;
      if (pool.length === 0) return null;

      const genderMatch = pool.find((v) => hints.some((h) => v.name.toLowerCase().includes(h)));
      return genderMatch || pool[0];
    }

    const enVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
    if (enVoices.length === 0) return null;
    const genderMatch = enVoices.find((v) => hints.some((h) => v.name.toLowerCase().includes(h)));
    return genderMatch || enVoices[0];
  }

  /**
   * Spoken Egyptian Colloquial Arabic encouragement/feedback for answers & exams.
   * Uses pre-generated ar-EG Neural MP3 clips (Shakir Male / Salma Female).
   */
  public speakEgyptianFeedback(type: 'correct' | 'incorrect' | 'exam_passed' | 'exam_failed') {
    if (this.volumes.isMuted) return;

    const gender = this.voiceGender;
    const base = import.meta.env.BASE_URL || '/';
    if (type === 'correct') {
      const idx = Math.floor(Math.random() * 3) + 1;
      this.playAudioClip(`${base}audio/feedback/correct_${idx}_${gender}.mp3`, undefined, 'عاش يا بطل! إجابة صح مية في المية!');
    } else if (type === 'incorrect') {
      const idx = Math.floor(Math.random() * 3) + 1;
      this.playAudioClip(`${base}audio/feedback/incorrect_${idx}_${gender}.mp3`, undefined, 'ولا يهمك، ركّز شوية في الفكرة الأساسية!');
    } else if (type === 'exam_passed') {
      this.playAudioClip(`${base}audio/feedback/exam_passed_${gender}.mp3`, undefined, 'ألف مبروك يا بطل! نجحت في الاختبار بجدارة!');
    } else {
      this.playAudioClip(`${base}audio/feedback/exam_failed_${gender}.mp3`, undefined, 'معلش، راجع الدرس وحاول تاني وهتنجح المرة الجاية!');
    }
  }

  /**
   * Virtual Teacher Speech Narration (Web Speech API fallback).
   */
  public speakTeacherExplanation(text: string, lang: 'en' | 'ar', onEnded?: () => void) {
    if (typeof window === 'undefined' || !window.speechSynthesis || this.volumes.isMuted) {
      onEnded?.();
      return;
    }

    try {
      window.speechSynthesis.cancel(); // Stop any pending speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === 'ar' ? 'ar-EG' : 'en-US';
      const selectedVoice = this.pickVoice(lang, this.voiceGender);
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
      utterance.rate = lang === 'ar' ? 0.98 : 0.95;
      utterance.pitch = this.voiceGender === 'male' ? 0.86 : 1.22;
      utterance.volume = Math.min(1, this.volumes.master * this.volumes.ui);
      utterance.onend = () => onEnded?.();
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis unavailable:', e);
      onEnded?.();
    }
  }

  public stopTeacherSpeech() {
    if (this.activeVoiceAudio) {
      try {
        this.activeVoiceAudio.pause();
        this.activeVoiceAudio.currentTime = 0;
      } catch {
        // ignore audio stop errors
      }
      this.activeVoiceAudio = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }
}

export const audioManager = new AudioManager();

