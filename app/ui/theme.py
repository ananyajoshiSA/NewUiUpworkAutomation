"""Shared visual theme for the Streamlit UI — premium "pro-tool" redesign.

All styling lives here: design tokens (CSS custom properties), the global
stylesheet injected once per render, and small helper builders the screens use
(``screen_header``, ``chip``, ``section_label``, ``render_title_bar``,
``icon``, ``verdict_hero_html``). This is a *restyle* — the app's flow, gating,
services and ``st.session_state`` model are unchanged; only how those states are
rendered moved here.

The look follows ``AppDesign/`` (see ``AppDesign/README.md``): a simulated
desktop window with a traffic-light title bar, a lock-step stepper sidebar with
a progress rail, Geist / Geist Mono type, an indigo accent, refined cards /
chips / buttons, and a dramatic dark verdict hero with an animated score ring.
Defaults are indigo · light · Geist · dramatic · comfortable (the optional
Tweaks panel and dark-mode toggle from the prototype are intentionally omitted).
"""

from __future__ import annotations

import streamlit as st


# ---------------------------------------------------------------------------
# Icon set — simple 1.6px-stroke line icons on an 18×18 grid, currentColor.
# Ported from AppDesign/kit.jsx → Icon. Returns an inline <svg> string so it can
# be dropped into any st.markdown(..., unsafe_allow_html=True) block.
# ---------------------------------------------------------------------------

# Inner SVG markup per icon. Shapes inherit fill:none + stroke:currentColor from
# the wrapping <svg>; fill-based shapes set their own fill/stroke.
_ICON_PATHS: dict[str, str] = {
    "check": '<polyline points="3.5 8.5 7 12 13.5 4.5" />',
    "lock": '<rect x="3.5" y="7.5" width="11" height="7.5" rx="1.6" />'
            '<path d="M5.5 7.5V5.4a2.5 2.5 0 0 1 5 0V7.5" />',
    "arrow": '<path d="M3.5 9h11" /><path d="M10 4.5 14.5 9 10 13.5" />',
    "spark": '<path d="M9 2.5l1.6 4.4L15 8.5l-4.4 1.6L9 14.5l-1.6-4.4L3 8.5l4.4-1.6z" />',
    "shield": '<path d="M9 2.5l5 2v4c0 3.2-2.1 5.5-5 6.5-2.9-1-5-3.3-5-6.5v-4z" />'
              '<polyline points="6.6 8.6 8.3 10.3 11.6 6.8" />',
    "folder": '<path d="M2.5 5.2c0-.7.6-1.2 1.2-1.2h2.7l1.4 1.6h4.5c.7 0 1.2.5 1.2 1.2'
              'v6c0 .7-.5 1.2-1.2 1.2H3.7c-.7 0-1.2-.5-1.2-1.2z" />',
    "image": '<rect x="2.7" y="3.2" width="12.6" height="11.6" rx="1.6" />'
             '<circle cx="6.4" cy="6.8" r="1.1" />'
             '<path d="M3 12.5l3.2-3 2.4 2.2 2.8-3.2 3.1 3.4" />',
    "copy": '<rect x="5.2" y="5.2" width="9" height="9" rx="1.5" />'
            '<path d="M11 5.2V3.6c0-.6-.5-1.1-1.1-1.1H3.6c-.6 0-1.1.5-1.1 1.1'
            'v6.3c0 .6.5 1.1 1.1 1.1H5.2" />',
    "download": '<path d="M9 2.8v8.4" /><path d="M5.6 8 9 11.4 12.4 8" />'
                '<path d="M3.5 14.2h11" />',
    "refresh": '<path d="M14.2 7.6A5.3 5.3 0 0 0 4.5 5.6L3 7" />'
               '<path d="M3.8 7.6A5.3 5.3 0 0 0 13.5 10.4L15 9" />'
               '<path d="M3 3.4V7h3.6" /><path d="M15 14.6V11h-3.6" />',
    "doc": '<path d="M5 2.5h5l3.5 3.5v9c0 .6-.5 1-1 1H5c-.6 0-1-.4-1-1V3.5c0-.6.4-1 1-1z" />'
           '<path d="M9.8 2.6V6h3.4" /><path d="M6.4 9h5.2M6.4 11.4h5.2M6.4 6.6h2.2" />',
    "bolt": '<path d="M9.8 2.5 4.5 9.6h3.4l-1 5.9 5.6-7.6H9.1z" />',
    "target": '<circle cx="9" cy="9" r="6.2" /><circle cx="9" cy="9" r="3.3" />'
              '<circle cx="9" cy="9" r=".5" fill="currentColor" stroke="none" />',
    "clock": '<circle cx="9" cy="9" r="6.2" /><path d="M9 5.4V9l2.4 1.5" />',
    "coin": '<circle cx="9" cy="9" r="6.2" />'
            '<path d="M9 5.6v6.8M10.8 7.1c-.4-.6-1.1-.9-1.9-.9-1.1 0-1.8.6-1.8 1.4 0 2 '
            '3.8 1 3.8 2.9 0 .8-.7 1.4-2 1.4-.9 0-1.6-.3-2-1" />',
    "user": '<circle cx="9" cy="6.2" r="2.7" />'
            '<path d="M3.8 15c.4-2.6 2.5-4 5.2-4s4.8 1.4 5.2 4" />',
    "chevron": '<polyline points="6.5 4 11 9 6.5 14" />',
    "alert": '<path d="M9 3.2l6 10.4H3z" /><path d="M9 7.6v3M9 12.3v.05" />',
    "eye": '<path d="M1.8 9S4.4 4.2 9 4.2 16.2 9 16.2 9 13.6 13.8 9 13.8 1.8 9 1.8 9z" />'
           '<circle cx="9" cy="9" r="2.1" />',
    "dot": '<circle cx="9" cy="9" r="3" fill="currentColor" stroke="none" />',
    "quote": '<path d="M7 5.5C5 6 4 7.3 4 9.2V13h4V8.5H6.2C6.4 7 7 6.4 8 6.2zM14 5.5c-2 .5-3 '
             '1.8-3 3.7V13h4V8.5h-1.8c.2-1.5.8-2.1 1.8-2.3z" />',
}


