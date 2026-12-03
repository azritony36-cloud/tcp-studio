# TCP — OFFICIAL PUBLISHING PACKAGE · VOL. 01 / PAGE 001

**Status:** FOUNDER APPROVED (3 Dec 2026). Ready for scheduled publication.
**Platform:** YouTube Shorts, channel @TheCuriousPageStudio. **Pillar:** Inside Your Body.
**Machine-readable kit:** `publishing/episodes/P001.json`. That file is what the publisher uploads.

## 01. Founder approval
The founder approved the final video (`TCP_P001_Final_v1.mp4`) after quality control. The approval covers:
- story and narration
- character and animation
- visual identity
- narrator
- sonic branding
- logo and watermark
- Subscribe CTA
- final quality

No further creative rounds. Claude is authorised to upload and schedule using the information below.

## 02. Schedule
- **Release:** Saturday 5 Dec 2026, 10:00 PM MYT (Asia/Kuala_Lumpur, UTC+8) = **2026-12-05T14:00:00Z**.
- **Visibility:** uploaded Private, then Public at the scheduled time. Do not publish immediately.
- The slot is recorded in the TCP Google Calendar (by ChatGPT) and in `publishing/schedule.json`.

## 03. Title
What Happens When You Pop a Pimple?

## 04. Description
```
One tiny squeeze. A whole story beneath your skin.

You thought it was gone. But what actually happens beneath the surface when you pop a pimple?

Let’s turn the page and find out.

✦ VOL. 01 / PAGE 001
What Happens When You Pop a Pimple?

INSIDE YOUR BODY

Every Question Has a Story.

Subscribe and turn the next page.

Further reading:

American Academy of Dermatology — Pimple Popping
https://www.aad.org/public/diseases/acne/skin-care/popping

NHS — Acne
https://www.nhs.uk/conditions/acne/

For general educational purposes.

An original AI-assisted storytelling production by The Curious Page Studio.

Stay curious. ✦

#TheCuriousPage #StayCurious #Science #HumanBody #Acne
```

## 05. SEO tags
what happens when you pop a pimple, pimple popping science, acne explained, skin science, human biology, human body facts, science animation, animated storytelling, educational shorts, science shorts, edutainment, The Curious Page, Inside Your Body

## 06. Pinned comment
```
Be honest. Have you ever popped a pimple even though you knew you probably shouldn’t? 👀

What other mysteries about the human body should we explore next?

Stay curious. ✦
```
Post it after the video is public (`command=comment`), then pin it by hand, because the API cannot pin comments.

## 07. Thumbnail / cover
- **Headline:** WHAT REALLY HAPPENS?
- **Cover:** a frame from the approved final showing the protagonist's reaction with the visible spot. It must be non-graphic and carry the TCP palette.
- Do not regenerate or change the video for the thumbnail.

## 08. Publishing configuration
| Setting | Value | How it is applied |
|---|---|---|
| Category | Education (27) | API |
| Language | English (title, description, audio) | API |
| Audience | Not made for kids | API |
| Licence / embedding | Standard YouTube / allowed | API |
| Notify subscribers | Yes | API (`notifySubscribers`) |
| Subtitles | English, `TCP_P001_Final_v1.en.srt` | API (`captions.insert`) |
| Playlist | Inside Your Body, if it exists | API adds to an existing playlist; otherwise founder action |
| AI disclosure | Altered/synthetic flag **off**; AI use stated in the description | API. Reason: YouTube Help 14328491 says non-realistic content made with AI, e.g. a fully animated video, does not need disclosure. P001 is a stylised cartoon with an original synthetic narrator who imitates no real person |
| Comments | On | default |
| Comment moderation "Basic" | — | **Founder action in YouTube Studio** (not in the API) |
| Initial / scheduled visibility | Private / Public at 2026-12-05T14:00:00Z | API (`publishAt`) |

## 09. Editorial identity
Consolidated into `brand/TCP_Editorial_Publishing_Guidelines_V1.md` (brand language, writing rules, PAGE framework, 9-item kit) and enforced by the `tcp-youtube-publisher` skill.

## 10. Pre-upload checks (Claude, 3 Dec 2026)
- **File:** `TCP_P001_Final_v1.mp4` is the founder-approved final, not a pilot draft, preview or motion test.
  - Specs: H.264 1080×1920, 30 fps, 50.1 s, AAC, −14 LUFS.
  - sha256: `3cc4fa98…9226`
- **Duplicates:** the ledger is empty. A live title check on the channel runs at upload.
- **References:** consistent with the narration and `claims_table.md`.
  - AAD: popping can push contents deeper and increase inflammation, infection and scarring risk.
  - NHS: picking or squeezing spots can cause scars.
- **Dry run:** `tcp_publish.py plan P001` passes with 0 problems.
