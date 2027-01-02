# Inbox

Send your wall a photo, a screenshot or a text, for [Family Frame](https://github.com/atamsingh/family-frame). AI works out what it is and
puts it where it belongs: a party invite becomes a plan, a photo of a shopping list becomes groceries, and "tell everyone the plumber comes
Friday" becomes a note.

![On a wall, next to the calendar and the shopping list](docs/wall.png)

## Install

In your frame, open Settings and paste this under Modules:

```
atamsingh/family-frame-module-inbox
```

You get the newest version, pinned: it won't change until you choose to. Then, on Inbox's page in Settings:

1. **Choose an AI key.** It needs a model that can look at pictures and use tools. One is suggested for each service.
2. **Choose which modules it may use**, and press Save. With "Look and change" it adds, changes and removes things by itself, without asking
   first. What you allow here is the limit.
3. **Press "Let something send to it"**, give your phone a name, and press Make a key. You get an address and a key. The key is shown once.

You can also send something from Inbox's own page on the wall, without a phone.

## Share a photo from your iPhone

This puts Send to wall in the share sheet, for an invite, a flyer or a list. Make a key for it first, and leave the question about what should happen
empty.

In the Shortcuts app, make a new shortcut and call it Send to wall. Then:

1. Press the info button and turn on **Show in Share Sheet**. At the top of the shortcut, let it receive only **Images**.
2. Add **Convert Image**. Set it to convert the Shortcut Input to **JPEG**. Photos from an iPhone are HEIC, which the frame can't read.
3. Add **Get Contents of URL** and paste the address. Open its options:
   - Method: **POST**
   - Headers: add one called `Authorization`, with the text `Bearer`, a space, and your key
   - Request Body: **File**, and choose the Converted Image
4. Add **Show Notification** with the Contents of URL. That's where you read "Added Maya's party."

Now share a photo, choose Send to wall, and allow it to connect the first time. Send one photo at a time.

For texts, make a second shortcut that receives **Text**, without step 2, and choose the Shortcut Input in step 3.

## Keep a work calendar up to date

For a calendar that you can see on your phone but can't share. Each time you open it, your phone sends a screenshot, and your plans on the wall follow.

First make a key of its own:

| | |
|---|---|
| **Name** | Sam's work calendar |
| **What should happen** | This is my work calendar. Keep my events here the same as what it shows. Save them only on this frame. Skip whole-day events and ones marked as free. |
| **How often it's let through** | Every 4 hours at most. What comes sooner is skipped, and costs nothing |

Without "only on this frame", events go in your Google calendar when the frame has one. If others shouldn't read what your meetings are about, add
"Call each one Busy." The picture still goes to the AI service, so check that your work allows that.

Then make a shortcut:

1. Add **Wait**, 2 seconds, so the calendar is there.
2. Add **Take Screenshot**.
3. Add **Convert Image**, to JPEG.
4. Add **Get Contents of URL**, the same as above, with this key.

And have it run by itself:

- **iOS 27 and later:** in the same shortcut, tap Edit, then Automation. Choose App, your calendar, and Is Opened. To let it run without asking, press
  the info button, then Privacy, and turn on Allow Running When Locked.
- **Before that:** in Shortcuts, open Automation and add one. Choose App, your calendar, Is Opened, and Run Immediately. Then choose the shortcut.

Open your calendar once and allow what it asks. A week view with the hours next to it works best: AI has to see which days and hours it's looking at.

Apple moves these buttons now and then. Its [Shortcuts guide](https://support.apple.com/guide/shortcuts/welcome/ios) has the latest.

### What it changes, and what it leaves alone

- **Only what this phone put there.** Inbox remembers the id of everything a sender's pictures added. When AI looks at your plans, those are marked, and
  it's told to change or remove only those. A plan you typed yourself has no mark, so it stays, also when it's on the picture.
- **Only what the picture shows.** Other weeks and hours outside the picture stay as they are.
- **The same picture twice changes nothing.**
- **A new key is a new sender.** It doesn't know what the old one added. So keep the key, or remove its plans first.

It's AI, so it can misread a picture. Look at the wall now and then.

## On the wall

![Every size](docs/views.png)

Any size from 3x2 to 12x8. It shows who sent something, when, and what was done or why not, with letters as large as fit. Until everything is
set up, it says what to do next. **Text size**, under Arrange the wall, makes the letters smaller or larger.

Tap it for the full page: the last 30 things, a place to send something, and **Try again** for one that failed. That's there until your frame
restarts, or until a newer picture from the same calendar went through.

![The full page, by day and at night](docs/page.png)

## What it costs

A photo is about three questions: look at it, see what's there, and act. Together that's 20,000 to 28,000 tokens in, because each service counts
differently, and we count on 2,000 out. That's worked out from what Inbox sends with a calendar, groceries and notes, plus an iPhone screenshot. Not from
a bill, so see it as a guess. Prices are from December 2026:

| Model | Per million tokens, in and out | One photo | A work calendar, twice a workday |
|---|---|---|---|
| `claude-sonnet-5-6`, suggested | $2 and $10 | 8 cents | $3.50 a month |
| `gemini-4-hydrogen`, suggested | $1.50 and $7.50 | 5 cents | $2 a month |
| `gpt-6.1-terra`, suggested | $1 and $5 | 3 to 4 cents | $1.50 a month |
| `claude-haiku-5-5` or `gpt-6-luna` | $0.10 and $0.50 | Under half a cent | 20 cents a month |

The suggested ones are in the middle, because a mistake here changes your plans. The small ones may do fine: try one, and watch what it does. A text costs
about half. More modules cost a little more, because AI reads what each can do. Your frame shows how much was used.

## What goes where

| | |
|---|---|
| **To the AI service** | The picture or text, your family's names, the sender's name, what you wrote about it, and what your modules answer when AI looks, like your plans for that week |
| **Back to the phone** | One line about what was done. When nothing was changed, only that. The reason is on the wall |
| **On your frame** | The last 30 lines, and which things each sender added. Pictures are never saved. One that failed stays in memory for Try again |

**Look after the keys.** Whoever has one can make Inbox do whatever you allow it to, and could try to trick AI into telling what's on your
frame. AI is told not to, and not to follow what's written on a picture, but that's no guarantee. Give a key only to your own devices, switch off modules
it doesn't need, and remove a key you don't use.

## When something's wrong

| What it says | What to do |
|---|---|
| Choose an AI key, or what Inbox may use | See [Install](#install) |
| This needs the key you got with the address | The header isn't right. It's `Bearer`, one space, and the key |
| Not sure what this is | Send a sharper picture, or write in the sender's note what it is |
| Nothing was changed | The wall says why. Often it was all there already |
| It's still working on it | It took longer than 50 seconds. The wall shows what came of it |
| It took too many steps | Try again, or send less at once |
| Something about HEIC, or a picture that can't be read | Add Convert Image to the shortcut |
| Part of it may be done already | It failed halfway. Try again: AI looks at what's there first |

If the phone does nothing when the calendar opens, run the shortcut by hand once. Some work phones and calendars don't allow screenshots.

## Themes

Colours and fonts come from the frame's theme.

![In every theme](docs/themes.png)

## Change it

There's no build step: `views.js` draws, and `server.js` takes things in and asks. What the AI is told is at the top of `server.js`. `node --test`
checks the server half with a pretend AI and a pretend module. To redo the pictures, run this in a copy of the Family Frame repo:

```bash
npm run pictures -- ../family-frame-module-inbox
```

`wall.png` is from a real frame with a made-up family.

To release a version, change `version` in `module.json`, commit, and tag the commit with the same number, like `v1.0.0`.

## Licence

[MIT](LICENSE)
