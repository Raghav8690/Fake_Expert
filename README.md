# Fake Expert

A text-based party game for 4–8 friends. Create a private room, invite friends by code or link, and ready up. One player is randomly assigned the Fake Expert role for the match. Each writing round gives the fake a related alternative to the group's topic. Everyone sees live clues and the completed writing history.

The host chooses 1, 3 or 5 rounds and either free clues or shared questions. In both modes, each round allows 30 seconds for clues and closes early if everyone submits. Discussion and voting then stay open until every remaining player locks a ballot. If players tie for the most votes, everyone still playing casts one fresh ballot among the tied leaders. Self-votes stay forbidden. If the runoff also ties, a random draw among its highest-voted players decides the elimination. Eliminated players can watch. The game ends when the fake is caught, survives the chosen rounds, or is the only player left.

An escaping Fake Expert earns 100 points and every Real Expert earns zero. If caught, each Real Expert who voted for the fake on the decisive ballot earns 100. The separate left-hand leaderboard tracks session totals. Between games the host can end the session or continue with the same mode and round count. Continuing restores returning players and randomly assigns a different Fake Expert. Solo practice retains its earlier bluff-and-guess rules.

## Run locally

The [character and animation guide](Fake_Expert_Indian_Memes_Characters_and_Animations.md) defines the visual style. Pick any of eight characters at join or change characters in the lobby. Caption language and sound preferences persist on this device. Sound starts off, and animations follow the device’s reduced-motion setting. Discussion stickers are local to the current round.

With GNU Make, Node.js 22.13 or newer, and npm installed, run this from the repository root:

```sh
make run
```

This installs dependencies when needed, builds the client, and starts the private-room server at `http://127.0.0.1:5184`. Press Ctrl+C to stop it. To choose another port, run `make run PORT=5190`.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the locked dependencies. |
| `npm run dev` | Build the client and start the local Wrangler server with WebSockets and SQLite-backed rooms. Open the printed address. |
| `npm test` | Run rule and phase progression tests with Node’s test runner. |
| `npm run build` | Type-check the app and build static assets in `dist/`. |
| `npm run preview` | Serve the existing static build and room Worker locally with Wrangler. |

Refresh the same tab to reconnect. For a local multiplayer walkthrough, use separate browser profiles with independent cookies. Invite links use the running server's address, so a localhost link works only on that computer. Rebuild after editing the client. The Worker reads private topic pairs from `worker/content/pairs.ts`. The static practice client has its own sample content. Rooms expire after 30 minutes in the lobby, one hour in play, or 15 minutes after match end.
