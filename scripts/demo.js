#!/usr/bin/env node
/**
 * Cross-platform demo launcher (`npm run demo`).
 *
 *   1. Installs backend/frontend dependencies if node_modules is missing.
 *   2. Builds the frontend (frontend/dist).
 *   3. Starts the backend with ENV_FILE=.env.demo, so a real backend/.env is
 *      never read or overwritten.
 *
 * Options:
 *   --reset       delete the demo runtime data (backend/data/demo) first,
 *                 so the store is re-created from backend/seed.json
 *   --skip-build  reuse an existing frontend/dist build
 *
 * Any variable already set in the environment (e.g. PORT) overrides the
 * value from backend/.env.demo.
 */
const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const args = new Set(process.argv.slice(2));

// Runs an npm script. npm is a .cmd shim on Windows, so it needs a shell
// there; the command line is a fixed string, never user input.
function npmRun(script) {
  const line = `npm run ${script}`;
  console.log(`\n> ${line}`);
  const res = process.platform === 'win32'
    ? spawnSync(line, { cwd: ROOT, stdio: 'inherit', shell: true })
    : spawnSync('npm', ['run', script], { cwd: ROOT, stdio: 'inherit' });
  if (res.status !== 0) {
    console.error(`\nCommand failed: ${line}`);
    process.exit(res.status || 1);
  }
}

const has = rel => fs.existsSync(path.join(ROOT, rel));

if (!has('backend/node_modules') || !has('frontend/node_modules')) {
  console.log('Installing dependencies (first run only)...');
  npmRun('install:all');
}

if (!args.has('--skip-build') || !has('frontend/dist/index.html')) {
  console.log('Building the frontend...');
  npmRun('build');
}

if (args.has('--reset')) {
  const dataDir = path.join(ROOT, 'backend', 'data', 'demo');
  fs.rmSync(dataDir, { recursive: true, force: true });
  console.log('Demo data reset; it will be re-created from backend/seed.json.');
}

const port = process.env.PORT || '3001';
console.log(`\nStarting the demo on http://localhost:${port}`);
console.log('Admin login: admin@example.com / demo1234');
console.log('Press Ctrl+C to stop.\n');

const server = spawn(process.execPath, [path.join('backend', 'src', 'index.js')], {
  cwd: ROOT,
  stdio: 'inherit',
  env: { ...process.env, ENV_FILE: '.env.demo' },
});

const stop = signal => server.kill(signal);
process.on('SIGINT', () => stop('SIGINT'));
process.on('SIGTERM', () => stop('SIGTERM'));
server.on('exit', code => process.exit(code ?? 0));
