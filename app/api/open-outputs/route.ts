import { execSync } from "child_process";
import { join } from "path";

export async function POST() {
  const folder =
    process.platform === "win32"
      ? join(process.env.USERPROFILE ?? "C:\\Users\\Public", "Downloads")
      : join(process.env.HOME ?? "~", "Downloads");
  const cmd =
    process.platform === "win32" ? `explorer "${folder}"`
    : process.platform === "darwin" ? `open "${folder}"`
    : `xdg-open "${folder}"`;
  execSync(cmd);
  return new Response(null, { status: 204 });
}
