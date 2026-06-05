/* kit.jsx — Upwork Proposal Strategist redesign
   Design tokens, icon set, UI primitives, and mock demo data.
   Everything is exported to window for the other babel files. */

const { useState, useEffect, useRef, useCallback } = React;

/* ───────────────────────── Theme tokens ───────────────────────── */
// Accent ramps keyed by the tweakable accent color.
const ACCENTS = {
  "#4f46e5": { name: "Indigo", a: "#4f46e5", a2: "#6366f1", glow: "99,102,241" },
  "#14a37f": { name: "Emerald", a: "#0e9f76", a2: "#14b88a", glow: "20,184,138" },
  "#2563eb": { name: "Azure", a: "#2563eb", a2: "#3b82f6", glow: "59,130,246" },
  "#e0653a": { name: "Ember", a: "#e0653a", a2: "#f0794d", glow: "240,121,77" },
};

const FONTS = {
  Geist:   { ui: "'Geist', system-ui, sans-serif",        disp: "'Geist', system-ui, sans-serif" },
  Manrope: { ui: "'Manrope', system-ui, sans-serif",      disp: "'Manrope', system-ui, sans-serif" },
  "Space Grotesk": { ui: "'Space Grotesk', system-ui, sans-serif", disp: "'Space Grotesk', system-ui, sans-serif" },
};
const MONO = "'Geist Mono', 'JetBrains Mono', ui-monospace, monospace";

function buildVars(t) {
  const acc = ACCENTS[t.accent] || ACCENTS["#4f46e5"];
  const font = FONTS[t.font] || FONTS.Geist;
  const dark = !!t.dark;
  const u = t.density === "compact" ? 0.82 : 1; // density multiplier

  const light = {
    "--canvas": "#eef0f5",
    "--surface": "#ffffff",
    "--surface-2": "#f7f8fb",
    "--surface-3": "#f0f2f7",
    "--line": "#e6e8f0",
    "--line-2": "#eef0f6",
    "--ink": "#0d1017",
    "--ink-2": "#3a4150",
    "--muted": "#6b7280",
    "--faint": "#9aa1b1",
    "--shadow-sm": "0 1px 2px rgba(16,22,40,.06), 0 1px 1px rgba(16,22,40,.04)",
    "--shadow-md": "0 4px 16px rgba(16,22,40,.07), 0 1px 3px rgba(16,22,40,.05)",
    "--shadow-lg": "0 18px 50px rgba(16,22,40,.13), 0 4px 14px rgba(16,22,40,.07)",
  };
  const darkT = {
    "--canvas": "#0a0c11",
    "--surface": "#13161d",
    "--surface-2": "#171b23",
    "--surface-3": "#1d222c",
    "--line": "#262c38",
    "--line-2": "#1f2530",
    "--ink": "#f1f3f8",
    "--ink-2": "#c4cad6",
    "--muted": "#8b94a6",
    "--faint": "#5e6675",
    "--shadow-sm": "0 1px 2px rgba(0,0,0,.4)",
    "--shadow-md": "0 6px 20px rgba(0,0,0,.5)",
    "--shadow-lg": "0 24px 60px rgba(0,0,0,.6)",
  };
  const base = dark ? darkT : light;
  return {
    ...base,
    "--accent": acc.a,
    "--accent-2": acc.a2,
    "--accent-glow": acc.glow,
    "--accent-soft": dark ? `rgba(${acc.glow},.16)` : `rgba(${acc.glow},.10)`,
    "--accent-line": dark ? `rgba(${acc.glow},.34)` : `rgba(${acc.glow},.28)`,
    "--ok": "#16a34a", "--ok-glow": "34,170,90",
    "--warn": "#df8a0c", "--warn-glow": "223,138,12",
    "--bad": "#dc2626", "--bad-glow": "220,38,38",
    "--font-ui": font.ui,
    "--font-disp": font.disp,
    "--font-mono": MONO,
    "--u": u,
    fontFamily: font.ui,
    color: "var(--ink)",
  };
}

/* verdict descriptor */
const VERDICTS = {
  apply:   { key: "apply",   label: "Apply Confidently",   tone: "ok",   glow: "34,170,90",  hue: "#16a34a", score: 86, conf: "High" },
  caution: { key: "caution", label: "Proceed With Caution", tone: "warn", glow: "223,138,12", hue: "#df8a0c", score: 64, conf: "Medium" },
  avoid:   { key: "avoid",   label: "Do Not Proceed",       tone: "bad",  glow: "220,38,38",  hue: "#dc2626", score: 31, conf: "Medium" },
};

