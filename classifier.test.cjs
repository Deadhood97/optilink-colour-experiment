const { test } = require('node:test');
const assert = require('node:assert/strict');
const lab = require('./classifier.js');

const samples = n => lab.pattern(n).map(i => [...lab.colours[i]]);

test('all supported patterns have 64 cells, calibration cells, and exercise every class', () => {
  for (const n of [2, 4, 8]) {
    const pattern = lab.pattern(n);
    assert.equal(pattern.length, 64);
    assert.deepEqual(pattern.slice(0, n), Array.from({ length: n }, (_, i) => i));
    for (let i = 0; i < n; i++) assert.ok(pattern.slice(n).includes(i));
    const result = lab.evaluate(samples(n), n);
    assert.equal(result.exact, true);
    assert.equal(result.tested, 64 - n);
    assert.equal(result.matrix.flat().reduce((a, b) => a + b, 0), 64 - n);
    assert.equal(result.wrong, 0);
    assert.equal(result.rejected, 0);
  }
});

test('uniform brightness and channel shifts are calibrated from the image', () => {
  for (const n of [2, 4, 8]) {
    const transformed = samples(n).map(rgb => rgb.map((v, i) => Math.round(v * 0.65 + [15, 25, 35][i])));
    assert.equal(lab.evaluate(transformed, n).exact, true);
  }
});

test('wrong and ambiguous cells are counted in the correct matrix columns', () => {
  for (const n of [2, 4, 8]) {
    const input = samples(n), expected = lab.pattern(n);
    const wrongIndex = n, rejectedIndex = n + 1;
    const wrongClass = (expected[wrongIndex] + 1) % n;
    input[wrongIndex] = [...lab.colours[wrongClass]];
    input[rejectedIndex] = [127.5, 127.5, 127.5];
    const result = lab.evaluate(input, n);
    assert.equal(result.wrong, 1);
    assert.equal(result.rejected, 1);
    assert.equal(result.exact, false);
    assert.equal(result.matrix[expected[wrongIndex]][wrongClass], 1);
    assert.equal(result.matrix[expected[rejectedIndex]][n], 1);
  }
});

test('distance and ambiguity thresholds reject unsuitable samples', () => {
  const refs = [[0, 0, 0], [255, 255, 255]];
  assert.equal(lab.classify([0, 0, 0], refs), 0);
  assert.equal(lab.classify([127.5, 127.5, 127.5], refs), null);
  assert.equal(lab.classify([255, 0, 0], refs), null);
  assert.equal(lab.classify([0, 0, 0], [[0, 0, 0], [0, 0, 0]]), null);
  assert.equal(lab.classify([150, 0, 0], [[0, 0, 0], [255, 255, 255]]), 0);
  assert.equal(lab.classify([151, 0, 0], [[0, 0, 0], [255, 255, 255]]), null);
});

test('invalid palettes, sample counts, channels and ranges are rejected', () => {
  for (const n of [0, 3, 16, '2', null]) assert.throws(() => lab.pattern(n));
  assert.throws(() => lab.evaluate([], 2));
  for (const rgb of [[0, 0], [0, 0, 0, 0], [NaN, 0, 0], [Infinity, 0, 0], [-1, 0, 0], [256, 0, 0]]) {
    const input = samples(2);
    input[10] = rgb;
    assert.throws(() => lab.evaluate(input, 2));
  }
});

test('identical calibration cells lead to rejected classifications', () => {
  for (const n of [2, 4, 8]) {
    const input = samples(n);
    for (let i = 0; i < n; i++) input[i] = [100, 100, 100];
    const result = lab.evaluate(input, n);
    assert.equal(result.rejected, 64 - n);
    assert.equal(result.exact, false);
  }
});

test('a consistent colour inversion is indistinguishable from correct calibration', () => {
  const inverted = samples(2).map(rgb => rgb.map(channel => 255 - channel));
  assert.equal(lab.evaluate(inverted, 2).exact, true);
});