def icon(name: str, *, size: int = 18, stroke: float = 1.6) -> str:
    """Return an inline ``<svg>`` string for a named line icon (currentColor)."""
    inner = _ICON_PATHS.get(name, "")
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 18 18" '
        f'fill="none" stroke="currentColor" stroke-width="{stroke}" '
        f'stroke-linecap="round" stroke-linejoin="round" '
        f'style="display:inline-block;flex-shrink:0;vertical-align:middle">{inner}</svg>'
    )


# ---------------------------------------------------------------------------
# Chips
# ---------------------------------------------------------------------------

# Chip tone → (background, foreground, border) using the design tokens.
_CHIP_TONES = {
    "neutral": ("var(--surface-3)", "var(--muted)", "var(--line)"),
    "accent": ("var(--accent-soft)", "var(--accent)", "var(--accent-line)"),
    "ok": ("rgba(var(--ok-glow),.12)", "var(--ok)", "rgba(var(--ok-glow),.28)"),
    "warn": ("rgba(var(--warn-glow),.13)", "var(--warn)", "rgba(var(--warn-glow),.30)"),
    "bad": ("rgba(var(--bad-glow),.12)", "var(--bad)", "rgba(var(--bad-glow),.28)"),
}

# Backwards-compatible kinds used by older callers (status_chip).
_KIND_TO_TONE = {"ready": "ok", "info": "accent", "missing": "bad", "neutral": "neutral"}


def chip(label: str, tone: str = "neutral", *, icon_name: str | None = None, solid: bool = False) -> str:
    """Return the HTML for a pill-shaped chip in one of the design tones."""
    bg, fg, bd = _CHIP_TONES.get(tone, _CHIP_TONES["neutral"])
    icon_html = (
        f'<span style="display:inline-flex;color:{"#fff" if solid else fg}">'
        f"{icon(icon_name, size=13)}</span>"
        if icon_name
        else ""
    )
    style = (
        "display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;"
        f"background:{fg if solid else bg};color:{'#fff' if solid else fg};"
        f"border:1px solid {'transparent' if solid else bd};"
        "font-size:12.5px;font-weight:600;font-family:var(--font-ui);white-space:nowrap;"
        "line-height:1.1;vertical-align:middle;"
    )
    return f'<span style="{style}">{icon_html}{label}</span>'


