# Fake Expert — Game Design & Development Guide

**Tagline:** Pretend you know. Convince everyone. Don't get caught.

Version 1.0 | Browser multiplayer party game | Hosting budget: ₹0/month | Target: 12–15 concurrent users normally, occasional 100–200 across rooms.

## 1. Concept and objective

Fake Expert is a social deduction and bluffing game. Everyone in a room receives the same secret topic except one or more randomly selected Fake Experts. Real Experts must identify the impostors without giving away the topic. Fake Experts must improvise convincing answers, infer the topic and avoid detection. No actual subject expertise is required: funny, plausible answers are the point. The comedy comes from confident nonsense, suspiciously vague answers, unexpected accusations and the final reveal.

Players open a link, choose a nickname and avatar, join a room and play in real time. No installation, account, payment or AI service is necessary. The default experience is text-based; friends can optionally speak using their own external voice call, but the game does not require one.

## 2. Player count and default settings

| Setting | Default | Options |
|---|---|---|
| Players per room | 4–12 | Minimum 4, maximum 20 |
| Fake Experts | 1 for 4–8; 2 for 9–15; 3 for 16–20 | Auto only in MVP |
| Rounds per match | 5 | 3, 5, 7 |
| Answer phase | 30 seconds | 20, 30, 45 |
| Discussion | 35 seconds | 20, 35, 60 |
| Voting | 20 seconds | Fixed |
| Final guess | 20 seconds | Fixed |
| Language | English | Hindi/Hinglish packs optional |
| Room type | Private | Public discovery optional later |

Expect roughly 2–3 minutes per round and 10–15 minutes per five-round match. All 100–200 users need not be in the same room. A 20-player room is a hard limit to keep discussion readable. Settings are locked when a match begins.

## 3. Roles and information visibility

- **Real Expert:** sees exact topic, category, public question and personal role. Answers naturally without saying the topic directly. Tries to identify every fake.
- **Fake Expert:** sees category, public question and their role, but not the topic. Must bluff. Multiple fakes do not know each other's identities, preventing coordinated voting and preserving individual uncertainty.
- **Host:** ordinary player with lobby management permissions; receives no extra secret information. May configure settings, start the match and remove disruptive users in the lobby. The server controls game results.
- **Spectator:** optional later; sees public information only, never answers, votes or learns secrets before reveal.

All players see the same category, question, public answers, phase countdown and player names. Individual votes stay hidden until reveal. Role assignments are sent privately by the server, never included in shared state or downloadable client assets.

## 4. Complete gameplay loop

### 4.1 Lobby

1. Create a room or join with a six-character case-insensitive room code/invite link.
2. Enter nickname (2–20 characters), choose an emoji avatar and mark ready.
3. Host selects category, rounds and timing. Start is available only with at least four connected ready players; unready players must ready up or leave before starting.
4. Server locks the roster and settings. Players cannot join an ongoing match except to reconnect; new users can wait for the next match if waiting mode is implemented.

### 4.2 Phase A — Secret role reveal (8 seconds)

Server selects a topic, a compatible question and random fake roles. Topic is never repeated within the match. Each player's private card displays their role. Real Experts see the topic; fakes see a message such as “You have no idea what everyone is talking about. Act confident!”

### 4.3 Phase B — Bluff answers (30 seconds)

Everyone answers the same broad question simultaneously, in 1–180 characters. Players may edit their draft locally, then submit once; submission is final. The UI shows how many players have submitted but not their text. When all eligible players submit or the timer expires, answers appear together in randomized order, with author names. Missing answers display “No answer” and grant no special advantage. No live answer updates or typing broadcasts.

Example: category Technology, topic Wi-Fi, question “When does this cause the most frustration?” The question must be answerable without mentioning the exact topic.

### 4.4 Phase C — Interrogation (35 seconds)

Players inspect the answers and use a shared text discussion to challenge each other. A player can defend themselves, ask why somebody answered strangely, or accuse someone. Limit to six messages per player per discussion, 180 characters each, and at least two seconds between messages. Emoji reactions are optional, rate-limited and non-scoring. No private messages. Do not explicitly state or spell out the secret topic, share screenshots, or coordinate outside the game. Server may reject exact normalized topic/alias mentions in answers and chat with a generic error (apply the same error to all roles; this can leak information through probing, so limit attempts and prefer social enforcement for MVP). MVP uses social enforcement, not secret-aware rejection.

