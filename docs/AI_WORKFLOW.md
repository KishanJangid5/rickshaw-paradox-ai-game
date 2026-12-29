# AI-assisted development case study

## Objective

Build an original, short browser game for the [Astra Game Challenge](https://astragamechallenge.com/). Favor an achievable 60-second gameplay loop with replay value, a clear one-line pitch and a public playable URL.

## Prompting workflow

The following excerpts and summaries reflect the actual project conversation, not retroactively invented prompts.

| Stage | Human direction | Result |
| --- | --- | --- |
| Ideation | Asked for a game idea that could help in the challenge. | ChatGPT proposed a unique delivery game with ghost vehicles replaying earlier routes. |
| Scope | “I'd build a highly polished, addictive 60-second game rather than a huge open-world game.” | A single grid-based arcade loop was selected. |
| Constraints | Asked for a one-line pitch before building and a publicly accessible playable link. | Clear objective, browser controls, no sign-in, public static deployment. |
| Proof of functionality | Requested a recorded video demo. | A browser graphics initialization problem was uncovered; a compatibility renderer and automated engine-run video were created. |
| Submission | Reported successfully submitting the challenge entry. | Contest entry submitted on 29 December 2026, with no result claimed. |

## Architecture and decisions

1. Separate the game-state logic from rendering, allowing deterministic tests without a GPU or browser.
2. Represent direction changes using buffered input and a fixed street grid.
3. Record delivery legs as timestamped positions; replay them as looping ghosts.
4. Preserve normal WebGL rendering while providing an SVG compatibility path when initialization fails.
5. Host the game as a static browser application instead of adding a database, backend or unnecessary sign-in.

## Human contribution and AI attribution

Kishan set the project goal and scope, requested the playable link and demo, recorded a screen demo, and submitted the challenge entry. ChatGPT contributed concept generation, implementation, testing, debugging, documentation and public deployment. This case study is evidence of directing and validating an AI-assisted project, not a claim that the entire codebase was manually authored.

## Future improvements

- Add repeatable browser end-to-end checks on systems with and without WebGL.
- Measure frame rate and performance on several mobile and desktop devices.
- Make a difficulty curve and seed selection available for fairer comparisons between runs.
- Expand automated coverage for edge-boundary movement and multiple ghost overlap.
