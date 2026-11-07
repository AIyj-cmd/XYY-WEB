import { createApp, h } from 'vue'
import type { Component } from 'vue'
// @ts-expect-error built extension artifact has no declaration file by design.
import extension from '../dist/index.js'

const PrivateView = {
  props: { title: { type: String, required: false } },
  setup(_: unknown, { slots }: { slots: { default?: () => unknown } }) {
    return () => h('main', { class: 'private-view-mock' }, slots.default?.() as never)
  },
}

const route = extension.routes[0]
if (!route) throw new Error('构建产物没有 Word 导入路由。')
route.component().then(({ default: WordImport }: { default: Component }) => {
  createApp({ render: () => h(WordImport) }).component('private-view', PrivateView).mount('#app')
})