### 4.5 Phase D — Secret voting (20 seconds)

Every eligible player selects up to K distinct suspects, where K is the number of fakes, displayed publicly. Self-votes are forbidden. A vote can be locked once; no live counts by suspect. An empty selection or expired timer means abstain. Fakes may vote too. The K highest positive vote totals identify the caught suspects. If a tie crosses the final selection boundary, tied players competing for those remaining slots are not caught; no random elimination or runoff. Fewer than K positive totals means fewer suspects caught. No player is removed from future rounds.

### 4.6 Phase E — Last chance guess (20 seconds)

Before results are revealed, every eligible Fake Expert gets one private guess of the secret topic. Real Experts see a neutral waiting screen. Do not reveal who was caught until guesses close. Normalize guesses using Unicode normalization, case-folding, whitespace and punctuation handling; accept exact topic or curated aliases only. No fuzzy AI grading. Do not provide correctness feedback until reveal. For fairness the room remains silent during this phase.

### 4.7 Phase F — Grand reveal (12 seconds)

Show topic, all roles, submitted guesses, vote totals, caught suspects, individual scoring and leaderboard. Use playful messages: “Certified Yapper”, “Professional Bluffer”, “Caught in 4K”. All players can see why scores changed. Reveal can be skipped early only when all connected players acknowledge it.

### 4.8 Next round and match end

Reset all round-specific answers, chats, votes and guesses. Reassign roles independently while avoiding excessive repeats where possible using a server-side shuffled role allocation with least-recently-used preference and randomized ties; never promise everyone a fake role in short matches. Keep allocation history private until match end. After configured rounds, show final leaderboard, joint winners on equal points, funniest-answer highlights if implemented, and rematch/leave buttons. Rematch resets scores and uses a fresh topic pool. No permanent account or ranking required.

## 5. Scoring (server authoritative)

| Role | Achievement | Points |
|---|---|---:|
| Real Expert | Each actual fake personally voted for | +100 |
| Real Expert | Each real expert personally voted for | -25 |
| Real Expert | All fake experts collectively caught | +50 |
| Fake Expert | Personally not caught | +100 |
| Fake Expert | Correct final topic guess | +100 |

Round scores are floored at zero. Abstaining real experts earn no personal voting points or team bonus. Players who submit no answer receive zero round points regardless of role. Disconnected players may still earn points for valid actions they already completed; otherwise normal rules apply. Fakes never earn real-expert voting bonuses. Do not award points for raw chat volume. Scores are calculated exactly once per round; team bonus applies only to real experts who submitted an answer and a non-empty ballot. Caught fakes may still earn guessing points. Leaderboard sorts by total score; ties share placement. These values are proposed starting defaults, to be tuned after playtesting; larger rooms offer more possible expert voting points, so compare scores only within a match.

## 6. Example round

Eight players join; one is fake. Category: Technology. Secret topic: Wi-Fi. Question: “When does this cause the most frustration?”

| Player | Answer |
|---|---|
| A | When it disappears during an important meeting. |
| B | When the signal is strong but nothing loads. |
| C | When everyone in the house uses it at once. |
| D (fake) | When the battery runs out and I have to charge it. |
| E | When I move to another room. |
| F | When restarting everything still does not help. |
| G | When it stops working right before a submission. |
| H | When guests ask for access. |

Players question D about the battery. D tries to explain that they meant the router's backup battery. Voting totals: D=5, A=2, B=1. D is caught but guesses “Wi-Fi” correctly. D earns 100 points; real experts who voted D earn 150 each; real experts who voted incorrectly earn 25 each (team bonus minus wrong-vote penalty). This illustrates why even a caught fake has a reason to keep playing.

## 7. Topic and question content

Use original hand-written JSON packs shipped with the server. No LLM, search API or external database is needed. Start with 120–200 topics across categories, 10–20 broad question templates, and curated compatibility tags. Avoid niche technical jargon, private personal information, discriminatory prompts and questions that reveal the answer outright. Select category randomly unless the host chooses one. Reject a category setting if there are fewer unused topics than rounds.

