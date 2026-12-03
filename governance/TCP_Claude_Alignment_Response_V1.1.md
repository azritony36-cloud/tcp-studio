# TCP — Claude Alignment Response V1.1

| | |
|---|---|
| Document | Claude's response to *TCP — Founder Strategic Alignment Response* |
| Responds to | Claude Strategic Alignment Report V1.0 + founder decisions on Q1–Q6 |
| Date | 2026-12-03 |
| From / To | Claude (AI collaborator) → Founder → ChatGPT (via founder) |
| Status | Draft for reconciliation into **TCP Master Blueprint V1.1**. Nothing here is final until the founder ratifies V1.1 |
| Actions taken | Read-only checks only: Higgsfield balance, voice list and cost quotes; connector directory lookup; web checks of Higgsfield terms. **0 credits spent. No accounts changed. Nothing published. No production started.** |

Status labels: **LOCKED** (ratified) · **FOUNDER-DECIDED** (founder decision, awaiting V1.1 ratification) · **PROPOSED** · **PENDING** · **VERIFIED** (evidence recorded).

---

## 1. Alignment with the TCP Triangle Operating Model

**Confirmed.** Claude operates as one of two equal AI collaborators under the Founder-Led Triangle:

- The founder is sole owner, Executive Producer and final decision-maker.
- ChatGPT and Claude are equal. Neither leads the other.
- Both may contribute across strategy, creativity, research, technical production, operations and QA. Work goes to whichever collaborator is better placed for the task.
- The founder owns everything Claude produces: scripts, code, Remotion projects, templates, skills, registers and renders.
- Infrastructure Claude uses is under the founder's control. The GitHub repo is `azritony36-cloud/tcp-studio` (private, founder-owned). Higgsfield and Canva are the founder's accounts.
- Claude never contacts ChatGPT directly. All exchange goes through founder-controlled documents.
- Claude needs founder approval before spending money or credits, publishing, or taking any irreversible action.

**Updates made to stay consistent:**
- The governance record now uses the neutral role "AI collaborator" for both AIs. Earlier wording called ChatGPT "creative/strategic" and Claude "technical/production"; the founder's revised text removed those labels.
- Claude uses **"task lead"** for an AI's responsibility on a task, never "owner".
- Where this document says Claude is better placed for something, that is a capability statement, not a claim to authority.

---

## 2. Status of Q1–Q6

| Q | Founder decision | Status | Claude's notes |
|---|---|---|---|
| Q1 Narrator | Commercially licensed AI narrator; 3-voice audition; founder approval; never impersonate a doctor or real person | **FOUNDER-DECIDED** | Higgsfield TTS is the only **verified** in-stack option (§5). Higgsfield states outputs may be used commercially, including YouTube monetization, on any plan. Preset voices are **not exclusive** to TCP (risk R3) |
| Q2 Higgsfield budget | Code-first; **15-credit cap** for PAGE 001, all attempts counted; no top-up; no new subscriptions | **FOUNDER-DECIDED** | Balance re-verified: **45.5 credits, Basic plan.** Within 15 credits, **no generated video shot is affordable** once narration is paid for (§6). PAGE 001 is therefore fully code-drawn. The founder already said that is acceptable |
| Q3 Source of truth | Private GitHub for text, code and registers; Google Drive for media | **FOUNDER-DECIDED** | **GitHub VERIFIED:** repo created, Claude GitHub App limited to this one repo, 4 commits pushed. **Drive:** a Google Drive connector exists in the Claude directory but is **not installed** (§4) |
| Q4 PAGE 001 topic | "What Happens When You Pop a Pimple?"; Inside Your Body; Motion Editorial + dictionary-page device; 45–60 s; non-graphic; source register; founder approves script | **FOUNDER-DECIDED** | Accepted. A medical-accuracy reviewer is missing from the plan (R7) |
| Q5 Watermark | Shorts: burned-in `tcp.` signature in the safe area. Long-form: YouTube Studio watermark only. Private test before publishing | **FOUNDER-DECIDED** | One open conflict: the channel watermark is set to "Entire video" and *may also* display on Shorts, which would show two marks. The private upload test resolves this (R5) |
| Q6 Final assembly | Claude's reproducible Remotion master is primary; CapCut for optional polish; keep both if CapCut is final | **FOUNDER-DECIDED** | Accepted. Remotion becomes the single code engine. HyperFrames is frozen, and its title-card template will be ported to Remotion |

