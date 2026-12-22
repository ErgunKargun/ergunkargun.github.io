import { defineConfig } from 'astro/config';

export default defineConfig({
  // The address the site is served from. Canonical links, hreflang, the sitemap and
  // the structured data are all derived from this value.
  site: 'https://ergunkargun.github.io',
  trailingSlash: 'always',
  // Keep normal HTML whitespace rules, so "a <em>b</em>" never collapses to "ab".
  compressHTML: true,
  build: {
    // The whole stylesheet is small; inlining it saves a render-blocking request.
    inlineStylesheets: 'always',
  },
  vite: {
    build: {
      // The oldest browsers the styles are translated for, all from 2022. Newer CSS such
      // as light-dark() and nesting is rewritten so that they understand it too.
      cssTarget: ['chrome105', 'edge105', 'firefox105', 'ios15.4', 'safari15.4'],
    },
  },
  devToolbar: { enabled: false },
});