| Category | Example topics |
|---|---|
| Food | Maggi, pizza, pani puri, ice cream, chai |
| College | Attendance, viva, assignment, canteen, group project |
| Technology | Wi-Fi, password, charger, Bluetooth, autocorrect |
| Everyday life | Alarm clock, umbrella, elevator, traffic jam, washing machine |
| Entertainment | Karaoke, movie trailer, popcorn, dance challenge, video games |
| Travel | Train, airport, hotel, suitcase, road trip |
| Indian life | Auto-rickshaw, monsoon, wedding buffet, cricket match, local train |
| Animals | Cat, elephant, parrot, penguin, mosquito |

Question templates: “What is the most annoying thing about it?”, “Describe a situation where it would be useful”, “What is a common mistake people make with it?”, “What would be the worst possible time to encounter it?”, “How would you explain its appeal without naming it?”, “What is one thing you would change about it?” Use curated compatibility rather than blindly combining questions and topics.

```json
{
  "id": "tech_wifi",
  "category": "Technology",
  "label": "Wi-Fi",
  "aliases": ["wifi", "wireless internet", "wi fi"],
  "difficulty": "easy",
  "questionIds": ["frustration", "useful_situation", "common_mistake"]
}
```

Keep topic files server-only. Custom topic submissions, if added, should be collected privately and only used in rounds where the submitter is guaranteed to be a real expert or sits out; otherwise a fake may already know the answer. Do not include custom topics in MVP.

## 8. UI and user experience

Visual direction: colorful, expressive, playful detective/comedy theme. Use emoji, CSS animations and locally bundled SVG icons. No paid artwork, fonts or audio. Design mobile first; keyboard navigation, readable contrast, visible focus and reduced motion support are required.

| Screen | Essential elements |
|---|---|
| Home | Play, create room, join room, how to play, privacy/rules |
| Join | Nickname, avatar, room code, errors |
| Lobby | Invite copy, player cards, ready buttons, settings, host controls |
| Role | Private role card, topic or bluff warning, category |
| Answer | Public question, character counter, timer, submit, progress count |
| Discussion | Answer cards, chat, player list, countdown |
| Vote | Suspect cards, selection count, lock vote |
| Guess | Private input for fakes; waiting UI for experts |
| Reveal | Topic, role flips, votes, guesses, score explanation |
| Results | Rankings, rematch, return home |
| Reconnect | Connection status, retry, resume session, meaningful error |

Avoid exposing private role information in browser notifications, URL parameters or page titles. Optional sound effects are locally generated or appropriately licensed and muted by default. No continuous animation or network polling needed.

## 9. Free hosting architecture

Recommended implementation: React + Vite + TypeScript frontend, Cloudflare Worker for HTTP routing, SQLite-backed Durable Objects for room state, and native browser WebSockets for real-time communication. Node.js is needed locally for development, not as an always-running production server. A separate FastAPI service, Redis, Supabase, Firebase, Socket.IO server or paid API is unnecessary for this scope.

```text
Browser (React/Vite static build)
          | HTTPS / WSS
Cloudflare Worker + Static Assets
          | room code -> Durable Object ID
          v
One Durable Object per room
  - Authoritative state machine
  - Hibernating WebSockets
  - SQLite-backed storage
  - Phase deadline alarms
```

| Component | Choice | Monthly hosting cost within free limits |
|---|---|---:|
| Frontend | Workers Static Assets | ₹0 |
| Backend and HTTPS | Workers Free | ₹0 |
| Real-time rooms | Durable Objects Free (SQLite) | ₹0 |
| State storage | Durable Object storage | ₹0 |
| Domain | workers.dev provided subdomain | ₹0 |
| Topic generation | Local JSON packs | ₹0 |
| Authentication | Anonymous session tokens | ₹0 |

Stay on the Free plan. No custom domain or paid plan is required. Quotas are account-wide, subject to change, and shared with other deployments. Availability may be interrupted when limits are exhausted. Do not automatically upgrade or enable paid services. Free hosting is a design goal, not a guarantee of unlimited service or peak capacity.

### 9.1 Quota strategy

As checked on 4 December 2026, the published Workers/DO Free allowances include 100,000 requests/day each, DO duration of 13,000 GB-seconds/day, and SQLite allowances of 5 million rows read/day and 100,000 rows written/day. Free account storage is 5 GB total with a per-object limit of 1 GB. Incoming WebSocket messages are accounted for at a 20:1 ratio for DO request billing; outgoing messages are not counted as requests. Static asset requests served directly are free. Check official documentation before deployment; do not treat a quota as a throughput guarantee.

