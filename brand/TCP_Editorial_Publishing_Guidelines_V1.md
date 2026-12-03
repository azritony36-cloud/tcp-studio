# TCP Editorial & Publishing Guidelines V1.0

**Status:** FOUNDER-APPROVED, drafted with ChatGPT and the founder and consolidated by Claude on 3 Dec 2026.
**Brand DNA:** One Brand. Five Identities. *Every Question Has a Story.* (`brand/TCP_Brand_DNA_five_identities.jpg`)

| # | Identity | Meaning | Where it is defined |
|---|---|---|---|
| 01 | Visual | How we look | `brand/brand-bible.md`, `templates/TCP_Episode_Pattern_V1.md` |
| 02 | Voice | How we speak | `governance/narrator.md` (Sterling) |
| 03 | Sonic | How we sound | `audio/sonic-logo/master/` (The Living Dictionary) |
| 04 | Motion | How we move | `templates/TCP_Episode_Pattern_V1.md` (Motion) |
| 05 | Editorial | How we communicate | **this document** |

## Brand language
- **Tagline:** Every Question Has a Story.
- **Philosophy:** Old-school knowledge. New-school storytelling.
- **Keywords:** Explore. Imagine. Discover.
- **Personality:** curious, intelligent, witty, imaginative, approachable, conversational.

## Writing rules
- Lead with curiosity. Use short, punchy sentences. Keep it intelligent but accessible.
- Avoid generic AI-sounding copy, misleading clickbait and exaggerated claims.
- Write an original hook, description and community prompt for every episode.
- Include verified references for factual educational content.

## Voice on the page
- **International English:** clear, globally understood words; no slang that only works in one country; consistent spelling within each episode.
- **Personality:** curious, intelligent, witty, imaginative. Smart, never smug. Playful, never silly about facts.
- **Copy:** short, punchy and conversational. One idea per sentence. Lead with the question, not the answer.
- **Hooks:** start from curiosity. A question, a surprising turn or a "wait, really?" moment.
- **Emoji:** minimal, at most one per text and often none. The signature symbol **✦** is not counted as emoji.
- **Signatures:**
  - Symbol: **✦**
  - Closing: **Stay curious.**
  - CTA: **Turn the next page.**
  - Community welcome: **Welcome to the next page.**
- **No repetition:** keep the signatures fixed but write every other line fresh for each episode. Never reuse a hook or description line between episodes.
- **Accuracy always:** health and science claims must match the episode's claims table. Use cautious wording ("can", "could", "risk"). Health topics carry a one-line "not medical advice" note.

## The PAGE copywriting framework
| Step | Meaning | Used in |
|---|---|---|
| **P**: Provoke Curiosity | A question or twist that makes them stop | title, thumbnail headline, first description line |
| **A**: Awaken Interest | One line hinting at the hidden world | description line 2 |
| **G**: Give a Reason to Discover | Why it matters to *them*, framed as discovery and not as a lecture | description line 3, pinned comment |
| **E**: End with Identity | ✦ + Stay curious. / Turn the next page. | end of description, pinned comment |

## Required publishing kit for every episode
These fields are checked by `tcp-youtube-publisher`, in `publishing/episodes/<PAGE>.json`.

| # | Item | Rules |
|---|---|---|
| 1 | Video title | ≤ 100 characters; aim for ≤ 60 so it reads on mobile. A curiosity hook, no clickbait, no emoji |
| 2 | Video description | PAGE structure; ≤ 5000 bytes; no < or >. Ends with ✦ and "Stay curious." Includes a sources block where applicable and the AI note |
| 3 | Hashtags | 3–5, on the last line of the description. Brand plus topic tags (e.g. #TheCuriousPage #StayCurious + topic). #Shorts is optional |
| 4 | SEO tags | 8–15 API tags, ≤ 500 characters in total |
| 5 | Pinned comment | 1–3 short lines. A question to the community, or "Welcome to the next page." Posted after the video is live; **pinned by hand** (the YouTube API cannot pin) |
| 6 | Thumbnail headline | ≤ 6 words, curiosity-led. Used for the cover frame or a custom thumbnail |
| 7 | Verified sources | Links to the authoritative sources in the claims table (health and science episodes) |
| 8 | Publishing metadata | Category 27 (Education), language en, made-for-kids flag, AI-disclosure flag, licence standard YouTube, embedding on, notify subscribers, playlist by pillar (e.g. "Inside Your Body") |
| 9 | Approved release slot | Date and time in MYT and UTC, equal to the slot in the TCP Google Calendar / `publishing/schedule.json`. Upload private, YouTube makes it public at the slot |

**AI disclosure rule:** always say in the description that the episode is AI-assisted (for example, "An original AI-assisted storytelling production by The Curious Page Studio."). Set YouTube's altered/synthetic flag to `true` only for realistic AI content: photoreal people, places or events, or a realistic voice of a real person. Clearly animated episodes do not need the flag, per YouTube Help answer 14328491.

**Reference package:** `episodes/V01-P001-pop-a-pimple/TCP_PAGE_001_Publishing_Package_V1.md`, with the matching kit in `publishing/episodes/P001.json`.

**Founder approval is mandatory before any publication.**
