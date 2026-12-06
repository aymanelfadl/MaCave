import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  prerenderConflictBehavior: 'error',
  markdown: {
    syntaxHighlight: false,
  },
});
