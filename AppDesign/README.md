# Handoff: Upwork Proposal Strategist — Premium Redesign

## Overview
A premium, "pro-tool" visual redesign of the existing **Upwork Proposal Strategist** Streamlit app.
It restyles the existing 5-step flow — **Setup → Dossier → Job Screenshot → Analysis → Proposal** —
into a polished desktop-app aesthetic: a lock-step sidebar with a progress rail, refined cards and
chips, a dramatic dark "verdict" hero on the Analysis screen, animated reveals/count-ups, a
typewriter proposal draft, and an optional Tweaks panel (accent / dark mode / font / verdict
boldness / density).

**This is a restyle, not a re-architecture.** The app's flow, gating logic, services, and
`st.session_state` model stay exactly as they are today. Your job is to make the existing screens
*look and feel* like the references.

---

## About the Design Files
The files in this bundle are **design references built in HTML/React** — a clickable prototype that
shows the intended look, motion, and behavior. **They are not production code to paste in.**

The real app is **Streamlit (Python)**. The task is to **recreate these designs inside the existing
Streamlit codebase** using the patterns it already uses:

- **Global styling** lives in `app/ui/theme.py` as an injected `<style>` block (`_GLOBAL_CSS`) plus
  helper functions (`render_app_header`, `status_chip`, `section_label`, `sidebar_title`). Extend
  these — most of the redesign is CSS.
- **Custom visual blocks** (the stepper sidebar, the verdict hero, the score ring, status chips,
  provider tiles) are emitted with `st.markdown(..., unsafe_allow_html=True)`.
- **Rich/animated pieces** that need JS (animated score ring, count-ups, typewriter, scan sweep)
  should be rendered with `streamlit.components.v1.html(...)` (an isolated iframe), the same
  mechanism already used for the copy button in `proposal_screen.py`.
- **Native widgets** (`st.button`, `st.text_input`, `st.file_uploader`, `st.selectbox`) are styled
  via CSS attribute selectors in `theme.py` (the project already does this for `.stButton`).

Where pixel-perfect fidelity is impossible in pure Streamlit (e.g. the exact card hover lift), get
as close as the framework reasonably allows — match colors, type, spacing, and radii first; motion
second.

---

## Fidelity
**High-fidelity (hifi).** Final colors, typography, spacing, radii, shadows, and interactions are all
specified below with exact values. Recreate them as closely as Streamlit permits.

---

## Design Tokens

Add these as CSS custom properties at the top of the injected stylesheet (`:root { ... }`), then
reference them everywhere. Two themes — light is the default.

### Light theme (default)
| Token | Value | Use |
|---|---|---|
| `--canvas` | `#eef0f5` | page background behind the "window" |
| `--surface` | `#ffffff` | cards, inputs-on-card |
| `--surface-2` | `#f7f8fb` | sidebar, title bar, inset fields, subtle panels |
| `--surface-3` | `#f0f2f7` | chips, icon wells |
| `--line` | `#e6e8f0` | primary borders |
| `--line-2` | `#eef0f6` | hairline dividers |
| `--ink` | `#0d1017` | headings, primary text |
| `--ink-2` | `#3a4150` | body text |
| `--muted` | `#6b7280` | secondary text |
| `--faint` | `#9aa1b1` | tertiary / mono labels |
| `--accent` | `#4f46e5` | primary actions, active step (INDIGO) |
| `--accent-2` | `#6366f1` | gradient top-stop for buttons |
| `--accent-soft` | `rgba(99,102,241,.10)` | accent tint backgrounds |
| `--accent-line` | `rgba(99,102,241,.28)` | accent-tinted borders |
| `--ok` | `#16a34a` | "Apply Confidently" / strengths / success |
| `--warn` | `#df8a0c` | "Proceed With Caution" / concerns / heads-up |
| `--bad` | `#dc2626` | "Do Not Proceed" / errors |
| `--shadow-sm` | `0 1px 2px rgba(16,22,40,.06), 0 1px 1px rgba(16,22,40,.04)` | resting cards |
| `--shadow-md` | `0 4px 16px rgba(16,22,40,.07), 0 1px 3px rgba(16,22,40,.05)` | hover / raised |
| `--shadow-lg` | `0 18px 50px rgba(16,22,40,.13), 0 4px 14px rgba(16,22,40,.07)` | verdict hero |

