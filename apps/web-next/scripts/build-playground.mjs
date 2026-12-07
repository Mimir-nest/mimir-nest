// Rebuilds /playground into public/breakscale. Source: the "mimir" branch of the breakscale
// checkout that sits next to frontend/. Run from anywhere: node scripts/build-playground.mjs
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.resolve(web, "../../../breakscale");
const out = path.join(web, "public/breakscale");
const run = (command, args) => execFileSync(command, args, { cwd: source, encoding: "utf8" });

run(process.execPath, ["node_modules/vite/bin/vite.js", "build", "--base=/breakscale/", `--outDir=${out}`, "--emptyOutDir"]);
// The committed licence, not the working copy: MIT requires the original notice to travel with the build.
writeFileSync(path.join(out, "LICENSE"), run("git", ["show", "HEAD:LICENSE"]));
writeFileSync(
  path.join(out, "SOURCE.txt"),
  "Built from https://github.com/workersio/breakscale (MIT, see LICENSE) plus Mimir Nest changes.\nRebuild: node apps/web-next/scripts/build-playground.mjs\n",
);
console.log("built", out);
