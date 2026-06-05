/* screens-b.jsx — Analysis (dramatic verdict) + Proposal */

const VERDICT_REASONS = {
  apply: [
    "Your evidence maps directly onto the required skills and tooling.",
    "Low competition and a verified client raise your odds.",
  ],
  caution: [
    "Strong skill match, but the budget and scope aren't fully visible.",
    "Worth applying with a scoping question up front.",
  ],
  avoid: [
    "Key requirements fall outside your demonstrated evidence.",
    "Spending connects here is unlikely to convert.",
  ],
};

/* animated score ring */
function ScoreRing({ value, hue, run, size = 132 }) {
  const r = (size - 16) / 2, c = 2 * Math.PI * r;
  const v = useCountUp(value, run, 1300);
  const off = c - (v / 100) * c;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.10)" strokeWidth="8" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={hue} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={off}
          style={{ transition: "stroke-dashoffset .25s linear", filter: `drop-shadow(0 0 7px ${hue})` }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", flexDirection: "column" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: "var(--font-disp)", fontSize: 38, fontWeight: 700, color: "#fff", lineHeight: 1, letterSpacing: "-.02em" }}>{v}</div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "rgba(255,255,255,.5)", letterSpacing: ".14em", marginTop: 4 }}>/ 100 FIT</div>
        </div>
      </div>
    </div>
  );
}

