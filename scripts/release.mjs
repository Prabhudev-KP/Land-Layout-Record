import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const verified = spawnSync(process.execPath, ['scripts/verify-build.mjs'], { stdio: 'inherit' });
if (verified.status !== 0) process.exit(verified.status || 1);
const commands = process.platform === 'win32' ? [['py','-3'],['python']] : [['python3'],['python']];
for (const [command,...args] of commands) {
  const result = spawnSync(command,[...args,'scripts/package-release.py'],{stdio:'inherit'});
  if (result.error?.code === 'ENOENT') continue;
  process.exit(result.status || (result.error ? 1 : 0));
}
console.error('Python 3 is required only for ZIP packaging.');
process.exit(1);
