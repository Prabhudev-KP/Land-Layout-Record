import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

export function buildMetadata(env = process.env) {
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  let commit = env.WORKERS_CI_COMMIT_SHA || env.GITHUB_SHA || env.LLR_COMMIT;
  if (!commit) {
    try {
      const dirty = execFileSync('git', ['status', '--porcelain'], {encoding:'utf8', stdio:['ignore','pipe','ignore']}).trim();
      if (!dirty) commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    } catch {}
  }
  // Never embed arbitrary environment strings, paths, branch names or credentials.
  commit = /^[0-9a-f]{40}$/i.test(commit || '') ? commit.toLowerCase() : null;
  const hash = createHash('sha256');
  const files = readFileSync(new URL('./release-files.txt', import.meta.url), 'utf8').split(/\r?\n/).filter(p => p && !p.startsWith('#'));
  for (const p of files) {
    const bytes = readFileSync(new URL('../' + p, import.meta.url));
    hash.update(p + '\0' + bytes.length + '\0').update(bytes);
  }
  return { version, commit, sourceSha256: hash.digest('hex'), builtAt: new Date().toISOString() };
}
