# OptiLink colour QR experiment

A standalone, browser-only experiment for generating and scanning coloured standard QR codes. The dark modules use colour, but the QR format and data capacity remain unchanged. A bundled scanner reads a camera feed or imported photo locally. This is separate from the OptiLink app and does not transfer files. Real device and lighting performance is not yet validated.

## Run locally

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://localhost:8000/`. Enter printable English text, choose a colour, and scan the generated QR code with another device. Keep the white border visible. Camera access requires HTTPS or localhost and browser permission. You can also import an image. The original colour classifier experiment remains available below the QR demo.

## Test

```sh
node --test *.test.cjs
```

No dependencies or build step are required. The tests round-trip every palette through the bundled QR decoder. Synthetic tests do not establish physical capture reliability. The original grid classifier calibrates from the first cells of the image; an exact result measures consistency with those references, not accurate reproduction of the intended colours.

## Deployment

GitHub Pages publishes the root of the `colour-experiment` branch independently of the main OptiLink app. The bundled QR libraries and their licenses are in `vendor/`.
