# Escape Your Past

**P0 · Temporary build brief** · Solo arcade game for mobile and desktop · [Hub plan](game_hub_architecture.md) · [Original concept](viral_solo_web_games%20%281%29.md#2-escape-your-past)

> Collect the diamonds. Every ten seconds, a ghost repeats your last ten seconds. Touch one and you're out.

**The moment to build around** is recognizing a mistake twice. You double back for a diamond, barely squeeze through a gap and feel clever. Ten seconds later, that same double-back cuts off your escape. The result screen shows exactly when you made the turn. On the next attempt, you already have a better plan.

The ten-second recording, looping ghosts, six-ghost starting cap, pickups, mobile controls and seeded challenges come from the shortlist. The balance values, scoring, visual cues and timing details below are proposed v1 defaults. Tune them in playtests before publishing the first challenge version.

## What ships

| Stage | Build | Move on when |
| --- | --- | --- |
| Playable prototype | One open square arena, movement, one diamond, recording, warnings, looping ghosts, death and instant retry. Use simple shapes. | A first-time player recognizes their own route and tries to change it on the next run. |
| First public release | Add touch and keyboard parity, pause, audio controls, local records, a five-second replay, result card, challenge link and hub entry. | A friend can open a shared link on another device, play, compare and challenge back. |
| After validation | Daily UTC challenge, optional clip export and richer effects. | The base game earns repeat play and people understand the challenge. |

Keep one ruleset and one arena. Defer accounts, live multiplayer, power-ups, upgrades, extra maps, public rankings and server-side replay storage. The game has no required backend.

## The first minute

| Run clock | What the player sees | What they learn |
| --- | --- | --- |
| Before start | A stationary player, one diamond and a tiny looping example of a turn followed by its ghost. **Play** or move to start. | Movement is the only skill needed. |
| 0–9 s | A bright player leaves a short trail. Each pickup chimes and shows **+10**. A ring fills around the ghost timer. | Try a detour for points or save space for later. |
| 9–10 s | A dashed outline at the original start previews the first turn. “Your first ghost starts here.” | They have one second to clear that spot. |
| 10–20 s | Ghost 1 repeats the opening path. The countdown resets. | A ghost follows the past even if the player changes direction. |
| 20–60 s | Every ten seconds the older paths restart and another joins. New start markers appear one second before each reset. | Keeping one side clear buys room. Criss-crossing the centre makes shortcuts dangerous. |
| 60 s onward | Six paths are live. At 70 s the oldest disappears as the seventh arrives. | The arena stays playable. A route can be reclaimed once its ghost retires. |

**The fun comes from choices.** A tight lap leaves space elsewhere but puts the next starting point close by. A wide sweep earns a distant diamond but can close a whole lane later. At six ghosts show “Six ghosts. All my fault.” once, outside the arena.

**Near miss** · When a live ghost passes within 6 units of the player's edge and separates without contact, highlight the player's rim and play a soft sound. Trigger once when the gap widens past 6 units, with a one-second cooldown across all ghosts. Ignore loop jumps and retiring ghosts. Near misses never change points, collision radius or speed.

## Rules and controls

| Setting | v1 value |
| --- | --- |
| Playfield | 600 × 600 logical units, origin at top left, positive y down. Start at (300, 300). Scale uniformly to fit. |
| Player | Solid disc, radius 12, speed 180 units per second or 3 per tick. No momentum. Clamp its centre to [12, 588] on each axis. Walls are safe. |
| Ghost | Outlined disc, radius 12. Repeats the exact recorded positions at original speed. Only the active disc hurts. |
| Diamond | One at a time, pickup radius 8. Each pickup adds 10 points and spawns the next eligible diamond. |
| Clock | 60 simulation ticks per second. One recording is 600 ticks. Warning lasts 60 ticks. Cap at six active ghosts. |
| Run end | First contact with a live ghost. One life, no time limit. Trails, warning markers and ghost-to-ghost contact are harmless. |

- **Keyboard** · WASD or arrow keys. Opposite directions cancel. Normalize diagonals to prevent a speed advantage. Escape or P pauses. Enter activates the focused action. R retries from results.
- **Touch and pointer** · Drag a floating joystick in a control strip below the arena, beside it in landscape. A 48 CSS pixel drag gives full speed. Inside 8 pixels stop, then scale linearly. Capture one pointer and ignore extra fingers for movement. Release, cancellation or lost capture returns to neutral.
- **Start and restart** · Play, a movement key or a joystick deflection starts the clock. Retry clears the previous input and immediately arms the same seed with the opening diamond visible. The next movement starts the run. New arena draws a fresh seed. No page reload, account prompt or forced replay.
- **Pause and leave** · Freeze the clock, recordings, score, sound and replay when paused, hidden or unfocused. Clear held input. Resume explicitly with a short visible countdown outside game time. Offer Resume, Restart and All games. An abandoned run earns no record. Reload returns to the ready screen for the URL's challenge.

### Results and personal bests

The challenge is **survive longer**. Compare completed ticks first, then diamond points for an exact time tie. Equal results are a draw. Store and compare integers. Display seconds to two decimal places using `floor(ticks × 100 / 60) / 100` with trailing zeros. Points come only from diamonds. Display an independent best points total so a daring short run has a reward too.

Example result after 2,844 completed ticks and nine diamonds, with the fatal ghost replaying the 20–30 s recording.

```text
I lost to myself.
47.40 s survived       4 ghosts       90 points
Caught by the turn I made at 27.40 s.

[Try again]    [Watch last 5 s]    [Challenge a friend]
New arena                            All games
```

Show the player's previous best, any new record and the comparison with a friend's target if one exists. Tie the line to the actual recorded tick. Never use a random reason for a loss.

## Simulation contract

Keep a pure TypeScript simulation independent of the canvas. Let `t` be the count of completed safe ticks. The next step spans `t` to `t + 1`. Initialize the run with position sample zero. At the start of each step do the following in order.

1. **Rotate tracks.** When `t > 0` and `t % 600 == 0`, retire the oldest track if six are live, promote the completed track and start a new recording at the current position. Each track stores 601 positions including both endpoints. Consecutive recordings share one boundary sample.
2. **Place ghosts.** For `k = t % 600`, a live track moves from sample `k` to `k + 1`. At a loop boundary it jumps to sample zero. Never sweep, draw a trail or interpolate across that jump. During ticks 540–599 of each interval, preview the start and first second of the incoming and returning tracks. Omit the retiring track's preview. The active bodies stay dangerous during previews.
3. **Move and test.** Sample input once, compute the proposed player segment and check contact against moving ghosts. For each ghost, find the closest approach of the two centres over the step using relative linear motion. A distance of 24 or less is lethal, including tangency and overlap at activation. Freeze the replay at earliest contact. Break simultaneous ghost ties by oldest recording.
4. **Resolve once.** Death takes priority over any pickup on the same tick. On death, keep `t` safe ticks, save the result once and stop. The killer's source tick is `trackStartTick + k`. Otherwise collect at most one diamond if its centre is within 20 units of the player segment. Append the new player sample, increment `t`, then place a replacement if needed.

At 10.00 s the first ghost starts at the player's original position. Standing still from the start loses at exactly 10.00 s, after the visible warning. At 70.00 s the six live recordings start at 10, 20, 30, 40, 50 and 60 s. Ghosts never carry over between attempts.

### Safe, repeatable diamond placement

Use a deterministic sequence so a friend faces the same opening. Keep cosmetic randomness separate.

1. Number 64 cells in row-major order from 0. Cell `i` has centre `(48 + 72 × (i % 8), 48 + 72 × floor(i / 8))`. Initialize an unsigned 32-bit state `x` from the seed once per run.
2. For each new diamond, start with cells 0–63 and shuffle from index 63 down to 1. Before each swap update `x = (Math.imul(1664525, x) + 1013904223) >>> 0`. Swap index `i` with `floor((x / 4294967296) × (i + 1))`. Scan the resulting list from the front.
3. Skip the previous cell, cells within 72 units of the player and cells within 48 units of any ghost's path over the next 30 ticks. Include upcoming activations and loop resets. Use the same discontinuity rule as collision detection.
4. Require one clear direct approach at full speed. Test a short route using diagonal movement then the remaining axis, and the reverse order. Stop at pickup range. Reject the candidate if both routes hit a ghost. All paths are known far enough ahead because even crossing the entire arena takes less than ten seconds.
5. Take the first eligible cell. If none qualifies, wait 30 ticks and retry the same list. Never place an unsafe fallback or block movement. A safe opportunity at spawn can become risky if the player waits.

**Test fixture** · Seed `12345` starts with cell 44 at (336, 408). The seed fixes the candidate order. Different routes and pickup times can produce different later placements because safety depends on each player's ghosts.

## Make the loss worth sharing

### Replay the mistake

Freeze on contact and outline the culprit. Show **Try again** immediately. **Watch last 5 s** plays the final stretch with the player's trail solid and the culprit's trail dashed. Dim the other paths without hiding them. At contact, mark the intersection and label both times, for example “Now 47.40 s” and “You at 27.40 s”. Let the player stop, replay, retry or share without waiting for an animation.

Keep the last 300 steps plus their starting frame in a memory ring. Capture positions, track IDs, discontinuities, warnings, diamond location, score and the final contact. Copy the values needed for playback before recycling an old track. Playback is read-only. It cannot award points, update records or advance randomness. Discard it on retry or exit. Video recording and uploads are outside v1.

### Challenge a friend

1. Generate a portrait PNG locally, with a 1080 × 1920 layout for stories. Show the game name, a cropped view of the near miss or collision with both paths visible, survival time, ghost count, points, challenge ID and readable game URL. Keep the main result and game title inside the central square for cropped previews. Include the full clickable URL in the accompanying text.
2. Offer a player-triggered **Share** action. Prepare the image before the click, use native file sharing where available and fall back to text and URL. Always offer **Copy challenge** and **Download image**. On cancellation return to results. If clipboard access fails, show selectable text. No automatic posting or permissions on load.
3. Open the link straight into the same version and seed with a target above **Play**. A recipient creates their own ghosts. They can keep retrying the same challenge or send back their own result. A link never contains the sender's movement history.

Example message for the result above, using an illustrative host.

> I lost to myself at 47.40 seconds. Four ghosts, 90 points. Can you last longer?
>
> `https://games.example/games/escape-your-past/?v=1&seed=12345&t=2844&n=9`

| Field | Meaning and validation |
| --- | --- |
| `v` | Rules version. Accept `1`. If unsupported, explain that the rules changed and offer a new run without a comparison. |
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

**Visual hierarchy** · Use a dark uncluttered floor. Give the player a solid bright disc with a direction notch, live ghosts hollow rings with a distinct inner mark, previews dashed outlines and diamonds a gold four-point shape. Align visible contact edges with the collision circles. Keep the player's centre visible through overlaps. The arena stays still and fully visible. Short trails fade quickly. Never use colour alone to signal danger.

**Layout** · Keep survival time, points, active ghosts out of six and the next loop countdown above the arena. Put Pause and Mute within reach and away from the joystick. Use real HTML buttons, visible keyboard focus, large tap targets and a text result. Keep retry focused on results. Honour reduced motion by replacing pulses and decorative trails with static markers and skipping automatic motion in the tutorial. Retain timing cues and the optional replay.

**Audio** · Start muted. After opt-in, use a short pickup chime, a distinct warning beat, a soft near-miss cue and a brief reversed version of the pickup sound on death. Pair every cue with a visible change. A denied or unavailable audio context must leave play usable.

| Area under `src/games/escape-your-past/` | Implementation responsibility |
| --- | --- |
| `simulation.ts`, `tracks.ts` | Pure movement and collision, fixed steps, track lifecycle, scoring and death reason. |
| `placement.ts`, `challenge.ts` | Seeded generator, safe placement, link parsing, versioning and comparisons. |
| `input.ts`, `scene.ts` | Keyboard and joystick adapters, Phaser 3 scene, drawing, effects, resize and audio. Use one simulation clock. Keep any Arcade Physics helpers subordinate to the tested rules. |
| `replay.ts`, `share.ts` | Bounded snapshot buffer, replay controls, local Canvas image export and share fallbacks. |
| `index.tsx`, `storage.ts` | Ready, playing, paused, results and replay screens, settings, records, navigation and cleanup. |

Use TypeScript and Vite with the existing React setup. Load Phaser only for this game. Keep React updates out of the physics loop. Use a monotonic clock with a fixed-step accumulator and interpolation only for display. If a visible frame gap exceeds 250 ms, pause and clear accumulated time so a stalled device cannot skip a warning. Preserve logical coordinates through resize and rotation.

Store best survival with its points, best points and settings under `escape-your-past:v1:` keys in localStorage. Validate reads, recover from corrupt values and fall back to memory if writes fail. Reset only this game's records after confirmation. Keep recordings in memory. Never read Fake Expert's room keys or send gameplay data to its Worker.

**Performance targets** · Aim for 60 FPS on capable devices and stable 30 FPS on lower-end phones. Measure at six ghosts with audio on. Use typed position arrays, reuse buffers, cap pixel ratio at 2 and shorten decorative trails before sacrificing input responsiveness. Aim for under 1 MB compressed for first play, report the measured cost of the engine and defer optional audio and sharing code. Keep the hub's initial download independent of this budget.

## Acceptance tests

Use the repository's Node test runner for pure rules in `tests/unit/` and browser scenarios in `tests/integration/`. Test on desktop Chrome, Firefox and Safari plus mobile Safari and Chrome. Use real touch hardware for the final control check.

| Scenario | Pass condition |
| --- | --- |
| Opening and first loop | No lethal ghost at ticks 539, 540 or 599. Warning starts at 540. An idle player dies at tick 600. A player who moved clear survives. |
| Replay fidelity | A recorded right-angle turn plays back at the same ticks. A player standing between the previous endpoint and the restart survives the jump. No line crosses the gap. |
| Long run | At tick 3,600 six ghosts exist. At 4,200 the first has retired and six remain. Replay still shows a recently retired path. Memory stays bounded. |
| Collision | Exact tangency kills. A visible gap survives. Contact between samples counts. Simultaneous pickup and death give no points. Only one result is saved. |
| Placement | Seed 12345 matches the fixture. Simulate many seeds and routes. Reject unsafe cells, wait on exhaustion and resume when a safe route exists. Identical tick inputs reproduce the same result at 30 and 60 render FPS. |
| Device interruptions | Diagonals are normalized, release stops motion and a cancelled touch never sticks. Hiding the page or rotating the device cannot advance hidden time or change the arena. |
| Replay and retry | The example result identifies the 27.40 s turn. Watching twice leaves scores unchanged. Retry resets ghosts, pickups and the clock without loading the page. |
| Sharing and saves | A valid link opens on a second device. Test a tie, invalid target, unsupported version, unavailable sharing, denied storage and reset. No unrelated browser data changes. |
| Hub integration | A direct URL and refresh work. Returning to the hub stops audio, timers, input and animation. Playing and retrying make zero game API or WebSocket requests. |

### Playtest before starting Perfect Cut

Observe 10–20 volunteers without explaining the ghosts. Ask “What caught you?” and “What would you do differently?” Record whether they recognize their own path, voluntarily retry, deliberately change a route and understand the result. Have several pairs send a real challenge and watch the recipient open it.

Proposed decision thresholds are at least 80% explaining the ghost after one run, at least half retrying unprompted, and no recurring unfair spawn, invisible collision or blocked mobile control. If players misread deaths, tune previews and contact feedback first. If they avoid every diamond, test the reward and placement. Change one variable per trial.

Keep playtest counts manually at first. If analytics is introduced later, disclose it and count starts, finishes, retries, share taps and challenge starts separately. Avoid collecting input traces or personal identifiers.

**Retire this temporary brief** after shipping by moving the final rules, supported link versions, tuning values and known limitations into the maintained game documentation and executable tests. Update the hub's link before removing this file.
