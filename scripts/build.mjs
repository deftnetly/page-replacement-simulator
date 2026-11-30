import { context, build } from 'esbuild';
import { copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const rootUrl = new URL('../', import.meta.url);
const root = fileURLToPath(rootUrl);
const serving = process.argv.includes('--serve');
const staticBuild = process.argv.includes('--static');
const options = {
  absWorkingDir: root,
  entryPoints: { simulator: 'src/main.jsx' },
  outdir: staticBuild ? 'dist/assets' : 'assets',
  bundle: true,
  format: 'iife',
  jsx: 'automatic',
  platform: 'browser',
  target: ['es2020'],
  minify: true,
  legalComments: 'external',
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'info',
};

if (serving) {
  const buildContext = await context(options);
  try {
    await buildContext.rebuild();
    await buildContext.watch();
    const { port } = await buildContext.serve({ host: '127.0.0.1', servedir: root });
    console.log(`Memory Lab is running at http://127.0.0.1:${port}/`);
  } catch (error) {
    await buildContext.dispose();
    throw error;
  }
} else {
  await build(options);
  if (staticBuild) {
    await copyFile(new URL('index.html', rootUrl), new URL('dist/index.html', rootUrl));
  }
}
