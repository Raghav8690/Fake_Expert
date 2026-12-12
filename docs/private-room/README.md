# From “Create private room” to final standings

Open [the interactive lifecycle](lifecycle.html) in a browser. Select a stage for its implementation references. The diagram follows a match. The sequence below follows the messages that make the match visible to players. Both describe Fake Expert at `f43bfe0`.

Read [Inside a private room](implementation.html) for production routing, room-code verification, host admission, WebSocket packets, chat persistence and the character-to-MP3 playback path.

## How the first player gets a lobby

```mermaid
sequenceDiagram
    actor Player
    participant UI as React / PrivateRoom
    participant API as Worker / index
    participant DO as PrivateRoom Durable Object
    participant Store as Room storage
    Player->>UI: Create room, choose name and character
    UI->>API: POST /api/rooms (name, avatar, tabSession)
    API->>API: Check Origin, method, JSON and size
    API->>DO: Select object by generated code, forward create
    DO->>Store: Load room, admit host, save room and set alarm
    DO-->>UI: Code, seat ID, recovery token, score and Set-Cookie (via Worker)
    UI->>UI: Cache identity and select seat for this tab
    UI->>API: GET /api/rooms/CODE/socket with cookie and seat
    API->>DO: Forward WebSocket upgrade
    DO->>DO: Match credential hash, attach seat and lease
    DO-->>UI: Upgrade and send per-seat view plus server time
    Player->>UI: Copy invite link
    Note over UI,DO: A friend posts to /api/rooms/CODE/join and opens their own socket
```

1. **Enter the game.** The landing screen handles Create, Join, character selection, caption language, sound and motion preferences. An invite supplies the room code in the URL. The join form accepts a nickname and an avatar or a saved identity. The invite contains the code alone. [Home](../../src/main.tsx) · [Character picker and portraits](../../src/characters.tsx) · [Character IDs](../../shared/characters.ts) · [Room form and invite](../../src/PrivateRoom.tsx)
2. **Find the authoritative room.** The Worker compares the request's Origin to the request URL's origin and checks the operation. Create generates a six-character code, maps it through `ROOMS.idFromName` and retries collisions up to four attempts. Join, resume and socket use the existing code. The room rejects invalid identities, duplicate new nicknames and capacity above eight. The first occupant becomes host. [Router](../../worker/index.ts) · [ROOMS binding](../../wrangler.jsonc) · [Room admission](../../worker/room.ts) · [admit](../../worker/game/private-match.ts)
3. **Establish identity.** The room stores hashes for the recovery token and socket credential. It returns the recovery token in JSON and the credential in an HttpOnly, room-scoped cookie. The browser stores the recovery identity per room and seat in local storage and selects the current seat in session storage. This allows two tabs to play separate seats. The server supplies the score on rejoin. [Credential issuance and socket validation](../../worker/room.ts) · [Browser cache](../../src/room-cache.ts)
4. **Open the live connection.** The browser requests WS or WSS with its seat ID and audio subscription. The room verifies cookie and seat, replaces an old socket for the same player, clears the pending admission timeout and sends the first personalized snapshot. React switches to the lobby on receipt. A homepage HTTP 200, an accepted create POST and a successful socket upgrade are three distinct checkpoints on a hosted instance. [connect and onmessage](../../src/PrivateRoom.tsx) · [Upgrade and first snapshot](../../worker/room.ts)

## What happens to a click during play

```mermaid
flowchart TD
    A[Player action in PrivateRoom.tsx] --> B[Socket message with type and turn]
    B --> C[room.ts loads room, checks socket seat and lease]
    C --> D[private-match.ts act validates game rules]
    D -->|settings, ready, start, submit, chat, vote, continue, finish| E[Save room and schedule next alarm]
    E --> F[Build view separately for each socket]
    F --> G[React updates board, countdown and standings]
    D -->|draft| H[Socket attachment and public text delta]
    C -->|ink| I[DrawingRelay validates stroke and broadcasts to peers]
    C -->|reaction| J[Validate clip and broadcast to audio subscribers]
    C -->|leave| K[depart updates seats, host and pending actions]
    K --> E
    C -->|invalid command| L[Error to sending socket]
```

The Durable Object serializes room work with `blockConcurrencyWhile`. Ordinary game commands carry the turn the browser last saw. A stale turn or expired deadline is rejected. The server runs the clock. The browser uses the snapshot's server time to display the countdown. [Client send and receive](../../src/PrivateRoom.tsx) · [Dispatch, save, alarm and notify](../../worker/room.ts) · [Rule checks](../../worker/game/private-match.ts) · [Wire view](../../shared/private-room.ts)

## Feature-by-feature match trace

