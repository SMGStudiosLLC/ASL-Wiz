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
| Rows of figures, tracking work | `desk.html` | Desk |

## Home

Readout first: what matters now, one sentence. Then the one lit pane, about the thing in progress. Then at most three groups. Nothing is on the home screen because there was room.

## Desk: keeping track of things

1. Readout: the total that matters and what is wrong with it. "You are owed **$10,090**. **$4,350** of it is **late**."
2. One lit pane about the thing to do next, with its button: "Remind Northwind". When nothing needs doing, it says so and the light rests in `good`.
3. `Filters`: a title, at most three chips, a search field.
4. `Table`, sorted by what needs attention first. One small action per line; more go in a menu.
5. The bar holds places only. Actions depend on the line, so they live with the line.

Marking something done is instant with Undo in a toast. The line leaves, the total counts down (`roll()`), and the light follows.

## What is next today: reminders, doses, classes, chores

1. Readout: the next thing and when. "**Metformin** in **40 minutes**". Do not repeat it below.
2. The lit pane holds the details and the one button, "Mark as taken". The light climbs as the time comes (the rule in `light.md`).
3. The rest of today as rows, done ones last. Late ones say how late, in a `caution` status, and stay on top.
4. Marking it done swells once in `good`, moves on to the next thing, and offers Undo. The last one of the day gets an `Empty` with a plain, warm sentence.
5. Say honestly what the app cannot do, such as remind while it is closed.

For health, never advise. A missed dose says what happened and where to ask: "Missed at 8:00. Your pharmacist can say whether to take it now." No streaks, no `alert`, no blame.

## Counting down: rest, cooking, focus, a turn in a game

1. The readout says what comes next, not what is happening now: "Next: **Squat**, **75 kg** for **5 reps**". The figures sit under it, `xl`.
2. The light is the time left: `level = share * 0.7`. It falls as time runs out, and that can be felt from across a room.
3. At zero: one `notice`, the figures become a word ("Go"), and the main button becomes the next step. On iPhone, `.sensoryFeedback(.success)`, and a Live Activity or a local notification for a phone in a pocket. On the web, keep the screen on with `awake`, offer a short sound that is off until asked for, and say plainly that the page cannot remind anyone once it is closed.
4. The bar holds the one step: Finish set, Skip rest. Adding time is a quiet button beside the figures.
5. Changing an amount between rounds is a `Stepper` with real steps: `<Stepper label="Weight" value={kg} step={2.5} min={20} format={n => `${n} kg`} onChange={setKg} />`.
6. Progress over weeks is a line under its sentence: "Your squat is up **15 kg** since **2 Nov**".

Start from `timer.html`, or in React from `Workout.tsx` (in `starters/react/examples/`, and among the examples inside an app).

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

Lead with the sentence, then the picture. Bars start at zero. A line whose values sit far from zero starts just below them, so change can be seen; set `min` to decide yourself. One series takes the home light's `beam`. For more, use up to five lights that also differ in brightness, and label the lines themselves instead of a legend. Compare with bars or a ring. Avoid circular bars. Figures line up on the right.

## First run

Skip the tour. Show one filled example the person can change, and teach the next thing at the moment it is useful.

## Loading

Under 0.3 seconds, show nothing. Up to a few seconds, the readout's own bars, with the light at 0.22 breathing. Longer, `Steps` or a progress bar with a real number. Longer than ten seconds, let them leave and tell them when it is done.

## Notifications

Three gentle batches a day beat a stream, and beat silence. Interrupt only for a person waiting, money, or safety. The first forty characters carry the whole message.
