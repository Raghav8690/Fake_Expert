# Fake Expert implementation phases

The private-room mode follows the live clue and elimination rules in the README. Room creation, authenticated sockets, timed writing, live drafts, chat, locked voting and spectators run in local Wrangler emulation. The earlier answer-and-guess loop remains available in solo practice. Hosted capacity and release checks are pending.

Use the [essential improvements guide](Fake_Expert_Essential_Improvements.md) for gameplay and the [original game design](Fake_Expert_Game_Design.md) for architecture, privacy and lifecycle. The local prototype runs the revised rules. Human playtesting and private multiplayer are next.

## 1. Play a local mock match

Scaffold React, Vite and TypeScript. Document the install, development, build and test commands. Use deterministic fixtures to connect home, join, lobby, role, answer, discussion, vote, guess, reveal and results screens. Include reconnect and the Real Expert’s neutral waiting screen.

**Exit check.** Walk through a full round as each role on a phone-sized viewport. Verify that answers appear together and that results explain each score change.

**Playtest gate.** Use the 30 authored topic-question pairs in `worker/content/topics.json` for five observed sessions with groups of 4?8. Record confusing clues, unfinished answers, score comprehension and voluntary rematches. Tune one variable at a time.

## 2. Connect a private lobby

Configure Worker routing, static assets and one SQLite-backed Durable Object per room. Implement six-character invite codes, anonymous sessions, authenticated WebSockets, readiness, host settings and lobby removal. Lock settings and roster at start (§§4.1, 10–11).

**Exit check.** Start with four ready clients. Reject a ninth player while allowing other rooms to operate independently. Check an unready roster, duplicate nickname, full room, code collision, unauthorized start and late join. Refresh a tab and recover the same player slot.

## 3. Run and recover the round clock

Implement the server phase sequence, nonrepeating compatible topics and private role assignment. Persist absolute deadlines and accepted actions before acknowledgement. Schedule one alarm for the earliest phase, reconnect or cleanup deadline. Restore per-player snapshots on wake.

**Exit check.** Verify exactly one fake for each room size from four to eight. Prefer less frequent fakes and avoid consecutive assignments. Check protocol version compatibility. Inspect host and fake payloads for early disclosures. Simulate hibernation, a retried alarm, replacement sockets and host transfer. Verify the next phase gets its full duration after downtime (§§10–11).

## 4. Complete an authoritative match

Wire simultaneous answers, bounded discussion, secret ballots, fixed-duration private guesses and reveal to the server. Implement cutoff ties, abstentions, alias matching and exactly-once scoring. Finish round resets, joint winners, rematch and early match termination.

**Exit check.** Reproduce the Wi-Fi round in §6. Exercise multiple fakes, missing answers, duplicate actions and disconnects. Verify scores survive reconnect, cancelled rounds award zero new points and rematch starts fresh.

## 5. Finish content and player experience

Author 120–200 server-only topics and 10–20 compatible question templates. Complete mobile layouts, keyboard navigation, focus, contrast, reduced motion, local mute, conduct and privacy text. Surface distinct join, connection and capacity errors.

**Exit check.** Validate topic references and category capacity. Playtest with 4–8 people. Check desktop and mobile browsers from §15, including refresh and background-tab recovery. Inspect the client build for topic-pack leakage.

## 6. Verify capacity and release

Run §15’s security and recovery cases, including malformed events, cross-origin upgrades, repeated submissions and expired-room deletion. Load-test full matches locally with 15 clients, then 100 and 200 across 10–20 rooms. Record p95 accepted-event latency against the 500 ms regional target, errors, disconnects, writes, requests and Durable Object duration.

**Release check.** Verify current Free limits, quota headroom and idle hibernation. Build and deploy to the verified Free account, then smoke-test a private match. Keep production load tests short and explicitly authorized. Report measured capacity and outstanding limits in the README.
