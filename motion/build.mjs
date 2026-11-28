import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

await build({
  entryPoints: ['src/player.tsx'],
  outfile: '../assets/motion-preview.js',
  bundle: true,
  minify: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  define: { 'process.env.NODE_ENV': '"production"' },
  legalComments: 'external',
  banner: { js: '/* Până vineri · Remotion Player · rebuilt with: cd motion && npm ci && npm run build */' },
});
const output = await readFile('../assets/motion-preview.js');
// Preserve dependency license notices next to the distributed bundle.
const noticePath = '../assets/motion-preview.js.LEGAL.txt';
const notice = await readFile(noticePath, 'utf8').catch(() => '');
const remotionLicense = await readFile('node_modules/remotion/LICENSE.md', 'utf8');
await writeFile(noticePath, `${notice}\n\nRemotion license\n${remotionLicense}`);
console.log(`Motion bundle: ${(output.byteLength / 1024).toFixed(1)} KiB; gzip: ${(gzipSync(output).byteLength / 1024).toFixed(1)} KiB.`);
