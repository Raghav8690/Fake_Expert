# Viral Solo Web Games — Indie Development Guide

## 1. Purpose and selection criteria

Build lightweight, single-player browser games that are instantly understandable, enjoyable on mobile and desktop, inexpensive to deploy, and naturally shareable. Each concept below is a **10/10 aspirational viral-potential shortlist candidate**, not a measured rating or guarantee of virality. The selection prioritizes a distinctive hook, short sessions, skill progression, entertaining failures, and feasible indie development. Working titles are provisional; check naming conflicts before release.

**Build first — Escape Your Past (P0).** Players can share the moment their own ghost catches them, then challenge a friend to survive longer in the same arena. Run ghost playback and scoring in the browser and encode the arena seed in the challenge URL. This keeps the first release entirely static on Cloudflare Pages.

| Build priority | Game | Hook | MVP effort | Main sharing trigger |
|---|---|---|---|---|
| **P0 · Build first** | Escape Your Past | Your previous movements become obstacles | Medium | Chaotic self-created failures |
| **P1 · Next prototype** | Perfect Cut | Split unusual shapes into equal areas | Low | Near-perfect scores |
| **P2 · Shortlist** | One Move | One action creates a huge chain reaction | Medium | Satisfying physics clips |
| **P2 · Shortlist** | The Game Is Lying | The rules themselves are unreliable | Medium | Unexpected puzzle solutions |
| **P3 · Backlog** | Something Has Changed | Spot anomalies in a repeating room | Medium | Hidden changes and reactions |
| **P3 · Backlog** | Escape the Algorithm | Opponent adapts to your gameplay | Medium–high | Unexpected counterplay |
| **P3 · Backlog** | One Second | Complete rapid micro-challenges | Medium | Fast, funny failures |
| **P3 · Backlog** | The Floor Is Disappearing | Every step removes your escape route | Low–medium | Last-second escapes |

Effort is relative to a solo developer making a polished 2D prototype, not a production schedule.

## 2. Escape Your Past

**P0 · Build first**

**Pitch:** Your worst enemy is the player you were ten seconds ago.

### Game idea and rules
- A top-down arena contains collectibles. Move with WASD, arrow keys, or a mobile joystick.
- Record the player's position on a fixed simulation tick. Every ten seconds, spawn a ghost that loops the recorded movement from the preceding interval.
- Ghost contact ends the run. Collectibles increase the score; survival gradually adds pressure.
- The player learns to plan routes that leave safe space for future movement.

### MVP
- One arena, one player, one collectible type, ghost playback, collision detection, score, timer, instant restart, touch controls, local best score.
- Ghosts become visible before activation; spawn collectibles only in reachable safe positions. Start with a cap of six ghosts and tune for fairness.
- Add a daily seeded arena after the core loop is fun. No multiplayer, accounts, machine learning, or backend required initially.

### Tech stack and implementation
- TypeScript, Vite, Phaser 3, Arcade Physics, localStorage, Web Audio.
- Fixed-step simulation; compact arrays of positions and interpolation for ghost rendering. Pool objects and limit trail length. Record input or position snapshots for replay, not video frames.

### Viral part
- Hook: “I lost to myself.” A short clip of the final escape attempt shows the player and ghost trails clearly.
- Share a score card with time survived, ghost count, and challenge link. Example: “I survived 47 seconds against my own past. Beat me.”
- Daily identical challenge conditions let friends compare results without simultaneous multiplayer.

### Validate
- Players understand ghosts without reading a long tutorial; collisions match visible positions; repeated runs produce genuinely different routes.

## 3. The Game Is Lying

**P2 · Shortlist**

**Pitch:** Trusting the instructions is the fastest way to lose.

### Game idea and rules
- A series of short interactive puzzles appears to give straightforward instructions, but each puzzle contains a discoverable twist.
- Example: “Click the biggest circle” where the word “circle” itself is the clickable answer; or a finish button that must be dragged into a target.
- Every solution must be logically discoverable. Avoid random punishment, fake browser security dialogs, or deceptive real-world permissions.

