// Builds the deployable site: the portal into dist/ and each game into dist/<game>/.
import { readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const distDir = join(repoRoot, 'dist');

await rm(distDir, { recursive: true, force: true });

await build({
  root: join(repoRoot, 'apps/portal'),
  build: { outDir: distDir, emptyOutDir: false },
});

const entries = await readdir(join(repoRoot, 'games'), { withFileTypes: true });
const games = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);

for (const game of games.sort()) {
  await build({
    root: join(repoRoot, 'games', game),
    base: `/${game}/`,
    build: { outDir: join(distDir, game), emptyOutDir: false },
  });
}
