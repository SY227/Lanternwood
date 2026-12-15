/* Offline recordings first. iOS uses native file playback; browsers use HTML audio. */
(function (root) {
  'use strict';
  function create(options) {
    let epoch = 0, audio = null, watchdog = null, mode = 'idle';
    let nativeRequestID = null, serial = 0, lastPlayback = 'Not played yet', lastFailure = '';
    const nativeExpected = !!root.__lumisBootstrap;
    const nativeHandler = root.__lumisBootstrap?.offlineNarration === true
      ? root.webkit?.messageHandlers?.lumis : null;
    const requestPrefix = 'voice-' + Math.random().toString(36).slice(2) + '-';
    const later = options.setTimeout || root.setTimeout.bind(root);
    const cancel = options.clearTimeout || root.clearTimeout.bind(root);
    function stopNative() {
      const id = nativeRequestID;
      nativeRequestID = null;
      if (!id || !nativeHandler) return;
      try {
        Promise.resolve(nativeHandler.postMessage({type:'stopOfflineNarration',requestID:id})).catch(()=>{});
      } catch (_) {}
    }
    function stop() {
      epoch++;
      stopNative();
      if (watchdog !== null) cancel(watchdog);
      watchdog = null;
      if (audio) {
        audio.onended = audio.onerror = null;
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        audio = null;
      }
      mode = 'idle';
      options.duck?.(false);
    }
    function speak(text, onEnd) {
      stop();
      const run = epoch;
      let ended = false, failureReported = false;
      const finish = () => {
        if (run !== epoch || ended) return;
        ended = true;
        if (watchdog !== null) cancel(watchdog);
        watchdog = null;
        nativeRequestID = null;
        options.duck?.(false);
        mode = 'idle';
        onEnd?.();
      };
      if (!options.enabled() || !options.active()) {
        mode = 'silent';
        watchdog = later(finish, 1600);
        return mode;
      }
      options.duck?.(true);
      const playbackFailed = (reason = 'recording-playback') => {
        if (run !== epoch || ended || failureReported) return;
        failureReported = true;
        if (watchdog !== null) cancel(watchdog);
        watchdog = null;
        stopNative();
        lastFailure = reason;
        lastPlayback = 'ElevenLabs playback failed';
        if (audio) {
          audio.onended = audio.onerror = null;
          audio.pause();audio.removeAttribute('src');audio.load();audio = null;
        }
        mode = 'error';options.duck?.(false);
        // Keep visual teaching/navigation responsive; never substitute a voice.
        watchdog = later(finish, 1600);
      };
      const clip = root.STAR_CUP_VOICES?.clips?.[text];
      // Only packaged relative audio is accepted; a manifest cannot request a remote service.
      if (!clip || !/^audio\/[a-f0-9]{64}\.mp3$/.test(clip.src)) {
        playbackFailed('recording-not-found');
        return mode;
      }
      mode = 'elevenlabs';
      if (nativeExpected && !nativeHandler) {
        playbackFailed('native-player-not-installed');
        return mode;
      }
      if (nativeHandler) {
        const id = requestPrefix + (++serial);
        nativeRequestID = id;
        try {
          const promise = nativeHandler.postMessage({type:'playOfflineNarration',src:clip.src,requestID:id});
          if (!promise || typeof promise.then !== 'function') throw new Error('missing native reply');
          promise.then(result => {
            if (run !== epoch || ended || failureReported) return;
            nativeRequestID = null;
            if (result?.status === 'ended') {
              lastPlayback = 'ElevenLabs · iOS native playback';lastFailure = '';finish();
            } else if (result?.status === 'cancelled') {
              mode = 'idle';
              if (watchdog !== null) cancel(watchdog);
              watchdog = null;options.duck?.(false);
            } else playbackFailed('native-' + (result?.code || 'playback'));
          }).catch(() => { if (run === epoch && !ended) playbackFailed('native-bridge'); });
          const seconds = Number(clip.durationSeconds);
          watchdog = later(() => { if (run === epoch && !ended) playbackFailed('native-timeout'); },
            Number.isFinite(seconds) && seconds > 0 ? Math.min(310000, Math.max(10000,(seconds+8)*1000)) : 45000);
        } catch (_) { playbackFailed('native-bridge'); }
        return mode;
      }
      try {
        audio = new root.Audio(clip.src);
        audio.preload = 'auto'; audio.volume = .9;
        audio.setAttribute('playsinline', '');
        audio.onended = () => { lastPlayback = 'ElevenLabs · browser playback';lastFailure = '';finish(); };
        audio.onerror = () => playbackFailed('browser-decode');
        const promise = audio.play();
        if (promise?.catch) promise.catch(() => { if (run === epoch && !ended) playbackFailed('browser-playback'); });
        watchdog = later(() => { if (run === epoch && !ended) playbackFailed('browser-timeout'); }, 45000);
      } catch (_) { playbackFailed('browser-playback'); }
      return mode;
    }
    return Object.freeze({speak, stop, mode: () => mode,
      diagnostics: () => ({lastPlayback,lastFailure,nativePlayback:!!nativeHandler,version:'4.0.1'})});
  }
  root.STAR_CUP_NARRATOR = Object.freeze({create});
})(typeof window === 'undefined' ? globalThis : window);