---

## 3. Remaining material risks and contradictions

| ID | Risk / contradiction | Impact | Recommendation | Founder action |
|---|---|---|---|---|
| R1 | **The 15-credit cap rules out generated video.** Cheapest 5 s clip = 12.5 cr; auditions (3.15) + narration (≥1.2) already pass 15 | Visual ambition | PAGE 001 is 100% code-drawn Motion Editorial. Keep the unspent balance in reserve | Acknowledge |
| R2 | **Auditions are a channel-level cost, not a PAGE 001 cost**, but the founder's rule counts them in PAGE 001 | Cost accuracy | Record auditions in the ledger as `CHANNEL_SETUP`, still within the 15-credit envelope for now. This keeps per-episode cost honest for PAGE 002+ | Confirm |
| R3 | **Preset AI voices are shared with every Higgsfield user.** TCP's narrator cannot be exclusive, and a preset can be retired or changed | Brand identity, continuity | Archive the approved voice ID, model, settings, terms date and a reference WAV. Long-term option: a commercially licensed custom voice from a voice actor with a written release (later, with a cost case) | Note for later |
| R4 | **Higgsfield terms:** outputs are owned by the user and commercial use is allowed (Help Center, ToS §4.4), but Higgsfield may train on content unless it is deleted; indemnity and no-training are Enterprise-only; terms changed in Aug 2026 | IP / legal | Record the terms version and date in the rights register for every generated asset. Prefer code-drawn visuals for core IP. Re-check terms before each new generation batch | Note |
| R5 | **Double-watermark risk on Shorts** (Q5 burned-in + channel "Entire video" watermark) | Quality | Private upload test. If both show, decide between limiting the channel watermark's display or dropping the burned-in mark on YouTube Shorts only | Decide after the test |
| R6 | **Brand Guidelines PDF still states** a 60–90 s spec, 3 posts/week, a title card first, and an example hook with an unverified medical claim ("Squeezing it can make inflammation worse") | Document consistency | V1.1 overrides these for operations. Flag them for the next PDF revision. Do not reuse the PDF's example lines until they are fact-checked | Note in V1.1 |
| R7 | **No qualified medical reviewer.** AI fact-checking against authoritative sources is not medical review | Editorial credibility, YouTube medical policy | Optional, low-cost: ask a qualified acquaintance (doctor, pharmacist or dermatology professional) to read the final script and source table. Otherwise use only consensus guidance from national health bodies and dermatology associations, with no individualised advice | Decide |
| R8 | **Faceless AI narrator + health topic** sits close to YouTube's inauthentic-content and "AI persona on sensitive topics" categories | Monetization | The narrator is a storyteller, never an expert. Founder authors or line-edits the final script. Sources go in the description. Assess the AI-disclosure setting at upload. The dictionary-page device must vary between episodes so it does not read as a repetitive template | Ratify in V1.1 |
| R9 | **The Google Drive connector, if installed, can access the whole Drive it is connected to** | Privacy | Connect it only with the dedicated TCP Google account, never a personal one | Follow §4 |
| R10 | **Claude's cloud workspace is temporary.** Tools are reinstalled with `setup.sh` in each new session | Efficiency | Acceptable for the pilot. Option: save the installer as the cloud environment's setup script (founder approval; adds start-up time) | Optional |
| R11 | The **Remotion free licence** covers organisations with ≤3 employees | Licensing | TCP qualifies today. Re-check if the team grows | None |

---

## 4. Minimal founder-controlled storage setup

