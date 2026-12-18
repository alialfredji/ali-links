---
title: The story of Focused Break
date: 2026-10-16
summary: A Mac focus timer that messes up my screen when it's time for a break, so I actually take it.
kind: story
project: focused-break
topics: [Building, Tools, Life]
---

I have used Session, Pomodoro timers and the focus timers in Raycast. They all work the same way. You pick a time, you work and you take a break when the session ends.

My problem is the moment the session ends. I'm in the middle of something, or I haven't finished what I wanted to do, so I skip the break and start a new session. Even if I have been sitting there for two hours. Some days I take the breaks properly. Other days I just want to continue, and my mind never gets the rest it needs.

In October I saw a LinkedIn post with a video of a black hole moving across someone's screen. The text bent around it, and you couldn't read what they were working on. The post said a developer built it to stop himself from overworking. I saw it a bit differently. I wanted something that makes me take a break. A real one.

## A video as the brief

I downloaded the video, copied the post and opened a session with Codex, OpenAI's coding agent. I gave it both, plus what I wanted. A Mac app where I choose a focus time and a break time. When the break starts, a black hole sucks in my screen, and I can't stop it for the first 10 to 15 seconds.

I didn't think it through much, and I didn't choose the stack. I'm no Mac developer. I just had a picture of what I wanted, and I let it build. It picked SwiftUI and Metal, Apple's tools for app windows and fast graphics.

The first prototype ran on the afternoon of 15 October. Its first name was Event Horizon.

## Getting the gravity right

The gravity was wrong. I told it, "It doesn't feel like gravity from a black hole." You could see a ring around the effect, and when it got big it went outside the screen. So I asked it to look up how a black hole actually pulls on light, and to show me the old and the new effect side by side in a browser before changing the app.

Then I wanted more. Why always a black hole? I wanted my own image or GIF. I found a GIF of a dog taking a coffee break and made it the default. When a break ended, the app stayed hidden in the background, so I asked for it to come to the front so I start the next session.

Around midnight it was renamed Focused Break and got an icon based on that GIF. The next morning I looked at the controls again. Too many dropdowns and icons, everything the same colour. "All in all, the majority of it is golden," I said, but the break settings needed a clear section of their own. So starting a session came first, and the appearance settings moved to the side.

It went public on GitHub that morning, 16 October, as version 0.7.1.

## How I use it

Usually I set the break to 5 minutes and the lock to 15 seconds. Sometimes I increase it to 30. It works really well, and it actually stops me. I sit there, annoyed because I really want to continue, and then I see, okay, I need to take this break. I go drink water or take some notes, and then I come back.

There's still a way out. I can quit the app. But that is one more decision, and so far it has been enough to get me up.

It's for anyone on a Mac who keeps skipping breaks. Focus sessions from 2 to 120 minutes, a lock from 5 to 300 seconds, and a black hole, the coffee GIF or your own image. No account, and your settings stay on your Mac.

What I want people to see is where it started, with a video someone posted. It could just as well be an animation on a website or a feature in a product you like. You can take that, explain what you want from it and build your own version.

I wrote the full build story, with the videos, in [I kept skipping my breaks. So I built something harder to ignore.](https://alialf.substack.com/p/i-kept-skipping-my-breaks-so-i-built)
