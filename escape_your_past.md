# Escape Your Past

**P0 · Temporary build brief** · Solo arcade game for mobile and desktop · [Hub plan](game_hub_architecture.md) · [Original concept](viral_solo_web_games%20%281%29.md#2-escape-your-past)

> Collect the diamonds. Every ten seconds, a ghost repeats your last route. Stay clear or grab invisibility to slip past it.

**The moment to build around** is recognizing a mistake twice. You double back for a diamond, barely squeeze through a gap and feel clever. Ten seconds later, that same double-back cuts off your escape. The result screen shows exactly when you made the turn. On the next attempt, you already have a better plan.

The current rules use challenge version 4. Collect 100 diamonds per board to unlock the tunnel. Classic links retain the seed, with a notice that older targets and records stay separate.

## What ships

| Stage | Build | Move on when |
| --- | --- | --- |
| Playable prototype | One open square arena, movement, one diamond, recording, warnings, looping ghosts, death and instant retry. Use simple shapes. | A first-time player recognizes their own route and tries to change it on the next run. |
| First public release | Add touch and keyboard parity, pause, audio controls, local records, a five-second replay, result card, challenge link and hub entry. | A friend can open a shared link on another device, play, compare and challenge back. |
| Version 2 | Player profiles, a new catch sound, slower ghosts, striped barriers and two timed powers. | A new player can recognize the pickups and explain how long each lasts. |
| Version 3 | Five themed boards, drag anywhere, permanent blocks and edge tunnels. | Players can identify a tunnel, reach it and explain the next hazard. |
| Version 4 | Diamond goals, a visible joystick, hold-to-boost controls and difficulty tied to pickups. | Players can steer and boost simultaneously and see how close they are to the tunnel. |
| After validation | Daily UTC challenge, optional clip export and richer effects. | The base game earns repeat play and people understand the challenge. |

Keep one ruleset across all five boards. Defer accounts, live multiplayer, upgrades, public rankings and server-side replay storage. The game has no required backend.

## The first minute

| Run clock | What the player sees | What they learn |
| --- | --- | --- |
| Before start | Choose one of eight emoji and an optional username. The phone editor opens from the player row. **Play** or move to start. | The preview shows the player, diamonds and ghosts tracing a turn. |
| 0–9 s | A bright player leaves a short trail. The first block arrives after five to six seconds. Each diamond chimes and shows **+10**. A mint bar tracks progress toward the tunnel. | Try a detour for points or save space for later. |
| 9–10 s | A dashed outline at the original start previews the first turn. | Clear that spot before the first ghost arrives. |
| 10–20 s | Ghost 1 repeats the opening path. The blue invisibility pickup appears. | The ghost follows the past even if the player changes direction. |
| 20 s onward | Diamond Rush appears. The number of ghosts depends on pickups. | Leave room to get around barriers and watch for the next dashed start marker. |
| 100 diamonds | A gold spiral appears on an edge. Steer into it or keep dodging ghosts here. | A crossing clears the blocks and resets ghost recordings. |

**The fun comes from choices.** A tight lap leaves space elsewhere but puts the next starting point close by. A wide sweep earns a distant diamond but can close a whole lane later. Saving invisibility for a busy crossing risks missing it when the next power arrives.

**Near miss** · When a live ghost passes within 6 units of the player's edge and separates without contact, highlight the player's rim and play a soft sound. Trigger once when the gap widens past 6 units, with a one-second cooldown across all ghosts. Ignore loop jumps and retiring ghosts. Near misses never change points, collision radius or speed.

## Board progression

A board opens its tunnel on the 100th pickup. Score carries across boards. The collection counter resets on arrival. Once the gate opens the walls stop closing, block drops stop, the remaining diamonds disappear and only Invisibility is offered.

| Diamonds | Base diamond slots | Refill interval | Ghost limit | Minimum block spacing |
| --- | ---: | ---: | ---: | ---: |
| 0–19 | 10 | 0.1 s | 1 | 6 s |
| 20–39 | 9 | 0.2 s | 2 | 5 s |
| 40–59 | 8 | 0.3 s | 3 | 4 s |
| 60–79 | 7 | 0.4 s | 4 | 3 s |
| 80–91 | 6 | 0.5 s | 5 | 2 s |
| 92–99 | 6 | 0.5 s | 6 | 2 s |

Refill one slot per interval after a burst of pickups. Opening diamonds and Diamond Rush fill immediately when space is safe. Replace the oldest ghost when the current limit is reached. Each drop adds at most one block. The block limit increases with pickups. After each five-board circuit the minimum spacing shortens by 0.25 seconds, up to three times.

| Board | Block target | Hazard |
| --- | ---: | --- |
| Orbit Arcade | 12 | Blocks accumulate around the route. |
| Crush Club | 9 | The walls move inward by one tile over 75 seconds after the opening grace period. |
| Slip City | 14 | Ice carries momentum into turns. |
| Gust Town | 15 | Every five seconds, arrows warn for 1.25 seconds before a 2.25-second gust. |
| Chaos Core | 6 | Ice and gusts return while the walls close in by two tiles on every side. |

Protect the outer lane of the smallest playable area. Flood fill the remaining cells before fixing each new block. Skip placements that would disconnect any free cell or land within 108 units of the player. Open the exit on the final pickup even if fewer blocks fit. Its edge comes from the challenge seed and board number. Prefer a location away from the player, pickups and live ghosts.

Moving within 38 units of the spiral starts an 84-frame ride at 60 Hz. Freeze time and points through the animation. Reduced motion shows the destination as a static card. Start the next board at the centre with a fresh recording, no ghosts, no blocks and no collectibles. After five clear seconds, drops, diamonds and the local hazard cycle begin. The first ghost appears ten seconds after entry. The run timer continues across boards.

## Rules and controls

| Setting | v4 value |
| --- | --- |
| Playfield | 600 × 960 logical units. Start at (300, 480). In landscape swap the axes for display and input. |
| Player | Emoji, radius 16, speed 180 units per second or 3 per tick. Hold Boost, Shift or Space to multiply speed by 1.65. Ice retains 93.5% of the last velocity each tick. Clamp the centre one radius inside the moving walls. |
| Ghost | Radius 16. All live ghosts move at 100%, 96%, 92%, 88%, 84% or 80% of the recorded speed as the first six waves pass. |
| Diamond | Start with ten. A pickup adds 10 points and opens the slot for a replacement. |
| Invisibility | Blue crossed eye. Pass through ghosts for 5 seconds. A blue ring and timer show the remaining protection. |
| Diamond Rush | Yellow lightning bolt. Add three diamond slots for 8 seconds. Remove excess diamonds at expiry. |
| Barriers | Fixed 58 × 58 horned blocks last for the entire board. Players slide around them. Ghosts pass through. |
| Clock | 60 simulation ticks per second. One recording is 600 ticks. Warning lasts 60 ticks. Cap at six active ghosts. |
| Run end | First contact with a live ghost while visible. One life, no time limit. Trails, warning markers and ghost-to-ghost contact are harmless. |

Touch a power to activate it immediately. The offered power alternates every ten seconds from the first ghost until the tunnel opens. Uncollected powers expire on the next wave. Active timers continue across waves and can overlap. Pausing freezes both. **How to play** shows each symbol, effect and duration.

- **Keyboard** · WASD or arrow keys. Opposite directions cancel. Normalize diagonals to prevent a speed advantage. The three dots, Escape or P pause. Enter activates the focused action. R retries from results.
- **Touch and pointer** · Drag the fixed joystick or drag anywhere on the board. Hold Boost with a second finger. The joystick reaches full speed at 28 CSS pixels. On the board, a 48 CSS pixel drag gives full speed. Inside 8 pixels stop, then scale linearly. Capture one pointer and ignore extra fingers for movement. Release, cancellation or lost capture returns to neutral.
- **Start and restart** · Play, a movement key or a joystick deflection starts the clock. Retry clears the previous input and immediately arms the same seed with the original diamond layout. The next movement starts the run. New arena draws a fresh seed. No page reload, account prompt or forced replay.
- **Pause and leave** · Freeze the clock, recordings, score, sound and replay when paused or hidden. Clear held input on focus loss. Resume explicitly with a short visible countdown outside game time. Offer Resume, Restart and All games. An abandoned run earns no record. Reload returns to the ready screen for the URL's challenge.

### Results and personal bests

The challenge is **survive longer**. Compare completed ticks first, then diamond points for an exact time tie. Equal results are a draw. Store and compare integers. Display seconds to two decimal places using `floor(ticks × 100 / 60) / 100` with trailing zeros. Points come only from diamonds. Display an independent best points total so a daring short run has a reward too.

Example result after 2,844 completed ticks and 69 diamonds, with the fatal ghost replaying the 20–30 s recording.

```text
I lost to myself.
47.40 s survived       4 ghosts       690 points
Caught by the turn I made at 25.70 s.

[Try again]    [Watch last 5 s]    [Challenge a friend]
New arena                            All games
```

Show the player's previous best, any new record and the comparison with a friend's target if one exists. Tie the line to the actual recorded tick. Never use a random reason for a loss.

## Simulation contract

Keep a pure TypeScript simulation independent of the canvas. Let `t` be the count of completed safe ticks since entering this board. Add the board entry tick to get total run time. The next step spans `t` to `t + 1`. Initialize the run with position sample zero. At the start of each step do the following in order.

1. **Rotate tracks.** When `t > 0` and `t % 600 == 0`, retire the oldest track if the current limit has been reached, promote the completed track and start a new recording at the current position. Each track stores 601 positions including both endpoints. Consecutive recordings share one boundary sample.
2. **Place ghosts.** Accumulate playback in hundredths of a sample from each ghost's birth. Divide by 100, round down and take the remainder modulo 600 to get sample index `k`. At a loop boundary jump to sample zero without sweeping, drawing or interpolating across the reset. Preview starts and returning paths one second ahead. Omit retiring tracks.
3. **Move and test.** Resolve barrier contact one axis at a time. While visible, check the resulting segment against moving ghosts using relative linear motion. A distance of 32 or less is lethal, including tangency and overlap at activation. Freeze the replay at earliest contact. Break simultaneous ghost ties by oldest recording.
4. **Resolve once.** Death takes priority over any pickup on the same tick. On death, keep all safe ticks across boards, save the result once and stop. The killer's source tick is `boardEntryTick + trackStartTick + k`. Otherwise collect pickups within 27 units of the player segment. Append the new player sample, increment `t`, then place replacements as needed.

At 10.00 s the first ghost starts at the player's original position. Standing still from the start loses at exactly 10.00 s, after the visible warning. Waiting alone cannot unlock the tunnel. Ghosts never carry over between attempts.

### Safe, repeatable diamond placement

Use a deterministic sequence so a friend faces the same opening. Keep cosmetic randomness separate.

1. Number 104 cells in row-major order from 0. Cell `i` has centre `(48 + 72 × (i % 8), 48 + 72 × floor(i / 8))`. Initialize an unsigned 32-bit state `x` from the seed once per run.
2. For each placement, start with cells 0–103 and shuffle from index 103 down to 1. Before each swap update `x = (Math.imul(1664525, x) + 1013904223) >>> 0`. Swap index `i` with `floor((x / 4294967296) × (i + 1))`. Exclude occupied cells and cells outside the final wall position. For barriers, choose an interior cell clear of the player, other barriers and ghost starts.
3. For diamonds and powers, skip the previous diamond cell, cells within 72 units of the player and cells within 48 units of any ghost's path over the next 30 ticks. Include upcoming activations and loop resets. Use the same discontinuity rule as collision detection.
4. Check a direct approach at full speed as a placement heuristic. This check omits ice and wind. Test a short route using diagonal movement then the remaining axis, and the reverse order. Stop at pickup range. Reject the candidate if both routes hit a ghost or barrier. All paths are known far enough ahead because even crossing the entire arena takes less than ten seconds.
5. Take the first eligible cell. If none qualifies, wait 15 ticks for diamonds or 30 ticks for powers and retry with a new deterministic shuffle. A safe opportunity at spawn can become risky if the player waits.

**Test fixture** · Seed `12345` starts with its first two diamonds at (336, 552) and (336, 408). Prefer nearby cells within 180 units for these two and for replacements. The seed fixes the candidate order. Different routes and pickup times can produce different later placements because safety depends on each player's ghosts.

## Make the loss worth sharing

### Replay the mistake

Freeze on contact and outline the culprit. Show **Try again** immediately. **Watch last 5 s** plays the final stretch with the player's trail solid and the culprit's trail dashed. Dim the other paths without hiding them. At contact, mark the intersection and label both times, for example “Now 47.40 s” and “You at 25.70 s”. Let the player stop, replay, retry or share without waiting for an animation.

Keep the last 300 steps plus their starting frame in a memory ring. Capture positions, track IDs, discontinuities, warnings, diamonds, powers, effect timers, barriers, score and the final contact. Copy the values needed for playback before recycling an old track. Playback is read-only. It cannot award points, update records or advance randomness. Discard it on retry or exit. Video recording and uploads are out of scope.

### Challenge a friend

1. Generate a portrait PNG locally, with a 1080 × 1920 layout for stories. Show the game name, a cropped view of the near miss or collision with both paths visible, survival time, ghost count, points, challenge ID and readable game URL. Keep the main result and game title inside the central square for cropped previews. Include the full clickable URL in the accompanying text.
2. Offer a player-triggered **Share** action. Prepare the image before the click, use native file sharing where available and fall back to text and URL. Always offer **Copy challenge** and **Download image**. On cancellation return to results. If clipboard access fails, show selectable text. No automatic posting or permissions on load.
3. Open the link straight into the same version and seed with a target above **Play**. A recipient creates their own ghosts. They can keep retrying the same challenge or send back their own result. A link never contains the sender's movement history.

Example message for the result above, using an illustrative host.

> I lost to myself at 47.40 seconds. Four ghosts, 690 points. Can you last longer?
>
> `https://games.example/games/escape-your-past/?v=4&seed=12345&t=2844&n=69`

| Field | Meaning and validation |
| --- | --- |
| `v` | Rules version. Accept `4` for comparisons. Keep valid seeds from `1`, `2` and `3` and omit old targets. If unsupported, offer a fresh run. |
| `seed` | Decimal integer from 0 through 4294967295. With no challenge parameters, generate a local random seed. |
| `t`, `n` | Optional pair of completed ticks and diamond count. Accept safe decimal integers with `t >= 600` and `0 <= n <= t`. Compute points as `10 × n` only if safe. These are unverified friend targets. |

Build links from the canonical path and an allowlist of fields. Reject duplicate fields, signs, fractions and malformed numbers. For bad version or seed data offer a fresh start. For a missing or invalid target pair keep the valid seed and omit the target. Never import a target as a local record. Remove the old target when starting a new arena. Bump the version for changes to timing, movement, placement, collision, scoring or other rules that change results.

**Later daily mode** · Use the UTC date as a decimal `YYYYMMDD` seed, fixed at start. Keep attempts unlimited. Show the date and best result for that day. A run crossing midnight finishes on its original seed. A shared link keeps that seed even after the date changes. No account or scheduled job is needed.

### Test three sharing hooks

| Hook | What to show in the first five seconds |
| --- | --- |
| “I lost to myself.” | A last-second turn, collision and the earlier timestamp on the ghost. |
| “Would you take this diamond?” | A tempting pickup between two crossing paths, followed by the outcome. |
| “Can you beat 47.40 seconds?” | Four ghosts crossing the same arena and a real result with a challenge link. Substitute the actual time and count. |

Use original art and sounds. Judge success by whether recipients understand the clip and start a run. A share tap only indicates intent.

## Presentation and implementation

**Visual hierarchy** · Use a dark grid, an emoji player, purple ghosts with a stitched eye and a fang, mint diamonds and horned blocks. Draw dashed warnings before a ghost appears. Show the power icons and timers outside the grid. Keep the arena still and fully visible. Never use colour alone to signal danger.

**Layout** · Keep survival time, points, active ghosts out of six and the next loop countdown above the arena or beside it in short landscape views. Keep Pause and Mute outside the drag area. Use real HTML buttons, visible keyboard focus, large tap targets and a text result. Keep retry focused on results. Honour reduced motion by replacing pulses and decorative trails with static markers and skipping automatic motion in the tutorial. Retain timing cues and the optional replay.

**Audio** · Enable sound on the first play interaction unless the player has muted it. Use a pickup chime, a power arpeggio, a warning beat and a soft near-miss cue. On capture, play a ghost swoop followed by three descending chuckles. Replay stays silent. A denied or unavailable audio context must leave play usable.

| Area under `src/games/escape-your-past/` | Implementation responsibility |
| --- | --- |
| `simulation.ts`, `tracks.ts` | Pure movement and collision, fixed steps, track lifecycle, scoring and death reason. |
| `boards.ts`, `art.ts`, `draw.ts` | Themes, hazard timing, steering, tunnel selection, scenery and transitions. |
| `placement.ts`, `challenge.ts` | Seeded generator, safe placement, link parsing, versioning and comparisons. |
| `input.ts`, `scene.ts` | Keyboard and joystick adapters, Phaser 3 scene, drawing, effects, resize and audio. Use one simulation clock. Keep any Arcade Physics helpers subordinate to the tested rules. |
| `replay.ts`, `share.ts` | Bounded snapshot buffer, replay controls, local Canvas image export and share fallbacks. |
| `index.tsx`, `storage.ts` | Ready, playing, paused, results and replay screens, settings, records, navigation and cleanup. |

Use TypeScript and Vite with the existing React setup. Load Phaser only for this game. Keep React updates out of the physics loop. Use a monotonic clock with a fixed-step accumulator and interpolation only for display. If a foreground frame gap exceeds 250 ms, advance a single tick and discard the stall. Keep the run active. Preserve logical coordinates through resize and rotation.

Store best survival with its points, best points and settings under `escape-your-past:v4:` keys in localStorage. Preserve a previous mute preference. Use `escape-your-past:profile` for the emoji and optional username of up to 16 characters. Share the emoji on the image and keep the name local. Validate reads and fall back to memory if writes fail. Reset only this game's records after confirmation. Keep recordings in memory. Never read Fake Expert's room keys or send gameplay data to its Worker.

**Performance targets** · Aim for 60 FPS on capable devices and stable 30 FPS on lower-end phones. Measure at six ghosts with audio on. Use typed position arrays, reuse buffers, cap pixel ratio at 2 and shorten decorative trails before sacrificing input responsiveness. Aim for under 1 MB compressed for first play, report the measured cost of the engine and defer optional audio and sharing code. Keep the hub's initial download independent of this budget.

## Acceptance tests

Use the repository's Node test runner for pure rules in `tests/unit/` and browser scenarios in `tests/integration/`. Test on desktop Chrome, Firefox and Safari plus mobile Safari and Chrome. Use real touch hardware for the final control check.

| Scenario | Pass condition |
| --- | --- |
| Opening and first loop | No lethal ghost at ticks 539, 540 or 599. Warning starts at 540. An idle player dies at tick 600. A player who moved clear survives. |
| Replay fidelity | Ghosts follow every recorded turn, slowing as new ghosts arrive. A player standing between the previous endpoint and the restart survives the jump. No line crosses the gap. |
| Powers and barriers | Invisibility protects for 300 ticks. Diamond Rush adds three slots for 480 ticks. Players slide along barriers. Replay retains the grid from each tick. |
| Crossing | Replay the version 4 seed 1 input sequence in the browser test. Reach 100 diamonds, enter Crush Club with 1,000 points and stay in play through an 800 ms frame stall. |
| Long run | At the highest difficulty, retain up to six ghost tracks. Replay still shows a recently retired path. Memory stays bounded. |
| Collision | Exact tangency kills. A visible gap survives. Contact between samples counts. Simultaneous pickup and death give no points. Only one result is saved. |
| Placement | Seed 12345 matches the fixture. Simulate many seeds and routes. Reject unsafe cells, wait on exhaustion and resume when a safe route exists. Identical tick inputs reproduce the same result at 30 and 60 render FPS. |
| Device interruptions | Diagonals are normalized, release stops motion and a cancelled touch never sticks. Hiding the page or rotating the device cannot advance hidden time or change the arena. |
| Replay and retry | The example result identifies the 25.70 s turn. Watching twice leaves scores unchanged. Retry resets ghosts, pickups and the clock without loading the page. |
| Sharing and saves | A valid link opens on a second device. Test a tie, invalid target, unsupported version, unavailable sharing, denied storage and reset. No unrelated browser data changes. |
| Hub integration | A direct URL and refresh work. Returning to the hub stops audio, timers, input and animation. Playing and retrying make zero game API or WebSocket requests. |

### Playtest before starting Perfect Cut

Observe 10–20 volunteers without explaining the ghosts. Ask “What caught you?” and “What would you do differently?” Record whether they recognize their own path, voluntarily retry, deliberately change a route and understand the result. Have several pairs send a real challenge and watch the recipient open it.

Proposed decision thresholds are at least 80% explaining the ghost after one run, at least half retrying unprompted, and no recurring unfair spawn, invisible collision or blocked mobile control. If players misread deaths, tune previews and contact feedback first. If they avoid every diamond, test the reward and placement. Change one variable per trial.

Keep playtest counts manually at first. If analytics is introduced later, disclose it and count starts, finishes, retries, share taps and challenge starts separately. Avoid collecting input traces or personal identifiers.

**Retire this temporary brief** after shipping by moving the final rules, supported link versions, tuning values and known limitations into the maintained game documentation and executable tests. Update the hub's link before removing this file.