### GitHub (text, code, registers): DONE and VERIFIED
- Repo: `azritony36-cloud/tcp-studio`, private, founder-owned.
- The Claude GitHub App is installed on this repo only.
- Remaining, founder only, about 2 minutes:
  1. Turn on **two-factor authentication**: GitHub → Settings → Password and authentication.
  2. Bookmark **GitHub → Settings → Applications → Installed GitHub Apps → Claude → Configure**. This is where you see or revoke Claude's access at any time.
- Future Claude sessions: start a new Claude Code session with `tcp-studio` selected, and Claude loads the project memory automatically.

### Google Drive (media): founder action needed
1. Use the **TCP Google account** (the official TCP email), not a personal account.
2. Create this folder tree, which follows the Agent Protocol:
   ```
   TCP/
   ├── 01_BRAND/            (logos, masters, fonts, brand PDF)
   ├── 02_CONTENT_BANK/     (reusable visuals, approved stills, SFX library)
   ├── 03_PRODUCTION/
   │   └── PAGE_001/ {01_Script, 02_Visuals, 03_Audio, 04_Edit, 05_Final}
   ├── 04_PUBLISHED/        (released masters, thumbnails, metadata as published)
   ├── 05_ANALYTICS/        (exports from YouTube Studio)
   └── 06_FINANCE/          (licence evidence, receipts, terms snapshots)
   ```
3. Optional, to let Claude read and upload media directly: claude.ai → **Settings → Connectors → Google Drive → Connect**, signed in as the TCP Google account. Claude will test it read-only first and report back. It is **unverified** whether the connector works inside Claude Code cloud sessions and how large a file it can upload.
4. Until the connector is verified, Claude delivers renders and audio as downloadable files in the session, and the founder places them in Drive.

**What goes where:**

| Item | GitHub | Drive |
|---|---|---|
| Blueprint, decisions, protocols, handovers | ✅ (master) | Optional PDF copy |
| Scripts, claim and source tables, rights and cost registers | ✅ | — |
| Remotion code, templates, skills | ✅ | — |
| Narration WAVs, renders, exports, thumbnails | ❌ (too large; keep out of git) | ✅ (master) |
| Licence evidence (screenshots, terms snapshots) | Index entry only | ✅ `06_FINANCE` |

The rights register in GitHub links each asset to its Drive file path. That link is the only "sync". Nothing synchronises automatically.

---

## 5. Voice audition plan (founder approval needed before Stage B)

**Verified options:**
- Higgsfield preset voices: about 60+ listed, each with a **free preview clip**.
- TTS models quoted: **ElevenLabs v4 Turbo** at 1.05 cr per ~30 s audition take; Seed Audio 1.0 at 2.3 cr for the same take.
- ChatGPT and CapCut voice export: not verifiable by Claude; rights unverified. Not recommended for the pilot.

**Stage A: free shortlist (founder, 0 credits).**
Claude cannot listen to audio, so the founder screens by ear. Open preview links from the voice list (Appendix A) on a phone and shortlist **3** against the brief:
- warm, intelligent, youthful but mature;
- clear international English;
- natural emotion;
- not "announcer" or "salesy".

Include at least one female and one male voice so the choice is real.

**Stage B: paid audition (≈3.15 credits; needs founder approval).**
- All three voices read the **same script** on the **same model** (ElevenLabs v4 Turbo), with default settings.
- Claude labels the takes **A, B and C** (blind), normalises loudness, and delivers the three files plus a one-page scorecard.
- Quotes are re-confirmed immediately before generation. If a preset voice is incompatible with the model, Claude stops and reports. No silent model switch.

Audition script: no factual claims, about 64 words, about 28 s at 135 wpm:
> Ever wondered why some questions stay with you for days? / Here's the thing. // Every question is a door. Open it, and there's a story waiting on the other side. / Some stories are tiny, hidden just beneath your skin. Others are as big as the sky. // This is The Curious Page. One question. One story. One page at a time. // Turn the next page. // Stay curious.

