import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Only this site's own files may load or run, and the page cannot send data to any other site.
const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "manifest-src 'self'",
  "connect-src 'self'",
  "worker-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

// Build only: the dev server needs inline scripts that this policy blocks.
const securityPolicy = {
  name: 'security-policy',
  apply: 'build',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' },
  ],
}

export default defineConfig({
  // Relative base: works at https://<username>.github.io/<any-repo-name>/ with nothing to edit.
  base: './',
  // GitHub counts every publish, so the version shown in the app goes up by itself.
  define: { __VERSION__: JSON.stringify(process.env.GITHUB_RUN_NUMBER ?? 'test') },
  plugins: [react(), tailwindcss(), securityPolicy],
})
