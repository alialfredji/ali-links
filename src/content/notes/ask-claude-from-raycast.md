---
title: Raycast's quick AI, on my own Claude plan
date: 2026-12-18
summary: I built Ask Claude, a Raycast extension that gives me Raycast-style AI answers and commands through the Claude plan I already have.
kind: note
project: ask-claude-raycast
topics: [Tools, Building]
origin: Written from a voice note and my coding sessions.
---

Raycast, the launcher I use on my Mac, has its own AI features. You ask a question or run a short command, like fixing the spelling in a text, and the answer shows up right there in Raycast. I really like them. But I wanted to use my own Claude subscription for that.

So on 24 November I built Ask Claude, a Raycast extension that does the same thing through Claude Code, the Claude command line tool I already have signed in on my Mac. No API key and no Raycast Pro.

I told Claude I wanted it to be smooth and work really, really, really well. The first version didn't. It kept telling me I needed to log in. Once that was fixed, I asked for one more thing. Let me edit and add my own commands, and choose the model and the effort for each one.

Now the first words of an answer show up within about a second and a half. Follow-up questions keep the context.

I put it on GitHub the same day, after a security check, so if I want to share it with anybody in the future, it's there. Now it's public. I will be using it much more moving forward.

You need Raycast, Node 22 or newer and Claude Code signed in.

```sh
git clone https://github.com/alialfredji/ask-claude-raycast
cd ask-claude-raycast
npm install
npm run install:local
```
