import { build } from 'esbuild';

await build({
  entryPoints: ['server.ts'],
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'esm',
  packages: 'external',
  define: {
    'process.env.VERCEL': '"1"',
    'process.env.NODE_ENV': '"production"',
  },
  outfile: 'api/index.js',
  logLevel: 'info',
});