/* ───────────────────────── Icons ───────────────────────── */
function Icon({ name, size = 18, stroke = 1.6, style = {} }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: stroke, strokeLinecap: "round", strokeLinejoin: "round" };
  const paths = {
    check: <polyline points="3.5 8.5 7 12 13.5 4.5" {...p} />,
    lock: <g {...p}><rect x="3.5" y="7.5" width="11" height="7.5" rx="1.6" /><path d="M5.5 7.5V5.4a2.5 2.5 0 0 1 5 0V7.5" /></g>,
    arrow: <g {...p}><path d="M3.5 9h11" /><path d="M10 4.5 14.5 9 10 13.5" /></g>,
    spark: <g {...p}><path d="M9 2.5l1.6 4.4L15 8.5l-4.4 1.6L9 14.5l-1.6-4.4L3 8.5l4.4-1.6z" /></g>,
    shield: <g {...p}><path d="M9 2.5l5 2v4c0 3.2-2.1 5.5-5 6.5-2.9-1-5-3.3-5-6.5v-4z" /><polyline points="6.6 8.6 8.3 10.3 11.6 6.8" /></g>,
    folder: <g {...p}><path d="M2.5 5.2c0-.7.6-1.2 1.2-1.2h2.7l1.4 1.6h4.5c.7 0 1.2.5 1.2 1.2v6c0 .7-.5 1.2-1.2 1.2H3.7c-.7 0-1.2-.5-1.2-1.2z" /></g>,
    image: <g {...p}><rect x="2.7" y="3.2" width="12.6" height="11.6" rx="1.6" /><circle cx="6.4" cy="6.8" r="1.1" /><path d="M3 12.5l3.2-3 2.4 2.2 2.8-3.2 3.1 3.4" /></g>,
    copy: <g {...p}><rect x="5.2" y="5.2" width="9" height="9" rx="1.5" /><path d="M11 5.2V3.6c0-.6-.5-1.1-1.1-1.1H3.6c-.6 0-1.1.5-1.1 1.1v6.3c0 .6.5 1.1 1.1 1.1H5.2" /></g>,
    download: <g {...p}><path d="M9 2.8v8.4" /><path d="M5.6 8 9 11.4 12.4 8" /><path d="M3.5 14.2h11" /></g>,
    refresh: <g {...p}><path d="M14.2 7.6A5.3 5.3 0 0 0 4.5 5.6L3 7" /><path d="M3.8 7.6A5.3 5.3 0 0 0 13.5 10.4L15 9" /><path d="M3 3.4V7h3.6" /><path d="M15 14.6V11h-3.6" /></g>,
    doc: <g {...p}><path d="M5 2.5h5l3.5 3.5v9c0 .6-.5 1-1 1H5c-.6 0-1-.4-1-1V3.5c0-.6.4-1 1-1z" /><path d="M9.8 2.6V6h3.4" /><path d="M6.4 9h5.2M6.4 11.4h5.2M6.4 6.6h2.2" /></g>,
    bolt: <g {...p}><path d="M9.8 2.5 4.5 9.6h3.4l-1 5.9 5.6-7.6H9.1z" /></g>,
    target: <g {...p}><circle cx="9" cy="9" r="6.2" /><circle cx="9" cy="9" r="3.3" /><circle cx="9" cy="9" r=".5" fill="currentColor" /></g>,
    clock: <g {...p}><circle cx="9" cy="9" r="6.2" /><path d="M9 5.4V9l2.4 1.5" /></g>,
    coin: <g {...p}><circle cx="9" cy="9" r="6.2" /><path d="M9 5.6v6.8M10.8 7.1c-.4-.6-1.1-.9-1.9-.9-1.1 0-1.8.6-1.8 1.4 0 2 3.8 1 3.8 2.9 0 .8-.7 1.4-2 1.4-.9 0-1.6-.3-2-1" /></g>,
    user: <g {...p}><circle cx="9" cy="6.2" r="2.7" /><path d="M3.8 15c.4-2.6 2.5-4 5.2-4s4.8 1.4 5.2 4" /></g>,
    chevron: <polyline points="6.5 4 11 9 6.5 14" {...p} />,
    chevDown: <polyline points="4 6.5 9 11 14 6.5" {...p} />,
    plus: <g {...p}><path d="M9 3.8v10.4M3.8 9h10.4" /></g>,
    x: <g {...p}><path d="M4.5 4.5l9 9M13.5 4.5l-9 9" /></g>,
    alert: <g {...p}><path d="M9 3.2l6 10.4H3z" /><path d="M9 7.6v3M9 12.3v.05" /></g>,
    eye: <g {...p}><path d="M1.8 9S4.4 4.2 9 4.2 16.2 9 16.2 9 13.6 13.8 9 13.8 1.8 9 1.8 9z" /><circle cx="9" cy="9" r="2.1" /></g>,
    dot: <circle cx="9" cy="9" r="3" fill="currentColor" stroke="none" />,
    quote: <g {...p}><path d="M7 5.5C5 6 4 7.3 4 9.2V13h4V8.5H6.2C6.4 7 7 6.4 8 6.2zM14 5.5c-2 .5-3 1.8-3 3.7V13h4V8.5h-1.8c.2-1.5.8-2.1 1.8-2.3z" /></g>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" style={{ display: "block", flexShrink: 0, ...style }}>
      {paths[name] || null}
    </svg>
  );
}

