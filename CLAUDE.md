# TCP Studio — The Curious Page

Production workspace for The Curious Page (TCP.), an English edutainment short-form brand: "Every Question Has a Story." Owner's studio; the team briefs in Bahasa Melayu or English, audience-facing copy is English.

## Governance
Current baseline docs: `governance/TCP_Claude_Alignment_Response_V1.1.md` (decision register D001–D028), pending Blueprint V1.1 ratification. PAGE 001: code-first, Remotion only, Higgsfield cap 15 credits (all attempts counted), no production until gates G0–G2 pass.

- **Founder-Led Triangle Operating Model** (`governance/TCP_Governance_Founder_Led_Triangle.md`): Founder = sole owner, Executive Producer and final decision-maker; ChatGPT and Claude = equal AI collaborators who may contribute across strategy, creativity, research, production, operations and QA, allocated by capability.
- The founder owns 100% of everything (brand, IP, assets, files, code, accounts, revenue, data). Any repo, storage or account Claude sets up must be under the founder's ownership.
- Founder approval is required for material spend, publishing and irreversible actions. No direct AI-to-AI contact: use the handover template.
- Say "task lead", never "owner", for an AI's responsibility.

## Project memory (decisions so far)
- **Production approach: 100% AI visuals + animated graphics.** No live-action shoots and no stock footage as a default. Every frame is either AI-generated (Higgsfield for cinematic/photoreal shots) or code-drawn motion graphics (Remotion, Manim, Three.js, GSAP, Blender, anatomy/hairline figures).
- Format: 9:16, 1080×1920, H.264, 30 fps, 60–90 s, 3 posts/week, English narration + subtitles, one consistent licensed AI narrator voice.
- Content mix: Inside Your Body 40% · Everyday Why 30% · What If? 20% (label as speculative) · Untold Pages 10%.
- **Editorial & Publishing Identity V1.0 (founder-approved): `brand/TCP_Editorial_Publishing_Guidelines_V1.md`.** Five identities (visual, voice, sonic, motion, editorial); PAGE copy framework; ✦ / Stay curious. / Turn the next page. / Welcome to the next page.; 8-item publishing kit per episode.
- Brand rules: `brand/brand-bible.md` (summary of `brand/TCP_Brand_Guidelines_V1.pdf`). **Official logos: `brand/logos/official/`** (V1 full wordmark, V2 tcp. wordmark with yellow underline, V3 c. monogram). Other PNGs in `brand/logos/` are older concept references. Video brand components (watermark, end card, subscribe CTA) use these files via `src/library/BrandAssets.tsx`; never recreate logos with text.
- **Narrator: Sterling** (Higgsfield preset `dc382508-c8bd-443c-8cb2-46e57b8d2e6f`, ElevenLabs v4 Turbo, defaults). Spec and rules: `governance/narrator.md`. **Sonic logo: The Living Dictionary** (founder-chosen), masters in `audio/sonic-logo/master/` (1.9 s main + 1.0 s short). Audition pack: `audio/TCP_Voice_and_Sonic_Audition_Pack_V1.md`.
- Pending from the brand guide: clean SVG masters, avatar/banner/handle clearance, trademark check, three pilot stories.
- AI disclosure is used on every upload where the platform asks for it.

## How work is done here
- **House episode pattern (founder-approved): `templates/TCP_Episode_Pattern_V1.md`.** Follow it for every new episode; reference build is PAGE 001 (`episodes/V01-P001-pop-a-pimple/`, `src/page001/episode/Episode.tsx`, `src/library/`).
- For any video / episode work, delegate to the `tcp-video-producer` agent (`.claude/agents/`).
- Before writing a motion prompt, use the `motion-prompt-library` skill for proven references, then write a new on-brand prompt.
- Episodes live in `episodes/<VOL>-<PAGE>-<slug>/`, tracked in `episodes/LOG.md`; brief template in `templates/episode-brief.md`.
- Tools and skills installed for production: see `TOOLKIT.md`. Restore them on a fresh machine with `bash setup.sh`.
- Two code-video engines: **Remotion** (React) and **HyperFrames** (HTML/CSS/GSAP, by HeyGen). House templates: `src/EndCard.tsx` (Remotion end card) and `hyperframes/title-card/` (HyperFrames title card). Run HyperFrames with `HYPERFRAMES_NO_TELEMETRY=1`.
- House Remotion example: `src/EndCard.tsx` (end card with brand fonts). Render in the cloud with `--browser-executable=/opt/pw-browsers/chromium`.
- Never spend generation credits or publish anything without the producer's approval.
- **YouTube publishing:** `tcp-youtube-publisher` skill (`publishing/README.md`). Uploads run only on GitHub Actions started by the founder; private + scheduled publishAt; OAuth secrets only in GitHub encrypted secrets, never in the repo or chat.

## Cloud environment notes
- The Default cloud environment allows these extra hosts: docs.google.com, download.blender.org, hairline.lucasmarkes.com, api.openverse.org, createmotion.io, scenes.design, motion-graphics.org, academy.codearia.com, cdn.higgsfield.ai, d1xarpci4ikg0w.cloudfront.net (Higgsfield voice previews), d8j0ntlcm91z4.cloudfront.net (Higgsfield results), developers.google.com and support.google.com (official Google docs; fetch with curl, the web-fetch tool may not see them).
- Not allowed yet: cdn.jsdelivr.net (use local GSAP/fonts), Hugging Face (WhisperX / ComfyUI model downloads) and download.pytorch.org.
- No GPU in cloud sessions: heavy AI generation goes to Higgsfield; Blender renders with Cycles.
