# OptiLink colour experiment

An independent, browser-only research experiment for testing colour classification from photographs. It does not transfer files and is separate from the OptiLink app. Images are processed locally in the browser.

## Run locally

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://localhost:8000/`. Select a palette, photograph the displayed grid with another device, crop the image to the grid edges and import it. The page does not correct perspective. Record device, lighting, distance, angle, screen brightness and repeated outcomes. Synthetic results do not establish physical capture reliability.

## Test

```sh
node --test classifier.test.cjs
```

No dependencies or build step are required. The classifier calibrates from the first cells of the image; an exact result measures consistency with those references, not accurate reproduction of the intended colours.

## Deployment

GitHub Pages publishes the root of the `colour-experiment` branch independently of the main OptiLink app.
