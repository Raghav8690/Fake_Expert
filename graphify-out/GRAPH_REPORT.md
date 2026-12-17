# Graph Report - PlayRoom  (2026-12-17)

## Corpus Check
- 117 files · ~158,553 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .zip 3, (none) 2, .jsonc 2)

## Summary
- 1271 nodes · 2585 edges · 93 communities (84 shown, 9 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 59 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8a9215f0`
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
- draw.ts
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
- App
- Viral Solo Web Games — Indie Development Guide
- 12. Viral and retention strategy
- 10. Shared system design
- Hook tests and technical references
- Pickers.tsx
- Round
- Copy-ready captions
- matter.d.ts
- PlayRoom • English reels
- one-move/paint.ts
- Perfect Cut
- Repository Guidelines
- round.ts
- .step
- escape-your-past/index.tsx
- integration/hub.test.mjs
- One Move
- search.tsx
- scene.ts
- Props
- react-dom
- scripts
- README.md
- Hub.tsx
- ref_node_assert
- Skip
- 01 · After exams. Definitely.
- 02 · Who got the odd word?
- 03 · The host gets homework
- 04 · Works on my laptop
- 05 · The group project
- 06 · The group chat veto
- 07 · My past has hands
- 08 · The boss was my thumb
- 09 · The last diamond
- 10 · Pizza court
- 11 · The missing swipe
- 12 · Seven degrees
- 13 · Permission to skip
- 14 · The fifth game is open
- I'll Start After Exams

## God Nodes (most connected - your core abstractions)
1. `PrivateRoom()` - 25 edges
2. `Game()` - 22 edges
3. `theme()` - 21 edges
4. `Session` - 20 edges
5. `App()` - 20 edges
6. `Level()` - 19 edges
7. `Run` - 18 edges
8. `GameDialog()` - 18 edges
9. `draw()` - 18 edges
10. `I'll Start After Exams` - 17 edges

## Surprising Connections (you probably didn't know these)
- `09 · The last diamond` --references--> `pace()`  [INFERRED]
  reels/journey/Research-and-hooks.md → src/games/escape-your-past/boards.ts
- `Feature-by-feature match trace` --references--> `beginWriting()`  [INFERRED]
  docs/private-room/README.md → worker/game/private-match.ts
- `Feature-by-feature match trace` --references--> `finishGame()`  [INFERRED]
  docs/private-room/README.md → worker/game/private-match.ts
- `Feature-by-feature match trace` --references--> `startGame()`  [INFERRED]
  docs/private-room/README.md → worker/game/private-match.ts
- `walk()` --calls--> `Run`  [EXTRACTED]
  tests/unit/escape-your-past.test.mjs → src/games/escape-your-past/simulation.ts

## Import Cycles
- None detected.

## Communities (93 total, 9 thin omitted)

### Community 0 - "PrivateRoom.tsx"
Cohesion: 0.06
Nodes (60): Follow one elimination, From “Create private room” to final standings, How the first player gets a lobby, What changes when someone leaves, What happens to a click during play, Who can see each piece of data?, cast, illustratedCast (+52 more)

### Community 1 - "private-match.ts"
Cohesion: 0.08
Nodes (49): Feature-by-feature match trace, LiveDrawing, maxCoordinates, maxStrokes, Sketch, Stroke, Tool, tools (+41 more)

### Community 2 - "release-pr"
Cohesion: 0.06
Nodes (38): concurrency, cancel-in-progress, group, CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN, GH_TOKEN, GOOGLE_SITE_VERIFICATION, WRANGLER_ENV (+30 more)

### Community 3 - "Fake Expert — Desi Meme, Character & Animation Guide"
Cohesion: 0.07
Nodes (28): 10. Recommended build order and acceptance checklist, 11. Final product direction, 1. Purpose and scope, 2. Indian meme inspiration library, 3. Original playable character roster, 4. Entertainment across the existing game loop, 5. Hinglish dialogue and caption bank, 6. Reaction stickers and animation plan (+20 more)

### Community 4 - "package.json"
Cohesion: 0.15
Nodes (17): devDependencies, playwright-core@1.65.2, @types/react@18.3.28, @types/react-dom@18.3.7, typescript@5.9.3, vite@6.4.6, wrangler@4.128.0, name (+9 more)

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
Nodes (40): boards, BOOST, CLEAR, TARGET, tunnelAt(), cells, cols, connected() (+32 more)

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
Cohesion: 0.09
Nodes (15): boostKeys, Controls, release(), directions, down, left, right, up (+7 more)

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
Cohesion: 0.18
Nodes (11): Adding a game, Escape Your Past, Fake Expert, Fake Expert rooms, Find deployment logs, GitHub Actions deployments, One Move, One-time setup (+3 more)

### Community 35 - "draw.ts"
Cohesion: 0.11
Nodes (34): arrow, backdrop(), block(), breeze(), brow, Brush, disc(), horns (+26 more)

### Community 36 - "perfect-cut/index.tsx"
Cohesion: 0.08
Nodes (51): react, Board(), cancel(), keyboard(), render(), submit(), position(), Stroke (+43 more)

### Community 37 - "Escape Your Past"
Cohesion: 0.13
Nodes (15): Acceptance tests, Board progression, Challenge a friend, Escape Your Past, Make the loss worth sharing, Playtest before starting Perfect Cut, Presentation and implementation, Replay the mistake (+7 more)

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

### Community 49 - "App"
Cohesion: 0.20
Nodes (16): read(), save(), silence(), sound(), App(), finish(), mark(), skip() (+8 more)

### Community 50 - "Viral Solo Web Games — Indie Development Guide"
Cohesion: 0.40
Nodes (5): 11. MVP definition of done, 13. Execution roadmap, 14. Final recommendation, 1. Purpose and selection criteria, Viral Solo Web Games — Indie Development Guide

### Community 51 - "12. Viral and retention strategy"
Cohesion: 0.40
Nodes (5): 12. Viral and retention strategy, Analytics and success criteria, Distribution experiment, Leaderboards after validation, Product-led sharing

### Community 52 - "10. Shared system design"
Cohesion: 0.50
Nodes (4): 10. Shared system design, Performance and deployment requirements, Recommended common stack, Suggested project structure

### Community 54 - "Hook tests and technical references"
Cohesion: 0.07
Nodes (26): Approval order, Finish and continuity, PlayRoom • series character and animation brief, The student, What the five frames tell us, 01 · After exams. Definitely., 02 · Who got the odd word?, 03 · The host gets homework (+18 more)

### Community 56 - "Pickers.tsx"
Cohesion: 0.17
Nodes (20): Board, boards, challenge(), maxScore(), path(), faces, Instructions(), open() (+12 more)

### Community 57 - "Round"
Cohesion: 0.19
Nodes (6): hitPoints(), Round, add(), rail(), velocity(), play()

### Community 58 - "Copy-ready captions"
Cohesion: 0.25
Nodes (7): Copy-ready captions, Escape Your Past, Fake Expert, Perfect Cut, PlayRoom • Hinglish reels, Production notes, Viva escape

### Community 60 - "PlayRoom • English reels"
Cohesion: 0.50
Nodes (3): One Quick Game, PlayRoom • English reels, Study Group

### Community 61 - "one-move/paint.ts"
Cohesion: 0.20
Nodes (15): drawFace(), box(), domino(), dot(), guide(), label(), paint(), paints (+7 more)

### Community 62 - "Perfect Cut"
Cohesion: 0.33
Nodes (6): Build and validation, Controls and accessibility, First move and scoring, Perfect Cut, Two ways to play, What makes it fun to share

### Community 63 - "Repository Guidelines"
Cohesion: 0.40
Nodes (5): Coding style and tests, Commits and pull requests, Development commands, Project structure, Repository Guidelines

### Community 64 - "round.ts"
Cohesion: 0.25
Nodes (11): Arena(), direction(), aimAt(), comboWindow, HEIGHT, Hit, origin, Point (+3 more)

### Community 65 - ".step"
Cohesion: 0.19
Nodes (8): insetAt(), pace(), steer(), windAt(), Run, interpolate(), Track, walk()

### Community 66 - "escape-your-past/index.tsx"
Cohesion: 0.22
Nodes (17): GameDialog(), challengePath(), seconds(), Instructions(), Pickups(), Icon(), shapes, Effects() (+9 more)

### Community 67 - "integration/hub.test.mjs"
Cohesion: 0.13
Nodes (6): cache, brand, textFont, titleFont, games, errors

### Community 68 - "One Move"
Cohesion: 0.29
Nodes (7): Boards, How to play, Implementation and checks, Levels and invitations, One Move, Scoring and challenges, The first shot

### Community 69 - "search.tsx"
Cohesion: 0.18
Nodes (14): Game, GameIntro(), guides, home, image(), Page, PageHead(), pages (+6 more)

### Community 70 - "scene.ts"
Cohesion: 0.13
Nodes (21): Challenge, compare(), newSeed(), parseChallenge(), Result, VERSION, Mode, avatars (+13 more)

### Community 72 - "react-dom"
Cohesion: 0.15
Nodes (13): dependencies, @fontsource/archivo-black@5.3.1, @fontsource-variable/nunito@5.3.1, lenis@1.3.30, phaser@3.90.0, react@18.3.1, react-dom@18.3.1, @fontsource/archivo-black (+5 more)

### Community 73 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, predev, preview, seo:cards, seo:check, test (+1 more)

### Community 74 - "README.md"
Cohesion: 0.29
Nodes (6): Add a game, Check changes locally, Google Tag Manager, PlayRoom search guide, Publish and verify with Google, What the audit found

### Community 75 - "Hub.tsx"
Cohesion: 0.46
Nodes (6): Game, GameCard(), Hub(), Icon(), paths, Surprise()

### Community 77 - "Skip"
Cohesion: 0.50
Nodes (4): copyLink(), Skip(), copy(), open()

### Community 78 - "01 · After exams. Definitely."
Cohesion: 0.50
Nodes (4): 01 · After exams. Definitely., Instagram caption, Text for silent viewers, Voiceover

### Community 79 - "02 · Who got the odd word?"
Cohesion: 0.50
Nodes (4): 02 · Who got the odd word?, Instagram caption, Text for silent viewers, Voiceover

### Community 80 - "03 · The host gets homework"
Cohesion: 0.50
Nodes (4): 03 · The host gets homework, Instagram caption, Text for silent viewers, Voiceover

### Community 81 - "04 · Works on my laptop"
Cohesion: 0.50
Nodes (4): 04 · Works on my laptop, Instagram caption, Text for silent viewers, Voiceover

### Community 82 - "05 · The group project"
Cohesion: 0.50
Nodes (4): 05 · The group project, Instagram caption, Text for silent viewers, Voiceover

### Community 83 - "06 · The group chat veto"
Cohesion: 0.50
Nodes (4): 06 · The group chat veto, Instagram caption, Text for silent viewers, Voiceover

### Community 84 - "07 · My past has hands"
Cohesion: 0.50
Nodes (4): 07 · My past has hands, Instagram caption, Text for silent viewers, Voiceover

### Community 85 - "08 · The boss was my thumb"
Cohesion: 0.50
Nodes (4): 08 · The boss was my thumb, Instagram caption, Text for silent viewers, Voiceover

### Community 86 - "09 · The last diamond"
Cohesion: 0.50
Nodes (4): 09 · The last diamond, Instagram caption, Text for silent viewers, Voiceover

### Community 87 - "10 · Pizza court"
Cohesion: 0.50
Nodes (4): 10 · Pizza court, Instagram caption, Text for silent viewers, Voiceover

### Community 88 - "11 · The missing swipe"
Cohesion: 0.50
Nodes (4): 11 · The missing swipe, Instagram caption, Text for silent viewers, Voiceover

### Community 89 - "12 · Seven degrees"
Cohesion: 0.50
Nodes (4): 12 · Seven degrees, Instagram caption, Text for silent viewers, Voiceover

### Community 90 - "13 · Permission to skip"
Cohesion: 0.50
Nodes (4): 13 · Permission to skip, Instagram caption, Text for silent viewers, Voiceover

### Community 91 - "14 · The fifth game is open"
Cohesion: 0.50
Nodes (4): 14 · The fifth game is open, Instagram caption, Text for silent viewers, Voiceover

### Community 92 - "I'll Start After Exams"
Cohesion: 0.67
Nodes (3): Before reading, I'll Start After Exams, Reading order

## Knowledge Gaps
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `pace()` connect `.step` to `simulation.ts`, `draw.ts`, `Hook tests and technical references`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `App()` (e.g. with `finish()` and `retry()`) actually correct?**
  _`App()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `PrivateRoom.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06234567901234568 - nodes in this community are weakly interconnected._
- **Why does `09 · The last diamond` connect `Hook tests and technical references` to `.step`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **Should `private-match.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08176838810641628 - nodes in this community are weakly interconnected._
- **Should `release-pr` be split into smaller, more focused modules?**
  _Cohesion score 0.05668016194331984 - nodes in this community are weakly interconnected._
- **Should `Fake Expert — Desi Meme, Character & Animation Guide` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._