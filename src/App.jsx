import { useState } from "react";

const TONES = [
  { id: "professional", label: "Professional", desc: "Formal & polished" },
  { id: "confident",    label: "Confident",    desc: "Bold & assertive"  },
  { id: "enthusiastic", label: "Enthusiastic", desc: "Warm & energetic"  },
  { id: "concise",      label: "Concise",      desc: "Brief & punchy"    },
];

const LENGTHS = [
  { id: "short",  label: "Short",  desc: "~150 words" },
  { id: "medium", label: "Medium", desc: "~250 words" },
  { id: "long",   label: "Long",   desc: "~350 words" },
];

const FIELD = ({ label, required, children, hint }) => (
  <div style={{ marginBottom: 18 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
      <label style={{ fontSize: 11, fontWeight: 800, color: "#4a5568", letterSpacing: "1.5px", textTransform: "uppercase" }}>
        {label}
      </label>
      {required && <span style={{ fontSize: 10, color: "#6366f1", fontWeight: 700 }}>*</span>}
      {hint && <span style={{ fontSize: 10, color: "#94a3b8", marginLeft: "auto" }}>{hint}</span>}
    </div>
    {children}
  </div>
);

const inputStyle = (focused) => ({
  width: "100%", padding: "10px 14px", borderRadius: 10,
  border: `1.5px solid ${focused ? "#6366f160" : "#e2e8f0"}`,
  background: focused ? "#fafbff" : "#f8fafc",
  color: "#1a2540", fontSize: 13, fontWeight: 500,
  outline: "none", transition: "all 0.2s", fontFamily: "inherit",
  boxShadow: focused ? "0 0 0 3px #6366f110" : "none",
});

function InputField({ value, onChange, placeholder, multiline, rows = 3 }) {
  const [focused, setFocused] = useState(false);
  const props = {
    value, onChange: e => onChange(e.target.value),
    placeholder, onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
    style: { ...inputStyle(focused), resize: multiline ? "vertical" : "none", lineHeight: 1.6 },
  };
  return multiline ? <textarea rows={rows} {...props} /> : <input {...props} />;
}

export default function CoverLetterGenerator() {
  const [form, setForm] = useState({
    name: "", email: "", phone: "",
    jobTitle: "", company: "", jobDesc: "",
    experience: "", skills: "", achievement: "",
    tone: "professional", length: "medium",
  });
  const [letter, setLetter]   = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const [copied, setCopied]   = useState(false);
  const [step, setStep]       = useState(1); // 1=info, 2=job, 3=background

  const set = (key) => (val) => setForm(f => ({ ...f, [key]: val }));

  const canGenerate = form.name && form.jobTitle && form.company && form.experience;

  const generate = async () => {
    if (!canGenerate) return;
    setLoading(true);
    setError("");
    setLetter("");

    const prompt = `Write a ${form.length} ${form.tone} cover letter for the following:

Applicant: ${form.name}${form.email ? ` (${form.email})` : ""}${form.phone ? ` | ${form.phone}` : ""}
Applying for: ${form.jobTitle} at ${form.company}
${form.jobDesc ? `Job Description: ${form.jobDesc}` : ""}
Experience: ${form.experience}
${form.skills ? `Key Skills: ${form.skills}` : ""}
${form.achievement ? `Top Achievement: ${form.achievement}` : ""}

Tone: ${form.tone}
Length: ${form.length} (~${form.length === "short" ? 150 : form.length === "medium" ? 250 : 350} words)

Write ONLY the cover letter text. Start with "Dear Hiring Manager," and end with a professional sign-off using the applicant's name. No commentary or explanation outside the letter itself.`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      const text = data.content?.map(b => b.text || "").join("") || "";
      if (!text) throw new Error("No response from AI");
      setLetter(text);
    } catch (e) {
      setError("Something went wrong generating your letter. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copy = () => {
    navigator.clipboard.writeText(letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const STEPS = [
    { n: 1, label: "Your Info" },
    { n: 2, label: "Job Details" },
    { n: 3, label: "Background" },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,600;0,700;0,900;1,400;1,600&family=DM+Sans:wght@400;500;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { margin: 0; background: #f0f2ff; }
        button, input, textarea, select { font-family: inherit; }
        textarea { resize: vertical; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 2px; }
        textarea::placeholder, input::placeholder { color: #c4cfde; }
        @keyframes fadeUp   { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shimmer  { 0%{opacity:0.5} 50%{opacity:1} 100%{opacity:0.5} }
        @keyframes typeIn   { from{opacity:0} to{opacity:1} }
        .fade-up  { animation: fadeUp 0.35s ease forwards; }
        .shimmer  { animation: shimmer 1.5s ease infinite; }
        .letter-text { animation: fadeUp 0.4s ease forwards; }
      `}</style>

      <div style={{ minHeight: "100vh", background: "#f0f2ff", fontFamily: "'DM Sans', sans-serif" }}>

        {/* ── Nav ── */}
        <nav style={{ background: "#fff", borderBottom: "1px solid #e8edf8", padding: "0 32px", height: 58, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 1px 0 #e8edf8" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 30, height: 30, borderRadius: 9, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>✉️</div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#1a2540", letterSpacing: "-0.4px", fontFamily: "'Fraunces', serif" }}>LetterCraft</div>
              <div style={{ fontSize: 9, color: "#94a3b8", letterSpacing: "2px", textTransform: "uppercase", marginTop: -1 }}>AI Cover Letter Generator</div>
            </div>
            <span style={{ fontSize: 10, color: "#6366f1", background: "#6366f112", border: "1px solid #6366f125", padding: "2px 8px", borderRadius: 20, fontWeight: 700, letterSpacing: "1px", marginLeft: 4 }}>DAY 08</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 6px #22c55e" }} />
            <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>Powered by Claude AI</span>
          </div>
        </nav>

        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "36px 24px", display: "grid", gridTemplateColumns: "440px 1fr", gap: 24, alignItems: "start" }}>

          {/* ── Left Panel: Form ── */}
          <div style={{ background: "#fff", borderRadius: 24, border: "1px solid #e8edf8", overflow: "hidden", boxShadow: "0 4px 24px rgba(99,102,241,0.06)" }}>

            {/* Step tabs */}
            <div style={{ display: "flex", borderBottom: "1px solid #f0f2ff", padding: "0 6px" }}>
              {STEPS.map(s => (
                <button key={s.n} onClick={() => setStep(s.n)} style={{
                  flex: 1, padding: "14px 8px", border: "none", background: "transparent",
                  fontSize: 12, fontWeight: step === s.n ? 800 : 500,
                  color: step === s.n ? "#6366f1" : "#94a3b8",
                  borderBottom: `2px solid ${step === s.n ? "#6366f1" : "transparent"}`,
                  cursor: "pointer", transition: "all 0.2s", letterSpacing: "0.2px",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                }}>
                  <div style={{ width: 18, height: 18, borderRadius: "50%", background: step === s.n ? "#6366f1" : step > s.n ? "#22c55e" : "#f0f2ff", color: step === s.n ? "#fff" : step > s.n ? "#fff" : "#94a3b8", fontSize: 10, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}>
                    {step > s.n ? "✓" : s.n}
                  </div>
                  {s.label}
                </button>
              ))}
            </div>

            <div style={{ padding: "24px 24px 0" }}>

              {/* Step 1: Your Info */}
              {step === 1 && (
                <div className="fade-up">
                  <div style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color: "#1a2540", fontFamily: "'Fraunces', serif", marginBottom: 4 }}>Your Information</div>
                    <div style={{ fontSize: 13, color: "#94a3b8" }}>Tell us about yourself</div>
                  </div>
                  <FIELD label="Full Name" required>
                    <InputField value={form.name} onChange={set("name")} placeholder="e.g. Alex Johnson" />
                  </FIELD>
                  <FIELD label="Email">
                    <InputField value={form.email} onChange={set("email")} placeholder="alex@email.com" />
                  </FIELD>
                  <FIELD label="Phone">
                    <InputField value={form.phone} onChange={set("phone")} placeholder="+1 (555) 000-0000" />
                  </FIELD>
                </div>
              )}

              {/* Step 2: Job Details */}
              {step === 2 && (
                <div className="fade-up">
                  <div style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color: "#1a2540", fontFamily: "'Fraunces', serif", marginBottom: 4 }}>Job Details</div>
                    <div style={{ fontSize: 13, color: "#94a3b8" }}>What role are you applying for?</div>
                  </div>
                  <FIELD label="Job Title" required>
                    <InputField value={form.jobTitle} onChange={set("jobTitle")} placeholder="e.g. Senior Product Designer" />
                  </FIELD>
                  <FIELD label="Company Name" required>
                    <InputField value={form.company} onChange={set("company")} placeholder="e.g. Stripe" />
                  </FIELD>
                  <FIELD label="Job Description" hint="optional but recommended">
                    <InputField value={form.jobDesc} onChange={set("jobDesc")} placeholder="Paste key requirements or responsibilities..." multiline rows={4} />
                  </FIELD>
                </div>
              )}

              {/* Step 3: Background */}
              {step === 3 && (
                <div className="fade-up">
                  <div style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color: "#1a2540", fontFamily: "'Fraunces', serif", marginBottom: 4 }}>Your Background</div>
                    <div style={{ fontSize: 13, color: "#94a3b8" }}>Help the AI write your best letter</div>
                  </div>
                  <FIELD label="Experience Summary" required>
                    <InputField value={form.experience} onChange={set("experience")} placeholder="e.g. 5 years in product design at B2B SaaS companies, led design systems..." multiline rows={3} />
                  </FIELD>
                  <FIELD label="Key Skills" hint="optional">
                    <InputField value={form.skills} onChange={set("skills")} placeholder="e.g. Figma, user research, cross-functional collaboration..." />
                  </FIELD>
                  <FIELD label="Top Achievement" hint="optional">
                    <InputField value={form.achievement} onChange={set("achievement")} placeholder="e.g. Redesigned onboarding, increased activation by 34%..." multiline rows={2} />
                  </FIELD>
                </div>
              )}
            </div>

            {/* Tone & Length + Generate */}
            <div style={{ padding: "20px 24px 24px" }}>

              {/* Tone */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: "#4a5568", letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: 8 }}>Tone</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                  {TONES.map(t => (
                    <button key={t.id} onClick={() => set("tone")(t.id)} style={{
                      padding: "8px 10px", borderRadius: 10, cursor: "pointer", transition: "all 0.15s", textAlign: "left",
                      border: `1.5px solid ${form.tone === t.id ? "#6366f1" : "#e8edf8"}`,
                      background: form.tone === t.id ? "#6366f108" : "#f8fafc",
                    }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: form.tone === t.id ? "#6366f1" : "#374151" }}>{t.label}</div>
                      <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 1 }}>{t.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Length */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: "#4a5568", letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: 8 }}>Length</div>
                <div style={{ display: "flex", gap: 6 }}>
                  {LENGTHS.map(l => (
                    <button key={l.id} onClick={() => set("length")(l.id)} style={{
                      flex: 1, padding: "8px 6px", borderRadius: 10, cursor: "pointer", transition: "all 0.15s", textAlign: "center",
                      border: `1.5px solid ${form.length === l.id ? "#6366f1" : "#e8edf8"}`,
                      background: form.length === l.id ? "#6366f108" : "#f8fafc",
                    }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: form.length === l.id ? "#6366f1" : "#374151" }}>{l.label}</div>
                      <div style={{ fontSize: 10, color: "#94a3b8" }}>{l.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step nav + Generate */}
              <div style={{ display: "flex", gap: 8 }}>
                {step > 1 && (
                  <button onClick={() => setStep(s => s - 1)} style={{ padding: "12px 18px", borderRadius: 12, border: "1px solid #e8edf8", background: "#f8fafc", color: "#64748b", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>← Back</button>
                )}
                {step < 3 ? (
                  <button onClick={() => setStep(s => s + 1)} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "none", background: "#6366f1", color: "#fff", fontSize: 13, fontWeight: 800, cursor: "pointer", transition: "all 0.2s", boxShadow: "0 4px 14px #6366f140" }}
                    onMouseEnter={e => e.currentTarget.style.transform = "translateY(-1px)"}
                    onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
                  >Next →</button>
                ) : (
                  <button onClick={generate} disabled={!canGenerate || loading} style={{
                    flex: 1, padding: "12px", borderRadius: 12, border: "none",
                    background: canGenerate ? "linear-gradient(135deg, #6366f1, #8b5cf6)" : "#e8edf8",
                    color: canGenerate ? "#fff" : "#94a3b8",
                    fontSize: 13, fontWeight: 800, cursor: canGenerate ? "pointer" : "not-allowed",
                    transition: "all 0.2s", boxShadow: canGenerate ? "0 4px 20px #6366f140" : "none",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  }}
                    onMouseEnter={e => { if(canGenerate) e.currentTarget.style.transform = "translateY(-1px)"; }}
                    onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
                  >
                    {loading ? (
                      <><span className="shimmer">✨</span> Writing your letter...</>
                    ) : (
                      <>✨ Generate with AI</>
                    )}
                  </button>
                )}
              </div>

              {error && (
                <div style={{ marginTop: 10, padding: "10px 14px", borderRadius: 10, background: "#fef2f2", border: "1px solid #fecaca", color: "#ef4444", fontSize: 12, fontWeight: 500 }}>
                  {error}
                </div>
              )}
            </div>
          </div>

          {/* ── Right Panel: Preview ── */}
          <div style={{ background: "#fff", borderRadius: 24, border: "1px solid #e8edf8", overflow: "hidden", boxShadow: "0 4px 24px rgba(99,102,241,0.06)", minHeight: 520 }}>

            {/* Header */}
            <div style={{ padding: "18px 24px", borderBottom: "1px solid #f0f2ff", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#ff5f57" }} />
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#febc2e" }} />
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#28c840" }} />
                <span style={{ marginLeft: 8, fontSize: 12, color: "#94a3b8", fontFamily: "monospace" }}>
                  cover-letter.txt
                </span>
              </div>
              {letter && (
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={copy} style={{
                    padding: "6px 16px", borderRadius: 8, border: "1px solid #e8edf8",
                    background: copied ? "#22c55e" : "#f8fafc",
                    color: copied ? "#fff" : "#64748b",
                    fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all 0.2s",
                    display: "flex", alignItems: "center", gap: 6,
                  }}>
                    {copied ? "✓ Copied!" : "Copy"}
                  </button>
                </div>
              )}
            </div>

            {/* Content */}
            <div style={{ padding: "32px 36px", minHeight: 460 }}>
              {!letter && !loading && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 400, textAlign: "center", color: "#c4cfde" }}>
                  <div style={{ fontSize: 52, marginBottom: 16 }}>✉️</div>
                  <div style={{ fontSize: 17, fontWeight: 700, fontFamily: "'Fraunces', serif", color: "#c4cfde", marginBottom: 8 }}>Your letter will appear here</div>
                  <div style={{ fontSize: 13, color: "#d4dae8", maxWidth: 280 }}>Fill in your details and hit Generate. Claude AI will write a personalized cover letter in seconds.</div>
                  {/* Preview of what will be filled */}
                  {(form.name || form.jobTitle || form.company) && (
                    <div style={{ marginTop: 24, padding: "14px 20px", borderRadius: 14, background: "#f8f9ff", border: "1px solid #e8edf8", textAlign: "left", width: "100%", maxWidth: 340 }}>
                      <div style={{ fontSize: 11, color: "#6366f1", fontWeight: 700, marginBottom: 8, letterSpacing: "1px", textTransform: "uppercase" }}>Ready to generate</div>
                      {form.name     && <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>👤 {form.name}</div>}
                      {form.jobTitle && <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>💼 {form.jobTitle}</div>}
                      {form.company  && <div style={{ fontSize: 12, color: "#64748b" }}>🏢 {form.company}</div>}
                    </div>
                  )}
                </div>
              )}

              {loading && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 400, gap: 16 }}>
                  <div style={{ fontSize: 40 }} className="shimmer">✨</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#6366f1", fontFamily: "'Fraunces', serif" }}>Claude is writing your letter...</div>
                  <div style={{ fontSize: 12, color: "#94a3b8" }}>Crafting the perfect words for {form.company}</div>
                  <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                    {[0,1,2].map(i => (
                      <div key={i} className="shimmer" style={{ width: 8, height: 8, borderRadius: "50%", background: "#6366f1", animationDelay: `${i * 0.2}s` }} />
                    ))}
                  </div>
                </div>
              )}

              {letter && !loading && (
                <div className="letter-text">
                  {/* Letter header */}
                  {(form.name || form.email) && (
                    <div style={{ marginBottom: 28, paddingBottom: 20, borderBottom: "1px solid #f0f2ff" }}>
                      {form.name  && <div style={{ fontSize: 16, fontWeight: 800, color: "#1a2540", fontFamily: "'Fraunces', serif" }}>{form.name}</div>}
                      {form.email && <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{form.email}</div>}
                      {form.phone && <div style={{ fontSize: 12, color: "#64748b" }}>{form.phone}</div>}
                    </div>
                  )}

                  {/* Letter body */}
                  <div style={{ fontSize: 14, color: "#374151", lineHeight: 1.9, whiteSpace: "pre-wrap", fontFamily: "'Fraunces', serif", fontWeight: 400 }}>
                    {letter}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div style={{ textAlign: "center", paddingBottom: 40, fontSize: 11, color: "#c4cfde", letterSpacing: "2px", textTransform: "uppercase" }}>
          LetterCraft · Day 08 of 30 · #VibeCoding
        </div>
      </div>
    </>
  );
}