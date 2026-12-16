# Graph Report - PlayRoom  (2026-12-16)

## Corpus Check
- 93 files · ~142,995 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .zip 2, .jsonc 2)

## Summary
- 1027 nodes · 2122 edges · 64 communities (58 shown, 6 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 52 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9d4f3dab`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- PrivateRoom.tsx
- private-match.ts
- release-pr
- Fake Expert — Desi Meme, Character & Animation Guide
- package.json
- Fake Expert — Game Design & Development Guide
- Codex — Token Optimization Without Sacrificing Code Quality
- Fake Expert — Essential Improvements & Simplified MVP
- simulation.ts
- gsap.min.js
- compilerOptions
- Tween
- ce
- hyperframes.json
- na
- la
- fb
- Za
- Nc
- zb
- brag-plan.md
- composition-brief.md
- reel/composition/assets/gsap.min.js
- Tween
- ce
- reel/composition/hyperframes.json
- na
- la
- scene.ts
- fb
- Za
- Nc
- zb
- Fake Expert · The discount case
- Playroom
- Session
- perfect-cut/index.tsx
- Escape Your Past
- Game hub architecture
- Fake Expert implementation phases
- 2. Escape Your Past
- 3. The Game Is Lying
- 4. One Move
- 5. Perfect Cut
- 6. Something Has Changed
- 7. Escape the Algorithm
- 8. One Second
- 9. The Floor Is Disappearing
- draw.ts
- Viral Solo Web Games — Indie Development Guide
- 12. Viral and retention strategy
- 10. Shared system design
- .step
- integration/hub.test.mjs
- escape-your-past/index.tsx
- Copy-ready captions
- Make the loss worth sharing
- PlayRoom • English reels
- From “Create private room” to final standings
- Perfect Cut
- Repository Guidelines

## God Nodes (most connected - your core abstractions)
1. `PrivateRoom()` - 25 edges
2. `Game()` - 22 edges
3. `theme()` - 21 edges
4. `Session` - 20 edges
5. `draw()` - 18 edges
6. `Run` - 18 edges
7. `Fake Expert — Game Design & Development Guide` - 17 edges
8. `GameDialog()` - 16 edges
9. `App()` - 15 edges
10. `act()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `Feature-by-feature match trace` --references--> `beginWriting()`  [INFERRED]
  docs/private-room/README.md → worker/game/private-match.ts
- `Feature-by-feature match trace` --references--> `finishGame()`  [INFERRED]
  docs/private-room/README.md → worker/game/private-match.ts
- `Feature-by-feature match trace` --references--> `startGame()`  [INFERRED]
  docs/private-room/README.md → worker/game/private-match.ts
- `walk()` --calls--> `Run`  [EXTRACTED]
  tests/unit/escape-your-past.test.mjs → src/games/escape-your-past/simulation.ts
- `touches()` --calls--> `contact()`  [EXTRACTED]
  src/games/escape-your-past/simulation.ts → src/games/escape-your-past/tracks.ts

## Import Cycles
- None detected.

## Communities (64 total, 6 thin omitted)

### Community 0 - "PrivateRoom.tsx"
Cohesion: 0.08
Nodes (51): react, cast, illustratedCast, portraitFiles, uploadedCast, View, characterClips, Clip (+43 more)

### Community 1 - "private-match.ts"
Cohesion: 0.08
Nodes (53): Feature-by-feature match trace, LiveDrawing, maxCoordinates, maxStrokes, Sketch, Stroke, Tool, tools (+45 more)

### Community 2 - "release-pr"
Cohesion: 0.06
Nodes (37): concurrency, cancel-in-progress, group, CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN, GH_TOKEN, WRANGLER_ENV, jobs (+29 more)

### Community 3 - "Fake Expert — Desi Meme, Character & Animation Guide"
Cohesion: 0.07
Nodes (28): 10. Recommended build order and acceptance checklist, 11. Final product direction, 1. Purpose and scope, 2. Indian meme inspiration library, 3. Original playable character roster, 4. Entertainment across the existing game loop, 5. Hinglish dialogue and caption bank, 6. Reaction stickers and animation plan (+20 more)

### Community 4 - "package.json"
Cohesion: 0.06
Nodes (44): dependencies, @fontsource/archivo-black@5.3.1, @fontsource-variable/nunito@5.3.1, lenis@1.3.30, phaser@3.90.0, react@18.3.1, react-dom@18.3.1, devDependencies (+36 more)

### Community 5 - "Fake Expert — Game Design & Development Guide"
Cohesion: 0.07
Nodes (27): 10.1 API and WebSocket events, 10. Server architecture and state, 11. Disconnects and edge cases, 12. Safety, fairness and privacy, 13. Project structure, 14. Development roadmap, 15. Testing and acceptance criteria, 16. Final product definition (+19 more)

### Community 6 - "Codex — Token Optimization Without Sacrificing Code Quality"
Cohesion: 0.08
Nodes (25): 10. Apply the strategy to Fake Expert, 11. Measure savings without sacrificing quality, 12. Daily checklist, 13. What not to do, 14. Official references, 1. Optimization objective, 2. Why Codex consumes usage quickly, 3. Recommended model and reasoning strategy (+17 more)

### Community 7 - "Fake Expert — Essential Improvements & Simplified MVP"
Cohesion: 0.08
Nodes (25): 10. Final implementation decision, 1. Product direction, 2. Simplify room configuration, 3.1 Answer submission, 3.2 Natural interrogation with optional quick prompts, 3.3 Lightweight emoji reactions, 3.4 Secret voting, 3.5 Last-chance topic guess (+17 more)

### Community 8 - "simulation.ts"
Cohesion: 0.10
Nodes (39): boards, BOOST, CLEAR, steer(), TARGET, tunnelAt(), WARP, Wind (+31 more)

### Community 9 - "gsap.min.js"
Cohesion: 0.06
Nodes (17): Gc(), Hc(), he(), ia(), Md(), Nd(), oa(), Od() (+9 more)

### Community 10 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, allowImportingTsExtensions, jsx, lib, module, moduleResolution, noEmit, skipLibCheck (+3 more)

### Community 11 - "Tween"
Cohesion: 0.18
Nodes (21): _a(), _assertThisInitialized(), cb(), cc(), Fo(), ga(), gb(), hb() (+13 more)

### Community 12 - "ce"
Cohesion: 0.22
Nodes (14): Ae(), ce(), $d(), ee(), ha(), ka(), le(), me() (+6 more)

### Community 13 - "hyperframes.json"
Cohesion: 0.20
Nodes (9): authoringSkill, media, autoProxy, paths, assets, blocks, components, registry (+1 more)

### Community 14 - "na"
Cohesion: 0.25
Nodes (6): Aa(), Ca(), na(), Vb(), wb(), Xb()

### Community 15 - "la"
Cohesion: 0.47
Nodes (6): Animation(), Da(), la(), ma(), Ua(), Va()

### Community 16 - "fb"
Cohesion: 0.40
Nodes (5): Context(), Db(), Eb(), fb(), Lw()

### Community 17 - "Za"
Cohesion: 0.40
Nodes (5): kb(), ob(), ra(), rb(), Za()

### Community 18 - "Nc"
Cohesion: 0.50
Nodes (4): ja(), Lc(), Nc(), ub()

### Community 19 - "zb"
Cohesion: 0.50
Nodes (4): ta(), x(), xa(), zb()

### Community 22 - "reel/composition/assets/gsap.min.js"
Cohesion: 0.06
Nodes (17): Gc(), Hc(), he(), ia(), Md(), Nd(), oa(), Od() (+9 more)

### Community 23 - "Tween"
Cohesion: 0.18
Nodes (21): _a(), _assertThisInitialized(), cb(), cc(), Fo(), ga(), gb(), hb() (+13 more)

### Community 24 - "ce"
Cohesion: 0.22
Nodes (14): Ae(), ce(), $d(), ee(), ha(), ka(), le(), me() (+6 more)

### Community 25 - "reel/composition/hyperframes.json"
Cohesion: 0.20
Nodes (9): authoringSkill, media, autoProxy, paths, assets, blocks, components, registry (+1 more)

### Community 26 - "na"
Cohesion: 0.25
Nodes (6): Aa(), Ca(), na(), Vb(), wb(), Xb()

### Community 27 - "la"
Cohesion: 0.47
Nodes (6): Animation(), Da(), la(), ma(), Ua(), Va()

### Community 28 - "scene.ts"
Cohesion: 0.14
Nodes (23): Challenge, compare(), newSeed(), parseChallenge(), Result, VERSION, Replay, Mode (+15 more)

### Community 29 - "fb"
Cohesion: 0.40
Nodes (5): Context(), Db(), Eb(), fb(), Lw()

### Community 30 - "Za"
Cohesion: 0.40
Nodes (5): kb(), ob(), ra(), rb(), Za()

### Community 31 - "Nc"
Cohesion: 0.50
Nodes (4): ja(), Lc(), Nc(), ub()

### Community 32 - "zb"
Cohesion: 0.50
Nodes (4): ta(), x(), xa(), zb()

### Community 34 - "Playroom"
Cohesion: 0.20
Nodes (10): Adding a game, Escape Your Past, Fake Expert, Fake Expert rooms, Find deployment logs, GitHub Actions deployments, One-time setup, Perfect Cut (+2 more)

### Community 35 - "Session"
Cohesion: 0.08
Nodes (13): boostKeys, Controls, release(), directions, down, left, right, up (+5 more)

### Community 36 - "perfect-cut/index.tsx"
Cohesion: 0.08
Nodes (49): Board(), cancel(), keyboard(), render(), submit(), position(), Stroke, chime() (+41 more)

### Community 37 - "Escape Your Past"
Cohesion: 0.18
Nodes (11): Acceptance tests, Board progression, Escape Your Past, Playtest before starting Perfect Cut, Presentation and implementation, Results and personal bests, Rules and controls, Safe, repeatable diamond placement (+3 more)

### Community 38 - "Game hub architecture"
Cohesion: 0.20
Nodes (10): Environment mapping, Game hub architecture, Migration in small releases, Order of work, Ownership and isolation, Repository and deployment plan, Routing contract, Verification (+2 more)

### Community 40 - "Fake Expert implementation phases"
Cohesion: 0.29
Nodes (7): 1. Play a local mock match, 2. Connect a private lobby, 3. Run and recover the round clock, 4. Complete an authoritative match, 5. Finish content and player experience, 6. Verify capacity and release, Fake Expert implementation phases

### Community 41 - "2. Escape Your Past"
Cohesion: 0.33
Nodes (6): 2. Escape Your Past, Game idea and rules, MVP, Tech stack and implementation, Validate, Viral part

### Community 42 - "3. The Game Is Lying"
Cohesion: 0.33
Nodes (6): 3. The Game Is Lying, Game idea and rules, MVP, Tech stack and implementation, Validate, Viral part

### Community 43 - "4. One Move"
Cohesion: 0.33
Nodes (6): 4. One Move, Game idea and rules, MVP, Tech stack and implementation, Validate, Viral part

### Community 44 - "5. Perfect Cut"
Cohesion: 0.33
Nodes (6): 5. Perfect Cut, Game idea and rules, MVP, Tech stack and implementation, Validate, Viral part

### Community 45 - "6. Something Has Changed"
Cohesion: 0.33
Nodes (6): 6. Something Has Changed, Game idea and rules, MVP, Tech stack and implementation, Validate, Viral part

### Community 46 - "7. Escape the Algorithm"
Cohesion: 0.33
Nodes (6): 7. Escape the Algorithm, Game idea and rules, MVP, Tech stack and implementation, Validate, Viral part

### Community 47 - "8. One Second"
Cohesion: 0.33
Nodes (6): 8. One Second, Game idea and rules, MVP, Tech stack and implementation, Validate, Viral part

### Community 48 - "9. The Floor Is Disappearing"
Cohesion: 0.33
Nodes (6): 9. The Floor Is Disappearing, Game idea and rules, MVP, Tech stack and implementation, Validate, Viral part

### Community 49 - "draw.ts"
Cohesion: 0.13
Nodes (30): arrow, backdrop(), block(), breeze(), brow, Brush, disc(), horns (+22 more)

### Community 50 - "Viral Solo Web Games — Indie Development Guide"
Cohesion: 0.40
Nodes (5): 11. MVP definition of done, 13. Execution roadmap, 14. Final recommendation, 1. Purpose and selection criteria, Viral Solo Web Games — Indie Development Guide

### Community 51 - "12. Viral and retention strategy"
Cohesion: 0.40
Nodes (5): 12. Viral and retention strategy, Analytics and success criteria, Distribution experiment, Leaderboards after validation, Product-led sharing

### Community 52 - "10. Shared system design"
Cohesion: 0.50
Nodes (4): 10. Shared system design, Performance and deployment requirements, Recommended common stack, Suggested project structure

### Community 54 - ".step"
Cohesion: 0.16
Nodes (12): insetAt(), pace(), windAt(), connected(), inside(), Run, touches(), centre() (+4 more)

### Community 56 - "integration/hub.test.mjs"
Cohesion: 0.13
Nodes (3): errors, fetch(), Hub

### Community 57 - "escape-your-past/index.tsx"
Cohesion: 0.24
Nodes (17): theme(), challengePath(), seconds(), Instructions(), Pickups(), Icon(), shapes, Effects() (+9 more)

### Community 58 - "Copy-ready captions"
Cohesion: 0.25
Nodes (7): Copy-ready captions, Escape Your Past, Fake Expert, Perfect Cut, PlayRoom • Hinglish reels, Production notes, Viva escape

### Community 59 - "Make the loss worth sharing"
Cohesion: 0.50
Nodes (4): Challenge a friend, Make the loss worth sharing, Replay the mistake, Test three sharing hooks

### Community 60 - "PlayRoom • English reels"
Cohesion: 0.50
Nodes (3): One Quick Game, PlayRoom • English reels, Study Group

### Community 61 - "From “Create private room” to final standings"
Cohesion: 0.33
Nodes (6): Follow one elimination, From “Create private room” to final standings, How the first player gets a lobby, What changes when someone leaves, What happens to a click during play, Who can see each piece of data?

### Community 62 - "Perfect Cut"
Cohesion: 0.33
Nodes (6): Build and validation, Controls and accessibility, First move and scoring, Perfect Cut, Two ways to play, What makes it fun to share

### Community 63 - "Repository Guidelines"
Cohesion: 0.40
Nodes (5): Coding style and tests, Commits and pull requests, Development commands, Project structure, Repository Guidelines

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Viral Solo Web Games — Indie Development Guide` connect `Viral Solo Web Games — Indie Development Guide` to `game_hub_architecture.md`, `2. Escape Your Past`, `3. The Game Is Lying`, `4. One Move`, `5. Perfect Cut`, `6. Something Has Changed`, `7. Escape the Algorithm`, `8. One Second`, `9. The Floor Is Disappearing`, `12. Viral and retention strategy`, `10. Shared system design`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Should `PrivateRoom.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07785602503912363 - nodes in this community are weakly interconnected._
- **Why does `GameDialog()` connect `PrivateRoom.tsx` to `escape-your-past/index.tsx`, `perfect-cut/index.tsx`, `package.json`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `private-match.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07578947368421053 - nodes in this community are weakly interconnected._
- **Why does `react` connect `PrivateRoom.tsx` to `private-match.ts`, `package.json`, `perfect-cut/index.tsx`, `escape-your-past/index.tsx`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `release-pr` be split into smaller, more focused modules?**
  _Cohesion score 0.05832147937411095 - nodes in this community are weakly interconnected._
- **Should `Fake Expert — Desi Meme, Character & Animation Guide` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._