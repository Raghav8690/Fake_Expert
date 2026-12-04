# Fake Expert — Essential Improvements & Simplified MVP

**Purpose:** Improve the original Fake Expert game without adding unnecessary mechanics, development overhead or player friction.

**Scope:** This document supplements `Fake_Expert_Game_Design.md` and selectively adopts recommendations from `Fake-Expert-Senior-Game-Design-Review-and-Improvement-Plan.md`. Where gameplay rules conflict, use this document. Keep the original technical, security and lifecycle requirements unless explicitly changed here.

## 1. Product direction

Fake Expert is a fast, funny browser-based party game for friends and casual groups. Everyone knows the secret topic except the Fake Expert. Players answer a shared question, challenge suspicious answers, vote and discover whether the Fake Expert correctly guessed the topic.

The entertainment must come from the players: confident nonsense, ridiculous excuses, unexpected accusations and funny reveals. No actual subject expertise is required.

Design principles:

- Understand the rules within approximately 30 seconds.
- Keep interactions spontaneous, not turn-based.
- Make losing entertaining as well as winning.
- Minimize waiting, configuration and repeated clicks.
- Prioritize relatable content over additional game mechanics.
- Preserve anonymous, installation-free private rooms and the ₹0 hosting target.

## 2. Simplify room configuration

| Setting | Revised MVP rule |
|---|---|
| Players | 4–8 per room; 6–8 recommended |
| Fake Experts | Exactly one per round |
| Rounds | 5 by default; optional 3-round quick match |
| Category | Random/mixed by default; host may select an available pack |
| Timing | One default set of timers |
| Room type | Private invite link or room code |
| Identity | Nickname and emoji avatar; no account |

Keep the existing ready/start flow and host permissions. Do not add difficulty settings, custom timing presets or additional roles initially. Larger rooms and multiple Fake Experts should be considered only after the single-fake version is validated. Do not impose a global eight-user limit: separate rooms operate independently.

### Role assignment

- Select the Fake Expert server-side using randomized selection weighted toward players with fewer previous Fake assignments; use least-recently-used preference as appropriate.
- Avoid consecutive Fake assignments when alternatives exist.
- Do not expose assignment history or guarantee every player a Fake turn in a short match.
- Preserve uncertainty; avoid a publicly predictable rotation.
- Real Experts see the secret topic, category and question. The Fake Expert sees only category and question, with a playful role instruction.

## 3. Revised gameplay loop

| Phase | Default duration | Behaviour |
|---|---:|---|
| Secret role reveal | 5 seconds | Privately show each role and objective |
| Answer | 25 seconds | Everyone writes one short answer simultaneously |
| Discussion | 45 seconds | Reveal named answers; free chat and optional quick prompts |
| Secret vote | 15 seconds | Select one suspect or abstain |
| Final guess | 15 seconds | Fake Expert submits one private topic guess |
| Grand reveal | 10 seconds | Show accusation, actual role, topic, guess and points |

Maximum scheduled round duration: 115 seconds (1 minute 55 seconds), excluding transition overhead. Three rounds take approximately 5 minutes 45 seconds; five rounds approximately 9 minutes 35 seconds, excluding lobby and match-end time. These are proposed starting defaults, not measured gameplay durations.

### 3.1 Answer submission

- Keep one text field for all question styles, using the existing 1–180 character limit.
- Allow local draft editing until the player submits; accepted submission is final.
- Do not show other answers or typing activity before the phase closes.
- End the phase early when all eligible players submit.
- On expiry, show missing answers as “No answer”; missing answers earn zero round points.
- Show all submitted answers together in shuffled order with author names. Do not add an anonymous-first reading phase.
- Keep the question, timer and submit action visible on mobile; preserve local drafts through temporary disconnects where possible.

### 3.2 Natural interrogation with optional quick prompts

Retain the original shared discussion phase. Do not implement mandatory interrogation turns, tokens, individual response timers or an additional discussion phase.

Add a small set of optional prompts on answer cards, for example:

- “Give us a specific example.”
- “What does that even mean?”
- “Why did you say that?”
- “That sounds suspicious.”
- “Bro is definitely bluffing.”