### MVP
- 15–20 handcrafted puzzles, hint system, stage selector, failure feedback, timer, completion score, mobile-friendly interactions, progress saving.
- Create reusable puzzle primitives: click, drag, hold, wait, keyboard input (with touch alternative), and object movement.
- Do not build a procedural puzzle generator or level editor until the authored puzzles prove engaging.

### Tech stack and implementation
- TypeScript, Vite, HTML/CSS/SVG, optional Phaser for physics levels, localStorage.
- Data-driven puzzle manifest with ID, instructions, objects, interaction handlers, win condition, and hints. Keep each puzzle isolated with cleanup on exit.

### Viral part
- Short reaction clips, surprising failures, and “99% of my friends missed this” style challenges only if backed by actual results; otherwise use “Can you solve this without a hint?”
- Share puzzle ID and completion time, not the answer. Weekly new puzzles encourage repeat visits.
- Important limitation: authored puzzles lose surprise after completion; new content is essential.

### Validate
- Each puzzle has a consistent clue, no inaccessible touch-only or keyboard-only requirement, and a reasonable hint path.

## 4. One Move

**P2 · Shortlist**

**Pitch:** One click. Maximum chaos.

### Game idea and rules
- A physics board contains dominoes, balls, ramps, and target objects. The player chooses one object or one launch direction, then watches the chain reaction unfold.
- Score depends on triggered targets and combo length. A round ends when objects settle or a time limit expires.

### MVP
- 10 curated boards, one input action per round, three object types, collision-triggered scoring, slow-motion finish, reset, and local high scores.
- Use a simple aiming preview and prohibit repeated scoring from the same target. Start with 30–60 active bodies per board and profile on mobile.
- Add procedural boards only after physics stability and solvability are established.

### Tech stack and implementation
- TypeScript, Vite, Phaser with Matter Physics (or standalone Matter.js with Canvas), Web Audio, localStorage.
- Fixed physics timestep, object pooling where useful, seeded board generation, bounded velocities, and sleep thresholds. Replays across devices may diverge; capture keyframes if exact playback matters.

### Viral part
- Satisfying chain reactions make natural 5–15 second clips. Highlight the combo counter and final score.
- Share a board seed and result: “One move, 83 targets. Can you beat it?”
- Daily boards and unusual object combinations support repeat play.

### Validate
- Identical actions are reasonably consistent, no infinite collisions inflate score, and waiting for a round to finish remains enjoyable.

## 5. Perfect Cut

**P1 · Next prototype**

**Pitch:** Can you cut anything into exactly equal halves?

### Game idea and rules
- Draw one straight line across a shape. The game calculates the area on either side and awards a score based on closeness to 50/50.
- Use geometric shapes, stylized food silhouettes, letters, and unusual concave polygons.
- Suggested score: `100 * (1 - abs(A - B) / (A + B))`, where A and B are the two areas. Keep full precision internally and display two decimals.

### MVP
- 30 curated simple polygons, mouse/touch drawing, area calculation, animated separation, score, five-shape challenge mode, instant retry, best score.
- Reject invalid strokes or lines that do not cross the shape. Exclude holes and self-intersecting shapes initially. Concave shapes may split into several pieces; count all pieces on each side.

### Tech stack and implementation
- TypeScript, Vite, SVG or Canvas, polygon-clipping library, shoelace area formula, localStorage.
- Convert pointer coordinates into shape coordinates; clip against two sufficiently large half-plane polygons. Unit-test symmetric, concave, tangent, and vertex-crossing cases.
- No full game engine or physics engine needed for MVP.

### Viral part
- The 49.99% vs 50.01% reveal creates instant suspense. Near-perfect results are naturally shareable.
- Five daily shapes with a total score; challenge friends using the same seed. Share a clean image showing the cut and area percentages.
- Later: streak mode and themed shape packs.

### Validate
- Area results are mathematically correct, cuts work at different screen sizes, and shapes remain readable on phones.

## 6. Something Has Changed

**P3 · Backlog**

**Pitch:** Every time you return to the room, something might be wrong.

### Game idea and rules
- Observe a baseline room, then enter successive versions of it. Decide whether an anomaly exists and optionally tap the altered object.
- Correct choices advance the player; a wrong choice ends the run or reduces lives. Some rooms are intentionally unchanged.
- Changes include missing objects, altered colours, reversed clocks, new reflections, and subtle movement. Use an original visual setting.

