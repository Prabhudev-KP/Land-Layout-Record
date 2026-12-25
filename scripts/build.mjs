import { spawnSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { buildMetadata } from './version.mjs';
import { checkPrivacy } from './privacy.mjs';
checkPrivacy();
const metadata = buildMetadata();
rmSync('out', { recursive: true, force: true });
const result = spawnSync(process.execPath, ['node_modules/next/dist/bin/next', 'build'], {
  stdio: 'inherit', env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", LLR_BUILD_COMMIT: metadata.commit || 'unknown' },
});
if (result.status !== 0) process.exit(result.status || 1);
writeFileSync('out/version.json', JSON.stringify(metadata, null, 2) + '\n');
console.log('Static export ready:', metadata.version, metadata.commit || '(source ZIP)');
