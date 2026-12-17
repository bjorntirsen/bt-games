// Builds the deployable site: the portal into dist/ and each game into dist/<game>/.
import { readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const distDir = join(repoRoot, 'dist');

// Adds the GoatCounter script to every page. Without GOATCOUNTER_URL, no visits are counted.
const goatCounterUrl = process.env.GOATCOUNTER_URL;
const analytics = {
  name: 'analytics',
  transformIndexHtml() {
    if (!goatCounterUrl) {
      return [];
    }
    return [
      {
        tag: 'script',
        attrs: {
          'data-goatcounter': new URL('/count', goatCounterUrl).href,
          async: true,
          src: new URL('/count.js', goatCounterUrl).href,
        },
        injectTo: 'body',
      },
    ];
  },
};

await rm(distDir, { recursive: true, force: true });

await build({
  root: join(repoRoot, 'apps/portal'),
  plugins: [analytics],
  build: { outDir: distDir, emptyOutDir: false },
});

const entries = await readdir(join(repoRoot, 'games'), { withFileTypes: true });
const games = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);

for (const game of games.sort()) {
  await build({
    root: join(repoRoot, 'games', game),
    base: `/${game}/`,
    plugins: [analytics],
    build: { outDir: join(distDir, game), emptyOutDir: false },
  });
}
