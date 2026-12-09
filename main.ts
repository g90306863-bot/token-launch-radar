import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rankProtocols, type Snapshot } from './lib/model.ts';
import { buildDossier } from './vendor/makefun-board.ts';

const here = dirname(fileURLToPath(import.meta.url));
function argument(name: string, fallback: string): string {
  const eq = process.argv.find((a) => a.startsWith(`--${name}=`));
  const at = process.argv.indexOf(`--${name}`);
  return eq ? eq.slice(name.length + 3) : at >= 0 && process.argv[at + 1] ? process.argv[at + 1] : fallback;
}
const inputArg = argument('input', '/input/snapshot.json');
const inputFile = inputArg.endsWith('.json') ? inputArg : join(inputArg, 'snapshot.json');
if (!existsSync(inputFile)) {
  process.stderr.write(`token radar: snapshot not found at ${inputFile}\n`);
  process.exit(2);
}
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const snapshot = JSON.parse(readFileSync(inputFile, 'utf8')) as Snapshot & { floor_usd?: number };
const rows = rankProtocols(snapshot);
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'board.json'), `${JSON.stringify({ rows })}\n`);
const dataScript = `window.BOARD_DATA = ${JSON.stringify({ rows, as_of: snapshot.as_of, floor_usd: snapshot.floor_usd })};\n`;
writeFileSync(join(outputDir, 'data.js'), dataScript);
function copyTree(source: string, destination: string): void {
  if (!existsSync(source)) return;
  mkdirSync(destination, { recursive: true });
  for (const name of readdirSync(source)) {
    if (name.startsWith('.')) continue;
    const from = join(source, name);
    const to = join(destination, name);
    if (statSync(from).isDirectory()) copyTree(from, to);
    else if (statSync(from).isFile()) copyFileSync(from, to);
  }
}
rmSync(join(outputDir, 'dashboard'), { recursive: true, force: true });
rmSync(join(outputDir, 'screenshots'), { recursive: true, force: true });
copyTree(join(here, 'dashboard'), join(outputDir, 'dashboard'));
writeFileSync(join(outputDir, 'dashboard', 'data.js'), dataScript);
copyTree(join(here, 'screenshots'), join(outputDir, 'screenshots'));
writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, {
  text_max_bytes: 65_536,
  screenshots: { max: 4, max_bytes: 524_288 },
  dashboard: { max_files: 400, max_bytes: 4_194_304 },
}));
process.stdout.write(`token radar: ${snapshot.protocols.length} protocols; ${rows.length} pre-token rows; wrote board, dashboard data, dashboard and dossier to ${outputDir}\n`);
