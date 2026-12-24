# Screens

Start from the closest file in `guide/screens/`. Each is one self-contained page.

| Asked for | Start from | Shape |
| --- | --- | --- |
| A map, camera, player, live view | `drive.html` | Stage |
| Something to glance at | `weather.html` | Instrument on a page |
| A home screen, an assistant | `today.html` | Page with a prompt in the bar |
| An editor or builder | `make.html` | Stage, conversation as the card |
| One number that changes | `timer.html` | Full-screen instrument |
| Settings, profile, lists | `customize.html` | Page of lists |

## Home

Readout first: what matters now, one sentence. Then the one lit pane, about the thing in progress. Then at most three groups. Nothing is on the home screen because there was room.

## Something an AI does for you

1. The prompt lives in the bar.
2. On send, the words appear at once as `sill-said`. A pane lights up with `work` and lists real steps.
3. Take over and Stop are always there while it runs.
4. Before anything others will see or that costs money: a pane that shows exactly what will go out, with one solid button naming it, "Send to 4 people".
5. Done: the title becomes the result, the light turns `good` with one swell, and Undo replaces Stop.
6. Failed: the light drops, the title says what did not happen and what is still true: "Stopped. Nothing was booked."

Write uncertainty in the first person ("I am not sure..."). Do not add citations or explanations only to look trustworthy; people trust those even when they are wrong. Make checking one tap.

## Sign-up

Let people do the first real thing before asking for an account. Then one field per screen on a phone: email, then code. No password if you can avoid it. The code field accepts a paste and uses `autocomplete="one-time-code"`.

## Forms

One column. Group by what the person is thinking about, not by your database. Mark what is optional, not what is required. Check a field when the person leaves it, never while they type, and stop showing the error the moment it is fixed. Keep what they typed, always. The solid button stays enabled; pressing it early moves to the first field that needs something and says why.

## Paying

Total first, as a readout: "**$39** today, then **$39** each month". What they get, in three rows at most. The way to leave, in plain sight: "Cancel any time in Settings". Platform pay buttons first. The light is off until everything is chosen, then rests. While paying, `work`; after, `good`, and the screen ends on what they can do now, not on a receipt.

## Settings

Lists. Groups have names people would say: "Tonight", "Your things". A switch acts at once. Anything that deletes sits alone at the bottom, in `alert`, and has an undo period when possible.

## Search

The field in the bar or at the top, focused when opened. Before typing: recent things. While typing: results from the first letter, best one first. Nothing found: say what was searched, and offer the nearest thing.

## Numbers and charts

Lead with the sentence, then the picture. One series takes the home light's `beam`. For more, use up to five lights that also differ in brightness, and label the lines themselves instead of a legend. Compare with bars or a ring. Avoid circular bars. Figures line up on the right.

## First run

Skip the tour. Show one filled example the person can change, and teach the next thing at the moment it is useful.

## Loading

Under 0.3 seconds, show nothing. Up to a few seconds, the readout's own bars, with the light at 0.22 breathing. Longer, `Steps` or a progress bar with a real number. Longer than ten seconds, let them leave and tell them when it is done.

## Notifications

Three gentle batches a day beat a stream, and beat silence. Interrupt only for a person waiting, money, or safety. The first forty characters carry the whole message.
