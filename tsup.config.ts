import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts', 'src/recaptchav2/index.ts', 'src/recaptchav3/index.ts'],
  format: ['cjs'],
  splitting: true,
  treeshake: true,
  publicDir: 'public',
  clean: true,
  // Support TypeScript default imports compiled to require(...).default.
  footer: { js: "Object.defineProperty(module.exports, 'default', { value: module.exports });" },
});