/* provider glyphs (simple geometric marks, brand-neutral) */
function ProviderMark({ id, size = 22 }) {
  const m = {
    openai: "#10a37f", anthropic: "#cc785c", gemini: "#4285f4", groq: "#f55036",
  };
  const c = m[id] || "#888";
  const inner = {
    openai: <g fill="none" stroke={c} strokeWidth="1.5"><circle cx="11" cy="11" r="6.2" /><circle cx="11" cy="11" r="2.4" /></g>,
    anthropic: <g fill={c}><path d="M11 4l4.6 14h-3l-.9-2.9H8.3L7.4 18h-3zM9 12.4h4L11 6.6z" /></g>,
    gemini: <path d="M11 3.5c.4 3.8 3.2 6.6 7 7-3.8.4-6.6 3.2-7 7-.4-3.8-3.2-6.6-7-7 3.8-.4 6.6-3.2 7-7z" fill={c} />,
    groq: <g fill="none" stroke={c} strokeWidth="1.6"><rect x="4.5" y="4.5" width="13" height="13" rx="3.4" /><path d="M8 11h6M11 8v6" /></g>,
  };
  return <svg width={size} height={size} viewBox="0 0 22 22" style={{ display: "block" }}>{inner[id]}</svg>;
}

/* ───────────────────────── Primitives ───────────────────────── */
function Btn({ children, kind = "primary", size = "md", icon, iconRight, onClick, disabled, full, style = {} }) {
  const [h, setH] = useState(false);
  const pad = size === "lg" ? "calc(13px*var(--u)) 22px" : size === "sm" ? "calc(7px*var(--u)) 13px" : "calc(10px*var(--u)) 17px";
  const fs = size === "lg" ? 15.5 : size === "sm" ? 13 : 14.5;
  const base = {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
    fontFamily: "var(--font-ui)", fontWeight: 600, fontSize: fs, lineHeight: 1,
    padding: pad, borderRadius: 11, cursor: disabled ? "not-allowed" : "pointer",
    border: "1px solid transparent", width: full ? "100%" : "auto",
    transition: "transform .14s cubic-bezier(.2,.7,.3,1), box-shadow .2s, background .2s, border-color .2s, opacity .2s",
    opacity: disabled ? 0.45 : 1, transform: h && !disabled ? "translateY(-1px)" : "none",
    whiteSpace: "nowrap", letterSpacing: ".005em", ...style,
  };
  const kinds = {
    primary: {
      background: "linear-gradient(180deg, var(--accent-2), var(--accent))",
      color: "#fff", borderColor: "var(--accent)",
      boxShadow: h && !disabled ? "0 8px 24px rgba(var(--accent-glow),.42)" : "0 2px 8px rgba(var(--accent-glow),.32)",
    },
    ghost: {
      background: "var(--surface)", color: "var(--ink-2)", borderColor: "var(--line)",
      boxShadow: h && !disabled ? "var(--shadow-md)" : "var(--shadow-sm)",
    },
    soft: {
      background: "var(--accent-soft)", color: "var(--accent)", borderColor: "var(--accent-line)",
    },
    quiet: { background: "transparent", color: "var(--muted)", borderColor: "transparent" },
  };
  return (
    <button onClick={disabled ? undefined : onClick} disabled={disabled}
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ ...base, ...kinds[kind] }}>
      {icon && <Icon name={icon} size={size === "lg" ? 18 : 16} />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === "lg" ? 18 : 16} />}
    </button>
  );
}

