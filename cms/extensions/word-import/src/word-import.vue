<script setup lang="ts">
import { useApi } from '@directus/extensions-sdk'
import WordImportPanel from './word-import-panel.vue'

const api = useApi()
function openRecord(id: string | number) {
  const base = document.querySelector('base')?.href
  if (!base) throw new Error('CMS 缺少基础路径，无法打开新草稿。')
  window.location.assign(new URL(`content/news/${id}`, base).toString())
}
</script>

<template><private-view title="Word 导入新闻草稿"><WordImportPanel :api="api" :open-record="openRecord" /></private-view></template>
