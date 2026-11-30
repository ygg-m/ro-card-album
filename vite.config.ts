import { defineConfig } from 'vitest/config';

// lab.html (the M2 card prototype) is served by `npm run dev` but is not part of the build.
export default defineConfig({
  // 0 = never inline assets as base64: sprites and icons stay real, cacheable files.
  build: { outDir: 'dist', assetsInlineLimit: 0 },
  test: { include: ['src/**/*.test.ts'] },
});