function Card({ children, pad = 22, style = {}, glow, hover, onClick }) {
  const [h, setH] = useState(false);
  return (
    <div onClick={onClick}
      onMouseEnter={() => hover && setH(true)} onMouseLeave={() => hover && setH(false)}
      style={{
        background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 16,
        padding: `calc(${pad}px*var(--u))`, boxShadow: h ? "var(--shadow-md)" : "var(--shadow-sm)",
        position: "relative", overflow: "hidden",
        transition: "box-shadow .2s, transform .2s, border-color .2s",
        transform: h ? "translateY(-2px)" : "none",
        cursor: onClick ? "pointer" : "default", ...style,
      }}>
      {glow && <div style={{ position: "absolute", inset: 0, background: glow, pointerEvents: "none" }} />}
      <div style={{ position: "relative" }}>{children}</div>
    </div>
  );
}

function SectionLabel({ children, icon, style = {} }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 14, ...style }}>
      {icon && <Icon name={icon} size={14} style={{ color: "var(--faint)" }} />}
      <span style={{
        fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 600, letterSpacing: ".13em",
        textTransform: "uppercase", color: "var(--faint)",
      }}>{children}</span>
    </div>
  );
}

function Chip({ children, tone = "neutral", icon, solid }) {
  const tones = {
    neutral: { bg: "var(--surface-3)", fg: "var(--muted)", bd: "var(--line)" },
    accent: { bg: "var(--accent-soft)", fg: "var(--accent)", bd: "var(--accent-line)" },
    ok: { bg: "rgba(var(--ok-glow),.12)", fg: "var(--ok)", bd: "rgba(var(--ok-glow),.28)" },
    warn: { bg: "rgba(var(--warn-glow),.13)", fg: "var(--warn)", bd: "rgba(var(--warn-glow),.30)" },
    bad: { bg: "rgba(var(--bad-glow),.12)", fg: "var(--bad)", bd: "rgba(var(--bad-glow),.28)" },
  };
  const c = tones[tone] || tones.neutral;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 11px", borderRadius: 999,
      background: solid ? c.fg : c.bg, color: solid ? "#fff" : c.fg,
      border: `1px solid ${solid ? "transparent" : c.bd}`,
      fontSize: 12.5, fontWeight: 600, fontFamily: "var(--font-ui)", whiteSpace: "nowrap",
    }}>
      {icon && <Icon name={icon} size={13} />}
      {children}
    </span>
  );
}

function Field({ label, hint, children, mono }) {
  return (
    <label style={{ display: "block", marginBottom: 16 }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-2)", marginBottom: 7, fontFamily: "var(--font-ui)" }}>{label}</div>
      {children}
      {hint && <div style={{ fontSize: 12, color: "var(--faint)", marginTop: 6, fontFamily: mono ? "var(--font-mono)" : "var(--font-ui)" }}>{hint}</div>}
    </label>
  );
}

function TextInput({ value, onChange, placeholder, mono, type = "text", icon }) {
  const [f, setF] = useState(false);
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 9, background: "var(--surface-2)",
      border: `1px solid ${f ? "var(--accent)" : "var(--line)"}`, borderRadius: 11, padding: "0 13px",
      boxShadow: f ? "0 0 0 3.5px var(--accent-soft)" : "none", transition: "border-color .15s, box-shadow .15s",
    }}>
      {icon && <Icon name={icon} size={16} style={{ color: "var(--faint)" }} />}
      <input value={value} onChange={(e) => onChange && onChange(e.target.value)} placeholder={placeholder} type={type}
        onFocus={() => setF(true)} onBlur={() => setF(false)}
        style={{
          flex: 1, border: "none", outline: "none", background: "transparent", padding: "12px 0",
          fontSize: 14, color: "var(--ink)", fontFamily: mono ? "var(--font-mono)" : "var(--font-ui)",
          letterSpacing: mono ? ".02em" : "normal",
        }} />
    </div>
  );
}

