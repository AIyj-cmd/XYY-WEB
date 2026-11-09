# XYY-20261108-01 内容维护与页面遗留问题修复

## 合同

- 风险：HIGH（导入内容安全、编辑器契约与依赖修补）；实现范围为本地仓库修复和隔离验证。
- 用户要求：跳过普通编辑账号验证，修复已列出的其他问题。用户已答复保留自动摘录，本次不接入大模型。
- 初始基线：HEAD `4bae250bde4e14fa4b4e71f5a8b34a646039590b`；工作区干净。线上应用仍以 Task08 已验收的 `66b739a` 记录为准，本任务未作远程变更。
- Scope：Word 导入正文与 Directus 12.5 编辑器兼容、导入入口可发现性；英文退货/后整统计文字重叠、华南标题窄列、直播移动端第三标签点击与焦点；最近报告中页面性能/评分告警的具体成因；Word 扩展构建链 3 项 low 的可验证修复。
- 排除：普通账号验证和权限变更、现有文章批量转换或删除、CMS Schema/内容写入、数据库、服务器配置、CDN、业务数字和内容重写、无关重构。先完成可审阅修复；本任务不执行新的远程写入。

## 所有权与流程

- Sol：本合同、`DEV_STATE.md` 与 `docs/SOL.md` 本任务记录；范围协调与验收。证据根目录 `output/qa/xyy-20261108-01/`。
- Terra CMS：`cms/extensions/word-import/**` 的业务实现、构建依赖和相关单测；如需新增独立 CMS 导航扩展或其他目录，先报告 Sol。日志 `docs/TERRA-xyy-20261108-01-cms.md`。
- Terra Front：下列问题对应的服务组件/样式/脚本及定向测试；先报告具体文件后实施，避开 CMS 目录。性能实现需结合当前测量单独收窄文件。日志 `docs/TERRA-xyy-20261108-01-front.md`。
- Luna：独立基线调查和完成后的功能/性能验证，只改本任务测试和证据，不改业务源码；日志 `docs/LUNA-xyy-20261108-01.md`。
- Nova：在 Luna 通过后审核源码、内容安全、依赖和范围；不改实现。日志 `docs/NOVA-xyy-20261108-01.md`。
- 子代理不得再委派；保留其他并行改动。相互独立的 CMS 与服务页面修复可以并行，实施后依次独验、Review、Sol 验收。

## Acceptance Criteria

1. 构造含标题、段落、列表、表格及图片的 DOCX，经实际导入链得到的 HTML 在匹配 Directus 12.5 编辑器规则的验证中可编辑；正文/图片/链接语义保留，不放宽不安全内容过滤、不自动发布、不改已有文章。若缺少真实编辑器环境，明确列出已验证边界，不冒称生产修复。
2. 管理员常规文章维护路径有可见、可理解的 Word 导入入口；当前导入模块本身保持可用，遵守宿主 API 而不依赖脆弱 DOM 注入。实际可行的最小方案由调查确定。
3. 英文退货/后整统计不重叠、华南标题可读，390px 直播第三标签能鼠标/触摸模拟点击并有可见键盘焦点；相关页面中英文、桌面/手机验证，无新增横向溢出。
4. 复核最近 18 项 Lighthouse 告警的实际类别和路由，按同环境基线修复具体成因，不降低门槛、不靠删除内容/关闭动效消除问题。性能前后证据真实可比，残余项逐条说明。
5. 扩展依赖审计中既有 3 项 low 消除，或给出确切无可用安全修复的阻塞证据；不能通过忽略告警、移除审计或不兼容强制升级声称修复。构建、类型和导入行为验证通过。
6. 实施后相关自动测试、页面桌面/手机检查、扩展 verify、主站 `npm run verify` 通过；Luna 独验和 Nova Review 完成。仅在有提交/发布时执行相应额外闸门并明确区分本地和线上状态。

## 输入与证据

使用当前源码、Task08 的 Word 实测及 Lighthouse 归档、Task02/03 的具体页面故障记录。只读本任务相关材料，不重复历史发布流程；原失败记录保留，新结果单独记录。

## 已确认的实现边界

