# XYY-20261027-02 — 英文关于页品牌识别与站内链接

风险：MEDIUM。沿用本会话只读诊断 ID；用户明确同意按建议进行调整，授权本地网站修改。范围限英文关于页可见品牌信息与 SEO、英文首页和案例总览的公司介绍内链。Terra → Luna → Nova → Sol 顺序执行。

## 基线与输入

- HEAD：`547747700396a555ebe68f20f09e2cad824c544b`；开始时工作区干净。
- 已读取当前 AGENTS.md、DEV_STATE.md、Sol 相关日志；沿用本会话已核验的 Google 标题、Organization、站点名称及抓取官方资料。
- 公开页面已具备 canonical、hreflang、Organization 别名及 sitemap。根首页 WebSite 和已有组织信息保持；没有经核实的外部官方账号，不新增 sameAs。
- 英文简介仅在 CMS 来源精确匹配已审核中文内容时显示；空内容、自定义内容及未审核来源的处理保持。

## Scope 与所有权

- Sol：本合同、DEV_STATE.md、docs/SOL.md 和 `output/seo/xyy-20261027-02/sol/`。负责调度、最终 diff 与视觉验收。
- Terra：仅可修改 `src/pages/en/about.astro`、`src/components/layout/DocumentHead.astro`、`src/components/about/AboutHero.astro`、`src/i18n/about-ui.ts`、`src/i18n/about-content.ts`、`src/styles/about-stage.css`、`src/styles/about-stage-responsive.css`、`src/components/home/HomeCapabilityStats.astro`、`src/components/cases/CasesHero.astro`；必要时更新 `tests/e2e/brand-identity.spec.ts`、`tests/unit/english-about-content.test.ts`、`tests/unit/english-about-ui.test.ts`、`tests/unit/seo-sharing.test.ts` 中受影响的断言。只写自身 docs/TERRA.md 增量及任务 terra 证据。
- Luna：独立验证最终候选，可写 `tests/e2e/english-about-seo.spec.ts`、docs/LUNA.md 增量及任务 luna 证据/隔离验证配置，不改实现及既有断言。
- Nova：只读审阅代码与证据，仅写 docs/NOVA.md 增量及任务 nova 证据。
- 各角色不是独占工作区，不覆盖他人修改；需要额外文件时返回 Sol。子代理不得再委派。

## 实现要求与排除项

1. 英文关于页最终标题为 `About XINYIYUAN Supply Chain | Apparel Fulfilment in China`，品牌仅出现一次，OG/Twitter 标题一致。允许 DocumentHead 对已含完整英文品牌名的标题避免再次追加；已有其他页面标题应保持。
2. 英文关于页唯一可见 H1 为 `About XINYIYUAN Supply Chain`，现有宣传语降为普通副标题。保留视频、图片、探索弹层与既有内容；局部英文排版调整需适应手机，中文结构/视觉保持。
3. 已审核英文简介以公司身份、广州/中国及鞋服仓储、质检、履约、退货业务为重点；不新增资质、数字、注册名或服务保证，不改中文来源及精确匹配规则。
4. 英文首页运营介绍与英文案例首屏各增加一条可见的 `About XINYIYUAN Supply Chain` 链接，准确指向 `/en/about`，具备清晰键盘焦点；保留原咨询与案例按钮。中文页不增加该链接。
5. 排除真实 CMS/数据库读取或写入、迁移、站外账号操作、Search Console 提交、推送、提交、任何环境部署、生产配置、DNS/TLS/权限、依赖和无关重构。禁止访问退役目标；验证只用隔离 loopback 假依赖。不得发送真实统计或询盘。

## 可观察验收条件

- 实际本地 HTML 中新 title、OG/Twitter、唯一 H1、宣传语及简介符合上述要求；canonical/hreflang、Organization 标识/别名/现有属性与基线保持；英文首页/案例及中文对照页原标题不变。
- 两个正文内链可见、可聚焦且点击可到达关于页；中文对照无新增英文入口，现有关键咨询/浏览入口保持。
- 桌面 1440、手机 390 和窄屏 360 下标题与链接无横溢、遮挡或裁切，关于页弹层/关闭及视频控制可用，无新增浏览器错误；正文核心信息在禁用 JS 时可读。
- 已有英文简介来源匹配、空/变更来源行为保持，相关单测、类型检查、目标格式/Lint、维护预算检查通过。对修改过的共享标题逻辑需有真实渲染的未受影响路由对照。
- Luna 独立 PASS，Nova APPROVED，Sol 核对最终差异、截图与保护文件。此轮不提交/部署，不要求无关全量发布门禁；如后续提交/部署，分别必须执行 verify/verify:release。

## 证据与交接

- 输出具体命令、退出码、最终文件哈希、截图及限制；失败保留并区分实现/测试/环境原因。
- 独立临时运行环境不得加载主目录真实 `.env`；沿用已有本地假 CMS 模式，浏览器屏蔽非 loopback 请求。不得停止现有 4321/8055 服务。
- 不宣称 Google 已抓取、排名提升、站点名称采用或已上线。