- Use `ctx.acceptWebSocket()` and Durable Object WebSocket Hibernation; avoid conventional always-awake sockets, periodic server timers and per-second broadcasts.
- Store an absolute deadline and display countdowns locally. Schedule a durable alarm only for the next necessary deadline. One alarm per object: schedule the earliest of phase expiry, reconnect grace and cleanup, then recompute after every relevant event.
- Persist accepted actions and phase transitions, not every keystroke, reaction or countdown tick. Batch where safe; do not acknowledge an action before its required durable write succeeds.
- Cap discussion traffic, room size, message size and creation attempts. No file uploads, voice/video streaming, large assets or continuous physics updates.
- Monitor actual usage in dashboard; use conservative app thresholds and return a friendly capacity error when overloaded. Do not poll analytics from every client.

Illustrative workload: 200 simultaneous users in 20 rooms of 10, each sends roughly 10 gameplay messages per round, five rounds per match. That's 10,000 inbound gameplay messages per match wave, roughly 500 DO message request units, plus connections, alarms and other requests. Twenty such waves would yield about 200,000 accepted messages and could exceed daily SQLite write limits if each is written separately. Therefore concurrency alone cannot prove quota fit. At normal use the workload should be much smaller; measure daily sessions, writes and duration. If a peak lasts all day or abuse occurs, throttle chat/room creation or temporarily stop new rooms rather than incur costs. Load test before claiming 200-user support.

Official references:
- https://developers.cloudflare.com/durable-objects/platform/pricing/
- https://developers.cloudflare.com/durable-objects/platform/limits/
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- https://developers.cloudflare.com/durable-objects/best-practices/websockets/

## 10. Server architecture and state

Room lifecycle: LOBBY → ROLE_REVEAL → ANSWER → DISCUSSION → VOTE → GUESS → REVEAL → next ROLE_REVEAL or MATCH_END. CANCELLED is a terminal state for an invalidated match; room may return to lobby. CLOSED is terminal for an expired room. State changes are controlled only by server time and validated events. All deadline transitions must be idempotent and check the current match/round/phase. On wake, recover stored state and process elapsed deadlines before accepting commands. Start a new phase with a fresh deadline to give connected players its full time; do not silently skip player phases after service downtime.

Suggested data model (logical entities; one SQLite-backed object per room, not a global DB):

| Entity | Fields |
|---|---|
| Room | roomId, code, hostId, status, settings, createdAt, lastActivity, revision |
| Player | playerId, nickname, avatar, sessionTokenHash, ready, connectionStatus, score, disconnectedAt |
| Match | matchId, roundCount, currentRound, roster, usedTopicIds, privateRoleHistory |
| Round | roundId, phase, phaseEndsAt, topicId, questionId, fakeIds, caughtIds, scored |
| Answer | roundId, playerId, text, submittedAt |
| Chat | roundId, messageId, playerId, text, timestamp |
| Vote | roundId, voterId, suspectIds |
| Guess | roundId, playerId, normalizedGuess |
| Score | roundId, playerId, delta, reason |

MVP can store a compact bounded room snapshot using the SQLite-backed storage API instead of a normalized schema. Keep private and public projections separate. Save full room state on meaningful actions; bound chat history. For quota optimization, transient discussion chat can be kept in a bounded in-memory buffer and omitted after hibernation, but this makes chat history unreliable; preferred MVP persists accepted chat and measures writes. No global leaderboard or database needed. Delete room data after expiry; no permanent transcripts. Persist a minimal expiry tombstone only if needed to prevent stale code reuse, and expire it too.

### 10.1 API and WebSocket events

HTTP: `POST /api/rooms` creates a room; `POST /api/rooms/:code/join` joins a lobby; `GET /api/rooms/:code/socket` upgrades an authenticated connection. Generate random six-character codes using cryptographic randomness, excluding ambiguous characters. Map each code to a DO ID; claim unoccupied room atomically, retry on collision. Expired codes may be reused only with new room instance ID, preventing stale tokens from joining. Avoid creating persistent state for unknown codes. Rate-limit lookup/create at gateway using a free-compatible bounded mechanism; a small dedicated limiter DO is acceptable, with its own quota overhead. Use a secure same-origin HttpOnly session cookie or a short-lived socket ticket (not query-string long-lived tokens). For cookie-based sessions, validate Origin and use CSRF protection for mutating HTTP calls. Never log secrets.

