# Repository Guidelines

Fake Expert is a private, text-based browser party game. Real Experts know the topic. Fake Experts bluff through the same question and get one private guess before the reveal. A player acting as host has ordinary player visibility. Preserve these information boundaries in every change.

## Project structure

Every new game needs a visible **How to play** section on its own page, including direct links. Explain the goal, controls, first move, rules and win or loss condition. Include a short guide in the hub and test that players can open the instructions on mobile.

Read the [hub architecture](game_hub_architecture.md) and [README](README.md) for routing and current gameplay. See [the game design](Fake_Expert_Game_Design.md) for Fake Expert privacy and acceptance criteria, and [the execution phases](phases.md) for release checks.

- Put React screens, components, hooks, styles and local UI assets in `src/`.
- Register game entries in `src/hub/catalogue.ts`. Keep solo gameplay local to its entry. The public gateway in `worker/hub/index.ts` passes room requests to Fake Expert.
- Route HTTP and WebSocket upgrades in `worker/index.ts`. Keep authoritative room state in `worker/room.ts` and game rules in `worker/game/`.
- Keep topics and aliases in `worker/content/`. Limit `shared/` to public protocol types. Build snapshots for each recipient before sending them.

## Development commands

Use `make run` for the local hub. Run `npm test`, `npm run build` and `npm run test:integration` for checks. Preserve the hub build in `dist/` and standalone Fake Expert in `dist-legacy/` during migration. Use local Wrangler emulation to exercise room storage, alarms and WebSockets. Reserve `npx wrangler deploy` for the release phase after verifying the build and Free account.

## Coding style and tests

Use TypeScript for the client and Worker. Follow the design’s naming examples, including `useRoomSocket.ts`, `state-machine.ts` and protocol events such as `submit_vote`. Establish indentation and formatter settings in the scaffold. Keep scoring and vote resolution independently testable.

Place rule tests in `tests/unit/`, room lifecycle tests in `tests/integration/` and multiplayer scenarios in `tests/load/`. Name cases for observable outcomes, such as “a tie for the final slot catches neither suspect.” Section 15 of the design defines required scenarios. The test runner and coverage threshold are unspecified.

## Commits and pull requests

Git history is unavailable. Use short imperative subjects such as `Handle tied votes at the cutoff`. In a pull request, identify the phase and rule affected, list checks run, link a related issue when available and attach screenshots for screen changes. Use fictional fixture data in screenshots.