### MVP
- One illustrated 2D room, 15–20 authored anomalies, two decisions (changed/unchanged), reveal after failure, five-stage streak, local best score, touch controls.
- Use data-driven object overrides rather than loading a whole new room for each anomaly. Avoid tiny details that are impossible to see on mobile.
- No 3D environment or jump scares necessary initially.

### Tech stack and implementation
- TypeScript, Vite, Phaser or layered SVG/Canvas, sprite atlas, Web Audio, localStorage.
- Baseline scene graph plus anomaly definitions and seeded selection. Preload only essential assets. Provide sound and reduced-motion settings.

### Viral part
- “Spot the anomaly before the timer ends” is a standalone social video format.
- Share a spoiler-free room challenge link; reveal the answer only after an attempt.
- Weekly anomaly packs sustain discovery and avoid predictable repetition.

### Validate
- Test every anomaly at phone resolution; baseline is clearly taught; random selection never produces contradictory changes.

## 7. Escape the Algorithm

**P3 · Backlog**

**Pitch:** The more you play, the better your opponent understands your habits.

### Game idea and rules
- Collect tokens in a top-down arena while an opponent tries to intercept your avatar.
- A lightweight adaptive game AI observes frequently visited zones, preferred turns and repeated routes, and changes its strategy between rounds.
- The player wins by recognizing and changing their own habits. The AI must never read future input or teleport unfairly.

### MVP
- One arena, one opponent, collectibles, movement, three AI modes (chase, intercept, patrol), local behaviour statistics, round summary, difficulty reset.
- Use a grid heatmap and simple rule-based adaptation; no neural network, LLM, external API, or user profiling service.
- Cap AI speed, give visible anticipation cues, and provide a reset-adaptation control. Store gameplay patterns locally only.

### Tech stack and implementation
- TypeScript, Vite, Phaser Arcade Physics, grid-based pathfinding, finite-state machine, localStorage.
- Update high-level AI decisions at a lower frequency than rendering. Weighted grid scores can combine recent visitation and current target proximity. Test pathfinding and fairness independently.

### Viral part
- Post a replay illustrating the opponent predicting a habitual route, followed by the player outsmarting it.
- Share “The algorithm learned my favourite route. Can you fool it?” with a fixed challenge configuration.
- Show readable AI adaptation summaries without claiming sophisticated machine learning that is not implemented.

### Validate
- Adaptation is observable, beatable, reproducible in test scenarios, and does not punish beginners disproportionately.

## 8. One Second

**P3 · Backlog**

**Pitch:** A whole game in one second — repeated until you fail.

### Game idea and rules
- Present a rapid series of microgames: tap a matching icon, swipe in the right direction, stop a moving marker, or select an odd object.
- Provide a short preview/instruction before the action window begins. Start with generous timing, then increase difficulty toward one second.
- Score consecutive successes; a small number of lives prevents instant frustration.

### MVP
- Eight reusable microgame templates, randomized parameters, countdown, three lives, streak score, fast transitions, local best score, practice mode.
- Include touch and keyboard alternatives, colour-independent cues, and a relaxed timing option with separate scoring.

### Tech stack and implementation
- TypeScript, Vite, Phaser or HTML/CSS/Canvas, Web Audio, localStorage.
- Common microgame interface: initialize, start, handle input, evaluate, cleanup. Use monotonic timestamps for timing, not frame counts. Pause when the tab loses visibility.

### Viral part
- Rapid montage of increasingly ridiculous tasks and failures.
- Daily seeded microgame sequence, shareable streak, and funny original failure messages.
- The social hook is reaction speed plus unexpected tasks, not merely an arbitrary timer.

### Validate
- Input timing is consistent on low-end devices, instructions are readable, and difficulty increases gradually.

## 9. The Floor Is Disappearing

**P3 · Backlog**

**Pitch:** Every step you take makes your next step harder.

### Game idea and rules
- Traverse a tiled arena collecting tokens. Tiles collapse after the player leaves them, forcing planning and limiting future routes.
- A run ends when the player runs out of safe moves or falls. Introduce regenerating tiles or temporary bridges only after the base mechanic is fun.