### Dark theme (optional — only if you implement the dark Tweak)
`--canvas:#0a0c11` · `--surface:#13161d` · `--surface-2:#171b23` · `--surface-3:#1d222c`
`--line:#262c38` · `--line-2:#1f2530` · `--ink:#f1f3f8` · `--ink-2:#c4cad6`
`--muted:#8b94a6` · `--faint:#5e6675`. Accents and verdict hues are unchanged.

### Accent options (Tweak — default indigo)
Indigo `#4f46e5` (accent-2 `#6366f1`) · Emerald `#0e9f76` (`#14b88a`) ·
Azure `#2563eb` (`#3b82f6`) · Ember `#e0653a` (`#f0794d`).
**Keep the brand accent distinct from the verdict greens/ambers/reds** so the verdict always reads.

### Typography
- **UI / display:** `Geist` (Google Fonts). Fallbacks: `system-ui, sans-serif`.
- **Mono (labels, file names, numbers, metrics):** `Geist Mono`, fallback `JetBrains Mono, ui-monospace, monospace`.
- Tweakable font options: `Geist`, `Manrope`, `Space Grotesk`.
- Import: `@import url('https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500;600&family=Manrope:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');`

| Role | Family | Size | Weight | Tracking | Notes |
|---|---|---|---|---|---|
| Screen H1 | Geist | 31px | 600 | -0.02em | line-height 1.08 |
| Subtitle | Geist | 15px | 400 | — | `--muted`, max-width 560px, lh 1.5 |
| Step eyebrow | Geist Mono | 11.5px | 600 | 0.14em | uppercase, `--accent`, with a 26px hairline after it |
| Section label | Geist Mono | 11px | 600 | 0.13em | uppercase, `--faint`, often with a 14px icon |
| Body | Geist | 14–14.5px | 400 | — | lh 1.5–1.68 |
| Button | Geist | 14.5px (lg 15.5 / sm 13) | 600 | 0.005em | — |
| Chip | Geist | 12.5px | 600 | — | — |
| Verdict title | Geist | 38px (dramatic) / 32px | 700 | -0.025em | lh ~1.04 |
| Score number | Geist | 38px | 700 | -0.02em | inside ring |
| Metric (proof count) | Geist | 26px | 700 | — | — |

### Radii / spacing
- Radii: window/screen `16`, cards `16`, buttons & inputs `11`, provider tiles `14`, icon wells `9–11`, chips/pills `999`, verdict hero `20`.
- Card padding: `22px` (scaled by density multiplier — see Tweaks).
- Content column: centered, `max-width: 720px`, padding `34px clamp(24px,4vw,44px) 48px`.
- Sidebar width: `262px`. Title bar height: `46px`.
- **Density Tweak:** multiply paddings/gaps and H1 size by `0.82` (compact) or `1.0` (comfortable).

---

## Global Shell / Window Chrome

The whole app sits in a **simulated desktop window** centered on a tinted canvas. In Streamlit you
likely won't reproduce the OS window bezel literally — instead apply its *spirit*: a max-width
container, a thin top "title bar" strip, and the two-pane sidebar+content split (Streamlit already
gives you the sidebar). If you do want the framed look, wrap the app body via injected CSS on
`[data-testid="stAppViewContainer"]`.

- **Canvas background (light):** `radial-gradient(1200px 800px at 80% -12%, rgba(99,102,241,.10), transparent 55%), radial-gradient(1000px 760px at 4% 112%, rgba(99,102,241,.06), transparent 55%), linear-gradient(180deg,#e7eaf2,#dde1ec)`.
- **Title bar:** height 46, `--surface-2`, bottom `1px solid --line`. Left: three 12px traffic-light dots (`#ff5f57 #febc2e #28c840`). Center: 18px rounded accent-gradient app glyph + "Upwork Proposal Strategist" (13px/600, `--ink-2`). Right: a status **chip** reflecting flow progress (see below).
- **Window shadow:** `0 40px 90px rgba(8,12,30,.4), 0 12px 32px rgba(8,12,30,.22)`.

### Header status chip (top-right) — maps to existing `_header_chip()`
| Condition | Tone | Icon | Label |
|---|---|---|---|
| proposal verified | ok (green) | check | `Proposal ready` |
| analysis done / on analysis+ | accent (indigo) | target | `Analysis ready` |
| api ok | ok | check | `API ready` |
| else | warn (amber) | lock | `Connect AI to start` |

