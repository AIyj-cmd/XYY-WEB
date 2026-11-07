# XYY-20261107-07 — Luna 最终独立验证

Task ID: XYY-20261107-07

Result: PASS_LOCAL_MOCK

## Expected

- 扩展 Word 导入最终验证和扩展 `npm run verify` 通过。
- 真实 `.docx` 的标题、首段、列表、表格、链接和可解码图片可见；无标题时首段不丢失。
- 解析/取消阶段不写 CMS；本地 Blob 仅用于预览并在清除时释放；确认后只写 CMS 资源 URL。
- 503/无 ID 等未知结果锁定当前导入，重复点击不产生重复写入；明确拒绝显示失败和已上传文件明细。
- 桌面 1440 与手机 390 无新增页面/父卡片横溢，宽表格在预览容器内滚动；CSP 拒绝有可见错误。
- API base 为 `/cms/`，Directus 后台 UI base 为 `/cms/admin/`，成功后跳转 `/cms/admin/content/news/{id}`。
- 根 `npm run verify` exit 0。

## Actual

- Word 扩展行为、测试和构建通过：最终 `14 files / 39 tests`，`npm run verify` exit `0`。
- 真实 DOCX 在隔离 dist Mock 解析出标题“独立验证标题”、首段、列表、表格、安全 HTTPS 链接和 1×1 PNG；预览图片 `naturalWidth=1`，Blob URL 可见；1440 与 390 的 `scrollWidth === clientWidth`，390 review 卡片和控件均在父卡片内，预览容器 `overflow-x:auto`。
- CSP `worker-src 'none'` 显示“Word 解析工作线程未能启动；请联系管理员检查 CMS 的 worker CSP 设置。”。
- 独立挂载 UI 契约测试验证 503 未知结果后按钮/文件选择锁定，POST 仅 `/files`、`/items/news` 各一次；部分图片上传 403 时 DOM 显示已上传 UUID 和 `/cms/assets/{UUID}` 资源链接。
- 原 route FAIL 已由 Terra-word 仅修正 Mock fixture 的 `<base>` 关闭：当前 `/cms/admin/` 模拟 Directus 后台，API base 仍为 `/cms/`。确认后实际目标为 `http://127.0.0.1:4508/cms/admin/content/news/100`；Mock 未实现编辑器页面而返回 404，目标 URL 准确，不能冒称真实 CMS 编辑页成功。证据截图为 `output/qa/xyy-20261107-07/luna-final/word-r3-create-route.png`，Playwright snapshot 为 `.playwright-cli/page-2026-11-07T11-26-28-391Z.yml`。
- 根最终 `npm run verify` r3 exit `0`：typecheck 883 files / 0 errors / 6 hints，maintainability 1050 files 通过，187 files / 1343 tests、lint、assets、cache patch 和 build 均通过。首页定向复测 5 files / 31 tests exit `0`。旧 root-verify/r2 FAIL raw 仍保留，未覆盖。

## Reproduction

```text
cd /home/yj/data/website/cms/extensions/word-import
npm run verify
# exit 0

cd /home/yj/data/website
env DIRECTUS_URL=http://127.0.0.1:4508 \
  PUBLIC_DIRECTUS_URL=http://127.0.0.1:4508/cms \
  PUBLIC_SITE_URL=http://127.0.0.1:4509 \
  DIRECTUS_TOKEN=dummy DIRECTUS_CONTENT_TOKEN=dummy CI=1 npm run verify
# root-verify-r3 exit 0

# 另起隔离服务（仅 loopback）
cd /home/yj/data/website/cms/extensions/word-import
WORD_IMPORT_DIST_MOCK=1 npx vite --host 127.0.0.1 --port 4508
# Playwright: 打开 /mock/dist.html，上传
# output/qa/xyy-20261107-07/luna/word-fixture.docx，点击“确认创建草稿”
# 实际目标 http://127.0.0.1:4508/cms/admin/content/news/100；Mock 编辑页未实现而 HTTP 404
```

## Evidence

