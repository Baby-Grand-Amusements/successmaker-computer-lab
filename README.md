# Violet Computer Lab

It’s January 2004. Your iMac is off, Ms. Reed has left four jobs on a yellow note, and the arcade is a double-click away.

**[Power up the Mac](https://baby-grand-amusements.github.io/successmaker-computer-lab/)** · [Lab Day checklist](https://baby-grand-amusements.github.io/successmaker-computer-lab/#day) · [Mac controls](docs/lab-guide.md#using-the-mac)

[![The Classroom folder on the simulated Mac desktop](docs/finder.png)](https://baby-grand-amusements.github.io/successmaker-computer-lab/)

## Choose an activity

- **[SuccessMaker](https://baby-grand-amusements.github.io/successmaker-computer-lab/#successmaker)** — Press **Return** to sign in as a fictional student. Choose **Classroom**, then click the teal laptop to begin a lesson.
- **[Accelerated Reader](https://baby-grand-amusements.github.io/successmaker-computer-lab/#reader)** — Take a quiz, then check your progress.
- **[Cool Math Games](https://baby-grand-amusements.github.io/successmaker-computer-lab/#arcade)** — Head straight to [Field Day Lemonade Stand](https://baby-grand-amusements.github.io/successmaker-computer-lab/#lemonade) or [Orbit Pop](https://baby-grand-amusements.github.io/successmaker-computer-lab/#orbit).

Finish a lesson and a quiz, type three [Moon Mail messages](https://baby-grand-amusements.github.io/successmaker-computer-lab/#typing) and draw in Paint. Return to the yellow notes to collect stickers and print your award. The [lab guide](docs/lab-guide.md) covers every activity, desktop shortcuts and screenshots.

## What the lab remembers

The four Lab Day check marks are shared by the fictional students. **Reset Day** clears the board. SuccessMaker and Reader keep their own score records for Jamie, Maya and Sam. The browser stores those four marks, numeric scores tied to preset IDs, [your Mac preferences](docs/lab-guide.md#using-the-mac), and your best score in Orbit Pop, with your name if you add one. No other names, passwords, typed documents, drawings or individual answers are stored. If browser storage is unavailable, records and preferences last until reload.

Only Orbit Pop goes online, for its [public scoreboard](docs/lab-guide.md#orbit-pop).

## Build and play offline

Node.js 22 builds the full demo as a single file with embedded artwork and sound effects. Open `dist/index.html` directly in a browser. No server, account, or runtime dependencies are required.

```sh
npm ci
npm run build
```

See [browser checks and publishing](docs/browser-checks.md) or check the [Pages deployment](https://github.com/dills122/successmaker-computer-lab/actions/workflows/pages.yml).

## Credits

The desktop and educational software are new illustrations of remembered interfaces. The background and sticker sheets use generated artwork. The short effects in `assets/sounds` were made with OpenAI Sound, trimmed and mixed for the lab. The Mac also uses synthesized Web Audio effects. Orbit Pop keeps its high scores with [Scorecade](https://www.npmjs.com/package/scorecade). Historical material is linked in the [research notes](docs/research.md). Product names and marks belong to their respective owners.

This is an unofficial tribute inspired by memories of SuccessMaker Enterprise, Accelerated Reader and Cool Math Games. It has no affiliation with the publishers or any school. All activities, demo profiles, classroom mail and awards are fictional. The login boxes are buttons. They cannot receive or transmit credentials.