---

## Sidebar — Lock-step Stepper

Replaces the current sidebar buttons. Vertical list of the 5 steps with a connecting progress rail.

- Container: `--surface-2`, right border `1px solid --line`, padding `20px 14px`. A mono uppercase
  eyebrow "WORKFLOW" (10.5px/600, 0.16em, `--faint`) at top.
- **Progress rail:** a 2px vertical track (`--line`) centered on the step circles (left ≈ 25px),
  with an accent-gradient fill (`linear-gradient(180deg,var(--accent-2),var(--accent))`) whose
  height = `furthestReachedStep / (5-1)`. Animate height `.5s cubic-bezier(.4,.7,.3,1)`.
- **Each step row** (`9px 12px`, radius 12, gap 13):
  - **Circle** 38×38, radius 999, 2px border:
    - *done* → filled `--accent`, white check icon.
    - *current* → `--surface` bg, `--accent` border, accent number, shadow `0 4px 14px rgba(99,102,241,.32)`.
    - *available* → `--surface-2` bg, `--line` border, `--muted` number.
    - *locked* → `--line` border, `--faint` lock icon, `cursor:not-allowed`.
  - **Label** (14px/600) + **sublabel** (11.5px Geist Mono, `--faint`).
  - *current* row also has an `--accent-soft` rounded background and a right chevron.
  - hover (unlocked, non-current): row bg → `--surface-2`.
- Steps + sublabels + icons: `Setup`/"Connect AI"/spark · `Dossier`/"Your evidence"/folder ·
  `Job Screenshot`/"Paste the post"/image · `Analysis`/"Fit verdict"/target · `Proposal`/"Final draft"/doc.
- Footer: shield icon + "Runs locally. Your files stay on your machine." (11.5px, `--muted`), above a top hairline.
- **Gating is unchanged** — reuse the existing `_is_unlocked` / `_is_completed` / `_step_status` logic to drive the circle states.

---

## Shared Components

### Buttons (style `.stButton > button` + variants)
- Shape: radius 11, weight 600, padding `10px 17px` (lg `13px 22px`, sm `7px 13px`), gap 8 for icon.
- **Primary:** `linear-gradient(180deg, var(--accent-2), var(--accent))`, white text, shadow `0 2px 8px rgba(99,102,241,.32)`; hover lifts `translateY(-1px)` and shadow → `0 8px 24px rgba(99,102,241,.42)`.
- **Ghost:** `--surface` bg, `--ink-2` text, `--line` border, `--shadow-sm` → `--shadow-md` on hover.
- **Soft:** `--accent-soft` bg, `--accent` text, `--accent-line` border (used for "Connected", "Copied").
- **Quiet:** transparent, `--muted` text (tertiary actions like "Regenerate").
- Disabled: opacity 0.45.

### Cards
`--surface`, `1px solid --line`, radius 16, padding 22 (×density), `--shadow-sm`. If interactive: hover → `translateY(-2px)`, `--shadow-md`.

### Section label
Mono 11px/600, 0.13em, uppercase, `--faint`, 14px leading icon, 14px bottom margin. (Upgrade of the existing `section_label`.)

### Chips / pills (upgrade of `status_chip`)
`5–11px` padding, radius 999, 12.5px/600, 6px gap with optional 13px icon. Tones: neutral
(`--surface-3`/`--muted`), accent, ok, warn, bad — each `bg = rgba(hue,.12)`, `fg = hue`,
`border = rgba(hue,.28)`. A `solid` variant fills with the hue and uses white text.

### Inputs (style `.stTextInput input` etc.)
`--surface-2` bg, `1px solid --line`, radius 11, `12px 13px` padding, 14px text. Optional 16px
leading icon (`--faint`). Focus: border `--accent` + ring `0 0 0 3.5px var(--accent-soft)`. Mono
inputs (paths, keys, model names) use Geist Mono.

### Icons
All UI icons are simple 1.6px-stroke line icons on an 18×18 grid (`currentColor`). See `kit.jsx`
→ `Icon` for the exact path set (check, lock, arrow, spark, shield, folder, image, copy, download,
refresh, doc, bolt, target, clock, coin, user, chevron, alert, eye, dot, quote). Provider marks
(OpenAI/Anthropic/Gemini/Groq) are small geometric glyphs in brand-neutral colors — see
`ProviderMark`.

