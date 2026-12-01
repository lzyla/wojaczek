import { glob, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { build } from 'vite';
const files = ['index.html', 'assets/**/*.{js,css}', 'images/*.jpg', 'audio/*.mp3', 'icons/*', 'icon*.png', 'manifest.json', '{interpretations,wiersze,analyses}/**/*.json', 'wiersze/*.txt'];
const manifestEntries = [];
let size = 0;
for await (const url of glob(files, { cwd: 'dist' })) {
  const contents = await readFile('dist/' + url);
  manifestEntries.push({ url, revision: createHash('sha256').update(contents).digest('hex') });
  size += contents.length;
}
manifestEntries.sort((a, b) => a.url.localeCompare(b.url));
await writeFile('dist/offline-size.json', JSON.stringify({ bytes: size }));
await build({
  configFile: false,
  publicDir: false,
  define: { __PACK__: JSON.stringify([...manifestEntries, { url: 'offline-size.json', revision: String(size) }]), 'process.env.NODE_ENV': '"production"' },
  build: { emptyOutDir: false, lib: { entry: 'offline/worker.js', name: 'Offline', formats: ['iife'], fileName: () => 'offline.js' } },
});
