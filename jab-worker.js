// A fresh worker per operation isolates this port's native heap, including failed decodes.
self.window = self;
self.onmessage = async ({data}) => {
  try {
    const {default: JabCode} = await import('./vendor/jabcodejs/jabcodeJSLib.min.js');
    // The port does not expose Emscripten's ready promise. Probe initialization before use.
    const codec = new JabCode();
    let image;
    for (let attempt = 0; attempt < 100; attempt++) {
      try {
        // The port's argument names are reversed: C expects colour count, then symbol count.
        image = codec.encode_message(data.kind === 'encode' ? data.text : 'ready', 8, 1);
        break;
      } catch (error) {
        if (!(error instanceof TypeError) || attempt === 99) throw error;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
    if (data.kind === 'encode') {
      self.postMessage({ok: true, value: image});
    } else {
      // Decoding in the same instance after encoding can free the port's global buffer twice.
      // The main thread requests a separate decode worker using the dedicated mode below.
      self.postMessage({ok: false, error: 'Unexpected worker mode.'});
    }
  } catch (error) {
    self.postMessage({ok: false, error: error?.message || 'JAB operation failed.'});
  }
};
