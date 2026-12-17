/**
 * npm run openapi:sync -- <path-or-url>
 *
 * Copies the backend's exported OpenAPI document into openapi/openapi.json and regenerates
 * src/lib/api/schema.d.ts. The copy is committed, so this repository builds without the
 * backend being present. Examples:
 *   npm run openapi:sync -- ../company-backend-starter/openapi/openapi.json
 *   npm run openapi:sync -- http://localhost:4000/api/docs/openapi.json
 */
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const source = process.argv[2];
if (!source) {
  console.error('Usage: npm run openapi:sync -- <path-or-url to the backend openapi.json>');
  process.exit(1);
}

const text = /^https?:\/\//.test(source)
  ? await fetch(source).then((r) => {
      if (!r.ok) throw new Error(`GET ${source} → ${r.status}`);
      return r.text();
    })
  : readFileSync(source, 'utf8');

const doc = JSON.parse(text);
if (typeof doc.openapi !== 'string' || typeof doc.paths !== 'object') {
  console.error(`${source} is not an OpenAPI document`);
  process.exit(1);
}

writeFileSync('openapi/openapi.json', `${JSON.stringify(doc, null, 2)}\n`);
console.log(
  `✔ openapi/openapi.json ← ${source} (${Object.keys(doc.paths).length} paths, OpenAPI ${doc.openapi})`,
);
execSync('npm run openapi:types', { stdio: 'inherit' });