/* count-up hook */
function useCountUp(target, run, dur = 1100) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) { setV(0); return; }
    let raf, start, done = false;
    const tick = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      setV(Math.round(e * target));
      if (p < 1) raf = requestAnimationFrame(tick);
      else done = true;
    };
    raf = requestAnimationFrame(tick);
    // safety: if rAF is paused (background/throttled), still land on target.
    const safety = setTimeout(() => { if (!done) setV(target); }, dur + 500);
    return () => { cancelAnimationFrame(raf); clearTimeout(safety); };
  }, [target, run, dur]);
  return v;
}

function Spinner({ size = 18, color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" style={{ animation: "ups-spin .8s linear infinite" }}>
      <circle cx="9" cy="9" r="6.6" fill="none" stroke={color} strokeWidth="2" strokeOpacity=".2" />
      <path d="M9 2.4a6.6 6.6 0 0 1 6.6 6.6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/* ───────────────────────── Mock demo data ───────────────────────── */
const DATA = {
  providers: [
    { id: "openai", name: "OpenAI", note: "Popular & easy · reads images", vision: true },
    { id: "anthropic", name: "Anthropic", note: "Claude · reads images", vision: true },
    { id: "gemini", name: "Gemini", note: "Google · reads images", vision: true },
    { id: "groq", name: "Groq", note: "Fast & cheap · text only", vision: false },
  ],
  models: { openai: "gpt-4.1", anthropic: "claude-sonnet-4", gemini: "gemini-2.0-flash", groq: "llama-3.3-70b" },
  dossierFiles: [
    { icon: "user", name: "Resume_2026.pdf", type: "Résumé", size: "182 KB" },
    { icon: "doc", name: "CaseStudy_FinTech.pdf", type: "Case study", size: "1.2 MB" },
    { icon: "doc", name: "CaseStudy_SaaS_Churn.pdf", type: "Case study", size: "940 KB" },
    { icon: "image", name: "Portfolio_dashboards.pdf", type: "Portfolio", size: "3.4 MB" },
    { icon: "doc", name: "Client_testimonials.docx", type: "Transcript", size: "64 KB" },
  ],
  job: {
    title: "Senior Data Analyst for Subscription Churn Dashboard",
    rate: "$45–65/hr",
    type: "Hourly · 1–3 months",
    level: "Expert",
    skills: ["SQL", "Looker", "Python", "Retention modeling", "Dashboard design"],
    desc: "We're a Series B subscription company looking for a data analyst to build a churn & retention dashboard in Looker, backed by clean SQL models. You'll partner with our growth team to define cohort metrics and surface the drivers of cancellation.",
    posted: "8 hours ago",
    proposals: "Less than 5",
    verified: true,
  },
  strengths: [
    "Two case studies show exactly this: SaaS churn dashboards with cohort retention modeling.",
    "Your Looker + SQL stack is a direct match for the required tooling.",
  ],
  concerns: [
    "The client hasn't named a budget cap, so scope could expand mid-project.",
    "Your portfolio leans B2B SaaS; this client's data volume is larger than past work.",
  ],
  headsUp: ["Budget / rate", "Project length", "Client's exact need"],
  proofPoints: 14,
  angle: "Lead with the FinTech churn dashboard — same cohort-retention problem, quantified outcome (cut churn 18%).",
  proposal: `Hi there,

Churn dashboards live or die on the cohort definitions behind them — and that's exactly the work I've spent the last three years doing for subscription teams.

For a Series B FinTech client I built a Looker churn & retention dashboard on top of clean SQL models, partnering with their growth team to define the cohort metrics that actually predicted cancellation. It cut their voluntary churn by 18% in two quarters by surfacing the drivers early.

I'd approach yours the same way:
• Map your cancellation events to clean, tested SQL models first
• Define cohort + retention metrics with your growth team
• Build the Looker dashboard so non-analysts can self-serve

I can share the FinTech case study (anonymized) on a quick call. Happy to start with a paid scoping session so we lock the metric definitions before building.

Best,
Alex`,
};

Object.assign(window, {
  React, useState, useEffect, useRef, useCallback,
  ACCENTS, FONTS, MONO, buildVars, VERDICTS, DATA,
  Icon, ProviderMark, Btn, Card, SectionLabel, Chip, Field, TextInput, Spinner, useCountUp,
});
