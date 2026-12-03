# TCP — Strategic Alignment Report (Claude)

| | |
|---|---|
| Report version | 1.0 (draft for founder review — nothing in it is approved until the founder confirms) |
| Date | 2026-12-03 |
| Author | Claude (Claude Code cloud session) |
| Baseline reviewed | Master Blueprint V1.0 (2026-12-03), Project Status V1.0 (2026-12-03), AI Agent Protocol V1.0 (2026-12-03), Claude Onboarding Prompt (unversioned), Brand Guidelines V1.0 PDF (Dec 2026) |
| Files not inspected | None. All five files were read in full. The PDF is byte-identical to the copy already in the studio workspace. |
| Production status | **No production started.** No credits spent, no accounts changed, nothing published. |

Status labels used throughout (from the Agent Protocol): **LOCKED** (founder-approved), **REPORTED** (founder says done; not independently checked), **PROPOSED**, **PENDING**, **VERIFIED** (evidence recorded in this report).

---

## Executive summary — the five things that matter most

1. **The pilot budget in the Blueprint cannot be funded today.** Higgsfield is on the **Basic plan with 45.5 credits** (VERIFIED). A 5-second 9:16 clip costs **35 credits** on the default model and **12.5 credits** on the cheapest models (VERIFIED quotes, nothing generated). The Blueprint's example of ~24 s of generated motion (4–6 clips) needs roughly 60–170 credits *before retries*. **Recommendation:** make PAGE 001 a *code-drawn Motion Editorial* episode (near-zero marginal cost, rendered by Claude), with at most 1–2 generated "hero" shots, or no generated shots at all.
2. **The biggest commercial risk is YouTube's inauthentic-content monetization rules, not production quality.** YouTube's July 2026 clarification lists three non-monetizable categories: generic or repetitive content, unsatisfying content, and *AI personas presenting as experts on sensitive topics such as health*. An AI voice, AI visuals, a fixed template at 3 videos a week and a 40% health pillar sit close to all three. **Recommendation:** build visible human authorship into the format from PAGE 001: founder-authored scripts, a narrator who never poses as a medical expert, cited sources and a distinctive non-template structure. Decide the narrator question (founder voice or licensed AI voice) before any audio is produced.
3. **The strongest asset TCP owns is the "page" device. It is not yet a format.** "Each story is a page in an expanding digital book" is in the brand guide, but nothing defines what a *page* looks like on screen. **Recommendation:** make a dictionary-entry "page" a recurring, ownable, code-drawn visual system: word, phonetics, definition, margin notes, page number. It differentiates TCP from generic science Shorts, costs almost nothing to repeat, and is human-designed IP. This applies the locked brand and does not change it.
4. **Retention design conflicts with brand ceremony.** A full-screen title card before the hook, which is how my earlier draft agent did it, costs the most valuable 1–2 seconds of a Short. **Recommendation:** open on the hook, show branding as a light overlay inside the first frames, and keep the outro to 1–1.5 s, as the Blueprint already proposes.
5. **There is no persistent shared workspace yet.** This Claude session runs in a temporary cloud container. Nothing here survives the session unless it is downloaded or pushed. GitHub is not linked and there is no Google Drive connector. **Recommendation:** pick one source of truth before PAGE 001 (a private GitHub repo is recommended). The repo is already prepared locally, with one commit waiting to push.

---

## 1. Project understanding (in my words)

TCP is a founder-led, AI-assisted **publishing studio**, not an AI channel. It turns one everyday question into one short, cinematic, accurate story with one takeaway. The product is the story and the trust behind it. AI is the means of production.

- **Positioning:** "Modern Vintage Editorial". The authority of an old dictionary delivered in a youthful short-form language. English-first and global.
- **Audience:** 13–35, led by teens and young adults. Each video still needs its own "made for kids" assessment.
- **Business model, in order:** YouTube Shorts audience → YouTube Partner Program (expanded tier first, then ads) → sponsorships and long-form → owned story libraries, books, characters and educational licensing.
- **IP ambition:** a durable library of stories, formats and characters that outlives any single platform or AI tool. That means *human authorship and brand protection* matter more than any individual video.
- **Immediate objective:** produce **PAGE 001, "What Happens When You Pop a Pimple?"** to a publishable standard. It should be accurate, readable, coherent, with rights and costs documented and founder approval. Use it to learn real production time and cost before committing to a cadence.