| Step | Action and resulting data | Implementation |
|---|---|---|
| 1. Configure lobby | Host sends `settings` for 1, 3 or 5 rounds or mode `free`, `question` or `draw`. Each player toggles `ready`. `start` requires four or more occupants, all ready and connected. | [Lobby controls](../../src/PrivateRoom.tsx) · [Connection gate](../../worker/room.ts) · [act](../../worker/game/private-match.ts) |
| 2. Deal private briefs | `startGame` picks one fake. `beginWriting` draws a topic pair, avoids repeats while possible, randomizes its orientation and queues active seats in player order. Question mode adds one shared prompt. Each active player receives their role and one topic. The fake receives the related alternative. The local eye button hides or shows the brief. | [Topic pairs](../../worker/content/pairs.ts) · [startGame, beginWriting and view](../../worker/game/private-match.ts) · [Brief UI](../../src/PrivateRoom.tsx) |
| 3. Write or answer | One writer gets 60 seconds. Typing schedules a `draft` delta. Peers merge it into the current unlocked entry. The room keeps the latest draft in a socket attachment and merges it on load. `submit` locks a nonblank clue up to 180 characters. Text and earlier rounds remain in the clue board. | [edit and clue history](../../src/PrivateRoom.tsx) · [Draft relay](../../worker/room.ts) · [act and nextWriter](../../worker/game/private-match.ts) |
| 4. Draw instead | The active artist uses pen, eraser or shapes. Each `ink` packet identifies a stroke and turn. The relay validates artist, deadline, stroke shape, rate and pad capacity. Peers render the current sketch. A joining socket receives an ink snapshot if available. `lock_drawing` advances the turn. The relay clears sketches on turn change. | [DrawingPad and LiveSketch](../../src/DrawingPad.tsx) · [Stroke format](../../shared/drawing.ts) · [DrawingRelay](../../worker/game/live-drawing.ts) · [Socket dispatch](../../worker/room.ts) |
| 5. Advance automatically | Lock, writer departure or timeout advances to the next active, unlocked entry. Every writer gets a fresh deadline. When the queue is exhausted, the room locks all entries, clears chat and votes and opens an untimed ballot. A timeout notification can trigger the local buzzer. | [nextWriter and expirePhase](../../worker/game/private-match.ts) · [Alarm and notification](../../worker/room.ts) · [Countdown and buzzer](../../src/PrivateRoom.tsx) |
| 6. Discuss and react | Active players send vote-phase chat, up to six messages per discussion, 180 characters each, at least two seconds apart. Players can switch between ballot, text clues and chat. During writing or voting, an occupant can send an allowlisted sound reaction every two seconds. Audio subscribers receive the clip ID and sender. Local preferences govern playback. | [Chat rule](../../worker/game/private-match.ts) · [Reaction dispatch](../../worker/room.ts) · [Panels and reaction picker](../../src/PrivateRoom.tsx) · [Clips](../../shared/sounds.ts) · [Playback and character previews](../../src/audio.ts) |
| 7. Lock a ballot | Each active player sends one `vote` targeting another active player. The server stores voter → target. Each client sees its own choice, lock count and who is pending. The latest completed ballot records individual choices and totals. | [act, allVotesLocked and view](../../worker/game/private-match.ts) · [Suspect picker](../../src/PrivateRoom.tsx) · [Vote board](../../src/VoteBoard.tsx) |
| 8. Resolve a tie | A first-place tie clears votes, advances the turn and restricts targets to tied leaders. Every present occupant, including eliminated spectators, casts a fresh ballot. A second tie triggers a random draw among the runoff leaders. Self-votes remain forbidden. | [canVote and resolveVote](../../worker/game/private-match.ts) · [Runoff ballot](../../src/PrivateRoom.tsx) |
| 9. Eliminate or repeat | The chosen player becomes a spectator. The client plays the elimination cue when it receives a new elimination. Catching the fake ends the match immediately. Otherwise the game tests for final two, then the round limit. If play continues, it increments the cycle, clears votes and chat and deals a new pair. | [resolveVote](../../worker/game/private-match.ts) · [Elimination notification](../../src/PrivateRoom.tsx) · [Vote results](../../src/VoteBoard.tsx) |
| 10. Score and reveal | A catch awards 100 to each player whose decisive ballot targeted the fake. On escape or final two the fake alone earns 100. `finishGame` records individual awards, adds them to session totals and publishes the outcome in intermission. Present players appear in descending score order with their gains. | [finishGame and finishIfFinalTwo](../../worker/game/private-match.ts) · [Standings](../../src/RoomLeaderboard.tsx) |
| 11. Continue or finish | Host sends `continue` with at least four connected occupants. The same settings and cumulative scores carry forward. Present seats become active, a different fake is selected and the new match starts directly in writing. Host can instead send `finish`, which changes the phase to `ended`. Final standings remain visible and fresh identities cannot join. | [act and startGame](../../worker/game/private-match.ts) · [Connection and admission gates](../../worker/room.ts) · [End-session controls](../../src/PrivateRoom.tsx) |

