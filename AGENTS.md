# Repository Guidelines

Fake Expert is a private, text-based browser party game. Real Experts know the topic. Fake Experts bluff through the same question and get one private guess before the reveal. A player acting as host has ordinary player visibility. Preserve these information boundaries in every change.

## Project structure

The repository is at the design stage. Read [the game design](Fake_Expert_Game_Design.md) for rules and acceptance criteria, then use [the execution phases](phases.md) to find the next deliverable. Use the planned layout as implementation begins.

- Put React screens, components, hooks, styles and local UI assets in `src/`.
- Route HTTP and WebSocket upgrades in `worker/index.ts`. Keep authoritative room state in `worker/room.ts` and game rules in `worker/game/`.
- Keep topics and aliases in `worker/content/`. Limit `shared/` to public protocol types. Build snapshots for each recipient before sending them.

## Development commands

The design specifies npm, Vite and Wrangler. Package scripts and configuration are pending. During scaffolding, document the local startup and test commands in the README. Configure `npm run build` to produce the static client in `dist/`. Use local Wrangler emulation to exercise room storage, alarms and WebSockets. Reserve `npx wrangler deploy` for the release phase after verifying the build and Free account.

## Coding style and tests

Use TypeScript for the client and Worker. Follow the design’s naming examples, including `useRoomSocket.ts`, `state-machine.ts` and protocol events such as `submit_vote`. Establish indentation and formatter settings in the scaffold. Keep scoring and vote resolution independently testable.

Place rule tests in `tests/unit/`, room lifecycle tests in `tests/integration/` and multiplayer scenarios in `tests/load/`. Name cases for observable outcomes, such as “a tie for the final slot catches neither suspect.” Section 15 of the design defines required scenarios. The test runner and coverage threshold are unspecified.

## Commits and pull requests

Git history is unavailable. Use short imperative subjects such as `Handle tied votes at the cutoff`. In a pull request, identify the phase and rule affected, list checks run, link a related issue when available and attach screenshots for screen changes. Use fictional fixture data in screenshots.