---

## 2. Capability audit

**Context Claude is running in:** a **Claude Code cloud session**, not a claude.ai Project. The container is temporary. Files persist only if they are downloaded or pushed to a repository. Claude has **no access** to ChatGPT, to the founder's local files, or to any account not listed below.

| Capability | Status | Evidence / permission notes | Manual or automated |
|---|---|---|---|
| Read files the founder uploads (MD, PDF, images, ZIP) | **VERIFIED** | All 5 onboarding files read in this session | Automated |
| Web search | **VERIFIED** | Used for the policy checks in this report. Results are US-located | Automated |
| Fetch public web pages | **VERIFIED, limited** | Works for hosts the environment allows. The founder approved 8 extra hosts this session. Blocked: Hugging Face, PyTorch downloads, jsDelivr CDN | Automated |
| Higgsfield (image, video, voice/TTS, sound effects, upscaling, editing room) | **VERIFIED connected (read-only checks)** | Balance read: Basic plan, 45.5 credits, 2 free "cameo" gens. Cost quotes obtained (§5). Preset voices listed. **No generation executed.** Commercial-use rights for the Basic plan and for each third-party model are **unverified** | Automated per shot, behind a founder-approved budget gate |
| Canva | **VERIFIED connected (read-only)** | Three brand kits visible: one unnamed, "Nuva" and "SEIA". **No TCP brand kit exists.** Design creation and export tools are available but untested | Automated with approval. Founder can also edit manually |
| Claude Docs and Claude artifacts (shareable pages) | **Connected, untested this session** | Tools present | Automated |
| Meta Ads | Connected, **out of scope** | Not used. No paid promotion is planned | — |
| GitHub | **UNAVAILABLE** | No GitHub account linked to this session. The `gh` token is invalid | Founder must connect GitHub at claude.ai/connect-github |
| Google Drive / YouTube Studio / CapCut / ChatGPT | **UNAVAILABLE** | No connector or API access. Everything involving these is manual and done by the founder | Manual |
| Code-drawn video rendering | **VERIFIED** | Rendered brand-correct 1080×1920, 30 fps, H.264 test cards with Remotion and HyperFrames. Manim render verified. Blender 5.2 headless with Cycles (CPU) verified. FFmpeg 6.1 available | Automated |
| Captions (word-level) | **Partially available** | WhisperX is installed but cannot download models (Hugging Face blocked). Alternatives: captions straight from the approved script (Remotion/HyperFrames), Higgsfield TTS timestamps (unverified), or CapCut auto-captions (manual) | Mixed |
| Image generation inside Claude | Only through Higgsfield or Canva | Claude cannot generate images natively | Automated with credit approval |
| GPU compute | **UNAVAILABLE** | No GPU. Local AI generation (ComfyUI) is impractical. Use Higgsfield | — |

**Existing Claude-side assets: built before this onboarding. The founder needs to know about these.**
Before the onboarding kit arrived, Claude built a `tcp-studio` workspace at the founder's request:
- a `tcp-video-producer` agent;
- a brand-bible summary;
- an episode-brief template and episode log;
- 59 installed skills: Remotion, HyperFrames, GSAP, motion design, Blender, the anatomy and hairline figure generators, and a motion-prompt reference library;
- a toolkit and installer script.

The Protocol asks *not* to create excessive skills before the audit is approved, so this is reported openly. Several assumptions in that draft agent conflict with this baseline (see §3, C3, C5, C6 and C12). **I recommend freezing it as DRAFT, using a small subset for PAGE 001 (§6), and revising it only after V1.1 is approved.**

---

## 3. Strategic critique

### 3a. Contradictions found in the baseline (not silently resolved)

