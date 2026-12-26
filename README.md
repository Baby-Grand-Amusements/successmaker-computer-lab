# Violet Computer Lab

**[Play in your browser](https://dills122.github.io/successmaker-computer-lab/)** · [Deployment status](https://github.com/dills122/successmaker-computer-lab/actions/workflows/pages.yml) · [Historical references](docs/research.md)

A January morning in a 2004 elementary school computer lab. Press **Return** to let a fictional student sign in, choose **Classroom**, then click the teal laptop. **QuickStart → Assignments** gets you to the same lessons.

[![Five games and the completed sticker book](docs/gameplay.png)](https://dills122.github.io/successmaker-computer-lab/)

This is an unofficial tribute inspired by memories of SuccessMaker Enterprise. It has no affiliation with the publisher or any school. All activities, demo profiles, classroom mail and awards are fictional. The login boxes are buttons. They cannot receive or transmit credentials.

## At your desk

| Activity | How to play |
| --- | --- |
| Reading Adventures Primary | Read three short passages, then choose the best answers. Replay to change stories. |
| Story Painter | Choose a scene, stamp a picture and add a sentence. Earned stickers become extra stamps. |
| Math Concepts and Skills | Solve three sums with the keypad or number keys. Press Return to check. |
| Reef Pairs | Turn over cards to find each picture and its word. |
| Spelling Express | Spell the picture by typing or selecting letter blocks. Backspace undoes a letter. |
| The Clock Shop | Drag the red hour and blue minute hands, or use the step buttons. |
| Rocket Math | Click a planet or aim with the arrow keys and fire with Space. |
| Turtle Trails | Plan with the arrow keys or adjacent squares. Collect the stars and reach the boat. |

Every completed lesson adds a sticker to the book. Earn all eight for a printable certificate. The speaker in the menu bar toggles sound effects. Use **F1** for help or **Escape** to leave an activity. Logging out or reloading clears your visit.

## Build and play offline

Node.js 22 builds the full demo as a single file with embedded artwork. Open `dist/index.html` directly in a browser. No server, account, or runtime dependencies are required.

```sh
npm run build
```

To run the same checks as GitHub Actions, install the locked development dependency and supply a Chromium browser.

```sh
npm ci --ignore-scripts
npx playwright-core install chromium
npm run check
```

You can also set `CHROME_BIN` to an existing Chrome executable. After installing the corresponding Playwright browsers, use `node tests/browser.cjs chromium webkit firefox` for the full local test matrix.

## Publishing

Pull requests to `main` run the build and an eight-activity browser test. Pushes to `main` and manual runs on that branch also deploy the checked `dist` folder through the GitHub Pages environment. Only the playable file goes to Pages.

## Credits

The desktop and educational software are new illustrations of remembered interfaces. The background and sticker sheets use generated artwork. Historical material is linked in the research notes. Product names and marks belong to their respective owners.