---

## Screens / Views

Every screen opens with a header: **eyebrow** (`Step 0N · NAME` + hairline) → **H1** → **subtitle**.
On mount, content fades/slides up in a stagger (see Interactions). Keep all existing copy unless noted.

### 1 · Setup  (`app/ui/setup_screen.py`)
**Purpose:** pick provider, enter key, run the API check.
- **Provider picker:** 2×2 grid (gap 12) of selectable tiles (`15px 16px`, radius 14). Each tile:
  40×40 icon well (`--surface-2`, provider mark) + name (15px/650) + note (12.5px, `--muted`) +
  a 19px radio dot on the right. Selected tile → `--accent-soft` bg, 1.5px `--accent` border,
  filled accent radio with white check.
  - openai — "Popular & easy · reads images" · anthropic — "Claude · reads images" ·
    gemini — "Google · reads images" · groq — "Fast & cheap · text only".
- **Configure card:** section label "Configure {Provider}" (lock icon). Two-column grid:
  **Model** (mono input, suggested value) + **API key** (password input, lock icon, placeholder `sk-••••••••••••••••`, hint "Stored locally in your .env — never logged").
- **Action row:** primary "Run API check" (bolt icon). States: idle → `checking` (spinner + "Reaching your AI service…", ~1.7s) → `ready` (button becomes Soft "Connected" + green chip "AI service is ready").
- **Privacy strip:** `--surface-2` rounded row, shield icon (accent) + "**Private by design.** Files are processed on your computer. Only a small slice of extracted text is ever sent to the AI."
- **Footer:** primary "Continue to Dossier" (arrow), disabled until ready (hint "Run the API check to continue").

### 2 · Dossier  (`app/ui/dossier_screen.py`)
**Purpose:** point at a local evidence folder; build the evidence index.
- **Folder card:** mono text input (folder icon, placeholder `/Users/alex/upwork/profile-evidence`) + ghost "Browse" button; hint "Original files never leave your machine."
- **Detected files card:** section label + neutral chip "{n} files". Rows (`11px 12px`, radius 11): 32px icon well + mono file name (ellipsized) + type chip + mono size (right) + a check that fades in when that file is indexed. (Demo files: Resume_2026.pdf/Résumé, CaseStudy_FinTech.pdf/Case study, CaseStudy_SaaS_Churn.pdf/Case study, Portfolio_dashboards.pdf/Portfolio, Client_testimonials.docx/Transcript.)
- **Build action:** primary "Build evidence index" (spark). On click runs a 3-stage progress card (760ms each): "Reading your files" → "Extracting proof points" → "Indexing evidence" — each stage shows a spinner while active, green check when done.
- **Result card** (replaces progress when done): 64px accent-soft tile with a **count-up** proof number (e.g. 14) + "Evidence index ready" + "{n} proof points extracted…" + green "Ready" chip. Then footer "Continue to Job Screenshot".
- *Maps to the existing single-button `_continue_chain()` (validate→read→index). The 3 stages are a visual narration of that one backend call — don't add real intermediate calls.*

### 3 · Job Screenshot  (`app/ui/screenshot_screen.py`)
**Purpose:** drop/paste a job screenshot; read + analyze in one step.
- **Empty state:** large dashed dropzone (radius 18, `52px 24px`, `--surface-2`). 56px icon well (image icon) + "Drop a screenshot, or paste from clipboard" (16px/650) + "PNG or JPG · held in memory only, never saved to disk" + ghost "Paste screenshot" button. Hover → border `--accent`, bg `--accent-soft`.
- **Captured state:** a **job-post preview card** (brand-neutral; see `JobPostMock`) showing title, a "Payment verified" green chip, rate/type/level meta row with icons, description, skill chips, and a mono footer ("Posted 8 hours ago · Less than 5 proposals"). Below: a quiet "Replace screenshot" link + "Missing details are marked 'Not visible' — the app never guesses."
- **Analyze action:** primary "Analyze opportunity" (spark + arrow). On click: a downward **scan-sweep** overlay animates across the preview while reading (~1.9s), a "Details read" solid accent chip appears, then auto-advances to Analysis.
- *Do NOT reproduce Upwork's actual UI — the preview is a generic posting layout.*

