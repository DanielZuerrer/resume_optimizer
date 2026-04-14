import { execSync } from "child_process";
import { readFileSync, writeFileSync } from "fs";
import { join } from "path";

export async function GET(req: Request) {
  const filename = new URL(req.url).searchParams.get("filename");
  if (!filename) return new Response("Missing filename", { status: 400 });
  const file = readFileSync(join(process.cwd(), "Typst", "outputs", filename));
  return new Response(file, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${filename}"`,
    },
  });
}

export async function POST(req: Request) {
  const { optimizedData, company, jobTitle } = await req.json();
  if (!optimizedData)
    return Response.json(
      { ok: false, message: "Missing optimizedData" },
      { status: 400 },
    );

  const date = new Date().toISOString().slice(0, 10);
  const slug = [company, jobTitle]
    .filter(Boolean)
    .map((s: string) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-"))
    .join("_");
  const filename = slug ? `resume_${slug}_${date}.pdf` : `resume_${date}.pdf`;
  const cwd = join(process.cwd(), "Typst");

  try {
    writeFileSync(join(cwd, "optimized.yaml"), optimizedData, "utf-8");
    execSync(
      `typst compile optimized.typ outputs/${filename} --font-path fonts`,
      { cwd },
    );
    return Response.json({ ok: true, filename });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return Response.json({ ok: false, message }, { status: 500 });
  }
}
