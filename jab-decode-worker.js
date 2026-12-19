self.window = self;
self.onmessage = async ({data}) => {
  try {
    const {default: JabCode} = await import('./vendor/jabcodejs/jabcodeJSLib.min.js');
    const codec = new JabCode();
    // Only decode once per worker; the upstream wrapper does not safely reuse its heap.
    let value;
    for (let attempt = 0; attempt < 100; attempt++) {
      try { value = await codec.decode_message(data.image); break; }
      catch (error) {
        if (!(error instanceof TypeError) || attempt === 99) throw error;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
    if (!value || value.length > 1000 || !/^[\x20-\x7e]+$/.test(value)) throw Error('No readable JAB Code found.');
    self.postMessage({ok: true, value});
  } catch (error) { self.postMessage({ok: false, error: error?.message || 'No JAB Code found.'}); }
};