### MVP
- One grid arena, tile states (safe, warning, gone), movement, collectibles, score, restart, touch controls, local high score.
- Use discrete grid movement for a simple puzzle/arcade hybrid. Clearly signal tile collapse and guarantee at least one valid opening route.
- Later add timed modes, daily boards, and special tiles. No complex physics needed.

### Tech stack and implementation
- TypeScript, Vite, Phaser or Canvas, grid arrays, localStorage, Web Audio.
- Keep game rules separate from rendering. Seed token placement; test boundaries, tile transitions and unreachable states.

### Viral part
- Highlight a last-second escape or the moment the player traps themselves.
- Share an arena seed and score, with a compact replay of the route.
- Daily puzzle mode can reward optimal routes rather than speed alone.

### Validate
- Every failure feels understandable; tile warning timing is consistent; restarting is immediate.

## 10. Shared system design

```text
Browser (mobile / desktop)
  ├── Game UI + input adapter
  ├── Fixed-step simulation / puzzle logic
  ├── Rendering + audio
  ├── Seeded random generator
  ├── Score + replay recorder
  ├── Local progress storage
  └── Share card + challenge URL
          │
          └── Optional later: API → score database / verified leaderboard

Static hosting + CDN → versioned game assets
```

### Recommended common stack

| Layer | Choice | Reason |
|---|---|---|
| Language | TypeScript | Predictable interfaces and maintainability |
| Build | Vite | Small static deployment workflow |
| 2D engine | Phaser 3 | Arcade game rendering and input |
| Physics-heavy games | Matter.js / Phaser Matter | Rigid-body simulation |
| Lightweight puzzles | SVG / Canvas / DOM | Avoid unnecessary engine overhead |
| Storage | localStorage initially; IndexedDB for larger replays | No mandatory backend |
| Testing | Vitest + Playwright | Unit and browser interaction tests |
| Hosting | Cloudflare Pages or GitHub Pages | Static deployment candidates; verify current quotas and terms |
| Optional backend | FastAPI + PostgreSQL | Only if shared scores or accounts become necessary |

These are architecture choices, not a current version or pricing audit. Pin compatible dependency versions after checking their official documentation.

### Suggested project structure

```text
src/
  core/          # seed, clock, lifecycle, scoring
  game/          # rules, entities, levels, simulation
  input/         # keyboard, pointer, touch
  rendering/     # scenes, effects, assets
  ui/            # start, HUD, result, settings
  persistence/   # local saves and replay format
  sharing/       # challenge URL and score card
  tests/         # core unit and integration tests
public/assets/
docs/
  GAME_DESIGN.md
  MVP_SCOPE.md
  ARCHITECTURE.md
  TEST_PLAN.md
  CHANGELOG.md
  SESSION_HANDOFF.md
AGENTS.md
```

Use one repository per game initially, or extract shared code after two games actually need it. Avoid building a custom engine or generalized platform before validating a game.

### Performance and deployment requirements
- Static client-first architecture; no login or loading screen longer than necessary.
- Aim for 60 FPS on capable devices and stable 30 FPS on lower-end phones; measure rather than promise.
- Target an initial compressed transfer below 1 MB for simple games where practical; richer art may require a larger budget and lazy loading.
- Use sprite atlases, compressed assets, limited particle counts, device-pixel-ratio caps, and lazy-loaded audio.
- Pause simulation when hidden; handle resize, portrait orientation, pointer cancellation and audio autoplay restrictions.
- Deploy hashed assets with long cache lifetime and an HTML shell that revalidates. Use a CDN through static hosting. Avoid unnecessary third-party scripts and service workers until needed.
- Keep original or properly licensed assets; document attribution. Do not copy viral memes, commercial music or characters without appropriate rights.

## 11. MVP definition of done

