(function (root) {
  'use strict';
  function errorMessage(error) {
    switch (error?.name) {
      case 'NotAllowedError':
      case 'PermissionDeniedError':
      case 'SecurityError': return 'Camera permission was blocked. Allow camera access for this site in your browser or phone settings, then try again.';
      case 'NotFoundError':
      case 'DevicesNotFoundError': return 'No camera was found. Check that a camera is available, or import a photo.';
      case 'NotReadableError':
      case 'TrackStartError': return 'The camera could not start. Close other apps or tabs using the camera, then try again.';
      case 'OverconstrainedError': return 'The requested camera is unavailable. Try another browser or import a photo.';
      case 'AbortError': return 'Camera startup was interrupted. Try again.';
      default: return 'Could not start camera' + (error?.name ? ` (${error.name})` : '') + '. Try again or import a photo.';
    }
  }
  async function open(mediaDevices) {
    try { return await mediaDevices.getUserMedia({video: {facingMode: {ideal: 'environment'}}, audio: false}); }
    catch (error) {
      if (['OverconstrainedError', 'NotFoundError', 'DevicesNotFoundError'].includes(error?.name)) {
        return mediaDevices.getUserMedia({video: true, audio: false});
      }
      throw error;
    }
  }
  const api = {open, errorMessage};
  if (typeof module !== 'undefined') module.exports = api;
  root.ExperimentCamera = api;
})(globalThis);