Selecting a prompt sends an ordinary targeted chat message identifying the relevant player. Anyone may respond naturally; no response is mandatory. Players can also type custom messages. Use the original chat limits (six messages per player per discussion, up to 180 characters, at least two seconds between messages), including quick prompts.

Keep answer cards accessible during discussion and voting. Do not add private messaging. End discussion at its deadline. Keep the original rule against directly revealing the secret topic; use social enforcement, not secret-aware answer rejection that could expose the topic through probing.

### 3.3 Lightweight emoji reactions

Allow a small fixed set of reactions on revealed answers, such as 😂, 🤨, 💀 and 🚩. Reactions are non-scoring, rate-limited, and available only during discussion. Use at most one active reaction per player per answer, with an optional change/removal. Aggregate counts without a permanent history. If reactions prove distracting or add excessive traffic, omit them without changing the core game.

### 3.4 Secret voting

- Every eligible player, including the Fake Expert, can select one other player or abstain.
- Self-votes are forbidden. Votes are private and lock once accepted.
- Do not show live suspect totals or require a reason for voting.
- A unique highest positive vote total identifies the accused player. If there is a tie for the highest total or no positive votes, nobody is caught; the Fake Expert survives.
- A Fake Expert survives if they are not the uniquely highest-voted player.
- End voting early when all eligible players have locked their ballots (including explicit abstentions); otherwise use the deadline.
- Nobody is eliminated from the match.

### 3.5 Last-chance topic guess

- The Fake Expert always receives one chance to guess, regardless of whether caught.
- Use one free-text input, accepted once. Do not show autocomplete, candidate lists, hints or correctness feedback.
- Match using the original server-side normalization and curated aliases. No AI or fuzzy grading is needed.
- Keep voting results, roles and topic hidden until guessing closes. Disable discussion during this phase.
- Retain a fixed guess duration initially so all players see consistent pacing.
- Real Experts see neutral, funny waiting text rather than an empty screen, e.g. “Someone is connecting some very questionable dots.” Messages must not reveal any private information.

### 3.6 Grand reveal

Use three short stages within the existing reveal phase, rather than adding extra server phases:

1. **Final accusation:** Show the most-voted suspect or explain a tie/no accusation.
2. **Role reveal:** Show whether the accused was real or fake, and identify the actual Fake Expert if they escaped.
3. **Topic and guess:** Reveal the secret topic, submitted guess, correct/incorrect result and score changes.

Use playful captions such as “Caught in 4K!”, “Confidently Incorrect!” and “Professional Bluffer” when the corresponding outcome actually occurred. Highlight the Fake Expert's original answer alongside their guess when practical. Use short CSS card flips, stamps or confetti with reduced-motion alternatives. Keep the final scores and reveal details readable; do not require repeated taps. A synchronized early transition may occur only when all connected players acknowledge the reveal, consistent with the original design.

## 4. Simplified scoring

| Role | Achievement | Points |
|---|---|---:|
| Real Expert | Votes for the actual Fake Expert | +100 |
| Real Expert | Incorrect vote or abstention | 0 |
| Fake Expert | Escapes detection | +50 |
| Fake Expert | Correctly guesses the topic | +50 |
| Any role | No submitted answer | 0 total for round |

Fake rewards are additive. A Fake Expert who escapes and guesses correctly earns 100; one who achieves only one objective earns 50; neither earns 0. A Real Expert's correct vote earns 100 even if the group fails to catch the Fake Expert. Preserve the original rules for valid actions by disconnected players, score-once processing and joint winners on ties.

Remove negative scoring, score floors, team bonuses, streaks, zero-vote bonuses and confidence points. Explain each score in plain language. Equal maximum points do not guarantee equal expected scores across roles; validate and adjust the weights after playtesting. Do not introduce a progression/XP system.

## 5. Improve content instead of adding mechanics

### 5.1 Creative question styles

Use the same answer input, timer, voting and scoring for every style. A question style is just authored prompt text, not a new game mode. Do not enforce word counts or create separate scenario-choice interfaces.

Start with these three styles:

| Style | Secret topic (visible only to Real Experts) | Shared prompt | Illustrative answer |
|---|---|---|---|
| Open question | Alarm clock | What is the most annoying thing about it? | It ruins my relationship with mornings. |
| Ridiculous review | Mumbai local train | Write a one-star review for it. | Entered as a human, exited as a sandwich. |
| Terrible advice | Exam | Give the worst possible advice about it. | If you don't know the answer, increase your handwriting size. |

