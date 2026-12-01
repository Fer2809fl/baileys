import { readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join, relative } from 'node:path';

const roots = ['lib', 'WAProto'];
const files = [];

async function collect(directory) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error?.code === 'ENOENT') return;
    throw error;
  }

  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await collect(path);
    else if (entry.isFile() && path.endsWith('.js')) files.push(path);
  }
}

for (const root of roots) await collect(root);

let failed = false;
for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) {
    failed = true;
    process.stderr.write(`\n✗ ${relative(process.cwd(), file)}\n`);
    process.stderr.write(result.stderr || result.stdout || 'Syntax check failed\n');
  }
}

if (failed) process.exitCode = 1;
else console.log(`JavaScript syntax checks passed (${files.length} files).`);