### 4 · Analysis  (`app/ui/analysis_screen.py`) — the centerpiece
**Purpose:** the apply/skip verdict, grounded in evidence.
- Header right: ghost "Re-run" (refresh icon) → shows a centered "Analyzing this opportunity…" spinner card briefly, then re-reveals.
- **Verdict preview switcher** (demo affordance): mono "PREVIEW VERDICT" label + a 3-segment toggle "Apply / Caution / Avoid" (colored dots). *This is a prototype convenience to preview all three states — in production the verdict comes from `beginner_evaluation`; you can omit the switcher and just render the real verdict.*
- **Verdict hero** (boldness Tweak: `subtle` | `contained` | `dramatic`, default **dramatic**):
  - *Dramatic:* full-width dark panel `#0a0d14`, radius 20, padding `30px 32px`, border `rgba(255,255,255,.08)`, shadow `0 24px 60px rgba(<hue>,.20)` + `--shadow-lg`. A radial **glow aura** in the verdict hue (top-right, `rgba(hue,.42)`, breathes 5s). Left: animated **score ring** (138px, 8px stroke, hue arc with `drop-shadow`, count-up number + "/ 100 FIT"). Right: pulsing hue dot + "VERDICT · {confidence} confidence" (mono) + big verdict title (white) + 2 staggered bullet reasons (`rgba(255,255,255,.82)`).
  - *Contained:* same layout on `--surface` with a hue-tinted border, 120px ring, no dark bg.
  - *Subtle:* slim card, left 3px hue border, dot + label + first reason + score on the right.
  - **Verdict map:** Apply Confidently → `--ok` `#16a34a`, score 86, High · Proceed With Caution → `--warn` `#df8a0c`, score 64, Medium · Do Not Proceed → `--bad` `#dc2626`, score 31, Medium.
