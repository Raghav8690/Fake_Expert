# PlayRoom • creator research and alternate hooks

17 December 2026 · [Original scripts](Scripts-original.md) · Archived research for the first draft

The revised [build diary](Scripts.md) has its own [engineering notes and hook tests](Build-notes.md).

See the [character and animation brief](Character-and-animation.md) for the five user-supplied visual references. The [scriptbook](../../output/pdf/PlayRoom-After-Exams.pdf) has one page per voiceover.

## What I used

- **A serial story with a payoff in every part.** Instagram released a second Indian microdrama this month around creators taking chances. A separate Meta and Ormax report found that people frequently discover short dramas in their feed. Give a new viewer the premise in one sentence after the hook. The previous part supplies a joke or object, never required homework. [Instagram India, 10 December](https://about.fb.com/news/2026/12/instagram-launches-a-real-time-microdrama-celebrating-the-connections-behind-creative-collaboration/) · [Meta and Ormax](https://about.fb.com/news/2026/03/social-feeds-are-powering-indias-micro-drama-boom-meta-ormax-report/)
- **A playable puzzle and an anonymous narrator.** A [commercial analysis of 600+ selected indie game Reels](https://aubrium.com/blog/how-to-go-viral-in-indie-game-dev) reports that 84% showed no face and 93% featured on-screen text. Curiosity openings appeared frequently. The sample was selected for popularity, so these figures cannot tell us the odds of going viral. The practice round in part 2 lets viewers guess before getting the answer.
- **An ordinary problem, then a specific skill.** [A student developer's public creator portfolio](https://parth-builds-official.vercel.app/creator) connects learning with useful student projects. [A first-year builder's public game launch](https://www.reddit.com/r/IndianGaming/comments/1s5xb51/built_a_free_daily_browser_game_with_multiplayer/) asks players for specific feedback about returning to play. [An Indian indie studio](https://www.insyd.in/about) describes getting attention from showing gameplay. Borrow the approach. Write the actual problem in PlayRoom's own words.
- **Timely language.** [Later's 11 December Reels roundup](https://later.com/blog/instagram-reels-trends/) documents self-roasting recaps and jokes about personal quirks as languages. The joke here is fluency in postponing a project until exams end. [Google's December India gaming launch](https://blog.google/intl/en-in/company-news/technology/introducing-playground-in-india-create-and-play-custom-games/) also shows current interest from platforms in sharing playable web games in group chats. The announcement gives editorial context. Audience demand remains unmeasured.
- **Audience decisions with consequences.** The gaming study above includes a comment-led redesign. Our test is a specific question about Boost in part 8, then one original game rule in part 14. Let a viewer suggest a constraint and ask what a player can do about it. Get consent before using anyone's handle or quoting a real comment. No fake comments or promised builds.

## What the numbers support

Public Instagram pages did not expose recent, comparable per-account play counts. I used the [Instagram Agent Skill](https://github.com/Jakeschincariol/instagram-agent-skill) and its allowed secondary source, public YouTube Shorts. I checked titles and view totals for up to 12 recent public Shorts per channel on 17 December. The skill's `ig-viral/swipe.py` compared each view total with that channel's sample median. The input was the **public title**. It does not tell us what was spoken, how the first frame moved or how long people watched.

| Public comparison | Sample | Median views | One useful result | Creative decision |
| --- | ---: | ---: | --- | --- |
| [Plutato](https://www.youtube.com/channel/UCH9K0kAGvOdBjuSns5LQ_6g/shorts) | 12 | 64,056 | A [specific playable tutorial](https://www.youtube.com/shorts/sJUKJJDc84M) reached 1,349,629 views, or 21.07 times this median. | Teach the exact scoring trick in part 10. |
| [MakeGames4Fun](https://www.youtube.com/channel/UCWfIoSJqOzqUgwfTcYNGA4w/shorts) | 12 | 280 | A [multiple-worlds demo](https://www.youtube.com/shorts/fR2T6P--jQ4) reached 831 views, or 2.97 times this median. | Make the first shrinking board the reveal in part 9. |
| [PolyMars](https://www.youtube.com/channel/UCud4SwNoVHIi-f40pcmBKnA/shorts) | 8 | 120,300 | A [community takeover story](https://www.youtube.com/shorts/5d3ldmrLN8c) reached 483,269 views, or 4.02 times this median. | Let the audience propose a rule in part 14. |

Of 32 titles, seven cleared three times their channel median. Top and bottom groups of ten both had a median of seven words. The tool classified one direct comparison in the top group and one negative command in the bottom. It could not classify 27 titles, including several tutorials that named the exact thing being built. No winning formula is established. These are three uneven samples, across different audiences, dates and exposure times. Use the results as writing ideas. Hook scores measure text traits only.

## Search language to test

| Audience | Words worth testing in context | Where |
| --- | --- | --- |
| Someone who keeps postponing | after exams, first coding project, learning in public, game development in India | 01, 04, 14 |
| Friends looking for something to play | free browser games, no ads, no download, online party game, games with friends | 01, 02, 05, 06 |
| Beginners who like seeing the fix | React menu, game UI, mobile game design, Playwright test, GitHub Actions | 03, 04, 06, 08, 11 |
| Players who enjoy a dare | dodge your own ghost, 50/50 pizza, chain reaction, one shot, game ideas | 07, 09, 10, 12, 14 |

These are audience phrases and test candidates. No verified live ranking of Instagram keywords for India was available. Keep the spoken voice original and consistent. Before posting, compare the suggested phrases in Instagram search and the account's own Reels trends view where available. [Instagram's official trend and watch-time guidance](https://about.fb.com/news/2023/04/instagram-reels-trending-audio-and-gifts-updates/) explains the available signals.

## Learn from the first releases

Review comparable posts at the same age. Track average watch time against duration, shares per 1,000 accounts reached, profile visits per 1,000 reached where available, and comments that actually propose a clue, fix or rule. Keep profile link taps as a separate account-level signal unless the platform attributes them. If people leave before the answer, move the answer earlier. If they stay but do not play, test a clearer invitation in place of the question. Where [Trial Reels](https://about.fb.com/news/2024/12/trial-reels-try-content-non-followers-first-see-what-perfoms-best/) are available, compare two openers with the same body and payoff. Only test an approved Reel. No paid promotion or publishing is part of this draft.

## Production boundaries for later

- Stay anonymous. Use original PlayRoom branding and staged samples. Remove personal names, profile photos, schools, cities, private messages, local paths, author details, notifications, room codes, cookies and dashboards from any future material. Show only public dependency repos and a recreated, anonymized project tree. Never link the owner’s GitHub profile or the identifying project URL.
- Use one original adult student character and one licensed synthetic English voice across all 14 parts. After the first approved voice test, keep that exact preset, accent, speed and mic treatment. A small pause before the reveal works better here than rushing technical terms. Pronounce 6.5 as “six and a half”. Speak three-sixty for 360. The timing tool treats some of these as a single word.
- Future delivery target after approval is vertical 1080 × 1920, fluid 60 fps motion, continuous character proportions, readable subtitles and the same voice above quiet original sound. Keep essential words away from the right-side controls and caption area. No recording, animation, scene design or music is included in these drafts.
- Review the first script, then present only its scene plan. Generate only after approval of that plan. Repeat the approval step for each new part. A yes to one episode grants no approval for the rest.

## Hook tests and technical references

Each table compares three original spoken lines. Bold indicates the selected opener. Numbers are the skill's writing scores out of 100. Skill names below describe possible hook shapes. `ig-reel` checked phrasing and timing, `ig-human` checked the continuous spoken text and `ig-caption` checked the caption with the two indicated phrases. All timestamps are planning estimates. The tools cannot predict watch time.

<a id="reel-1"></a>

### 01 · After exams. Definitely.

| Spoken opener | Short text | Approach | Score |
| --- | --- | --- | ---: |
| **Your best idea's still in Notes?** | I'll start after exams | If This, Then Watch | 77.8 |
| I built 4 games. Zero ads. | It started with a lie | The Receipt | 54.8 |
| Start small. Skip the perfect setup. | What fits in a sentence? | Permission | 45.8 |

**Timing** · 83 words · 30.2 s · Opening 2.2 s · Caption phrases “free browser games” and “party game”

The first commits, the private room rules and the four games in the catalogue. “After exams” is the character’s running joke.

Start with the PlayRoom game catalogue. [Vite](https://github.com/vitejs/vite) builds its linked pages. The safe public project name is **PlayRoom**.

<a id="reel-2"></a>

### 02 · Who got the odd word?

| Spoken opener | Short text | Approach | Score |
| --- | --- | --- | ---: |
| **4 clues. Who's lying to you?** | One of these clues is off | Cold Open Demo | 84.4 |
| Can you spot the odd clue? | Four clues. One odd topic. | If This, Then Watch | 37.8 |
| My group project rewards bluffing. | Someone skipped the reading | Contrarian Flip | 34.2 |

**Timing** · 79 words · 28.7 s · Opening 2.2 s · Caption phrases “Fake Expert” and “online party game”

A fictional practice round using the Library / Bookshop pair in worker/content/pairs.ts. No player transcript.

`worker/content/pairs.ts` supplies paired topics. Try writing two clues that fit both words and one that gives the difference away.

<a id="reel-3"></a>

### 03 · The host gets homework

| Spoken opener | Short text | Approach | Score |
| --- | --- | --- | ---: |
| **Can Player 1 steal your secret?** | Whose secret is on this phone? | Cold Open Demo | 84.4 |
| Nobody trusts the host with 4 secrets. | Even the host gets one card | Nobody Tells You | 59.6 |
| I played all 4 friends. Alone. | Four windows. One suspect. | The Receipt | 54.8 |

**Timing** · 86 words · 31.3 s · Opening 2.2 s · Caption phrases “private room” and “TypeScript”

worker/game/private-match.ts builds individual views. CSS is a hypothetical mistake, never a claim that a live room leaked.

The UI uses [React](https://github.com/facebook/react). The room logic uses [TypeScript](https://github.com/microsoft/TypeScript). Look for the per-player `view` in `worker/game/private-match.ts`.

<a id="reel-4"></a>

### 04 · Works on my laptop

| Spoken opener | Short text | Approach | Score |
| --- | --- | --- | ---: |
| **Your first game works. For 1 person.** | The localhost incident | If This, Then Watch | 80.8 |
| Stop sending your friends localhost. | My game has one player | Negative Command | 52.2 |
| From my laptop to your phone. | Test on a separate address | Before And After, On Screen | 37.8 |

**Timing** · 86 words · 31.3 s · Opening 2.5 s · Caption phrases “GitHub Actions” and “Cloudflare Workers”

The deploy job in .github/workflows/ci-cd.yml tests both branches. Use the production hub for the profile link.

The workflow uses [actions/checkout](https://github.com/actions/checkout) and [actions/setup-node](https://github.com/actions/setup-node). [Wrangler](https://github.com/cloudflare/workers-sdk) publishes the Workers after the tests.

<a id="reel-5"></a>

### 05 · The group project

| Spoken opener | Short text | Approach | Score |
| --- | --- | --- | ---: |
| **Can you host 4 games without ads?** | Who pays for PlayRoom? | If This, Then Watch | 81.4 |
| 4 free games. Who pays the bill? | Zero ads. What's the catch? | Nobody Tells You | 62.6 |
| Your phone runs 3 of my games. | My cheapest teammate | Before And After, On Screen | 51.8 |

**Timing** · 85 words · 30.9 s · Opening 2.5 s · Caption phrases “browser games” and “Cloudflare Workers”

vite.config.ts, wrangler.hub.jsonc and worker/hub/index.ts. Free for players. The design targets free allowances. No lifetime cost or invented hosting bill.

[Vite](https://github.com/vitejs/vite) builds the files. The [hub Worker](../../worker/hub/index.ts) forwards room traffic. [Cloudflare’s asset billing guide](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) and [Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/) explain the difference between static delivery and metered services.

<a id="reel-6"></a>

### 06 · The group chat veto

| Spoken opener | Short text | Approach | Score |
| --- | --- | --- | ---: |
| **4 games. You're still saying 'you pick'?** | A dice roll with memory | If This, Then Watch | 84.4 |
| You pick. No, YOU pick. | The group chat stalemate | Mid-Sentence Start | 48.6 |
| Watch me reject my own game. | One less menu argument | Cold Open Demo | 36.6 |

**Timing** · 86 words · 31.3 s · Opening 2.5 s · Caption phrases “game hub” and “React menu”

src/hub/Hub.tsx filters out the current pick before drawing again. The group chat is a skit.

The [React](https://github.com/facebook/react) menu in `src/hub/Hub.tsx` picks from `games.filter(game => game !== pick)`. Remove the last suggestion before sampling again.

<a id="reel-7"></a>

### 07 · My past has hands

| Spoken opener | Short text | Approach | Score |
| --- | --- | --- | ---: |
| **Watch me lose to 10 seconds ago.** | I trained the enemy | Cold Open Demo | 80.2 |
| Can you outrun your last 10 seconds? | Worst enemy unlocked. You. | If This, Then Watch | 51.8 |
| And then my ghost copied my mistake. | The enemy is a replay | Mid-Sentence Start | 45 |

**Timing** · 88 words · 32.0 s · Opening 2.5 s · Caption phrases “Escape Your Past” and “browser game”

src/games/escape-your-past/scene.ts and tracks.ts. The demonstration is a scripted route. Capture that route later.

[Phaser](https://github.com/phaserjs/phaser) renders the arena. The track code stores the path locally for each ten-second wave.

<a id="reel-8"></a>

### 08 · The boss was my thumb

| Spoken opener | Short text | Approach | Score |
| --- | --- | --- | ---: |
| **My thumb killed me. Again.** | Move the menu. Save the player. | Cold Open Demo | 77.8 |
| More room, fewer buttons. Same phone. | My board needed breathing room | Before And After, On Screen | 39.2 |
| Can you dodge your own thumb? | Mobile design meets an actual hand | If This, Then Watch | 37.8 |

**Timing** · 76 words · 27.6 s · Opening 1.8 s · Caption phrases “mobile game design” and “joystick”

src/games/escape-your-past/index.tsx and player controls. The thumb is a character gag. No invented player feedback.

The joystick, board and Boost controls are in `src/games/escape-your-past/index.tsx`. Hold Shift or Space on keyboard. Test with hands covering both controls.

<a id="reel-9"></a>

### 09 · The last diamond

| Spoken opener | Short text | Approach | Score |
| --- | --- | --- | ---: |
| **You have 99 diamonds. Don't blink.** | Where is the exit? | Cold Open Demo | 80.8 |
| At 99, speed or invisibility? | One diamond from freedom | Head To Head | 47.6 |
| Can you survive the last diamond? | The walls are closing in | If This, Then Watch | 37.8 |

**Timing** · 80 words · 29.1 s · Opening 2.2 s · Caption phrases “Escape Your Past” and “survival game”

src/games/escape-your-past/boards.ts sets 100, 10 to 6 and a five-second grace period. Crush Club is board two.

The difficulty function `pace()` in `src/games/escape-your-past/boards.ts` uses collected diamonds as input. Watch the target, ghost count and refill delay change.

<a id="reel-10"></a>

### 10 · Pizza court

| Spoken opener | Short text | Approach | Score |
| --- | --- | --- | ---: |
| **This cut cost me 2 points.** | Pizza court is in session | Cost Confession | 81.4 |
| Your half versus my half. Ready? | One cut. No excuses. | Head To Head | 80.8 |
| Would you take the smaller slice? | Half means half | Cold Open Demo | 37.8 |

**Timing** · 75 words · 27.3 s · Opening 2.2 s · Caption phrases “Perfect Cut” and “daily shape puzzle”

Reproduced in the Perfect Cut rules with Practice pizza, seed 1. A horizontal line at y = 154.311 on the 400-unit board scores 98.00 when displayed. The crust dispute is a joke.

The geometry is local [TypeScript](https://github.com/microsoft/TypeScript). The score formula in `src/games/perfect-cut/rules.ts` is equivalent to twice the smaller percentage.

<a id="reel-11"></a>

### 11 · The missing swipe

| Spoken opener | Short text | Approach | Score |
| --- | --- | --- | ---: |
| **My pizza failed a 6.5-second test.** | A race with the screen | The Receipt | 77.8 |
| Watch this pizza delete my swipe. | The case of the missing cut | Cold Open Demo | 51 |
| And then my pizza failed inspection. | My test ate the swipe | Mid-Sentence Start | 45 |

**Timing** · 80 words · 29.1 s · Opening 2.5 s · Caption phrases “Playwright test” and “GitHub Actions”

The mobile test waited 6,500 ms for the result. The fix in tests/integration/hub.test.mjs waits for requestAnimationFrame after changing the viewport.

[Playwright](https://github.com/microsoft/playwright) simulates the input. The test waits one animation frame after a viewport change. The timeout itself was never the fix.

<a id="reel-12"></a>

### 12 · Seven degrees

| Spoken opener | Short text | Approach | Score |
| --- | --- | --- | ---: |
| **7 degrees saved my shot. Watch.** | One shot. Can I hit 16? | Before And After, On Screen | 80.8 |
| Stop aiming at the first domino. | Try the ceiling | Negative Command | 54.6 |
| Watch 7 degrees save my game. | Can you hit 16? | Cold Open Demo | 54.2 |

**Timing** · 79 words · 28.7 s · Opening 2.2 s · Caption phrases “One Move” and “physics engine”

Local simulation using src/games/one-move/round.ts. First domino, seed 0. At 180 degrees there were 11 hits. At 187 there were 26. Other seeds can differ.

[Matter.js](https://github.com/liabru/matter-js) comes through [Phaser](https://github.com/phaserjs/phaser). Recheck with `new Round(0,0)` at 180 and 187 degrees. Change only the angle.

<a id="reel-13"></a>

### 13 · Permission to skip

| Spoken opener | Short text | Approach | Score |
| --- | --- | --- | ---: |
| **I made Skip work without WhatsApp.** | One button. No group spam. | Cold Open Demo | 74.2 |
| Would you trade 1 skip for spam? | The price of a skip | If This, Then Watch | 55.4 |
| You owe me zero WhatsApp invites. | You can say no | Permission | 51.8 |

**Timing** · 77 words · 28.0 s · Opening 2.2 s · Caption phrases “skip without sharing” and “WhatsApp invite”

src/games/one-move/Pickers.tsx and progress.ts. A user can move forward without sending a message. The class group is a fictional gag.

The [React](https://github.com/facebook/react) invite dialog and the progress rules separate opening a link, advancing a level and actually winning it.

<a id="reel-14"></a>

### 14 · The fifth game is open

| Spoken opener | Short text | Approach | Score |
| --- | --- | --- | ---: |
| **Still hiding game 5 in your Notes?** | I'll start... today? | If This, Then Watch | 84.4 |
| 4 games down. You pitch the fifth. | The comments are open | The Receipt | 58.4 |
| Can your weirdest idea become game 5? | One button. One ridiculous rule. | Cold Open Demo | 51.8 |

**Timing** · 87 words · 31.6 s · Opening 2.5 s · Caption phrases “free online games” and “game development”

The chai game is a new, unbuilt example. The invitation opens a discussion only. No one has been promised a feature or a build.

The [Instagram Agent Skill](https://github.com/Jakeschincariol/instagram-agent-skill) helped write and test this series. Keep game ideas as text pitches until a new game is agreed.