Client events: `ready`, `update_settings`, `start_match`, `submit_answer`, `chat`, `submit_vote`, `submit_guess`, `ack_reveal`, `rematch`, `leave`, `resume`.

Server events: `snapshot`, `player_joined`, `player_left`, `phase_changed`, `private_role`, `answer_progress`, `answers_revealed`, `chat_message`, `vote_progress`, `round_reveal`, `match_results`, `host_changed`, `error`.

```json
{
  "type": "submit_answer",
  "requestId": "unique-client-action-id",
  "matchId": "match-123",
  "roundId": "round-2",
  "payload": { "text": "It always fails during meetings." }
}
```

Server authenticates socket identity rather than trusting a playerId in payload. Validate phase, roster, role, deadlines, text size and duplicates. Use monotonic room revisions for state changes; request a fresh sanitized snapshot after a missed revision. Deduplicate action IDs with a bounded history and enforce one answer/vote/guess per player per round even after reconnect. Private events do not increment a public-only revision unless a public update is sent as well. Socket attachments may store player/session IDs for recovery, not raw secrets. On hibernation, reconstruct connections from runtime sockets and attachments.

## 11. Disconnects and edge cases

- Store a secure anonymous reconnect token for each player (random at least 128 bits, stored hashed server-side). Reconnect to same player slot and score, restoring only that player's private state. Replace old socket on duplicate tab, invalidate old session connection and ignore its late close event.
- Give disconnected users 60 seconds to return; timers continue. Round roster stays fixed, with missing actions treated as abstentions/no answer. Role assignments never change mid-round.
- If a round starts with 4+ players but some disconnect, finish it while at least two connected participants remain. If fewer than two remain for 60 seconds, cancel the round without awarding points; retain previously finalized scores. If all fakes disconnect, finish under normal rules and no-answer scoring; never expose identities early. At next round require at least four connected players, otherwise return to lobby and end current match early with existing scores. If all players leave, close after 10 minutes.
- Reconnecting players may act in the current phase if deadline and eligibility permit; never reopen an earlier phase. Permanently departed players are excluded from next round and shown as departed in final standings if they scored.
- Host disconnect: transfer host after 60 seconds to earliest joined connected player; do not interrupt game. Host cannot pause or change results. Host may remove lobby players only. During a match, local mute hides chat from disruptive users; voluntary leave remains available.
- Room full, invalid code, duplicate nickname, expired room, malformed message, network outage and quota error need distinct human-readable messages. Normalize nicknames case-insensitively for uniqueness.
- Race conditions: first valid locked action wins; process timer/action ordering using authoritative deadline. Score transaction must not be applied twice after alarm retries. All eligible submissions can advance phase early except role reveal and discussion. Guess phase may advance once all eligible fakes guess; to avoid revealing fake count through timing, MVP keeps it fixed. Use server-side time, not client clocks.
- Lobby inactivity expiry: 30 minutes; match hard lifetime: 60 minutes from start; results expire after 15 minutes of inactivity. On expiry close sockets and delete stored data. Keep hard expiry even under spam. All deadlines checked on alarm and inbound events.

## 12. Safety, fairness and privacy

Treat all user input as untrusted text; render escaped, never raw HTML. Limit incoming payload to 4 KB, reject unsupported events, enforce per-player action limits and bounded room creation/join attempts; restrict concurrent sockets per session. Use HTTPS/WSS, cryptographically secure random roles/codes, and server-side permission checks. Avoid exposing roles/topic through logs, shared payloads, client bundle or debugging endpoints. Friends may still cheat using external communications, and text alone cannot reliably detect topic leakage; be transparent about this limitation.

Allow local mute, host lobby kick, and private room links by default. Display a short conduct rule: no harassment, personal information or explicit content. A small local word filter is optional and imperfect, especially across languages. Do not claim active moderation or abuse detection unless implemented. Public discovery should be deferred until report handling, moderation and anti-spam tools are available. No email, phone number, location, contacts, analytics trackers or personal profiles required. Provide a privacy notice explaining transient room data, retention and provider operational logs. Never put raw chat or tokens into telemetry. Do not claim zero provider logging.

