import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { private?: boolean };

// Relative base, so the build works at utkarshraj11.github.io/grove-glyphs/ or anywhere else.
export default defineConfig({
  root: 'site',
  base: './',
  // Nobody should be offered "npx grove-glyphs" before it exists.
  define: { __ON_NPM__: JSON.stringify(!pkg.private) },
  plugins: [react()],
  build: { outDir: '../dist-site', emptyOutDir: true },
});