| ID | Contradiction | Where | Recommended resolution (founder decides) |
|---|---|---|---|
| C1 | Brand PDF p.9 states "Start with 60–90 seconds, 3 posts per week" as the master spec. Project Status lists cadence as **PROPOSED** (D009) | PDF vs Status | Treat cadence as PROPOSED and validate it after the pilots. Add a note to the next PDF revision |
| C2 | Brand PDF requires "one consistent licensed AI voice". Blueprint: "actual voice not selected". The 2026 YouTube guidance makes an AI narrator on health topics a monetization risk | PDF vs Blueprint vs platform policy | Decide the narrator in a dedicated gate (Q1) before scripting audio |
| C3 | The YouTube branding watermark (Logo 03, entire video) is REPORTED live. Claude's draft agent *also* burns a `tcp.` watermark into every export, which would show two marks. It is **unverified whether YouTube's branding watermark displays on Shorts at all** | Status vs Claude draft | Pick one: (a) rely on the YouTube watermark and verify it on the first private upload, or (b) burn it in, which survives cross-posting later, and disable the YouTube one |
| C4 | The Blueprint's cost example (24 s generated motion, 4–6 clips) cannot be funded by the current 45.5 credits | Blueprint vs verified balance | Code-first pilot (P02), or a founder-approved top-up |
| C5 | Brand PDF and Claude's draft open with a title card. Blueprint wants the hook in the first 1–3 s and a 1–2 s outro | PDF vs Blueprint | Hook first, brand overlay, short outro (P04) |
| C6 | The Protocol's storage structure (`01_BRAND … 06_FINANCE`) differs from Claude's draft workspace (`brand/`, `episodes/`, `templates/`) | Protocol vs Claude draft | Adopt the Protocol's structure and migrate Claude's workspace into it |
| C7 | The onboarding assumes a "dedicated Claude project" holding the files as persistent knowledge. In reality this is a temporary Claude Code session with no persistent project storage | Onboarding prompt vs reality | Use the GitHub repo as Claude's memory (P08). Optionally also mirror key docs into a claude.ai Project |
| C8 | The Blueprint's YPP target quotes only the full-ads thresholds (1,000 subscribers + 4,000 watch hours or 10M Shorts views). YouTube's help page lists Malaysia for the **expanded YPP** (500 subscribers, 3 public uploads in 90 days, plus 3,000 watch hours or 3M Shorts views) | Blueprint vs YouTube help page | Track both milestones. Verify current terms in YouTube Studio → Earn before relying on them |
| C9 | Blueprint workflow puts keyframes in ChatGPT and animation in Higgsfield. Two image engines with a manual file transfer between them causes style drift | Blueprint | One visual source per episode; reference images travel with the brief |
| C10 | Founder direction "100% AI visuals and animated graphics" (stated in this chat, REPORTED) vs the Blueprint's three visual formats, which are untested | Chat vs Blueprint | Compatible. All three formats are AI or code-made. Pick **one** format for PAGE 001 (P03) |
| C11 | The Blueprint's channel is YouTube-first. Claude's draft referenced TikTok and Reels safe areas | Claude draft | Optimise for YouTube Shorts only until a cross-post decision |
| C12 | The Protocol wants claims escalated and the founder to approve the script before generation. Claude's draft ran research straight into scripting | Claude draft | Align to the Protocol's gates (§7) |

### 3b. Findings ranked by impact × urgency

