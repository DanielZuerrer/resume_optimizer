"use client";

import { LocalStorage } from "@/app/lib/globals";
import { useEffect, useRef, useState } from "react";

export default function EditStep() {
  const [value, setValue] = useState("");
  const [saved, setSaved] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(LocalStorage.optimizedData);
    if (stored) setValue(stored);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const next = e.target.value;
    setValue(next);
    setSaved(false);

    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      localStorage.setItem(LocalStorage.optimizedData, next);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }, 500);
  };

  return (
    <div className="mx-auto flex h-full w-full max-w-4xl flex-col px-6 py-10">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-zinc-200">
        <div className="flex shrink-0 items-center justify-between px-4 py-2">
          <span className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">
            optimized.yaml
          </span>
          {saved && (
            <span className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">
              Saved
            </span>
          )}
        </div>

        {value === "" ? (
          <div className="border-t border-zinc-200 px-4 py-6 text-sm text-zinc-400">
            No optimized data yet. Run <strong>Optimize</strong> in the Job
            Description step first.
          </div>
        ) : (
          <textarea
            value={value}
            onChange={handleChange}
            spellCheck={false}
            className="min-h-0 flex-1 resize-none border-t border-zinc-200 px-4 py-4 font-mono text-sm leading-relaxed text-zinc-800 outline-none"
          />
        )}
      </div>
    </div>
  );
}
