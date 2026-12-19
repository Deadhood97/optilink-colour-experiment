const { test } = require('node:test');
const assert = require('node:assert/strict');
const qrcode = require('./vendor/qrcode-generator.js');
const jsQR = require('./vendor/jsQR.js');
const qr = require('./qr.js');

function raster() {
  return {
    width: 0, height: 0,
    getContext() {
      const canvas = this;
      let data;
      return {
        set fillStyle(value) { this.colour = value; },
        fillRect(x, y, w, h) {
          if (!data) data = canvas.data = new Uint8ClampedArray(canvas.width * canvas.height * 4);
          const rgb = [1, 3, 5].map(i => parseInt(this.colour.slice(i, i + 2), 16));
          for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) {
            const i = (yy * canvas.width + xx) * 4;
            data.set([...rgb, 255], i);
          }
        }
      };
    }
  };
}
test('each palette round trips through a real QR decoder', () => {
  for (const palette of Object.keys(qr.palettes)) for (const value of ['Hello from OptiLink!', '1234567890 '.repeat(18)]) {
    const canvas = raster();
    qr.draw(canvas, qr.make(value, palette, qrcode), palette);
    const decoded = jsQR(canvas.data, canvas.width, canvas.height);
    assert.equal(decoded?.data, value, palette);
  }
});
test('invalid input and palettes are rejected', () => {
  for (const text of ['', 'x'.repeat(201), 'hello\nworld', 'é']) assert.throws(() => qr.make(text, 'mixed', qrcode));
  assert.throws(() => qr.make('hello', 'unknown', qrcode));
});