/* the dramatic verdict hero — adapts to boldness tweak */
function VerdictHero({ v, boldness, run }) {
  const reasons = VERDICT_REASONS[v.key];
  const dotPulse = v.key === "apply" ? "ok" : v.key === "caution" ? "warn" : "bad";

  if (boldness === "subtle") {
    return (
      <Card className="ups-rise" style={{ marginBottom: 18, borderLeft: `3px solid ${v.hue}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span className={`ups-pulse-${dotPulse}`} style={{ width: 13, height: 13, borderRadius: 999, background: v.hue, flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "var(--font-disp)", fontSize: 20, fontWeight: 650, color: "var(--ink)" }}>{v.label}</div>
            <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 3 }}>{reasons[0]}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: "var(--font-disp)", fontSize: 26, fontWeight: 700, color: v.hue }}>{v.score}</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--faint)", letterSpacing: ".1em" }}>FIT · {v.conf.toUpperCase()}</div>
          </div>
        </div>
      </Card>
    );
  }

  const dramatic = boldness === "dramatic";
  return (
    <div className="ups-rise" style={{
      position: "relative", borderRadius: 20, overflow: "hidden", marginBottom: 18,
      background: dramatic ? "#0a0d14" : "var(--surface)",
      border: dramatic ? "1px solid rgba(255,255,255,.08)" : `1px solid ${v.hue}40`,
      boxShadow: dramatic ? `0 24px 60px rgba(${v.glow},.20), var(--shadow-lg)` : "var(--shadow-md)",
      padding: dramatic ? "30px 32px" : "26px 28px",
    }}>
      {/* glow aura */}
      <div style={{
        position: "absolute", top: -120, right: -60, width: 360, height: 360, borderRadius: "50%",
        background: `radial-gradient(circle, rgba(${v.glow},${dramatic ? .42 : .16}) 0%, transparent 68%)`,
        pointerEvents: "none", animation: dramatic ? "ups-breathe 5s ease-in-out infinite" : "none",
      }} />
      <div style={{ position: "absolute", bottom: -140, left: -40, width: 300, height: 300, borderRadius: "50%",
        background: `radial-gradient(circle, rgba(${v.glow},${dramatic ? .22 : .08}) 0%, transparent 70%)`, pointerEvents: "none" }} />

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 30, flexWrap: "wrap" }}>
        <ScoreRing value={v.score} hue={v.hue} run={run} size={dramatic ? 138 : 120} />
        <div style={{ flex: 1, minWidth: 240 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <span className={`ups-pulse-${dotPulse}`} style={{ width: 14, height: 14, borderRadius: 999, background: v.hue, flexShrink: 0, boxShadow: `0 0 14px ${v.hue}` }} />
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 600, letterSpacing: ".16em", textTransform: "uppercase", color: dramatic ? "rgba(255,255,255,.55)" : "var(--faint)" }}>Verdict</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: dramatic ? "rgba(255,255,255,.4)" : "var(--faint)", letterSpacing: ".1em" }}>· {v.conf} confidence</span>
          </div>
          <div style={{ fontFamily: "var(--font-disp)", fontSize: dramatic ? 38 : 32, fontWeight: 700, letterSpacing: "-.025em", lineHeight: 1.04, color: dramatic ? "#fff" : "var(--ink)" }}>{v.label}</div>
          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 9 }}>
            {reasons.map((r, i) => (
              <div key={i} className="ups-stagger" style={{ animationDelay: `${0.5 + i * 0.16}s`, display: "flex", alignItems: "flex-start", gap: 9 }}>
                <span style={{ marginTop: 6, width: 5, height: 5, borderRadius: 999, background: v.hue, flexShrink: 0 }} />
                <span style={{ fontSize: 14, lineHeight: 1.5, color: dramatic ? "rgba(255,255,255,.82)" : "var(--ink-2)" }}>{r}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════ ANALYSIS ════════════════════════ */
function AnalysisScreen({ st, set, onAdvance, t, demoVerdict, onVerdict }) {
  const v = VERDICTS[demoVerdict] || VERDICTS.caution;
  const [run, setRun] = useState(false);
  const [rerunning, setRerunning] = useState(false);

  useEffect(() => {
    setRun(false);
    const id = setTimeout(() => setRun(true), 70);
    return () => clearTimeout(id);
  }, [demoVerdict]);

  const rerun = () => {
    setRerunning(true); setRun(false);
    setTimeout(() => { setRerunning(false); setRun(true); }, 900);
  };

  return (
    <div>
      <ScreenHeader step="Step 04 · Analysis" title="Should you apply?"
        subtitle="A grounded read of this opportunity against your evidence — before you spend a single connect."
        right={
          <Btn kind="ghost" size="sm" icon="refresh" onClick={rerun} disabled={rerunning}>
            {rerunning ? "Re-running…" : "Re-run"}
          </Btn>
        } />

      {/* demo verdict switcher — lets you preview all three states */}
      <div className="ups-rise" style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 18 }}>
        <span style={{ fontSize: 11.5, color: "var(--faint)", fontFamily: "var(--font-mono)", letterSpacing: ".08em", textTransform: "uppercase" }}>Preview verdict</span>
        <div style={{ display: "inline-flex", background: "var(--surface-2)", border: "1px solid var(--line)", borderRadius: 10, padding: 3, gap: 2 }}>
          {Object.values(VERDICTS).map((vv) => {
            const on = vv.key === demoVerdict;
            const short = { apply: "Apply", caution: "Caution", avoid: "Avoid" }[vv.key];
            return (
              <button key={vv.key} onClick={() => onVerdict(vv.key)} style={{
                display: "flex", alignItems: "center", gap: 6, padding: "5px 11px", borderRadius: 7, border: "none", cursor: "pointer",
                background: on ? "var(--surface)" : "transparent", boxShadow: on ? "var(--shadow-sm)" : "none",
                color: on ? "var(--ink)" : "var(--muted)", fontSize: 12.5, fontWeight: 600, fontFamily: "var(--font-ui)", transition: "all .15s",
              }}>
                <span style={{ width: 8, height: 8, borderRadius: 999, background: vv.hue }} />
                {short}
              </button>
            );
          })}
        </div>
      </div>

      {rerunning ? (
        <Card className="ups-rise" style={{ marginBottom: 18, display: "flex", alignItems: "center", gap: 14, justifyContent: "center", padding: 48 }}>
          <Spinner size={20} color="var(--accent)" /><span style={{ color: "var(--muted)", fontSize: 15 }}>Analyzing this opportunity…</span>
        </Card>
      ) : (
        <VerdictHero v={v} boldness={t.verdict} run={run} />
      )}

      {/* strengths + concerns */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 18 }}>
        <Card className="ups-rise">
          <SectionLabel icon="check" style={{ color: "var(--ok)" }}>Key strengths</SectionLabel>
          <PointList items={DATA.strengths} hue="var(--ok)" sign="check" />
        </Card>
        <Card className="ups-rise">
          <SectionLabel icon="alert">Concerns</SectionLabel>
          <PointList items={DATA.concerns} hue="var(--warn)" sign="alert" />
        </Card>
      </div>

      {/* heads up */}
      <Card className="ups-rise" style={{ marginBottom: 18, background: "var(--surface-2)", borderStyle: "dashed" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 11, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--warn)" }}>
            <Icon name="eye" size={17} />
            <span style={{ fontWeight: 650, fontSize: 14, color: "var(--ink-2)" }}>Heads up — not visible in the screenshot:</span>
          </div>
          {DATA.headsUp.map((h) => <Chip key={h} tone="warn">{h}</Chip>)}
        </div>
        <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 11, lineHeight: 1.5 }}>These weren't in the post, so the verdict is held one tier more cautious. Ask about them in your proposal.</div>
      </Card>

      {/* best angle */}
      <div className="ups-rise" style={{
        display: "flex", alignItems: "flex-start", gap: 14, padding: "18px 20px", borderRadius: 16, marginBottom: 26,
        background: "var(--accent-soft)", border: "1px solid var(--accent-line)",
      }}>
        <div style={{ width: 38, height: 38, borderRadius: 11, background: "var(--surface)", display: "grid", placeItems: "center", color: "var(--accent)", flexShrink: 0, boxShadow: "var(--shadow-sm)" }}>
          <Icon name="target" size={19} />
        </div>
        <div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 600, letterSpacing: ".12em", textTransform: "uppercase", color: "var(--accent)", marginBottom: 5 }}>Best proposal angle</div>
          <div style={{ fontSize: 14.5, color: "var(--ink-2)", lineHeight: 1.55 }}>{DATA.angle}</div>
        </div>
      </div>

      <FlowFooter ready label="Continue to Proposal" onAdvance={onAdvance} />
    </div>
  );
}

function PointList({ items, hue, sign }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
      {items.map((it, i) => (
        <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 11 }}>
          <div style={{ width: 22, height: 22, borderRadius: 7, background: `color-mix(in srgb, ${hue} 13%, transparent)`, color: hue, display: "grid", placeItems: "center", flexShrink: 0, marginTop: 1 }}>
            <Icon name={sign} size={13} stroke={2.2} />
          </div>
          <span style={{ fontSize: 14, lineHeight: 1.5, color: "var(--ink-2)" }}>{it}</span>
        </div>
      ))}
    </div>
  );
}

/* ════════════════════════ PROPOSAL ════════════════════════ */
function ProposalScreen({ st, set, t, demoVerdict }) {
  const gen = st.genState; // idle | writing | done
  const [typed, setTyped] = useState("");
  const full = DATA.proposal;
  const blocked = demoVerdict === "avoid" && !st.override;

  useEffect(() => {
    if (gen !== "writing") return;
    let i = 0; setTyped("");
    const id = setInterval(() => {
      i += 4; setTyped(full.slice(0, i));
      if (i >= full.length) { clearInterval(id); set({ genState: "done" }); }
    }, 12);
    // safety: if the interval is throttled (background/paused), still finish.
    const safety = setTimeout(() => { clearInterval(id); setTyped(full); set({ genState: "done" }); }, 3200);
    return () => { clearInterval(id); clearTimeout(safety); };
  }, [gen]);

  const generate = () => { if (gen === "writing") return; set({ genState: "writing" }); };
  const words = full.trim().split(/\s+/).length;

  return (
    <div>
      <ScreenHeader step="Step 05 · Proposal" title="Your grounded draft"
        subtitle="Built only from your real evidence — no invented claims. Edit, copy, and send." />

      {demoVerdict === "avoid" && gen === "idle" && (
        <Card className="ups-rise" style={{ marginBottom: 16, borderColor: "rgba(var(--bad-glow),.3)", background: "rgba(var(--bad-glow),.05)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
            <span style={{ color: "var(--bad)" }}><Icon name="alert" size={18} /></span>
            <span style={{ fontSize: 13.5, color: "var(--ink-2)", flex: 1 }}>This opportunity scored <b>Do Not Proceed</b>. Generate a draft anyway?</span>
            <button onClick={() => set({ override: true })} style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 9, padding: "7px 13px", fontSize: 13, fontWeight: 600, cursor: "pointer", color: "var(--ink-2)", fontFamily: "var(--font-ui)" }}>Generate anyway</button>
          </div>
        </Card>
      )}

      {gen === "idle" ? (
        <Card className="ups-rise" style={{ textAlign: "center", padding: "44px 28px" }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--accent-soft)", display: "grid", placeItems: "center", margin: "0 auto 16px", color: "var(--accent)" }}>
            <Icon name="spark" size={26} />
          </div>
          <div style={{ fontFamily: "var(--font-disp)", fontWeight: 650, fontSize: 19, color: "var(--ink)" }}>Write my proposal</div>
          <div style={{ fontSize: 14, color: "var(--muted)", margin: "8px auto 22px", maxWidth: 420, lineHeight: 1.55 }}>
            Drafts a proposal using a small, relevant slice of your dossier — grounded in {DATA.proofPoints} verified proof points.
          </div>
          <Btn kind="primary" size="lg" onClick={generate} disabled={blocked} icon="bolt">Generate proposal</Btn>
        </Card>
      ) : (
        <div className="ups-rise">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, flexWrap: "wrap", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <Chip tone="ok" icon="shield">Grounded in your evidence</Chip>
              {gen === "writing" && <span style={{ fontSize: 13, color: "var(--muted)", display: "inline-flex", gap: 7, alignItems: "center" }}><Spinner size={14} color="var(--accent)" />Writing…</span>}
            </div>
            {gen === "done" && <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--faint)" }}>{words} words</span>}
          </div>

          <div style={{ position: "relative", borderRadius: 16, border: "1px solid var(--line)", background: "var(--surface)", boxShadow: "var(--shadow-md)", overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "12px 18px", borderBottom: "1px solid var(--line-2)", background: "var(--surface-2)" }}>
              <Icon name="doc" size={15} style={{ color: "var(--faint)" }} />
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--muted)", letterSpacing: ".04em" }}>upwork_proposal.txt</span>
            </div>
            <div style={{ padding: "22px 24px", fontSize: 14.5, lineHeight: 1.68, color: "var(--ink-2)", whiteSpace: "pre-wrap", minHeight: 280, fontFamily: "var(--font-ui)" }}>
              {typed}{gen === "writing" && <span className="ups-caret" />}
            </div>
          </div>

          {gen === "done" && (
            <div className="ups-rise" style={{ marginTop: 16 }}>
              <div style={{ display: "flex", gap: 11, marginBottom: 18 }}>
                <CopyBtn text={full} />
                <Btn kind="ghost" icon="download">Download .txt</Btn>
                <Btn kind="quiet" icon="refresh" onClick={() => set({ genState: "idle", override: st.override })}>Regenerate</Btn>
              </div>
              <SectionLabel icon="quote">Pulled from these proof points</SectionLabel>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {["FinTech churn dashboard · −18% churn", "Looker + SQL cohort models", "Series B SaaS partnership", "Paid scoping methodology"].map((c) => (
                  <Chip key={c} tone="accent" icon="check">{c}</Chip>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CopyBtn({ text }) {
  const [done, setDone] = useState(false);
  const copy = () => {
    try { navigator.clipboard.writeText(text); } catch (e) {}
    setDone(true); setTimeout(() => setDone(false), 1800);
  };
  return <Btn kind={done ? "soft" : "primary"} icon={done ? "check" : "copy"} onClick={copy}>{done ? "Copied to clipboard" : "Copy proposal"}</Btn>;
}

Object.assign(window, { ScoreRing, VerdictHero, AnalysisScreen, ProposalScreen, PointList, CopyBtn });
