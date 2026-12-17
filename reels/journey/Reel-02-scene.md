# Reel 02 · One code, two groups

**Review only** · 38 seconds before pauses · [Voiceover and caption](Scripts.md#part-2) · [Local test](Build-notes.md#evidence-2)

The audience should be able to explain why creating and joining behave differently with the same code. This local demonstration uses fictional identities. Show only the staged seat labels.

## Voice and edit

Keep the student in the mustard hoodie. Open on the duplicate. Tell a classmate what you just tested. Pronounce CAKE42 as “cake forty-two” and MUGS37 as “mugs thirty-seven”. Leave POST and 409 on screen. Never read out punctuation, code or URLs.

Use a warm desk for the people and an ink-blue board for the request. Keep every room and its color in place as the diagram develops. Use a quiet tick for each hop. Drop the music under the duplicate. The visual action should still make sense on mute.

## Voiceover

```text
2 groups. Same code. Wrong room?
I forced a duplicate in a local test.
Remember the four friends in Fake Expert?
When they tap Create Room,
PlayRoom sends a request to my game Worker,
a bit of code running on Cloudflare.
It picks six random characters. Here, Cake Forty-Two.
I use that code to find one Durable Object.
It remembers who's in that room.
I save Blue's seat. Group 2 rolls Cake Forty-Two.
Surprise group project?
Nope. The room says, "Already taken."
So my Worker tries again. Mugs Thirty-Seven.
And when a friend joins Cake Forty-Two?
Group one. Could an eight-character code repeat too?
```

## Shots

| Seconds | Beat | Picture | Performance |
| --- | --- | --- | --- |
| 0.0–2.2 | The duplicate | Blue and orange phones drop CAKE42 on the same desk. The student looks from one to the other. | Three quick beats. Pause on “wrong room?” |
| 2.2–7.6 | Local test | A switch marked “force repeat” clicks on. Pull back to the four friends from Fake Expert. | Stress “forced”. This is a test. |
| 7.6–14.9 | The tap | Follow POST /api/rooms from the phone to the hub Worker and through its binding to the game Worker. | Explain “Worker” once in plain English. |
| 14.9–21.1 | One address | Six character slots click into CAKE42. A single box marked Durable Object opens a player list. | Slow down for the new term. Let it sit. |
| 21.1–26.5 | First seat | Blue sits under CAKE42. Orange sends Create. Both arrows land at the same room. | Say the second code just like the first. |
| 26.5–29.8 | Conflict | A red 409 appears beside Orange. Blue stays seated. The student winces. | Dry “Surprise group project?” Pause. Quiet “Nope.” |
| 29.8–32.4 | Retry | The orange request returns to the Worker. MUGS37 opens with its own orange seat. Keep both codes visible. | One small click. Resolve the music here. |
| 32.4–34.9 | Join | Teal taps Join for CAKE42. Add a teal seat beside Blue. Orange stays put. | Emphasize “joins”. Pause before the result. |
| 34.9–37.8 | One question | Six slots grow to eight. Show “Can longer codes repeat?” above the brand handle. Loop into matching codes. | Let the question hang. Keep the last beat clear. |

## Creator reply

Yes. Eight characters make a repeat less likely, but a random choice can still repeat. In PlayRoom, creation checks whether the room already exists. When four choices in a row were occupied in the local test, the request stopped with a busy response. Joining is different because the same code is supposed to lead you back to the same room.

**Cover copy** · SAME CODE. WRONG ROOM?

**Caption**

```text
What would you expect if I used 8 characters instead of 6?

I forced a room code collision in a local PlayRoom test. A Cloudflare Worker tried a second code. Joining the first one still reached the original room.

Building PlayRoom 02 / 14 - @playroom.gamingworld
#PlayRoom #BuildInPublic #BackendDevelopment
```