## Follow one elimination

```mermaid
flowchart TD
    V[All eligible ballots locked] --> T{Tie for most votes?}
    T -->|First tie| R[Clear ballots. Everyone votes on tied leaders]
    R --> V
    T -->|Second tie| D[Draw randomly among tied leaders]
    T -->|One leader| X[Eliminate leader]
    D --> X
    X --> F{Was the fake eliminated?}
    F -->|Yes| C[Correct decisive ballots earn 100 each]
    F -->|No| S{Fake in final two or round limit reached?}
    S -->|Yes| W[Fake earns 100]
    S -->|No| N[Next round with a fresh topic pair]
    N --> Q[Write clues then vote] --> V
    C --> I[Intermission and cumulative scores]
    W --> I
    I -->|Host continues with 4+ connected seats| G[New game with same settings and a different fake]
    I -->|Host finishes| E[Final standings]
```

A departure can also trigger the final-two check during writing or voting. [Vote resolution and match completion](../../worker/game/private-match.ts)

## What changes when someone leaves

- **Lost connection or explicit leave.** The room reconciles the current draft on socket close, ignores superseded sockets, then frees the seat. The first remaining occupant inherits host. If the writer leaves, the queue advances. If the fake leaves, a random remaining active player inherits the fake role. If nobody active remains, the next active entrant becomes fake. Departure can itself end a match at the final two. [Socket close and leave handler](../../worker/room.ts) · [depart and admit](../../worker/game/private-match.ts)
- **Ballots during departures.** The departing voter’s ballot is removed and saved for a possible same-turn rejoin. Votes targeting that player reopen. Losing a runoff candidate narrows the list. With fewer than two candidates the room clears all ballots and restarts regular voting. The room can resolve immediately if the remaining electorate has finished. [depart](../../worker/game/private-match.ts)
- **Refresh, rejoin or join late.** Unexpected socket closure triggers a bounded retry delay. The client posts its recovery token to the resume route, receives a fresh seat cookie and reconnects. Exit, replacement and expiry close codes stop auto-retry. An unconnected newly admitted seat has a 15-second window. A returning eliminated player spectates in the same game. A new active entrant can join mid-match and enter the current writing queue or vote. [Reconnect loop](../../src/PrivateRoom.tsx) · [Cache](../../src/room-cache.ts) · [Recovery and alarms](../../worker/room.ts) · [admit](../../worker/game/private-match.ts)
- **Room expiry.** The alarm uses the earliest room expiry, writer deadline or pending seat timeout. Room expiry closes sockets and deletes stored room data. The lobby lasts up to 30 minutes from creation, play up to one hour from match start, and results up to 15 minutes from match completion. A browser's cached identity cannot recreate an expired room’s score. [save, load and alarm](../../worker/room.ts) · [Expiry assignments](../../worker/game/private-match.ts)

## Who can see each piece of data?

| Data | Owner and lifetime | Who receives it |
|---|---|---|
| Fake seat ID, deck, orientation, credential hashes | Authoritative stored room | Server uses these to compute private views and authenticate seats. |
| Role, topic and current vote target | Computed by `view(room, seatId)` | Each player gets their own fields. Spectators receive empty role and topic. Host follows the same projection. |
| Roster, readiness, writer, deadline, public clue board, chat and scores | Stored room | Each connected seat gets these in its view. Completed ballot rows are shared through `lastVote`. |
| Live edits and ink | Text draft in socket attachment, later merged into room state. Ink in turn-scoped relay memory. | Live peers receive deltas. Newly connected peers receive the latest available view and current ink snapshot. |
| Recovery identity and selected seat | Browser local storage and tab session storage. Socket authentication uses an HttpOnly cookie. | The originating browser uses these for resume and upgrade. Other seats receive public player fields. |

The trust boundary is the call to `view(r, seatId)` inside the per-socket notification loop. Hiding the brief in React is a separate, local display control. [Private room state and projection](../../worker/game/private-match.ts) · [Notification loop](../../worker/room.ts) · [Public view type](../../shared/private-room.ts)

For executable examples, read the [private match scenarios](../../tests/unit/private-match.test.mjs), [seat cache tests](../../tests/unit/room-cache.test.mjs) and [sound tests](../../tests/unit/sounds.test.mjs).