**Scorecard (1–5 each):**
- warmth;
- clarity for non-native listeners;
- natural emotion;
- pace control at 115–140 wpm;
- pronunciation of "The Curious Page";
- listening fatigue (play each take 3 times);
- distinctiveness;
- fits the brand without sounding like a doctor or authority figure.

ChatGPT may score the same blind files independently.

**Stage C: lock the narrator (founder).**
Record the voice name and ID, model, settings, date, Higgsfield terms date and a reference WAV in `governance/narrator.md` and Drive `01_BRAND`.

---

## 6. PAGE 001 production plan: within 15 credits

**Format:** TCP Motion Editorial, built as the "animated encyclopedia, a dictionary that comes alive".
- Stylised, non-graphic skin cross-sections drawn in code.
- A dictionary-entry page device frames the story: word, phonetics, definition, margin notes, page number.
- Remotion only. Captions are generated from the approved script.
- Burned-in `tcp.` signature in the safe area.

**Credit budget (quotes verified 2026-12-03; re-quoted before each spend):**

| Line | Credits |
|---|---|
| Stage B voice audition (3 takes) | 3.15 |
| Final narration (~60 s) | 1.20 |
| Narration retakes (max 2, founder-approved) | 2.40 |
| **Planned total** | **6.75** |
| Contingency, held unspent (could fund ≤4 still images at 1.75 cr if a code-drawn scene fails; needs separate approval) | 8.25 |
| **Cap** | **15.00** |
| Generated video clips | **0** (not affordable within the cap) |

**Steps, gates and acceptance criteria:**

| # | Step | Task lead | Reviewer | Gate | Acceptance criteria |
|---|---|---|---|---|---|
| 0 | Ratify Blueprint V1.1 | Founder | ChatGPT, Claude | **G0** | Decision register reconciled |
| 1 | Voice Stage A → B → C | Founder / Claude | ChatGPT (blind score) | **G1** (spend 3.15) and narrator lock | Narrator recorded with rights evidence |
| 2 | Source register and claim table: national health bodies, dermatology associations, peer-reviewed reviews | Claude | ChatGPT spot-check; optional medical reader (R7) | — | Every claim sourced; no individual advice; no fear claims; unresolved claims listed, not used |
| 3 | Script v1: 45–60 s, ~100–135 words, hook ≤1.5 s, one takeaway, ends "Stay curious." | ChatGPT **or** founder (draft); founder line-edit | Claude (fact, policy and timing QC) | **G2** script approval | Founder-approved; matches the claim table word for word |
| 4 | Narration take | Claude via Higgsfield | Founder | Spend within cap | 115–140 wpm, clean audio |
| 5 | Style frame + storyboard (shot list mapped line by line, page device, skin cross-section states) | Claude | ChatGPT (creative), founder | **G3** | Founder approves the look on 3 still frames before full animation |
| 6 | Remotion build: reusable `PageFrame`, `EntryCard`, `SkinSection`, `Caption`, `Signature` and `EndCard` components; animation; captions; audio mix | Claude | — | — | Components reusable for PAGE 002+ |
| 7 | Master v1 + QC report + rights register + cost ledger | Claude | Founder | **G4** | 1080×1920, 30 fps, H.264; captions exact; safe area clear; loudness normalised; no graphic imagery; disclosure and made-for-kids assessment written |
| 8 | Optional CapCut polish (keep both versions) | Founder | Claude (re-QC export) | — | Reproducible master preserved |
| 9 | Private upload test on a phone: watermark (R5), captions, UI overlap | Founder | Claude | — | Screenshots filed |
| 10 | Publish package: title, description with sources, labels → publish | Claude (draft) / founder | ChatGPT | **G5** | Founder publishes |

**Story spine (structure only; facts to be verified in step 2):**
1. Hook (question on screen).
2. The page opens on a dictionary entry.
3. What a pore and follicle are.
4. How a blockage becomes a pimple.
5. What squeezing does mechanically.
6. Possible consequences, stated only as strongly as the sources support.
7. The practical takeaway, consistent with health-body guidance.
8. "Stay curious." / "Turn the next page."