- 前端首批仅 `src/styles/service-redesign/{returns-content,repair-verification,south-nodes,live-layout}.css` 与 `tests/e2e/{service-redesign,service-redesign-repair,service-redesign-south,service-redesign-live}.spec.ts`。
- Sol 对正式环境只发出一次 `GET /fields/news/content`，HTTP 200，确认 `type=text`、`interface=input-rich-text-html`、`options=null`，写请求为 0。证据 `sol/editor-metadata.json`。必须保持现有 HTML string 契约，不能用 EditorJS blocks 对象替换。
- 入口优先调查 Directus 原生展示字段链接，放在新建/编辑文章的常规路径；如需新字段，仅在本地准备准确变更与回读方案，远程执行另行核对授权。
- Luna 从 Task08 准确 48 份报告解析：18 条告警为 16 条 CI 主动 noindex 导致的 SEO 评分、首页桌面/手机各 1 条无效 `<picture><source src>` 导致的 best-practices 评分。保留 CI 收录保护，不将其当生产 SEO 故障或降低阈值。
- 前端追加准确范围：`HomeHero.astro` 移除 picture source 无效 src；`AboutHeroMedia.astro` 与 `src/data/product/video-sections.ts` 仅切换同尺寸 WebP 海报（About 1 张、产品实际引用 6 张，保留原 JPG）；`scripts/generate-video-posters.mjs` 和 `scripts/check-public-assets.mjs` 提供固定资源生成/校验；`tests/e2e/home-picture.spec.ts` 与必要产品视频测试验证实际图片选择和原加载行为。不改视频、预加载策略或公共图片 helper。
- 最终直播复测发现真实竞态后，Sol 将 Terra 所有权最小扩展到 `src/scripts/service-redesign/live-stages.ts` 及必要的直播行为回归测试：替换先于首帧结束的固定 180ms 状态清理，按实际动画完成/取消清理，并保护快速切换和 reduced-motion。不改动画时长、不放宽原断言、不扩展其他页面。

## 验证记录

- 前端初稿虽消除重叠，但 Sol 目视发现英文统计说明仍窄列断词；已在原两份 CSS 范围返工为上下排列，14 项复测通过，Sol 再次目视确认。Luna 前端独立功能 R1 在 28 个路由/宽度组合验证无横溢，并验证英文统计可读、华南标题与直播第三标签点击/焦点。
- 七张海报同尺寸 WebP 总量从 758,769 B 降至 519,474 B；其中产品六图从 557,114 B 降至 327,974 B。以上是资源体积，不能据此直接宣称 LCP 改善。
- CMS R1 自测及 Luna 测试通过后，Nova 发现合并单元格跨度丢失并给出 `CMS_REJECTED_P1_TABLE_SPAN_LOSS`。R2 保留有效 colspan/rowspan，并按跨行占位计算逻辑列；非法或冲突网格明确拒绝。Luna 亲自执行准确版本 parser 的五类回写、实际 DOCX 组合测试及完整扩展 verify（54 项测试、类型与构建），均通过；Nova `CMS_APPROVED_LOCAL_WITH_LIMITATIONS`，R1 阻断项关闭。原失败和证据限制保留。
- 入口追加只读预检确认 `news.word_import_link` 不存在、根字段最小 sort 为 1。准确本地计划为新增 native `presentation-links` alias、sort=0、内部链接 `/xyy-word-import`。见 `sol/presentation-links-concrete-plan.json`；本任务远程仅两次字段元数据 GET，未产生写入。
- Luna 性能候选在 Chrome 155 / loopback 下完成 About、Product 双端各三次及首页双端诊断。首页无效 source 告警消失，best-practices 为 1；16 条 CI noindex 评分告警属于预期保护。About 总传输量仍上升、LCP 样本不构成因果证明，不能称所有性能问题已解决。Nova `PERFORMANCE_APPROVED_LOCAL_WITH_METRICS`。
- 主站完整 `npm run verify` R1 因新增测试的 DOM 类型声明失败；已修复为 HTMLImageElement，并将超预算的响应式样式和测试原样拆至独立文件，保持导入级联顺序与断言。R2 exit 0：886 类型文件无错误/警告、6 既有提示，1054 文件维护预算、187 文件/1349 单测及构建通过。原 stderr 的 `Terminated` 行和 loopback CMS 网络回退提示保留，不以单行日志替代完整退出状态和下游结果。
- 最终机械拆分增量：CSS 拼接后与拆分前冻结字节完全一致，最终源码与 Sol 清单一致，主站及说明文档格式检查通过。Luna 定向 E2E 为 5/6；直播既有动画事件探针两次未取得 `animationstart` 记录，实际标签选中/面板显示正常。准确旧基线 `4bae250` 在同配置下该测试 1/1 通过，当前为 `NEEDS_CLASSIFICATION`；Sol 已交 Terra 仅定位本次候选差异，不把失败归为已证实的环境/时序问题，也不删除或放宽断言。
- Terra 随后的浏览器事件记录证实：同一候选存在首帧前 180ms 定时器先清理进入标记的竞态；失败时计算样式正确、动画已 running、reduced-motion=false，却在两次 requestAnimationFrame 之间丢失进入标记且未派发 animationstart。原测试三次为 1 PASS / 2 FAIL，直接诊断三次为 2 正常 / 1 复现。按上述最小运行时范围修复，须独立复测及 Nova 复审后才能验收。
- 直播返工最终仅增加运行时与一个回归测试文件：下一帧取得准确 CSSAnimation 实例并按 finished 完成/取消清理，以代次隔离旧回调。Luna 在准确 HEAD 加最终 44 文件的隔离候选中独立运行双端 6/6 通过，覆盖 240ms 首帧阻塞、同帧快速切换、减弱动效、390px 点击/焦点与无 JS 回退。证据 `luna/ui-r1/animation-independent-r4.json`。
- 整体验证 R3 因新增回归测试空循环写法的 lint 失败，已作等价语法修正且断言保持。R4 类型、lint、维护预算和资源检查通过，两个未改动的 CMS 初始化 CLI 单测在 5000ms 上限超时（1347/1349 通过）；原失败保留。浏览器测试结束后，R5 以当前 Vitest 支持的 `VITEST_MAX_WORKERS=1` 串行执行完整 verify，不改变超时、断言或测试覆盖，最终 exit 0：887 类型文件无错误/警告、6 既有提示、1055 文件预算、187 文件/1349 单测及构建通过。