| Rank | Finding | Impact | Urgency | Alternatives and trade-offs |
|---|---|---|---|---|
| 1 | **Monetization and authenticity risk.** AI narrator + AI visuals + fixed template + health-heavy mix matches YouTube's named inauthentic-content categories | Critical (business model) | Before PAGE 001 audio | **A)** Founder narrates: strongest authenticity and IP, but costs founder time and needs a voice. **B)** A licensed AI voice, framed as a *storyteller*, never a doctor: cheaper and consistent, with policy and rights risk. **C)** AI voice for the pilots only and reassess before applying for YPP. Recommend A or C, and decide explicitly |
| 2 | **Budget infeasible** for generated-motion-led episodes | Critical | Now | **A)** Code-drawn Motion Editorial plus ≤1–2 hero clips (recommended). **B)** Top up credits (price not verified by Claude). **C)** ChatGPT stills with Ken-Burns/parallax motion: zero credits, but manual transfer |
| 3 | **Medical accuracy and policy for PAGE 001.** Health content is held to YouTube's medical misinformation policy. Pimple content invites graphic imagery and fear hooks | High | Before scripting | Keep PAGE 001 but run the strict claim table with authoritative dermatology sources and non-graphic diagrams, **or** swap to PAGE 002 (bruise): lower medical risk and a naturally visual colour change. The founder's priority stands unless the founder chooses to swap |
| 4 | **Retention architecture.** Title cards, slow intros and a 60–90 s target are unproven for Shorts | High | Before storyboard | Hook ≤1.5 s with no full-screen brand card. Target ~45–60 s for the pilot. Test the length range across the pilots instead of fixing it now |
| 5 | **IP protection.** Purely AI-generated visuals may not attract copyright in many jurisdictions. The name and logos have a pending trademark check. The sparkle motif is common in AI branding (distinctiveness risk). If any logo element came from Canva or AI, registrability needs checking | High (long-term value) | Before scaling, not blocking PAGE 001 | Keep authorship evidence: script drafts, founder edits, prompt logs, design decisions. Treat formats, characters, story bible and scripts as the core IP. Start a trademark search and filing in Malaysia (MyIPO) for the name and marks. Claude cannot verify fees or legal outcomes; get IP counsel |
| 6 | **Differentiation.** Short science explainers are a crowded category | Medium-High | Pilot design | The ownable "page" device (dictionary entry, margin notes, page numbers, "Turn the next page") as the visual spine. It is cheap to repeat and recognisable within a second |
| 7 | **No single source of truth.** Two AIs and a founder hand files around by hand. Claude's workspace is temporary | Medium | Before PAGE 001 | GitHub private repo (versioned, Claude can read and write once linked) vs Google Drive (founder-friendly, Claude has no access). Recommend GitHub for text, specs and code; the founder keeps large media wherever is convenient |
| 8 | **Cadence of 3 a week is unvalidated** given approval gates and a solo founder | Medium | After pilots | Measure real hours and credits per pilot, then set the cadence |
| 9 | **Unnecessary complexity.** Three visual-format experiments, two code-video engines and 59 skills is too much for a first pilot | Medium | Now | Pilot stack: Remotion **or** HyperFrames (pick one), FFmpeg, Higgsfield (optional) and the producer agent |
| 10 | **Rights are unverified everywhere:** Higgsfield Basic-plan commercial terms per model, ChatGPT images, Canva Pro content licence, CapCut music and TTS, Openverse (licences vary; NC and ND are unsuitable for a monetized channel), fonts (DM Serif, Inter and Plex Mono are open licences: low risk) | Medium | Before the final master | A rights register per asset (§7). Claude can pre-check documentation; the founder confirms account-level terms |
| 11 | **"Made for kids" misclassification.** Bright animation, simple English and a 13+ audience can read as child-directed | Medium | At upload | Keep the tone young-adult. Assess every upload. Record the reason in the publish package |
| 12 | **Advanced Features review pending** | Low for the pilot | — | Not a blocker for script or production (as the Status file already says) |

---

## 4. Agent alignment

Principle: **one accountable owner per deliverable, one independent reviewer where errors are costly**. Agents never talk to each other directly; the founder carries versioned files and handover notes.

| Deliverable | Owner | Independent reviewer | Why |
|---|---|---|---|
| Strategy, brand and spending decisions | Founder | Claude and ChatGPT (advisory) | Founder authority |
| Topic shortlist and story angle | ChatGPT | Claude (feasibility, accuracy risk) | Creative strength |
| Research and claim-source table | **Claude** | ChatGPT (spot-check) | Claude has verified web search and file discipline |
| Script draft | ChatGPT **or** founder | Claude (fact and policy QC, timing) | Creative voice. **Recommend the founder authors or edits the final script line by line** to secure human authorship |
| Script approval | Founder | — | Gate |
| Visual format and episode style sheet | ChatGPT (concept) → Claude (spec) | Founder | Concept vs executable spec |
| Storyboard and shot list | **Claude** | ChatGPT (creative) | Claude renders most shots, so it should own the executable plan |
| Code-drawn shots, brand overlays, captions | **Claude** | Founder | VERIFIED rendering capability |
| AI-generated hero shots (if any) | Claude via Higgsfield, behind a budget gate | Founder | VERIFIED tool access, credit control |
| Narration | Founder (own voice) **or** Claude via Higgsfield TTS | Founder | Depends on Q1 |
| Master assembly | **Claude (code master, reproducible)**. CapCut as fallback or polish by the founder | Founder | Version control and repeatability. CapCut has no integration |
| QC report | Claude | Founder | Checklist-driven |
| Upload, metadata, scheduling | Founder (YouTube Studio) | Claude (metadata draft and checks) | No YouTube integration |
| Cost and credit ledger | Claude | Founder | Can read Higgsfield balance and transactions |
| Analytics review | Founder exports → ChatGPT and Claude analyse | — | No analytics access |

