# XYY-20261027-03 — CMS 文章图片编辑

## 授权与风险

- 用户请求批量上传、批量插入文章图片，以及在当前编辑行附近打开图片功能。
- 风险 MEDIUM：Directus 原生富文本编辑界面变更。当前授权限本地源码、隔离前端测试与可审核候选；不包含推送、安装/部署、真实 CMS 写入、数据库、权限或生产配置。
- 基线 HEAD `547747700396a555ebe68f20f09e2cad824c544b`。上轮英文 SEO 的 9 个实现文件、3 个测试与日志/计划已有未提交修改；逐文件基线见 `output/cms-editor/xyy-20261027-03/sol/baseline.json`，必须保留。

## 输入与方案

- 项目记录正式 Directus 为 12.5.0；本轮公开源码以官方 tag `v12.5.0` 为依据。下载归档 SHA-256：`e22854ce040d827917cbc451cee486c6b89009835add8e0e7f8c6420ec61bc53`。
- `news.content` 与 `english_news.content` 使用 `input-rich-text-html`。该版本已使用 Tiptap 3.31.3，`tinymceOverrides` 无效，原生图片窗口将支持多图的 VUpload 限制为单图。
- 采用锁定版本的原生 Studio 源码补丁，保留其 schema、normalization、原始 HTML、权限及上传通道。不替换字段 interface、不迁移数据。此补丁增强所有使用该原生富文本界面的图片入口，不能声称仅新闻字段生效。

## Scope 与所有权

- Terra：新增 `cms/directus-12.5.0/` 下补丁、版本/文件哈希清单、离线应用校验脚本、操作说明、针对本改动的测试/前端预览夹具；实现时只修改忽略目录官方源码中 `app/src/interfaces/input-rich-text-html/input-rich-text-html.vue`、`composables/use-image.ts`、`drawers/image-drawer.vue`，以及新建局部图片工具栏组件。需要扩大文件边界先返回 Sol。
- Terra 可写 `output/cms-editor/xyy-20261027-03/terra/` 与 `docs/TERRA.md` 的本任务追加记录。原生源码工作树为 `output/cms-editor/xyy-20261027-03/sol/directus-12.5.0/`；依赖安装/构建配置由 Sol 协调，避免并行覆盖。
- Luna：仅独立测试、测试文件和 `output/cms-editor/xyy-20261027-03/luna/`、`docs/LUNA.md` 本任务记录，不改实现。
- Nova：只读 Review 与 `output/cms-editor/xyy-20261027-03/nova/`、`docs/NOVA.md` 本任务记录。
- Sol：本合同、基线、隔离依赖环境、最终验收与 `DEV_STATE.md` / `docs/SOL.md`。测试夹具出现环境故障时，可与 Luna 明确交接后修复本地 mock、原生挂载节点及通知宿主；不改产品实现，修复后由 Luna 独立复验。本轮交接记录见 `output/cms-editor/xyy-20261027-03/sol/fixture-repair.json`。
- 排除网站业务源码、字段配置/迁移、现存文章、数据库、鉴权、真实 API 调用、外部写入、生产部署及版本升级。

## Acceptance Criteria

1. 原生新增图片入口一次选择多张本地图片或图库图片；所选图片在窗口中可核对，按窗口显示次序在原光标处一次插入，前后文章文字保持。上传错误沿用原生错误提示，不伪造成功。
2. 批量插入作为一次编辑动作可撤销/重做；取消不插入，重新打开无上次残留；已上传但取消插入的文件仍留在图库，说明与原生上传语义一致。
3. 保留单图编辑、替代文字、图注、尺寸/预设及既有图片属性。批量入口不覆盖原有单图编辑行为，不改变编辑器 schema、序列化和前台图片处理。
4. 长文章底部点击正文行后，当前光标附近可见、可操作图片按钮，不需滚动到顶部；打开窗口时不丢失插入点。1440px 桌面与390px手机宽度可用，无横向溢出，键盘可操作。
5. disabled、nonEditable、comparison、normalization 锁定及原始 HTML 模式不可通过新入口绕过；销毁时清理事件监听。无编辑动作时不产生正文变更。
6. 补丁只匹配准确版本/原始文件哈希；版本或目标文件不匹配时明确拒绝。可在全新官方源码副本离线重放。归档及构建产物不纳入 Git。
7. Terra 自测后，由 Luna 独立验证多图、取消、失败、光标位置、单图/格式回归及桌面/手机界面；Nova 审阅通过；Sol 确认前轮 SEO 文件无漂移。仅用本地 mock API，不写真实 CMS。
8. 图片窗口打开期间切换集合、记录或内容版本，即使正文 HTML 完全相同，也必须关闭并丢弃待插入状态；上一窗口迟到的上传/选择事件不能影响新记录。基于实际原生 interface 已传入的 collection、primaryKey、version 验证，不新增字段或改动表单数据契约；正常正文编辑及自动草稿行为保持。

## R4 审阅返工

- Nova 对 R3 提出 P1：仅比较正文不能识别相同 HTML 的不同记录。Sol 接受该结论，沿用本 ID 返工，不验收 R3。
- Terra 仅补充 interface 已有上下文 props 的接收、图片 composable 的身份/窗口会话保护和实际 interface 回归测试，并更新交付清单；已通过的图片抽屉和浮动按钮代码保持。测试所有权包括新增 `document-identity.test.ts` 以及原生 `composables/use-image.test.ts` 的身份回归增量，须纳入补丁及哈希清单。
- 顺序仍为 Terra 自测 → Luna 定向复验 → Nova 复审 → Sol；R1–R3 失败与通过证据均保留，不以新结果覆盖历史。

## 交接证据

- 精确补丁、修改前后哈希、命令/退出码、原生编辑器与 mock 边界、截图、批量插入与撤销的实际 HTML 结果。
- 优先使用原生测试与组件；有任何 stub/缺失的真实 Studio 集成条件必须明示，不能将夹具成功称为生产可用或部署完成。
- 顺序 Terra → Luna → Nova → Sol；返工沿用此 ID。提交前 `npm run verify`、部署前 `npm run verify:release` 仍为必须门禁；本轮不自动提交或部署。
