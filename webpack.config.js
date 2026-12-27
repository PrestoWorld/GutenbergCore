import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));

/**
 * The Site Editor is bundled by Vite now (editor/apps/editor/vite.config.js),
 * which writes straight to Bookowl public assets (/assets/gutenberg-remake/).
 * The legacy webpack entry (`editor/main.js` -> `dist/main.js`) is gone, so
 * this config only forwards legacy webpack invocations to the Vite editor
 * workspace. Product builds should call `npm run build` in this package.
 */
export default (_env, argv) => {
  const mode = argv.mode === 'development' ? 'development' : 'production';
  const script = mode === 'development' ? 'dev' : 'build';
  const result = spawnSync(
    process.platform === 'win32' ? 'npm.cmd' : 'npm',
    ['run', script],
    {
      cwd: resolve(root, 'editor'),
      stdio: 'inherit',
      env: { ...process.env, NODE_ENV: mode },
    },
  );

  if (result.status !== 0) {
    throw new Error(`Vite editor ${script} failed with exit code ${result.status}`);
  }

  // Webpack still needs a config; an empty entry makes the webpack pass a
  // no-op because Vite already emitted the real bundle.
  return {
    mode,
    entry: {},
    output: { path: resolve(root, 'dist') },
    performance: { hints: false },
  };
};