- [extension-verify-final.raw.log](../output/qa/xyy-20261107-07/luna-final/extension-verify-final.raw.log) / [exit](../output/qa/xyy-20261107-07/luna-final/extension-verify-final.exit)：扩展 check、14 files/39 tests、build，exit 0。
- [luna-final-ui-contract-final.raw.log](../output/qa/xyy-20261107-07/luna-final/luna-final-ui-contract-final.raw.log)：用户可见未知/部分上传契约，2/2，exit 0。
- [luna-word-tests.raw.log](../output/qa/xyy-20261107-07/luna-final/luna-word-tests.raw.log)：原有 5 个 Luna Word 测试文件、13/13，exit 0。
- [word-r2-desktop.png](../output/qa/xyy-20261107-07/luna-final/word-r2-desktop.png)、[word-r2-mobile.png](../output/qa/xyy-20261107-07/luna-final/word-r2-mobile.png)：1440/390 浏览器证据。
- [word-r2-csp-none.png](../output/qa/xyy-20261107-07/luna-final/word-r2-csp-none.png)：CSP 拒绝可见错误。
- [word-r3-create-route.png](../output/qa/xyy-20261107-07/luna-final/word-r3-create-route.png)：确认后的准确 `/cms/admin/content/news/100` 目标；Mock 编辑器 404 限制。
- [word-source-hash-check.raw.log](../output/qa/xyy-20261107-07/luna-final/word-source-hash-check.raw.log)：29 个 Word 冻结源码/材料 hash 全匹配，exit 0。
- [final-source-hash-check.raw.log](../output/qa/xyy-20261107-07/luna-final/final-source-hash-check.raw.log)：最终 50 个实现文件 hash 全匹配，exit 0。
- [root-verify-r3.raw.log](../output/qa/xyy-20261107-07/luna-final/root-verify-r3.raw.log) / [exit](../output/qa/xyy-20261107-07/luna-final/root-verify-r3.exit)：显式 loopback/dummy env 的完整根门禁，exit 0。
- [homepage-r1-long-zh-mobile.png](../output/qa/xyy-20261107-07/luna/homepage-r1-long-zh-mobile.png)、[homepage-custom-desktop.png](../output/qa/xyy-20261107-07/luna/homepage-custom-desktop.png)：既有 Luna 中文手机/英文桌面首屏证据。Sol 收尾核对纠正了原“CTA”标注；底部 CTA 由 Sol 另行补查，见 [中文手机](../output/playwright/xyy-20261107-07-sol/cta-zh-mobile.png)、[英文桌面](../output/playwright/xyy-20261107-07-sol/cta-en-desktop.png)，不计作 Luna 独立截图。

## Regression coverage

- Word 现有解析、预检、安全、图片门禁、Worker lifecycle、草稿契约和面板测试全量纳入扩展 verify；新增 UI 测试补足未知写结果锁定、重复点击、部分上传明细和 CMS 资源 URL 可见性。
- 首页相关定向 5 files / 31 tests 通过；根回归 187 files / 1343 tests、typecheck、lint、maintainability、assets、cache patch、build 通过。

## Remaining risks

- 这是 `PASS_LOCAL_MOCK`，不是生产验收。真实 Directus 安装、扩展注册、编辑者权限、真实 API 响应和宿主 CSP 尚未验证；CSP 仅验证隔离拒绝 Mock 的可见错误。
- Mock 未实现 `/cms/admin/content/news/{id}` 编辑器，因此浏览器在准确目标上 404；该 404 只证明目标 URL，不证明真实 CMS 编辑页可用。
- 未执行真实 CMS/数据库写入、安装、权限变更、部署、远端操作或推送。

## Limits and safety

- 只使用 `127.0.0.1:4508` loopback Mock 和 dummy Directus env；未连接、安装或写入真实 Directus/CMS/数据库，未改权限、CSP、生产环境、远端、部署或推送。
- 真实 Directus 安装、编辑者权限、宿主实际 CSP 与真实后台编辑页尚未验证；CSP 仅验证了隔离拒绝 Mock 的可见错误。
- 未修改 Word 业务实现；新增 `cms/extensions/word-import/tests/luna-final-ui-contract.test.ts`，并按 Sol 授权对 `tests/unit/homepage-copy-luna.test.ts` 作了仅类型推断修复。
