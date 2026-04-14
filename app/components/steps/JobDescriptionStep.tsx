import { LocalStorage } from "@/app/lib/globals";
import { useEffect, useState } from "react";

export default function JobDescriptionStep() {
  const [input, setInput] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [jobDescriptionUrl, setJobDescriptionUrl] = useState<string | null>(
    null,
  );
  const [jobDescription, setJobDescription] = useState<string | null>(null);
  const [pasteInput, setPasteInput] = useState("");
  const [formatting, setFormatting] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [showModelMenu, setShowModelMenu] = useState(false);

  useEffect(() => {
    const url = localStorage.getItem(LocalStorage.jobDescriptionUrl);
    const text = localStorage.getItem(LocalStorage.jobDescription);
    if (text) {
      setJobDescription(text);
      if (url) setJobDescriptionUrl(url);
    }
  }, []);

  const handleDownload = async () => {
    setDownloading(true);
    setJobDescriptionUrl(null);
    setJobDescription(null);
    try {
      const res = await fetch("/api/job-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: input.trim() }),
      });

      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({}));
        localStorage.removeItem(LocalStorage.jobDescription);
        localStorage.removeItem(LocalStorage.jobDescriptionUrl);
        console.error(err.error ?? res.statusText);
        return;
      }

      const responseText = await res.text();
      localStorage.setItem(LocalStorage.jobDescriptionUrl, input.trim());
      localStorage.setItem(LocalStorage.jobDescription, responseText);
      setJobDescriptionUrl(input.trim());
      setJobDescription(responseText);
    } finally {
      setDownloading(false);
    }
  };

  const handleFormat = async () => {
    setFormatting(true);
    setJobDescriptionUrl(null);
    setJobDescription(null);
    try {
      const res = await fetch("/api/format-job-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: pasteInput.trim() }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        localStorage.removeItem(LocalStorage.jobDescription);
        localStorage.removeItem(LocalStorage.jobDescriptionUrl);
        console.error(err.error ?? res.statusText);
        return;
      }
      const responseText = await res.text();
      localStorage.setItem(LocalStorage.jobDescription, responseText);
      localStorage.removeItem(LocalStorage.jobDescriptionUrl);
      setJobDescription(responseText);
      setPasteInput("");
    } finally {
      setFormatting(false);
    }
  };

  const handleOptimize = async (
    model: "haiku" | "sonnet" | "opus" = "haiku",
  ) => {
    const masterData = localStorage.getItem(LocalStorage.masterData);
    if (!masterData || !jobDescription) return;

    setOptimizing(true);
    localStorage.removeItem(LocalStorage.optimizedData);
    let text = "";
    try {
      const res = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ masterData, jobDescription, model }),
      });
      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({}));
        console.error(err.error ?? res.statusText);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
      }
      if (text) {
        localStorage.setItem(LocalStorage.optimizedData, text);
        window.location.hash = "diff";
      }
    } finally {
      setOptimizing(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-6 py-10">
      <div className="grid grid-cols-2 gap-4">
        {/* Left: URL download */}
        <div className="flex flex-col gap-2">
          <input
            type="url"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && input.trim() && !downloading)
                handleDownload();
            }}
            placeholder="Paste job posting URL…"
            className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:border-zinc-400"
          />
          <button
            disabled={!input.trim() || downloading}
            onClick={handleDownload}
            className="w-full rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {downloading ? "Downloading…" : "Download"}
          </button>
        </div>

        {/* Right: paste + format */}
        <div className="flex flex-col gap-2">
          <textarea
            value={pasteInput}
            onChange={(e) => setPasteInput(e.target.value)}
            placeholder="Paste raw job description text here…"
            rows={3}
            className="w-full resize-none rounded-xl border border-zinc-200 px-3 py-2 font-mono text-sm leading-relaxed text-zinc-900 placeholder-zinc-400 outline-none focus:border-zinc-400"
          />
          <button
            disabled={!pasteInput.trim() || formatting}
            onClick={handleFormat}
            className="w-full rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {formatting ? "Formatting…" : "Format"}
          </button>
        </div>
      </div>

      {jobDescription && (
        <div className="overflow-hidden rounded-xl border border-zinc-200">
          <div className="border-b border-zinc-200 px-4 py-2">
            <span className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">
              {`Job Description`}
            </span>
          </div>
          <pre className="px-4 py-4 text-sm leading-relaxed wrap-break-word whitespace-pre-wrap text-zinc-700">
            {jobDescription}
          </pre>
        </div>
      )}

      <div className="relative flex">
        <button
          disabled={!jobDescription || optimizing}
          onClick={() => handleOptimize("haiku")}
          className="flex-1 rounded-l-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {optimizing ? "Optimizing…" : "Optimize with Haiku"}
        </button>
        <button
          disabled={!jobDescription || optimizing}
          onClick={() => setShowModelMenu((v) => !v)}
          className="rounded-r-xl border-l border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          ▾
        </button>
        {showModelMenu && (
          <div className="absolute right-0 bottom-full left-0 mb-1 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg">
            {(["sonnet", "opus"] as const).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setShowModelMenu(false);
                  handleOptimize(m);
                }}
                className="w-full px-4 py-2 text-left text-sm font-semibold text-zinc-700 capitalize transition-colors hover:bg-zinc-50"
              >
                Optimize with {m.charAt(0).toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