- [ ] One complete game loop: start → play → result → retry.
- [ ] A first-time player understands the core interaction within seconds.
- [ ] Mobile and desktop input work; no keyboard-only blocker.
- [ ] Pause, mute, reduced-motion settings and clear feedback.
- [ ] Local personal best and robust reset/save behaviour.
- [ ] Score calculations and key game rules have automated tests.
- [ ] No critical bugs, unreachable UI, or obvious performance problems on target devices.
- [ ] Deployed public URL, suitable page metadata and share preview.
- [ ] One-tap sharing where Web Share API is available; copy-link/download fallback otherwise.
- [ ] Privacy disclosure if analytics or other data collection is introduced.

## 12. Viral and retention strategy

### Product-led sharing

1. Make the hook understandable from a five-second clip.
2. Show gameplay immediately; offer instant retry without sign-up.
3. Make failures visually entertaining and results easy to compare.
4. Generate a compact score card containing game name, score, challenge ID and URL. Avoid revealing puzzle solutions.
5. Encode a version and seed in challenge links, such as `?v=1&seed=12345`. Validate inputs; identical seeds only guarantee identical layouts with compatible versions and rules.
6. Use `navigator.share()` when supported and triggered by the player; otherwise provide copy and image download. Canvas `toBlob()` can export score cards. Automatic video capture is optional, not an MVP dependency.
7. Introduce daily challenges with a fixed timezone (UTC is a reasonable default) and optional streaks without penalizing breaks.

### Distribution experiment

| Channel | Content format |
|---|---|
| Instagram Reels / YouTube Shorts | 9:16 clips, immediate hook, readable game URL or profile link |
| X | Short gameplay clips, score challenges, development posts |
| Reddit | Relevant indie/browser game communities, respecting self-promotion rules |
| itch.io | Browser-playable demo with a clear description |
| Direct sharing | Seeded challenge links and score cards |

Test three different hooks per game rather than spending on advertising before validating gameplay. Use original audio and artwork. Never fabricate player statistics or post spam.

### Analytics and success criteria

Track minimal, privacy-respecting events if analytics is enabled: game_loaded, run_started, run_finished, retry_clicked, share_clicked, challenge_opened. A share click is not proof a post was published.

| Metric | What it tells you |
|---|---|
| Start rate | Whether visitors understand the landing screen |
| First-run completion | Whether onboarding and controls work |
| Retry rate | Whether the core loop earns another attempt |
| Runs per session | Depth of replayability |
| Share clicks per completed run | Sharing intent |
| Challenge visits / starts | Whether shared links drive gameplay |
| Next-day return rate | Whether players want to return |
| Load time / frame time | Whether performance harms engagement |

Start with 10–20 voluntary playtesters. Observe confusion and failure points, then compare metrics across iterations. Example internal targets, not industry benchmarks: at least half of testers voluntarily retry, most can explain the rules after one round, and no recurring critical mobile issue remains. Do not optimize for compulsive play; make quitting and taking breaks easy.

### Leaderboards after validation

Local scores can be edited by players, so do not present them as verified global records. For a competitive backend, validate score ranges, rate-limit submissions, use versioned challenge IDs and consider server-side replay verification. Physics replays may require additional determinism work. Never trust client scores as authoritative. Accounts and public profiles are optional later features.

## 13. Execution roadmap

| Phase | Deliverable | Exit criterion |
|---|---|---|
| 1. Prototype | Core mechanic with placeholder art | Fun without progression or visual polish |
| 2. MVP | Complete loop, touch, scoring, local saves | Playtesters can play independently |
| 3. Polish | Audio, animation, responsive UI, accessibility | Stable on target devices |
| 4. Viral features | Score card, seeded challenges, landing metadata | Share links work across devices |
| 5. Public test | Static deployment and feedback | Identify strongest hook and recurring issues |
| 6. Iterate | Daily content or leaderboard if justified | Evidence that added complexity serves players |

## 14. Final recommendation

Build the P0 prototype in one arena. First test whether players recognize their own movement in the ghost and voluntarily retry after a collision. Once that works, add the seeded challenge link and test whether friends who receive it start a run. Perfect Cut is the P1 follow-up because its one-swipe mechanic is inexpensive to prototype and gives players an immediately readable score to share.

Build and validate one game before developing the next. The 10/10 shortlist label expresses creative potential, not a prediction of commercial success. Actual performance depends on execution, distribution, player feedback and market conditions.
