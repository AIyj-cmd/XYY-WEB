# Word 导入新闻草稿

这是面向 Directus 12.5.0 的独立后台模块。它只把本机 `.docx` 变为可继续编辑的中文 `news` 草稿，绝不自动发布、覆盖既有文章或调用已经移除的新闻批量发布接口。

本地修复 `XYY-20261108-01` 尚未发布：新增与 Directus 12.5 富文本编辑器匹配的 HTML 规范化，保留列表、图片和表格的合法合并单元格；非法跨度或冲突网格会明确拒绝。准确版本的本地 parser 回写和扩展独立验证已通过，仍需与下方正式环境记录区分。摘要保持正文开头自动摘录。

## 编辑者操作

1. 在后台模块栏打开“Word 导入草稿”，选择本机 `.docx`。
2. 在预览中修改标题、URL 标识、分类和摘要，检查正文、嵌入图片和告警。预览图片仅使用浏览器本地 Blob URL；取消、换文件或离开模块会释放它们。解析或取消期间没有 CMS 写请求。
3. 点击“确认创建草稿”后，模块才用当前登录编辑者权限上传嵌入图片并创建 `status=draft`、`published_at=null` 的新闻记录，再打开该记录。
4. 按既有新闻编辑和审核流程补充封面、检查内容并手动发布。当前 Directus 12.5 可能因正文格式兼容而显示只读提示，需要先选择编辑方式；本次正式验证未执行正文转换或编辑保存。

旧 `.doc`、包含宏、损坏、伪装格式、外部资源关系或超过限制的文件会拒绝。Mammoth 生成的 HTML 则经过白名单净化：危险标签、属性、外部图片和执行式链接会移除并告警，不将其当作“文件一律拒绝”。若写入结果未知，模块锁定本次操作避免重复文章，并列出已知成功上传的文件 ID 与链接；仍可能存在无法确认是否已创建的文件，编辑者应按标题和这些文件在 CMS 中检查。

## 安全边界

- 限制：12 MB 压缩输入、300 个 ZIP 条目、24 MB 展开数据、100:1 压缩比、12 张图片、单图 5 MB、10 秒解析。Mammoth 读图前就执行图片数量与单图字节门禁；第 13 个引用不会读取或 base64 扩张，净化阶段仍保留后置检查。
- ZIP 中央目录只作第一道检查；解析关系文件会再次实际展开并按预算计数。宏、ZIP64、加密和外部资源关系会拒绝；仅 HTTP(S) 超链接作为正文链接保留，绝不由模块请求。
- DOCX 在可终止 Blob Worker 中解析，超时将终止 Worker。Directus 12.5.0 只会托管注册的 Rollup 扩展块，不能假定同目录 `docx.worker.js` 可访问；因此构建时将 Worker 文本嵌入模块，运行时从 Blob 创建。官方默认 CSP 含 `worker-src 'self' blob:`；若实际 CMS 覆盖 CSP 并阻止 Blob Worker，界面会明确报错，本交付不更改 CSP。
- Mammoth 输出再经白名单净化，文档自带 style map 禁用。只保留标题、段落、列表、表格、安全链接和 png/jpeg/gif/webp 嵌入图片；脚本/样式等标签本身、事件属性、外部图片和执行式链接不会以可执行标记进入正文。被移除标签中的普通文本是否保留取决于白名单展开规则，不把它宣称为“所有脚本文字都删除”。
- 图片上传后正文根据当前登录 API 的同源 `baseURL` 写入完整资源 URL（例如 `https://当前后台域名/cms/assets/{uuid}`），不会误把后台在 `/cms` 的资源写成根路径 `/assets/{uuid}`，也不硬编码公开域名。草稿正文不会保存任何预览 `blob:` 或 `data:` URL。

## 开发与验证

```bash
npm ci
npm run verify
npm run mock
# 使用实际 dist/index.js 的本地宿主 shim（隔离验证，不是 Directus 安装）
npm run mock:dist
```

从仓库根目录也可运行 `npm run cms:word-import:verify`、`npm run cms:word-import:mock`。源码 Mock 固定监听 `http://127.0.0.1:4397/mock/`，使用内存 API；选择本机测试 `.docx` 后，可在桌面或窄屏浏览器验证预览和创建跳转。`/mock/csp-none.html` 刻意拒绝 Worker，供验证可见错误。`npm run mock:dist` 会重建并在 `http://127.0.0.1:4398/mock/dist.html` 载入实际 `dist/index.js`；`/mock/dist-csp-none.html` 验证构建产物在 CSP 拒绝时的可见错误。两种 Mock 都不是 Directus 安装/权限成功。

`npm audit` 需分开读取：`mammoth`、`jszip` 是解析时实际打包依赖；Directus SDK、Vue、Vite、Vitest、TypeScript 与 jsdom 仅用于构建、类型或测试。原构建依赖链 `@directus/extensions-sdk → @rollup/plugin-node-resolve → deepmerge@4.3.1` 的 3 项 low 已通过[本地安全回补](vendor/deepmerge/README.md)处理，当前本地完整审计为 0 vulnerabilities；回补不是上游官方发行版，漏洞复现和兼容测试是审计结果之外的修复依据。部署只复制审阅后的 `dist/` 和扩展元数据，不复制开发 `node_modules` 或源码依赖树。

## 安装（待单独授权）

1. 在隔离 Directus 12.5.0 环境中构建并检查 `dist/index.js`。构建产物仅含模块 bundle；没有需要由宿主另行路由的 `docx.worker.js`。
2. 按该环境既有扩展发布方式仅安装审阅后的 `dist/index.js` 和必要元数据，显式启用模块栏入口。安装后在浏览器 Network 中确认 Directus 实际注册并加载模块块；Blob Worker 不应产生额外 HTTP 静态文件请求。
3. 用非管理员新闻编辑者验证 `directus_files` 创建、`news` 创建、403、实际 CSP 与网络未知结果的处理；还应确认宿主 CSP 未覆盖掉 Blob Worker/图片预览所需的 `blob:`。不得额外授予权限，也不得升级宿主 Vue。
4. 隔离环境验收通过后，单独申请真实 CMS 的安装、权限和发布授权。

最初本地交付阶段未执行真实安装；随后 Task08 已完成下方记录的正式启用。上述步骤用于其他环境，不能据此扩大当前授权。

## 本次正式启用记录

Task XYY-20261107-08 已在 8.138.148.179 安装启用。当前后台是 `https://56xyy.com/admin/`，API 位于根路径，实际图片地址为同源 `/assets/{uuid}`。真实管理员会话已完成一次 Word 图片上传、中文未发布草稿创建、内容回读和编辑页打开；仅该测试草稿及图片已按准确 ID 删除，原有 27 篇文章保持。非管理员权限和编辑器格式转换未测试。详见 [内容维护说明](../../../docs/CONTENT_MAINTENANCE.md)。
