import { readFileSync } from "fs";
import { join } from "path";

export async function GET() {
  try {
    const text = readFileSync(join(process.cwd(), "Typst", "master.yaml"), "utf-8");
    return new Response(text, { headers: { "Content-Type": "text/plain" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
