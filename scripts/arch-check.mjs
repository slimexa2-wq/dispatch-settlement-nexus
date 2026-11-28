import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];

for (const forbidden of ['_audit.cjs', 'patch_schema.py', 'plan.md', 'test-wrapper.sh', 'ultra_modules', 'tests/ultra_modules']) {
  if (fs.existsSync(path.join(root, forbidden))) {
    errors.push(`Forbidden root scratch file: ${forbidden}`);
  }
}

const roots = [
  'packages/shared/src',
  'apps/api/src',
  'apps/admin/src',
  'apps/portal/src',
];

function collectTsFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', 'generated'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectTsFiles(full));
    else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) out.push(full);
  }
  return out;
}

const tsFiles = roots.flatMap((r) => collectTsFiles(path.join(root, r)));
const normMap = new Map();
for (const f of tsFiles) {
  const rel = path.relative(root, f).replace(/\\/g, '/');
  const noExt = rel.replace(/\.(tsx?|js|mjs|cjs)$/, '');
  normMap.set(noExt, rel);
  if (noExt.endsWith('/index')) {
    normMap.set(noExt.slice(0, -'/index'.length), rel);
  }
}

const graph = new Map();
const importRe = /(?:import|export)\s+(?:type\s+)?[\s\S]*?from\s+['"]([^'"]+)['"]/g;
for (const f of tsFiles) {
  const rel = path.relative(root, f).replace(/\\/g, '/');
  const txt = fs.readFileSync(f, 'utf-8');
  const deps = new Set();
  for (const m of txt.matchAll(importRe)) {
    const spec = m[1];
    // Monorepo boundary checks
    if (rel.startsWith('packages/shared/') && (spec.includes('apps/') || spec.startsWith('@xiangneng/api') || spec.startsWith('@xiangneng/admin'))) {
      errors.push(`Boundary violation: ${rel} imports ${spec}`);
    }
    if ((rel.startsWith('apps/admin/') || rel.startsWith('apps/portal/')) && spec.includes('apps/api/')) {
      errors.push(`Boundary violation: ${rel} directly imports apps/api via ${spec}`);
    }
    if (!spec.startsWith('.')) continue;
    const rawTarget = path.posix.normalize(path.posix.join(path.posix.dirname(rel), spec));
    const clean = rawTarget.replace(/\.(js|mjs|cjs|tsx?)$/, '');
    const resolved = normMap.get(clean);
    if (resolved && resolved !== rel) deps.add(resolved);
  }
  graph.set(rel, [...deps]);
}

const state = new Map();
const stack = [];
function dfs(node) {
  state.set(node, 1);
  stack.push(node);
  for (const next of graph.get(node) || []) {
    const st = state.get(next) || 0;
    if (st === 1) {
      const idx = stack.indexOf(next);
      errors.push(`Circular dependency detected: ${[...stack.slice(idx), next].join(' -> ')}`);
    } else if (st === 0) {
      dfs(next);
    }
  }
  stack.pop();
  state.set(node, 2);
}

for (const node of graph.keys()) {
  if ((state.get(node) || 0) === 0) dfs(node);
}

if (errors.length > 0) {
  for (const e of [...new Set(errors)]) console.error(`[ARCH-CHECK FAIL] ${e}`);
  process.exit(1);
}
console.log(`arch-check OK (dispatch-settlement-nexus: ${tsFiles.length} TS/TSX files, 0 cycles)`);