Later, if content becomes repetitive, add three-word descriptions, absurd advertisements, analogies or sentence completion using the same text field. Treat all examples as candidates for testing: an entertaining answer can also be too revealing.

### 5.2 Curated topic packs

Use familiar experiences rather than specialist knowledge. Suitable categories include college life, everyday chaos, food, technology, travel, Indian life, entertainment and internet culture. Keep at least one general-purpose pack accessible to players unfamiliar with Indian references. Label regional packs clearly.

- Prototype with 30 carefully authored topic-question combinations.
- Expand toward 80 tested topics for launch, ideally with two or three approved questions per topic where useful. Do not delay initial testing to reach this number.
- Use the existing server-only JSON schema and curated aliases; store questions directly or reference approved question IDs.
- Avoid repeats within a match and prefer fresh topics on rematch. Ensure the selected pack contains enough topics for the configured rounds.
- No external content service, AI generation or administrative content dashboard is required.

Example content (adapt to the existing schema):

```json
{
  "id": "tech_wifi",
  "category": "Technology",
  "label": "Wi-Fi",
  "aliases": ["wifi", "wi fi", "wireless internet"],
  "questions": [
    {"id": "wifi_frustration", "text": "When does this cause the most frustration?"},
    {"id": "wifi_review", "text": "Write a one-star review for it."}
  ]
}
```

### 5.3 Content quality checklist

Approve a topic-question pair only if:

- The question does not name the topic or a revealing synonym.
- Real Experts can provide distinctive answers without giving the topic away immediately.
- The Fake Expert has a reasonable opportunity to bluff from category and question.
- Generic answers are possible but not consistently sufficient to avoid suspicion.
- Players can produce amusing answers without being forced to be funny.
- It is understandable to its intended audience and avoids abusive or discriminatory prompts.

Use manual review and actual player feedback instead of algorithmic answer-quality evaluation. Do not penalize similar answers automatically.

## 6. Onboarding and match-end experience

### 6.1 Short instructions

Replace a separate practice round with three concise instructions accessible from the lobby:

1. Everyone gets the secret topic except the Fake Expert.
2. Answer specifically enough to prove you know it, without naming it.
3. Vote for the Fake Expert; they still get a final chance to guess the topic.

