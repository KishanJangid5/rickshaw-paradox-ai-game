# Testing and validation

## Automated unit-style gameplay checks

Run:

```bash
node tests/engine.test.mjs
```

| Scenario | Expected and tested behavior |
| --- | --- |
| Deterministic first target | Seeded target is one street west. |
| Completed delivery | Delivery count, 100 points and recorded ghost are created. |
| Route sample integrity | Recorded path starts at the origin and reaches the destination. |
| Buffered direction | A queued turn snaps correctly at an intersection. |
| Turbo boost | First activation succeeds; the second is blocked during cooldown. |
| Collision | A ghost hit removes approximately five seconds, records a crash and resets combo. |
| Temporary immunity | Immediate subsequent overlap cannot cause another crash. |
| Timeout | Engine reaches ended status with zero remaining time. |
| Replay/reset | Score, timer, ghost list and ready state return to initial values. |

These tests were run during development and passed. The included workflow is configured to rerun them on GitHub after upload; no remote CI run has yet been claimed.

## Rendering compatibility

The assistant's cloud recording browser showed a WebGL initialization failure. The source implements an SVG compatibility renderer and checks it against actual game state. This preserves gameplay rather than blocking the player behind a graphics error. The published fallback module and video file were retrieved anonymously and verified; full cross-browser interactive coverage was not established.

## Manual checklist before sharing the repository

- [ ] Open the game in your own Chrome or Edge browser and confirm the city renders.
- [ ] Complete a delivery and observe an echo.
- [ ] Trigger a boost and verify the cooldown.
- [ ] Pause, resume, finish a round and replay.
- [ ] Check phone layout, touch controls and resizing.
- [ ] Try a browser with WebGL unavailable and confirm the illustrated fallback.
- [ ] Confirm the live game and video open in an incognito window.

Record browser version/device, date and observed result when completing manual checks. Do not mark a check as passed until you have actually performed it.
