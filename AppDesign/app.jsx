/* app.jsx — window chrome, stepper sidebar, flow state machine, tweaks */

const STEPS = [
  { key: "setup", label: "Setup", sub: "Connect AI", icon: "spark" },
  { key: "dossier", label: "Dossier", sub: "Your evidence", icon: "folder" },
  { key: "screenshot", label: "Job Screenshot", sub: "Paste the post", icon: "image" },
  { key: "analysis", label: "Analysis", sub: "Fit verdict", icon: "target" },
  { key: "proposal", label: "Proposal", sub: "Final draft", icon: "doc" },
];

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#4f46e5",
  "dark": false,
  "font": "Geist",
  "verdict": "dramatic",
  "density": "comfortable"
}/*EDITMODE-END*/;

/* ───────── stepper sidebar ───────── */
function Stepper({ step, unlocked, done, onNav }) {
  const n = STEPS.length;
  const fill = (Math.max(...done.map((d, i) => (d ? i : -1)), step) ) / (n - 1) * 100;
  return (
    <div style={{ position: "relative", padding: "6px 0" }}>
      {/* track */}
      <div style={{ position: "absolute", left: 25, top: 26, bottom: 26, width: 2, background: "var(--line)", borderRadius: 2 }} />
      <div style={{ position: "absolute", left: 25, top: 26, width: 2, height: `calc((100% - 52px) * ${fill / 100})`, background: "linear-gradient(180deg, var(--accent-2), var(--accent))", borderRadius: 2, transition: "height .5s cubic-bezier(.4,.7,.3,1)" }} />

      {STEPS.map((s, i) => {
        const locked = i > unlocked;
        const current = i === step;
        const isDone = done[i] && !current;
        return (
          <button key={s.key} disabled={locked} onClick={() => !locked && onNav(i)}
            style={{
              position: "relative", width: "100%", textAlign: "left", border: "none", background: "transparent",
              display: "flex", alignItems: "center", gap: 13, padding: "9px 12px", borderRadius: 12, marginBottom: 2,
              cursor: locked ? "not-allowed" : "pointer", transition: "background .18s",
            }}
            onMouseEnter={(e) => { if (!locked && !current) e.currentTarget.style.background = "var(--surface-2)"; }}
            onMouseLeave={(e) => { if (!current) e.currentTarget.style.background = "transparent"; }}>
            {current && <div style={{ position: "absolute", inset: 0, borderRadius: 12, background: "var(--accent-soft)" }} />}
            {/* circle */}
            <div style={{ position: "relative", zIndex: 2, width: 38, height: 38, borderRadius: 999, flexShrink: 0, display: "grid", placeItems: "center",
              background: isDone ? "var(--accent)" : current ? "var(--surface)" : "var(--surface-2)",
              border: `2px solid ${isDone || current ? "var(--accent)" : locked ? "var(--line)" : "var(--line)"}`,
              boxShadow: current ? "0 4px 14px rgba(var(--accent-glow),.32)" : "none", transition: "all .25s",
              color: isDone ? "#fff" : current ? "var(--accent)" : locked ? "var(--faint)" : "var(--muted)",
            }}>
              {isDone ? <Icon name="check" size={17} stroke={2.4} /> : locked ? <Icon name="lock" size={15} /> : <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600, fontSize: 14 }}>{i + 1}</span>}
            </div>
            <div style={{ position: "relative", zIndex: 2, flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: current ? "var(--accent)" : locked ? "var(--faint)" : "var(--ink)", letterSpacing: "-.005em" }}>{s.label}</div>
              <div style={{ fontSize: 11.5, color: "var(--faint)", marginTop: 1, fontFamily: "var(--font-mono)" }}>{s.sub}</div>
            </div>
            {current && <div style={{ position: "relative", zIndex: 2, color: "var(--accent)" }}><Icon name="chevron" size={15} /></div>}
          </button>
        );
      })}
    </div>
  );
}

