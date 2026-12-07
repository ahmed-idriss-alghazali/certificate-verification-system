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

function run(cmd, cmdArgs) {
  console.log(`\n> ${cmd} ${cmdArgs.join(' ')}`);
  const res = spawnSync(cmd, cmdArgs, { cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32' });
  if (res.status !== 0) {
    console.error(`\nCommand failed: ${cmd} ${cmdArgs.join(' ')}`);
    process.exit(res.status || 1);
  }
}

const has = rel => fs.existsSync(path.join(ROOT, rel));

if (!has('backend/node_modules') || !has('frontend/node_modules')) {
  console.log('Installing dependencies (first run only)...');
  run('npm', ['run', 'install:all']);
}

if (!args.has('--skip-build') || !has('frontend/dist/index.html')) {
  console.log('Building the frontend...');
  run('npm', ['run', 'build']);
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
