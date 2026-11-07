# XYY-20261107-07 — Terra Word 导入草稿

已完成本地实现：独立 Directus module 的源码、Mock API 测试与构建材料位于 `cms/extensions/word-import/`。解析在构建时嵌入模块并运行在可终止 Blob Worker；这是因为 Directus 12.5.0 仅托管注册的扩展 Rollup 块，不能假定同目录 Worker 静态文件可用。ZIP 目录与每个实际展开条目都有上限；Mammoth 结果再经白名单净化，确认前不写 CMS。

本轮实际验证：扩展 `npm run verify` 通过（`vue-tsc`、4 个 Vitest 文件 / 11 项、Directus build）；构建产物只有 `dist/index.js`，其只保留 `@directus/extensions-sdk` 与 `vue` 为宿主外部依赖，包含 Blob Worker、无 `docx.worker.js` 旁路资产。构建产物 Mock 在 390px 下实际解析含嵌入 PNG 的 DOCX，显示“已识别 1 张图片”，并在创建后计算 `/cms/content/news/100`；`worker-src 'none'` Mock 显示可见 CSP 错误。主站现有 `tests/unit/news-rich-text.test.ts` 14 项通过，其中覆盖同源 `/cms/assets/{UUID}` 的前台重写格式。

审计：`npm audit --omit=dev --json` 为 0；完整 `npm audit --json` 退出 1，剩余 3 个 low（构建期 `@directus/extensions-sdk → @rollup/plugin-node-resolve → deepmerge@4.3.1`，当前无 fix），不宣称完整审计通过。根 `npm run verify` 已实际运行但被并行首页文案变更的 `src/lib/homepage-copy.ts` 类型错误阻断，未改动该非本任务文件。详细命令与限制记录在 `output/qa/xyy-20261107-07/terra-word/self-test.md`。

未安装到任何 Directus 实例、未读取环境变量、未连接或写入 CMS/数据库/远端。隔离 Directus 12.5.0 中真实权限、宿主 CSP 覆盖和模块加载仍须由 Luna 独立验证。

R1 修复：保留 Mammoth 的 `h1`，只将 Word Title/Heading 1 抽为新闻标题；正文首段不再被默认为标题并删除。无明确标题时保留全部正文、告警并让编辑者填写标题。创建工作流现在把已上传文件保留为 `uploaded: string[]` 与 `uploadedFiles: { id, url }[]`，408/5xx/无有效文章 ID 等不确定结果锁定；仅确定拒绝状态可重试。解析开始前检查文件大小，解析期提供可见取消按钮，Abort/超时/Worker 构造失败都会终止并释放 Worker 资源。R1 实测扩展检查、构建和 8 files / 27 tests 通过，精确 ESLint 通过；`dist/index.js` 与生成 Worker 源被 root ESLint 精确忽略，扩展源码未忽略。

R2 修复：持久化 `draft.html` 继续只含 `data-word-image`，预览另行生成同源 Blob URL；重置、换文件和卸载释放 Blob，提交过程不会提前释放。Mammoth 图片转换入口增加图片数与单图字节门禁，第 13 个引用不会读取或 base64 扩张，转换后保留原有净化检查。Mock 的实际构建产物在 390px 下导入有效 PNG，预览 `naturalWidth=1`、页面无横向溢出。扩展 `npm run verify` 通过（12 files / 35 tests）；root 精确 ESLint 将在本轮交接前单独复核。