def status_chip(label: str, kind: str = "neutral") -> str:
    """Backwards-compatible chip keyed by an old "kind" string."""
    return chip(label, _KIND_TO_TONE.get(kind, "neutral"))


# ---------------------------------------------------------------------------
# Global stylesheet
# ---------------------------------------------------------------------------

_FONT_IMPORT = (
    "@import url('https://fonts.googleapis.com/css2?"
    "family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500;600&"
    "family=JetBrains+Mono:wght@400;500&display=swap');"
)

_GLOBAL_CSS = f"""
<style>
{_FONT_IMPORT}

:root {{
  --canvas:#eef0f5; --surface:#ffffff; --surface-2:#f7f8fb; --surface-3:#f0f2f7;
  --line:#e6e8f0; --line-2:#eef0f6;
  --ink:#0d1017; --ink-2:#3a4150; --muted:#6b7280; --faint:#9aa1b1;
  --accent:#4f46e5; --accent-2:#6366f1; --accent-glow:99,102,241;
  --accent-soft:rgba(99,102,241,.10); --accent-line:rgba(99,102,241,.28);
  --ok:#16a34a; --ok-glow:34,170,90;
  --warn:#df8a0c; --warn-glow:223,138,12;
  --bad:#dc2626; --bad-glow:220,38,38;
  --shadow-sm:0 1px 2px rgba(16,22,40,.06), 0 1px 1px rgba(16,22,40,.04);
  --shadow-md:0 4px 16px rgba(16,22,40,.07), 0 1px 3px rgba(16,22,40,.05);
  --shadow-lg:0 18px 50px rgba(16,22,40,.13), 0 4px 14px rgba(16,22,40,.07);
  --font-ui:'Geist', system-ui, sans-serif;
  --font-mono:'Geist Mono', 'JetBrains Mono', ui-monospace, monospace;
}}

/* ---- Canvas + window chrome ----------------------------------------- */
html, body, .stApp {{
  background:
    radial-gradient(1200px 800px at 80% -12%, rgba(99,102,241,.10), transparent 55%),
    radial-gradient(1000px 760px at 4% 112%, rgba(99,102,241,.06), transparent 55%),
    linear-gradient(180deg,#e7eaf2,#dde1ec) !important;
  background-attachment: fixed !important;
  font-family: var(--font-ui);
  color: var(--ink);
}}
[data-testid="stAppViewContainer"], [data-testid="stMain"] {{ background: transparent !important; }}
[data-testid="stHeader"] {{ background: transparent !important; }}
[data-testid="stToolbar"] {{ right: 1rem; }}
#MainMenu, footer {{ visibility: hidden; }}

.block-container {{
  padding-top: calc(46px + 30px);
  padding-bottom: 48px;
  max-width: 800px;
}}

/* Fixed title bar — the simulated window's top strip. */
.ups-titlebar {{
  position: fixed; top: 0; left: 0; right: 0; height: 46px; z-index: 999999;
  display: flex; align-items: center; gap: 12px; padding: 0 18px;
  background: var(--surface-2); border-bottom: 1px solid var(--line);
  box-shadow: 0 1px 0 rgba(16,22,40,.02);
}}
.ups-title-glyph {{
  width: 18px; height: 18px; border-radius: 5px;
  background: linear-gradient(135deg, var(--accent-2), var(--accent));
  display: grid; place-items: center; color: #fff;
}}
.ups-title-name {{ font-size: 13px; font-weight: 600; color: var(--ink-2); letter-spacing: -.01em; }}

/* ---- Sidebar (stepper) ---------------------------------------------- */
[data-testid="stSidebar"] {{
  background: var(--surface-2) !important;
  border-right: 1px solid var(--line);
}}
[data-testid="stSidebarHeader"] {{ height: 46px; padding: 0; }}
[data-testid="stSidebarUserContent"] {{ padding: 12px 12px 18px; }}
.ups-side-eyebrow {{
  font-family: var(--font-mono); font-size: 10.5px; font-weight: 600;
  letter-spacing: .16em; text-transform: uppercase; color: var(--faint);
  padding: 0 12px 10px;
}}
.ups-side-foot {{
  display: flex; align-items: flex-start; gap: 9px; padding: 14px 12px 2px;
  border-top: 1px solid var(--line); margin-top: 8px;
}}
.ups-side-foot svg {{ color: var(--accent); margin-top: 1px; }}
.ups-side-foot span {{ font-size: 11.5px; color: var(--muted); line-height: 1.4; }}

/* Each nav step is a styled st.button. State is encoded into the widget key
   (st-key-nav_<step>__<status>) so CSS can paint per-state without JS. */
[data-testid="stSidebar"] .stButton button {{
  width: 100%; text-align: left; justify-content: flex-start;
  border: none; background: transparent; box-shadow: none !important;
  border-radius: 12px; padding: 10px 12px 10px 14px; margin: 1px 0;
  font-family: var(--font-ui); font-size: 14px; font-weight: 600;
  color: var(--ink); position: relative; transition: background .18s;
}}
[data-testid="stSidebar"] .stButton button:hover {{ background: var(--surface-2); color: var(--ink); }}
[data-testid="stSidebar"] .stButton button p {{ font-size: 14px; font-weight: 600; }}
/* current */
[class*="st-key-nav_"][class*="__current"] .stButton button,
[data-testid="stSidebar"] .stButton button[kind="primary"] {{
  background: var(--accent-soft) !important; color: var(--accent) !important;
}}
[class*="st-key-nav_"][class*="__current"] .stButton button:hover {{ background: var(--accent-soft) !important; }}
/* completed (green tick glyph carries the colour) */
[class*="st-key-nav_"][class*="__completed"] .stButton button {{ color: var(--ink); }}
/* locked */
[class*="st-key-nav_"][class*="__locked"] .stButton button,
[data-testid="stSidebar"] .stButton button:disabled {{
  color: var(--faint) !important; opacity: 1 !important; cursor: not-allowed;
}}

/* Streamlit centers a button's label wrapper; for the stepper rows and the
   provider tiles we want the label flush-left, right after its icon/glyph. */
[data-testid="stSidebar"] .stButton button > div,
[data-testid="stSidebar"] .stButton button > div > span,
[class*="st-key-prov_"] .stButton button > div,
[class*="st-key-prov_"] .stButton button > div > span {{
  justify-content: flex-start !important;
  text-align: left !important;
}}
[data-testid="stSidebar"] .stButton button > div,
[class*="st-key-prov_"] .stButton button > div {{ flex: 1 1 auto; width: 100%; }}

/* ---- Buttons (main area) -------------------------------------------- */
[data-testid="stMain"] .stButton button,
[data-testid="stMain"] .stDownloadButton button {{
  border-radius: 11px; font-family: var(--font-ui); font-weight: 600;
  font-size: 14.5px; letter-spacing: .005em; padding: 10px 17px;
  border: 1px solid var(--line); transition: transform .14s cubic-bezier(.2,.7,.3,1),
    box-shadow .2s, background .2s, border-color .2s;
}}
[data-testid="stMain"] .stButton button:hover,
[data-testid="stMain"] .stDownloadButton button:hover {{ transform: translateY(-1px); }}
/* ghost (default / secondary) */
[data-testid="stMain"] .stButton button[kind="secondary"],
[data-testid="stMain"] .stDownloadButton button {{
  background: var(--surface); color: var(--ink-2); border-color: var(--line);
  box-shadow: var(--shadow-sm);
}}
[data-testid="stMain"] .stButton button[kind="secondary"]:hover,
[data-testid="stMain"] .stDownloadButton button:hover {{
  box-shadow: var(--shadow-md); border-color: var(--line); color: var(--ink-2);
}}
/* primary — accent gradient */
[data-testid="stMain"] .stButton button[kind="primary"] {{
  background: linear-gradient(180deg, var(--accent-2), var(--accent));
  color: #fff; border-color: var(--accent);
  box-shadow: 0 2px 8px rgba(var(--accent-glow),.32);
}}
[data-testid="stMain"] .stButton button[kind="primary"]:hover {{
  box-shadow: 0 8px 24px rgba(var(--accent-glow),.42); color: #fff; filter: none;
}}
[data-testid="stMain"] .stButton button:disabled {{ opacity: .45; transform: none; }}

/* ---- Provider picker tiles (Setup) ---------------------------------- */
[class*="st-key-prov_"] .stButton button {{
  width: 100%; min-height: 72px; justify-content: flex-start; gap: 13px;
  padding: 15px 16px; border-radius: 14px; border: 1.5px solid var(--line);
  background: var(--surface); box-shadow: var(--shadow-sm);
  font-family: var(--font-ui); font-weight: 650; font-size: 15px; color: var(--ink);
  text-align: left;
}}
[class*="st-key-prov_"] .stButton button:hover {{ border-color: var(--accent-line); }}
[class*="st-key-prov_"] .stButton button::before {{
  content: ""; width: 40px; height: 40px; border-radius: 11px; flex-shrink: 0;
  background-color: var(--surface-2); border: 1px solid var(--line);
  background-repeat: no-repeat; background-position: center; background-size: 22px 22px;
}}
[class*="st-key-prov_openai"] .stButton button::before {{ background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 22 22'%3E%3Cg fill='none' stroke='%2310a37f' stroke-width='1.5'%3E%3Ccircle cx='11' cy='11' r='6.2'/%3E%3Ccircle cx='11' cy='11' r='2.4'/%3E%3C/g%3E%3C/svg%3E"); }}
[class*="st-key-prov_anthropic"] .stButton button::before {{ background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 22 22'%3E%3Cg fill='%23cc785c'%3E%3Cpath d='M11 4l4.6 14h-3l-.9-2.9H8.3L7.4 18h-3zM9 12.4h4L11 6.6z'/%3E%3C/g%3E%3C/svg%3E"); }}
[class*="st-key-prov_gemini"] .stButton button::before {{ background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 22 22'%3E%3Cpath d='M11 3.5c.4 3.8 3.2 6.6 7 7-3.8.4-6.6 3.2-7 7-.4-3.8-3.2-6.6-7-7 3.8-.4 6.6-3.2 7-7z' fill='%234285f4'/%3E%3C/svg%3E"); }}
[class*="st-key-prov_groq"] .stButton button::before {{ background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='22' viewBox='0 0 22 22'%3E%3Cg fill='none' stroke='%23f55036' stroke-width='1.6'%3E%3Crect x='4.5' y='4.5' width='13' height='13' rx='3.4'/%3E%3Cpath d='M8 11h6M11 8v6'/%3E%3C/g%3E%3C/svg%3E"); }}
/* selected tile */
[class*="st-key-prov_"][class*="__sel"] .stButton button {{
  background: var(--accent-soft) !important; border-color: var(--accent) !important;
  box-shadow: 0 4px 16px rgba(var(--accent-glow),.16) !important;
}}
[class*="st-key-prov_"][class*="__sel"] .stButton button:hover {{ transform: none; }}

/* ---- Cards (native bordered containers) ----------------------------- */
[data-testid="stVerticalBlockBorderWrapper"]:has(> div > [data-testid="stVerticalBlock"]) {{
  border-radius: 16px; border: 1px solid var(--line) !important;
  background: var(--surface); box-shadow: var(--shadow-sm);
}}
[data-testid="stVerticalBlockBorderWrapper"] {{
  border-radius: 16px; border: 1px solid var(--line);
  background: var(--surface); box-shadow: var(--shadow-sm);
}}

/* ---- Inputs --------------------------------------------------------- */
[data-testid="stMain"] .stTextInput input,
[data-testid="stMain"] .stNumberInput input,
[data-testid="stMain"] [data-baseweb="select"] > div {{
  background: var(--surface-2); border: 1px solid var(--line);
  border-radius: 11px; font-size: 14px; color: var(--ink);
}}
[data-testid="stMain"] .stTextInput input {{ padding: 12px 13px; }}
[data-testid="stMain"] .stTextInput input:focus,
[data-testid="stMain"] .stNumberInput input:focus {{
  border-color: var(--accent); box-shadow: 0 0 0 3.5px var(--accent-soft);
}}
[data-testid="stMain"] .stTextInput input[type="password"],
[data-testid="stMain"] .stTextInput input {{ font-family: var(--font-mono); letter-spacing: .02em; }}
[data-testid="stTextInputRootElement"] {{ border: none; }}

/* File uploader dropzone */
[data-testid="stFileUploaderDropzone"] {{
  background: var(--surface-2); border: 1.5px dashed var(--line); border-radius: 18px;
  transition: border-color .2s, background .2s;
}}
[data-testid="stFileUploaderDropzone"]:hover {{ border-color: var(--accent); background: var(--accent-soft); }}

/* ---- Headings / type ------------------------------------------------ */
.ups-eyebrow {{
  display: flex; align-items: center; gap: 9px; margin-bottom: 11px;
}}
.ups-eyebrow .ups-eyebrow-text {{
  font-family: var(--font-mono); font-size: 11.5px; font-weight: 600;
  letter-spacing: .14em; text-transform: uppercase; color: var(--accent);
}}
.ups-eyebrow .ups-eyebrow-line {{ width: 26px; height: 1px; background: var(--line); }}
.ups-h1 {{
  margin: 0; font-family: var(--font-ui); font-size: 31px; font-weight: 600;
  letter-spacing: -.02em; color: var(--ink); line-height: 1.08;
}}
.ups-subtitle {{
  margin: 11px 0 0; font-size: 15px; color: var(--muted); max-width: 560px; line-height: 1.5;
}}

/* Section label (mono uppercase, optional leading icon) */
.ups-section {{
  display: flex; align-items: center; gap: 7px; margin: 0 0 14px;
  font-family: var(--font-mono); font-size: 11px; font-weight: 600;
  letter-spacing: .13em; text-transform: uppercase; color: var(--faint);
}}
.ups-section svg {{ color: var(--faint); }}

/* Generic body links / captions */
[data-testid="stCaptionContainer"] {{ color: var(--faint); }}

/* ---- Motion --------------------------------------------------------- */
@keyframes ups-rise {{ from {{ opacity: 0; transform: translateY(10px); }} to {{ opacity: 1; transform: none; }} }}
.ups-rise {{ animation: ups-rise .5s cubic-bezier(.2,.7,.3,1) both; }}

@media (prefers-reduced-motion: reduce) {{
  .ups-rise {{ animation: none !important; opacity: 1 !important; transform: none !important; }}
}}
</style>
"""


