import { defineModule } from '@directus/extensions-sdk'

export default defineModule({
  id: 'xyy-word-import',
  name: 'Word 导入草稿',
  icon: 'upload_file',
  routes: [{ path: '', component: () => import('./word-import.vue') }],
})
