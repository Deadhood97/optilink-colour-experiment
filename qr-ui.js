(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const video = $('video'), status = $('scan-status');
  let stream, timer, generation = 0;
  $('qr-form').addEventListener('submit', e => {
    e.preventDefault();
    $('qr-canvas').hidden = true;
    try {
      const palette = $('qr-palette').value;
      const code = ColourQR.make($('qr-text').value, palette, qrcode);
      ColourQR.draw($('qr-canvas'), code, palette);
      $('qr-canvas').hidden = false;
      $('qr-status').textContent = 'QR code ready. Scan it on another device.';
    } catch (error) { $('qr-status').textContent = error.message || 'Could not make the QR code.'; }
  });
  $('qr-form').requestSubmit();

  function stop() {
    generation++;
    clearTimeout(timer);
    if (stream) stream.getTracks().forEach(track => track.stop());
    stream = null;
    video.srcObject = null;
    video.hidden = true;
    $('camera-start').disabled = false;
    $('camera-stop').hidden = true;
  }
  function decode(source, width, height) {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1280 / Math.max(width, height));
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext('2d', {willReadFrequently: true});
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    return jsQR(pixels.data, canvas.width, canvas.height);
  }
  function show(code) {
    $('decoded').textContent = code.data;
    $('scan-result').hidden = false;
    status.textContent = 'QR code decoded.';
  }
  $('camera-start').addEventListener('click', async () => {
    if (!navigator.mediaDevices?.getUserMedia) { status.textContent = 'Camera unavailable. Use HTTPS or import a photo.'; return; }
    stop();
    const current = generation;
    $('camera-start').disabled = true;
    $('camera-stop').hidden = false;
    status.textContent = 'Requesting camera access…';
    try {
      const next = await navigator.mediaDevices.getUserMedia({video: {facingMode: {ideal: 'environment'}}, audio: false});
      if (current !== generation) { next.getTracks().forEach(track => track.stop()); return; }
      stream = next;
      video.srcObject = stream;
      video.hidden = false;
      await video.play();
      if (current !== generation) return;
      status.textContent = 'Scanning… Point the camera at a QR code.';
      const scan = () => {
        if (current !== generation) return;
        try {
          if (video.videoWidth && video.videoHeight) {
            const code = decode(video, video.videoWidth, video.videoHeight);
            if (code) { stop(); show(code); return; }
          }
          timer = setTimeout(scan, 200);
        } catch { stop(); status.textContent = 'Camera scan failed. Try again or import a photo.'; }
      };
      scan();
    } catch {
      if (current === generation) { stop(); status.textContent = 'Could not start the camera. Check permission or import a photo.'; }
    }
  });
  $('camera-stop').addEventListener('click', () => { stop(); status.textContent = 'Camera stopped.'; });
  $('qr-image').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    stop();
    const current = generation;
    $('scan-result').hidden = true;
    status.textContent = 'Reading photo…';
    let bitmap;
    try {
      if (file.size > 10 * 1024 * 1024) throw Error('Choose an image under 10 MiB.');
      bitmap = await createImageBitmap(file);
      if (current !== generation) return;
      if (bitmap.width * bitmap.height > 16000000) throw Error('Choose an image under 16 megapixels.');
      const code = decode(bitmap, bitmap.width, bitmap.height);
      if (!code) throw Error('No QR code found. Try a clearer photo.');
      show(code);
    } catch (error) {
      if (current === generation) status.textContent = error.message || 'Could not read this photo.';
    } finally { bitmap?.close(); }
  });
  window.addEventListener('pagehide', stop);
})();
