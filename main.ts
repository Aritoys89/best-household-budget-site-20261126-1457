// DompetKeluarga — entrypoint for the make.fun household-budget site.
//
// What this does, in order:
//   1. Stage the site (app/ plus the screenshots) into the output folder.
//   2. Ask the vendored make.fun library to build dossier.json from it.
// The grader runs this as `node /bot/main.ts` on a read-only filesystem
// with /output bind-mounted and already empty, so this program only ever
// creates directories and writes inside the output folder. It never
// deletes the output folder itself, and it never touches the repo.
// Node 22, standard library only, no network.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// The folder holding this file is the repository root.
const here = resolve(fileURLToPath(new URL(".", import.meta.url)));

// The grader sets MAKEFUN_OUTPUT_DIR; running by hand falls back to /output.
const dest = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : "/output";

// The site and its screenshots must be present in the repo, or there is
// nothing to submit.
for (const name of ["app", "screenshots"]) {
  if (!existsSync(join(here, name))) {
    throw new Error(`DompetKeluarga: ${name}/ is missing from ${here}`);
  }
}

// Create the output folder (a no-op when the grader already made it) and
// stage the entry into it. If a previous run left an app/ or screenshots/
// folder behind, clear just those two subfolders first so stale files can
// never survive into the dossier; the output folder itself is left alone.
mkdirSync(dest, { recursive: true });
for (const name of ["app", "screenshots"]) {
  rmSync(join(dest, name), { recursive: true, force: true });
}
cpSync(join(here, "app"), join(dest, "app"), { recursive: true });
cpSync(join(here, "screenshots"), join(dest, "screenshots"), {
  recursive: true,
});

// The bounty caps for this entry: dossier text 160 KiB, at most
// 3 screenshots of 256 KiB each, app/ at most 993 files and 16 MiB.
const dossierBytes = buildDossier(dest, {
  text_max_bytes: 163840,
  screenshots: { max: 3, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
});

writeFileSync(join(dest, "dossier.json"), dossierBytes);
console.log(
  `DompetKeluarga: dossier.json (${dossierBytes.length} bytes) -> ${dest}`,
);
