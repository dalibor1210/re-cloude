// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
window.RTS = window.RTS || {};

window.RTS.AUDIO = {
  ctx: null,
  master: null,
  musicOn: false,
  musicTimer: null,
  musicStep: 0,
  evaTimer: null,
  lastEvaTime: 0,
  lastVoiceTime: 0,
  lastSfxMap: {},

  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.42;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  },

  toggleMusic() {
    this.init();
    if (this.musicOn) this.stopMusic();
    else this.startMusic();
    return this.musicOn;
  },

  startMusic() {
    this.init();
    if (this.musicOn || !this.ctx) return;
    this.musicOn = true;
    this.musicStep = 0;
    const btn = document.getElementById('btn-music');
    if (btn) btn.style.borderColor = '#2ecc71';

    const bassPattern = [
      55, 0, 55, 55,  65.4, 0, 55, 0,
      55, 0, 55, 55,  73.4, 65.4, 58.3, 0,
      55, 0, 55, 55,  65.4, 0, 82.4, 0,
      73.4, 0, 65.4, 0, 58.3, 55, 49, 0
    ];

    this.musicTimer = setInterval(() => {
      if (!this.musicOn || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const step = this.musicStep % 32;

      if (step % 4 === 0) {
        this._tone(110, 38, 0.11, 'sine', 0.22, now);
      }
      if (step % 8 === 4 || step === 30) {
        this._noise(0.08, 1200, 'bandpass', 0.11, now);
      }
      if (step % 2 === 1) {
        this._noise(0.03, 5500, 'highpass', 0.035, now);
      }
      const freq = bassPattern[step];
      if (freq > 0) {
        this._tone(freq, freq * 0.99, 0.14, 'sawtooth', 0.11, now, 420);
        this._tone(freq * 2, freq * 2, 0.11, 'square', 0.045, now, 650);
      }
      this.musicStep++;
    }, 117);
  },

  stopMusic() {
    this.musicOn = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    const btn = document.getElementById('btn-music');
    if (btn) btn.style.borderColor = '';
  },

  _tone(fStart, fEnd, dur, type, vol, time, filterHz) {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(fStart, time);
    if (fEnd !== fStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), time + dur);
    }
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    if (filterHz) {
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(filterHz, time);
      osc.connect(flt);
      flt.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(this.master);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  },

  _noise(dur, freq, filterType, vol, time) {
    if (!this.ctx || !this.master) return;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const flt = this.ctx.createBiquadFilter();
    flt.type = filterType || 'lowpass';
    flt.frequency.setValueAtTime(freq || 1000, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    src.connect(flt);
    flt.connect(gain);
    gain.connect(this.master);
    src.start(time);
    src.stop(time + dur + 0.02);
  },

  playSfx(type, vol = 1.0) {
    this.init();
    if (!this.ctx || this.ctx.state !== 'running') return;

    const nowMs = performance.now();
    const minGap = (type === 'bullet' || type === 'autocannon') ? 55 : 40;
    if (this.lastSfxMap[type] && nowMs - this.lastSfxMap[type] < minGap) return;
    this.lastSfxMap[type] = nowMs;

    const t = this.ctx.currentTime;
    const v = Math.min(1, Math.max(0.05, vol));

    switch (type) {
      case 'bullet':
        this._noise(0.05, 1900, 'bandpass', 0.16 * v, t);
        this._tone(420, 120, 0.04, 'square', 0.08 * v, t);
        break;
      case 'autocannon':
        this._noise(0.08, 900, 'bandpass', 0.22 * v, t);
        this._tone(260, 70, 0.08, 'sawtooth', 0.14 * v, t);
        break;
      case 'sniper':
        this._noise(0.12, 3200, 'highpass', 0.24 * v, t);
        this._tone(950, 160, 0.09, 'triangle', 0.16 * v, t);
        break;
      case 'shell':
        this._tone(160, 35, 0.22, 'sine', 0.34 * v, t);
        this._noise(0.24, 520, 'lowpass', 0.28 * v, t);
        break;
      case 'arty':
      case 'bomb':
        this._tone(120, 26, 0.48, 'sine', 0.45 * v, t);
        this._noise(0.55, 360, 'lowpass', 0.38 * v, t);
        break;
      case 'rocket':
      case 'sam':
      case 'missile':
        this._noise(0.26, 1600, 'bandpass', 0.20 * v, t);
        this._tone(320, 90, 0.22, 'sawtooth', 0.10 * v, t);
        break;
      case 'flak':
        this._noise(0.11, 1400, 'bandpass', 0.22 * v, t);
        this._tone(210, 65, 0.09, 'square', 0.15 * v, t);
        break;
      case 'flame':
        this._noise(0.22, 620, 'lowpass', 0.20 * v, t);
        break;
      case 'explosion':
        this._tone(130, 28, 0.35, 'sine', 0.36 * v, t);
        this._noise(0.38, 450, 'lowpass', 0.32 * v, t);
        break;
      case 'big_explosion':
        this._tone(95, 22, 0.65, 'sine', 0.48 * v, t);
        this._noise(0.75, 320, 'lowpass', 0.44 * v, t);
        break;
      case 'jet':
        this._noise(0.85, 1100, 'bandpass', 0.24 * v, t);
        this._tone(260, 140, 0.80, 'sawtooth', 0.07 * v, t, 800);
        break;
      case 'build':
        this._tone(340, 520, 0.10, 'triangle', 0.16 * v, t);
        this._tone(520, 740, 0.12, 'triangle', 0.14 * v, t + 0.09);
        break;
      case 'click':
        this._tone(680, 520, 0.04, 'sine', 0.12 * v, t);
        break;
      case 'select':
        this._tone(540, 760, 0.06, 'sine', 0.12 * v, t);
        break;
      case 'move':
        this._tone(440, 620, 0.07, 'triangle', 0.13 * v, t);
        break;
      case 'alert':
        this._tone(880, 880, 0.12, 'square', 0.16 * v, t);
        this._tone(660, 660, 0.14, 'square', 0.16 * v, t + 0.15);
        break;
      case 'crate':
      case 'promote':
      case 'capture':
        this._tone(523, 523, 0.09, 'triangle', 0.18 * v, t);
        this._tone(659, 659, 0.09, 'triangle', 0.18 * v, t + 0.09);
        this._tone(784, 1046, 0.18, 'triangle', 0.20 * v, t + 0.18);
        break;
    }
  },

  _radioClick() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    this._noise(0.05, 2400, 'bandpass', 0.10, t);
    this._tone(1250, 980, 0.04, 'sine', 0.07, t);
  },

  eva(textOrKey, priority = false) {
    const now = performance.now();
    if (!priority && now - this.lastEvaTime < 2200) return;
    this.lastEvaTime = now;

    const i18n = window.RTS.I18N;
    const msg = (i18n && i18n.dict[i18n.lang] && i18n.dict[i18n.lang][textOrKey])
      ? i18n.t(textOrKey)
      : textOrKey;

    const bar = document.getElementById('eva-bar');
    const txt = document.getElementById('eva-text');
    if (bar && txt) {
      txt.textContent = msg;
      bar.classList.remove('hidden');
      clearTimeout(this.evaTimer);
      this.evaTimer = setTimeout(() => bar.classList.add('hidden'), 4200);
    }

    this._radioClick();
    this._speak(msg, 1.04, 0.95);
  },

  unitVoice(action = 'select') {
    const now = performance.now();
    if (now - this.lastVoiceTime < 1600) return;
    this.lastVoiceTime = now;

    const lang = (window.RTS.I18N && window.RTS.I18N.lang) || 'hr';
    const lines = {
      hr: {
        select: ['Spremni!', 'Zapovijedajte!', 'Postrojba čeka!', 'Na položaju!'],
        move: ['Krećemo!', 'Razumijem!', 'Idemo naprijed!', 'Odmah!'],
        attack: ['Otvaramo vatru!', 'Meta uočena!', 'U napad!']
      },
      de: {
        select: ['Bereit!', 'Befehl?', 'Einheit meldet sich!'],
        move: ['Verstanden!', 'In Bewegung!', 'Sofort!'],
        attack: ['Feuer frei!', 'Ziel erfasst!', 'Angriff!']
      },
      en: {
        select: ['Ready!', 'Awaiting orders!', 'Reporting in!'],
        move: ['Moving out!', 'Affirmative!', 'On our way!'],
        attack: ['Engaging target!', 'Opening fire!', 'Attacking!']
      }
    };

    const pool = (lines[lang] || lines.hr)[action] || lines.hr.select;
    const phrase = pool[Math.floor(Math.random() * pool.length)];
    this.playSfx(action === 'select' ? 'select' : 'move', 0.7);
    this._speak(phrase, 1.12, 0.88);
  },

  _speak(text, rate = 1.0, pitch = 1.0) {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      // Valovi se na hrvatskom izgovaraju riječima: „Val jedan od četiri”
      const WORDS = ['nula', 'jedan', 'dva', 'tri', 'četiri', 'pet', 'šest', 'sedam', 'osam', 'devet', 'deset'];
      const spoken = String(text).replace(/^Val (\d+)(?: od |\/)(\d+)$/, (m, a, b) => `Val ${WORDS[a] || a} od ${WORDS[b] || b}`);
      const u = new SpeechSynthesisUtterance(spoken);
      u.lang = window.RTS.I18N ? window.RTS.I18N.voiceLocale() : 'hr-HR';
      u.rate = rate;
      u.pitch = pitch;
      u.volume = 0.72;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }
};
