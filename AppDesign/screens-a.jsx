/* screens-a.jsx — Setup, Dossier, Job Screenshot */

/* shared screen header */
function ScreenHeader({ step, title, subtitle, right }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 20, marginBottom: 26 }}>
      <div>
        <div className="ups-rise" style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 11 }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, fontWeight: 600, letterSpacing: ".14em", color: "var(--accent)", textTransform: "uppercase" }}>{step}</span>
          <span style={{ width: 26, height: 1, background: "var(--line)" }} />
        </div>
        <h1 className="ups-rise" style={{ margin: 0, fontFamily: "var(--font-disp)", fontSize: "calc(31px*var(--u))", fontWeight: 600, letterSpacing: "-.02em", color: "var(--ink)", lineHeight: 1.08 }}>{title}</h1>
        {subtitle && <p className="ups-rise" style={{ margin: "11px 0 0", fontSize: 15, color: "var(--muted)", maxWidth: 560, lineHeight: 1.5 }}>{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

/* ════════════════════════ SETUP ════════════════════════ */
function SetupScreen({ st, set, onAdvance }) {
  const provider = st.provider;
  const apiState = st.apiState;
  const ready = apiState === "ready";

  const runCheck = () => {
    if (!st.apiKey || apiState === "checking") return;
    set({ apiState: "checking" });
    setTimeout(() => set({ apiState: "ready" }), 1700);
  };

  return (
    <div>
      <ScreenHeader step="Step 01 · Setup" title="Connect your AI service"
        subtitle="Pick a provider and paste your key. Everything runs on your machine — your files never leave your computer." />

      <div className="ups-rise" style={{ marginBottom: 22 }}>
        <SectionLabel icon="spark">Choose a provider</SectionLabel>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
          {DATA.providers.map((p) => {
            const sel = provider === p.id;
            return (
              <div key={p.id} onClick={() => set({ provider: p.id, apiState: "idle" })}
                style={{
                  display: "flex", alignItems: "center", gap: 13, padding: "15px 16px", borderRadius: 14, cursor: "pointer",
                  background: sel ? "var(--accent-soft)" : "var(--surface)",
                  border: `1.5px solid ${sel ? "var(--accent)" : "var(--line)"}`,
                  boxShadow: sel ? "0 4px 16px rgba(var(--accent-glow),.16)" : "var(--shadow-sm)",
                  transition: "all .18s cubic-bezier(.2,.7,.3,1)", position: "relative",
                }}>
                <div style={{ width: 40, height: 40, borderRadius: 11, background: "var(--surface-2)", border: "1px solid var(--line)", display: "grid", placeItems: "center", flexShrink: 0 }}>
                  <ProviderMark id={p.id} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 650, fontSize: 15, color: "var(--ink)" }}>{p.name}</div>
                  <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 2 }}>{p.note}</div>
                </div>
                <div style={{
                  width: 19, height: 19, borderRadius: 999, flexShrink: 0,
                  border: `1.5px solid ${sel ? "var(--accent)" : "var(--line)"}`,
                  background: sel ? "var(--accent)" : "transparent", display: "grid", placeItems: "center",
                  color: "#fff", transition: "all .18s",
                }}>{sel && <Icon name="check" size={12} stroke={2.4} />}</div>
              </div>
            );
          })}
        </div>
      </div>

      <Card className="ups-rise" style={{ marginBottom: 18 }}>
        <SectionLabel icon="lock">Configure {DATA.providers.find((p) => p.id === provider)?.name}</SectionLabel>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <Field label="Model" hint="Suggested for this provider" mono>
            <TextInput value={DATA.models[provider]} mono onChange={() => {}} />
          </Field>
          <Field label="API key" hint="Stored locally in your .env — never logged">
            <TextInput value={st.apiKey} onChange={(v) => set({ apiKey: v, apiState: "idle" })} placeholder="sk-••••••••••••••••" type="password" icon="lock" mono />
          </Field>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 4, flexWrap: "wrap" }}>
          <Btn kind={ready ? "soft" : "primary"} onClick={runCheck} disabled={!st.apiKey || apiState === "checking"}
            icon={apiState === "checking" ? undefined : ready ? "check" : "bolt"}>
            {apiState === "checking" ? <><Spinner size={16} />Checking…</> : ready ? "Connected" : "Run API check"}
          </Btn>
          <div style={{ display: "flex", alignItems: "center", gap: 8, transition: "opacity .3s", opacity: apiState === "idle" ? 0 : 1 }}>
            {apiState === "checking" && <span style={{ fontSize: 13.5, color: "var(--muted)" }}>Reaching your AI service…</span>}
            {ready && <Chip tone="ok" icon="check">AI service is ready</Chip>}
          </div>
        </div>
      </Card>

      <div className="ups-rise" style={{
        display: "flex", alignItems: "center", gap: 11, padding: "13px 16px", borderRadius: 13,
        background: "var(--surface-2)", border: "1px solid var(--line-2)", marginBottom: 26,
      }}>
        <div style={{ color: "var(--accent)" }}><Icon name="shield" size={18} /></div>
        <span style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.45 }}>
          <b style={{ color: "var(--ink-2)" }}>Private by design.</b> Files are processed on your computer. Only a small slice of extracted text is ever sent to the AI.
        </span>
      </div>

      <FlowFooter ready={ready} hint="Run the API check to continue" label="Continue to Dossier" onAdvance={onAdvance} />
    </div>
  );
}

