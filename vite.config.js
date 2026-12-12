import {defineConfig} from 'vite';
import {resolve} from 'node:path';
export default defineConfig({
  plugins: [{
    name: 'exclude-test-from-search',
    apply: 'serve',
    transformIndexHtml(html, context) {
      return /^\/test(?:\/|\?|$)/.test(context.originalUrl || context.path)
        ? html.replace('index,follow,max-image-preview:large', 'noindex,nofollow')
        : html;
    }
  }],
  build:{rollupOptions:{input:{main:resolve('index.html'),viewer:resolve('viewer.html')}}}});
