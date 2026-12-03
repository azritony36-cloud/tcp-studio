# TCP YouTube Publishing: tcp-youtube-publisher

**Status:** built and dry-run tested on 3 Dec 2026. **Not connected to YouTube yet.** Founder setup is listed below. Nothing has been uploaded, scheduled or published.

## 1. Audit of existing skills
None of the installed skills or MCP tools can upload to or schedule on YouTube. The Higgsfield MCP can publish to TikTok only. So a new skill was needed: `.claude/skills/tcp-youtube-publisher/`.

## 2. Repository evaluation (read 3 Dec 2026; nothing installed)
| Repo | Licence | Activity | YouTube features | OAuth / security | Verdict |
|---|---|---|---|---|---|
| digitalsamba/claude-code-video-toolkit (now *agent-video-toolkit*) | MIT | Active (2.9k ★, updated Dec 2026) | Upload, publishAt, captions, made-for-kids, synthetic-media flag, dry-run | Official Google libraries; token file chmod 600 (good). Requests broad scopes (youtube + upload + force-ssl). `publish_kit.py` sends audio to ElevenLabs if that key is set | Good reference. No duplicate guard. A large toolkit to pull in for one feature |
| hamedarabuk/youtube-channel-studio | MIT | 1 commit (Aug 2026), 0 ★ | Upload, publishAt, captions, made-for-kids, tags; reschedule | Careful design: plan/--confirm gate and a receipt-based duplicate guard. Requests revenue-analytics scope. Paid OpenAI thumbnails. No synthetic-media flag. Its README says unaudited uploads are forced private, but that is **out of date** (see §3) | Good ideas; not mature enough to depend on |
| grapeot/youtube-upload-skill | MIT | 8 commits (Oct 2026), 1 ★ | Upload, captions, made-for-kids, synthetic-media flag; sha256 ledger; write allow-list | Very cautious, single force-ssl scope. **Deliberately cannot schedule or make public.** Optional setup drives the Cloud console in a browser | Not suitable: no scheduling |
| tokland/youtube-upload | GPL-3.0 | Unmaintained since 2020 | Upload, publishAt; no captions, no made-for-kids, no synthetic flag | Uses deprecated oauth2client and the out-of-band (OOB) OAuth flow, which Google has blocked. Plain-text token file. Full youtube scope | **Reject** |

**Decision:** write our own small publisher of about 230 lines, `publishing/publisher/tcp_publish.py`. It uses only Google's official client libraries, borrows the best ideas above (plan/confirm gate, ledger, read-back verification) and copies no third-party code. That is the least code to review and the smallest attack surface, at zero cost.

## 3. Official Google facts (fetched from developers.google.com / support.google.com on 3 Dec 2026)
- **Quota:**
  - `videos.insert` has its own bucket: "1 unit per call, with default limits of 100 uploads per day and 100 per minute per project".
  - Other endpoints share 10,000 units/day: `captions.insert` 400, `videos.list` 1, `videos.update` 50. One TCP upload uses about 410 units.
- **No audit needed:** "Videos uploaded with the videos.insert method from unverified API projects aren't restricted to private viewing mode, so you don't need an audit to upload public or unlisted videos within your default quota." An audit is only needed to raise quota.
- **Scheduling:** `status.publishAt`, ISO 8601, "can be set only if the video's privacy status is private and the video has never been published."
- **Audience and AI disclosure:**
  - `status.selfDeclaredMadeForKids` can be written on insert and update.
  - `status.containsSyntheticMedia` lets the owner "disclose that a video contains realistic Altered or Synthetic (A/S) content". It is echoed in write responses but not returned by `videos.list`.
- **Scopes:** videos.insert accepts `youtube.upload` or `youtube.force-ssl`; captions.insert needs `youtube.force-ssl`. We use only `youtube.force-ssl`.
- **Captions:** files must include timing (auto-sync is deprecated). Up to 20 MiB.
- **OAuth app type:**
  - External apps in "Testing" get refresh tokens that expire in 7 days, which would break automation.
  - **Personal mode** apps "do not require OAuth app verification, are not subject to the OAuth user cap or 7-day test user token expiration, and do not display the unverified app screen." Only the creating Google Account can authorise.
  - This is the right choice for TCP.
