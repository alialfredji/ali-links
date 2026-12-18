---
title: Searching all my browser history from Raycast
date: 2026-12-18
summary: I built a Raycast extension that searches every page I visited in Chrome, Arc, Brave and Safari, plus a small command for the terminal.
kind: note
project: browser-history
topics: [Tools, Building]
origin: Written from a voice note and my coding sessions.
---

Raycast is the launcher I use on my Mac. I already search my files with it. I wanted to do the same with my browser history. All of it, from Safari, Chrome, Arc and Brave in one search. Then go directly to the link.

So on 9 December I built a Raycast extension for it. I asked Claude for a mock and a plan first, so I could see how it would look. When it looked good, I approved it. Then I told it to build all of it while I left the computer.

Now I can find any website or link I recently visited, or anything I would like to go back to. Enter opens the page in the browser and profile it came from. When typing doesn't find it, I can describe the page and ask Claude to find it.

There is also a small command called `bh` for the terminal. It uses the same search, so Claude Code, the AI coding tool I use, can look through my history too.

Everything stays on the Mac. Only the Ask Claude part sends page titles and sites to Claude.

This is really, really valuable for me. It makes it much easier to deal with all those links.

The code is on [GitHub](https://github.com/alialfredji/browser-history-raycast). You need Raycast and Node 22.18 or newer.

```sh
git clone https://github.com/alialfredji/browser-history-raycast
cd browser-history-raycast
npm install
npm run install:local
npm run install:cli
```
