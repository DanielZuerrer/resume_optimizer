import { diffLines, diffWords, type Change } from "diff";

type Row =
  | { type: "same"; left: string; right: string }
  | { type: "changed"; left: string; right: string }
  | { type: "removed"; left: string }
  | { type: "added"; right: string };

function WordDiff({ left, right, side }: { left: string; right: string; side: "left" | "right" }) {
  const parts = diffWords(left, right);
  return (
    <>
      {parts.map((part, i) => {
        if (part.added && side === "left") return null;
        if (part.removed && side === "right") return null;
        if (part.removed)
          return <mark key={i} className="rounded bg-red-200 text-red-900">{part.value}</mark>;
        if (part.added)
          return <mark key={i} className="rounded bg-green-200 text-green-900">{part.value}</mark>;
        return <span key={i}>{part.value}</span>;
      })}
    </>
  );
}

function buildRows(changes: Change[]): Row[] {
  const rows: Row[] = [];
  let i = 0;
  while (i < changes.length) {
    const c = changes[i];

    if (!c.added && !c.removed) {
      const lines = c.value.split("\n");
      if (lines.at(-1) === "") lines.pop();
      for (const line of lines) rows.push({ type: "same", left: line, right: line });
      i++;
      continue;
    }

    if (c.removed) {
      const next = changes[i + 1];
      if (next?.added) {
        const leftLines = c.value.split("\n");
        const rightLines = next.value.split("\n");
        if (leftLines.at(-1) === "") leftLines.pop();
        if (rightLines.at(-1) === "") rightLines.pop();
        const len = Math.max(leftLines.length, rightLines.length);
        for (let j = 0; j < len; j++) {
          const l = leftLines[j] ?? null;
          const r = rightLines[j] ?? null;
          if (l !== null && r !== null) rows.push({ type: "changed", left: l, right: r });
          else if (l !== null) rows.push({ type: "removed", left: l });
          else rows.push({ type: "added", right: r! });
        }
        i += 2;
        continue;
      }
      const lines = c.value.split("\n");
      if (lines.at(-1) === "") lines.pop();
      for (const line of lines) rows.push({ type: "removed", left: line });
      i++;
      continue;
    }

    if (c.added) {
      const lines = c.value.split("\n");
      if (lines.at(-1) === "") lines.pop();
      for (const line of lines) rows.push({ type: "added", right: line });
      i++;
      continue;
    }

    i++;
  }
  return rows;
}

const leftBg  = (r: Row) => r.type === "removed" || r.type === "changed" ? "bg-red-50"    : "";
const rightBg = (r: Row) => r.type === "added"   || r.type === "changed" ? "bg-green-50"  : "";
const leftText  = (r: Row) => r.type === "removed" || r.type === "changed" ? "text-red-800"   : "text-zinc-500";
const rightText = (r: Row) => r.type === "added"   || r.type === "changed" ? "text-green-800" : "text-zinc-500";

export default function YamlDiff({ original, modified }: { original: string; modified: string }) {
  const rows = buildRows(diffLines(original, modified));
  const added   = rows.filter(r => r.type === "added"   || r.type === "changed").length;
  const removed = rows.filter(r => r.type === "removed" || r.type === "changed").length;

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200">
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-200">
        <span className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">Diff</span>
        <div className="flex gap-3 text-xs font-medium">
          <span className="text-red-500">−{removed}</span>
          <span className="text-green-600">+{added}</span>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_1px_1fr] text-xs font-semibold uppercase tracking-widest text-zinc-400 border-b border-zinc-200">
        <div className="px-4 py-2">Master</div>
        <div className="bg-zinc-200" />
        <div className="px-4 py-2 text-green-600">Optimized</div>
      </div>

      <div className="text-sm font-mono leading-relaxed">
        {rows.map((row, i) => (
          <div key={i} className="grid grid-cols-[1fr_1px_1fr]">
            <div className={`px-4 py-0.5 whitespace-pre-wrap break-words ${leftBg(row)} ${leftText(row)}`}>
              {"left" in row ? (
                <>
                  <span className="select-none opacity-50 mr-2">{row.type === "removed" || row.type === "changed" ? "−" : " "}</span>
                  {row.type === "changed" ? <WordDiff left={row.left} right={row.right} side="left" /> : row.left}
                </>
              ) : (
                <span className="opacity-0 select-none">·</span>
              )}
            </div>
            <div className="bg-zinc-200" />
            <div className={`px-4 py-0.5 whitespace-pre-wrap break-words ${rightBg(row)} ${rightText(row)}`}>
              {"right" in row ? (
                <>
                  <span className="select-none opacity-50 mr-2">{row.type === "added" || row.type === "changed" ? "+" : " "}</span>
                  {row.type === "changed" ? <WordDiff left={row.left} right={row.right} side="right" /> : row.right}
                </>
              ) : (
                <span className="opacity-0 select-none">·</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