def inject_css() -> None:
    """Inject the global stylesheet once per render pass."""
    st.markdown(_GLOBAL_CSS, unsafe_allow_html=True)


# ---------------------------------------------------------------------------
# Window title bar
# ---------------------------------------------------------------------------

def render_title_bar(chip_label: str, chip_tone: str, chip_icon: str) -> None:
    """Render the fixed window title bar: app glyph + name (left), status chip (right)."""
    st.markdown(
        f"""
        <div class="ups-titlebar">
          <span class="ups-title-glyph">{icon('bolt', size=11)}</span>
          <span class="ups-title-name">Upwork Proposal Strategist</span>
          <div style="margin-left:auto">{chip(chip_label, chip_tone, icon_name=chip_icon)}</div>
        </div>
        """,
        unsafe_allow_html=True,
    )


# ---------------------------------------------------------------------------
# Screen header + labels
# ---------------------------------------------------------------------------

def screen_header(eyebrow: str, title: str, subtitle: str = "", *, right: str = "") -> None:
    """Render a screen header: eyebrow (Step 0N · NAME) + H1 + subtitle."""
    subtitle_html = f'<p class="ups-subtitle">{subtitle}</p>' if subtitle else ""
    st.markdown(
        f"""
        <div class="ups-rise" style="margin-bottom:24px">
          <div class="ups-eyebrow">
            <span class="ups-eyebrow-text">{eyebrow}</span>
            <span class="ups-eyebrow-line"></span>
          </div>
          <h1 class="ups-h1">{title}</h1>
          {subtitle_html}
        </div>
        """,
        unsafe_allow_html=True,
    )


