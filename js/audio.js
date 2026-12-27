/* =========================================================
   ZOMBIE SHOOTER — Motor de Audio Retro 8-Bit (Web Audio)
   ========================================================= */

window.RetroAudio = (function () {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;
  let musicMode = 'off'; // 'off' | 'normal' | 'boss'

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type, volume, endFreq) {
    if (muted) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(volume || 0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function playNoise(duration, volume, filterFreq) {
    if (muted) return;
    const ac = ensureContext();
    if (!ac) return;
    const bufferSize = Math.max(1, Math.floor(ac.sampleRate * duration));
    const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ac.createBufferSource();
    src.buffer = buffer;

    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq || 1400;

    const gain = ac.createGain();
    const now = ac.currentTime;
    gain.gain.setValueAtTime(volume || 0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(now);
  }

  function playShoot(weaponId) {
    if (weaponId === 'shotgun') {
      playNoise(0.22, 0.28, 950);
      playTone(150, 0.16, 'sawtooth', 0.22, 42);
    } else if (weaponId === 'smg') {
      playNoise(0.07, 0.14, 2400);
      playTone(340, 0.06, 'square', 0.11, 110);
    } else if (weaponId === 'flamethrower') {
      playNoise(0.11, 0.15, 720);
      playTone(95 + Math.random() * 35, 0.09, 'sawtooth', 0.06, 65);
    } else {
      playNoise(0.11, 0.2, 1800);
      playTone(260, 0.09, 'square', 0.15, 75);
    }
  }

  function playEmpty() {
    playTone(620, 0.035, 'square', 0.08, 400);
  }

  function playReload() {
    playTone(320, 0.06, 'square', 0.09, 240);
    setTimeout(() => playTone(520, 0.08, 'square', 0.1, 760), 140);
  }

  function playHeadshot() {
    playTone(880, 0.06, 'square', 0.13, 1320);
    setTimeout(() => playTone(1320, 0.09, 'triangle', 0.14, 1760), 50);
  }

  function playZombieHit() {
    playTone(170, 0.05, 'sawtooth', 0.09, 95);
  }

  function playZombieDie() {
    playTone(190, 0.18, 'sawtooth', 0.12, 48);
    playNoise(0.12, 0.08, 600);
  }

  function playPlayerHurt() {
    playTone(125, 0.18, 'sawtooth', 0.22, 50);
    playNoise(0.14, 0.18, 700);
  }

  function playMedkit() {
    playTone(523, 0.07, 'square', 0.12);
    setTimeout(() => playTone(659, 0.07, 'square', 0.12), 70);
    setTimeout(() => playTone(784, 0.12, 'square', 0.13), 140);
  }

  function playOrbPop() {
    playTone(420, 0.08, 'triangle', 0.13, 860);
    playNoise(0.08, 0.12, 2200);
  }

  function playBossRoar() {
    playTone(110, 0.45, 'sawtooth', 0.22, 42);
    playNoise(0.38, 0.16, 480);
  }

  function playWaveClear() {
    const notes = [440, 554, 659, 880];
    notes.forEach((n, idx) => {
      setTimeout(() => playTone(n, 0.11, 'square', 0.11), idx * 90);
    });
  }

  function playGameOver() {
    const notes = [330, 294, 247, 165];
    notes.forEach((n, idx) => {
      setTimeout(() => playTone(n, 0.22, 'sawtooth', 0.14), idx * 170);
    });
  }

  function playVictory() {
    const notes = [523, 659, 784, 1046, 784, 1046];
    notes.forEach((n, idx) => {
      setTimeout(() => playTone(n, 0.14, 'square', 0.13), idx * 120);
    });
  }

  // Línea de bajo retro sutil durante la acción
  const NORMAL_BASS = [82, 0, 82, 98, 110, 0, 98, 73];
  const BOSS_BASS = [98, 98, 116, 98, 130, 116, 98, 87];

  function setMusic(mode) {
    if (musicMode === mode) return;
    musicMode = mode;
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
    if (mode === 'off') return;
    musicStep = 0;
    const interval = mode === 'boss' ? 190 : 250;
    musicTimer = setInterval(() => {
      if (muted || musicMode === 'off') return;
      const pattern = musicMode === 'boss' ? BOSS_BASS : NORMAL_BASS;
      const note = pattern[musicStep % pattern.length];
      musicStep++;
      if (note > 0) {
        playTone(note, 0.13, 'triangle', 0.055, note * 0.96);
      }
    }, interval);
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  function isMuted() {
    return muted;
  }

  return {
    ensureContext,
    playShoot,
    playEmpty,
    playReload,
    playHeadshot,
    playZombieHit,
    playZombieDie,
    playPlayerHurt,
    playMedkit,
    playOrbPop,
    playBossRoar,
    playWaveClear,
    playGameOver,
    playVictory,
    setMusic,
    toggleMute,
    isMuted
  };
})();
