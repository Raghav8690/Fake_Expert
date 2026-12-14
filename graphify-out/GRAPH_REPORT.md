# Graph Report - Fake_Expert  (2026-12-12)

## Corpus Check
- 51 files · ~113,409 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .jsonc 1)

## Summary
- 604 nodes · 1158 edges · 35 communities (32 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `315d5bb4`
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
- DrawingPad.tsx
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
- From “Create private room” to final standings
- fb
- Za
- Nc
- zb
- Fake Expert · The discount case
- Fake Expert

## God Nodes (most connected - your core abstractions)
1. `PrivateRoom()` - 25 edges
2. `Fake Expert — Game Design & Development Guide` - 17 edges
3. `act()` - 15 edges
4. `Codex — Token Optimization Without Sacrificing Code Quality` - 15 edges
5. `occupants()` - 14 edges
6. `App()` - 14 edges
7. `Portrait()` - 13 edges
8. `Tween()` - 13 edges
9. `Tween()` - 13 edges
10. `depart()` - 12 edges

## Surprising Connections (you probably didn't know these)
- `Feature-by-feature match trace` --references--> `beginWriting()`  [INFERRED]
  docs/private-room/README.md → worker/game/private-match.ts
- `Feature-by-feature match trace` --references--> `startGame()`  [INFERRED]
  docs/private-room/README.md → worker/game/private-match.ts
- `Feature-by-feature match trace` --references--> `finishGame()`  [INFERRED]
  docs/private-room/README.md → worker/game/private-match.ts
- `match()` --calls--> `act()`  [EXTRACTED]
  tests/unit/private-match.test.mjs → worker/game/private-match.ts
- `match()` --calls--> `room()`  [EXTRACTED]
  tests/unit/private-match.test.mjs → worker/game/private-match.ts

## Import Cycles
- None detected.

## Communities (35 total, 3 thin omitted)

### Community 0 - "PrivateRoom.tsx"
Cohesion: 0.08
Nodes (50): react, cast, illustratedCast, portraitFiles, uploadedCast, View, characterClips, Clip (+42 more)

### Community 1 - "private-match.ts"
Cohesion: 0.09
Nodes (42): Feature-by-feature match trace, LiveDrawing, Stroke, validStroke(), ClueMode, Entry, Message, Phase (+34 more)

### Community 2 - "release-pr"
Cohesion: 0.06
Nodes (37): concurrency, cancel-in-progress, group, CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN, GH_TOKEN, WRANGLER_ENV, jobs (+29 more)

### Community 3 - "Fake Expert — Desi Meme, Character & Animation Guide"
Cohesion: 0.07
Nodes (28): 10. Recommended build order and acceptance checklist, 11. Final product direction, 1. Purpose and scope, 2. Indian meme inspiration library, 3. Original playable character roster, 4. Entertainment across the existing game loop, 5. Hinglish dialogue and caption bank, 6. Reaction stickers and animation plan (+20 more)

### Community 4 - "package.json"
Cohesion: 0.09
Nodes (27): dependencies, lenis@1.3.30, react@18.3.1, react-dom@18.3.1, devDependencies, @types/react@18.3.28, @types/react-dom@18.3.7, typescript@5.9.3 (+19 more)

### Community 5 - "Fake Expert — Game Design & Development Guide"
Cohesion: 0.07
Nodes (27): 10.1 API and WebSocket events, 10. Server architecture and state, 11. Disconnects and edge cases, 12. Safety, fairness and privacy, 13. Project structure, 14. Development roadmap, 15. Testing and acceptance criteria, 16. Final product definition (+19 more)

### Community 6 - "Codex — Token Optimization Without Sacrificing Code Quality"
Cohesion: 0.08
Nodes (25): 10. Apply the strategy to Fake Expert, 11. Measure savings without sacrificing quality, 12. Daily checklist, 13. What not to do, 14. Official references, 1. Optimization objective, 2. Why Codex consumes usage quickly, 3. Recommended model and reasoning strategy (+17 more)

### Community 7 - "Fake Expert — Essential Improvements & Simplified MVP"
Cohesion: 0.05
Nodes (37): Coding style and tests, Commits and pull requests, Development commands, Project structure, Repository Guidelines, 10. Final implementation decision, 1. Product direction, 2. Simplify room configuration (+29 more)

### Community 8 - "DrawingPad.tsx"
Cohesion: 0.25
Nodes (12): maxCoordinates, maxStrokes, Sketch, Tool, tools, DrawingPad(), coords(), down() (+4 more)

### Community 9 - "gsap.min.js"
Cohesion: 0.06
Nodes (17): Gc(), Hc(), he(), ia(), Md(), Nd(), oa(), Od() (+9 more)

### Community 10 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, jsx, lib, module, moduleResolution, skipLibCheck, strict, target (+1 more)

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

### Community 28 - "From “Create private room” to final standings"
Cohesion: 0.33
Nodes (6): Follow one elimination, From “Create private room” to final standings, How the first player gets a lobby, What changes when someone leaves, What happens to a click during play, Who can see each piece of data?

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

### Community 34 - "Fake Expert"
Cohesion: 0.50
Nodes (4): Fake Expert, GitHub Actions deployments, One-time setup, Run locally

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `PrivateRoom.tsx` to `DrawingPad.tsx`, `package.json`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `PrivateRoom.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07629107981220658 - nodes in this community are weakly interconnected._
- **Should `private-match.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `release-pr` be split into smaller, more focused modules?**
  _Cohesion score 0.05832147937411095 - nodes in this community are weakly interconnected._
- **Should `Fake Expert — Desi Meme, Character & Animation Guide` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08994708994708994 - nodes in this community are weakly interconnected._
- **Should `Fake Expert — Game Design & Development Guide` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._