# XYY-20261110-02 新闻分类独立收录优化

## 授权与基线

- 用户已确认 `/contact`、`/en/contact`、`/news`、`/en/news` 在 GSC 检查正常，并明确要求继续优化前述新闻分类。
- MEDIUM：本地新闻路由、SEO 元数据、导航与 sitemap 行为调整。流程 Terra → Luna → Nova → Sol。不得提交、推送、部署或写真实 CMS/数据库。
- HEAD：`f5c45520f10a8a8751f273a74956646322ed871f`。既有 `AGENTS.md`、`DEV_STATE.md`、`docs/SOL.md` 脏修改保留；基线见 `output/seo/xyy-20261110-02/sol/baseline.json`。
- 输入：Task01 逐 URL 公开诊断已归档至 `/home/yj/data/新亦源测试归档/2026-11/XYY-20261110-01/产物/`。中文三个有内容分类为新亦源动态、行业资讯、物流干货；英文两个为 XINYIYUAN news、Industry news。

## Scope 与所有权

- Sol：本合同、`docs/SOL.md`、`DEV_STATE.md`，负责范围与最终验收。
- Terra：只实现以下业务及配套测试，写 `docs/TERRA.md` 的本任务记录；不得自行再委派。
  - `src/pages/news/index.astro`、`src/pages/en/news/index.astro`。
  - 新 `src/pages/news/category/[category].astro`、`src/pages/en/news/category/[category].astro`。
  - `src/components/news/NewsLandingIntro.astro`、`src/components/news/EnglishNewsLanding.astro`；需要复用时可新增 `NewsCategoryPage.astro`、`EnglishNewsCategoryPage.astro`，不得复制大段页面或趁机重构。
  - 新 `src/lib/news-categories.ts`、`src/lib/news-category-pages.ts`（仅按需要，保持职责清楚且不强制拆分）。
  - `src/pages/sitemap.xml.ts`。
  - `src/i18n/routes.ts` 仅在确需保持新闻导航 active 时进行精确范围调整；全站 canonical/服务器请求策略禁止修改。
  - 新 `tests/unit/news-categories.test.ts`、`tests/e2e/english-news-category-seo.spec.ts`；既有新闻分类相关断言及 `tests/helpers/english-news-fixture.ts` 可进行真实语义所需的最小适配，不放宽测试。需额外文件先向 Sol 返回原因。
- Luna：独立验证，只可修改上述测试文件（与 Terra 顺序交接）、本任务测试产物及 `docs/LUNA.md`；不改实现。
- Nova：Review 质量、安全、范围、CMS 契约、SEO 和回归，只写本任务审查及 `docs/NOVA.md`。
- 各角色只写自身范围，不能相互派任务；并非独占仓库，必须保留他人已有改动。

## 可观察验收条件

1. 五个固定分类路径正常展示对应已发布内容：中文 `/news/category/{xinyiyuan-news,industry-news,logistics-guides}`，英文 `/en/news/category/{xinyiyuan-news,industry-news}`。各页面 HTTP 200，有准确且不同的标题、description、唯一 H1、可见主题简介、自引用 canonical、相符的 OG URL 与结构化数据。
2. 对应旧 `?cat=`/`?category=` 链接 301 至新规范路径，保留 `all=1` 展开及其他非分类参数的使用语义。分类按钮链接新地址、active 正确，文章链接与现有展开功能保持。无开放重定向、循环或 404。未知新分类路径返回真实 404。
3. sitemap 为有可见已发布内容的上述分类增加规范 URL，不加入参数变体、未授权的三个空分类或成功为空的分类；既有主页面和文章条目保持。未来尚未发布文章不使分类进入 sitemap。
4. 对应中英分类仅在两侧有公开内容时声明互惠 hreflang，中文物流干货不指向空英文分类或英文总览作为等价翻译；语言切换可用且无错误配对。不得改变其他页面语言配对。
5. Directus 成功空保持为空，并从 sitemap 排除；新分类若成功空，不伪造内容、不继续作为可索引有内容分类输出。401/403/非法响应明确失败，只有既有允许的网络/超时/5xx 审核回退可继续。不改 CMS 适配器/权限/种子或真实内容。
6. 桌面与手机检查五个分类的标题/简介可见、无裁切或页面横向溢出，真实分类点击、文章点击和展开正常。原四个规范主页面、135 条联系参数归并规则及三种空分类筛选行为保持。
7. 相关单测与实际 SSR/Playwright 验证通过，Luna PASS、Nova APPROVED。仅本地改动，没有提交/部署时不把 verify:release 作为本任务范围；如执行完整 verify，显式使用 loopback CMS/站点配置，记录本次原始日志，保留真实失败。

## 验证与证据

- 使用已有本地/mock 新闻 fixture；禁止以真实 CMS 或旧远端作为构建测试源。普通 npm 审计网络不属于真实 CMS 操作。
- 复用 `output/seo/xyy-20261110-02/{terra,luna,nova,sol}/` 保存日志、测试结果和截图，不在 data 根目录建立任务目录。
- 优先无需新工作树；若必须隔离，先检查已有注册与目录，按 `/home/yj/data/新亦源测试/工作区/XYY-20261110-02/<角色>/` 创建并记录来源与状态。
- 交付包括具体文件 diff、命令/退出状态、桌面手机截图、失败重试原始证据及真实限制。无法证明上线收录，不承诺 Google 抓取或排名时间。

## 最终验收

- 状态：`LOCAL_ACCEPTED`。Terra 实施、Luna 独立 `PASS`、Nova `APPROVED`（P0/P1/P2=0/0/0），Sol 验收。本次仅本地授权，未提交、推送或部署。
- 实际业务/测试修改共 13 文件，准确清单与 SHA256 见 `output/seo/xyy-20261110-02/sol/terra-freeze.json`；没有修改全站 canonical、服务端策略、CMS 适配器、权限或内容。并行 `public/BingSiteAuth.xml` 排除。
- 完整 verify R2 exit 0：892 类型文件无错误/警告、6 既有 hints，188 文件/1352 单测及构建通过；14 项双端 E2E、R7 十组分类截图/SSR 与 R8 单边语言撤回/四主网址/联系参数检查通过。最终截图 SHA 见 `luna/r7-screenshot-sha256.txt`，Review 见 `nova/review.md`，均位于上述任务证据目录。
- 原始失败如实保留：首次维护预算 182/180 行、首轮未改动 CMS CLI 5 秒超时、补充 QA 工具 R1–R6 加载/断言/选择器错误。旧轮同名截图被覆盖，无法完整回溯，只采用 R7 最终哈希截图作视觉证据。R7 仅模拟 503，未直接探测断网。
- 截图清单一项摘要曾转录缺两位；原无效清单保留，已从现存 PNG 机械重建，Luna 与 Nova 独立校验均为 10/10。图片与业务源码未改，最终校验回执见 `sol/final-acceptance.json`。
- 验证范围为本地 loopback CMS fixture 和 Chromium 桌面/手机模拟；上线、真实 CMS 数据及 Google 重新抓取/收录属于后续发布验证范围。