/* ════════════════════════ DOSSIER ════════════════════════ */
function DossierScreen({ st, set, onAdvance }) {
  const scan = st.scanState; // idle | scanning | done
  const stages = ["Reading your files", "Extracting proof points", "Indexing evidence"];
  const proof = useCountUp(DATA.proofPoints, scan === "done");

  const runScan = () => {
    if (scan === "scanning") return;
    set({ scanState: "scanning", scanStage: 0 });
    let i = 0;
    const adv = () => {
      i += 1;
      if (i < stages.length) { set({ scanStage: i }); setTimeout(adv, 760); }
      else setTimeout(() => set({ scanState: "done", scanStage: stages.length }), 760);
    };
    setTimeout(adv, 760);
  };

  return (
    <div>
      <ScreenHeader step="Step 02 · Dossier" title="Point to your work files"
        subtitle="Résumé, case studies, portfolio, testimonials — your real evidence. The app reads them locally to ground every proposal in fact." />

      <Card className="ups-rise" style={{ marginBottom: 18 }}>
        <SectionLabel icon="folder">Dossier folder</SectionLabel>
        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ flex: 1 }}>
            <TextInput value={st.folder} onChange={(v) => set({ folder: v })} placeholder="/Users/alex/upwork/profile-evidence" icon="folder" mono />
          </div>
          <Btn kind="ghost" icon="folder">Browse</Btn>
        </div>
        <div style={{ fontSize: 12, color: "var(--faint)", marginTop: 9, fontFamily: "var(--font-mono)" }}>Original files never leave your machine.</div>
      </Card>

      <Card className="ups-rise" style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <SectionLabel icon="doc" style={{ marginBottom: 0 }}>Detected files</SectionLabel>
          <Chip tone="neutral">{DATA.dossierFiles.length} files</Chip>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {DATA.dossierFiles.map((f, i) => {
            const indexed = scan !== "idle" && (scan === "done" || i <= st.scanStage);
            return (
              <div key={f.name} style={{
                display: "flex", alignItems: "center", gap: 12, padding: "11px 12px", borderRadius: 11,
                background: indexed ? "var(--surface-2)" : "transparent", transition: "background .3s",
              }}>
                <div style={{ width: 32, height: 32, borderRadius: 9, background: "var(--surface-3)", display: "grid", placeItems: "center", color: "var(--muted)", flexShrink: 0 }}>
                  <Icon name={f.icon} size={16} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 550, color: "var(--ink)", fontFamily: "var(--font-mono)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.name}</div>
                </div>
                <Chip tone="neutral">{f.type}</Chip>
                <span style={{ fontSize: 12, color: "var(--faint)", fontFamily: "var(--font-mono)", width: 56, textAlign: "right" }}>{f.size}</span>
                <div style={{ width: 18, color: "var(--ok)", opacity: indexed ? 1 : 0, transition: "opacity .3s" }}>
                  <Icon name="check" size={16} stroke={2.2} />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* scan progress / result */}
      {scan !== "idle" && (
        <Card className="ups-rise" style={{ marginBottom: 18, borderColor: "var(--accent-line)", background: "var(--surface)" }}>
          {scan === "done" ? (
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ position: "relative", width: 64, height: 64, borderRadius: 18, background: "var(--accent-soft)", display: "grid", placeItems: "center", flexShrink: 0 }}>
                <span style={{ fontFamily: "var(--font-disp)", fontWeight: 700, fontSize: 26, color: "var(--accent)", lineHeight: 1 }}>{proof}</span>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 650, fontSize: 16, color: "var(--ink)" }}>Evidence index ready</div>
                <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 3 }}>{proof} proof points extracted from your dossier. These ground your fit score and proposal.</div>
              </div>
              <Chip tone="ok" icon="check">Ready</Chip>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
              {stages.map((s, i) => {
                const done = i < st.scanStage, active = i === st.scanStage;
                return (
                  <div key={s} style={{ display: "flex", alignItems: "center", gap: 12, opacity: done || active ? 1 : 0.4, transition: "opacity .3s" }}>
                    <div style={{ width: 22, height: 22, display: "grid", placeItems: "center", color: done ? "var(--ok)" : "var(--accent)" }}>
                      {done ? <Icon name="check" size={16} stroke={2.2} /> : active ? <Spinner size={16} color="var(--accent)" /> : <Icon name="dot" size={8} style={{ color: "var(--faint)" }} />}
                    </div>
                    <span style={{ fontSize: 14, fontWeight: 550, color: done || active ? "var(--ink-2)" : "var(--faint)" }}>{s}{active ? "…" : ""}</span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {scan === "done"
        ? <FlowFooter ready label="Continue to Job Screenshot" onAdvance={onAdvance} />
        : <div className="ups-rise" style={{ display: "flex", justifyContent: "flex-end" }}>
            <Btn kind="primary" size="lg" onClick={runScan} disabled={!st.folder || scan === "scanning"} icon={scan === "scanning" ? undefined : "spark"}>
              {scan === "scanning" ? <><Spinner size={18} />Preparing evidence…</> : "Build evidence index"}
            </Btn>
          </div>}
    </div>
  );
}

/* ════════════════════════ JOB SCREENSHOT ════════════════════════ */
function ScreenshotScreen({ st, set, onAdvance }) {
  const has = st.hasShot;
  const read = st.readState; // idle | reading | done

  const runRead = () => {
    if (read === "reading") return;
    set({ readState: "reading" });
    setTimeout(() => { set({ readState: "done" }); setTimeout(onAdvance, 650); }, 1900);
  };

  return (
    <div>
      <ScreenHeader step="Step 03 · Job Screenshot" title="Add the job post"
        subtitle="Paste or drop a screenshot of the Upwork job. The app reads the details for you — no manual typing." />

      {!has ? (
        <div className="ups-rise" onClick={() => set({ hasShot: true })}
          style={{
            border: "1.5px dashed var(--line)", borderRadius: 18, padding: "52px 24px", textAlign: "center",
            background: "var(--surface-2)", cursor: "pointer", transition: "all .2s", marginBottom: 24,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.background = "var(--accent-soft)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--line)"; e.currentTarget.style.background = "var(--surface-2)"; }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--surface)", border: "1px solid var(--line)", display: "grid", placeItems: "center", margin: "0 auto 16px", color: "var(--accent)", boxShadow: "var(--shadow-sm)" }}>
            <Icon name="image" size={26} />
          </div>
          <div style={{ fontWeight: 650, fontSize: 16, color: "var(--ink)" }}>Drop a screenshot, or paste from clipboard</div>
          <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 6 }}>PNG or JPG · held in memory only, never saved to disk</div>
          <div style={{ marginTop: 18, display: "inline-flex" }}><Btn kind="ghost" icon="copy">Paste screenshot</Btn></div>
        </div>
      ) : (
        <div className="ups-rise" style={{ marginBottom: 22 }}>
          <SectionLabel icon="image">Captured screenshot</SectionLabel>
          <JobPostMock job={DATA.job} reading={read === "reading"} done={read === "done"} />
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14 }}>
            <button onClick={() => set({ hasShot: false, readState: "idle" })} style={{ background: "none", border: "none", color: "var(--muted)", fontSize: 13, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, fontFamily: "var(--font-ui)" }}>
              <Icon name="x" size={14} /> Replace screenshot
            </button>
            <span style={{ fontSize: 12.5, color: "var(--faint)" }}>Missing details are marked “Not visible” — the app never guesses.</span>
          </div>
        </div>
      )}

      {has && (read === "done"
        ? <FlowFooter ready label="Opening analysis…" onAdvance={onAdvance} />
        : <div className="ups-rise" style={{ display: "flex", justifyContent: "flex-end" }}>
            <Btn kind="primary" size="lg" onClick={runRead} disabled={read === "reading"} icon={read === "reading" ? undefined : "spark"} iconRight={read === "reading" ? undefined : "arrow"}>
              {read === "reading" ? <><Spinner size={18} />Reading & analyzing…</> : "Analyze opportunity"}
            </Btn>
          </div>)}
    </div>
  );
}

