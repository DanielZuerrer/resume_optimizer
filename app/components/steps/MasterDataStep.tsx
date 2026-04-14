import { useCallback, useEffect, useState } from "react";
import ShikiHighlighter from "react-shiki";
import { LocalStorage } from "../../lib/globals";

export default function MasterDataStep() {
  const [masterData, setMasterData] = useState<string | false>(false);
  const [loadedAt, setLoadedAt] = useState<string | null>(null);

  const loadMasterData = useCallback(() => {
    fetch("/api/master-data")
      .then((r) => {
        if (!r.ok) {
          localStorage.removeItem(LocalStorage.masterData);
          setMasterData(false);
          return;
        }
        return r.text();
      })
      .then((text) => {
        if (!text) return;
        localStorage.setItem(LocalStorage.masterData, text);
        setMasterData(text);
        setLoadedAt(
          new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        );
      })
      .catch((error) => {
        console.error(error);
        setMasterData(false);
      });
  }, []);

  useEffect(() => {
    loadMasterData();
  }, [loadMasterData]);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-6 py-10">
      <div className="overflow-hidden rounded-xl border border-zinc-200">
        <div className="flex items-center justify-between px-4 py-2">
          <span className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">
            master.yaml
          </span>
          <div className="flex items-center gap-4">
            {loadedAt && (
              <span className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">
                {loadedAt}
              </span>
            )}
            <button
              onClick={loadMasterData}
              className="text-xs font-semibold tracking-widest text-zinc-400 uppercase transition-colors hover:text-zinc-600"
            >
              ↺ reload
            </button>
          </div>
        </div>

        {masterData === false ? (
          <div className="border-t border-zinc-200 px-4 py-6 text-sm text-zinc-400">
            Could not load <code>master.yaml</code>. Place it at{" "}
            <code>Typst/master.yaml</code>.
          </div>
        ) : (
          <ShikiHighlighter
            language="yaml"
            theme="github-light"
            showLanguage={false}
            className="rounded-none border-t border-zinc-200 text-sm leading-relaxed [&_pre]:wrap-break-word [&_pre]:whitespace-pre-wrap"
          >
            {masterData}
          </ShikiHighlighter>
        )}
      </div>
    </div>
  );
}
