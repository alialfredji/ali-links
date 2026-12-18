---
title: The story of convos
date: 2026-06-03
summary: A command line tool to search and resume my AI coding conversations, whichever tool I had them in.
kind: story
project: convos
topics: [Building, Tools]
---

I use a lot of AI coding tools. Claude Code in the terminal, GitHub Copilot in VS Code, Cursor, Codex, OpenCode. Different subscriptions, some for private things and some for work. Each tool keeps its own history, in its own format, in its own folder.

That was fine until I needed something back. A conversation from a couple of weeks ago, where I had the context I need now. Which tool was it in? Which folder? I need to jump to that specific conversation in that specific directory whenever I need it.

I didn't find a tool for that. Maybe I didn't search well enough. So I was like, okay, let's build it myself.

## The first afternoon

On 3 June I explained exactly what I wanted to Claude, and we iterated a couple of times. The first version only read Claude Code. You type `convos` and get a list of every conversation with its folder, title and date, and a preview of the transcript. Press enter and it goes to the right folder and resumes that conversation.

Each tool plugs in as its own small file, so adding more was easy. Within half an hour OpenCode and oh-my-pi, another coding agent, were in. Both needed a fix right away, because convos was reading from places those tools no longer use. OpenCode had moved its sessions into a database. The next morning I added GitHub Copilot, both the command line version and VS Code.

It went on GitHub with a Homebrew install. Homebrew is the usual way to install command line tools on a Mac. When I wrote the launch post, I called it an early, early beta.

## Adding what I was missing

Most of what came after was me running into a wall.

In June I started using Cursor more, so I added it. Then opening a Cursor session did nothing. It had to resume through Cursor's own command line tool instead.

At the end of June I wanted more than finding one conversation. I wanted to find all the sessions from the past week and dig into each one. So convos got exports made for agents. A short catalog, and a compact digest per session that is five to ten times smaller than the raw files, so an agent can read a week of work without choking on it.

In July it learned to search inside the conversations, not only their titles. Every message and tool call goes into a full-text index on my Mac, so search stays fast. In August it got Codex.

In December it started crashing with "database is locked" when several copies ran at once. Version 0.6.0 fixed that. It also shows where each session started, like the terminal, a desktop app, VS Code or an automated job, and hides script runs by default.

## How I use it

It solved my own problem. I search old sessions to find the context I'm looking for. I ask an agent to use it and tell me what I worked on today, or to go through a whole week. It helps me find topics to write about. And it shows me where things went wrong with AI, so I can improve my workflows and the way I communicate with it.

It supports seven tools now: Claude Code, Codex, Cursor, OpenCode, oh-my-pi, and GitHub Copilot in the terminal and in VS Code. It's free and open source, under the MIT licence.

```sh
brew install alialfredji/tap/convos
```

If you have the same problem, give it a try.
