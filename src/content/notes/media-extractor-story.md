---
title: The story of Media Extractor
date: 2026-12-18
summary: Sometimes I only want the video or the transcript from a social link, so I pulled that part out of an older tool and made it its own app.
kind: story
project: media-extractor
topics: [Building, Tools]
origin: Written from my voice notes.
---

I had built a tool for saving any link I find. It's kind of buggy sometimes, but its core is to extract the data from social links.

Then I noticed that sometimes I just want the video, or the transcript of a video, so I can give it to AI as context. I never want to save it. So on 14 October I said in a voice note that the extraction could be its own app. A web page where you paste a social link and get back what's in it, as generic as possible, so everybody can use it.

## Building it with agents

I started with YouTube and got that working first. Then every platform got its own GitHub issue and branch, with a preview link to try it. Coding agents, AI tools that write and test code, built each one. I opened the preview, tried real links and approved before anything was merged.

It was tedious. At one point I had eight pull requests going at the same time and notifications in several places, and I didn't know where I should be looking. I felt I needed one board to look at.

I first ran the agents through one setup and got really frustrated. Then I moved the work to Orca, an app for running many coding agents side by side, and it worked much, much better.

## Done, now use it

On 14 November I said, "I think it's done. I don't want to do much more work on it. It's time just to use it."

Now I paste a YouTube, Instagram or LinkedIn link, and Threads, X and Substack work too. I get back the text, the transcript, the images and the video. If a video has no captions, it can make a transcript from the audio, if you add a key for Groq, a speech-to-text service. AI tools like Claude can call it directly as well.

It runs on your own computer. You need Node 24, yt-dlp and FFmpeg.

```sh
git clone https://github.com/alialfredji/media-extractor-tool
cd media-extractor-tool
npm ci
npx playwright install chromium
npm run dev
```

Then open http://127.0.0.1:5173.