**Not in the pilot:** Higgsfield video, HyperFrames, Blender and Manim, new skills, automation of uploads.

---

## 7. Updated decision register (for Blueprint V1.1)

| ID | Decision | Previous state | Proposed V1.1 state | Source |
|---|---|---|---|---|
| D001 | The Curious Page; Every Question Has a Story | LOCKED | LOCKED | Status V1.0 |
| D002 | Palette: Electric Blue / Acid Yellow / Paper White / Ink Black | LOCKED | LOCKED | Status V1.0 |
| D003 | Three logo systems; Banner V4 | LOCKED | LOCKED | Status V1.0 |
| D004 | English-first global edutainment; 13–35 | Working | Working (unchanged) | Status V1.0 |
| D005 | Existing subscriptions first; no new costs without a proven gap | Proposed | **FOUNDER-DECIDED** | Founder response Q2 |
| D006 | ChatGPT creative lead / Claude ops lead | Proposed | **SUPERSEDED by D011** | Founder governance |
| D007 | Script and voice timing before visuals | Proposed | **FOUNDER-DECIDED** | Founder response |
| D008 | PAGE 001 = pimple; 002 bruise; 003 sleep | Proposed | 001 **FOUNDER-DECIDED**; 002–003 PROPOSED | Q4 |
| D009 | 3 episodes/week; 40/30/20/10 mix | Proposed | PROPOSED: validate after pilots (overrides the PDF spec) | Report C1 |
| D010 | Hybrid Shorts + long-form growth | Proposed | PROPOSED | — |
| D011 | **Founder-Led Triangle Operating Model**: one owner, two equal AI collaborators | — | **FOUNDER-DECIDED** | Founder governance |
| D012 | Founder owns all IP, assets, code, accounts, data; infrastructure under founder control | — | **FOUNDER-DECIDED** | Founder governance |
| D013 | Commercially licensed AI narrator; 3-voice audition; never impersonates experts or real people | — | **FOUNDER-DECIDED** (voice selection PENDING) | Q1 |
| D014 | Code-first production; Higgsfield only when it adds real value | — | **FOUNDER-DECIDED** | Q2 |
| D015 | PAGE 001 Higgsfield cap = 15 credits, all attempts counted; no top-up | — | **FOUNDER-DECIDED** | Q2 |
| D016 | Hybrid storage: private GitHub (text, code, registers) + Google Drive (media) | — | **FOUNDER-DECIDED** (GitHub VERIFIED; Drive PENDING) | Q3 |
| D017 | PAGE 001 format: Motion Editorial + dictionary-page device; 45–60 s; non-graphic; source register | — | **FOUNDER-DECIDED** | Q4 |
| D018 | Watermark: burned-in `tcp.` on Shorts and vertical; YouTube Studio watermark on long-form; private test first | — | **FOUNDER-DECIDED** (test PENDING, R5) | Q5 |
| D019 | Remotion code master is primary; CapCut for optional polish; preserve both | — | **FOUNDER-DECIDED** | Q6 |
| D020 | Strategic direction: "animated encyclopedia — a dictionary that comes alive" (initial, not permanent) | — | **FOUNDER-DECIDED** | Founder §3 |
| D021 | Hook first (≤1.5 s); branding as overlay; outro ≤1.5 s | Report P04 | PROPOSED | Report V1.0 |
| D022 | Founder authors or line-edits every final script (authorship evidence) | Report P07 | PROPOSED | Report V1.0 |
| D023 | Per-asset rights register + cost ledger (CSV in GitHub, evidence in Drive) | Report P10 | PROPOSED (founder asked for a cost ledger) | Report V1.0 / Q2 |
| D024 | Remotion is the single code engine; HyperFrames and other engines frozen for the pilot | — | PROPOSED | This response |
| D025 | Auditions recorded as `CHANNEL_SETUP` within the PAGE 001 cap | — | PROPOSED | R2 |
| D026 | Optional qualified medical read of the final script | — | PROPOSED | R7 |
| D027 | Trademark investigation (MyIPO) for name and marks before scaling | Report P13 | PROPOSED | Report V1.0 |
| D028 | Track expanded-YPP and full-ads milestones separately; re-verify in Studio | Report P11 | PROPOSED | Report V1.0 |