/* ───────── main app ───────── */
function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [step, setStep] = useState(0);
  const [unlocked, setUnlocked] = useState(0);
  const [demoVerdict, setDemoVerdict] = useState("caution");
  const [revealed, setRevealed] = useState(false);
  const scrollRef = useRef(null);

  // reveal fallback — guarantees the screen's content is visible even if the
  // CSS animation timeline / rAF is paused (background tab, throttled iframe).
  useEffect(() => {
    setRevealed(false);
    const id = setTimeout(() => setRevealed(true), 780);
    return () => clearTimeout(id);
  }, [step]);

  const [s, setS] = useState({
    provider: "openai", apiKey: "", apiState: "idle",
    folder: "", scanState: "idle", scanStage: 0,
    hasShot: false, readState: "idle",
    genState: "idle", override: false,
  });
  const set = useCallback((patch) => setS((prev) => ({ ...prev, ...patch })), []);

  const done = [
    s.apiState === "ready",
    s.scanState === "done",
    s.readState === "done",
    unlocked >= 4,
    s.genState === "done",
  ];

  const go = (i) => {
    setStep(i);
    setUnlocked((u) => Math.max(u, i));
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };
  const advance = () => go(Math.min(step + 1, STEPS.length - 1));

  // when a step's completion flips true, unlock the next
  useEffect(() => {
    if (s.apiState === "ready") setUnlocked((u) => Math.max(u, 1));
    if (s.scanState === "done") setUnlocked((u) => Math.max(u, 2));
    if (s.readState === "done") setUnlocked((u) => Math.max(u, 3));
  }, [s.apiState, s.scanState, s.readState]);
  useEffect(() => { if (step >= 3) setUnlocked((u) => Math.max(u, 4)); }, [step]);

  const headerChip = done[4]
    ? { tone: "ok", icon: "check", label: "Proposal ready" }
    : done[3] || step >= 3
    ? { tone: "accent", icon: "target", label: "Analysis ready" }
    : done[0]
    ? { tone: "ok", icon: "check", label: "API ready" }
    : { tone: "warn", icon: "lock", label: "Connect AI to start" };

  const vars = buildVars(t);
  const screenProps = { st: s, set, onAdvance: advance, t, demoVerdict };

  const desktopBg = t.dark
    ? "radial-gradient(1200px 800px at 78% -10%, rgba(99,102,241,.10), transparent 60%), radial-gradient(900px 700px at 8% 110%, rgba(99,102,241,.06), transparent 60%), #06070a"
    : "radial-gradient(1200px 800px at 80% -12%, rgba(99,102,241,.10), transparent 55%), radial-gradient(1000px 760px at 4% 112%, rgba(99,102,241,.06), transparent 55%), linear-gradient(180deg,#e7eaf2,#dde1ec)";

  return (
    <div style={{ ...vars, minHeight: "100vh", width: "100%", display: "grid", placeItems: "center", padding: "clamp(12px,3vh,40px)", background: desktopBg, transition: "background .4s" }}>
      <div style={{
        width: "min(1180px, 96vw)", height: "min(770px, 92vh)", borderRadius: 16, overflow: "hidden",
        background: "var(--surface)", border: t.dark ? "1px solid rgba(255,255,255,.06)" : "1px solid rgba(0,0,0,.05)",
        boxShadow: "0 0 0 1px rgba(0,0,0,.04), 0 40px 90px rgba(8,12,30,.4), 0 12px 32px rgba(8,12,30,.22)",
        display: "flex", flexDirection: "column",
      }}>
        {/* title bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, height: 46, padding: "0 16px", background: "var(--surface-2)", borderBottom: "1px solid var(--line)", flexShrink: 0 }}>
          <div style={{ display: "flex", gap: 8 }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} style={{ width: 12, height: 12, borderRadius: 999, background: c }} />)}
          </div>
          <div style={{ flex: 1, textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <div style={{ width: 18, height: 18, borderRadius: 5, background: "linear-gradient(135deg,var(--accent-2),var(--accent))", display: "grid", placeItems: "center" }}>
              <Icon name="bolt" size={11} style={{ color: "#fff" }} />
            </div>
            <span style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-2)", letterSpacing: "-.01em" }}>Upwork Proposal Strategist</span>
          </div>
          <Chip tone={headerChip.tone} icon={headerChip.icon}>{headerChip.label}</Chip>
        </div>

        {/* body */}
        <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
          {/* sidebar */}
          <div style={{ width: 262, flexShrink: 0, borderRight: "1px solid var(--line)", background: "var(--surface-2)", display: "flex", flexDirection: "column", padding: "20px 14px" }}>
            <div style={{ padding: "0 12px 16px" }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, fontWeight: 600, letterSpacing: ".16em", textTransform: "uppercase", color: "var(--faint)" }}>Workflow</div>
            </div>
            <Stepper step={step} unlocked={unlocked} done={done} onNav={go} />
            <div style={{ flex: 1 }} />
            <div style={{ padding: "14px 12px 0", borderTop: "1px solid var(--line)", display: "flex", alignItems: "center", gap: 9 }}>
              <div style={{ color: "var(--accent)" }}><Icon name="shield" size={16} /></div>
              <span style={{ fontSize: 11.5, color: "var(--muted)", lineHeight: 1.4 }}>Runs locally. Your files stay on your machine.</span>
            </div>
          </div>

          {/* content */}
          <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", minWidth: 0 }}>
            <div key={step} className={"ups-screen" + (revealed ? " ups-ready" : "")} style={{ maxWidth: 720, margin: "0 auto", padding: "34px clamp(24px,4vw,44px) 48px" }}>
              {step === 0 && <SetupScreen {...screenProps} />}
              {step === 1 && <DossierScreen {...screenProps} />}
              {step === 2 && <ScreenshotScreen {...screenProps} />}
              {step === 3 && <AnalysisScreen {...screenProps} onVerdict={setDemoVerdict} />}
              {step === 4 && <ProposalScreen {...screenProps} />}
            </div>
          </div>
        </div>
      </div>

      {/* tweaks */}
      <TweaksPanel title="Tweaks">
        <TweakSection label="Theme" />
        <TweakColor label="Accent" value={t.accent}
          options={["#4f46e5", "#14a37f", "#2563eb", "#e0653a"]}
          onChange={(v) => setTweak("accent", v)} />
        <TweakToggle label="Dark mode" value={t.dark} onChange={(v) => setTweak("dark", v)} />
        <TweakSection label="Type" />
        <TweakSelect label="Font" value={t.font} options={["Geist", "Manrope", "Space Grotesk"]} onChange={(v) => setTweak("font", v)} />
        <TweakSection label="Layout" />
        <TweakRadio label="Verdict" value={t.verdict} options={["subtle", "contained", "dramatic"]} onChange={(v) => setTweak("verdict", v)} />
        <TweakRadio label="Density" value={t.density} options={["compact", "comfortable"]} onChange={(v) => setTweak("density", v)} />
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
