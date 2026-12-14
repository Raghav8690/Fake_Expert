# Fake Expert

A text-based party game for 4–8 friends. Create a private room, invite friends by code or link, and ready up. One player is randomly assigned the Fake Expert role for the match. Each writing round gives the fake a related alternative to the group's topic. Everyone sees live clues and the completed writing history.

The host chooses 1, 3 or 5 rounds and free clues, guided questions or drawing. In Drawing mode each player sketches with a pen, eraser or geometric shapes. The room sees the current drawing live. Sketches exist only in memory during the clue phase. In all three modes, players take turns in join order. Each gets a fresh 60 seconds. Locking a clue, timing out or leaving passes the turn to the next active player. The room begins voting after the final turn.

After clues, every active player must lock an elimination vote. If there’s a tie for the lead, everyone in the room, including eliminated spectators, must lock a fresh vote for one of the tied players. Self-votes stay forbidden. A second tie goes to a random draw among the runoff leaders. Catching the Fake Expert ends the game immediately. The fake wins by surviving all chosen rounds or reaching the final two active players, including when someone leaves.

An escaping Fake Expert earns 100 points and every Real Expert earns zero. If caught, each Real Expert who voted for the fake on the decisive ballot earns 100. The separate left-hand leaderboard tracks session totals. Between games the host can end the session or continue with the same mode and round count. Continuing restores returning players and randomly assigns a different Fake Expert.

## Run locally

The [character and animation guide](Fake_Expert_Indian_Memes_Characters_and_Animations.md) defines the visual style. Pick any of thirteen characters when joining. Caption language and sound preferences persist on this device. Click one of the five uploaded characters to hear its signature clip. During clues and voting, use Room reaction to play a clip for everyone. The room hears a buzzer when a player's 60-second clue turn expires. Each elimination plays the Among Us role reveal. The Sound control mutes playback on your device.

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

Leaving or disconnecting frees a seat when the server detects the disconnect. New players may join an ongoing game by code. If the fake leaves, a random remaining active player privately receives the same fake topic. If no active player remains, the next active entrant takes that role. Ballots targeting a departed player reopen. A runoff returns to a regular ballot if fewer than two candidates remain.

Rejoin the same unexpired room from the same browser profile to recover your score if a seat is available. The browser stores a room-specific recovery key and score in site storage. The server verifies the key and restores its recorded score. Clearing this site's stored player data starts a new identity at zero. A returning eliminated player spectates until the next game.

For a local multiplayer walkthrough, paste the invite in a new tab and enter a different nickname. Each tab keeps its own seat through refresh. Choose “Rejoin a saved player” to move an existing seat to that tab. Invite links use the running server's address, so a localhost link works only on that computer. Rebuild after editing the client. Rooms expire after 30 minutes in the lobby, one hour in play, or 15 minutes after match end.

The Worker deals private topics from [pairs.ts](worker/content/pairs.ts). Guided mode draws one shared prompt from the pair’s theme in [questions.ts](worker/content/questions.ts). Pairs and prompts stay unique within a match. Append new pairs at the end because saved rooms store their positions. Check that every prompt in the theme works for both topics without naming either one.

## GitHub Actions deployments

| Event | Checks | Deployment after checks pass |
| --- | --- | --- |
| Push to `develop` | Unit tests, TypeScript, Vite build | Deploys to `fake-expert-development`, then opens or links the `develop` → `main` pull request |
| Pull request targeting `develop` or `main` | Same checks | None |
| Merge or push to `main` | Same checks on the resulting commit | Existing production Worker `fake-expert` |

### One-time setup

1. In Cloudflare, open the Free account containing `fake-expert` and copy its **Account ID**. If `fake-expert-development` does not exist yet, create a Worker with that exact name using the dashboard's Hello World starter. An account member with the **Workers Admin** role at the Workers product scope can create it. [Cloudflare Workers roles](https://developers.cloudflare.com/workers/authorization/workers/)
2. Create an account API token with **Specified Workers → Editor** for both `fake-expert-development` and `fake-expert`. This lets the pipeline update both existing Workers. [Cloudflare account API tokens](https://developers.cloudflare.com/fundamentals/api/get-started/account-owned-tokens/)
3. In GitHub, open **Settings → Secrets and variables → Actions** and add two repository secrets. Set `CLOUDFLARE_ACCOUNT_ID` to the account ID and `CLOUDFLARE_API_TOKEN` to the token value.
4. In GitHub, open **Settings → Actions → General → Workflow permissions**, enable **Allow GitHub Actions to create and approve pull requests**, and save. The release job uses the built-in token to open the PR. [GitHub workflow permissions](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#preventing-github-actions-from-creating-or-approving-pull-requests)
5. For the first release, put the workflow and Wrangler configuration on `develop` and publish the branch with `git push -u origin develop`. The **CI/CD** run prints the development URL in the deploy step and links the release PR in the run summary. If a run already failed with “No access to the specified resource,” correct the account ID and token scope, then open that run in **Actions** and select **Re-run failed jobs**.

For each release, push changes to `develop`, then open its deployed URL and playtest a private room. Development has its own room storage. Later pushes update the open release PR. If GitHub shows **Approve workflows to run** on the PR, a collaborator with write access can start its checks there. Once testing passes, merge the PR to release. [GitHub workflow triggers](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow#triggering-a-workflow-from-a-workflow)

If you want GitHub to enforce this review path, configure a rule for `main` requiring a pull request and the **Test and build** status check.
