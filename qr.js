(function (root) {
  'use strict';
  // Every colour is dark enough to stand out against the white quiet zone.
  const palettes = {
    mixed: ['#14285a', '#692044', '#14503d'],
    blue: ['#14285a'],
    purple: ['#552060'],
    black: ['#000000']
  };
  function make(text, palette, generator) {
    if (!text || text.length > 200 || !/^[\x20-\x7e]+$/.test(text)) throw Error('Enter 1–200 printable English characters.');
    if (!Object.hasOwn(palettes, palette)) throw Error('Choose a valid colour.');
    const code = generator(0, 'M');
    code.addData(text, 'Byte');
    code.make();
    return code;
  }
  function draw(canvas, code, palette) {
    const colours = palettes[palette];
    if (!colours) throw Error('Choose a valid colour.');
    const count = code.getModuleCount();
    const scale = Math.max(1, Math.floor(480 / (count + 8)));
    canvas.width = canvas.height = (count + 8) * scale;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let row = 0; row < count; row++) for (let col = 0; col < count; col++) {
      if (code.isDark(row, col)) {
        ctx.fillStyle = colours[(row + col * 2) % colours.length];
        ctx.fillRect((col + 4) * scale, (row + 4) * scale, scale, scale);
      }
    }
  }
  const api = { palettes, make, draw };
  if (typeof module !== 'undefined') module.exports = api;
  root.ColourQR = api;
})(globalThis);
