import { defineConfig, globalIgnores } from 'eslint/config';
import zoldoriaConfig from '@zoldoria/config/eslint';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...zoldoriaConfig,
  ...nextVitals,
  ...nextTs,
  globalIgnores(['**/.next/**', '**/out/**', '**/build/**', '**/next-env.d.ts']),
]);