def section_label(text: str, icon_name: str | None = None) -> None:
    """Render a mono uppercase section label (used inside cards)."""
    icon_html = icon(icon_name, size=14) if icon_name else ""
    st.markdown(f'<p class="ups-section">{icon_html}<span>{text}</span></p>', unsafe_allow_html=True)


def sidebar_title(text: str) -> None:
    """Render the sidebar workflow eyebrow."""
    st.markdown(f'<div class="ups-side-eyebrow">{text}</div>', unsafe_allow_html=True)


def render_pill(label: str, tone: str = "neutral", *, icon_name: str | None = None, solid: bool = False) -> None:
    """Render a standalone chip (convenience wrapper around ``chip``)."""
    st.markdown(chip(label, tone, icon_name=icon_name, solid=solid), unsafe_allow_html=True)


# ---------------------------------------------------------------------------
# Verdict hero — the Analysis centerpiece (rendered via components.html)
# ---------------------------------------------------------------------------

# Verdict label → (hue, glow rgb, confidence-aware tone).
_VERDICT_HUE = {
    "Apply Confidently": ("#16a34a", "34,170,90"),
    "Proceed With Caution": ("#df8a0c", "223,138,12"),
    "Do Not Proceed": ("#dc2626", "220,38,38"),
}


def verdict_hue(verdict: str) -> tuple[str, str]:
    """Return (hue, glow) for a verdict label, defaulting to the caution amber."""
    return _VERDICT_HUE.get(verdict, ("#df8a0c", "223,138,12"))


