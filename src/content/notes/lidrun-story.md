---
title: The story of Lidrun
date: 2026-12-15
summary: A small Mac app that keeps coding agents running with the lid closed, from first message to a signed release in one day.
kind: story
project: lidrun
topics: [Building, Tools]
---

I use Claude Code and Codex most days. They're coding agents, AI tools that read your code, write changes and run commands on your computer while you do something else. I start a long task, and I want to be able to close the laptop and walk away.

That's where it broke. Close a MacBook and it goes to sleep, and the agent stops in the middle of its work. I already used `caffeinate` a lot, a command built into the Mac that keeps it awake. But it doesn't help once the lid is closed.

## "I want this built for myself"

There are small apps for this, but I wanted my own, one I could change. On the morning of 15 December I wrote to Claude, "I want this built for myself," and asked it to agree the plan with me before building.

We decided a few things fast. No phone alerts. Let the Mac sleep when the battery hits 20%. Call it lidrun. Make the repo public, with screenshots, "so we can easily explain to people what this is."

Then I said build it, and give me proof that it works.

The first commit landed at 10:08. A menu bar app, a background service, and a small helper with admin rights. The helper is needed because macOS always sleeps when the lid closes, unless something with admin rights tells it not to. It has a safety switch. If it hears nothing from the app for 30 seconds, normal sleep comes back, so a crash can't leave a Mac running hot in a bag.

## Using it, and fixing what I found

Once it ran on my Mac, I kept finding things. It didn't cover what I use `caffeinate` for yet, so it got a Stay awake option that also works with the lid closed.

It looked old. I told Claude, "I don't want it to look like an application from 2010." The cause was technical. The build was stamped with an older macOS version, so macOS 26 drew it in the old style. Once that was fixed, it got the new look.

Clicking a session didn't take me to the right place. I use Warp, a terminal app, with many tabs open, and that's where I want to land. Now each session shows its own name, and a click goes straight to its tab or window in Terminal, iTerm2, Ghostty, cmux, Warp, VS Code or Cursor.

It also didn't notice when an agent was done and waiting for my reply. Now it shows "done, your turn" or "needs your OK", and those sessions come first in the list. I also asked for a Raycast extension.

And I asked it to clear out any jargon "that feels like AI". Version 0.4.1 is mostly plainer words.

In the afternoon we built a small website on GitHub Pages. I wanted the app on the page to be clickable, so people get the feeling of it before they install it. Then we signed and notarised it with Apple, so it opens without a warning.

Version 0.4.2, signed by Apple, was out at 14:39. The next day I moved the site to [zayl.dev/lidrun](https://zayl.dev/lidrun/).

## What it does now

Lidrun keeps the Mac awake only while an agent is working, also with the lid closed. When an agent stops to ask you something, it holds for 5 more minutes, then lets the Mac sleep until you answer. It lets go at your battery floor or when the Mac gets too hot. There's a command line tool and the Raycast extension. Everything stays on your Mac, with no account and no server.

It's for anyone who runs Claude Code or Codex on a MacBook with macOS 14 or newer. It's free and open source, under the MIT licence.

I should have started that day on my agency website. I ended up building this instead. I would say that's good. It's something that will be very useful for me moving forward, and hopefully for other people who use agents too.
