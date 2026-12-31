// Build wrapper. The GitHub Pages mirror is a static export of the free
// tool + marketing pages; API routes cannot exist in a static export, so
// they are moved aside for that build only and always restored after.
import { execSync } from "node:child_process";
import fs from "node:fs";

const isMirror = process.env.GITHUB_PAGES === "true";
const apiDir = "app/api";
const stashDir = ".api-stash";
let stashed = false;
try {
  if (isMirror && fs.existsSync(apiDir)) {
    fs.renameSync(apiDir, stashDir);
    stashed = true;
  }
  execSync("npx next build", { stdio: "inherit", env: process.env });
} finally {
  if (stashed && fs.existsSync(stashDir)) fs.renameSync(stashDir, apiDir);
}