**Handoff method:**
- Use the Protocol's handover template on every transfer.
- File names carry episode, deliverable, version and date, e.g. `PAGE001_Script_v03_2026-12-05.md`.
- Approved files are never edited; a new version is created instead.
- Once GitHub is linked, every Claude deliverable is committed with a message naming its version. The founder pastes the relevant files into ChatGPT.

---

## 5. Production stack audit (PAGE 001)

| Tool | Can do for PAGE 001 | Executed by | Verified? | Rights / cost to check |
|---|---|---|---|---|
| ChatGPT Plus | Story angle, script drafts, concept art, keyframes | Founder runs it; manual transfer | Not verifiable by Claude | OpenAI output terms; style consistency with any Higgsfield shots |
| Claude (this session) | Research and claim table, script QC and timing, storyboard, code-drawn animation, captions, master render, QC, cost ledger | Claude | VERIFIED (§2) | Remotion free licence covers organisations of ≤3 employees (VERIFIED from the licence file). GSAP standard no-charge licence. HyperFrames Apache-2.0 |
| Higgsfield (Basic, 45.5 credits) | 1–3 short hero clips **or** narration takes **or** keyframes | Claude, with approval | Balance and quotes VERIFIED | **Quotes (5 s, 9:16, 720p, no audio):** Seedance 2.5 = 35 cr; Seedance 2.0 fast = 12.5 cr; MAGI-2 = 12.5 cr. GPT Image 2.6 keyframe (2k, medium) = 1.75 cr. ElevenLabs v4 Turbo narration (~60 s) ≈ 1.2 cr. Commercial rights per plan and model **unverified** |
| Canva Pro | Thumbnails, channel graphics, a TCP brand kit (none exists yet) | Founder or Claude | Connection VERIFIED; no TCP kit | Canva content licence: elements cannot be trademarked or used as logo components (verify the logo's provenance) |
| CapCut Pro | Manual edit, voice audition, auto-captions | Founder | Not verifiable | Music and TTS commercial terms for monetized YouTube |
| YouTube Studio | Private upload test, watermark check, publishing | Founder | REPORTED setup | AI disclosure (realistic content), made-for-kids setting, medical content policy |

**No new paid subscription is recommended.** The one gap is Higgsfield credits. Spending on it is justified only if PAGE 001's storyboard shows a shot that code-drawn animation cannot carry. Claude cannot see Higgsfield's top-up prices, so none are quoted here.

---

## 6. Minimum skills for PAGE 001

**Build nothing new now.** Reuse the following:

| Need | Reuse | Inputs → outputs | Acceptance test on PAGE 001 |
|---|---|---|---|
| Research, claim verification, script QC and handover | Existing `tcp-video-producer` agent (stages 2, 3, 8, 9), revised to V1.1 after approval | Question → claim table, timed script, QC checklist, handover note | Every factual sentence has an authoritative source. No unsupported medical claim. Word count fits the target duration at 115–140 wpm |
| Code-drawn animation and master render | **One** engine: Remotion (recommended: React components become reusable TCP templates) **or** HyperFrames | Storyboard + narration audio → 1080×1920 30 fps H.264 master | `ffprobe` spec pass. Captions match the narration word for word. Brand colours and fonts correct |
| Motion quality | `motion-design` skill | Shot timing and easing | Founder visual review |
| Generated shots (optional) | Higgsfield tools | Shot prompt + reference → clip | Within the approved credit cap and retry limit |

**Deferred until the work repeats:** brand-guardian, Higgsfield-director, publishing-manager, growth-analyst and finance skills. Blender, Manim, anatomy, hairline and the second video engine stay installed but **unused** for the pilot.

---

## 7. Automation and cost controls

**Feasible now (Claude-automated, behind gates):**
- claim-table drafting with sources;
- script timing (word count → seconds);
- Higgsfield cost quotes before every spend;
- code-drawn renders, caption burn-in and audio loudness normalisation;
- technical QC (`ffprobe` spec, duration, safe-area overlay check);
- reading back the cost ledger from Higgsfield transactions.

**Later, or manual only:** YouTube upload, scheduling and analytics (no integration); CapCut edits; ChatGPT handoffs; any publishing.

**Approval gates (from the Protocol, applied to PAGE 001):**
1. Claim table + script → **founder approves** before any audio or visuals.
2. Narrator decision and test take → **founder approves**.
3. Storyboard + credit budget (per-shot cap, max 1 retry per shot unless re-approved) → **founder approves** before any credit is spent.
4. Final master + QC report + rights register + disclosure assessment → **founder approves**.
5. Upload as Private → founder checks on a phone → **founder publishes**.

**Cost ledger:** one CSV in the repo (`06_FINANCE/cost_ledger.csv`). Claude fills it; the founder confirms.

```
date,episode,stage,tool,model_or_item,job_id,purpose,credits_quoted,credits_charged,cash_cost_myr,result(kept/failed/unused),approved_by,notes
```

Per episode, report:
- credits used, including failed attempts;
- usable-shot yield (kept ÷ generated);
- founder hours;
- Claude-side wall-clock time;
- allocated subscription share. Record this separately so it is not double-counted.

**Rights register:** one row per asset: `asset, source/tool, plan/licence, commercial use OK?, attribution required?, evidence link/date, checked_by`.

---

## 8. PAGE 001 pilot plan: shortest credible path (not started)

**Proposed format:** *Motion Editorial*, code-drawn:
- skin cross-section diagrams, follicle, sebum, bacteria and immune response as clean stylised graphics. Never graphic gore;
- the TCP "page" device as the frame;
- 0–2 optional Higgsfield hero shots (≤ 25 credits total, founder-approved).

| # | Deliverable | Owner | Depends on | Acceptance criteria |
|---|---|---|---|---|
| 0 | Decisions Q1–Q6 answered; V1.1 baseline issued | Founder (+ChatGPT reconcile) | This report | Decision register updated |
| 1 | Shared repo live; workspace migrated to the Protocol's folder structure | Founder connects GitHub → Claude pushes | Q3 | Repo private; Claude can commit |
| 2 | Claim table (sources: national health services, dermatology associations, peer-reviewed reviews) | Claude | 0 | All claims sourced. Escalated items listed. Explicitly no fear claims (e.g. no unsupported "danger zone" myths) |
| 3 | Script v1 (45–60 s, ~100–130 words, hook ≤1.5 s, one takeaway, "Stay curious.") | ChatGPT or founder | 2 | Founder line-edit; Claude QC pass |
| 4 | Narration take + timing map | Founder or Claude (Q1) | 3 approved | Clear, warm, 115–140 wpm; rights evidence filed |
| 5 | Style sheet + storyboard + shot budget | Claude (ChatGPT creative review) | 4 | Every shot maps to a script line; credit plan approved |
| 6 | Shots and brand overlays rendered; captions from the approved script | Claude | 5 | Visual consistency across shots; brand colours and fonts correct |
| 7 | Master v1 + QC report + rights register + cost ledger | Claude | 6 | Spec 1080×1920, 30 fps, H.264; loudness OK; captions exact; safe area clear; disclosure and made-for-kids assessment written |
| 8 | Private upload test (watermark display, captions, UI overlap on a phone) | Founder | 7 | Screenshot evidence |
| 9 | Publish package (title, description with sources, labels) → publish | Founder | 8 | Founder approval |

**Scale-up comes later, not now:** PAGE 002–003 run with the same templates; measure, then set the cadence; then build the deferred skills, the Canva brand kit and thumbnails as a system.

---

## 9. Critical questions (blocking or commercially material)

1. **Narrator:** Will you narrate yourself, or use one licensed AI voice? This determines authenticity, the YouTube monetization risk on health topics, and rights.
2. **Higgsfield budget:** Will PAGE 001 work within the current 45.5 credits (code-first, ≤1–2 generated shots), or will you approve a top-up? Please share the top-up price from your account so the ledger stays factual.
3. **Source of truth:** Can you connect GitHub so Claude can push the private repo (recommended)? Or do you prefer Google Drive, which keeps Claude's work manual?
4. **PAGE 001 topic:** Keep the pimple story (higher medical-claims and imagery risk, strong curiosity) or open with the bruise story (lower risk, very visual)?
5. **Watermark:** YouTube branding watermark only, or a burned-in `tcp.` mark? (C3)
6. **Final assembly:** Claude's reproducible code master, or the founder's CapCut edit as the master?

---

## 10. Decision proposals

| ID | Current assumption | Recommended change | Evidence / reason | Risks | Founder decision |
|---|---|---|---|---|---|
| P01 | Pilot cost model: ~24 s generated motion, 4–6 clips | Code-drawn Motion Editorial as the default; generated clips only for shots code can't carry; hard credit cap per episode | Verified balance of 45.5 cr; quotes of 12.5–35 cr per 5 s clip | Less photoreal "cinematic" feel | Approve / modify |
| P02 | Three visual formats tested in the pilots | PAGE 001 tests **one** format (Motion Editorial). Others are tested in PAGE 002–003 only if the budget allows | Complexity, budget | Slower format discovery | Approve / modify |
| P03 | "Page" is a metaphor only | Define a recurring on-screen "page" device (dictionary entry, phonetics, margin notes, page number) as a TCP format asset | Differentiation + IP + low cost | Formula fatigue if overused, so vary it | Approve concept → Claude drafts the spec |
| P04 | Title card opens the video (PDF / draft agent) | Hook first (≤1.5 s); brand as overlay; outro ≤1.5 s | Shorts retention; Blueprint already wants a 1–2 s outro | Weaker brand imprint, offset by the page device | Approve |
| P05 | 60–90 s target | Pilot at 45–60 s; test length across the pilots | Retention risk; unproven | Less depth per story | Approve / modify |
| P06 | AI narrator assumed (PDF) | Explicit narrator decision gate (Q1); never present the narrator as a medical expert | YouTube July 2026 inauthentic-content clarification | Time cost (founder voice) or policy risk (AI voice) | Decide |
| P07 | Script authorship unspecified | Founder authors or line-edits every final script; keep drafts as authorship evidence | IP + policy authenticity | Founder time | Approve |
| P08 | "Dedicated Claude project" holds the knowledge | Private GitHub repo as the single source of truth, using the Protocol's folder structure; Claude commits every version | Temporary container; no Drive access | Founder must connect GitHub | Approve |
| P09 | Watermark via YouTube only, plus Claude's burned-in mark | Choose one (Q5); verify on a private upload | Double-watermark risk; Shorts display unverified | — | Decide |
| P10 | Rights assumed via paid plans | Per-asset rights register; no asset in the final master without an entry | Protocol + unverified plan terms | Admin time | Approve |
| P11 | YPP target = full-ads thresholds | Track the expanded-YPP milestone (Malaysia listed) and full ads separately; re-verify in Studio | YouTube help page | Terms change | Approve |
| P12 | Claude's pre-onboarding workspace (agent + 59 skills) | Freeze as DRAFT; use the minimum subset (§6); revise the agent to V1.1 after approval | Protocol: no excess skills before the audit | None | Approve |
| P13 | Trademark check "pending" | Start a MyIPO trademark search and filing plan for the name and marks before scaling; check logo provenance (AI or Canva elements) | Long-term IP value | Cost (unverified); legal advice needed | Approve to investigate |

**Approved decisions preserved:** D001 (name, tagline), D002 (palette), D003 (logos, Banner V4) and the Brand Guidelines PDF as visual authority. **No change is proposed to the locked brand identity.**

---

## ChatGPT handover (copy and paste)

```
Project: TCP | Workstream: Strategic alignment (pre-production)
From / To: Claude → ChatGPT (via founder)
Date / baseline: 2026-12-03 / Blueprint V1.0, Status V1.0, Protocol V1.0, Brand Guidelines V1.0 PDF
Files Claude could not inspect: none

CONFIRMED CAPABILITIES (Claude, verified this session)
- Web search; file reading; code-drawn video rendering (Remotion/HyperFrames/Manim/Blender-CPU, FFmpeg) at 1080x1920/30fps/H.264
- Higgsfield connected: Basic plan, 45.5 credits (read-only checks; nothing generated)
  Quotes (5s, 9:16, 720p): Seedance 2.5 = 35 cr; Seedance 2.0 fast / MAGI-2 = 12.5 cr; keyframe (GPT Image 2.6) = 1.75 cr; ~60s TTS ≈ 1.2 cr
- Canva connected (no TCP brand kit exists)
- NOT available: GitHub (not linked), Google Drive, YouTube Studio, CapCut, ChatGPT. Claude's workspace is temporary until pushed to a repo.

TOP RISKS
1. YouTube inauthentic-content monetization rules (Jul 2026 clarification): AI narrator + AI visuals + template + health topics
2. Budget: current credits fund ~1–3 short clips, not the Blueprint's 24s generated-motion model
3. Medical accuracy/policy for PAGE 001 (pimple): non-graphic, sourced, no fear claims
4. Retention: title card before hook; 60–90s unproven for Shorts
5. IP: AI-output copyright uncertainty; trademark check pending; logo provenance unchecked

RECOMMENDED ROLE SPLIT
Founder: decisions, final script authorship/line-edit, approvals, YouTube upload
ChatGPT: topic angles, narrative drafts, creative concepts, creative review of storyboards
Claude: claim tables, script QC/timing, storyboard, code-drawn rendering, Higgsfield shots (budget-gated), master assembly, QC, cost ledger

ACCEPTED CONSTRAINTS (unchanged)
Locked brand (D001–D003, PDF). No new subscriptions without a proven gap. Founder approves strategy, spend, final output, publication.

PROPOSED CHANGES (not approved)
P01 code-first pilot with credit cap; P02 one visual format for PAGE 001; P03 recurring on-screen "page" device;
P04 hook-first, brand overlay, short outro; P05 45–60s pilot; P06 narrator decision gate; P07 founder authors final scripts;
P08 private GitHub repo as source of truth; P09 single watermark method; P10 rights register; P11 track expanded YPP;
P12 freeze Claude's pre-onboarding workspace as DRAFT; P13 trademark investigation.

UNRESOLVED DECISIONS (founder)
Q1 narrator (founder vs licensed AI); Q2 credit budget/top-up; Q3 GitHub vs Drive; Q4 PAGE 001 topic order;
Q5 watermark method; Q6 master assembly (Claude code master vs CapCut).

NEXT STEPS
1. ChatGPT reviews and challenges this report; founder reconciles → Blueprint V1.1
2. Founder answers Q1–Q6; connects GitHub
3. Claude starts the PAGE 001 claim table only after V1.1 approval
```

---

### Sources consulted for policy and eligibility checks
- [Tubefilter — YouTube inauthentic content monetization policy update (2026-07-13)](https://www.tubefilter.com/2026/07/13/youtube-inauthentic-content-monetization-policy-update/)
- [TechCrunch — YouTube clarifies policies around AI slop (2026-07-20)](https://techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/)
- [TheDesk — YouTube clamps down on low-quality AI content (2026-07)](https://www.thedesk.net/2026/07/youtube-clamps-down-low-quality-ai-slop/)
- [YouTube Help — Disclosing use of altered or synthetic content](https://support.google.com/youtube/answer/14328491)
- [YouTube Help — Overview of the expanded YouTube Partner Program](https://support.google.com/youtube/answer/13429240)
- [YouTube Help — YPP overview & eligibility](https://support.google.com/youtube/answer/72851)
- Shorts branding-watermark display: **not confirmed** by any source found; verify on a private upload.

*Every Question Has a Story. Stay curious.*
