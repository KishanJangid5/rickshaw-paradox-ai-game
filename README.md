# 🛺 Rickshaw Paradox | Astra Game Challenge 2026

**Race against yourself.** Deliver parcels across a colourful Indian city in 60 seconds while avoiding ghost rickshaws that replay your previous delivery routes.

[Play the game](https://rickshaw-paradox-kishan.cleverterrapin2048.chatgpt.site) · [Watch the gameplay demo](https://rickshaw-paradox-kishan.cleverterrapin2048.chatgpt.site/rickshaw-paradox-demo.mp4) · [Astra Game Challenge](https://astragamechallenge.com/)

![Gameplay demo: illustrated compatibility mode](dist/demo-poster.jpg)

**Participant:** Kishan Jangid  
**Challenge status:** Entry submitted on 29 December 2026.  
**Project type:** AI-assisted browser game and software engineering case study.

## Why this project?

The challenge was an opportunity to explore how modern generative AI can help turn a small, creative concept into a playable product. The goal was a polished, replayable 60-second game rather than a large open-world project. The primary design constraint was that the browser game must be publicly accessible without installation or sign-in.

## Gameplay

- Deliver parcels at the golden destination beacon.
- Every delivery creates an active ghost that repeats the route you just drove.
- Build combos for higher scores. Collisions with echoes remove five seconds and reset the combo.
- Use turbo boost strategically and improve your local personal best.
- Desktop: use WASD or arrow keys to steer, Space to boost and P/Esc to pause.
- Mobile: swipe or use the on-screen directional pad and boost button.

## Technical stack

| Component | Technology |
| --- | --- |
| Game logic | JavaScript ES modules; deterministic, independently testable game engine |
| Main rendering | Three.js and WebGL; procedural 3D environment |
| Compatibility | Original SVG city renderer using identical game logic |
| Interface | HTML5, CSS3, responsive keyboard and touch controls |
| Validation | Node.js assertions and GitHub Actions workflow |
| Local state | Browser localStorage for personal best and sound preference |
| Deployment | Static public site without a backend, account or payment |

## AI-assisted engineering workflow

I used ChatGPT to brainstorm a game suitable for the Astra challenge, define the scope and public-delivery requirement, and generate and refine a playable implementation. ChatGPT produced the initial code, automated tests, deployment and compatibility work. I reviewed the concept, requested the public game and recording, made my own screen recording, and submitted the entry.

The assistant identified a WebGL initialization failure in its recording browser. Rather than removing the 3D experience, the project gained an illustrated SVG compatibility renderer. Both renderers share the same gameplay engine.

- [Prompting and engineering case study](docs/AI_WORKFLOW.md)
- [Test evidence and manual validation checklist](docs/TESTING.md)
- [Game engine](dist/engine.mjs)
- [Automated tests](tests/engine.test.mjs)

This repository demonstrates requirements framing, AI-assisted implementation, separation of concerns, debugging, automated verification and delivery. It is not a claim of independently hand-writing every line.

## Run locally

This static project has no required package installation. From the root folder:

```bash
python -m http.server 8000 --directory dist
```

Open http://localhost:8000 in your browser. The demo page is at http://localhost:8000/demo.html. The 3D renderer requires WebGL; the game falls back automatically when initialization is unavailable.

## Run automated tests

With Node.js installed:

```bash
node tests/engine.test.mjs
```

The tests cover delivery and scoring, route recording, buffered steering, boost cooldown, collision penalty, temporary collision immunity, timeout and reset. A GitHub Actions configuration runs the same suite on pushes and pull requests.

## Project structure

```text
dist/
  index.html                   # Game UI and screens
  style.css                    # Responsive UI
  engine.mjs                   # Pure game rules, movement and ghost replay
  game.mjs                     # Controls, game loop, HUD, audio and storage
  world.mjs                    # Three.js 3D city and objects
  fallback.mjs                 # Low-cost SVG compatibility renderer
  vendor/                      # Three.js runtime and MIT license
  demo.html                    # Recorded demo page (local static server)
  rickshaw-paradox-demo.mp4     # Automated gameplay demo
  demo-poster.jpg              # Demo preview
tests/
  engine.test.mjs              # Automated behavior checks
scripts/
  record-demo.mjs              # Reproducible automated gameplay video script
docs/
  AI_WORKFLOW.md                # AI-assisted development and decisions
  TESTING.md                    # Test evidence and manual checklist
.github/workflows/tests.yml    # CI configuration
```

## Demo and credits

The bundled 45-second silent demo is generated from a real automated run of the game engine and SVG compatibility renderer, not a hand-played WebGL capture. It illustrates 18 deliveries, 18 echoes, four crashes and a final score of 2,460. To regenerate it, install Node.js, Sharp (`npm install --no-save sharp`) and FFmpeg, then run `node scripts/record-demo.mjs`.

Three.js is distributed under the MIT license; its license is included in `dist/vendor/THREE-LICENSE.txt`. The procedural city, game design and sound effects were generated for this project. No external music, personal data collection or online leaderboard is included.

**GitHub:** [KishanJangid5](https://github.com/KishanJangid5)  
**Portfolio:** [Kishan Jangid](https://kishan-jangid-portfolio.vercel.app/)