## 本地验收结果

Sol 接受本地代码修复，Nova 最终 `APPROVED_LOCAL_CANDIDATE_WITH_LIMITATIONS`，P0/P1 为 0。直播首帧竞态阻断已关闭，先前 FAIL/REJECTED 记录保留。最终 44 文件清单为 `sol/final-source-manifest-r4.json`，主站验证、格式和哈希核对见 `sol/final-verification.json`；最终 Nova 证据为 `nova/final-aggregate-r4-review.json`。

AC2 的线上可见入口尚未实施，当前仅验收下方准确配置方案；没有把“已准备”算作按钮已上线。其他本地修复符合约定证据边界，普通账号仍跳过、摘要仍为自动摘录。生产编辑器保存、正式入口配置、推送和部署均未执行，`verify:release` 也未执行。保留的维护风险为 deepmerge 本地回补的上游跟踪，以及海报生成 `--check` 尚未接入常规 verify；性能样本与真实生产表现的限制保持。

## 待上线的准确入口配置

目标为正式 `8.138.148.179` 的 Directus `news` 表单。下述变更尚未执行；它是一个无数据列的展示字段，不涉及文章正文、文章数量或已有字段。执行前重新读取 `/fields/news`，确认同名字段仍不存在且根字段最小 sort 仍为 1；若状态变化，停止并核对，不能直接覆盖。

```json
{
  "field": "word_import_link",
  "type": "alias",
  "schema": null,
  "meta": {
    "interface": "presentation-links",
    "special": ["alias", "no-data"],
    "group": null,
    "sort": 0,
    "options": {
      "links": [
        {
          "label": "从 Word 导入新闻草稿",
          "icon": "upload_file",
          "type": "primary",
          "actionType": "url",
          "url": "/xyy-word-import"
        }
      ]
    }
  }
}
```

写入动作是 `POST /fields/news`；成功后 `GET /fields/news/word_import_link` 核对上述字段，随后只读打开新闻新建/编辑表单确认入口并点击到现有模块。内部路径由 Directus router 加后台 base，在当前环境得到 `/admin/xyy-word-import`。不得把 `/admin/` 重复写入配置。该 CMS 元数据写入仍需单独明确授权；当前验收仅覆盖本地代码与准确配置方案，不代表入口已上线。
