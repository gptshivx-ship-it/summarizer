"use client";
import { useState } from "react";

export default function Home() {
  const [text, setText] = useState("");
  const [length, setLength] = useState("medium");
  const [format, setFormat] = useState("prose");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [inputLen, setInputLen] = useState(0);

  async function handleSummarize() {
    if (!text || text.length < 50) { setError("Please enter at least 50 characters."); return; }
    setLoading(true); setError(""); setResult("");
    try {
      const res = await fetch("/api/summarize", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, length, format }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message || data.error); return; }
      setResult(data.summary);
      setRemaining(data.remaining);
      setInputLen(data.inputLength);
    } catch { setError("Something went wrong."); }
    finally { setLoading(false); }
  }

  return (
    <main className="min-h-screen">
      <section className="max-w-4xl mx-auto px-4 pt-16 pb-8 text-center">
        <div className="inline-block mb-4 px-4 py-1.5 rounded-full text-sm"
          style={{ background: "rgba(20,184,166,0.15)", color: "#5eead4", border: "1px solid rgba(20,184,166,0.3)" }}>
          Free — 10 summaries/day
        </div>
        <h1 className="text-4xl md:text-6xl font-bold mb-4 leading-tight">
          Summarize <span className="gradient-text">Anything</span> Instantly
        </h1>
        <p className="text-lg md:text-xl mb-8" style={{ color: "var(--muted)" }}>
          Paste any text, article, or document. Get an AI summary with key takeaways in seconds.
        </p>
      </section>

      <section className="max-w-2xl mx-auto px-4 pb-8">
        <div className="card p-6 md:p-8 space-y-4">
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-medium" style={{ color: "var(--muted)" }}>Paste your text *</label>
              <span className="text-xs" style={{ color: "var(--muted)" }}>{text.length.toLocaleString()} chars</span>
            </div>
            <textarea rows={8} placeholder="Paste an article, essay, report, meeting notes, or any text you want to summarize..."
              value={text} onChange={(e) => setText(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--muted)" }}>Summary Length</label>
              <div className="flex gap-2">
                {[["short","TL;DR"],["medium","Medium"],["detailed","Detailed"]].map(([v,l]) => (
                  <button key={v} onClick={() => setLength(v)}
                    className="flex-1 py-2 rounded-lg text-sm transition-all"
                    style={{
                      background: length === v ? "rgba(20,184,166,0.2)" : "transparent",
                      border: `1px solid ${length === v ? "rgba(45,212,191,0.4)" : "var(--border)"}`,
                      color: length === v ? "#5eead4" : "var(--muted)",
                    }}>{l}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--muted)" }}>Format</label>
              <div className="flex gap-2">
                {[["prose","Paragraphs"],["bullets","Bullets"]].map(([v,l]) => (
                  <button key={v} onClick={() => setFormat(v)}
                    className="flex-1 py-2 rounded-lg text-sm transition-all"
                    style={{
                      background: format === v ? "rgba(20,184,166,0.2)" : "transparent",
                      border: `1px solid ${format === v ? "rgba(45,212,191,0.4)" : "var(--border)"}`,
                      color: format === v ? "#5eead4" : "var(--muted)",
                    }}>{l}</button>
                ))}
              </div>
            </div>
          </div>
          <button onClick={handleSummarize} disabled={loading || text.length < 50} className="btn-primary w-full text-center text-lg">
            {loading ? <span>Summarizing<span className="loading-dots"></span></span> : "Summarize"}
          </button>
          {remaining !== null && <p className="text-center text-sm" style={{ color: "var(--muted)" }}>{remaining} free summaries remaining today</p>}
        </div>
      </section>

      {error && (
        <section className="max-w-2xl mx-auto px-4 pb-4">
          <div className="rounded-lg p-4" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>
            <p className="text-red-400">{error}</p>
          </div>
        </section>
      )}

      {result && (
        <section className="max-w-3xl mx-auto px-4 pb-12 fade-in">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold">Summary</h2>
              <p className="text-xs" style={{ color: "var(--muted)" }}>Summarized {inputLen.toLocaleString()} characters</p>
            </div>
            <button onClick={() => { navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
              className="copy-btn" style={{ position: "static" }}>{copied ? "Copied!" : "Copy"}</button>
          </div>
          <div className="result-card">
            <div className="text-sm leading-relaxed whitespace-pre-wrap">{result}</div>
          </div>
        </section>
      )}

      <section className="max-w-4xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Why <span className="gradient-text">SummarizeIt</span>?</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { title: "Any Text, Any Length", desc: "Articles, reports, essays, meeting notes — paste up to 15,000 characters.", icon: "📄" },
            { title: "Key Takeaways", desc: "Don't just get a summary — get the 5-7 most important points extracted.", icon: "🎯" },
            { title: "Multiple Formats", desc: "Choose TL;DR, medium, or detailed. Get prose or bullet points.", icon: "⚡" },
          ].map((f) => (
            <div key={f.title} className="card p-6 text-center">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold mb-2">{f.title}</h3>
              <p className="text-sm" style={{ color: "var(--muted)" }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="max-w-4xl mx-auto px-4 py-8 text-center text-sm" style={{ color: "var(--muted)", borderTop: "1px solid var(--border)" }}>
        <p>SummarizeIt &mdash; AI text summarizer. Free, fast, no signup.</p>
      </footer>
    </main>
  );
}
