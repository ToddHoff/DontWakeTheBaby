/*
 * Playgama Bridge v2 platform & telemetry layer for Don't Wake The Baby.
 * Game code talks exclusively to window.Platform.
 */
(function () {
  "use strict";

  const GAME_VERSION = "__GAME_VERSION__".startsWith("__") ? "1.0.0" : "__GAME_VERSION__";
  const SAVE_KEY = "dwtb_save_v1";
  const LEADERBOARD_ID = "high_score";

  const pauseHandlers = [];
  const resumeHandlers = [];
  const audioHandlers = [];

  let isPaused = false;
  let adActive = false;
  let adSince = 0;
  let loaded = false;
  let saveChain = Promise.resolve();

  const visible = () => document.visibilityState !== "hidden";

  function firePause(paused) {
    if (paused === isPaused) return;
    isPaused = paused;
    (paused ? pauseHandlers : resumeHandlers).forEach(fn => {
      try { fn(); } catch (_) {}
    });
  }

  function adFinished() {
    adActive = false;
    adSince = 0;
    setTimeout(() => {
      if (!adActive && isPaused && visible()) firePause(false);
    }, 600);
  }

  /* ---------- Playgama Bridge v2 adapter ---------- */
  function bridgeAdapter(bridge) {
    const EV = bridge.EVENT_NAME || {};

    let pendingReward = null;
    if (bridge.advertisement && typeof bridge.advertisement.on === "function") {
      bridge.advertisement.on(EV.REWARDED_STATE_CHANGED || "rewarded_state_changed", state => {
        if (state === "opened") { adActive = true; firePause(true); }
        if (!pendingReward) return;
        if (state === "rewarded") pendingReward.earned = true;
        if (state === "closed" || state === "failed") {
          const p = pendingReward;
          pendingReward = null;
          p.resolve(p.earned);
          adFinished();
        }
      });
    }

    let pendingInterstitial = null;
    if (bridge.advertisement && typeof bridge.advertisement.on === "function") {
      bridge.advertisement.on(EV.INTERSTITIAL_STATE_CHANGED || "interstitial_state_changed", state => {
        if (state === "opened") { adActive = true; firePause(true); }
        if (pendingInterstitial && (state === "closed" || state === "failed")) {
          const resolve = pendingInterstitial;
          pendingInterstitial = null;
          resolve();
          adFinished();
        }
      });
    }

    return {
      name: "bridge:" + ((bridge.platform && bridge.platform.id) || "unknown"),
      setLoadingProgress(pct) {
        if (typeof bridge.setGameLoadingProgress === "function") {
          try { bridge.setGameLoadingProgress(Math.max(0, Math.min(100, Math.round(pct)))); } catch (_) {}
        }
      },
      gameReady() {
        if (bridge.platform && typeof bridge.platform.sendMessage === "function") {
          bridge.platform.sendMessage("game_ready");
        }
      },
      async load() {
        if (!bridge.storage || typeof bridge.storage.get !== "function") return null;
        const res = await bridge.storage.get([SAVE_KEY]);
        const raw = Array.isArray(res) ? res[0] : (res && typeof res === "object" && SAVE_KEY in res ? res[SAVE_KEY] : res);
        if (!raw) return null;
        return typeof raw === "string" ? JSON.parse(raw) : raw;
      },
      save(obj) {
        if (!bridge.storage || typeof bridge.storage.set !== "function") return Promise.resolve();
        return bridge.storage.set(SAVE_KEY, JSON.stringify(obj));
      },
      sendScore(value) {
        const t = bridge.leaderboards && bridge.leaderboards.type;
        if (!t || t === "not_available") return Promise.resolve();
        return bridge.leaderboards.setScore(LEADERBOARD_ID, Math.floor(value));
      },
      leaderboardType() {
        return (bridge.leaderboards && bridge.leaderboards.type) || "not_available";
      },
      topScores() {
        if (!bridge.leaderboards || typeof bridge.leaderboards.getEntries !== "function") return Promise.resolve([]);
        return bridge.leaderboards.getEntries(LEADERBOARD_ID);
      },
      showLeaderboard() {
        if (!bridge.leaderboards || typeof bridge.leaderboards.showNativePopup !== "function") return Promise.resolve();
        return bridge.leaderboards.showNativePopup(LEADERBOARD_ID);
      },
      playerId() { return bridge.player && bridge.player.id; },
      language() { return (bridge.platform && bridge.platform.language) || "en"; },
      audioEnabled() { return !bridge.platform || bridge.platform.isAudioEnabled !== false; },
      deviceType() { return (bridge.device && bridge.device.type) || "desktop"; },
      isExternalLinksAllowed() { return Boolean(bridge.platform && bridge.platform.isExternalLinksAllowed); },
      isRewardedSupported() { return Boolean(bridge.advertisement && bridge.advertisement.isRewardedSupported); },
      rewarded(placement) {
        if (!bridge.advertisement || !bridge.advertisement.isRewardedSupported || pendingReward) {
          return Promise.resolve(false);
        }
        return new Promise(resolve => {
          pendingReward = { resolve, earned: false };
          adActive = true;
          adSince = Date.now();
          bridge.advertisement.showRewarded(placement);
        });
      },
      interstitial(placement) {
        if (!bridge.advertisement || !bridge.advertisement.isInterstitialSupported) {
          return Promise.resolve();
        }
        return new Promise(resolve => {
          pendingInterstitial = resolve;
          adActive = true;
          adSince = Date.now();
          bridge.advertisement.showInterstitial(placement);
          // Safety release if the platform skips the ad without emitting closed/failed
          setTimeout(() => {
            if (pendingInterstitial === resolve) {
              pendingInterstitial = null;
              resolve();
              adFinished();
            }
          }, 1600);
        });
      },
      settleAds() {
        if (pendingReward) {
          const p = pendingReward;
          pendingReward = null;
          p.resolve(p.earned);
        }
        if (pendingInterstitial) {
          const r = pendingInterstitial;
          pendingInterstitial = null;
          r();
        }
        adActive = false;
        adSince = 0;
      },
      track(eventName, data) {
        if (bridge.analytics && typeof bridge.analytics.send === "function") {
          try { bridge.analytics.send(eventName, data || {}); } catch (_) {}
        }
      },
      wire() {
        if (bridge.platform && typeof bridge.platform.on === "function") {
          bridge.platform.on(EV.PAUSE_STATE_CHANGED || "pause_state_changed", paused => firePause(Boolean(paused)));
          bridge.platform.on(EV.AUDIO_STATE_CHANGED || "audio_state_changed", enabled => {
            audioHandlers.forEach(fn => { try { fn(Boolean(enabled)); } catch (_) {} });
          });
        }
      }
    };
  }

  /* ---------- Offline in-memory fallback (only when CDN bridge script is unreachable) ---------- */
  let memSave = null;
  const fallback = {
    name: "offline-fallback",
    setLoadingProgress() {},
    gameReady() {},
    async load() { return memSave ? JSON.parse(memSave) : null; },
    async save(obj) { memSave = JSON.stringify(obj); },
    async sendScore() {},
    leaderboardType() { return "not_available"; },
    async topScores() { return []; },
    async showLeaderboard() {},
    playerId() { return null; },
    language() { return "en"; },
    audioEnabled() { return true; },
    deviceType() {
      const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      return coarse ? "mobile" : "desktop";
    },
    isExternalLinksAllowed() { return false; },
    isRewardedSupported() { return false; },
    async rewarded() { return false; },
    async interstitial() {},
    settleAds() {},
    track() {},
    wire() {}
  };

  let impl = fallback;

  /* ---------- Aggregated 30s Performance Telemetry ---------- */
  const perf = {
    targetFps: 60,
    windowStart: 0,
    activeMs: 0,
    frameTimes: [],
    over50: 0,
    over100: 0,
    over250: 0,
    over500: 0,
    over1000: 0,
    jsErrors: 0,
    rejections: 0,
    reset(now) {
      this.windowStart = now;
      this.activeMs = 0;
      this.frameTimes.length = 0;
      this.over50 = 0;
      this.over100 = 0;
      this.over250 = 0;
      this.over500 = 0;
      this.over1000 = 0;
      this.jsErrors = 0;
      this.rejections = 0;
    },
    flush(now) {
      const n = this.frameTimes.length;
      if (n < 15 || this.activeMs < 1000) {
        this.reset(now);
        return;
      }
      const sorted = this.frameTimes.slice().sort((a, b) => a - b);
      const pct = p => sorted[Math.min(n - 1, Math.floor(p * n))];
      const p50 = pct(0.50);
      const p95 = pct(0.95);
      const p99 = pct(0.99);
      const maxMs = sorted[n - 1];
      const fpsAvg = Math.round((n / (this.activeMs / 1000)) * 10) / 10;
      const p90FrameMs = pct(0.90);
      const fpsP10 = p90FrameMs > 0 ? Math.round((1000 / p90FrameMs) * 10) / 10 : this.targetFps;

      const payload = {
        target_fps: this.targetFps,
        window_ms: Math.round(now - this.windowStart),
        active_ms: Math.round(this.activeMs),
        frame_count: n,
        fps_avg: fpsAvg,
        fps_p10: fpsP10,
        frame_time_p50_ms: Math.round(p50 * 10) / 10,
        frame_time_p95_ms: Math.round(p95 * 10) / 10,
        frame_time_p99_ms: Math.round(p99 * 10) / 10,
        frame_time_max_ms: Math.round(maxMs * 10) / 10,
        frames_over_50ms: this.over50,
        frames_over_100ms: this.over100,
        frames_over_250ms: this.over250,
        frames_over_500ms: this.over500,
        frames_over_1000ms: this.over1000,
        js_error_count: this.jsErrors,
        unhandled_rejection_count: this.rejections,
        game_version: GAME_VERSION
      };
      if (performance && performance.memory && typeof performance.memory.usedJSHeapSize === "number") {
        payload.memory_used_mb = Math.round((performance.memory.usedJSHeapSize / (1024 * 1024)) * 10) / 10;
        payload.memory_measurement_supported = true;
        payload.memory_measurement_type = "js_heap";
      }
      impl.track("performance_sample", payload);
      this.reset(now);
    }
  };

  window.addEventListener("error", () => { perf.jsErrors++; });
  window.addEventListener("unhandledrejection", () => { perf.rejections++; });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      firePause(true);
    } else if (!adActive) {
      firePause(false);
    }
  });
  window.addEventListener("blur", () => { firePause(true); });
  window.addEventListener("focus", () => { if (!adActive && visible()) firePause(false); });

  window.Platform = {
    version: GAME_VERSION,
    get name() { return impl.name; },
    get paused() { return isPaused; },
    async init() {
      const bridge = window.bridge;
      if (bridge && typeof bridge.initialize === "function") {
        try {
          // Set gameVersion as early as possible before initialize()
          try { bridge.gameVersion = GAME_VERSION; } catch (_) {}
          await bridge.initialize();
          impl = bridgeAdapter(bridge);
        } catch (e) {
          console.warn("Playgama Bridge init failed; using fallback.", e);
        }
      }
      impl.wire();
      perf.reset(performance.now());
      return impl.name;
    },
    setLoadingProgress: pct => impl.setLoadingProgress(pct),
    gameReady: () => impl.gameReady(),
    async load() {
      try { return await impl.load(); }
      catch (_) { return null; }
      finally { loaded = true; }
    },
    save(obj) {
      if (!loaded) return Promise.resolve();
      saveChain = saveChain.then(() => impl.save(obj)).catch(() => {});
      return saveChain;
    },
    sendScore: v => Promise.resolve().then(() => impl.sendScore(v)).catch(() => {}),
    leaderboardType: () => { try { return impl.leaderboardType(); } catch (_) { return "not_available"; } },
    topScores: () => Promise.resolve().then(() => impl.topScores()).then(r => Array.isArray(r) ? r : []).catch(() => []),
    showLeaderboard: () => Promise.resolve().then(() => impl.showLeaderboard()).catch(() => {}),
    playerId: () => { try { return impl.playerId(); } catch (_) { return null; } },
    language: () => {
      try {
        const lang = String(impl.language() || "en").slice(0, 2).toLowerCase();
        return lang || "en";
      } catch (_) { return "en"; }
    },
    audioEnabled: () => { try { return impl.audioEnabled(); } catch (_) { return true; } },
    deviceType: () => { try { return impl.deviceType(); } catch (_) { return "desktop"; } },
    isExternalLinksAllowed: () => { try { return impl.isExternalLinksAllowed(); } catch (_) { return false; } },
    isRewardedSupported: () => { try { return impl.isRewardedSupported(); } catch (_) { return false; } },
    rewarded: placement => Promise.resolve().then(() => impl.rewarded(placement)).catch(() => false),
    interstitial: placement => Promise.resolve().then(() => impl.interstitial(placement)).catch(() => {}),
    playerTouched() {
      if (!visible()) return;
      if (adActive && adSince && Date.now() - adSince > 1200 && impl.settleAds) {
        impl.settleAds();
      }
      if (isPaused && !adActive) firePause(false);
    },
    onPause: fn => pauseHandlers.push(fn),
    onResume: fn => resumeHandlers.push(fn),
    onAudioChange: fn => audioHandlers.push(fn),
    trackEvent(name, data) {
      impl.track(name, data);
    },
    recordFrame(dtMs, activePlaying) {
      if (!activePlaying || isPaused || !visible()) return;
      // Ignore huge tab-return spikes so background time never pollutes frame samples
      if (dtMs <= 0 || dtMs > 5000) return;
      const now = performance.now();
      if (!perf.windowStart) perf.reset(now);
      perf.activeMs += dtMs;
      perf.frameTimes.push(dtMs);
      if (dtMs > 50) perf.over50++;
      if (dtMs > 100) perf.over100++;
      if (dtMs > 250) perf.over250++;
      if (dtMs > 500) perf.over500++;
      if (dtMs > 1000) perf.over1000++;
      if (now - perf.windowStart >= 30000) {
        perf.flush(now);
      }
    }
  };
})();
