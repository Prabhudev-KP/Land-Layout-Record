import type { NextConfig } from 'next';
import pkg from './package.json';
const commit = process.env.LLR_BUILD_COMMIT;
const config: NextConfig = {
  output:'export', trailingSlash:true, images:{unoptimized:true}, reactStrictMode:true,
  env:{ NEXT_PUBLIC_APP_VERSION: pkg.version, NEXT_PUBLIC_BUILD_COMMIT: /^[a-f0-9]{40}$/i.test(commit || '') ? commit!.slice(0, 12) : 'local' },
};
export default config;
