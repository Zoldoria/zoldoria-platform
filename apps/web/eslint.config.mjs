import { defineConfig, globalIgnores } from 'eslint/config';
import zoldoriaConfig from '@zoldoria/config/eslint';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

// The shared workspace config comes first and supplies the base rules. The Next.js
// presets are layered on top, in the order recommended by the Next.js documentation.
export default defineConfig([
  ...zoldoriaConfig,
  ...nextVitals,
  ...nextTs,
  globalIgnores(['**/.next/**', '**/out/**', '**/build/**', '**/next-env.d.ts']),
]);
