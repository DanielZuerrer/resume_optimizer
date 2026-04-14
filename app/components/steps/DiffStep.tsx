"use client";

import { LocalStorage } from "@/app/lib/globals";
import { useState } from "react";
import YamlDiff from "../YamlDiff";

type PdfState = "idle" | "loading" | "done" | "error";

export default function DiffStep() {
  const masterData = localStorage.getItem(LocalStorage.masterData);
  const optimizedData = localStorage.getItem(LocalStorage.optimizedData);

  const [pdfState, setPdfState] = useState<PdfState>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [company, setCompany] = useState(
    () => localStorage.getItem(LocalStorage.pdfCompany) ?? "",
  );
  const [jobTitle, setJobTitle] = useState(
    () => localStorage.getItem(LocalStorage.pdfJobTitle) ?? "",
  );

  const handleGenerate = async () => {
    if (!optimizedData) return;
    setShowModal(false);
    setPdfState("loading");
    setErrorMsg("");

    localStorage.setItem(LocalStorage.pdfCompany, company);
    localStorage.setItem(LocalStorage.pdfJobTitle, jobTitle);

    try {
      const res = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optimizedData, company, jobTitle }),
      });
      const data = await res.json();
      if (!data.ok) {
        setErrorMsg(data.message ?? "Unknown error");
        setPdfState("error");
        return;
      }
      const pdfRes = await fetch(`/api/generate-pdf?filename=${encodeURIComponent(data.filename)}`);
      const blob = await pdfRes.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = data.filename;
      a.click();
      URL.revokeObjectURL(url);

      setPdfState("done");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
      setPdfState("error");
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-6 py-10">
      <div className="flex items-center gap-4">
        <button
          disabled={!optimizedData || pdfState === "loading"}
          onClick={() => setShowModal(true)}
          className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {pdfState === "loading" ? "Generating…" : "Generate & Download PDF"}
        </button>

        <button
          onClick={() => fetch("/api/open-outputs", { method: "POST" })}
          className="rounded-xl border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-50"
        >
          Open folder
        </button>

        {pdfState === "error" && (
          <span className="text-sm text-red-500">{errorMsg}</span>
        )}
      </div>

      {masterData && optimizedData && (
        <YamlDiff original={masterData} modified={optimizedData} />
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="mb-4 text-base font-semibold text-zinc-900">Generate PDF</h2>
            <div className="space-y-3">
              <input
                autoFocus
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Company name"
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:border-zinc-400"
              />
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleGenerate(); }}
                placeholder="Job title"
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:border-zinc-400"
              />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setShowModal(false)}
                className="rounded-xl border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                onClick={handleGenerate}
                className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-zinc-700"
              >
                Generate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
