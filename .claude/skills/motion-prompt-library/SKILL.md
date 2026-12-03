---
name: motion-prompt-library
description: Reference library of real, proven prompts for code-drawn motion videos (Remotion, HyperFrames, GSAP, Manim, Three.js, canvas) and the videos they produced. Use when planning or writing a motion-graphics scene, title card, explainer animation, transition or full video and you want proven reference prompts, styles or directing language. Covers five public libraries (createmotion.io, scenes.design, motion-graphics.org, Codearia motion prompts, awesome-opus-5.5-video-prompts), with one bundled locally for offline search.
---

# Motion prompt library

Five public libraries of prompts that people used to make videos with Claude, each next to the video it produced. Use them to **find a proven starting point, learn the directing language, then write a new TCP prompt**. Do not reproduce another creator's video or signature look as a TCP episode.

## The five sources

| # | Library | What it has | How to use it | Where |
|---|---|---|---|---|
| 1 | **Motif** | 861 prompts from real posts, each next to the video Claude made from it | Browse or search the listing; open an entry for the full prompt and video | https://createmotion.io/prompts |
| 2 | **Scenes** | 282 finished motion scenes. Copy the prompt, swap words and colours, render | Free scenes can be read on the site. Pro scenes and their Claude Code skill need a paid plan: **do not try to get around that** | https://scenes.design |
| 3 | **Motion Graphics** | The 180 most-viewed Claude videos, ranked; 50 with the creator's own prompt | Use it to see what performs; the guides explain prompt vs skill | https://motion-graphics.org |
| 4 | **Codearia** | 306 clips built in code; watch how they move, take the prompt into Claude Code | Good for single motions and transitions | https://academy.codearia.com/en/apps/motion-prompts |
| 5 | **Awesome Opus 5.5 Video Prompts** | 334 prompts copied word for word from creators' posts, by genre and saves, with notes on tools, inputs and cost | **Bundled locally** (below); search it first, it's offline and fast | https://li-evan.github.io/awesome-opus-5.5-video-prompts/ |

Sources 1–4 are fetched live when needed (their hosts are allowed in this environment). If a fetch is blocked, say so and use source 5.

## Local copy of source 5
`references/awesome-opus-5.5-video-prompts/` (CC BY 4.0, see `LICENSE` and `SOURCE_COMMIT.txt`):
- `prompts/explainer.md` (31): science, maths and how-it-works videos. **Start here for TCP.**
- `prompts/history.md` (20): documentary. Use for **Untold Pages**.
- `prompts/story.md` (56): stories, hand-drawn, stop-motion. Use for **What If?**
- `prompts/showreel.md` (48), `prompts/worlds.md` (15): motion design, 3D, shaders. Use for title and end cards and cinematic beats.
- `prompts/launch.md` (136), `music.md` (18), `remix.md` (14), `self.md` (16).
- `guide/director-toolkit.md`: how good prompts are built, words that change a render, and how to fix a one-shot result. **Read this before writing a new motion prompt.**

Each entry is an `### ` heading with: creator, date, saves/views, tags (`Brief` and tools), a one-line summary, the prompt in a ```text block (with an English translation if the original isn't English), and the original post link.

Search examples:
- `grep -n "^### " references/awesome-opus-5.5-video-prompts/prompts/explainer.md`
- `grep -n -i -B2 -A30 "manim\|biology\|cell\|body" references/awesome-opus-5.5-video-prompts/prompts/explainer.md`

## Workflow for a TCP shot
1. Define the beat first: what the viewer must understand, the duration, and 9:16 at 1080×1920 and 30 fps.
2. Find 2–3 reference prompts close in **technique** (not topic), starting with source 5 and then 1–4. Note what made them work: structure, pacing words, constraints, renderer.
3. Write a **new** prompt for TCP:
   - Apply the brand from `brand/brand-bible.md`: Electric Blue `#2639ED`, Acid Yellow `#F4FF52`, Paper White `#F8F5ED`, Ink Black `#171717`; DM Serif Display, Inter and IBM Plex Mono; the safe area; "Stay curious."
   - Keep the brand palette on brand surfaces. Don't force it into every scene.
   - Name the renderer the studio has installed: Remotion (default), Manim, Three.js or GSAP.
4. Record in the episode brief which reference prompts inspired the shot (title and link).
5. If a prompt is reused close to word for word, credit the creator in the brief. If the prompt came from source 5, also keep the CC BY credit.

## Rules
- Prompts and videos belong to their creators. Learn from them and adapt them; never present someone else's video as TCP's.
- Never bypass a paywall or login (for example scenes.design Pro), and never bulk-scrape sources 1–4. Open only the pages you need.
- Reference prompts may name real people, brands or other tools. Strip anything that doesn't fit TCP's brand and editorial rules.
