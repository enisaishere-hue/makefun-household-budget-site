// Hearth & Ledger — entry build for make.fun (Node 22, standard library
// only). The site itself is the static app/ folder: plain HTML, ES modules
// and CSS, nothing fetched over the network. This program hands it in: it
// empties the output folder's contents (never the folder itself), copies
// app/ and screenshots/ beside this file into it, writes the dossier the
// judge reads with the vendored make.fun library, and sets plain file and
// directory permissions on everything it wrote.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Empty the output folder's contents only, so a stale file from an older
// build can never ride along. The folder itself stays put.
mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}

cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The dossier the scorer reads: your screenshots, the first load's files
// and bytes, and your source. The caps are the bounty's own gate caps —
// passing them makes this program fail exactly where the scorer would.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// Plain permissions on everything written: files readable, directories
// traversable, nothing executable.
const setModes = (dir: string): void => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      chmodSync(path, 0o755);
      setModes(path);
    } else if (entry.isFile()) {
      chmodSync(path, 0o644);
    }
  }
};
chmodSync(out, 0o755);
setModes(out);
