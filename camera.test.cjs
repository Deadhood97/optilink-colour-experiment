const {test} = require('node:test');
const assert = require('node:assert/strict');
const camera = require('./camera.js');
test('camera retries without facing preference when no preferred camera exists', async () => {
  const calls = [];
  const stream = {};
  const media = {async getUserMedia(options) { calls.push(options); if (calls.length === 1) throw Object.assign(new Error(), {name:'OverconstrainedError'}); return stream; }};
  assert.equal(await camera.open(media), stream);
  assert.equal(calls.length, 2);
  assert.equal(calls[1].video, true);
});
test('permission failures do not retry and explain the required action', async () => {
  let calls = 0;
  const error = Object.assign(new Error(), {name:'NotAllowedError'});
  await assert.rejects(camera.open({async getUserMedia() { calls++; throw error; }}), error);
  assert.equal(calls, 1);
  assert.match(camera.errorMessage(error), /permission was blocked/i);
});
test('camera-in-use and missing-camera errors get distinct explanations', () => {
  assert.match(camera.errorMessage({name:'NotReadableError'}), /other apps/i);
  assert.match(camera.errorMessage({name:'NotFoundError'}), /no camera/i);
});