- **Not confirmed online:** whether Google Cloud asks for a billing account. The YouTube Data API is used here within its free default quota. If the console asks for billing or payment details, stop and tell Claude.

## 4. How it works (simplest setup, RM0)
```
Founder approves episode ──► publishing/episodes/P00X.json (metadata + founder_approval)
                               │
Founder clicks "Run workflow" in GitHub Actions (command=upload, page=P00X, confirm=P00X)
                               │  secrets: YT_CLIENT_ID / YT_CLIENT_SECRET / YT_REFRESH_TOKEN (GitHub encrypted)
                               ▼
tcp_publish.py: gates ─► upload PRIVATE + publishAt ─► captions ─► read-back verify ─► ledger + log committed
                                                                              YouTube publishes at the calendar slot
```
- **Where it runs:** on GitHub Actions in the founder's private repo. Usage is inside GitHub's free monthly allowance for private repos. It does not run in Claude's cloud session, which keeps secrets out of Claude's reach.
- **Approval gates:**
  1. `founder_approval` must be recorded in the episode file.
  2. The upload must be started by hand by the founder.
  3. The page id must be typed again.
  4. `publishAt` must match the calendar slot in `schedule.json` and be at least 30 minutes ahead.
- **Duplicate guard:** a ledger keyed on the MP4's sha256 and page id, plus a live check of the channel's uploads for the same title.
- **Logs:** `publishing/logs/publish_log.jsonl`, one JSON line per event. Tokens are never logged.
- **Dry run:** `plan` validates everything and prints the exact API request with no network. It also runs in Actions with `command=plan`.
- **Calendar link:** `publishing/schedule.json` mirrors the 12 approved slots in the TCP Google Calendar. Reading the calendar directly would need another OAuth scope; that can be added later if wanted.

## 4b. Editorial checks (Editorial & Publishing Guidelines V1.0)
`plan` and `upload` refuse an episode unless all 8 kit items are present and valid:
- title with no emoji
- description ending with ✦ and "Stay curious."
- 3–5 hashtags on the last line of the description
- 8–15 SEO tags
- a pinned comment of 1–3 lines
- a thumbnail headline of 6 words or fewer
- every source URL linked in the description
- the metadata

Extra commands:
- `comment`: posts the pinned-comment text after the video is public (`commentThreads.insert`, 50 units). **Pinning is manual**, because the API has no pin method.
- `thumbnail`: sets an optional custom thumbnail after processing, through `thumbnails.set`, which officially supports Shorts.

## 5. Founder actions (one-time, about 15 minutes, signed in as the TCP account)
1. Open the **Personal mode onboarding** page: https://console.cloud.google.com/auth/overview/personal
   - Create a new project, e.g. `tcp-publisher`.
   - Application type: **Web application**.
   - Authorised redirect URI: `https://developers.google.com/oauthplayground`.
   - Save the client ID and client secret somewhere private. **Do not send them in chat.**
2. In that project, open **APIs & Services → Library → YouTube Data API v3 → Enable**.
3. Get a refresh token with Google's OAuth Playground (no installation needed): https://developers.google.com/oauthplayground
   - Gear icon → tick "Use your own OAuth credentials" → paste the client ID and secret.
   - In "Input your own scopes", enter `https://www.googleapis.com/auth/youtube.force-ssl` → **Authorize APIs** → sign in with the TCP account and choose the TCP channel.
   - **Exchange authorization code for tokens** → copy the *refresh token*.
4. In GitHub, open `azritony36-cloud/tcp-studio` → Settings → Secrets and variables → Actions → New repository secret. Add:
   - `YT_CLIENT_ID`
   - `YT_CLIENT_SECRET`
   - `YT_REFRESH_TOKEN`
5. Test without uploading: Actions → **TCP YouTube publish** → Run workflow → command `plan`, page `P001`.
6. Decide on two settings:
   - **AI disclosure flag** (`contains_synthetic_media`). It is set to true by default to follow the house rule. YouTube's flag is meant for *realistic* synthetic content, and TCP is clearly animated, so false is also defensible. Founder's call.
   - **Approval for each episode.** For P001, say "approve P001 for 5 Dec 10 PM" after reviewing the metadata, then run `upload`.

To revoke access at any time, use Google Account → Security → Third-party connections → remove `tcp-publisher`, or delete the GitHub secrets.
