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
  devToolbar: { enabled: false },
});
