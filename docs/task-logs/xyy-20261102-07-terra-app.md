# XYY-20261102-07 Terra 应用模块

Status: CODE DONE（待 Luna 独立验证与 Nova Review）。

- 新增响应提交前的公开 HTML 缓存策略：只有匿名 GET/HEAD、2xx、`text/html`、无 Cookie/Authorization/Set-Cookie 且非 API/admin/auth/CMS/GraphQL/preview 路径或 preview/draft/token 查询时设置 `public, max-age=60, s-maxage=300`；其他动态响应均为 `no-store`。策略覆盖 `writeHead` 的对象、raw array 与 status-message headers，且保留成功匿名静态非 HTML 的已有缓存头。
- 英文 15 篇已发布新闻按 slug 使用审核后的短 title/description；未来 CMS 新闻使用词边界的保守 fallback。服务页、物流数字化页与英文 About 的 metadata 同步收紧；H1、正文、新闻 Article schema 的原始事实、canonical/hreflang 与 CMS 数据未改。B2B metadata title 已按完整 title 含品牌后缀不超过 60 字符处理。
- sitemap 新闻 `lastmod` 现在优先采用可解析且不早于发布日期的 `date_updated`，否则采用 `published_at`；未捏造静态页日期，也未修改 CMS 权限或数据。
- 实施验证：Node 22 定向 Vitest 7 files / 57 tests passed；目标 Prettier、ESLint、`git diff --check` passed。首次 `npm run typecheck` 发现本任务服务输入接口把 `summary` 误设为必填，已修复；复跑无错误，仅有仓库既有 http-cache-semantics 两条和 Playwright helper 一条 warning。没有运行 build、verify、verify:release、Git、远程、CMS 或生产动作。
- 已知限制：一次误以 Vitest 加载 Playwright spec 的命令在收集阶段报错、0 tests executed；已停止，未作为验证结果。另一个旧 HSTS 7 天断言因并行 Nginx 候选已更新而失败，不属于本模块，未改其测试。Luna 应从冻结候选独立复验缓存响应、15 篇新闻/服务/About metadata、sitemap lastmod、桌面/移动详情，以及完整门禁。

## R2 缓存返工

- 修正私有路由匹配：`/api`、`/preview` 本身以及各自子路径均不可短缓存，避免先前仅以带斜杠前缀判断时遗漏根路径。
- 响应经 `writeHead` 提交时，策略现在以该次调用所提供的最终 headers 优先判断 Content-Type、Set-Cookie 与 Cache-Control；因此已有 `application/json` 和长静态缓存、随后在 `writeHead` 指定 `text/html` 的响应会得到短 HTML 缓存，而 supplied Set-Cookie 仍为 `no-store`。对象、raw array 与 status-message 签名保持覆盖。
- R2 定向验证：Node 22 下 `tests/unit/public-html-cache.test.ts` 为 20/20 passed；该两文件 Prettier、ESLint 与 `git diff --check` passed。未运行 build、完整门禁、Git、远程、CMS 或生产动作。请 Luna 独立复验 `/api`、`/preview` 根路径和 writeHead 覆盖顺序。

## 发布后公开只读核验工具

- 新增隔离证据目录 `/tmp/xyy-seo07-evidence/public-seo-tools/` 的固定目标 Python 工具、离线单测及说明。默认模式只读取 Task06 的 92 路由 HTML/解析基线、92 URL sitemap 基线和六条已批准案例候选；不会联网。`--run` 必须同时给出 Sol 填入的精确 release manifest，且没有可配置 origin、URL、method、redirect、CMS 或写入选项。
- 公开模式固定使用 apex/www 的 GET/HEAD，拒绝跨域、危险 scheme、绝对 URL、fragment 与非读取 method；不跟随 redirect。它会记录全部响应/headers/body SHA、已解析英文字段及失败 summary，并核对版本 manifest、sitemap 原 92 URL、所有公开 HTML 短缓存、39 英文 200/title/description/OG/Twitter/H1 基线、六中文案例四段候选及汉字数、hash 资源长缓存、两域 HSTS 与三组 HTTP/www 跳转。英文案例正文只可通过 Sol 提供的本地批准段落 JSON 额外核对。
- 自测：`python3 -m py_compile` 通过；`test_public_seo_readonly_check.py` 6/6 passed（目标安全、metadata/H1/social 字段、manifest/sitemap、离线基线、英文正文路径边界、失败 report）；默认 CLI 离线运行 PASS（92/92/39）。未使用 `--run`，未访问公网、SSH、CMS、Git、推送或部署。

## R3 维护预算返工

