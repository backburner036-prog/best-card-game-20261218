// Layar Pinisi entrypoint for make.fun (Node 22, no build step, no deps).
// Copies the static game and its screenshots into the output directory and
// writes the dossier the scorer recomputes from those exact bytes.
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Empty the output directory's contents without removing the directory
// itself: the grader may own it, and a fresh inode would lose its mode.
function emptyDirectory(dir: string): void {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    return;
  }
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

// Copy one tree, normalising modes so any reader (including uid 65534)
// can open every directory and file we hand over.
function copyTree(from: string, to: string): number {
  mkdirSync(to, { recursive: true });
  chmodSync(to, 0o755);
  let files = 0;
  for (const name of readdirSync(from).sort()) {
    const src = join(from, name);
    const dst = join(to, name);
    if (statSync(src).isDirectory()) {
      files += copyTree(src, dst);
    } else {
      copyFileSync(src, dst);
      chmodSync(dst, 0o644);
      files += 1;
    }
  }
  return files;
}

function listFiles(dir: string, base: string): string[] {
  const found: string[] = [];
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...listFiles(path, base));
    else found.push(relative(base, path));
  }
  return found;
}

emptyDirectory(outDir);
try {
  chmodSync(outDir, 0o755);
} catch {
  // The grader may own the output directory; its contents are ours to mode.
}
const gameFiles = copyTree(join(here, 'game'), join(outDir, 'game'));
const shotFiles = copyTree(join(here, 'screenshots'), join(outDir, 'screenshots'));

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
chmodSync(join(outDir, 'dossier.json'), 0o644);

// A short, deterministic receipt: same inputs, same lines, every run.
const receipt = [
  'layar-pinisi: game files ' + gameFiles,
  'layar-pinisi: screenshots ' + shotFiles,
  'layar-pinisi: dossier bytes ' + dossier.length,
  ...listFiles(outDir, outDir).map((f) => 'layar-pinisi: out ' + f),
];
for (const line of receipt) console.log(line);

// Sanity: the page we shipped is the page the dossier describes.
const page = readFileSync(join(outDir, 'game', 'index.html'), 'utf8');
if (!page.includes('Layar Pinisi')) throw new Error('game/index.html lost its title');