/* mock job post (brand-neutral, generic posting layout — not Upwork chrome) */
function JobPostMock({ job, reading, done }) {
  return (
    <div style={{ position: "relative", borderRadius: 16, overflow: "hidden", border: "1px solid var(--line)", boxShadow: "var(--shadow-md)" }}>
      {/* scan sweep */}
      {reading && <div className="ups-scan" style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none" }} />}
      <div style={{ background: "var(--surface)", padding: "22px 24px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
          <div style={{ fontFamily: "var(--font-disp)", fontSize: 18, fontWeight: 650, color: "var(--ink)", lineHeight: 1.25, maxWidth: 440 }}>{job.title}</div>
          {job.verified && <Chip tone="ok" icon="check">Payment verified</Chip>}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginTop: 14 }}>
          {[["coin", job.rate], ["clock", job.type], ["target", job.level]].map(([ic, tx]) => (
            <div key={tx} style={{ display: "flex", alignItems: "center", gap: 7, color: "var(--muted)", fontSize: 13 }}>
              <Icon name={ic} size={15} style={{ color: "var(--faint)" }} />{tx}
            </div>
          ))}
        </div>
        <p style={{ fontSize: 13.5, color: "var(--ink-2)", lineHeight: 1.6, margin: "16px 0" }}>{job.desc}</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 14 }}>
          {job.skills.map((s) => <Chip key={s} tone="neutral">{s}</Chip>)}
        </div>
        <div style={{ display: "flex", gap: 18, paddingTop: 13, borderTop: "1px solid var(--line-2)", fontSize: 12.5, color: "var(--faint)", fontFamily: "var(--font-mono)" }}>
          <span>Posted {job.posted}</span><span>·</span><span>{job.proposals} proposals</span>
        </div>
      </div>
      {done && (
        <div style={{ position: "absolute", top: 14, right: 14, zIndex: 4 }}>
          <Chip tone="accent" icon="check" solid>Details read</Chip>
        </div>
      )}
    </div>
  );
}

/* shared flow footer (continue button when a step is satisfied) */
function FlowFooter({ ready, label, hint, onAdvance }) {
  return (
    <div className="ups-rise" style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 14 }}>
      {!ready && hint && <span style={{ fontSize: 13, color: "var(--faint)" }}>{hint}</span>}
      <Btn kind="primary" size="lg" onClick={onAdvance} disabled={!ready} iconRight="arrow">{label}</Btn>
    </div>
  );
}

Object.assign(window, { ScreenHeader, SetupScreen, DossierScreen, ScreenshotScreen, JobPostMock, FlowFooter });
