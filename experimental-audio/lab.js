(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  let context, stream, analyser, source, timer, generation = 0, candidate, count = 0, last = 0;
  function audioContext() { return context || (context = new (window.AudioContext || window.webkitAudioContext)()); }
  function stop() {
    generation++;
    clearInterval(timer); timer = undefined;
    source?.disconnect(); source = undefined; analyser = undefined;
    stream?.getTracks().forEach(track => track.stop()); stream = undefined;
    candidate = undefined; count = 0;
    $('start').disabled = false; $('stop').disabled = true; $('status').textContent = 'Microphone off.';
  }
  $('send').addEventListener('click', async () => {
    try {
      const ctx = audioContext(); await ctx.resume();
      const oscillator = ctx.createOscillator(), gain = ctx.createGain(), now = ctx.currentTime;
      oscillator.frequency.value = AudioSignals.signals[$('signal').value];
      gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(0.18, now + 0.03);
      gain.gain.setValueAtTime(0.18, now + 0.67); gain.gain.linearRampToValueAtTime(0, now + 0.7);
      oscillator.connect(gain); gain.connect(ctx.destination); oscillator.start(now); oscillator.stop(now + 0.71);
    } catch { $('status').textContent = 'Audio playback unavailable in this browser.'; }
  });
  $('start').addEventListener('click', async () => {
    const request = ++generation; $('start').disabled = true; $('stop').disabled = false;
    $('status').textContent = 'Requesting microphone access…';
    try {
      const ctx = audioContext(); await ctx.resume();
      if (request !== generation) return;
      const next = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false, noiseSuppression:false, autoGainControl:false}, video:false});
      if (request !== generation) { next.getTracks().forEach(track => track.stop()); return; }
      stream = next; source = ctx.createMediaStreamSource(stream); analyser = ctx.createAnalyser(); analyser.fftSize = 2048; analyser.smoothingTimeConstant = 0;
      source.connect(analyser); const spectrum = new Float32Array(analyser.frequencyBinCount);
      stream.getAudioTracks().forEach(track => track.addEventListener('ended', () => { if (request === generation) { stop(); $('status').textContent = 'Microphone stopped unexpectedly.'; } }, {once:true}));
      $('status').textContent = 'Listening locally…';
      timer = setInterval(() => {
        analyser.getFloatFrequencyData(spectrum);
        const match = AudioSignals.classify(spectrum, ctx.sampleRate, analyser.fftSize);
        if (match && match === candidate) count++; else { candidate = match; count = match ? 1 : 0; }
        if (count >= 4 && Date.now() - last > 1000) {
          last = Date.now(); count = 0; $('detected').textContent = match;
          const item = document.createElement('li'); item.textContent = `${new Date().toLocaleTimeString()} — ${match}`;
          $('history').prepend(item); while ($('history').children.length > 20) $('history').lastElementChild.remove();
        }
      }, 75);
    } catch {
      if (request === generation) { stop(); $('status').textContent = 'Microphone access failed. Check permission and use HTTPS or localhost.'; }
    }
  });
  $('stop').addEventListener('click', stop);
  window.addEventListener('pagehide', stop);
})();
