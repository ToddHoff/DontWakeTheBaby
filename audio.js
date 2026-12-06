/*
 * Unified MP3 audio engine for Don't Wake The Baby.
 * Loads compressed assets/audio/*.mp3 files and gates all playback through
 * one master controller synced with mute, pause, ads, and tab visibility.
 */
(function () {
  "use strict";

  const MANIFEST = {
    lullaby:       "assets/audio/lullaby.mp3",
    pillow_bounce: "assets/audio/pillow_bounce.mp3",
    pillow_toss:   "assets/audio/pillow_toss.mp3",
    grab:          "assets/audio/grab.mp3",
    fling:         "assets/audio/fling.mp3",
    silent_save:   "assets/audio/silent_save.mp3",
    alarm_clang:   "assets/audio/alarm_clang.mp3",
    impact_thud:   "assets/audio/impact_thud.mp3",
    pop:           "assets/audio/pop.mp3",
    bird_squawk:   "assets/audio/bird_squawk.mp3",
    baby_stir:     "assets/audio/baby_stir.mp3",
    baby_cry:      "assets/audio/baby_cry.mp3",
    level_clear:   "assets/audio/level_clear.mp3",
    coin_upgrade:  "assets/audio/coin_upgrade.mp3",
    clock_bong:    "assets/audio/clock_bong.mp3",
    frog_ribbit:   "assets/audio/frog_ribbit.mp3",
    wolf_huff:     "assets/audio/wolf_huff.mp3",
    magic_harp:    "assets/audio/magic_harp.mp3",
    pillow_whack:  "assets/audio/pillow_whack.mp3",
    bubble_shoot:  "assets/audio/bubble_shoot.mp3",
    boss_roar:     "assets/audio/boss_roar.mp3"
  };

  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;

  const buffers = new Map();
  const rawBytes = new Map();
  let musicSource = null;
  let musicPlaying = false;
  let lastMusicRate = 1.0;
  let unlocked = false;

  let platformAudioEnabled = true;
  let userMuted = false;
  let paused = false;

  function ensureContext() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    masterGain = ctx.createGain();
    musicGain = ctx.createGain();
    sfxGain = ctx.createGain();
    musicGain.gain.value = 0.34;
    sfxGain.gain.value = 0.85;
    musicGain.connect(masterGain);
    sfxGain.connect(masterGain);
    masterGain.connect(ctx.destination);
    applyMasterState();
    return ctx;
  }

  function isAudible() {
    return platformAudioEnabled && !userMuted && !paused;
  }

  function applyMasterState() {
    if (!ctx || !masterGain) return;
    const on = isAudible();
    const now = ctx.currentTime;
    try {
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(on ? 1.0 : 0.0, now, 0.02);
    } catch (_) {
      masterGain.gain.value = on ? 1.0 : 0.0;
    }
    if (!on) {
      if (ctx.state === "running") {
        ctx.suspend().catch(() => {});
      }
    } else if (unlocked && ctx.state === "suspended") {
      ctx.resume().then(() => {
        if (musicPlaying && !musicSource) startMusicNode();
      }).catch(() => {});
    }
  }

  async function decodeAllPending() {
    const c = ensureContext();
    if (!c) return;
    const entries = [...rawBytes.entries()];
    rawBytes.clear();
    await Promise.all(entries.map(async ([key, ab]) => {
      try {
        const buf = await c.decodeAudioData(ab.slice(0));
        buffers.set(key, buf);
      } catch (_) {}
    }));
  }

  function startMusicNode() {
    if (!ctx || !musicGain || musicSource) return;
    const buf = buffers.get("lullaby");
    if (!buf) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(musicGain);
    src.onended = () => { if (musicSource === src) musicSource = null; };
    try {
      src.start(0);
      musicSource = src;
    } catch (_) {}
  }

  function stopMusicNode() {
    if (!musicSource) return;
    try { musicSource.stop(); } catch (_) {}
    try { musicSource.disconnect(); } catch (_) {}
    musicSource = null;
  }

  window.AudioEngine = {
    async preload(onProgress) {
      const keys = Object.keys(MANIFEST);
      let done = 0;
      const report = () => {
        if (typeof onProgress === "function") {
          onProgress(Math.round((done / keys.length) * 100));
        }
      };
      report();
      await Promise.all(keys.map(async key => {
        try {
          const resp = await fetch(MANIFEST[key]);
          if (resp.ok) {
            const ab = await resp.arrayBuffer();
            rawBytes.set(key, ab);
          }
        } catch (_) {}
        done++;
        report();
      }));
    },

    unlock() {
      unlocked = true;
      const c = ensureContext();
      if (!c) return;
      const finish = () => {
        decodeAllPending().then(() => {
          if (musicPlaying && !musicSource && isAudible()) startMusicNode();
        });
      };
      if (isAudible() && c.state === "suspended") {
        c.resume().then(finish).catch(finish);
      } else {
        finish();
      }
    },

    startMusic() {
      musicPlaying = true;
      if (unlocked && isAudible()) {
        if (rawBytes.size > 0) {
          decodeAllPending().then(() => {
            if (musicPlaying && !musicSource && isAudible()) startMusicNode();
          });
        } else {
          startMusicNode();
        }
      }
    },

    stopMusic() {
      musicPlaying = false;
      stopMusicNode();
    },

    setMusicRate(rate) {
      const target = Math.max(1.0, Math.min(1.12, Number(rate) || 1.0));
      if (Math.abs(target - lastMusicRate) < 0.005) return;
      lastMusicRate = target;
      if (musicSource && musicSource.playbackRate && ctx) {
        try {
          musicSource.playbackRate.cancelScheduledValues(ctx.currentTime);
          musicSource.playbackRate.setTargetAtTime(target, ctx.currentTime, 0.15);
        } catch (_) {
          musicSource.playbackRate.value = target;
        }
      }
    },

    duckMusic(ducked) {
      if (!musicGain || !ctx) return;
      const target = ducked ? 0.06 : 0.34;
      const now = ctx.currentTime;
      try {
        musicGain.gain.cancelScheduledValues(now);
        musicGain.gain.setTargetAtTime(target, now, ducked ? 0.06 : 0.18);
      } catch (_) {
        musicGain.gain.value = target;
      }
    },

    play(key, opts) {
      if (!unlocked || !isAudible() || !ctx || !sfxGain) return;
      const buf = buffers.get(key);
      if (!buf) return;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const o = opts || {};
      const rate = (o.rate || 1.0) * (o.jitter ? (1 + (Math.random() - 0.5) * o.jitter) : 1);
      src.playbackRate.value = Math.max(0.5, Math.min(2.0, rate));
      const g = ctx.createGain();
      g.gain.value = o.volume !== undefined ? o.volume : 1.0;
      src.connect(g);
      g.connect(sfxGain);
      try { src.start(0); } catch (_) {}
    },

    setPlatformAudio(enabled) {
      platformAudioEnabled = Boolean(enabled);
      applyMasterState();
    },

    setUserMuted(muted) {
      userMuted = Boolean(muted);
      applyMasterState();
    },

    isUserMuted() { return userMuted; },

    isEffectivelyMuted() { return !platformAudioEnabled || userMuted; },

    setPaused(isPaused) {
      paused = Boolean(isPaused);
      applyMasterState();
    }
  };
})();
