import { defineConfig } from 'astro/config';

// Pages are emitted as /district/dhaka.html and served as /district/dhaka, so
// every address from the previous site keeps working (see deploy/ and .htaccess).
export default defineConfig({
  site: 'https://ask-bangladesh.com',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
});