- `ServiceLanding` 将 locale-aware metadata 选择收敛为 `english-seo` 的 `serviceSeoMetadata`；英文仍走审核的服务 metadata，中文仍直接使用可见 title/description，Service schema 与 Layout 共用该 description。经典页无可见内容时的 FAQ schema 排除条件仅命名复用，逻辑不变。文件从 183 降至 179 行。
- 新闻列表 fields 提取为无依赖的 `news-list-fields` 常量，`directus-queries` 保留并继续请求 `date_updated`，从 260 降至 251 行；不会引入对 content-query 模块的循环依赖。服务 metadata 单测扩展至全部十个已审核 slug，新增 fields 回归确保 sitemap lastmod 所需字段不丢失。
- R3 自测：目标 Prettier、ESLint、`tests/unit/english-seo.test.ts`、`news-list-fields`、`news-sitemap-lastmod`、`seo-sharing` 共 4 files/11 tests，以及 `npm run check:maintainability`（984 files）和 `git diff --check` 均通过。未运行 build、full gate、Git、远程、CMS 或生产动作；待 Luna 全量 R3 重跑。

## R4 缓存指令字段值返工

- 私有缓存指令的 token 边界现在包含 `=`，因此合法 `private="X-Custom"` 与 `no-cache="X-Custom"` 和原有裸指令一样阻止公开 HTML 缓存提升；未增加通用 Cache-Control 解析器或改变其他策略。
- 两个真实 Express HTTP 回归路由确认上述下游 headers 的最终响应均为 `no-store`。R4 自测：目标 Prettier、ESLint、缓存单测 22/22、`npm run check:maintainability`（984 files）及 `git diff --check` 均通过。未运行 build/full gate、Git、远程、CMS 或生产动作；待 Luna 最终整体复验。

## 发布后公开核验工具 R2

- 只修正 `public-seo-tools` 的 `/_astro/` hash 资源预期：与 `server/static-asset-cache.mjs` 及既有页面契约一致，改为 `public, max-age=31536000, immutable`；非 hash 图片的一周缓存口径不在本工具的检查对象内。
- 新离线回归读取真实静态缓存模块契约，并以 response fixture 确认一年 immutable PASS、错误的一周 immutable FAIL。`py_compile`、工具单测 7/7（保留原 6 项）和默认离线基线（92/92/39）均通过。工具 SHA-256：`f2f04fdef2d660db1ac006ad119e9909defabcca0f61de39ec72eb28318475d4`。未使用 `--run` 或访问公网，也未改应用、执行 Git、远程、CMS 或部署。

## R5 公开资源缓存契约返工

- 静态 middleware 只在实际为成功静态资源设置公开 Cache-Control 时，以内部 Symbol 标记 response；公开 HTML 策略仅据此保留非 HTML 的静态资源缓存，即使请求带分析 Cookie 或 Authorization。任意下游 `public` JSON/header 不再被视为可信静态资源。
- `api/cms-assets` 仅对与现有 `isDirectusFileId` 相同 UUID 规则精确匹配、GET/HEAD、成功非 HTML、下游明确 `public` Cache-Control 且无 Set-Cookie/private 指令的资源保留其原 `public, max-age=300`；其他 API、无效 UUID、错误、Set-Cookie、private 指令与 POST 均是 `no-store`。没有改 Directus 权限、引用校验或取数逻辑。
- 条件请求的 304 作为已确认资源成功重验证处理：保留 trusted static/CMS 原公开缓存头，即使 304 无 Content-Type；不放宽任何未标记或非精确 CMS 的 304。新增真实 Express static + CMS 资源夹具，覆盖匿名/Cookie/Auth 的 GET/HEAD、ETag/If-None-Match 304 和各拒绝反例。R5 自测：目标 Prettier/ESLint、`public-html-cache`、新资源策略和 pagespeed 共 3 files/55 tests、`npm run check:maintainability`（985 files）及 `git diff --check` 通过。未运行 build/full gate、Git、远程、CMS 或生产动作。

## R5 typecheck 返工

- 仅为资源缓存 HTTP 回归中的 credential headers 数组声明 `readonly (HeadersInit | undefined)[]`，消除对象数组推断出的可选字段联合无法传入 `fetch` 的类型错误；请求方法、headers 值和所有断言均未改变。
- 自测：该测试文件 Prettier、ESLint、Vitest 9/9 与 `npm run typecheck`（820 files，0 errors、0 warnings、6 existing hints）通过；`git diff --check` 通过。未运行 build/full gate、Git、远程、CMS 或生产动作；待 Luna 重跑完整门禁。