- **Strengths / Concerns:** two equal cards. Strengths — section label (green check) + items each with a green check tile. Concerns — section label (alert) + items with amber alert tiles. (Pull from the existing recommendation strengths/concerns; max 2 each.)
- **Heads-up card:** dashed `--surface-2`. Eye icon (warn) + "Heads up — not visible in the screenshot:" + warn chips for each missing field (e.g. Budget / rate, Project length, Client's exact need) + "These weren't in the post, so the verdict is held one tier more cautious…". (Maps to existing `_render_heads_up` / `heads_up_labels`.)
- **Best angle strip:** `--accent-soft` rounded row, target icon well + mono "BEST PROPOSAL ANGLE" + the angle sentence.
- **Footer:** primary "Continue to Proposal".

### 5 · Proposal  (`app/ui/proposal_screen.py`)
**Purpose:** generate, review, copy the grounded draft.
- **Do-Not-Proceed gate** (only when verdict = avoid): a `--bad`-tinted card "This opportunity scored **Do Not Proceed**. Generate a draft anyway?" + a "Generate anyway" button that unlocks generation. (Maps to existing override checkbox.)
- **Idle state:** centered card — 56px accent-soft well (spark) + "Write my proposal" (19px/650) + "Drafts a proposal using a small, relevant slice of your dossier — grounded in {n} verified proof points." + primary "Generate proposal" (bolt).
- **Generating/Done:** a header row with a green "Grounded in your evidence" chip (shield) + (while writing) spinner "Writing…" + (when done) mono "{n} words" on the right.
  - **Document card:** title strip (`--surface-2`, doc icon + mono "upwork_proposal.txt") over a body that **types the proposal out** (~12ms / 4 chars) with a blinking caret; whitespace preserved; min-height 280.
  - **When done:** action row — primary **Copy proposal** (turns Soft "Copied to clipboard" for ~1.8s; reuse the existing `components.html` clipboard button), ghost "Download .txt" (reuse `st.download_button`), quiet "Regenerate". Below: section label "Pulled from these proof points" + accent chips listing the evidence used.

---

## Interactions & Behavior

| Interaction | Spec |
|---|---|
| Screen entrance | Container fades up `translateY(10px)→0`, `.5s cubic-bezier(.2,.7,.3,1)`; child blocks stagger ~70ms each. **Base/end state must be visible** (don't leave content stuck at `opacity:0` if animation can't run — gate the hidden state so print/reduced-motion show content). |
| API check | idle → checking (spinner, ~1.7s) → ready (green chip). |
| Dossier build | 3 stages × 760ms with spinner→check, then proof-count count-up (cubic ease-out, ~1.1s). |
| Screenshot read | scan-sweep overlay (1.6s loop) for ~1.9s, then "Details read" chip → auto-advance. |
| Score ring | stroke-dashoffset fills to `score/100`; number counts up ~1.3s; hue `drop-shadow` glow. |
| Verdict reasons | stagger in at `0.5s + i·0.16s`. |
| Verdict dot | pulsing ring (`box-shadow` 0→9px, 2s). |
| Glow aura (dramatic) | `scale(1)↔1.08`, opacity `.85↔1`, 5s ease-in-out. |
| Proposal | typewriter ~12ms/4 chars + blinking caret; copy → "Copied" for 1.8s. |
| Re-run analysis | brief spinner card (~0.9s) then re-reveal. |
| Buttons / tiles / cards | hover lift + shadow step; inputs focus ring; transitions `.14–.2s`. |
| `prefers-reduced-motion` | disable all keyframe motion; show final states. |

**Robustness note:** the prototype adds `setTimeout` fallbacks so count-ups/typewriter/reveals always
reach their final visible state even if the animation timeline is paused (background tab / print).
Preserve that principle — never let content be permanently hidden behind an animation.

---

## State Management
**No new state model.** Reuse the existing `st.session_state` keys and gating exactly as in
`app/main.py` (`api_ok`, `evidence_index`, `extracted_job_fields`, `fields_confirmed`,
`recommendation_result`, `verified_proposal`, `current_step`, etc.). The redesign only changes how
those states are *rendered*:
- step circle state ← `_step_status()`
- header chip ← `_header_chip()`
- verdict hue/label ← `beginner_evaluation.result`
- proof count ← `len(evidence_index)`
- strengths/concerns/heads-up ← existing recommendation + `heads_up_labels`
The prototype's local sub-states (`apiState`, `scanState`, `readState`, `genState`, `demoVerdict`)
are visual conveniences that correspond to the spinners/transitions above — they don't replace backend logic.

---

## Tweaks panel (optional)
The prototype includes an in-app Tweaks panel (accent color, dark mode, font, verdict boldness,
density). This is a **design-exploration affordance, not a required product feature.** If useful you
can expose a subset (e.g. dark mode, accent) via Streamlit settings; otherwise pick the defaults
(indigo · light · Geist · dramatic · comfortable) and skip the panel.

---

## Assets
- **No image assets.** All icons are inline line-SVGs (see `kit.jsx` → `Icon`, `ProviderMark`).
- **Fonts** load from Google Fonts (Geist, Geist Mono, Manrope, Space Grotesk, JetBrains Mono).
- The job-post preview is **mock content** — replace with the user's real extracted fields. Do not recreate Upwork's branded UI.

---

## Files in this bundle (design references)
| File | What it is |
|---|---|
| `Upwork Proposal Strategist.html` | Entry point — Google Fonts, the full CSS keyframe/animation system, reduced-motion + reveal-fallback rules, and the React/Babel script load order. **Read the `<style>` block first** — it's the source of truth for motion + the safe-reveal pattern. |
| `kit.jsx` | Design tokens (`buildVars`), accent ramps, verdict map, the `Icon`/`ProviderMark` SVG sets, all UI primitives (Btn, Card, Chip, Field, TextInput, Spinner, SectionLabel, `useCountUp`), and the mock `DATA`. |
| `screens-a.jsx` | `ScreenHeader`, Setup, Dossier, Job Screenshot screens + `JobPostMock`, `FlowFooter`. |
| `screens-b.jsx` | `ScoreRing`, `VerdictHero`, Analysis + Proposal screens, `PointList`, `CopyBtn`. |
| `app.jsx` | Window chrome, the `Stepper` sidebar, flow state machine + gating, screen transitions, and the Tweaks wiring. |
| `tweaks-panel.jsx` | The Tweaks shell + controls (only relevant if you implement Tweaks). |

> Open `Upwork Proposal Strategist.html` in a browser to see the live reference. The CSS values,
> token table, and per-screen specs above are authoritative; the JSX is there to clarify any detail.

### `screenshots/` — visual targets
Reference renders of each screen: `01-setup`, `02-dossier`, `03-job-screenshot`, `04-analysis`,
`05-proposal`, `06-tweaks`, `07-dark-mode`. Use them to check fidelity as you build.
