# OptiLink colour and JAB Code experiment

A standalone browser-only experiment for testing JAB Code and standard coloured QR codes. JAB Code uses colours to encode data and requires a JAB-compatible reader. The standard QR demo uses coloured dark modules without adding capacity. Neither demo transfers files. Camera frames and images are processed on the device. This site is separate from the OptiLink app.

## Run and test on devices

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://localhost:8000/` locally, or use the deployed HTTPS site on two phones. In the JAB section, make a code on one device and select **Start JAB camera** on the other. Keep the full code visible. Alternatively, import a photo. Enter 1–100 printable English characters. The bundled port runs one decode per disposable worker to isolate its memory handling; scanning may be slow. Camera access requires HTTPS or localhost and permission. Physical reliability and device performance remain unverified.

The original standard QR and colour grid experiments remain available below. The grid classifier calibrates from the first cells of the image; an exact result measures consistency with those references, not accurate reproduction of the intended colours.

## Audible control signal experiment

Open `experimental-audio/` on two devices using HTTPS. Start the microphone on one device and play each signal on the other; repeat in both directions. Record correct, missed and false detections, distance, device volume and background noise. Audio is processed locally. This research page does not control transfers, and its signals are not authenticated. Physical reliability remains unverified.

## Automated checks

```sh
node --test *.test.cjs
```

The browser test `jab-browser-test.html` exercises real JAB encoding and decoding through the workers and checks a blank image is rejected. Serve the directory and open `/jab-browser-test.html`; it reports PASS or FAIL. Synthetic checks do not establish physical capture reliability. No install or build is required.

## Deployment and third-party code

GitHub Pages publishes the root of the `colour-experiment` branch independently of the main OptiLink app. The bundled QR and JAB libraries and notices are in `vendor/`. See [JABCodeJS notices](vendor/jabcodejs/NOTICE.md) for the pinned upstream source and licensing. The JAB port is unofficial, and this experiment has not been tested for interoperability with other JAB readers.