Show one example of a vague, revealing and useful answer (Wi-Fi: “When it doesn't work”; “When the router loses internet”; “When every bar is visible but nothing loads”). Explain that even a useful answer can give the Fake Expert a clue. Use one-line contextual instructions in the first round, not compulsory popups or repeated reminders.

### 6.2 Humorous match awards

Show at most two or three relevant non-scoring awards on the final results screen. Derive them from existing match counters:

| Award | Condition |
|---|---|
| Professional Liar | Most successful Fake escapes (at least one) |
| FBI Agent | Most correct Real Expert votes (at least one) |
| Invisible Impostor | Escaped as Fake with zero votes received |
| Lucky Genius | Correct topic guess after being caught |
| Walking Red Flag | Most votes received while innocent (at least one) |

Omit awards with no qualifying player; allow shared awards or use a consistent tie rule. No extra award voting, scoring, persistent achievements, AI grading or chat-volume rewards. Implement only after the core loop works; awards are polish, not a blocker.

### 6.3 Immediate rematch

Keep the final leaderboard and Play Again button on the same screen. Preserve the room, nicknames, avatars and settings. Reset scores and round state; select fresh topics and roles. Retain host control and readiness checks, without asking players to enter their details again. Target under 15 seconds from rematch initiation to role reveal when players are ready; this is a usability target, not a guarantee.

## 7. Necessary technical improvements

Retain the original React/Vite/TypeScript frontend, Cloudflare Worker, one SQLite-backed Durable Object per room, native WebSockets and server-only JSON content. No new infrastructure is required by this revision.

- Separate deterministic game rules (roles, scoring, voting, deadlines) from transport and storage; reuse the existing state machine.
- Build explicit allowlisted public, player-private and host-lobby views. Never send the entire state and remove secrets on the client. Do not ship the topic bank in frontend assets.
- Keep role, answer, vote and guess validation server-authoritative. Apply each score exactly once; reject stale phase actions and duplicates.
- Preserve authenticated anonymous sessions, reconnect tokens, draft recovery, host migration, room expiry and cleanup from the original specification.
- Keep authoritative deadlines and client-local countdowns; preserve durable alarms and WebSocket hibernation. No periodic network countdown messages.
- Treat quick prompts as existing chat events. If reactions are implemented, bound their rate/state and do not require durable writes per tap. Temporary reaction counts may reset after recovery; gameplay must remain unaffected.
- Keep only necessary transient round data; retain minimal aggregate counters for match awards. Do not persist chat for analytics or create permanent player profiles.
- Preserve original input escaping, payload limits, anti-spam controls, private-room permissions, mute and lobby kick. Use text and icons for roles, readable contrast, keyboard controls and reduced motion.
- Use a simple protocol version check to handle stale browser clients after deployment.
- Verify current free-tier quotas before deployment and measure real load. The ₹0 target and 100–200 concurrent users across rooms are goals, not verified capacity guarantees. Never automatically enable paid services.

## 8. Development order and acceptance checks

| Priority | Deliverable | Acceptance check |
|---|---|---|
| P0 | One complete local/mocked round with revised rules | Players understand it without repeated developer explanations |
| P0 | 30 curated topic-question pairs and initial playtests | Questions produce meaningful clues, funny answers and accusations |
| P1 | Private multiplayer rooms, roles, timers, answers, discussion, voting, guessing and scoring | Complete matches work across devices without secret leakage or double scoring |
| P1 | Quick prompts, concise onboarding, three-stage reveal and rematch | Players can interact quickly and restart without rejoining |
| P1 | Reconnect, mobile keyboard handling, security, cleanup and quota testing | Refresh/disconnect recovery works and no acknowledged gameplay action is lost |
| P2 | Reactions, limited humorous awards and waiting-screen polish | Extras improve interaction without slowing or cluttering gameplay |
| P2 | Expand tested content toward launch target | Repeated sessions remain varied without adding new mechanics |

### Playtesting

Run at least five observed sessions with groups of 4–8, including people unfamiliar with the game. Compare free chat with optional quick prompts if discussion is quiet. Check whether mobile timers are comfortable and whether score changes are understood. Tune one major variable at a time.

The primary success signals are laughter, spontaneous accusations and defenses, enjoyment of the Fake role, and voluntary rematches. Also observe vague answers, random votes, guess fairness and unfinished submissions. Use informal notes or temporary beta feedback, not permanent surveys or an elaborate analytics pipeline.

Test tied/empty votes, self-vote rejection, all four Fake scoring outcomes, no-answer scoring, incorrect guesses, aliases, repeated role allocation, simultaneous deadlines/submissions, reconnects, stale actions, private-state isolation, host migration and room expiry. Load-test across independent rooms, including the original 15-client baseline and larger 100–200-client target, before claiming capacity.

## 9. Features explicitly excluded from the MVP

Do not implement these unless actual playtesting establishes a clear need:

- Interrogation tokens, forced turns or additional interrogation timers.
- Anonymous-first answer delays, confidence-based ballots or compulsory voting reasons.
- Accomplice/special roles, multiple Fake Experts and 9–20-player rooms.
- Private topic notes, guess suggestions, difficulty modes or custom pacing presets.
- Mandatory practice matches, automated answer grading and similarity penalties.
- Negative points, streak bonuses, XP, persistent achievements and complex statistics.
- AI-generated questions, paid APIs, public matchmaking, spectators, custom public packs, voice/video, permanent accounts, global rankings, virtual currency or cosmetic stores.
- Additional databases, microservices, permanent chat analytics or an administrative content platform.

## 10. Final implementation decision

Keep the original game identity and complete answer → discussion → vote → guess → reveal loop. The essential changes are smaller rooms with one Fake Expert, creative curated questions, optional quick interrogation prompts, simpler scoring, concise onboarding, a faster dramatic reveal and immediate rematch. Lightweight reactions and match awards are useful polish only after the core experience is fun.

This is a selective design recommendation, not a tested implementation. Player limits, timing, score weights and content targets are proposed defaults and should be adjusted using actual playtests. No existing source files are modified by this guide.
