// main.ts — hands Lanterns of the Hollow Tide to the make.fun grader.
// Copies game/ and screenshots/ from beside this file into the output
// directory (/output in the grader, $MAKEFUN_OUTPUT_DIR elsewhere) and
// writes dossier.json there with buildDossier from vendor/makefun-game.ts.
// Paths resolve from import.meta.url, so it works from any working directory,
// and the output is byte-identical on every run.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The scorer's caps for this bounty. Only text_max_bytes shapes the dossier
// bytes; the rest refuse an entry the scorer would refuse anyway.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(here, name);
  const to = join(out, name);
  rmSync(to, { recursive: true, force: true });
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

mkdirSync(out, { recursive: true });
copyTree("game");
copyTree("screenshots");

const dossier = buildDossier(out, caps);
writeFileSync(join(out, "dossier.json"), dossier);
console.log(`dossier.json written: ${dossier.length} bytes`);
