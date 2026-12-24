# How it talks

Like a capable friend who respects your time. Short, exact, warm when something good happens.

## Readouts

Mark facts in bold. Glue stays plain. Read it aloud: it has to be a sentence a person would say.

- Good: "**21°** now in **Baku**, feels **17°**"
- Good: "Dinner is at **7:30** and you still need **a table**"
- Bad: "Temp: **21°** | Location: **Baku**"

Three facts is comfortable. Five is a paragraph, so split it or use a list.

## Buttons

Name what happens, with the thing it happens to when there is any doubt: Save trip, Send, Leave now, Delete 24 photos. The second button says the alternative: Keep them. Not Cancel, when Cancel could mean either.

While it works, the label changes to the doing word: Saving. When done, to the done word: Saved.

## Errors

What happened, then what to do. No apology, no blame, no code.

| Instead of | Write |
| --- | --- |
| Oops! Something went wrong | Could not save. You are offline, so we kept it on this phone |
| Invalid email | Add the part after the dot, like .com |
| Error 403 | This trip belongs to Ana. Ask her to share it |
| Are you sure? | Delete 24 photos for good? They leave every device you own |

## Empty

Say what will be here and how it gets here. "Orders show up here the moment a shop sends them." One button.

## Permission

Ask at the moment it is useful, and say what it does for the person. "Use your location to say when to turn?" with "While using the app".

## AI

- Say what it did, not how it feels. "Booked Lupa for 7:30", never "I'm so excited to help".
- When it is unsure, it says so in the first person: "I am not sure this is the right Ana." That wording makes people check, which is what you want.
- Before anything other people will see, or that costs money, it shows exactly what it will do and waits.
- Every finished action has Undo or a plain way back.

## Mechanics

Money and dates follow the person's own country: `new Intl.NumberFormat(undefined, { style: 'currency', currency })`, `new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' })`, and in SwiftUI `.formatted(.currency(code:))` and `.formatted(.dateTime.month().day())`. Say "tomorrow" and "in 3 days" within a week, a date after that. Cents only when they are not zero. A number never parts from its unit at the end of a line: `Readout` in React ties them, and in HTML write `75&nbsp;kg`.

Sentence case everywhere. No all capitals. Digits, not number words, on screens. 6:40, not 06:40 PM (follow the person's own clock). Units with a space, except degrees and percent. Straight quotes in code and copy. No long dashes. No exclamation mark except for a win the person cares about, once.
