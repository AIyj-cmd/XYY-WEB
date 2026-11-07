import { createApp, h } from 'vue'
import WordImportPanel from '../src/word-import-panel.vue'
import { api, openRecord } from './api'

createApp({
  render: () => h(WordImportPanel, {
    api,
    openRecord,
  }),
}).mount('#app')