## 13. Project structure

```text
fake-expert/
  src/                  # React UI
    screens/
    components/
    hooks/useRoomSocket.ts
    styles/
  worker/
    index.ts            # HTTP, WebSocket upgrade, room routing
    room.ts             # Durable Object class
    game/
      state-machine.ts
      roles.ts
      scoring.ts
      topics.ts
      validation.ts
    content/topics.json # server-only
    storage.ts
    protocol.ts
  shared/               # public event types only, no topic pack
  tests/
    unit/
    integration/
    load/
  wrangler.jsonc
  package.json
  README.md
```

Configure Wrangler to serve Vite's `dist` static assets, route `/api/*` through Worker, bind `ROOMS` Durable Object and declare a SQLite class migration (`new_sqlite_classes`). Add an SPA fallback for navigation without intercepting API routes. Use a current compatibility date tested with Wrangler. For local development use Wrangler local emulation and Vite integration/proxy. Deploy with `npx wrangler deploy` after `npm run build`; authenticate using `npx wrangler login`. Verify selected account is on Free and check dashboard limits. Exact configuration depends on project setup; this guide is a design specification, not a tested deployment.

## 14. Development roadmap

| Stage | Deliverable |
|---|---|
| 1 | Static screens and local mock game with deterministic sample data |
| 2 | Worker, DO room creation, joining, authenticated sockets, ready and host controls |
| 3 | State machine, role privacy, topic selection, persistent alarms and reconnect |
| 4 | Answer, discussion, vote, guess, scoring, reveal and rematch |
| 5 | Original content packs, responsive design, accessibility, error handling |
| 6 | Security tests, quota monitoring, load tests, free-plan deployment |

MVP must include private rooms, one complete match flow, multiple fake roles by room size, server-authoritative scoring, mobile UI, reconnect and cleanup. Optional later additions: public room directory (requires moderation and a small registry DO), spectator mode, funny-answer non-scoring voting, difficulty packs, local sound effects, themed rooms and custom topics. Avoid global matchmaking, voice/video, AI-generated questions, persistent accounts, cross-room rankings and complex microservices initially.

## 15. Testing and acceptance criteria

- Unit: role count and uniqueness at player counts 4, 8, 9, 15, 16, 20; topic non-repetition; aliases; tied/empty votes; wrong votes; fake guess and no-answer scores; match tie; duplicate scoring.
- Integration: join/start permissions, simultaneous submissions, private payload isolation for every role including host, timer expiry, invalid phase/action, reconnect after hibernation, alarm recovery, host migration, cleanup, room collision, stale token, late join and quota errors.
- Security: XSS text, malformed/oversized JSON, forged player IDs, repeated action IDs, guessed room codes, spam, old sockets, cross-origin upgrade and unauthorized state fetch.
- Browser: current Chrome, Firefox, Safari and mobile Chrome/Safari; keyboard-only play; slow network, background tab and page refresh.
- Load test: 15 concurrent clients baseline, 100 then 200 across 10–20 rooms; simulate full games with realistic timing, chat and reconnects. Measure accepted event latency (target p95 under 500 ms in intended region, not a guarantee), disconnects, errors, persistent writes, Worker requests and DO duration. Run locally first; only short authorized production tests within free quota. Observe multiple matches and idle room hibernation.
- Acceptance: no secret topic visible to fakes before reveal, no double score, consistent phase across clients, no lost acknowledged action after wake, expired rooms removed, no paid service enabled, and documented measured quota consumption.

## 16. Final product definition

Fake Expert is a lightweight, funny, real-time browser game for friends, college groups and casual players. The server only processes discrete actions; players provide the entertainment. The proposed free-tier architecture avoids continuously running servers, paid APIs and unnecessary infrastructure. The core design choices (text-only play, private rooms, simultaneous answers, fixed timers, multiple impostors, last-chance guesses and scoring) are recommended defaults rather than user-mandated rules. Playtest with a group of 4–8 before expanding to 20-player rooms; revise balance, timers and question quality based on feedback. This document specifies the game and implementation approach; no game code has been built, deployed or load-tested yet.
