---
name: tcp-youtube-publisher
description: Prepare, dry-run, upload and schedule founder-approved TCP episodes on YouTube (private upload + publishAt), with captions, audience and AI-disclosure settings, duplicate guard, verification and logs. Use when asked to publish, schedule, upload or check a TCP episode on YouTube.
---

# tcp-youtube-publisher

Code: `publishing/publisher/tcp_publish.py`. Run on GitHub Actions: `.github/workflows/youtube-publish.yml`, started by hand by the founder. Setup and evidence: `publishing/README.md`.

## Hard rules
- **Never upload, schedule or publish without explicit founder approval for that exact episode.** Approval is recorded in `publishing/episodes/<PAGE>.json` → `founder_approval` (approved, by, date), and only the founder starts the upload run.
- Never read, print, ask for or commit OAuth client secrets, access tokens or refresh tokens. They live only in GitHub encrypted secrets. Never ask for passwords, OTPs or backup codes.
- Uploads are always `private` with `publishAt`. YouTube makes the video public at the slot. Nothing is ever made public directly.
- One episode file = one upload. The ledger (`publishing/ledger.json`) and a live title check block duplicates.

## Editorial standard (required)
Follow `brand/TCP_Editorial_Publishing_Guidelines_V1.md`:
- International English; curious, intelligent, witty, imaginative; short and punchy.
- **PAGE** framework: Provoke curiosity → Awaken interest → Give a reason to discover → End with identity.
- Signatures: ✦ · "Stay curious." · "Turn the next page." · "Welcome to the next page." Minimal emoji.
- Keep the signatures fixed but write everything else fresh for each episode. Never reuse lines between episodes.

Every episode file must hold all 9 kit items (the 9th is the approved release slot, `schedule.publish_at`):
1. title
2. description (PAGE structure, ending with ✦ Stay curious.)
3. hashtags (3–5, the last line of the description)
4. SEO tags (8–15)
5. `editorial.pinned_comment`
6. `editorial.thumbnail_headline` (≤ 6 words)
7. `editorial.sources` (each URL linked in the description; must match the episode's claims table)
8. publishing metadata

`plan` refuses the episode if any item is missing or breaks a rule.

## Channel and settings guards
- `channel.handle` in the episode file must be `@TheCuriousPageStudio`. The upload stops if the authorised channel differs.
- `notify_subscribers` defaults to true.
- `metadata.playlist` adds the video to an *existing* playlist with that title. Missing playlists are logged as a founder action; the publisher never creates one.
- These are **not available in the API**, so treat them as founder actions in YouTube Studio:
  - pinning a comment
  - comment moderation level
  - choosing the Shorts cover frame

## Steps for each episode
1. After the founder approves the final MP4, write `publishing/episodes/<PAGE>.json`:
   - Copy `P001.json` and fill in the title (≤ 100 characters), description (≤ 5000 bytes, no < or >) and tags (≤ 500 characters).
   - Use category 27 (Education) and language en.
   - Set the audience flags explicitly. `publish_at` must equal the slot in `publishing/schedule.json`, which mirrors the TCP Google Calendar.
2. Run `python3 publishing/publisher/tcp_publish.py plan <PAGE>`. It is a dry run with no network. Show the founder the plan output.
3. The founder approves: set `founder_approval` → `{approved: true, by: "founder", date}`. Do this only on the founder's explicit instruction. Commit and push.
4. The founder runs the workflow with `command=upload`, `page=<PAGE>`, `confirm=<PAGE>`. The run uploads privately with publishAt, adds captions, reads the video back to verify, and commits the ledger and log.
5. After the video goes public, the founder runs `command=comment` to post the pinned-comment text, then **pins it by hand**, because the YouTube API cannot pin comments. A custom thumbnail is optional: `command=thumbnail`, only after processing has finished.
6. Report the outcome from `publishing/logs/publish_log.jsonl`: video id, privacy, publishAt and any problems. Update `episodes/LOG.md`.

## Facts (official Google docs, checked 2026-12-03)
- `videos.insert`: dedicated quota bucket, 1 unit per call, default 100 uploads per day per project. `captions.insert` costs 400 units out of 10,000 per day; `videos.list` costs 1.
- Uploads from unverified API projects are **not** forced private, so no audit is needed within the default quota.
- `status.publishAt` (ISO 8601) can be set only when privacy is private and the video has never been published.
- `status.selfDeclaredMadeForKids` and `status.containsSyntheticMedia` can be written on insert and update. `containsSyntheticMedia` is not returned by `videos.list`.
- Scope used: `youtube.force-ssl` only. It covers upload, captions and read-back.
- An OAuth app in **Personal** user type (single account) needs no verification, has no 7-day token expiry and shows no unverified-app screen. In External + Testing, refresh tokens expire after 7 days.
