/**
 * npm run setup — safe, repeatable local setup.
 *
 * Checks the Node version, then creates .env.local from .env.example, or, when it exists, only
 * appends keys that are missing. Never changes or prints existing values. Running it twice is a no-op.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const required = Number(readFileSync('.nvmrc', 'utf8').trim());
const current = Number(process.versions.node.split('.')[0]);
if (current !== required) {
  console.warn(
    `⚠ Node ${required} expected (.nvmrc), running ${process.versions.node}. Run "nvm use".`,
  );
} else {
  console.log(`✔ Node ${process.versions.node}`);
}

const keyOf = (line) => /^\s*([A-Z0-9_]+)\s*=/.exec(line)?.[1];
const template = readFileSync('.env.example', 'utf8');

if (!existsSync('.env.local')) {
  writeFileSync('.env.local', template);
  console.log('✔ Created .env.local from .env.example');
} else {
  const existing = readFileSync('.env.local', 'utf8');
  const have = new Set(existing.split('\n').map(keyOf).filter(Boolean));
  const missing = template.split('\n').filter((line) => {
    const key = keyOf(line);
    return key && !have.has(key);
  });
  if (missing.length) {
    const prefix = existing.endsWith('\n') ? '' : '\n';
    writeFileSync(
      '.env.local',
      `${existing}${prefix}\n# Added by npm run setup\n${missing.join('\n')}\n`,
    );
    console.log(
      `✔ Added ${missing.length} missing key(s) to .env.local: ${missing.map(keyOf).join(', ')}`,
    );
  } else {
    console.log('✔ .env.local already has every key');
  }
}

console.log(`
Next steps:
  npm run dev          http://localhost:3000 (component showcase: /showcase)
  npm run verify       format, lint, types, tests and production build
`);
