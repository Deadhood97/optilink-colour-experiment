(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const video = $('jab-video');
  let stream, scanWorker, timer, generation = 0, encodeWorker, encodeGeneration = 0;
  function runWorker(path, payload, onWorker) {
    return new Promise((resolve, reject) => {
      const worker = new Worker(path, {type: 'module'});
      onWorker?.(worker);
      const timeout = setTimeout(() => finish(new Error('JAB processing timed out.')), 20000);
      function finish(error, value) {
        clearTimeout(timeout);
        worker.terminate();
        if (error) reject(error); else resolve(value);
      }
      worker.onmessage = ({data}) => data.ok ? finish(null, data.value) : finish(new Error(data.error));
      worker.onerror = () => finish(new Error('JAB processing failed.'));
      worker.postMessage(payload);
    });
  }
  $('jab-form').addEventListener('submit', async event => {
    event.preventDefault();
    const text = $('jab-text').value;
    $('jab-image').hidden = true;
    if (!text || text.length > 100 || !/^[\x20-\x7e]+$/.test(text)) {
      $('jab-encode-status').textContent = 'Enter 1–100 printable English characters.'; return;
    }
    const currentEncode = ++encodeGeneration;
    encodeWorker?.terminate();
    $('jab-encode-status').textContent = 'Generating JAB Code…';
    try {
      const image = await runWorker('jab-worker.js', {kind:'encode', text}, worker => { encodeWorker = worker; });
      if (currentEncode !== encodeGeneration) return;
      $('jab-image').src = image;
      $('jab-image').hidden = false;
      $('jab-encode-status').textContent = 'JAB Code ready. Scan it with the JAB scanner on another device.';
    } catch (error) { if (currentEncode === encodeGeneration) $('jab-encode-status').textContent = error.message; }
  });
  function stop() {
    generation++;
    clearTimeout(timer);
    scanWorker?.terminate();
    scanWorker = null;
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
    video.srcObject = null;
    video.hidden = true;
    $('jab-start').disabled = false;
    $('jab-stop').hidden = true;
  }
  function capture(source, width, height) {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1280 / Math.max(width, height));
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  }
  function show(value, elapsed) {
    $('jab-decoded').textContent = value;
    $('jab-result').hidden = false;
    $('jab-scan-status').textContent = `JAB Code decoded on this device (${elapsed} ms).`;
  }
  async function decode(image) {
    return runWorker('jab-decode-worker.js', {image}, worker => { scanWorker = worker; });
  }
  $('jab-start').addEventListener('click', async () => {
    if (!navigator.mediaDevices?.getUserMedia) { $('jab-scan-status').textContent = 'Camera access is unavailable in this browser. Open this page in Safari or Chrome over HTTPS, or import a photo.'; return; }
    stop();
    const current = generation;
    $('jab-start').disabled = true;
    $('jab-stop').hidden = false;
    $('jab-result').hidden = true;
    $('jab-scan-status').textContent = 'Requesting camera access…';
    try {
      const next = await ExperimentCamera.open(navigator.mediaDevices);
      if (current !== generation) { next.getTracks().forEach(track => track.stop()); return; }
      stream = next;
      for (const track of next.getVideoTracks()) track.addEventListener('ended', () => {
        if (current === generation) { stop(); $('jab-scan-status').textContent = 'The camera stopped. Close other camera apps and try again.'; }
      }, {once: true});
      video.srcObject = stream;
      video.hidden = false;
      await video.play();
      if (current !== generation) return;
      $('jab-scan-status').textContent = 'Scanning JAB Code… Keep the entire code in view.';
      const scan = async () => {
        if (current !== generation) return;
        if (video.videoWidth && video.videoHeight) {
          const started = performance.now();
          try {
            const value = await decode(capture(video, video.videoWidth, video.videoHeight));
            if (current !== generation) return;
            stop(); show(value, Math.round(performance.now() - started)); return;
          } catch { /* A frame without a readable code is expected. */ }
        }
        if (current === generation) timer = setTimeout(scan, 250);
      };
      scan();
    } catch (error) {
      if (current === generation) { stop(); $('jab-scan-status').textContent = ExperimentCamera.errorMessage(error); }
    }
  });
  $('jab-stop').addEventListener('click', () => { stop(); $('jab-scan-status').textContent = 'Camera stopped.'; });
  $('jab-file').addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;
    stop();
    const current = generation, started = performance.now();
    $('jab-result').hidden = true;
    $('jab-scan-status').textContent = 'Reading JAB photo…';
    let bitmap;
    try {
      if (file.size > 10 * 1024 * 1024) throw Error('Choose an image under 10 MiB.');
      bitmap = await createImageBitmap(file);
      if (current !== generation) return;
      if (bitmap.width * bitmap.height > 16000000) throw Error('Choose an image under 16 megapixels.');
      const image = capture(bitmap, bitmap.width, bitmap.height);
      bitmap.close(); bitmap = null;
      const value = await decode(image);
      if (current === generation) show(value, Math.round(performance.now() - started));
    } catch {
      if (current === generation) $('jab-scan-status').textContent = 'Could not read a JAB Code. Try a clearer photo with the entire code visible.';
    } finally { bitmap?.close(); event.target.value = ''; }
  });
  window.addEventListener('pagehide', stop);
})();
