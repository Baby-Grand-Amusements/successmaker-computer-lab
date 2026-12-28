# Testing and publishing the lab

[Back to the project overview](../README.md)

## Build and play offline

Node.js 22 builds the full demo as a single file with embedded artwork and sound effects. Open `dist/index.html` directly in a browser. No server, account, or runtime dependencies are required.

```sh
npm ci
npm run build
```

To run the same checks as GitHub Actions, install the locked development dependency and supply a Chromium browser.

```sh
npm ci --ignore-scripts
npx playwright-core install chromium
npm run check
```

You can also set `CHROME_BIN` to an existing Chrome executable. After installing the corresponding Playwright browsers, run the following checks.

```sh
node tests/browser.cjs chromium webkit firefox
node tests/reader.cjs chromium webkit firefox
node tests/arcade.cjs chromium webkit firefox
node tests/lemon.cjs chromium webkit firefox
node tests/desktop.cjs chromium webkit firefox
node tests/station.cjs chromium webkit firefox
node tests/day.cjs chromium webkit firefox
node tests/paint.cjs chromium webkit firefox
node tests/writer.cjs chromium webkit firefox
node tests/records.cjs chromium webkit firefox
node tests/orbit.cjs chromium webkit firefox
```

## Publishing

Pull requests to `main` run the build and browser tests for the desktop and all seven apps. Pushes to `main` and manual runs on that branch also deploy the checked `dist` folder through the GitHub Pages environment. Only the playable file goes to Pages.
