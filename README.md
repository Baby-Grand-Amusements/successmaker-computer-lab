# Violet Computer Lab

**[Open SuccessMaker](https://dills122.github.io/successmaker-computer-lab/)** · **[Open Accelerated Reader](https://dills122.github.io/successmaker-computer-lab/#reader)** · [Deployment status](https://github.com/dills122/successmaker-computer-lab/actions/workflows/pages.yml) · [Historical references](docs/research.md)

A January morning in a 2004 elementary school computer lab. Press **Return** to let a fictional student sign in, choose **Classroom**, then click the teal laptop. **QuickStart → Assignments** gets you to the same lessons.

[![Five games and the completed sticker book](docs/gameplay.png)](https://dills122.github.io/successmaker-computer-lab/)

This is an unofficial tribute inspired by memories of SuccessMaker Enterprise and Accelerated Reader. It has no affiliation with the publisher or any school. All activities, demo profiles, classroom mail and awards are fictional. The login boxes are buttons. They cannot receive or transmit credentials.

## Two apps on one Mac

Use the **Accelerated Reader** desktop icon, the book button at the purple login screen or the application menu by the clock. Switch applications without losing your place, even in the middle of a problem. Each application keeps its own fictional student and clears its own session at logout. Reloading clears both.

[![Reader menu and quiz above the SuccessMaker column exercise and reading toolbar](docs/classroom.png)](https://dills122.github.io/successmaker-computer-lab/#reader)

In **Reader**, select a student and choose **Login**. Open **Reading Practice**, select a title and choose **Read** to turn its pages. The literacy and newspaper options have their own readings. Click **Take Quiz** for five questions. Choose A–D or 1–4 and press Return. Review your answers and check the record or your three-point goal. A score of at least 3 out of 5 earns a proportion of the available points. Only the best result for each title counts. This is a demo scoring system.

## At your desk

| Activity | How to play |
| --- | --- |
| Reading Adventures Primary | Click an underlined word, practice its meaning and answer questions about each passage. Replay for a new story. |
| Story Painter | Choose a scene, draw with the pen or use stamps, then add a sentence. Click Pen again to change colors. |
| Math Concepts and Skills | Enter the answer normally, or try Column Practice from right to left. Tutor gives clues. Toolbox opens a counting board. |
| Reef Pairs | Turn over cards to find each picture and its word. |
| Spelling Express | Spell the picture by typing or selecting letter blocks. Backspace undoes a letter. |
| The Clock Shop | Drag the red hour and blue minute hands, or use the step buttons. |
| Rocket Math | Click a planet or aim with the arrow keys and fire with Space. |
| Turtle Trails | Plan with the arrow keys or adjacent squares. Collect the stars and reach the boat. |

The circular tools in reading and math include a worked example and a current-session graph. Repeat uses a local English voice when available and always shows the text.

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

You can also set `CHROME_BIN` to an existing Chrome executable. After installing the corresponding Playwright browsers, run both `node tests/browser.cjs chromium webkit firefox` and `node tests/reader.cjs chromium webkit firefox`.

## Publishing

Pull requests to `main` run the build and browser tests for both apps. Pushes to `main` and manual runs on that branch also deploy the checked `dist` folder through the GitHub Pages environment. Only the playable file goes to Pages.

## Credits

The desktop and educational software are new illustrations of remembered interfaces. The background and sticker sheets use generated artwork. Historical material is linked in the research notes. Product names and marks belong to their respective owners.
