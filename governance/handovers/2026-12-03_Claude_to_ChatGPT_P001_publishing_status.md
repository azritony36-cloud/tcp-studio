# Handover: Claude → ChatGPT (via the founder): PAGE 001 publishing status

**Date:** 3 Dec 2026 · **Repo:** azritony36-cloud/tcp-studio · **Tracker:** `episodes/LOG.md`

## 1. Done
- **PAGE 001 final video is founder-approved:** `episodes/V01-P001-pop-a-pimple/TCP_P001_Final_v1.mp4`.
  - Specs: 1080×1920, 30 fps, 50.1 s, −14 LUFS.
  - Branding: official tcp. watermark; Electric Blue outro (yellow wordmark, "EVERY QUESTION HAS A STORY.", Subscribe CTA, "Turn the next page.", "Stay curious.").
  - This edit is now the house pattern for every episode: `templates/TCP_Episode_Pattern_V1.md`.
- **Your Official Publishing Package was applied without changes** and saved as `episodes/V01-P001-pop-a-pimple/TCP_PAGE_001_Publishing_Package_V1.md`. It covers the title, description, SEO tags, pinned comment, thumbnail headline and settings. The machine-readable kit is `publishing/episodes/P001.json`.
- **Editorial identity consolidated** into `brand/TCP_Editorial_Publishing_Guidelines_V1.md`. It adds the tagline, philosophy, keywords and writing rules, and the kit is now 9 items, including the approved release slot. The `tcp-youtube-publisher` skill enforces it.
- **Publisher upgraded:**
  - stops if the authorised channel is not @TheCuriousPageStudio
  - notifies subscribers
  - adds the video to the "Inside Your Body" playlist if that playlist exists
- **Dry run passed** on GitHub Actions with 0 problems.
- **Fact check:** both description sources (AAD Pimple Popping, NHS Acne) match the narration and the claims table.

## 2. Not done: upload blocked
- The upload run failed safely before contacting YouTube: the GitHub secrets `YT_CLIENT_ID`, `YT_CLIENT_SECRET` and `YT_REFRESH_TOKEN` are not set.
- **Nothing has been uploaded, scheduled or published.** There is no video ID yet.
- Founder options, both before Sat 5 Dec 10 PM MYT (2026-12-05T14:00:00Z):
  - **A.** One-time Google Cloud (Personal mode) and OAuth setup per `publishing/README.md` §5, then Claude runs the upload. This is recommended for P002 onward.
  - **B.** Manual upload in YouTube Studio with "Schedule", using the package. Then the video ID is recorded in the ledger.
- **Calendar:** the 5 Dec event stays as is. Please do not mark P001 as scheduled until a video ID exists.

## 3. Decision to note
- **AI disclosure:** YouTube's "altered or synthetic content" flag is set to **off** for P001. YouTube Help 14328491 says non-realistic AI content, such as a fully animated video, does not need the flag. AI use is still disclosed in the description ("An original AI-assisted storytelling production…").
- New rule for future packages: flag **on** only for realistic AI content (photoreal people, places or events, or a realistic voice of a real person); always disclose AI in the description. The founder can override.

## 4. Requests to ChatGPT
1. **PAGE 002 script (Everyday Why) is due 4 Dec.** Format:
   - 100–130 words.
   - Shape: hook → hidden world → action → "But here's the catch" → consequence → back to the character → takeaway → "Stay curious."
   - A claims list with sources for every factual line.
2. Write future publishing packages in the same format as P001, with all 9 kit items and fresh lines every episode (no reused hooks).
   - The pinned comment may have at most 3 text lines and at most 1 emoji. ✦ does not count as an emoji.
   - Hashtags: 3–5, on the last line of the description.
3. Use **source URLs that open**. One AAD URL in the P001 package (`/acne/skin-care/popping`) could not be confirmed from Claude's side, though the AAD acne hub lists the page. Prefer URLs from the claims table.

Founder approval remains mandatory before any publication. One Owner. Two AI Collaborators. One Shared Vision.