def verdict_hero_html(
    *,
    verdict: str,
    score: int,
    confidence: str,
    reasons: list[str],
) -> str:
    """Build the self-contained HTML for the dramatic dark verdict hero.

    The block is isolated inside a ``components.html`` iframe, so it inlines its
    own fonts, tokens and motion (animated score ring with a count-up, a glow
    aura that breathes, a pulsing verdict dot, and staggered reason reveals).
    The ring fills to ``score/100`` and the number counts up; a safety timeout
    lands on the final values even if the animation timeline is paused.
    """
    hue, glow = verdict_hue(verdict)
    conf = (confidence or "").strip().title() or "Medium"
    score = max(0, min(int(score), 100))
    reason_rows = "".join(
        f'<div class="reason" style="animation-delay:{0.5 + i * 0.16:.2f}s">'
        f'<span class="rd"></span><span class="rt">{r}</span></div>'
        for i, r in enumerate(reasons[:2])
    )
    # Ring geometry: 138px outer, 8px stroke → r = (138-16)/2 = 61.
    r = 61
    import math

    circ = 2 * math.pi * r
    return f"""<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  * {{ box-sizing: border-box; }}
  html, body {{ margin: 0; padding: 0; background: transparent; }}
  body {{ font-family: 'Geist', system-ui, sans-serif; }}
  .hero {{
    position: relative; border-radius: 20px; overflow: hidden;
    background: #0a0d14; border: 1px solid rgba(255,255,255,.08);
    box-shadow: 0 24px 60px rgba({glow},.20), 0 18px 50px rgba(16,22,40,.13);
    padding: 30px 32px; margin: 4px;
  }}
  .aura {{
    position: absolute; top: -120px; right: -60px; width: 360px; height: 360px;
    border-radius: 50%; pointer-events: none;
    background: radial-gradient(circle, rgba({glow},.42) 0%, transparent 68%);
    animation: breathe 5s ease-in-out infinite;
  }}
  .aura2 {{
    position: absolute; bottom: -140px; left: -40px; width: 300px; height: 300px;
    border-radius: 50%; pointer-events: none;
    background: radial-gradient(circle, rgba({glow},.22) 0%, transparent 70%);
  }}
  .row {{ position: relative; display: flex; align-items: center; gap: 30px; flex-wrap: wrap; }}
  .ring-wrap {{ position: relative; width: 138px; height: 138px; flex-shrink: 0; }}
  .ring-wrap svg {{ transform: rotate(-90deg); }}
  .ring-center {{ position: absolute; inset: 0; display: grid; place-items: center; text-align: center; }}
  .score {{ font-size: 38px; font-weight: 700; color: #fff; line-height: 1; letter-spacing: -.02em; }}
  .score-label {{ font-family: 'Geist Mono', monospace; font-size: 10.5px; color: rgba(255,255,255,.5);
    letter-spacing: .14em; margin-top: 4px; }}
  .body {{ flex: 1; min-width: 240px; }}
  .verdict-meta {{ display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }}
  .vdot {{ width: 14px; height: 14px; border-radius: 999px; background: {hue}; flex-shrink: 0;
    box-shadow: 0 0 14px {hue}; animation: pulse 2s ease-out infinite; }}
  .vlabel {{ font-family: 'Geist Mono', monospace; font-size: 11px; font-weight: 600;
    letter-spacing: .16em; text-transform: uppercase; color: rgba(255,255,255,.55); }}
  .vconf {{ font-family: 'Geist Mono', monospace; font-size: 11px; color: rgba(255,255,255,.4); letter-spacing: .1em; }}
  .vtitle {{ font-size: 38px; font-weight: 700; letter-spacing: -.025em; line-height: 1.04; color: #fff; }}
  .reasons {{ margin-top: 16px; display: flex; flex-direction: column; gap: 9px; }}
  .reason {{ display: flex; align-items: flex-start; gap: 9px; opacity: 0;
    animation: rise .5s cubic-bezier(.2,.7,.3,1) forwards; }}
  .reason .rd {{ margin-top: 6px; width: 5px; height: 5px; border-radius: 999px; background: {hue}; flex-shrink: 0; }}
  .reason .rt {{ font-size: 14px; line-height: 1.5; color: rgba(255,255,255,.82); }}
  @keyframes breathe {{ 0%,100% {{ opacity: .85; transform: scale(1); }} 50% {{ opacity: 1; transform: scale(1.08); }} }}
  @keyframes pulse {{ 0% {{ box-shadow: 0 0 0 0 rgba({glow},.5); }} 70% {{ box-shadow: 0 0 0 9px rgba({glow},0); }} 100% {{ box-shadow: 0 0 0 0 rgba({glow},0); }} }}
  @keyframes rise {{ from {{ opacity: 0; transform: translateY(8px); }} to {{ opacity: 1; transform: none; }} }}
  @media (prefers-reduced-motion: reduce) {{
    .aura, .vdot, .reason {{ animation: none !important; opacity: 1 !important; }}
  }}
</style></head><body>
  <div class="hero">
    <div class="aura"></div><div class="aura2"></div>
    <div class="row">
      <div class="ring-wrap">
        <svg width="138" height="138">
          <circle cx="69" cy="69" r="{r}" fill="none" stroke="rgba(255,255,255,.10)" stroke-width="8" />
          <circle id="arc" cx="69" cy="69" r="{r}" fill="none" stroke="{hue}" stroke-width="8" stroke-linecap="round"
            stroke-dasharray="{circ:.2f}" stroke-dashoffset="{circ:.2f}"
            style="transition: stroke-dashoffset 1.3s cubic-bezier(.2,.7,.3,1); filter: drop-shadow(0 0 7px {hue});" />
        </svg>
        <div class="ring-center"><div>
          <div class="score" id="score">0</div>
          <div class="score-label">/ 100 FIT</div>
        </div></div>
      </div>
      <div class="body">
        <div class="verdict-meta">
          <span class="vdot"></span>
          <span class="vlabel">Verdict</span>
          <span class="vconf">· {conf} confidence</span>
        </div>
        <div class="vtitle">{verdict}</div>
        <div class="reasons">{reason_rows}</div>
      </div>
    </div>
  </div>
<script>
  (function() {{
    var target = {score}, circ = {circ:.2f};
    var arc = document.getElementById('arc'), num = document.getElementById('score');
    requestAnimationFrame(function() {{ arc.style.strokeDashoffset = (circ - (target/100)*circ).toFixed(2); }});
    var start = null, dur = 1300, done = false;
    function tick(ts) {{
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      num.textContent = Math.round(e * target);
      if (p < 1) requestAnimationFrame(tick); else done = true;
    }}
    requestAnimationFrame(tick);
    setTimeout(function() {{ if (!done) {{ num.textContent = target;
      arc.style.strokeDashoffset = (circ - (target/100)*circ).toFixed(2); }} }}, dur + 500);
  }})();
</script>
</body></html>"""
