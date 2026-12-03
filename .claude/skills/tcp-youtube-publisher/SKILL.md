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

## Steps for each episode
1. After the founder approves the final MP4, write `publishing/episodes/<PAGE>.json`:
   - Copy `P001.json` and fill in the title (≤ 100 characters), description (≤ 5000 bytes, no < or >) and tags (≤ 500 characters).
   - Use category 27 (Education) and language en.
   - Set the audience flags explicitly. `publish_at` must equal the slot in `publishing/schedule.json`, which mirrors the TCP Google Calendar.
2. Run `python3 publishing/publisher/tcp_publish.py plan <PAGE>`. It is a dry run with no network. Show the founder the plan output.
3. The founder approves: set `founder_approval` → `{approved: true, by: "founder", date}`. Do this only on the founder's explicit instruction. Commit and push.
4. The founder runs the workflow with `command=upload`, `page=<PAGE>`, `confirm=<PAGE>`. The run uploads privately with publishAt, adds captions, reads the video back to verify, and commits the ledger and log.
5. Report the outcome from `publishing/logs/publish_log.jsonl`: video id, privacy, publishAt and any problems. Update `episodes/LOG.md`.

## Facts (official Google docs, checked 2026-12-03)
- `videos.insert`: dedicated quota bucket, 1 unit per call, default 100 uploads per day per project. `captions.insert` costs 400 units out of 10,000 per day; `videos.list` costs 1.
- Uploads from unverified API projects are **not** forced private, so no audit is needed within the default quota.
- `status.publishAt` (ISO 8601) can be set only when privacy is private and the video has never been published.
- `status.selfDeclaredMadeForKids` and `status.containsSyntheticMedia` can be written on insert and update. `containsSyntheticMedia` is not returned by `videos.list`.
- Scope used: `youtube.force-ssl` only. It covers upload, captions and read-back.
- An OAuth app in **Personal** user type (single account) needs no verification, has no 7-day token expiry and shows no unverified-app screen. In External + Testing, refresh tokens expire after 7 days.
