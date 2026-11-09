# XYY-20261108-01 — Terra CMS

## 2026-11-08

- 保持 `news.content` 的 Directus `input-rich-text-html` / `text` 字符串契约；未采用 EditorJS blocks。依据本任务只读字段证据 `output/qa/xyy-20261108-01/sol/editor-metadata.json`。
- 初始 Block Editor 假设已由上述字段元数据否定并撤回；最终根因是 `input-rich-text-html` 的 TipTap 归一化会将非 canonical 的导入 HTML 回写，从而触发其只读保护。
- 修复 Word 导入后的 HTML 规范化：保留标题、段落、链接、列表、表格和图片内容；将列表项、表格列/行/单元格、段落中（包括加粗/斜体嵌套）的图片、链接属性顺序转为 Directus 12.5 TipTap 的稳定回写形式。预览会明确提示表格已规范化，最终正文只在图片上传成功后写入 CMS 资产 URL。
- Nova 返工：保留并验证 `td/th` 的合法 `colspan` / `rowspan`（1–100）。规范化按跨行占位建立有效列网格，再生成 `colgroup`；网格重叠、不齐行或非法跨度会中止导入并给出可见错误，绝不降级为跨度 1。新增真实 DOCX→Mammoth 合并表头、跨行首列、单元格列表/链接/图片用例；对应 v12.5 parser round-trip 未变化，证据为 `output/qa/xyy-20261108-01/terra-cms/directus-v125-merged-table-roundtrip.json`。
- 本地按 Directus `v12.5.0`（`4f77933bf9551cac6b289576078783e189b8f4e3`）相关富文本扩展与 TipTap `3.31.3` 做实际 parser round-trip；标题、段落、强弱格式、链接、列表、段落图片和多行表格均未变化。证据见 `output/qa/xyy-20261108-01/terra-cms/directus-v125-roundtrip.json`。这不是生产后台编辑器验证。
- 入口采用 Directus 原生 `presentation-links` alias 的本地 dry-run 元数据方案：普通新闻新建/编辑表单顶端链接到内部路由 `/xyy-word-import`，不注入列表 DOM、不改现有字段。未执行 CMS schema 写入；方案、回读条件及 `/admin/`、`/cms/admin/` RouterLink base 验证见 `output/qa/xyy-20261108-01/terra-cms/presentation-links-dry-run.json`。
- `deepmerge@4.3.1` 的 GHSA-gcqx-w48m-w2h4 没有上游已发布修复。以完整 MIT 授权的本地安全回补替换仅构建期链路 `extensions-sdk → node-resolve → deepmerge`，拒绝原型键并使用安全 own-property 写入；本地回补不宣称为官方版本。隔离原包 4.3.1 已复现 null-prototype 绕过，回补测试、SDK 构建和 `npm audit` 均通过，详情见 `output/qa/xyy-20261108-01/terra-cms/deepmerge-backport.json`。

验证：在 `cms/extensions/word-import` 运行 `npm run verify`，通过（15 files / 47 tests；类型检查与扩展构建成功）；`npm audit --json` 为 0 vulnerabilities。

返工验证：合并单元格 R2 后再次运行 `npm run verify`，通过（15 files / 54 tests；类型检查和扩展构建成功）；`npm audit --json` 仍为 0 vulnerabilities。入口、摘要和本地 deepmerge 回补未在 R2 改动，哈希对照见 `output/qa/xyy-20261108-01/terra-cms/r2-span-handoff.md`。

限制：未进行远程登录、CMS 写入、权限变更、部署、发布或真实普通编辑账号验证。生产富文本实际加载仍须由 Luna 独验，再由 Nova Review。
