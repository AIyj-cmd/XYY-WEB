import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'

const distMock = process.env.WORD_IMPORT_DIST_MOCK === '1'
export default defineConfig({
  plugins: [vue()],
  root: '.',
  resolve: distMock
    ? { alias: { '@directus/extensions-sdk': fileURLToPath(new URL('./mock/directus-sdk.ts', import.meta.url)) } }
    : undefined,
})