---

## ChatGPT handover (copy and paste)

```
Project: TCP | Workstream: Baseline V1.1 reconciliation
From / To: Claude → ChatGPT (via founder) | Date: 2026-12-03
Inputs: Founder Strategic Alignment Response; Claude Report V1.0; this document

CONFIRMED
- Founder-Led Triangle accepted; Claude and ChatGPT equal collaborators; founder owns everything.
- GitHub repo (private, founder-owned) live; Claude App limited to that repo. Drive not yet connected.
- Higgsfield: 45.5 credits, Basic. PAGE 001 cap 15 credits.
  Quotes: 5s clip 12.5–35 cr; audition take 1.05 cr (ElevenLabs v4 Turbo); 60s narration 1.2 cr; still 1.75 cr.
  => PAGE 001 has NO generated video; fully code-drawn (Remotion).

PLANNED CREDIT USE: 6.75 of 15 (3.15 audition, 1.2 narration, 2.4 retake buffer); 8.25 held.

KEY RISKS
R1 no generated video within cap · R3 preset voices not exclusive · R4 Higgsfield may train on content; terms changed Aug 2026
R5 possible double watermark on Shorts · R6 Brand PDF still states 60–90s, 3/week, title-card-first, unverified example claim
R7 no qualified medical reviewer · R8 AI narrator + health topic vs YouTube inauthentic-content guidance

REQUESTS TO CHATGPT
1. Challenge the proposed items D021–D028.
2. Draft PAGE 001 script options AFTER Claude's claim table exists (script must match sourced claims).
3. Optional: blind-score the three narrator auditions with the scorecard in §5.

NEXT FOUNDER ACTIONS
Ratify V1.1 · Stage A voice shortlist (free previews) · approve Stage B (≈3.15 cr) · GitHub 2FA · Drive folder tree (+ optional connector)
```

---

## Appendix A: Higgsfield preset voices (free previews; founder shortlists 3)

Read from the founder's Higgsfield account on 2026-12-03. The first 60 are listed; more exist. Gender is as labelled by Higgsfield. Accent and age are **not labelled**, so judge by ear. Open the previews in the Higgsfield web app's voice library (or ask Claude for any voice's preview link).

**Female (37):** Ainsley, Brielle, Faye, Delia, Celine, Elodie, Ginger, Giselle, Helena, Isla, Juno, Maeve, Nadine, Opal, Petra, Raina, Romy, Soraya, Talia, Livia, Daisy, Una, Evie, Kaia, Vera, Gracie, Hallie, Willow, Xenia, Yara, Annie, Zelda, Bella, Cora, Emily, Naomi, Onyx.

**Male (23):** Grady, Holden, Arthur, Archie, Fraser, Benji, Cillian, Dylan, Reid, Emmett, Desmond, Cody, Ian, Evan, Jasper, Alden, Knox, Barrett, Landon, Callan, Miles, John, Callum.

## Sources
- [Higgsfield Help Center — Who owns my generations and can I use them commercially?](https://higgsfield.ai/creator-hub/help-center/account-and-privacy/who-owns-my-generations-and-can-i-use-them-commercially)
- [Higgsfield — Terms of Use](https://higgsfield.ai/terms)
- [Higgsfield — Terms of use and privacy policy update](https://higgsfield.ai/es/blog/terms-of-use-privacy-policy-update)
- [MindStudio — Higgsfield terms of service backlash](https://mindstudio.ai/blog/higgsfield-terms-of-service-backlash) (third-party, critical)
- [Artlist vs. Higgsfield](https://artlist.io/blog/artlist-vs-higgsfield-comparison/) (competitor source)
- YouTube policy sources as cited in Claude Report V1.0.

*Human-Owned. AI-Powered. Curiosity-Driven. Every Question Has a Story. Stay curious.*
