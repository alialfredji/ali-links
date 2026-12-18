---
title: The story of Voicenotes Controls
date: 2026-11-07
summary: A Raycast extension that starts, saves and cancels Voicenotes recordings, built in one evening.
kind: story
project: voicenotes-controls
topics: [Building, Tools]
---

Most of my ideas, plans and daily reviews start as voice notes. I record them in Voicenotes, an app that turns what I say into text. And on my Mac I do almost everything through Raycast, a launcher where you press a shortcut and type a command.

Those two didn't really work together. There was a Raycast extension for Voicenotes, but it could only search notes, and it needed an API token I couldn't find anywhere. Voicenotes itself has one shortcut that both starts and stops a recording. I wanted separate commands I could trust: start, stop and save, and cancel.

On 7 November I saw it on my computer and thought, I can just build it.

## One evening

I let one agent write the plan and another do the building, and I mostly agreed with whatever I got. The plan had one firm rule. Don't ship a blind toggle under two names. If the extension can't tell whether a recording is running, it should say so and not guess.

It works by reading the Voicenotes window the way a screen reader does, through the Mac's Accessibility features, and pressing the right button. So it needs no token. It builds on the existing open source extension by Parzival and adds the recording commands on top.

The first version worked. Then I asked for one more thing. If Voicenotes isn't open, open it first and then start recording. Later that evening I asked Codex to check if it was safe to publish, because "I want to publish it to GitHub so I don't lose the code." Version 0.1.0 went up on GitHub at 23:08.

I recorded a short voice note about it that day: "I created the voice notes controls in Raycast, so it's easy for you to take any actions in Raycast." My first test recordings are still in my notes, with titles like "Raycast second save test note".

It took a couple of hours, and it felt effortless.

## More commands, and a break

A few days later it was working so well that I noticed what was missing. On 11 November I asked for a way to open the Dictations and Meetings sections in the app, and to copy my latest dictation. Search Notes and Ask AI came along too. "Love it. This works really well," I said, and version 0.2.0 was out just after midnight.

On 20 November it stopped working. I didn't know if Raycast or Voicenotes had changed something. It was Voicenotes. The app had updated itself to 2.4.5, and the extension only accepted an exact list of versions it had been tested on. So it refused every command, even though the app's buttons hadn't changed at all. The same thing had already happened twice, at 2.4.3 and 2.4.4.

The fix was to accept any 2.4 version, while still checking that every button it needs is there by name. It runs on my Mac again. That fix isn't in a release yet.

## Who it's for

People who use Voicenotes and Raycast on a Mac. It has nine commands and needs macOS 14 or newer and Node.js. It isn't in the Raycast Store, so you install it from the GitHub release with one script. It's unofficial and not made by Voicenotes or Raycast.
