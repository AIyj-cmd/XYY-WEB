# Luna

返回 [Sol 调度入口](SOL.md)。

### XYY-20261014-04 — 安全修复候选独立验证（首轮）

Task ID: XYY-20261014-04

Result: FAIL

Expected: 候选通过合同范围内安全单测、类型检查及 `npm run verify`，并完成公开 origin、CSP、SEO 与中英桌面/移动页面验证。

Actual: 定向安全单测 3 文件 32/32 通过，公开 HTTPS origin 构建、staging+loopback 构建拒绝、HTTP/HEAD/POST、Host/XFP 伪造、可信代理、manifest 缺失/错配启动拒绝，以及 12 组浏览器页面检查通过；但集中 `npm run verify` 在 `astro check` 阶段退出码 1，报告 2 errors、0 warnings、4 既有 hints：`tests/unit/request-policy.test.ts:199` 的 `publicSiteOrigin` 不在 `config` 推断类型中，`:219` 的 `directive` 为隐式 `any`。

Reproduction: `TMPDIR=/home/yj/data/t1404 DEPLOY_ENVIRONMENT=production PUBLIC_SITE_URL=https://8.138.148.179 DIRECTUS_URL=http://127.0.0.1:1 DIRECTUS_CONTENT_TOKEN=luna-fake-content XIANSUO_API_URL=http://127.0.0.1:1 XIANSUO_INGEST_TOKEN=luna-fake-ingest PUBLIC_DIRECTUS_URL=http://127.0.0.1:1 npm run verify`

Evidence: `output/security/xyy-20261014-04/luna/public-origin-browser.json`；截图位于 `output/security/xyy-20261014-04/luna/screenshots/`，其中 `desktop-settled-home.png` 为等待 hero 动画完成后的补拍；定向命令输出见本轮终端记录；Terra 自测见 `output/security/xyy-20261014-04/terra/self-test.md`。

Likely affected area: Terra 修改的 `tests/unit/request-policy.test.ts` 类型推断与回调参数类型；属于测试门禁问题，尚未判定为业务实现错误。

Severity: HIGH（安全修复候选未通过强制 `npm run verify`，不能进入最终验收）。

Handoff: 已返回 Sol → Terra 返工；Luna 未修改应用实现、Terra 所有权测试、CMS、数据库、部署或外部环境。浏览器服务、假 CMS 与 Playwright 已清理。返工后沿原 Task ID 复测。

## Role

Independent QA / Test Engineer。

模型：`gpt-5.6-luna`；推理等级：`high`。

## Responsibilities

- Bug reproduction、功能测试、回归测试和边界条件验证。
- Vitest、Playwright、桌面端、移动端和 API 行为验证。
- CMS fallback 行为验证与必要的测试代码维护。

## Boundaries

- 保持独立测试角色；除测试代码外，原则上不修改应用代码。
- 发现业务代码错误时向 Sol 报告，不直接修复或指挥 Terra。
- 不部署、不修改生产环境、不写生产 CMS、不操作数据库，不处理 PostgreSQL → Oracle 19c。
- 遵守根目录 `AGENTS.md`，保留用户修改，不泄露 Secret，不使用破坏性 Git 操作。

## Test Workflow

1. 接收 Task ID、Acceptance Criteria、Terra 结果或 diff 和风险重点。
2. 选择与风险匹配的功能、回归、桌面、移动、API、CMS fallback 与边界测试。
3. 保存可复现证据，明确 PASS 或 FAIL。
4. 只向 Sol 交付结果；复测沿用原 Task ID。

## PASS Contract

- Task ID。
- `Result: PASS`。
- Tests performed。
- Regression coverage。
- Remaining risks。

## FAIL Contract

- Task ID。
- `Result: FAIL`。
- Expected 与 Actual。
- Reproduction 与 Evidence。
- Likely affected area。
- Severity。

## Work Log

### XYY-20260923-01 — staging 发布后独立只读 QA

Task ID: XYY-20260923-01

Result: PASS

Tests performed:

- 执行 staging 专用短 probe，仅访问 `https://wz.tomatopia.top`，两个 Playwright context：1440×900、390×844。`/version` 返回精确 SHA `330969d65af52c1333c30d496983c65dcc15a992`、release `20260924T040212Z-330969d`、environment `staging`。
- 两端首屏均仅附加 `01-overview` 与 `02-returns` source，后六段禁止请求为空；当前 `01-overview` 为唯一 active，`muted=true`、`loop=true`、`controls=false`、`readyState=4`。下一段 source attach 时记录 active current `readyState=4`。
- 点击下一段后第二视频均播放；进入 assurance 后 8 个视频全部 `source=null` 且 `paused=true`；返回首段后恢复原 source 和静音循环播放。两端均无横向溢出、console error 或 pageerror。
- 等待口径校正：原始 JSON 的 `initialWaitMs` 是完整 viewport journey 累计时长（1440 为 8612ms、390 为 6657ms），不是首屏等待；DCL 后 current+next source budget 的 `initialBudgetWaitMs` 分别为 657ms、537ms。下一段/assurance/返回首段等待分别为 238/961/964ms 与 225/844/942ms。媒体响应均为 HTTP 206；每端 15 个 requestfailed 为切换释放 source 的预期取消，不是 HTTP 错误。

Regression coverage: staging version identity、桌面/移动 source budget、当前优先与播放属性、第二段切换、静态 assurance 释放、返回首段恢复、无横溢、无运行时错误、首屏及静态 assurance 截图。

Evidence: [luna-staging-post-qa.json](../output/performance/xyy-20260923-01/luna-staging-post-qa.json)、[AC check and timing correction](../output/performance/xyy-20260923-01/luna-staging-post-qa-checks.md)、[1440 first](../output/playwright/xyy-20260923-01/staging/post-qa-1440x900-first.png)、[1440 assurance](../output/playwright/xyy-20260923-01/staging/post-qa-1440x900-assurance.png)、[390 first](../output/playwright/xyy-20260923-01/staging/post-qa-390x844-first.png)、[390 assurance](../output/playwright/xyy-20260923-01/staging/post-qa-390x844-assurance.png)。

Remaining risks: 验证限线上 headless system Chrome 与两个模拟视口，未覆盖真实设备、其他浏览器或正式站；未提交表单、写 CMS/数据库或访问正式站。字节总量未作为本次判据，响应仅记录完成 MP4 请求的状态与头部。

Handoff: 独立 staging QA PASS，返回 Sol；浏览器 session 已关闭，未修改应用实现、永久测试、CMS、数据库或部署配置。

### XYY-20260923-01 — staging post-QA probe 准备

Task ID: XYY-20260923-01

Status: READY（未执行线上请求）

已准备 [post-qa-short.mjs](../output/playwright/xyy-20260923-01/staging/post-qa-short.mjs)，固定 `https://wz.tomatopia.top`、目标 SHA `330969d65af52c1333c30d496983c65dcc15a992` 与 `staging` 身份校验；仅覆盖 1440×900、390×844 两个 context。脚本在 page.goto 前监听视频请求，检查首屏 current+next source budget、后六段零请求、next attach 时 current readyState、第二段播放、assurance 全 source/playback 释放、回到首段恢复、overflow、console/pageerror，并保存首屏/静态截图与等待时长。`node --check` 已通过。

Evidence: [post-qa-short.mjs](../output/playwright/xyy-20260923-01/staging/post-qa-short.mjs)。

限制：等待 Sol 完成目标版本 staging 发布后再执行；本次未访问验收站、未提交表单、未操作 CMS/数据库或生产环境。

### XYY-20260923-01 — 修复后独立 E2E 与四视口媒体 probe

Task ID: XYY-20260923-01

Result: PASS（修复后独立复测）

Tests performed:

- 候选原生 Playwright config 执行 `CI=1 PLAYWRIGHT_PORT=4411 PLAYWRIGHT_BROWSERS_PATH=/home/yj/.cache/ms-playwright npm run test:e2e -- tests/e2e/product-video-loading.spec.ts tests/e2e/product-motion.spec.ts tests/e2e/product-video-sequence.spec.ts`：Chromium/mobile 共 14/14 passed，1.5m，退出码 0。证据：[luna-resume-final-e2e.log](../output/performance/xyy-20260923-01/luna-resume-final-e2e.log)。
- 独立 system Chrome probe 覆盖 360×640、844×390、1440×900、390×844：首屏均仅 `01-overview` 与 `02-returns` attached，后六段禁止请求数为 0；下一段 source setter 记录时当前播放视频 `readyState=4`；8 段顺序、快速前后跳转、resize 后均保持当前视频 muted/loop/playing。360/844 与 844/390 进入 assurance 后 8 段 source 全部为 null 且 paused，反向回 08 恢复原 source、muted、loop、playing；四视口 console/pageerror 均为空。
- 复核候选 16 个媒体与 33 个保护文件 SHA-256：0 mismatch；结果见 [luna-resume-hash-check.txt](../output/performance/xyy-20260923-01/luna-resume-hash-check.txt)。响应记录均为 HTTP 206；请求取消计数为 source 释放时的预期取消，不作为 HTTP 故障。字节字段仅记录 completed MP4 response 的 `Content-Length` header，不宣称总线传输量。

Regression coverage: 产品媒体 source budget、当前优先的 readyState 顺序、视频可见性与静音循环、静态保障区释放/反向恢复、8 段导航与快速跳转、resize、首屏与保障区截图、无 pageerror/console error、16 媒体及 33 保护 hash。截图和完整 JSON：[luna-resume-probe.json](../output/performance/xyy-20260923-01/luna-resume-probe.json)、[implementation probe screenshots](../output/playwright/xyy-20260923-01/implementation/)。

Remaining risks: 尚未执行项目级 `npm run verify`/`verify:release`，未覆盖真实设备、其他浏览器、生产环境或验收站线上 BASE_URL；未操作 CMS/数据库、提交、推送或部署。验证使用候选已构建版本和 headless system Chrome，Directus 网络不可达时按既有静态 fallback 运行。

Handoff: 独立验证 PASS，返回 Sol；Luna 未修改应用实现、业务测试、CMS、数据库或部署状态，已停止自有 4411 server。

### XYY-20260923-01 — assurance 静态区 360×640 独立 probe

Task ID: XYY-20260923-01

Result: FAIL

Expected: 360×640 进入第 9 个静态保障区后，assurance 不附加视频 source、不播放，当前/下一视频均释放。

Actual: assurance slide 实际高度 `1230.921875px`，视口高度 `640px`；以既有 scroll container 为 root 的 IntersectionObserver 实测 ratio `0.5199354887008667`，低于实现固定的 `0.55` 门槛。页面状态显示 `09 / 09`，但 `08-b2b-stores` 仍附加原始 source、`paused=false`、`readyState=4`；其余视频 source 已释放。

Reproduction: 候选已构建版本启动 `server.mjs` 于 4411；system Chrome 360×640 打开 `/product`，将现有 scroll container 滚动到 `scrollHeight - clientHeight`，等待 800ms，读取 assurance 几何、IntersectionObserver ratio 与 8 个视频状态。

Evidence: [luna-resume-probe-assurance-360.json](../output/performance/xyy-20260923-01/luna-resume-probe-assurance-360.json)、[luna-resume-assurance-360x640.png](../output/playwright/xyy-20260923-01/implementation/luna-resume-assurance-360x640.png)。

Likely affected area: `src/scripts/product-video-media.ts` 的固定 `intersectionRatio < 0.55` 选中门槛与高度超过视口的 assurance slide 交互。

Severity: HIGH（静态保障区进入时仍播放并保留最后视频 source，违反媒体释放 AC）。

Handoff: 已立即返回 Sol → Terra 返工；Luna 未修改实现或业务测试，已停止自有 4411 server，未继续其他视口 probe。

### XYY-20260923-01 — 恢复后 loading 定向复测

Task ID: XYY-20260923-01

Result: PASS（loading 定向复测）

Tests performed:

- 在候选目录使用候选原生 `playwright.config.ts`，命令 `CI=1 PLAYWRIGHT_PORT=4411 PLAYWRIGHT_BROWSERS_PATH=/home/yj/.cache/ms-playwright npm run test:e2e -- tests/e2e/product-video-loading.spec.ts`，实际 `4 passed、0 failed`（Chromium/mobile 各 source budget 与生命周期 1 项、no-JS fallback 1 项），退出码 0，耗时 25.5s。
- Webserver 自动启动并结束；Directus 网络失败按静态回退运行。证据：[luna-resume-loading.log](../output/performance/xyy-20260923-01/luna-resume-loading.log)。

Regression coverage: 初始当前/下一段 source 预算、后六段零请求、当前媒体优先后准备下一段、跳转与回退释放、visibility/pagehide/pageshow 生命周期、静态 assurance 无视频，以及无 JS 首段 native autoplay 与后续 poster/text fallback；桌面与 mobile 两个 project 均执行。

Remaining risks: 尚未在本条复测完整 `npm run verify`/`verify:release`，也未执行后续桌面/移动视口视觉 probe；未涉及部署、CMS/数据库或生产环境。此前使用 root/output config 的一次命令仅因 root/candidate Playwright 混载报测试环境错误，不作为业务结果；本条使用候选原生 config 的 4 项结果为有效证据。

Handoff: 返回 Sol；未修改应用、永久测试、候选、CMS、数据库或部署状态。

### XYY-20260921-03 — 两项准确率更新独立页面验证

- Result: PASS（限定本次独立浏览器检查）。Luna执行`output/playwright/xyy-20260921-03/luna_resume/claims-browser-qa.sh`，完成鞋服云仓及产品保障区1440/390四组合；4份原始`### Result` JSON均为PASS，数值100%、无附加+或旧99.99%、18:00/24:00保持、无横向溢出。截图保存于同目录。
- Sol解析原始JSON并查看桌面/手机代表截图，归档至`browser-result-check.json`；首个未完成的luna_claims03会话不作为通过证据。最终浏览器会话已按脚本关闭。
- 限制：仅本地Chromium模拟视口；本轮Luna没有独立重跑Terra单测，也未运行全量verify/build、CMS/数据库或部署。Terra单测与既有全局扫描的8条违规另见其交付记录，未声明全套测试通过。
- 本条由Sol依据Luna已执行的独立原始证据整理；验证完成后会话已停止，不留后台验证任务。未修改应用实现或永久测试文件。

### XYY-20260916-05 — B2B 门店仓配七区独立验收

Task ID: XYY-20260916-05

Result: PASS

Tests performed:

- `npx vitest run tests/unit/service-redesign-b2b.test.ts`：1 file、4/4 passed。覆盖六项能力与四类统计分组、精确旧文案映射、自定义/空/近似/未知值保留及输入不变。
- `npx vitest run --config output/playwright/xyy-20260916-05/luna/b2b-render.vitest.config.ts`：1 file、7/7 passed。AstroContainer 离线夹具覆盖全空、仅自定义 contentDesc、仅 FAQ、未知分货关键词能力/指标、空 FAQ，以及仅分货或仅库存区时已知说明的唯一落点。
- `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-redesign-b2b.spec.ts --project=chromium --project=mobile --workers=1`：最终冻结版 6/6 passed。验证七区顺序、单个 B2B H1、六项能力、四类统计含义、五 FAQ 与 FAQ Schema 相同、Service Schema 与 meta 一致、canonical 路径、成对费用说明、原视频/poster 与静音播放时间推进、FAQ 键盘/减少动效/no-JS 行为，以及 1440/768/390 三端尺寸。
- `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-pages.spec.ts --grep 'shared service landing layout renders every visual variant' --project=chromium --project=mobile --workers=1`：最终 ServiceLanding 冻结版 2/2 passed。
- 三视口截图：[1440](../output/playwright/xyy-20260916-05/luna/b2b-1440.png)、[768](../output/playwright/xyy-20260916-05/luna/b2b-768.png)、[390](../output/playwright/xyy-20260916-05/luna/b2b-390.png)。首次宽泛 `h1` 选择器误命中隐藏的 Astro 开发工具 shadow DOM，已改为 `.b2b-page h1`；最终结果通过。初始输出及复测输出均保留。

Regression coverage: B2B 七区结构和次序、六项能力与四类统计语义分组、旧稿精确转公开文案与 FAQ、未知和自定义 CMS 值原样保留、描述不重复、费用条件相邻、公司整体规模数字归属、Schema/meta/canonical 同源、媒体原地址与实际播放、三联对象与费用的可见性、平板/手机堆叠与无重叠/横溢出、原生 FAQ 键盘及 no-JS，以及冻结后的共享服务路由矩阵。

Evidence: [result.json](../output/playwright/xyy-20260916-05/luna/result.json)、[B2B 单测](../output/playwright/xyy-20260916-05/luna/b2b-unit-final.stdout.txt)、[AstroContainer](../output/playwright/xyy-20260916-05/luna/b2b-render.stdout.txt)、[最终 B2B E2E](../output/playwright/xyy-20260916-05/luna/b2b-e2e-final.stdout.txt)、[最终共享矩阵](../output/playwright/xyy-20260916-05/luna/shared-service-pages-final.stdout.txt)。最终源哈希：`ServiceLanding.astro` `41554a98d55e812232cec144cb708f607412a871b282b6959851a2c9605affb6`；`b2b-content.ts` `c9b76c0e54cfdde5358e23617cdede471f4575c93dce838dc836ea09e51d8817`；`b2b-public-copy.ts` `7645a19ca8c315af1d206b1617b541ab34dba258a54229706bcf5fd2de814409`。测试 SHA-256 见 `result.json`。

Remaining risks: 浏览器复用本地 `127.0.0.1:4322`，不据此推断 CMS/fallback 连接状态；AstroContainer 数据为离线 fixtures。三种尺寸为 headless Chromium 模拟，没有实体设备或其他浏览器覆盖。项目级 typecheck 仍有既有 `tests/e2e/service-redesign-live.spec.ts:52` implicit-any 诊断，属于本 Task 范围外；由 Sol 记录项目静态门禁状态。

Handoff: 返回 Sol → Nova；Luna 只修改了授权 B2B 测试入口、任务证据和本日志，没有改应用实现、CMS、数据库、生产环境或部署状态。

### XYY-20260913-02 — E2E 选择器修复后终端复测

Task ID: XYY-20260913-02

Result: PASS（定向复测；首轮合并命令的 6 PASS + 本次 2 PASS = 8 PASS、0 FAIL）

Tests performed:

- Terra 将 `tests/e2e/home-product.spec.ts:154` 的数字开头 ID 动态选择器改为合法的 `[data-product-video][id="${id}"]`；本次只执行此前失败的定向命令：`PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/home-product.spec.ts --grep 'product page presents eight muted videos' --workers=2`。
- 复用本地 `127.0.0.1:4322`，Chromium 与 mobile 各 1 项实际通过，退出码 0，结果为 `2 passed、0 failed`（7.7s）。首轮原始结果保留为 `6 passed、2 failed`，两项均为同一非法 selector 测试缺陷，非业务断言失败。

Regression coverage: 与首轮 `product-motion`、360px 溢出及 `home-product` 其余已通过结果合并后，指定 8 项 E2E 达到 8 PASS；此前独立媒体 ffprobe/完整解码、SSR/8 详情直 GET 与 1145 项保护 hash 均已 PASS，本次未重复运行。

Evidence: [luna-terminal-e2e-retest.txt](../output/playwright/xyy-20260913-02/luna-terminal-e2e-retest.txt)、[luna-terminal-e2e.txt](../output/playwright/xyy-20260913-02/luna-terminal-e2e.txt)、[luna-terminal-media.json](../output/playwright/xyy-20260913-02/luna-terminal-media.json)、[luna-terminal-ssr.json](../output/playwright/xyy-20260913-02/luna-terminal-ssr.json)、[luna-terminal-hash.json](../output/playwright/xyy-20260913-02/luna-terminal-hash.json)。

Remaining risks: 仅验证本地 4322 的 Chromium/mobile 模拟，未运行 build/fullverify、真实设备、部署或生产环境；本次未修改应用、媒体、CMS、数据库或外部环境。

Handoff: 返回 Sol；仅新增本 Task `luna-terminal-*` 证据并追加本日志复测记录。

### XYY-20260912-02 — 视频文字叠加返工独立验收

Task ID: XYY-20260912-02

Result: PASS

Tests performed:

- 使用独立 Playwright CLI session 在本地 `127.0.0.1:4322/product` 验证最终遮罩修正版。1440×900 与 390×844 的七个 slide/video 矩形逐项相等（桌面 1440×900、手机 390×844），实际 H1/H2、段落和链接文字盒均位于对应视频内；video `object-fit: cover`、854×480 natural size、`autoplay`/`muted`/`loop`/`playsinline` 保持，controls 为 false。布局为单一滚动容器，scroll-snap 为 `y mandatory`，body 与页面均无横向溢出。
- 叠加证据确认 copy 背景为透明、`::before` 为渐变，未出现独立纯色文字带或段间白线；header 与胶囊的实际文字盒均不与文案相交，胶囊按钮均为44px。七个 href 顺序保留；首个服务链接实际导航到 `/xiefu-yuncang` 并返回 product。
- 桌面胶囊点击、wheel、Home/首段禁用、链接 focus-visible 通过；移动 390×844 真实 CDP touch swipe 到 `02 / 07` 后点下一段到 `03 / 07`，菜单开关后胶囊仍可见，reduced-motion 下滚动行为为 `auto` 且点击即时到 `02 / 07`。360×844 与 844×390 补充检查均为一段一视口、文字在视频内、无横向溢出，短横屏七段高度均390px。
- 已查看最终普通鼠标截图：[luna-desktop.png](../output/playwright/xyy-20260912-02/overlay-rework/luna-desktop.png)、[luna-mobile.png](../output/playwright/xyy-20260912-02/overlay-rework/luna-mobile.png)、[luna-landscape.png](../output/playwright/xyy-20260912-02/overlay-rework/luna-landscape.png)。桌面/手机浏览器 warning、error 与 pageerror 均为0；明细见 [luna-desktop.txt](../output/playwright/xyy-20260912-02/overlay-rework/luna-desktop.txt)、[luna-mobile.txt](../output/playwright/xyy-20260912-02/overlay-rework/luna-mobile.txt)、[luna-short-layout.txt](../output/playwright/xyy-20260912-02/overlay-rework/luna-short-layout.txt)、[luna-mobile-interactions.txt](../output/playwright/xyy-20260912-02/overlay-rework/luna-mobile-interactions.txt) 与 [luna-link-navigation.txt](../output/playwright/xyy-20260912-02/overlay-rework/luna-link-navigation.txt)。
- 按合同执行 `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/home-product.spec.ts tests/e2e/product-motion.spec.ts --grep 'product page|product video navigation' --workers=2`，实际 **8 passed、0 failed**（33.2s），见 [luna-e2e.txt](../output/playwright/xyy-20260912-02/overlay-rework/luna-e2e.txt)。1149 项保护 hash 为 0 missing、0 mismatch，见 [luna-protected-hash.txt](../output/playwright/xyy-20260912-02/overlay-rework/luna-protected-hash.txt)。

Regression coverage: 最终叠加布局、七段 video/slide 边界、透明渐变、文字与 header/胶囊遮挡、导航与真实 touch/wheel/keyboard、focus-visible、reduced-motion、移动菜单、href 导航、autoplay/muted/loop/playsinline/no controls、1440/390/360/844×390 无横溢出、console/pageerror、指定 8 项 product E2E 与 1149 项保护 hash。

Remaining risks: 仅本地 4322 独立 Chromium 与移动模拟，未验证真实 Safari/设备、构建/fullverify、部署或生产环境；视频屏外播放仍遵循浏览器原生 autoplay 策略。

Handoff: 返回 Sol；本次仅新增 `output/playwright/xyy-20260912-02/overlay-rework/luna-*` 证据与本日志，未修改应用或测试源码。此前同 Task 的“文字位于视频上方”证据保留为历史记录，不作为本次叠加验收证据。

### XYY-20260912-04 — 视频说明与橙色链接可读性独立验收

Task ID: XYY-20260912-04

Result: PASS

Tests performed:

- 使用单一独立 Playwright CLI session 在本地 `127.0.0.1:4322/product` 完成 1440×900 与 390×844 检查。两端 HTTP 200、七段视频与文字均在各自 slide 内，容器 scroll-snap 为 `y mandatory`，body/容器无横向溢出；归一化到每段视口后，实际文字盒均不与 header 或固定胶囊相交。
- 七段说明计算样式均为纯白 `rgb(255, 255, 255)`、字重 `600`；桌面字号 `22px`，手机 `18px`。七条详情链接均为品牌橙色 `rgb(232, 93, 38)`，文案与 href 顺序保持；首条链接实际点击到 `/xiefu-yuncang`。
- 视频保持 854×480 natural size、`autoplay`/`muted`/`loop`/`playsinline`，controls=false；slide/copy/video 的背景、伪元素、滤镜和文字阴影均为无覆盖状态。胶囊按钮尺寸44px，正常播放截图已查看：[luna-desktop.png](../output/playwright/xyy-20260912-04/luna-desktop.png)、[luna-mobile.png](../output/playwright/xyy-20260912-04/luna-mobile.png)。浏览器 warning/error 与 pageerror 均为0，完整修正采样见 [luna-browser-corrected.txt](../output/playwright/xyy-20260912-04/luna-browser-corrected.txt)。
- 1149 项保护 hash 为 0 missing、0 mismatch，见 [luna-protected-hash.txt](../output/playwright/xyy-20260912-04/luna-protected-hash.txt)。按合同未重复 E2E、typecheck、单测、build 或 fullverify。

Regression coverage: 1440/390 文字可读性、说明颜色/字重/字号、橙色链接、七段文字与视频边界、header/胶囊避让、视频无遮罩与媒体属性、链接真实导航、横向溢出、console/pageerror 与 1149 项保护 hash。

Remaining risks: 仅本地 4322 独立 Chromium 两种视口，未验证真实 Safari/设备、构建或部署；无遮罩视频的明暗变化可能影响局部文字对比度。

Handoff: 返回 Sol；本次仅新增 `output/playwright/xyy-20260912-04/luna-*` 证据与本日志，未修改应用或测试源码。

### XYY-20260912-03 — 视频文字居中放大并取消遮罩独立验收

Task ID: XYY-20260912-03

Result: PASS

Tests performed:

- 使用独立 Playwright CLI 在本地 `127.0.0.1:4322/product` 完成 1440×900、390×844、360×844、844×390 四视口检查。七段 video 与 slide 矩形逐项一致、scroll-snap 为 `y mandatory`，body/容器无横向溢出或双滚动；文字组实际中心的水平偏移为不超过 0.008px，垂直偏移为桌面约+34px、手机约+30px、短横屏约+28px，均在画面内且避开 header 与胶囊。
- 标题字号实测为桌面 64px、390px 35.1px、360px 32.4px、844×390 46.42px；标题/说明/链接均完整位于对应视频内，390/360 自然换行，无裁切。copy 与 slide/video 的 background、filter、text-shadow 均为透明/none，slide 伪元素为 none，确认无视频遮罩、渐变、背景带或文字阴影。视频 natural size 为854×480，`autoplay`/`muted`/`loop`/`playsinline` 保持且 controls=false。
- 桌面胶囊前进/后退与首段禁用、移动真实 CDP touch 上滑、胶囊切换、移动菜单开关均通过；首个服务链接实际导航至 `/xiefu-yuncang`。浏览器 warning/error 与 pageerror 均为0；最终普通鼠标截图已查看：[luna-desktop.png](../output/playwright/xyy-20260912-03/luna-desktop.png)、[luna-mobile.png](../output/playwright/xyy-20260912-03/luna-mobile.png)。完整采样见 [luna-desktop-final.txt](../output/playwright/xyy-20260912-03/luna-desktop-final.txt)、[luna-mobile-final-corrected.txt](../output/playwright/xyy-20260912-03/luna-mobile-final-corrected.txt)、[luna-interactions.txt](../output/playwright/xyy-20260912-03/luna-interactions.txt) 与 [luna-mobile-interactions.txt](../output/playwright/xyy-20260912-03/luna-mobile-interactions.txt)。
- 按合同执行 `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/home-product.spec.ts tests/e2e/product-motion.spec.ts --grep 'product page|product video navigation' --workers=2`，实际 **8 passed、0 failed**（31.0s），见 [luna-e2e.txt](../output/playwright/xyy-20260912-03/luna-e2e.txt)。1149 项保护 hash 为 0 missing、0 mismatch，见 [luna-protected-hash.txt](../output/playwright/xyy-20260912-03/luna-protected-hash.txt)。

Regression coverage: 四视口七段居中布局、标题字号和换行、视频/文字边界、透明背景与无遮罩/滤镜/阴影、header/胶囊避让、原生媒体属性、服务链接、胶囊/滚轮/触摸/键盘/菜单行为、reduced-motion 既有回归、横向溢出、console/pageerror、指定 8 项 E2E 与 1149 项保护 hash。

Remaining risks: 仅本地 4322 独立 Chromium 与移动模拟，未验证真实 Safari/设备、构建/fullverify、部署或生产环境；无遮罩后原始视频明暗变化可能影响文字对比度，属于用户明确选择的视觉取舍。

Handoff: 返回 Sol；本次仅新增 `output/playwright/xyy-20260912-03/luna-*` 证据与本日志，未修改应用或测试源码。

### XYY-20260912-02 — 视频上方文字区独立验收

Task ID: XYY-20260912-02

Result: PASS

Tests performed:

- 使用独立 Playwright CLI 在本地 `127.0.0.1:4322/product` 验证 1440×900、390×844、360×844 与 844×390。桌面为 1 个 900px 视口容器、手机为 1 个 844px 视口容器；短横屏按自然高度 689.046875px 展开，7 个 slide 的文字区与视频区上下连续，`copy bottom → video top` 间距均为 `0px`，无横向溢出或 body 双滚动。
- 1440 首屏确认 1 个 H1、6 个 H2、7 个段落与 7 个原生服务链接；标题均避开 header，文字盒与右侧胶囊无交叠。390/360 的 H1 均衡为两行（末行不再是孤立单字），7 段链接均在文字区和 slide 内；844×390 的标题/链接可读，视频均保持 `object-fit: cover` 与 854×480 原始尺寸比例。
- 7 个 href 顺序与数据一致；首条链接实际导航至 `/xiefu-yuncang`，HTTP 200。桌面正常鼠标截图、手机截图和短横屏截图均已查看：[luna-final-desktop1440.png](../output/playwright/xyy-20260912-02/luna-final-desktop1440.png)、[luna-final-mobile390.png](../output/playwright/xyy-20260912-02/luna-final-mobile390.png)、[luna-final-landscape-844x390.png](../output/playwright/xyy-20260912-02/luna-final-landscape-844x390.png)。
- 同 Task 先前已完成的按钮快连/首尾禁用、滚轮、键盘、真实触摸、reduced-motion、菜单层级与链接 focus 证据保留；本轮 CSS 仅增加标题 `text-wrap: balance`，最终定向 E2E 实际 **8 passed、0 failed**（Chromium/mobile 各 4，27.3s），命令与汇总见 [luna-final-summary.json](../output/playwright/xyy-20260912-02/luna-final-summary.json)。
- 本轮 console warning/error 均为 0，pageerror 监听为空；1147 项保护文件 SHA-256 为 0 missing、0 mismatch，见 [luna-protected-hash.txt](../output/playwright/xyy-20260912-02/luna-protected-hash.txt)。完整矩形、换行与交互采样见 [luna-final-desktop-corrected.txt](../output/playwright/xyy-20260912-02/luna-final-desktop-corrected.txt)、[luna-final-mobile-corrected.txt](../output/playwright/xyy-20260912-02/luna-final-mobile-corrected.txt)、[luna-link-navigation.txt](../output/playwright/xyy-20260912-02/luna-link-navigation.txt)。

Regression coverage: 文字区与视频非 overlay 关系、1 H1 + 6 H2、标题换行、7 段文字/链接位置与 href、header/胶囊避让、0px 段内间隙、cover 比例、1440/390/360/844×390 布局、横向溢出与 body 双滚动、首条服务导航、原滚动/触摸/键盘/reduced-motion/菜单交互证据、指定 8 项 product E2E、console/pageerror 与 1147 项保护 hash。

Remaining risks: 仅本地 4322 独立 Chromium 与手机模拟，未验证真实 Safari/设备；未运行 build/fullverify、部署或生产环境。视频屏外播放仍遵循浏览器原生媒体策略。

Handoff: 返回 Sol，进入 Nova Review；未修改应用或测试源码，仅新增本 Task `luna-*` 证据与本日志。

### XYY-20260911-14 — 单屏视频滚动与右侧胶囊导航独立验收

Task ID: XYY-20260911-14

Result: PASS（首轮测试闭包错误已修正并完成复测）

Expected: 1440×900 与 390×844 只有一个 100dvh 视频滚动容器；七段视频无 gap、无白缝并按 854:480 原比例 cover；右侧胶囊按钮各至少44px，首尾禁用、序号同步，按钮、滚轮、键盘和触摸导航可连续使用；reduced-motion 即时滚动；导航/菜单、autoplay/muted/loop/playsinline/no controls 与无横向溢出保持；本次受影响 `home-product` 与 `product-motion` E2E 全部通过。

Actual: 独立浏览器检查通过：桌面容器 1440×900、7 段各 900px，手机容器 390×844、7 段各 844px；body 高度均为单视口且无横向溢出。桌面按钮快连到 `07 / 07`、末段下一按钮禁用，返回到 `06 / 07`；滚轮到 `02 / 07`、ArrowDown 到 `03 / 07`、Home 回到 `01 / 07`。手机真实 coarse/touch profile 通过 CDP 触摸上滑到 `02 / 07`，再触摸下一按钮到 `03 / 07`，返回到 `02 / 07`；手机菜单打开时菜单中心命中菜单层，关闭后 `display:none` 且胶囊可见；reduced-motion 下 `scroll-behavior:auto` 且按钮立即到第二段。截图已查看：[luna-desktop-preview.png](../output/playwright/xyy-20260911-14/luna-desktop-preview.png)、[luna-mobile-navigation390.png](../output/playwright/xyy-20260911-14/luna-mobile-navigation390.png)。

首轮指定回归命令实际 **8 passed、2 failed**（Chromium/mobile 各 5）。两项失败均为 `tests/e2e/product-motion.spec.ts:49` 的测试表达式：`locator.evaluate((element) => Math.abs(element.scrollTop - secondOffset))` 在浏览器回调引用 Node 侧 `secondOffset`，报 `ReferenceError: secondOffset is not defined`；该断言未能执行，不能据此判定业务导航失败。reduced-motion 用例及 `home-product` 四项均通过。Terra 随后仅将 `secondOffset` 作为 `evaluate` 第二参数传入，应用实现未变。

Reproduction: 在本地 4322 执行：

`PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/home-product.spec.ts tests/e2e/product-motion.spec.ts --grep 'product page|product navigation|refactored home and product modules' --workers=2`

Evidence: [luna-browser-summary.json](../output/playwright/xyy-20260911-14/luna-browser-summary.json)、[luna-e2e-result.txt](../output/playwright/xyy-20260911-14/luna-e2e-result.txt)、[luna-e2e-retest.txt](../output/playwright/xyy-20260911-14/luna-e2e-retest.txt)、[luna-desktop-nav.txt](../output/playwright/xyy-20260911-14/luna-desktop-nav.txt)、[luna-desktop-interactions.txt](../output/playwright/xyy-20260911-14/luna-desktop-interactions.txt)、[luna-mobile-touch-menu.txt](../output/playwright/xyy-20260911-14/luna-mobile-touch-menu.txt)、[luna-desktop-console-error.txt](../output/playwright/xyy-20260911-14/luna-desktop-console-error.txt)、[luna-mobile-console-error.txt](../output/playwright/xyy-20260911-14/luna-mobile-console-error.txt)。桌面/手机 console warning/error 均为0，pageerror监听为空。989项保护 hash：0 missing、0 mismatch，见 [luna-protected-hash.txt](../output/playwright/xyy-20260911-14/luna-protected-hash.txt)。

Likely affected area: 首轮 `tests/e2e/product-motion.spec.ts` 第49行的 Playwright Node/browser 闭包边界；已由 Terra 以显式 evaluate 参数修正，非应用运行时缺陷。

Severity: MEDIUM（首轮测试错误曾阻断回归门禁；修正后两项复测通过，当前独立浏览器行为未复现业务故障）。

Regression coverage: 单容器/单视口与比例、无 gap/overflow/body 双滚动、桌面按钮快连/边界/滚轮/键盘、手机真实触摸上滑与按钮连续操作、菜单打开/关闭层级、reduced-motion、导航可见性、autoplay 属性边界、console/pageerror、989 项保护 hash；首轮 8 passed/2 failed，修正后失败的 Chromium/mobile 两项复测通过，合并 **10 passed、0 failed**。

Remaining risks: 本轮仅本地 4322 独立 Chromium 与手机模拟，未运行 build/fullverify、真实设备、部署或生产验证；屏外视频是否持续播放仍遵循浏览器原生媒体策略。

Handoff: 返回 Sol，交 Nova Review；未修改应用实现或测试源码，仅新增本 Task `luna-*` 证据与本日志。

### XYY-20260911-13 — 仓配七段视频 autoplay 独立验收

Task ID: XYY-20260911-13

Result: PASS

Tests performed:

- 使用独立 Playwright CLI session 在本地 `127.0.0.1:4322/product` 验证 1440×900 与 390×844。七段视频顺序为 `01-overview` 至 `07-dispatch`，桌面每段渲染为 1440×809.359375，手机每段为 390×219.203125，均保持 854×480 原比例；两端页面无横向溢出，导航保留。
- 两端七段均具备 `autoplay`、`muted`、`loop`、`playsinline`、`preload=auto`，无原生 `controls`；正文 editorial、CTA、footer、floating contact 均为 0，主内容仅保留无障碍名称“仓配作业视频”。7 张 poster 均 HTTP 200，见 [luna-poster-http.json](../output/playwright/xyy-20260911-13/luna-poster-http.json)。
- 将各段滚入可视区后，桌面 7/7、手机首/中/末 3/3 在约 0.9 秒内 `currentTime` 增长、保持播放且静音；首段桌面从 6.646667 秒回绕至 0.426055 秒，`loop` 实际生效。浏览器明细见 [luna-video-browser.json](../output/playwright/xyy-20260911-13/luna-video-browser.json)，原始采样见 `luna-video-desktop-*.txt` 与 `luna-video-mobile-*.txt`。
- 已查看两端正常截图：[luna-video-desktop1440.png](../output/playwright/xyy-20260911-13/luna-video-desktop1440.png)、[luna-video-mobile390.png](../output/playwright/xyy-20260911-13/luna-video-mobile390.png)。桌面 CLI console warning/error 均为 0，独立运行未观察到 pageerror；环境此前 4322 连接拒绝记录保留在 [luna-browser-blocked.txt](../output/playwright/xyy-20260911-13/luna-browser-blocked.txt)，服务恢复后验证完成。
- 指定受影响回归命令实际 **12 passed、0 failed**（Chromium/mobile 各 6，40.8s），摘要见 [luna-e2e-summary.json](../output/playwright/xyy-20260911-13/luna-e2e-summary.json)。
- 1110 项保护文件 0 missing、0 mismatch，见 [luna-protected-hash.json](../output/playwright/xyy-20260911-13/luna-protected-hash.json)。

Regression coverage: 七段视频顺序、autoplay/muted/loop/playsinline/preload 与 controls 边界、可视区实际播放进度和真实 loop、854×480 比例、桌面/触屏移动端宽度与溢出、poster 状态、导航、正文/页脚/CTA 排除、指定首页与 product E2E、console/pageerror 观察及 1110 项保护 hash。

Remaining risks: 仅验证本地 4322 的独立 Chromium CLI 与 1440/390 视口；浏览器会对屏外原生 autoplay 暂停，已通过滚入可视区后进度增长验证，未将其作为失败。未运行 build、`npm run verify`、全量测试、真实设备、部署或生产环境验证；原视频物理无声与完整解码沿用已提供的媒体证据。

Handoff: 返回 Sol；未修改应用实现或测试源码，仅新增本 Task `luna-*` 证据与本日志。

### XYY-20260911-11 — 核心八项服务整卡反馈独立验收

Task ID: XYY-20260911-11

Result: PASS

Tests performed:

- 使用独立 Playwright CLI session `luna-editorial-20260911-11`，在 1440×900 逐一 hover 八张服务卡：每次仅对应卡片背景/阴影/`translate: 0px -4px` 与箭头 `translate: 4px` 改变，移到卡外后均恢复初始状态。桌面截图已查看：[luna-hover-desktop1440.png](../output/playwright/xyy-20260911-11/luna-hover-desktop1440.png)。
- 桌面 Tab 遍历八个原链接：编号/顺序与 href 对应，当前卡片唯一 `:focus-within`，链接 outline 为 solid 3px；整卡空白右下角以及每卡编号、正文中心的 `elementFromPoint().closest('a')` 均命中本卡 href（24 个命中点全部匹配）。首尾卡片空白区域实际点击分别进入 `/xiefu-yuncang` 与 `/b2b-mendian-cangpei`。明细见 [luna-desktop-browser.json](../output/playwright/xyy-20260911-11/luna-desktop-browser.json)。
- 使用独立 `--mobile` CLI session `luna-editorial-20260911-11-touch2`，390×844 真实 coarse/touch profile（`hover=false`、`pointer=coarse`、touch=true）：卡片无 sticky hover 位移/高亮，页面 scrollWidth 为390；在第一卡 h3 非链接文字位置执行 `touchscreen.tap`，`elementFromPoint` 命中对应 anchor 并导航至 `/xiefu-yuncang`。截图已查看：[luna-touch390.png](../output/playwright/xyy-20260911-11/luna-touch390.png)，明细见 [luna-touch-browser.json](../output/playwright/xyy-20260911-11/luna-touch-browser.json)。
- `prefers-reduced-motion: reduce` 下 hover 保留绿色背景/阴影，但卡片与箭头 translate 均为 `0px`，transitionDuration 为 `0s`、transitionProperty 为 `none`；诊断为空，见 [luna-focus-reduced-browser.json](../output/playwright/xyy-20260911-11/luna-focus-reduced-browser.json)。
- 既有回归：`PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/product-motion.spec.ts --workers=2`，4 passed（chromium/mobile 各 2）。1113 项保护文件 SHA-256：0 missing、0 mismatch，见 [luna-protected-hash.json](../output/playwright/xyy-20260911-11/luna-protected-hash.json）。

Regression coverage: 八卡 hover/复位与箭头反馈、键盘 Tab 顺序与 focus-within/outline、整卡定位命中与首尾实际导航、390 touch/coarse 无 sticky 位移与无溢出、reduced-motion 静态高亮、原 href/文案/编号、既有 motion E2E、console/pageerror 与 1113 项保护 hash。

Remaining risks: 仅本地 4322 headless Chromium CLI、1440/390 两种视口及两张代表截图；未运行 build、typecheck、全量测试或真实设备/生产验证。

Handoff: 返回 Sol；未修改应用实现或测试，仅新增本日志与本 Task `luna-*` 证据。

### XYY-20260911-10 — 服务保障机制图标与文字重叠修复独立验收

Task ID: XYY-20260911-10

Result: PASS

Tests performed:

- 使用独立 Playwright CLI session `luna-assurance-20260911-10`，在本地 `http://127.0.0.1:4322/product` 依次验证 1440×900、1021×881、913×881、390×844。四端 HTTP 均为 200，页面/body scrollWidth 分别等于视口宽度；保障机制 5 项与 5 个 SVG 均存在，四个数字卡片保留。
- 1440 为单行五列；1021 与 913 自动换为两行；390 为单列五行。等待原 reveal 触发并完成后，5 项图标与本项/相邻文本矩形均无相交，段落 `scrollWidth <= clientWidth` 且均在卡片内；实际矩形、行数与属性见 [luna-assurance-browser.json](../output/playwright/xyy-20260911-10/luna-assurance-browser.json)。
- 已查看 1021 与 390 保障区截图：[luna-assurance-desktop1021.png](../output/playwright/xyy-20260911-10/luna-assurance-desktop1021.png)、[luna-assurance-mobile390.png](../output/playwright/xyy-20260911-10/luna-assurance-mobile390.png)。1021 显示四项首行加一项次行，390 显示五项单列，说明正常换行，未见图标遮字。
- 三张透明物品图均实际加载；需求区 6 项仍无链接/按钮/tabindex；Hero 视频 controls、playsinline、preload=none、poster 与 MP4 source 保留。CLI `console warning` 与 `console error` 均返回 0 条，pageerror 监听为空。
- 1112 项保护文件 SHA-256：0 missing、0 mismatch，见 [luna-protected-hash.json](../output/playwright/xyy-20260911-10/luna-protected-hash.json)。

Regression coverage: assurance 机制五项/五 SVG、图文与相邻卡片矩形边界、段落换行、1440/1021/913/390 列数适配、四数字卡片、三图/需求静态区/Hero 视频保留、页面溢出、console/pageerror 与 1112 项保护 hash。按合同未新增 spec、未运行 E2E、build 或全量测试。

Remaining risks: 仅本地 headless Chromium CLI 四种视口与两张代表截图；未验证真实设备浏览器、build、部署或生产环境。

Handoff: 返回 Sol；未修改应用实现或测试，仅新增本日志与本 Task `luna-*` 证据。

### XYY-20260911-09 — 统一尺寸撤回独立取消验证

Task ID: XYY-20260911-09

Result: PASS

Tests performed:

- 只读核对取消记录：`cancellation-verification.json` 标记 `CANCELLED`，`product.astro` 与 `ProductEditorialHero.astro` 均恢复成功，统一尺寸样式已移除；1112 项保护 hash 为 0 mismatch。独立源文件比对确认当前两个文件与 `baseline/` 逐字节一致，见 [cancellation-luna-source.json](../output/playwright/xyy-20260911-09/cancellation-luna-source.json)。
- 独立 headless Chromium 在本地 `127.0.0.1:4322/product` 对 1440×900 与 390×844 各执行一次 DOM 检查：HTTP 200、页面与 body 无横向溢出，七区高度不再统一为881px；三张透明图实际加载且 natural size 正确、响应 HTTP 200。
- 两端需求区均为 6 个 article，区域内无链接/按钮/tabindex；Hero 视频仍保留 controls、playsinline、preload=none、poster 与 MP4 source，`hero-points` 数为 0；console warning/error 与 pageerror 均为空。明细见 [cancellation-luna-browser.json](../output/playwright/xyy-20260911-09/cancellation-luna-browser.json)。

Regression coverage: 取消后的源文件基线一致性、统一样式移除、保护 hash、1440/390 HTTP 与 DOM 布局、三图加载、需求区静态边界、Hero 视频属性、无横向溢出与浏览器诊断。按合同未运行旧统一尺寸 E2E 或全量测试。

Remaining risks: 仅验证本地 headless Chromium 两种视口；未运行 build、E2E、全量测试、部署或生产环境验证，旧 09 统一尺寸截图仅为历史中间证据。

Handoff: 返回 Sol；未修改应用实现、测试或其他文件，仅新增本日志与本 Task cancellation-luna 证据。

首次真实参与任务时复制以下模板；复测继续更新原 Task ID。

### XYY-20260911-07 — 三张插画透明物品构图独立验收

Task ID: XYY-20260911-07

Result: PASS

Tests performed:

- 独立 Playwright Chromium context 检查 `/product` 的 1440×900 与 390×844：三图新路径实际加载、尺寸分别为 1536×1024、2164×727、1536×1024，响应均 HTTP 200；图片容器背景为透明，页面背景为白色，`object-fit: contain`，入场完成后 opacity/filter/transform 均清除。
- 六张区域截图已人工查看：目录图衣架/箱装商品/标签、商品整理图衬衣/鞋/刷具/线团/包装、交付图包裹/扫码器/打包用品均清晰可辨，无场景、文字或背景卡片；care 手机容器约 122px 高。证据：[luna-desktop-directory.png](../output/playwright/xyy-20260911-07/luna-desktop-directory.png)、[luna-desktop-care.png](../output/playwright/xyy-20260911-07/luna-desktop-care.png)、[luna-desktop-process.png](../output/playwright/xyy-20260911-07/luna-desktop-process.png)、[luna-mobile-directory.png](../output/playwright/xyy-20260911-07/luna-mobile-directory.png)、[luna-mobile-care.png](../output/playwright/xyy-20260911-07/luna-mobile-care.png)、[luna-mobile-process.png](../output/playwright/xyy-20260911-07/luna-mobile-process.png)。
- 三个 PNG 均为 RGBA/srgba，实际结构为 0 个占位、3 个 product visual 图片、需求区 0 个链接、核心服务 8 个链接；两端无横向溢出，console warning/error 与 pageerror 均为空。浏览器明细见 [luna-visual-browser.json](../output/playwright/xyy-20260911-07/luna-visual-browser.json)，alpha/尺寸见 `luna-alpha-images.txt`。
- `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/home-product.spec.ts tests/e2e/product-motion.spec.ts --grep 'product page presents editorial|product page reveals late sections|product page keeps animated service links' --workers=2`：6 passed（chromium/mobile 各 3 项）。
- 1103 项保护源码 SHA-256：0 missing、0 mismatch，见 [luna-protected-hash.json](../output/playwright/xyy-20260911-07/luna-protected-hash.json）；Hero 视频、需求区静态无跳转与核心服务入口边界保持。

Regression coverage: 三个新透明 PNG 的 alpha/尺寸/HTTP200、透明白底与 contain、三种区域比例、主体可辨识度、reveal 完成态、桌面/移动无溢出、需求区静态边界、核心 8 服务链接、指定 6 项既有 E2E、console/pageerror 与 1103 项保护 hash。

Remaining risks: 仅验证本地 `127.0.0.1:4322` headless Chromium；主体裁切为两种视口截图人工核验，不代表真实设备矩阵；未运行 build、`npm run verify`、视频播放、全量页面、部署或生产环境验证。

Handoff: 返回 Sol；未修改应用实现、已有测试或其他文档，仅新增本日志与 `output/playwright/xyy-20260911-07/luna-*` 证据。

### XYY-20260911-06 — 需求区六项取消跳转独立验收

Task ID: XYY-20260911-06

Result: PASS

Tests performed:

- 独立 Playwright Chromium context 检查 `http://127.0.0.1:4322/product` 的 1440×900 与 390×844：需求区均为 6 个 `article`，编号、文案、顺序与基线一致；区域内无 `a`、`button` 或 `[tabindex]`，逐项点击后 URL 保持 `/product`。
- 两端等待入场稳定后截图并人工查看：[luna-desktop-needs.png](../output/playwright/xyy-20260911-06/luna-desktop-needs.png)、[luna-mobile-needs.png](../output/playwright/xyy-20260911-06/luna-mobile-needs.png)。三张 product visual 图片均实际加载、natural size 1536×1024、HTTP 200；核心 8 个服务链接保留，页面无横向溢出。
- 页面 console warning/error 与 pageerror 均为空，明细见 [luna-needs-browser.json](../output/playwright/xyy-20260911-06/luna-needs-browser.json)。
- `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/home-product.spec.ts tests/e2e/product-motion.spec.ts --grep 'product page presents editorial|product page keeps animated service links' --workers=2`：4 passed（chromium/mobile 各 2 项）。
- 948 项保护源码 SHA-256：0 missing、0 mismatch，见 [luna-protected-hash.json](../output/playwright/xyy-20260911-06/luna-protected-hash.json）。

Regression coverage: 需求区静态结构、编号/文案/顺序、点击不跳转、需求区无焦点目标、三图加载、核心 8 服务链接、桌面/移动布局、无溢出、既有 editorial 与 keyboard motion E2E、console/pageerror 与 948 项保护 hash。

Remaining risks: 仅验证本地 `127.0.0.1:4322` headless Chromium；截图为两种视口，不代表真实设备矩阵；未运行 build、`npm run verify`、视频播放、全量动效、部署或生产环境验证。

Handoff: 返回 Sol；未修改应用实现、已有测试或其他文档，仅新增本日志与 `output/playwright/xyy-20260911-06/luna-*` 证据。

### XYY-20260911-05 — 仓配页三张图片独立验收

Task ID: XYY-20260911-05

Result: PASS

Tests performed:

- 独立 Playwright Chromium context 串行检查 `http://127.0.0.1:4322/product` 的 1440×900 与 390×844；目录、商品整理、交付三图滚动进入视区后均实际加载，natural size 均为 1536×1024，图片响应均 HTTP 200，`data-image-placeholder` 为 0、`data-product-visual img` 为 3，页面无横向溢出。
- 六张区域截图已人工查看：目录图主体衣架/库存台，商品整理图衣物/工具/包装，交付图打包台/包裹均清晰可辨；背景边缘裁切符合现有容器比例。证据：[luna-desktop-directory.png](../output/playwright/xyy-20260911-05/luna-desktop-directory.png)、[luna-desktop-care.png](../output/playwright/xyy-20260911-05/luna-desktop-care.png)、[luna-desktop-process.png](../output/playwright/xyy-20260911-05/luna-desktop-process.png)、[luna-mobile-directory.png](../output/playwright/xyy-20260911-05/luna-mobile-directory.png)、[luna-mobile-care.png](../output/playwright/xyy-20260911-05/luna-mobile-care.png)、[luna-mobile-process.png](../output/playwright/xyy-20260911-05/luna-mobile-process.png)。
- noJS 390×844 context 逐区滚动后，三图均 `complete=true`、natural size 1536×1024、HTTP 200，且无溢出；console warning/error 与 pageerror 均为空，见 [luna-nojs-visual.json](../output/playwright/xyy-20260911-05/luna-nojs-visual.json) 与 [luna-visual-browser.json](../output/playwright/xyy-20260911-05/luna-visual-browser.json)。
- `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/home-product.spec.ts tests/e2e/product-motion.spec.ts --grep 'product page presents editorial|product page has no horizontal overflow|product page reveals late sections' --workers=2`：6 passed（chromium/mobile 各 3 项）。
- 943 项保护源码 SHA-256：0 missing、0 mismatch，见 [luna-protected-hash.json](../output/playwright/xyy-20260911-05/luna-protected-hash.json）；视频原生属性未改动并由前一 Task 验收保留。

Regression coverage: 三个图片资源的实际加载与尺寸、现有容器比例/裁切主体、桌面与移动滚动区域、noJS 懒加载可见性、页面溢出、既有 editorial/overflow/late-section motion E2E、视频 DOM 边界与 943 项保护 hash。

Remaining risks: 仅验证本地 `127.0.0.1:4322` headless Chromium；主体裁切为截图人工核验，未扩大到真实设备/网络矩阵；未运行 build、`npm run verify`、部署或生产环境验证。

Handoff: 返回 Sol；未修改应用实现或测试源码，仅新增本日志与 `output/playwright/xyy-20260911-05/luna-*` 证据。

### XYY-20260911-04 — 仓配首屏视频独立验收

Task ID: XYY-20260911-04

Result: PASS

Tests performed:

- 独立 Playwright Chromium context 串行检查 `http://127.0.0.1:4322/product` 的 1440×900 与 390×844：视频分别位于文案右侧/下方，854×480 原比例保持，封面完整可见，原生 `controls`、`playsinline`、`preload=none`、poster/source 属性与实际属性均正确；两端 `scrollWidth` 无溢出。
- 两端初始均 `paused=true`、`readyState=0` 且未请求 MP4；poster 均 HTTP 200，明细见 [luna-initial-media.json](../output/playwright/xyy-20260911-04/luna-initial-media.json)。正常截图与播放截图已人工查看：[luna-desktop-normal.png](../output/playwright/xyy-20260911-04/luna-desktop-normal.png)、[luna-desktop-playing.png](../output/playwright/xyy-20260911-04/luna-desktop-playing.png)、[luna-mobile-normal.png](../output/playwright/xyy-20260911-04/luna-mobile-normal.png)、[luna-mobile-playing.png](../output/playwright/xyy-20260911-04/luna-mobile-playing.png)。
- 通过原生视频焦点与 Space 播放控制触发实际播放：桌面/移动 `currentTime` 增长至约1.4秒、解码帧48/47、`readyState=4`、无 `video.error`；pause 后 350ms 时间稳定。MP4 播放请求均 HTTP 206，控制与媒体明细见 [luna-video-browser.json](../output/playwright/xyy-20260911-04/luna-video-browser.json)。
- `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/home-product.spec.ts tests/e2e/product-motion.spec.ts --grep 'product page presents editorial|product page has no horizontal overflow|product page keeps animated editorial links' --workers=2`：6 passed（chromium/mobile 各3项）。
- 本任务保护 hash 944 项：0 missing、0 mismatch，见 [luna-protected-hash.json](../output/playwright/xyy-20260911-04/luna-protected-hash.json）；两端 console warning/error 与 pageerror 均为空。

Regression coverage: 首屏视频媒体属性、封面/原比例、桌面与移动布局、无横向溢出、初始不播放与延迟请求、原生播放/解码/暂停、既有三项产品 editorial/overflow/keyboard motion E2E，以及 944 项保护源码 hash。

Remaining risks: 仅验证本地 `127.0.0.1:4322` headless Chromium；视频播放使用静音临时测试，未做真实设备音量/网络带宽矩阵；未运行 build、`npm run verify`、部署或生产环境验证。

Handoff: 返回 Sol；未修改应用实现、测试源码、依赖、配置、CMS、数据库或外部环境，仅新增本日志和 `output/playwright/xyy-20260911-04/luna-*` 证据。

### XYY-20260911-02 — 广州核心服务入口并入华南独立验收

Task ID: XYY-20260911-02

Result: PASS

Tests performed:

- `PLAYWRIGHT_PORT=4322 env -u CI ./node_modules/.bin/playwright test tests/e2e/home-product.spec.ts tests/e2e/product-motion.spec.ts -g 'product page presents editorial|product page keeps animated'` 实际 4 passed（chromium/mobile 各覆盖核心列表与键盘顺序）。
- 单个 headless Chromium page 串行检查 1440×900 与 390×844；等待 `networkidle`、字体、DOM 与 reduced-motion 完成态，隐藏 Astro dev toolbar。两端均为 8 项、序号 01–08；07 华南与 08 B2B 末两项完整可读，华南说明精确匹配，广州独立卡片/链接均为 0，`scrollWidth === clientWidth`，末两项 opacity=1。截图：[luna-1440-last-two.png](../output/playwright/xyy-20260911-02/luna-1440-last-two.png)、[luna-390-last-two.png](../output/playwright/xyy-20260911-02/luna-390-last-two.png)，原始矩形/DOM 证据：[luna-visual-check.json](../output/playwright/xyy-20260911-02/luna-visual-check.json)。
- 本地 `GET /huanan-xiefu-yuncang` 与 `GET /guangzhou-xiefu-yuncang` 均 HTTP 200。
- `protected.json` 中 18 项保护源码 SHA-256 全部一致；当前 SSR 从 `#service-directory` 至 assurance、assurance 至 footer 与 `before.html` 对应片段一致，证据：[luna-protected-hash.json](../output/playwright/xyy-20260911-02/luna-protected-hash.json)、[luna-ssr-boundary.json](../output/playwright/xyy-20260911-02/luna-ssr-boundary.json)。

Regression coverage: 核心服务数量、连续编号、顺序、华南/B2B 链接与文案、广州入口移除、六项 needs 目录、四个占位、动效卡片键盘顺序、桌面/移动端溢出、详情页可达性、保护源码、SSR 非目标区域与样式边界。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 开发预览；截图采用合同允许的 reduced-motion 静态布局，正常键盘动效由上述 4 项 E2E 覆盖；未运行 build、`npm run verify`、全 motion 矩阵或部署环境验证。

Handoff: 返回 Sol；未修改应用实现、测试、依赖、配置、CMS、数据库或外部环境，仅更新本日志并写入本 Task 证据。

### XYY-20260911-02 — 核心服务顺序独立复测

Task ID: XYY-20260911-02

Result: PASS

Tests performed:

- 同一指定 Playwright 命令实际 4 passed（chromium/mobile 各覆盖核心列表与键盘顺序）。
- 单个 headless Chromium page 在 1440×900 与 390×844 使用 reduced-motion 检查 `#service-series`；当前 DOM 与 `after-entries.json` 完全一致：01 鞋服云仓、02 退货质检、03 后整修复、04 跨境云仓、05 华南鞋服云仓、06 华东鞋服云仓、07 直播电商仓配、08 B2B 门店仓配。两端 8 项均 opacity=1，文字矩形未越出卡片，`scrollWidth === clientWidth`，无广州独立卡片或链接，toolbar 已隐藏。截图与明细：[luna-1440-service-order.png](../output/playwright/xyy-20260911-02-order/luna-1440-service-order.png)、[luna-390-service-order.png](../output/playwright/xyy-20260911-02-order/luna-390-service-order.png)、[luna-order-visual.json](../output/playwright/xyy-20260911-02-order/luna-order-visual.json)。
- 18 项保护源码 SHA-256 全部一致：[luna-protected-hash.json](../output/playwright/xyy-20260911-02-order/luna-protected-hash.json)。

Regression coverage: 本轮仅覆盖核心服务新顺序、01–08 编号、现有文案/id/href、两端核心区可读性、无横向溢出、广州入口排除、键盘顺序及保护源码；未扩大到其他路由或全 motion 矩阵。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 开发预览；截图使用合同允许的 reduced-motion，正常键盘动效由上述 4 项 E2E 覆盖；未运行 build、完整 verify 或部署环境验证。

Handoff: 返回 Sol；未修改应用实现、测试、依赖、配置、CMS、数据库或外部环境，仅更新本日志并写入 order 证据。

### XYY-20260905-01

Task ID: XYY-20260905-01

Result: PASS

Tests performed:

- 独立审阅当前 `AGENTS.md` 及本 Task 相关 diff；确认生产/外部写入、权限、真实 CMS、数据库和 PostgreSQL → Oracle 19c 均要求准确目标、动作与环境的用户授权，且历史 TODO 不得复活生产或数据库工作。
- 场景断言确认 Directus 为 CMS 权威、公开数字仅来自 `src/lib/claims/`、CMS 成功空内容不回退，401/403/非法响应/契约错误明确失败；提交前 `npm run verify` 与部署前 `npm run verify:release` 门禁仍在。
- 场景断言确认已授权的常规可逆工作可连续执行；普通文档/只读直办例外排除治理/授权规则，MEDIUM/HIGH 保留 Luna 独立验证与 Nova Review；只读诊断不自动授权修复，Sol 是唯一调度者，证据与阶段声明需精确。
- 使用 Python `tomllib` 解析 `.codex/config.toml` 与三个子代理 TOML：主模型为 `gpt-6-astra`、推理等级 `xhigh`；Terra/Luna/Nova 仍为 `gpt-5.6-terra` / `gpt-5.6-luna` / `gpt-5.6-sol`，推理等级均为 `high`。
- `npx prettier --check AGENTS.md` 通过；`git diff --check` 通过。使用任务开始前快照核对，Terra/Sol/DEV_STATE 的新增内容均为本 Task 记录或对应配置说明，未发现覆盖既有日志的无关改动。

Regression coverage: Agent 层级与唯一调度者、MEDIUM/HIGH 闸门、授权连续性、生产/CMS/数据库/Oracle 边界、Directus fallback、claims 来源、验证门禁、证据合同、主/子模型配置和工作树差异隔离。

Remaining risks: 本 Task 仅修改治理文档、日志和主模型默认配置，未运行应用测试、浏览器、部署、生产/CMS/数据库操作；实际会话模型是否已切换不能仅由静态配置证明，需以生效会话为准。

Handoff: 返回 Sol；XYY-20260905-01 独立 QA PASS，可进入 Nova Review。`docs/LUNA.md` 为本轮新增工作账记录。

### XYY-20260904-01

Task ID: XYY-20260904-01

Result: PASS

Test Target: 本地 Directus/PostgreSQL 相关列、超 4,000 的 News 发布 payload、Oracle migration/deployment 合同与缺失覆盖。

Tests performed:

- 本地 Directus 12.0.2 与 PostgreSQL 16.15 只读检查通过；`directus_revisions.data` / `delta` 为无界 `json`，`news.content` 为无界 `text`。
- 本地共有 2,553 条 revision，最大 payload 3,229 bytes；未执行真实文章写入。PostgreSQL 只读表达式可处理超过 14,939 bytes 的 JSON。
- 临时测试探针确认 14,939 字符正文经发布路由完整传递到 mock Directus，payload 超过 4,000；探针已删除且仓库无残留 diff。
- Oracle migration/deployment 合同 2 files / 18 tests 全部通过；现有测试未覆盖 `directus_revisions` 大 payload 容量，`docs/MAINTAINABILITY.md` 也明确 Oracle 仅有静态检查。

Regression coverage: 本地运行版本、数据库连接与 Schema、revision/正文容量、发布 payload、Oracle 合同和工作区清洁度。

Remaining risks: 未连接正式 Oracle；mock payload 不等于本地真实发布成功，也不证明 CLOB 与 Directus 已兼容。

Handoff: 返回 Sol；诊断证据 PASS，正式站问题属于 Oracle revision 列容量，不是权限，本地 PostgreSQL 不复现同一 4,000 限制。

### XYY-20260821-03

Status: PASS

Test Target: `/product`、`SPECIALTY_LINKS` 的 9 个服务专题页、`/cases`、`/news`、`/senlinqikan`，以及排除范围内的 `/yundao-zhineng-jijian`。

Acceptance Criteria: 共享 CTA 结构与文案、产品页原始文案、页面级 `/contact` 主链接、ARIA 语义与键盘焦点、桌面/移动无横向溢出、旧数字化服务 CTA 保留、无控制台错误。

Tests:

- 独立运行 `npx playwright test tests/e2e/conversion-cta.spec.ts tests/e2e/service-pages.spec.ts tests/e2e/product-motion.spec.ts tests/e2e/service-motion.spec.ts`：13 passed、1 skipped；跳过项为既有服务动效测试在移动项目中的明确配置跳过。
- 独立 Playwright 路由矩阵覆盖 13 条目标路由的 1440×900 与 360×800：HTTP 200、每页恰好 1 个 `[data-conversion-cta]`、1 个 `h2`、1 个 `aside`、3 个列表项、1 个 `/contact`、ARIA 关联、键盘焦点 outline 和无横向溢出全部通过。
- 独立 Playwright 复核 `/yundao-zhineng-jijian`：`.service-cta` 为 1，`[data-conversion-cta]` 为 0。
- 独立 Playwright 采集并人工检查 `/product`、`/xiefu-yuncang`、`/cases`、`/news`、`/senlinqikan` 在桌面与移动端 reveal 完成后的 CTA 截图；左侧转化文案、橙色行动按钮、右侧三条准备信息和移动堆叠布局可读。
- 精确核对 `/product`：标题、说明、`提交仓配需求` 及三条原始准备信息保持一致；`warehouse-cta-heading` 唯一且无重复 ID。
- 全部独立检查页面无 console error 或 page error；`git diff --check` 通过。

Result: PASS

Evidence: 本地隔离站点 `http://127.0.0.1:4401`，Directus 使用不可达地址触发静态 fallback；截图保存在 Git 忽略的 `output/playwright/`。

Regression: 既有 service layout、service motion、product motion 和 service page tests 均通过；服务页原 CTA 保留边界通过。

Risks: CTA 文案当前为静态页面文案；若未来需要 CMS 后台编辑 CTA，需要另行定义数据契约与权限范围。截图检查依赖滚动 reveal 完成后采集，不代表首帧动画状态。

Handoff: 返回 Sol；Task `XYY-20260821-03` 可进入 Nova Review。

#### Re-test after style extraction

Status: PASS

Result: PASS

Tests performed:

- `npx playwright test tests/e2e/conversion-cta.spec.ts --project=chromium --project=mobile`：2 passed。
- 独立 Playwright 复测 `/product`、`/xiefu-yuncang`、`/cases`、`/news`、`/senlinqikan` 的 1440×900 与 390×844 视觉状态；等待 reveal 完成后截图，CTA 背景、栅格/移动单列布局、标题、描述、按钮及三项列表均正常。
- 独立 Playwright 检查 13 条目标路由：均 HTTP 200、恰好 1 个 CTA、无横向溢出、CTA 样式实际生效、无 console/page error。
- 独立复核 `/yundao-zhineng-jijian`：旧 `.service-cta` 为 1，新 `[data-conversion-cta]` 为 0。
- `npm run check:maintainability`：526 files，PASS。
- `git diff --check`：PASS。

Evidence: 新的 `src/styles/conversion-cta.css` 已由 `ConversionCTA.astro` 导入；代表页面 computed background 为 `rgb(240, 241, 239)`，桌面为两列、移动为单列，服务与产品 reveal 后标题 opacity 接近 1。复测截图位于 Git 忽略的 `output/playwright/retest-*`。

Regression coverage: focused CTA spec 的 Chromium/mobile 均通过；路由矩阵、服务页旧 CTA 边界、产品/服务 reveal 和响应式 overflow 均通过。

Remaining risks: 本次只移动不变样式，未扩大到 CMS CTA 数据化；截图验证覆盖 reveal 完成态，不覆盖首帧动画状态。

Handoff: 返回 Sol；返工复测通过，可进入 Nova Review。

### XYY-20260822-01

Status: PASS

Test Target: 测试站 `https://wz.tomatopia.top` 发布 Release `20260821T170201Z-eac6790`。

Acceptance Criteria: 发布身份与健康检查准确；13 条统一 CTA 目标路由在桌面和移动端可访问、CTA 可见且结构正确；无水平溢出、控制台错误或页面错误；`/yundao-zhineng-jijian` 不新增统一 CTA。

Tests:

- 只读 HTTP 验证：`/version` 返回完整 SHA `eac67903d1e65437b74f9b4ee74890dad01e3843`、`releaseId=20260821T170201Z-eac6790`、`environment=staging`；`/healthz` 返回 `status=ok`、`contactStorage=ok`。
- 真实 Chromium 浏览器矩阵：13 条目标路由分别在 1440×900 桌面端和 390×844 移动端检查，共 26/26 通过；每页 HTTP 200、恰好 1 个 `[data-conversion-cta]`、1 个 `/contact` 链接、3 条准备信息、CTA 滚动后可见、桌面双栏、移动单栏、无水平溢出。
- 重点页面 `/product`、`/xiefu-yuncang`、`/cases`、`/news`、`/senlinqikan` 完成桌面/移动截图检查；代表性桌面计算列为 `746.875px 497.922px`，移动为 `366px`。
- 排除边界 `/yundao-zhineng-jijian`：HTTP 200，`[data-conversion-cta]` 为 0，既有 `.service-cta` 为 1；无 console/page error。
- 26 次目标路由检查及排除页检查均未发现 console error 或 page error。

Result: PASS

Evidence: 截图保存在 Git 忽略的 `output/playwright/staging-*.png`；发布脚本内部 `CI=1` 门禁由 Sol 提供的发布证据为 45 个 Vitest 文件/292 项通过、39 项 E2E 通过、7 项跳过、3 项正式契约通过，构建通过，外部健康与版本核对通过且未回滚。

Regression: 覆盖统一 CTA 的 13 条目标路由、桌面/移动响应式结构、联系入口、准备信息行数、无溢出、渲染错误和排除页面边界；未执行 CMS 写入、表单提交或生产环境操作。

Remaining risks: 本次为发布后只读验收；CTA 文案仍为静态页面内容，未来若需要 CMS 编辑需另行定义数据契约与权限范围。截图检查覆盖滚动后的 CTA 可见态，不覆盖动画首帧。

Handoff: 返回 Sol；Task `XYY-20260822-01` 测试站发布后验收通过，可完成最终验收与状态同步。

#### Re-test after Nova formatting review

Status: PASS

Test Target: Terra 对 `tests/unit/image-cache-contract.test.ts` 的 Prettier 格式修复。

Tests performed:

- Diff 核对：仅将 `readProjectFile` 的单行表达式拆为两行；无断言、测试行为或应用代码变化。
- `npm run format:check`：通过，所有匹配文件均符合 Prettier 格式。
- `npx vitest run tests/unit/image-cache-contract.test.ts`：1 个测试文件、8 项测试通过，耗时 319ms。
- `git diff --check`：通过。

Result: PASS

Regression coverage: 覆盖 Nova 指出的 GitHub CI 格式门禁和受影响图片缓存契约测试；本次变更为纯格式调整，不改变发布代码或测试语义。

Remaining risks: 无新增功能风险；完整发布门禁由 Sol 按流程决定是否重新执行。

Handoff: 返回 Sol；Task `XYY-20260822-01` 的格式阻塞已通过独立复测，可进入最终 Review/同步。

#### Re-test after staging release 539bfd4

Status: PASS

Test Target: 测试站 `https://wz.tomatopia.top` 当前发布 Release `20260821T235850Z-539bfd4`。

Tests performed:

- 只读 HTTP 验证：`/version` 返回完整 SHA `539bfd44c05d81b5b7a1246cb009beec4c58f4c1`、`releaseId=20260821T235850Z-539bfd4`、`environment=staging`、`cmsSchemaVersion=2026-08-cms-hardening`；`/healthz` 返回 HTTP 200、`status=ok`、`contactStorage=ok`。
- 真实 Chromium 矩阵：13 条目标路由分别在 1440×900 桌面端和 390×844 移动端检查，共 26/26 通过；每页 HTTP 200、恰好 1 个 `[data-conversion-cta]`、1 个 `/contact` 链接、3 条准备信息、CTA 滚动后可见、无水平溢出。
- 响应式结构：桌面端 13/13 为双栏，代表性计算列 `746.875px 497.922px`；移动端 13/13 为单栏，代表性计算列 `366px`。
- 排除边界 `/yundao-zhineng-jijian`：HTTP 200，统一 CTA 为 0，既有 `.service-cta` 为 1。
- 26 次目标路由检查及排除页检查均未发现 console error 或 page error；当前 Release 截图保存在 Git 忽略的 `output/playwright/staging-*-539bfd4.png`。

Result: PASS

Regression coverage: 覆盖当前目标 SHA 的发布身份、健康状态、13 条 CTA 路由桌面/移动布局、联系入口、准备信息、无溢出、渲染错误和排除页面边界；未执行 CMS 写入、表单提交或生产环境操作。

Remaining risks: 本次为发布后只读验收；CTA 文案仍为静态页面内容，未来如需 CMS 编辑需另行定义数据契约与权限范围。截图检查覆盖滚动后的 CTA 可见态，不覆盖动画首帧。

Handoff: 返回 Sol；Task `XYY-20260822-01` 当前 staging Release 已通过独立发布后复验，可完成最终验收与状态同步。

### XYY-20260824-01

Status: FAIL

Test Target: XYY-WEB `/api/contact` → XYY-xiansuo `/api/integrations/website-leads`，包括两端鉴权、字段映射、owner 控制、手机号/座机、duplicate、事务、健康检查、失败语义、客户端边界和回归门禁。

Acceptance Criteria: 独立 Integration Bearer Token；官网浏览器只调用 `/api/contact`；XYY-WEB 保留现有 body/content-type/rate-limit/honeypot/privacy/phone/email 校验并以有限超时失败关闭；XYY-xiansuo 正确映射并服务端控制 owner/created_by，duplicate 不重复插入且不返回 500；Directus CMS health 与 Xiansuo contact health 分离；不泄露 Secret，不修改 Oracle/SQLite Schema，不双写。

Tests:

- `/home/yj/xiansuo/server`：`npm run build` 通过；`npm test` 通过，178 tests passed、0 failed。
- `/home/yj/XYY-GEO/website`：`npm run verify` 通过，46 test files、305 tests passed；typecheck、lint、maintainability、assets、Astro build 均通过。
- XYY-WEB 临时 Playwright 配置位于 `/tmp/xyy-luna-playwright.config.ts`，使用绝对 `testDir`、仓库 `webServer`（显式 cwd）和 `/usr/bin/google-chrome`；E2E `39 passed / 7 skipped`。桌面与移动项目均实际执行；跳过项为仓库既有移动项目配置的明确 skip。
- XYY-WEB formal 临时配置 `/tmp/xyy-luna-formal.config.ts` 使用同一系统 Chrome；formal `3 passed`。
- 独立 Xiansuo route 注入矩阵覆盖无 Authorization、非 Bearer、错误 Token、员工 JWT、正确 Token、短 Token、缺失/无效 owner、非法/超长/null payload、手机号、座机、字段映射、伪造 owner/created_by、格式变体 duplicate、lead+audit rollback 和员工 GET `/api/leads` JWT 语义；仓库集成测试全部通过。
- 独立源码/配置检查确认浏览器没有直接调用 `xs.tomatopia.top`；XYY-WEB 仅在服务端 storage 使用 `XIANSUO_API_URL`；health 同时要求 `cmsContent` 与 `contactStorage`；diff 中未发现真实 Secret、Oracle/数据库迁移或双写。
- `git diff --check`：XYY-WEB 与 XYY-xiansuo 均通过。

Result: FAIL

Expected: Integration API 在非 duplicate 的数据库/审计异常时返回不泄露内部错误细节的稳定 500 包络。

Actual: 直接将 `websiteLeadIntegrationRoutes` 注册到默认 Fastify 实例（未附加应用级错误处理器）后，审计触发器 `RAISE(ABORT, 'SQLITE_CONSTRAINT secret-detail')` 使合法 POST 返回 HTTP 500，响应体为 `{"statusCode":500,"code":"ERR_SQLITE_ERROR","error":"Internal Server Error","message":"SQLITE_CONSTRAINT secret-detail"}`，泄露 SQLite 错误详情。

Reproduction: 在隔离临时 SQLite 中建立 `audit_logs` 的 `BEFORE INSERT` 触发器，调用带正确随机 Integration Token 的合法 `/api/integrations/website-leads` 请求；未修改仓库测试或业务代码。当前 `src/index.ts` 的完整 `buildApp()` 确有统一 `setErrorHandler`，生产组装路径返回 generic `{code:1,msg:'服务器内部错误',data:null}`，但 route 本身在默认 Fastify 注册方式下仍可泄露，属于接口局部安全缺口。

Evidence: 临时 probe 输出 `status=500`、`leaksSecret=true`、`leaksSqlite=true`；相关实现为 `server/src/routes/website-leads.ts` 的事务 catch 在非 duplicate 异常处 `throw error`，完整应用级 handler 位于 `server/src/index.ts`。

Likely affected area: XYY-xiansuo Integration API 的非唯一数据库异常、审计写入异常或未来任何未预期异常；官网端会将下游 500 转为通用失败，但直接 API 调用方可看到内部错误。

Severity: HIGH（客户线索 Integration API 的错误响应可能泄露数据库实现细节；当前完整生产组装路径有缓解，但路由缺少局部 fail-closed 保证）。

Regression: 业务功能、Auth、payload、字段/owner/duplicate/事务、员工 JWT、官网 contact 安全校验、CMS fallback、桌面/移动浏览器、formal、health contract 和两仓库 build/verify 均通过；FAIL 仅来自上述独立错误泄露 probe。

Remaining risks: Terra 需在原 Task ID 下修复 Integration route 的非 duplicate 异常响应并补充断言；随后 Luna 必须重新执行相关 Xiansuo tests、XYY-WEB verify、错误语义 probe 和必要浏览器回归。未执行部署、生产环境修改、CMS 写入、数据库迁移、push 或 merge。

Handoff: 返回 Sol；`XYY-20260824-01` 保持 FAIL，按 `Luna → Sol → Terra → Sol → Luna Re-test` 闭环，不进入 Nova Review。

#### Re-test after Integration error-envelope fix

Status: PASS

Test Target: Terra 对 XYY-xiansuo `server/src/routes/website-leads.ts` 非 UNIQUE 异常 catch 的固定 500 响应，以及同一 Task 的 duplicate、事务回滚和官网回归门禁。

Tests performed:

- Diff 核对：XYY-xiansuo 本次实现变更仅为 Integration route 的 rollback 后固定返回和对应测试断言；官网业务实现文件未在此次返工中改变，Sol 另行修正了一处 README 历史说明。用户 `.codex/config.toml` 与其他已有改动保留。
- 独立复现原失败：在临时 SQLite `audit_logs` trigger 中执行 `RAISE(ABORT, 'SQLITE_CONSTRAINT secret-detail')`，直接注册 `websiteLeadIntegrationRoutes` 的默认 Fastify 实例调用合法请求，得到 HTTP 500，响应体严格为 `{"code":1,"msg":"线索接收失败","data":null}`。
- 敏感响应检查：响应不含 `error`、`message`、`stack`、`SQLITE`、`secret-detail`、Integration Token、手机号或其他客户字段；审计异常后 `leads` 对应手机号计数为 0，确认 rollback。
- 独立 duplicate 复测：先提交 `13700137000`，再提交格式变体 `137 0013-7000`；两次均为 HTTP 200，第二次为 `{code:0,msg:"线索已存在",data:{duplicate:true}}`，数据库仍只有 1 条。
- `/home/yj/xiansuo/server`：`npm run build` 通过；`npm test` 178 tests passed、0 failed。
- 两仓库 `git diff --check`：通过。

Result: PASS

Regression coverage: 原 Luna PASS 中的 XYY-WEB `verify`（46 files / 305 tests）、XYY-WEB E2E（39 passed / 7 skipped，桌面/移动系统 Chrome）、formal（3 passed）、Auth/payload/owner/映射/手机号/座机/duplicate/员工 JWT/health/Secret/Oracle 边界证据仍适用；Xiansuo 全量复测再次通过。官网 contact storage 与浏览器调用边界未在 Terra 返工中改变。

Remaining risks: 本次只完成本地实现与验证；双方生产环境变量、部署和真实端到端联调仍未执行。Integration API 仍应通过完整 `buildApp()` 运行，不能脱离仓库统一 Fastify 错误配置单独暴露；本复测已确认 route 自身也 fail-closed。

Handoff: 返回 Sol；`XYY-20260824-01` 的 Luna 安全阻塞已关闭，结果为 PASS，可进入 Nova Review。未部署、未修改生产环境、未执行 CMS/数据库迁移、未 push/merge。

#### Re-test after Nova Review: production configuration and documentation contract

Status: PASS

Test Target: Nova 指出的生产 Web 环境模板/prepare/deploy 一致性、XYY-xiansuo PM2 环境透传、隔离加载测试，以及历史 `contact_leads` 保留与当前不新写/不迁移文档契约。

Tests performed:

- Web 正式模板 `deploy/production/web/web.env.example`、`deploy/production/web/prepare-web-server.sh`、`scripts/deploy.sh` 一致要求 `DIRECTUS_CONTENT_TOKEN`、HTTPS `XIANSUO_API_URL` 和 `XIANSUO_INGEST_TOKEN`；均不再把 `DIRECTUS_CONTACT_TOKEN` 或 legacy `DIRECTUS_TOKEN` 作为 Web runtime 前置条件。
- 模板只包含非真实 placeholder；`XIANSUO_INGEST_TOKEN` 为空，未发现真实 Secret。`bash -n deploy/production/web/prepare-web-server.sh`：PASS，未执行脚本、root 操作或部署。
- `tests/unit/production-web-contact-config.test.ts` 已纳入 Website verify，断言模板、prepare、root deploy 三者契约一致及旧联系令牌/fallback 缺失。
- Xiansuo `deploy/ecosystem.config.cjs` 显式透传 `WEBSITE_LEAD_INGEST_TOKEN`、`WEBSITE_LEAD_OWNER_ID`，无默认值；`server/test/deploy-ecosystem.test.ts` 使用随机临时 token、隔离 `XIANSUO_SERVER_DIR`，恢复环境变量与 `require.cache`，未调用 PM2。该测试在全量测试中通过。
- `README.md`、`deploy/production/web/README.md` 和 `docs/CMS_CONTENT_MODEL.md` 明确：历史 Directus `contact_leads` 保留；当前 Web 不新写、不迁移、不双写；新留言走 XYY-xiansuo；health 分离为 `cmsContent` 与 `contactStorage`。Sol 的当前任务措辞修订不改变该客观边界。
- Website：`npm run verify` 通过，47 test files、306 tests，Astro build/typecheck/lint/maintainability/assets 均通过；`npm run format:check` 通过。
- Xiansuo：`npm run build && npm test` 通过，179 tests passed、0 failed。
- 两仓库 `git diff --check`：PASS。
- 前轮浏览器 runtime 未改变；此前使用系统 Chrome 的 E2E `39 passed / 7 skipped`（桌面/移动）及 formal `3 passed` 证据继续适用，本轮未机械重跑。

Result: PASS

Regression coverage: 覆盖 Nova 指出的三项阻断：生产 Web 三处配置契约、Xiansuo PM2 实际环境透传与隔离恢复、CMS 历史线索保留/当前不写不迁移/health 分离文档；同时覆盖两仓库格式、类型、构建、单元测试和 diff 门禁。未执行 PM2、部署、生产环境、CMS 写入、数据库迁移、push 或 merge。

Remaining risks: 真实生产 token、有效 `WEBSITE_LEAD_OWNER_ID` 和双方运行环境仍需未来经授权配置；本次只验证模板、代码和测试，不代表生产已切换。

Handoff: 返回 Sol；Nova 指出的配置/文档阻断已通过独立复测，`XYY-20260824-01` 的 Luna 结果为 PASS，可进入 Nova Re-review。

### XYY-20260824-02

Status: FAIL

Risk: HIGH

Test Target: 发布后 `xs.tomatopia.top` Xiansuo、`wz.tomatopia.top` staging Web、真实浏览器联系表单端到端链路，以及正式主站只读完整性。

Tests performed:

- XYY-xiansuo public checks：`https://xs.tomatopia.top/` HTTP 200；`/api/health` HTTP 200；Integration health with server-side token HTTP 200、`code=0`、`data.status=ok`；Integration health without Authorization HTTP 401；伪造员工 JWT HTTP 401；员工 `/api/leads` without Authorization HTTP 401。
- Xiansuo systemd：`xiansuo-api.service` 为 `active/running`，`NRestarts=0`；未执行 PM2、部署或生产写入。
- Website staging：`/version` 返回 `gitSha=4c1f31346ebe19664bccfec13d69841bd31a5e4e`、`releaseId=20260824T090653Z-4c1f313`、`environment=staging`；`/healthz` 返回 `status=ok`、`cmsContent=ok`、`contactStorage=ok`。
- 主站只读 SHA：主页 `45291ef9c7c8ab1751a7747469f701a073db64236abc9acc51fea45d64ed291e`；robots `1a3b3749ed2976e528adbe550381110e98f669decc0d3f5e6043ac05f2e026ee`，均与验收基线一致；未提交主站表单。
- 只读 SSH SQLite 核对：配置 owner 为 `2`；当前已存在的 direct smoke lead ID 8 为测试数据，但手机号为 `01000000001`。查询本 Task 要求的规范化手机号 `01000000002` 返回不存在，未发现本次要求的第二条测试线索。
- Git：任务开始时仅有用户已有 `.codex/config.toml` 修改；未修改业务代码、生产配置、CMS、数据库或 Secret。`git diff --check` 已通过。

Result: FAIL

Expected: 使用真实 Chrome UI 打开 `https://wz.tomatopia.top/contact`，提交手机号 `010-00000002` 的受控测试留言两次，并获得两次 UI 成功后再做 Xiansuo SQLite 字段/duplicate/audit 核对。

Actual: Chrome 扩展浏览器在两种真实 UI 操作路径均无法加载 staging 联系页：`tab.goto('https://wz.tomatopia.top/contact')` 两次各超时约 30 秒；认领现有 Chrome 空白标签后再次导航仍超时，标签保持 `about:blank`。因此没有实际提交表单，也没有创建本 Task 的测试 lead；不能将 HTTP/SSH 只读结果冒充 UI PASS。

Reproduction: 通过 browser skill 连接 Chrome，创建/认领 `about:blank` 标签后导航到 `https://wz.tomatopia.top/contact`；两次 `goto` 均在 30 秒超时。内置浏览器表面不可用，未切换到 curl 或其他自动化方式代替 UI 操作。

Evidence: 浏览器导航失败；SQLite 只读查询 `phone='0100000002'` 返回 `lead=null`；现有 ID 8 的手机号为 `01000000001`，不是本 Task 要求的 `010-00000002`。发布版本、健康、鉴权和主站 SHA 只读检查均通过。

Likely affected area: 当前 Chrome 扩展/浏览器控制环境与 staging 页面导航，不是已验证的应用发布版本或 Integration API；无法据此判断真实 UI 表单提交、浏览器请求仅到 Web、桌面/移动 UI 提交结果。

Severity: HIGH（用户明确要求的真实 UI 端到端验收未完成；不得以服务端 smoke 替代）。

Remaining risks: 未验证第二条受控线索的字段映射、duplicate 不覆盖、无 follow-up、audit、Directus 中不存在该 phone，以及桌面/移动真实 UI 的控制台/网络请求证据。当前未产生新的测试线索，无需清理。

Handoff: 返回 Sol；`XYY-20260824-02` 保持 FAIL。需恢复可用浏览器控制后沿用同一 Task ID 重试 UI 表单；未部署、未写生产 CMS、未操作 Oracle、未 push/merge。

#### Re-test: real Playwright UI after browser-control failure

Status: PASS

Test Target: 使用独立 Playwright CLI Chromium session `luna-task02-retest-headless` 复测 `https://wz.tomatopia.top/contact` 桌面/移动 UI、两次相同手机号提交、浏览器网络边界，以及 Xiansuo staging 数据落库。

Tests performed:

- 真实 Playwright CLI：`bash /home/yj/.codex/skills/playwright/scripts/playwright_cli.sh --session luna-task02-retest-headless open https://wz.tomatopia.top/contact`；headed 模式因当前会话无 X server 不可用，改用同一真实 Chromium 的 headless UI session，未改仓库 Playwright 配置。
- 桌面表单实际填写并提交两次：姓名 `STAGING E2E 测试`、电话 `01000000002`、公司 `XYY-STAGING-DO-NOT-FOLLOW`、邮箱 `test@example.test`、服务“其他”、受控 E2E message、隐私同意。两次页面均显示“提交成功！商务团队将根据您的需求与您联系”。
- Playwright `requests` 记录两次均为 `POST https://wz.tomatopia.top/api/contact => 200 OK`；未出现浏览器直连 `xs.tomatopia.top`，未出现其他 contact 目标。`console`：0 messages，Errors 0，Warnings 0。
- 移动 viewport `390x844` 真实打开 contact 页面；表单、提交按钮和移动导航均可见，点击“打开菜单”后出现“移动端导航”及全部主要入口；保存了 snapshot 与 screenshot：`.playwright-cli/page-2026-08-24T09-33-48-737Z.yml`、`.playwright-cli/page-2026-08-24T09-34-00-265Z.png`、`.playwright-cli/page-2026-08-24T09-34-09-515Z.yml`。
- 只读 SSH SQLite：测试线索唯一为 ID `9`（TEST ONLY / DO NOT FOLLOW），`phone=01000000002`，`contact_name`、`company_name`、`source=官网留言`、`status=新线索`、`intent_level=未知`、`lead_date=2026-08-24`、`owner_id=2`、`created_by=2` 均正确；`demand_note` 完整保留受控 message，`source_note` 包含 `咨询服务：other` 与 `邮箱：test@example.test`。
- 同号第二次提交未覆盖原记录：`leads` count=1；`audit_logs` 仅有该 lead 的一条 `create`（`user_id=2`、`source=website_integration`）；`follow_ups` 为空。未删除或修改任何记录。
- staging Directus `contact_leads` 只读查询返回 HTTP 403（当前内容 Token 无权读取该历史私有集合），未执行写入/删除/迁移；因此不能以无权限响应冒充记录不存在，但 Xiansuo 唯一测试线索与浏览器证据均已核对。
- Xiansuo 公开 H5 根页面 HTTP 200、`/api/health` HTTP 200；Integration health 正确服务 Token HTTP 200，缺失 Authorization HTTP 401，伪造员工 JWT HTTP 401；员工 `/api/leads` 无认证 HTTP 401。staging `/version` 为 SHA `4c1f31346ebe19664bccfec13d69841bd31a5e4e`、release `20260824T090653Z-4c1f313`，`/healthz` 为 `cmsContent=ok/contactStorage=ok`。
- 正式主站只读 SHA 仍为主页 `45291ef9c7c8ab1751a7747469f701a073db64236abc9acc51fea45d64ed291e`、robots `1a3b3749ed2976e528adbe550381110e98f669decc0d3f5e6043ac05f2e026ee`；未提交主站表单。前轮 Xiansuo `build + test`、Website `verify`、正式 E2E/formal 和安全边界证据未因本次 UI-only 重试而改变，继续适用。
- 两仓库 `git diff --check`：通过；Xiansuo 工作树无新修改，Website 仅保留用户 `.codex/config.toml` 与本工作账改动。未输出或提交 Secret，未触碰 Oracle、生产 CMS、生产数据库、部署、PM2、push 或 merge。

Result: PASS

Regression coverage: 关闭初轮浏览器控制通道 FAIL；完成真实桌面两次 UI 提交、移动页面可用性、浏览器仅调用 Web `/api/contact`、Xiansuo duplicate/字段/owner/audit/follow-up 只读核验，并复核发布版本、健康、鉴权和正式主站完整性。

Remaining risks: staging Directus `contact_leads` 当前 Token 无读取权限（HTTP 403），无法从该接口直接证明该 phone 的历史集合记录数；本次未扩大权限。测试线索 ID 9 必须保留并标记 TEST ONLY / DO NOT FOLLOW。真实生产配置、生产提交和生产数据仍未在本次执行。

Handoff: 返回 Sol；同一 Task ID `XYY-20260824-02` 的发布后独立 QA 复测 PASS，可进入 Sol Final Acceptance。测试线索 ID 9：TEST ONLY / DO NOT FOLLOW。

#### No Double Write supplement

Status: PASS

Independent evidence:

- 检查 `/tmp/xyy-staging-directus-readonly.sh`：脚本只读取 `/var/www/xyy-cms/.env` 以供连接，设置运行时 `PGPASSWORD`，执行 `BEGIN TRANSACTION READ ONLY`、单条 `contact_leads` 规范化手机号计数查询和 `COMMIT`；不含写入、删除、迁移命令，不输出凭据。
- 通过 SSH 独立执行该脚本，实际输出事务边界与计数 `0`：Directus staging `contact_leads` 中不存在 `01000000002`。API 403 后未扩大 Token 权限。
- 通过只读 SQLite 独立复核 Xiansuo `phone=01000000002` 的 `leads` count=`1`。未执行删除、更新或其他数据库写操作。

Result: PASS

No Double Write: 对本次受控线索，Directus=0、XYY-xiansuo=1，符合新留言唯一登记目标；Oracle/Directus 历史数据未迁移或修改。

Handoff: 返回 Sol；`XYY-20260824-02` 的 No Double Write 补证完成，最终 QA 仍为 PASS。

### XYY-20260824-03

Status: PASS

Test Target: `wz.tomatopia.top` 联系表单经 staging `/api/contact` 和服务端 HTTPS Integration 写入 XYY-xiansuo `leads` 的真实路径。

Acceptance Criteria: 表单成功；浏览器 staging `/api/contact` 请求成功；XYY-xiansuo 中出现且仅出现本次测试线索；联系人、来源、状态及 `[XYY PATH TEST]` 标记一致。

Tests: 独立只读检查 Playwright 提交后快照、网络 trace、控制台/page error 与截图；只读查询 XYY-xiansuo live SQLite 中规范化电话、姓名和需求标记的唯一记录，并复核 audit 和 follow-up。

Result: PASS

Evidence: 页面显示提交成功；trace 仅有一次 `POST https://wz.tomatopia.top/api/contact`，HTTP 200，无浏览器直连 Xiansuo、无控制台或页面错误。线索 ID 10 唯一匹配，`contact_name=Codex路径测试-请勿跟进`、`source=官网留言`、`status=新线索`，`demand_note` 包含 `[XYY PATH TEST]`；对应一条 website Integration create audit，无 follow-up。

Regression: 本任务只验证指定路径，未重新提交表单，未访问 `56xyy.com`，未写 CMS/数据库，未修改应用、配置或生产基础设施。

Risks: 无阻断；证据来自 Sol 本次真实浏览器会话和 Luna 的独立只读远端复核。

Handoff: 返回 Sol；路径验证 PASS，可最终关闭 `XYY-20260824-03`。

### XYY-20260824-04

Status: PASS

Test Target: XYY-WEB 本地/GitHub/staging 发布一致性、原子回滚资料，以及 XYY-xiansuo 本地/GitHub/runtime 无变更一致性。

Acceptance Criteria: Web refs 与目标提交一致、CI 成功、staging 版本和双健康正常、核心路由可用、回滚目标有效；Xiansuo 三方 SHA 一致且服务未重启；无 Secret、主站、Oracle 或数据库越界。

Tests: 独立只读核对 Git refs、GitHub CI、staging `/version` 与 `/healthz`、8 个核心路由和真实 404、远端 current/previous Release、PM2 运行目标；核对 Xiansuo Git/runtime SHA、公开 health、systemd 状态与重启计数；扫描目标增量的 Secret 和 Scope。

Result: PASS

Evidence: Web 本地/GitHub main 与 feature 均为 `2c75bcd0d3878f4877afac1cc07c4dfa18913360`，CI Run `32788366421` 成功；staging Release 为 `20260825T054116Z-2c75bcd`，`cmsContent=ok`、`contactStorage=ok`，PM2 online，上一 Release 存在。Xiansuo 三方均为 `3c3eb1baa82a942c4a5f867a50d3e640b8497a5c`，systemd active/running、`NRestarts=0`。

Regression: 覆盖发布身份、健康、核心路由、真实 404、回滚、进程状态、Xiansuo 无重启及 Secret/Scope 边界；未提交表单，未访问正式主站，未读取 Token 或操作数据库。

Risks: 无阻断；staging `/healthz` 已验证联系存储依赖，无需读取 Integration Token。

Handoff: 返回 Sol；发布后独立 QA PASS，可进入 Nova Review 与最终验收。

### XYY-20260825-01

Result: PASS

Tests performed:

- 独立检查 `/home/yj/xiansuo` 实际 diff：仅 `server/src/routes/website-leads.ts` 与 `server/test/website-leads-integration.test.ts`；无 Schema/迁移、生产配置、既有线索或 Secret 改动。`git diff --check`：PASS。
- `cd /home/yj/xiansuo/server && npx tsx --test test/website-leads-integration.test.ts`：8/8 通过；五个稳定码分别写入 `鞋服云仓`、`后整质检修复`、`物流云`、`全链路解决方案`、`其他`，中文/自定义/未知服务保持原值，`service=null` 与 email-only `source_note` 行为正确。
- `cd /home/yj/xiansuo/server && npm run build`：PASS。
- `cd /home/yj/xiansuo/server && npm test`：180/180 通过、0 failed。
- XYY-WEB 聚焦合约：`npx vitest run tests/unit/contact-service-cms.test.ts tests/unit/contact-integration.test.ts tests/unit/contact.test.ts`：3 files、21 tests 通过；只读核对 `ContactInquiryFields.astro` 与 CMS/test 合约的五个 code/label 完全一致。
- XYY-WEB `git diff --check`：PASS；当前 Web 工作树仅有 Terra 的 `docs/TERRA.md` 日志变更，无 Web 业务实现 diff。

Regression coverage: 全量 Xiansuo tests 覆盖 Integration 鉴权、严格 payload、duplicate/idempotency、owner 控制、audit、事务回滚、员工 JWT、手机号/座机规范化；聚焦 Web contact tests 覆盖服务字段、服务端白名单 payload、duplicate 成功语义、失败关闭、honeypot、限流、body/email 校验、HTTPS 与短 Token 配置。未执行无关浏览器/E2E 矩阵，符合本任务范围。

Remaining risks: 未来新增官网服务码会继续按原值写入，需另行确认中文标签；本次未部署、未写生产 CMS/数据库、未修改 Web 业务代码，未验证生产运行环境。

Handoff: 返回 Sol；`XYY-20260825-01` 独立 QA PASS，可进入 Nova Review 与最终验收。

#### Re-test after Nova REJECTED

Task ID: XYY-20260825-01

Result: PASS

Tests performed:

- 独立检查 Terra 最终 diff：Xiansuo 仅修改 `server/src/routes/website-leads.ts` 与 `server/test/website-leads-integration.test.ts`；实现使用 `Map.get()`，新增 `toString`、`constructor`、`__proto__` 原型键未知值回归，Web 业务代码未修改。
- `cd /home/yj/xiansuo/server && npx tsx --test test/website-leads-integration.test.ts`：8/8 通过；五个稳定码映射正确，普通未知/中文自定义值及三个原型键未知值均持久化原值，`service=null` 与 email-only 正确。
- `cd /home/yj/xiansuo/server && npm run build`：通过。
- `cd /home/yj/xiansuo/server && npm test`：180/180 通过、0 failed。
- `/home/yj/xiansuo` 与 XYY-WEB `git diff --check`：均通过。

Regression coverage: 集成测试及全量服务端测试覆盖 Bearer 鉴权、严格 payload、owner/active owner、duplicate 与手机号格式化、audit source、事务回滚、员工 JWT；本次新增持久化原型键未知值覆盖，确认不存在对象原型属性误映射。

Remaining risks: 未来新增服务码仍按原值保存，需另行确认中文标签；本次未部署、未写生产 CMS/数据库、未修改 Web 业务代码。

Handoff: 返回 Sol；Nova REJECTED 项已完成返工后的独立 QA Re-test，`XYY-20260825-01` PASS，可继续 Nova Review/最终验收。

### XYY-20260825-02

Task ID: XYY-20260825-02

Result: PASS

Tests performed:

- 独立核对 XYY-xiansuo 本地 `main` 与 feature、GitHub `main` 与 feature 均指向完整 SHA `a5f82b96b271e266af58ca14b505ad026f050244`；目标 commit 仅改动 `server/src/routes/website-leads.ts` 与对应集成测试。XYY-WEB commit `17dd56d201ea6666a3e972488e914a97e6484778` 仅改动治理/工作账文档，GitHub CI Run `32818079729` 成功。
- 只读核对生产 systemd：`xiansuo-api.service` 为 `active/running`、`NRestarts=0`，`ExecStart` 与 `/opt/xiansuo-releases/a5f82b96b271e266af58ca14b505ad026f050244/RELEASE_SHA` 一致，环境文件仍为 `/etc/xiansuo/xiansuo-api.env`；旧 release `3c3eb1b...` 与 `/var/backups/xiansuo/XYY-20260825-02/xiansuo-api.service.pre` 均存在。
- `https://xs.tomatopia.top/api/health` HTTP 200；Nginx 记录重启瞬间 14:45:17 一次 502，14:45:19 恢复 200，无回滚启动迹象。release journal 自 14:45 起无 error-like 服务日志或凭据泄露；token 关键词仅出现在迁移描述文本。
- 独立检查 Sol 提供的真实 Playwright trace 与截图：恰有 `POST https://wz.tomatopia.top/api/contact`、HTTP 200，截图显示“提交成功”；未见浏览器直连 Xiansuo。远端 SQLite 只读查询确认规范化手机号 `01000000025` 精确一行、预期 lead ID 12，联系人“XYY标签发布测试-请勿跟进”，来源“官网留言”、状态“新线索”；`source_note` 含 `咨询服务：鞋服云仓` 且不含 `cloud-warehouse`，需求标记 `[XYY-20260825-02 LABEL TEST]` 存在，create audit=1、follow-up=0。
- Xiansuo `website-leads-integration.test.ts` 聚焦测试 8/8 通过；未写生产数据、未读 Integration Token、未修改应用/配置/服务/Git。

Regression coverage:

- 覆盖 release 三方身份、systemd 健康与重启计数、环境路径、回滚资料、短暂 502 后恢复、真实浏览器成功页/网络边界、lead 字段映射、服务标签中文化、唯一记录、audit 与无 follow-up，以及 Secret/Schema/迁移/Directus/Oracle/正式主站范围检查。
- GitHub Xiansuo CI Run `32818086795` 的唯一失败为未改动的 `phase45-pilot-readiness.test.ts` 在 Node 22 下调用不存在的 `db.serialize`（179/180）；baseline `3c3eb1b...` CI 也为 failure，且本次目标集成测试 8/8、生产标签 E2E 均通过。该既有全局 CI 问题对本次标签发布非阻断，未修改相关测试或 workflow。

Remaining risks:

- Xiansuo 全局 GitHub CI 仍有与本任务无关的 Node 22/SQLite API 兼容性失败，后续应由独立维护任务处理；本任务不扩大范围。
- 测试线索 ID 12 为 `TEST ONLY / DO NOT FOLLOW`，应按既定审计策略保留；本次未执行删除。

Handoff: 返回 Sol；XYY-20260825-02 发布后独立 QA PASS，可进入最终验收。

### XYY-20260830-01

Task ID: XYY-20260830-01

Result: PASS

Tests performed:

- `npm run cms:generate-content-seeds` 连续执行两次均通过；生成结果均为 10 个 service pages、14 个 publications、6 个 case details，生成文件 SHA-256 前后及两次执行后保持一致，确认生成器幂等且保留 `stats`/`features`。
- `npx vitest run tests/unit/service-page-seed-structure.test.ts tests/unit/cms-setup.test.ts tests/unit/cms-sync.test.ts`：3 个文件、24 项测试通过。覆盖 9 条 `SPECIALTY_LINKS` 目标、每页 4 个完整 stats/6 个完整 features 且与源页面 props 一致、精确 `img_src` 映射、`sort=slug`、只改三个结构字段、dry-run 无 CMS 请求、缺失/重复记录、不完整 Seed、已配置 `hero_image`、非 published 的 fail-closed。
- `npm run verify`：48 个测试文件、316 项测试通过；typecheck（373 files/0 diagnostics）、lint、maintainability、assets、生产构建均通过。
- `npm run format:check`：通过；`git diff --check`：通过。
- 隔离临时目录调用 `createCmsSyncRuntime.writeBackup(..., { includeDryRun: true })`：备份文件权限为 `0600`；仓库 `output/cms-sync/` 命中 `.gitignore:8 output/`。未连接真实 Directus，未执行真实环境 repair 或任何 CMS PATCH。
- 使用隔离临时目录和 mock Directus fetch 执行 repair CLI 默认路径：仅发出 1 次 `GET /items/service_pages?limit=-1&sort=slug`，规划 9 次 PATCH、实际 PATCH 次数为 0，生成 1 个权限 `0600` 的备份；确认默认模式为 dry-run 且不写 CMS。
- 只读 HTTP 矩阵核对 9 条目标页：`https://wz.tomatopia.top` 全部 HTTP 200、每页 6 个 feature 项且使用期望 hero URL；主站 `https://56xyy.com` 当前 9 页均为 0 个 feature 项、6 页未使用期望新 hero URL，作为本次修复前的已知生产缺陷基线，不作为未部署代码的失败。
- `src/lib/directus-content-queries.ts` 及运行时 CMS authority/fallback 路径无 diff；本次无业务实现、数据库/Schema、生产配置或部署变更。

Regression coverage: 覆盖 Seed 生成、9 条目标页结构完整性、图片缓存规避映射、CMS 修复 CLI 的计划/字段范围/安全前置条件、备份与忽略规则，以及全站 type/lint/test/build/资源门禁和 staging/main 只读页面证据。

Remaining risks: 本次验证未使用真实管理员 Token，未执行生产 CMS dry-run/apply；生产修复仍需由获授权人员先备份，再执行默认 dry-run，确认 9 条记录均满足 published、无 `hero_image` 且计划仅涉及 `stats`/`features`/`img_src` 后再 apply，并完成回读验证。9 次 PATCH 不具备事务语义，中断时必须依据备份和零差异复核处理。主站当前缺失内容和旧图片仍待该受控 CMS 修复流程解决。

Handoff: 返回 Sol；`XYY-20260830-01` 独立 QA PASS，可进入 Nova Review。未部署、未推送、未写 CMS、未修改 Oracle/数据库。

### XYY-20260831-02

Status: FAIL

Test Target: News 发布时间可见性与 `POST /api/integrations/news/batch` 批量发布接口的独立 QA；同时覆盖既有 News、Directus 读取、联系线索 Integration 和仓库门禁回归。

Acceptance Criteria: 无时区 Directus 时间按 Asia/Shanghai 解释；带 `Z`/offset 的时间按绝对时刻解释且 malformed timestamp 被拒绝；未来文章不显示并在过滤后分页；批量发布接口必须严格 Bearer 鉴权、三类 Token 独立且配置缺失/过短/复用时 fail-closed；Directus success response 无效时不得 false success；现有功能与安全边界不回归。

Tests performed:

- 独立运行 `npx vitest run tests/unit/news-publication-time.test.ts tests/unit/news-publishing-api.test.ts tests/unit/news-publishing-errors.test.ts tests/unit/directus.test.ts tests/unit/contact-integration.test.ts`：5 files、54 tests 通过。
- `npm run verify`：typecheck 382 files/0 diagnostics、lint、maintainability、assets、51 files/348 tests、Astro build 全部通过。
- `git diff --check`：通过。
- 构建产物检查：`dist/client` 未发现 `NEWS_PUBLISH_API_TOKEN`、`DIRECTUS_NEWS_WRITE_TOKEN`、`XIANSUO_INGEST_TOKEN` 或 Bearer 内容；新增 Secret 仅在服务端 chunk 中以运行时环境变量名存在。
- 独立 Node 边界检查：`parseNewsPublicationTime('2026-02-30T14:00:00Z')` 返回有效时间戳 `1772460000000`，确认无效日历日期未被拒绝；`2026-08-31T25:00:00+08:00` 与非法 offset 能被拒绝。
- 源码契约检查：`batch.ts` 仅阻止 caller token 与 write token 相同；`storage.ts` 仅在 content token 非空时阻止 write/content 复用，且未要求 content token 存在/达到最小长度；caller/content 复用未被拒绝。`createdArticles()` 将空字符串 ID 转为 `0` 并可能接受为成功响应。

Result: FAIL

Expected:

- 所有格式错误或无效日历日期的带 offset 时间均拒绝，不得进入公开可见性判断或发布写入。
- `NEWS_PUBLISH_API_TOKEN`、`DIRECTUS_NEWS_WRITE_TOKEN`、`DIRECTUS_CONTENT_TOKEN` 三者均存在、满足长度要求且两两不同；任意缺失、过短或复用均在 fetch 前 fail-closed。
- Directus 返回的每条创建记录必须有有效、非空的 ID；无效响应应返回稳定失败，不得报告发布成功。

Actual:

- `2026-02-30T14:00:00Z` 被 `Date.parse` 归一化并接受；对应 `validation.ts` 也会接受该值。
- caller 与 content token 相同的配置不会被 route 拦截；content token 为空或过短时仍可能调用 Directus；只有 write/content 复用且 content 非空才被拦截。
- `id: ''` 经过 `Number('')` 变为 `0`，`createdArticles()` 认为响应有效。

Reproduction:

1. 在仓库根目录执行 `node --experimental-strip-types --input-type=module`，导入 `src/lib/news-publication-time.ts`，调用 `parseNewsPublicationTime('2026-02-30T14:00:00Z')`，得到 `1772460000000` 而非 `null`。
2. 阅读 `src/pages/api/integrations/news/batch.ts:17-20` 与 `src/lib/news-publishing/storage.ts:65-74`：未见 caller/content 两两隔离及 content token 完整配置校验。
3. 阅读 `src/lib/news-publishing/storage.ts:43-62`：`typeof id === 'string'` 后直接 `Number(id)`，空字符串得到 `0`。

Evidence: `src/lib/news-publication-time.ts:14-16`、`src/lib/news-publishing/validation.ts:40-44`、`src/pages/api/integrations/news/batch.ts:17-20`、`src/lib/news-publishing/storage.ts:65-74,43-62`；命令证据为上述 Vitest/verify 通过及 Node 边界输出。

Likely affected area: News 公开发布时间解析、批量发布接口的凭据隔离与 Directus 响应校验。

Severity: HIGH（无效时间可能错误发布/显示内容；Token 配置隔离不完整；无效下游响应可能造成 false success）。

Regression: 现有 News 查询、分页、分类/详情、联系 Integration、完整类型/lint/maintainability/assets/test/build 均通过；未执行生产/staging 请求、CMS 写入、数据库、部署、Git push/merge 或 Oracle 操作。

Remaining risks: Terra 需在原 Task ID 下补齐严格的带 offset 日期组件校验、三类 Token 两两独立且完整 fail-closed 校验和严格 Directus ID 响应校验；之后 Luna 需复测聚焦用例、完整 `npm run verify` 及上述安全边界。

Handoff: 返回 Sol；`XYY-20260831-02` 保持 FAIL，按 `Luna → Sol → Terra → Sol → Luna Re-test` 闭环，不进入 Nova Review。

#### Re-test after Terra strict validation fixes

Task ID: XYY-20260831-02

Result: PASS

Tests performed:

- 独立核对 Terra 最新 diff：时间解析、News 查询、批量发布接口、环境模板、README 与对应测试均属于本 Task；未发现业务代码外的无关改动。未执行部署、生产请求、CMS/数据库写入、Oracle 操作或 Git push/merge。
- 独立运行 `npx vitest run tests/unit/news-publication-time.test.ts tests/unit/news-publishing-api.test.ts tests/unit/news-publishing-errors.test.ts tests/unit/directus.test.ts tests/unit/contact-integration.test.ts`：5 files、78 tests 通过。新增边界覆盖无效日历日期、`+14:00`/`+14:01`、三类 Token 缺失/过短/复用，以及 Directus ID 空值、0、负数、小数、非数字和越界值。
- `npm run verify`：typecheck 382 files/0 diagnostics、lint、maintainability、assets、51 files/372 tests、Astro build 全部通过。
- `npm run format:check`：通过；`git diff --check`：通过。
- 独立 Node 边界检查确认 `2026-02-30T14:00:00Z`、`24:00:00`、`+14:01`、`+23:00` 均返回 `null`；Shanghai 无时区时间和合法 `+14:00`/`-14:00` 能正确解析。
- 独立构建产物检查：`dist/client` 未出现 `NEWS_PUBLISH_API_TOKEN`、`DIRECTUS_NEWS_WRITE_TOKEN`、`DIRECTUS_CONTENT_TOKEN`、`XIANSUO_INGEST_TOKEN` 或 Bearer 字符串；Secret 只作为服务端运行时环境变量读取。
- 源码/范围检查确认 API 在 fetch 前要求 caller/write/content 三个 Token 均存在、至少 32 UTF-8 bytes 且两两不同；Directus 成功响应 ID 只接受正安全整数；没有 CORS、公开 Token、更新/删除/文件上传/任意集合端点；修改路径均限于 News 时间、批量发布、配置/文档/测试和本工作账。

Regression coverage: 覆盖 Directus News 列表、分类、详情的 Shanghai 无时区/UTC offset/当前边界/未来隐藏/过滤后排序分页/非法 slug 与日期；覆盖批量发布鉴权、非 JSON、body 限制、字段白名单、系统字段阻断、类别/slug/UUID/ISO 校验、批量限制、固定 published 状态、默认发布时间、单次 timeout 请求、duplicate 和所有下游错误语义；同时复核既有联系线索 Integration 和完整 XYY-WEB verify 门禁。

Remaining risks: News 公开查询为保证跨环境时间一致性读取全部已发布候选后在应用侧过滤；当前数据量小，未来文章量显著增长时需另建任务设计有界查询或数据库时区规范化。批量发布接口代码已就绪，但生产启用仍需授权人员创建彼此不同的高熵调用/写入 Token，并为 Directus 写入 Token 配置最小 `news` 创建权限；本次未创建 Secret、未配置生产环境、未写 CMS。

Handoff: 返回 Sol；`XYY-20260831-02` Re-test PASS，首轮三个 FAIL 点均已关闭，可进入 Nova Review。`docs/LUNA.md` 为本次唯一工作账变更。

#### Re-test after Nova URL-safety rejection

Task ID: XYY-20260831-02

Result: PASS

Tests performed:

- 独立运行 `npx vitest run tests/unit/news-publication-time.test.ts tests/unit/news-publishing-api.test.ts tests/unit/news-publishing-errors.test.ts tests/unit/directus.test.ts tests/unit/contact-integration.test.ts`：5 files、90 tests 通过。
- URL 正例验证：远端 `https://directus.example.test/cms`、`http://localhost:8055/cms`、`http://127.0.0.1:8055/cms`、`http://[::1]:8055/cms` 均调用正确的 `/cms/items/news`；回环 HTTP 仅发送到字面量回环地址。
- URL 反例验证：非回环 HTTP、`localhost.evil.test`、`127.0.0.1.evil.test`、数值 IP 别名、`ftp`、userinfo、query、hash 均在 fetch 前返回稳定失败；未向不安全目标发送 Directus write token。
- 独立源码检查确认 URL 校验先于 `fetch` 与 Authorization header 构造，远端只允许 `https:`；HTTP 仅允许真实 `localhost`、`127.0.0.1`、`[::1]`，且保留 `/cms` 路径安全追加 `/items/news`。
- 原首轮边界复测：无效日历时间、`24:00:00`、offset 超过 `+14:00`、Shanghai 无时区时间、合法 offset、三类 Token 缺失/过短/复用、Directus 无效 ID 均由新增测试覆盖并通过。
- `npm run verify`：typecheck 382 files/0 diagnostics、lint、maintainability、assets、51 files/384 tests、Astro build 全部通过。
- `npm run format:check`：通过；`git diff --check`：通过。
- 构建产物检查：`dist/client` 未出现 `NEWS_PUBLISH_API_TOKEN`、`DIRECTUS_NEWS_WRITE_TOKEN`、`DIRECTUS_CONTENT_TOKEN`、`XIANSUO_INGEST_TOKEN` 或 Bearer 字符串。
- 范围检查：本轮未修改业务代码，仅追加本工作账；未执行生产/staging 请求、CMS/数据库写入、Oracle 操作、部署或 Git push/merge。

Regression coverage: 覆盖 URL 协议、主机、路径、userinfo/query/hash 和 fetch 前 secret 发送边界；同时覆盖 News 时间可见性、批量发布鉴权/Token 隔离、payload 白名单与限制、Directus response/duplicate/error 语义、既有联系 Integration 及完整 Web 门禁。

Remaining risks: 批量发布 API 生产启用仍需授权人员配置彼此不同的高熵调用/写入 Token 和 Directus 最小 `news` 创建权限；News 查询当前读取全部已发布候选后应用侧过滤，未来数据量显著增长时需另建性能/时区规范化任务。本次未配置生产环境或写 CMS。

Handoff: 返回 Sol；Nova REJECTED 的 Directus URL 安全问题已通过独立 Re-test，可继续 Nova Re-review。`docs/LUNA.md` 为本轮唯一工作账变更。

### XYY-20260831-03

Task ID: XYY-20260831-03

Result: PASS

Test Target: XYY-WEB staging Release `20260831T081814Z-b91a7b2` 发布后的独立 QA，覆盖 News 页面、批量发布 API 的未启用 fail-closed 行为、基础页面回归、GitHub 同步与生产边界。

Tests performed:

- 只读 HTTP `/version`：HTTP 200，`gitSha=b91a7b20d96adf086cc2ec50aea1a8dd77ecd199`、`releaseId=20260831T081814Z-b91a7b2`、`environment=staging`、`cmsSchemaVersion=2026-08-cms-hardening` 完全匹配目标发布。
- 只读 HTTP `/healthz`：HTTP 200，`status=ok`，`cmsContent=ok`、`contactStorage=ok`。
- 真实 Chromium 桌面视口打开 `https://wz.tomatopia.top/news`：页面标题正确，3 篇已发布文章、分类入口、FAQ、统一转化 CTA 和联系入口均可见；控制台 0 条消息（Errors 0、Warnings 0）。
- 真实 Chromium 移动视口 `390x844` 打开同一新闻页：移动导航、文章列表、FAQ、统一转化 CTA 和页脚均可访问；已保存移动截图，控制台 Errors 0、Warnings 0。
- 只读 HTTP `/contact`：HTTP 200；页面源码仍包含表单向 `/api/contact` 的 POST，未发现浏览器直连 XYY-xiansuo 的实现路径。首页、`/product`、`/cases`、`/senlinqikan`、`/contact` 均 HTTP 200。
- 只读 POST `https://wz.tomatopia.top/api/integrations/news/batch`（无 Secret、空文章列表）：HTTP 503，响应为通用 `{"error":"发布服务暂不可用"}`；未配置发布 Token 时正确 fail-closed，未泄露内部错误或触发 CMS 写入。
- GitHub CI Run `33371936252`：`status=completed`、`conclusion=success`，`headSha` 精确匹配目标 SHA；本地与 `origin/main` 均在 `main`，没有额外本地/远程分支。
- 发布记录显示 staging 原子发布已保留上一 Release 作为 rollback target；本轮未执行回滚。未访问或修改 `56xyy.com`、生产 CMS、数据库或 Oracle。

Regression coverage: 覆盖 staging 发布身份、双依赖健康检查、News 桌面/移动渲染与控制台错误、联系页 `/api/contact` 边界、代表性基础页面、发布 API 未配置时的非敏感 503、GitHub CI/main/分支清理和 staging 原子回滚证据；未执行 CMS 写入、数据库操作或正式主站表单提交。

Remaining risks: `NEWS_PUBLISH_API_TOKEN` 与 `DIRECTUS_NEWS_WRITE_TOKEN` 在 staging 尚未配置，因此本轮只证明批量发布接口安全关闭，未验证真实批量写 CMS；启用该能力需另行配置并执行受控 CMS 验证。没有新增阻塞性回归。

Handoff: 返回 Sol；`XYY-20260831-03` 发布后独立 QA PASS，可进入 Nova Release Review。`docs/LUNA.md` 为本轮唯一修改文件；未修改业务代码、未部署或改配生产环境。

### XYY-20260904-01 — repair-phase preflight recheck

Task ID: XYY-20260904-01

Result: FAIL

Expected: 准备物中的 SQL 应能在 Oracle 19c SQL*Plus/SQLcl 普通用户会话中解析；只执行 SELECT 与必要的 SQL*Plus 显示/失败退出设置，不提交任何既有事务；执行说明应保留用户已授权的备份/隔离修复目标，仅对新增环境、权限或范围外外部目标另行确认。Oracle 实测必须保持 NOT RUN。

Actual:

- `deploy/oracle19c/inspect-revision-capacity.sql:37-40` 使用 `select dbms_db_version.version, dbms_db_version.release from dual`。两者是 PL/SQL 包常量，不是可由 SQL 直接调用的函数；Oracle SQL 对此类引用会产生 `ORA-06553: PLS-221`，因此该版本查询不满足 SQL*Plus/Oracle 19c 兼容性。应改用普通用户可读的版本视图（例如 `PRODUCT_COMPONENT_VERSION`），或采用明确可用的 PL/SQL 方式。
- `inspect-revision-capacity.sql:171` 为 `exit success`，未显式 `ROLLBACK`，也未设置 `EXITCOMMIT OFF`。SQL*Plus 默认 `EXITCOMMIT ON`，成功退出会提交当前会话待提交事务；这与“只读、不改变会话已有事务”的安全承诺冲突。错误分支的 `ROLLBACK` 不能覆盖成功路径。
- `REPAIR-REVISION-CAPACITY.md:53-57` 将“backup destination”一概列为每次都需另行授权，过度收紧了已批准的备份/隔离修复目标；应明确同一已授权范围内的普通备份位置选择无需重复审批，只有新增账户、权限、主机、环境或范围外外部目标才需额外授权。第 37-44 行对历史 backup 脚本的 blanket 禁用也应与“执行已批准正式备份”区分，避免材料阻断已授权备份流程；历史迁移/cutover 脚本仍不得直接启用。

Reproduction:

1. 在 Oracle 19c SQL*Plus/SQLcl 普通会话中执行 `select dbms_db_version.version from dual;`；按 Oracle SQL/PLSQL 包边界会在解析阶段得到 `ORA-06553 / PLS-221`，本机无 Oracle 客户端，故未实际连接或运行。
2. 在同一 SQL*Plus 会话先保留任意待提交事务，再执行该文件；文件末尾 `exit success` 在默认 `EXITCOMMIT ON` 下提交待提交事务。`WHENEVER ... ROLLBACK` 仅覆盖错误路径。
3. 阅读 `REPAIR-REVISION-CAPACITY.md:53-57`，可见 routine backup destination 没有与新增权限/目标区分。

Evidence: `nl -ba deploy/oracle19c/inspect-revision-capacity.sql`、`nl -ba deploy/oracle19c/REPAIR-REVISION-CAPACITY.md`；`git diff --check` 通过；`npx prettier --check deploy/oracle19c/REPAIR-REVISION-CAPACITY.md docs/TERRA.md docs/LUNA.md` 通过；去除注释后的禁止 DDL/DML/权限/提交动词扫描无匹配，SQL 实体均为 SELECT（含一个 EXISTS 子查询）、PROMPT、SET、WHENEVER 和 EXIT。Oracle 官方 SQL*Plus 文档说明 `SET EXITCOMMIT` 默认 ON，`EXIT` 默认提交；Oracle 包文档将 `DBMS_DB_VERSION.VERSION/RELEASE` 定义为 PL/SQL 常量。未运行 Oracle、SQL*Plus、CMS、数据库、服务器或部署操作。

Likely affected area: Oracle 19c revision-capacity 元数据预检脚本的版本查询与会话退出语义；修复说明的授权边界和正式备份执行路径。

Severity: HIGH（脚本当前可能在真正目标会话中直接失败，成功执行还可能提交会话外既有事务；说明措辞可能阻断已批准备份或造成授权误判）。

Regression coverage: 已静态核对固定 owner/table/column、普通用户 `ALL_*` 视图、无正文/Token 输出、无 DDL/DML/权限/动态目标、JSON 约束/依赖查询及隔离克隆→备份恢复→双 CLOB→create/update/history/revert 闸门；格式和 diff 检查通过。Oracle 实际兼容性、正式元数据、备份恢复、CLOB、Directus 行为均 NOT RUN。

Remaining risks: Terra 需在原 Task ID 下最小修正版本查询、成功退出的显式非提交行为和授权措辞；修正后 Luna 复测。本轮不宣称生产可执行或真实修复 PASS。

Handoff: 返回 Sol；`XYY-20260904-01` 独立 QA FAIL，按 `Luna → Sol → Terra → Sol → Luna Re-test` 闭环；未修改应用实现或 Terra 准备物。

### XYY-20260904-01 — repair-phase preflight re-test

Task ID: XYY-20260904-01

Result: FAIL

Expected: Terra 返工后的准备物应移除 `DBMS_DB_VERSION` 包常量 SQL，使用普通用户可读的 `PRODUCT_COMPONENT_VERSION`；专用新会话中禁用 `EXITCOMMIT` 且所有成功/错误退出显式回滚；已授权范围内的正常备份路径无需重复审批；目标表的全部可见索引元数据应清晰、无重复投影。Oracle 实测继续 NOT RUN。

Actual:

- 版本查询已改为 `PRODUCT_COMPONENT_VERSION(PRODUCT, VERSION, VERSION_FULL, STATUS)`；`SET EXITCOMMIT OFF`、`WHENEVER ... EXIT FAILURE ROLLBACK`、`EXIT SUCCESS ROLLBACK` 和专用会话说明均已满足上轮 FAIL 修正要求。
- `inspect-revision-capacity.sql:102-117` 的索引 SELECT 两次投影 `i.index_name`（第 103、104 行），但没有输出 `i.owner`/明确的 `index_owner`。这会产生重复列并丢失索引所有者元数据，属于本次预检输出的明显静态缺陷；目标表过滤本身已改为 `i.table_owner`/`i.table_name`，覆盖全部可见索引。
- `REPAIR-REVISION-CAPACITY.md:62-66` 仍先写“Any newly required ... backup destination ... needs its own scoped authorization”，随后才写正常备份路径无需重批，形成互相冲突的授权表述；应直接替换为“已授权目标环境内的正常备份路径选择无需重复审批”，仅新增权限、主机、环境或范围外目标升级。

Reproduction:

1. 执行静态行号检查即可看到索引投影为连续两次 `i.index_name`，且 SELECT 列表无 `i.owner`。
2. 阅读修复说明第 60-66 行；同一段同时要求 backup destination 另行授权并豁免正常 backup path，无法唯一解释执行权限边界。

Evidence: `nl -ba deploy/oracle19c/inspect-revision-capacity.sql`、`nl -ba deploy/oracle19c/REPAIR-REVISION-CAPACITY.md`；`git diff --check` 通过；`npx prettier --check docs/LUNA.md deploy/oracle19c/REPAIR-REVISION-CAPACITY.md docs/TERRA.md` 通过；去除注释后的禁止 DDL/DML/权限/提交扫描无匹配。版本/退出/专用会话修正已静态确认；未运行 Oracle、SQL*Plus、CMS、数据库、服务器或部署操作。

Likely affected area: Oracle revision-capacity 预检索引元数据输出与修复流程授权说明。

Severity: HIGH（索引审计结果存在重复/缺失字段，授权说明存在冲突；本轮准备物仍不应进入生产执行闸门）。

Regression coverage: 已复核固定 owner/table/列名、普通用户视图、无正文/Token 输出、无 DDL/DML/权限/动态目标、版本视图、退出回滚和索引按目标表全量可见过滤，以及隔离克隆→备份恢复→双 CLOB→create/update/history/revert 顺序。Oracle 实际兼容性与真实修复仍 NOT RUN/BLOCKED。

Remaining risks: Terra 需最小修正索引投影并删除冲突授权句；之后 Luna 再复测。本轮不宣称生产可执行或真实修复 PASS。

Handoff: 返回 Sol；`XYY-20260904-01` 独立 QA FAIL，继续 `Luna → Sol → Terra → Sol → Luna Re-test`；仅更新本日志，未修改准备物或应用代码。

### XYY-20260904-01 — final incremental re-test

Task ID: XYY-20260904-01

Result: FAIL

Expected: 索引 SELECT 应输出一次 `index_owner`、一次 `index_name`，按 owner/name/column position 排序；授权段应明确已批准目标环境内的正常备份路径无需重复审批，仅新增权限或范围外目标升级。

Actual: 授权段已完全替换，旧的 `Any newly required ... backup destination` 冲突句已移除；索引 owner 与排序已补齐，但 `inspect-revision-capacity.sql:104-105` 仍重复投影 `i.index_name`，因此索引审计输出仍有明显重复列。

Reproduction: `nl -ba deploy/oracle19c/inspect-revision-capacity.sql | sed -n '101,118p'` 显示第 104、105 行均为 `i.index_name`。

Evidence: 以上行号检查；`git diff --check` 通过；`npx prettier --check deploy/oracle19c/REPAIR-REVISION-CAPACITY.md docs/TERRA.md docs/LUNA.md` 通过。仅进行了本轮指定增量检查；Oracle、SQL*Plus、CMS、数据库、服务器和部署仍 `NOT RUN`。

Likely affected area: Oracle revision-capacity 预检索引元数据 SELECT 投影。

Severity: HIGH（准备物输出仍不精确，不能进入正式执行闸门）。

Regression coverage: 本轮确认授权修正、`i.owner as index_owner`、目标表过滤和排序修正；此前版本/退出/专用会话等修正沿用已通过证据，未扩展重跑。

Remaining risks: Terra 仅需删除重复的第二个 `i.index_name` 后由 Luna 增量复测；正式 Oracle 与真实修复仍 BLOCKED。

Handoff: 返回 Sol；`XYY-20260904-01` 最后增量 QA 仍 FAIL，未修改准备物或应用代码。

### XYY-20260904-01 — final incremental re-test

Task ID: XYY-20260904-01

Result: PASS

Tests performed:

- 独立核对 `inspect-revision-capacity.sql:101-117`：索引投影现为单次 `i.owner as index_owner`、单次 `i.index_name`，并按 `i.owner, i.index_name, ic.column_position` 排序；目标过滤仍固定为 `TABLE_OWNER='XYY_DIRECTUS'`、`TABLE_NAME='directus_revisions'`。
- 定向重复列断言通过：`i.index_name projection count=1`。
- `git diff --check` 通过；`npx prettier --check deploy/oracle19c/REPAIR-REVISION-CAPACITY.md docs/TERRA.md docs/LUNA.md` 通过。

Regression coverage: 本轮仅复测上轮剩余索引投影缺陷；此前已通过的版本视图、专用会话、`EXITCOMMIT OFF`/显式回滚、固定目标、普通用户元数据视图、无正文/Token 输出和备份授权措辞不重开。未修改应用代码或准备物。

Remaining risks: 该 PASS 仅表示两份 Oracle 修复准备物通过本地静态增量检查，不代表生产可执行或真实修复完成。Oracle/SQL*Plus、正式元数据、备份恢复、CLOB、Directus create/update/history/revert 和正式变更仍 `NOT RUN`；SSH 凭据不可用，真实修复继续 BLOCKED。

Handoff: 返回 Sol；`XYY-20260904-01` 准备物独立 QA PASS，可进入适用 Review/后续授权闸门。仅更新本日志。

### XYY-20260904-01 — local code delivery QA

Task ID: XYY-20260904-01

Result: FAIL

Expected: 本地 revision-capacity checker/CLI、prepare 闸门和 News mock 回归满足代码 AC；`--cms-dir` 必须拒绝 flag 作为目录，未知/缺参参数不得读取 `.env`；独立测试必须可通过 TypeScript 检查；`data` 与 `delta` 两类 Oracle revision 错误均应有非敏感 502 覆盖。Oracle/真实运维环境保持 NOT RUN。

Actual:

- 独立定向 `npx vitest run tests/unit/oracle-revision-capacity.test.ts tests/unit/oracle-revision-capacity-cli.test.ts tests/unit/news-revision-capacity.test.ts tests/unit/news-publishing-errors.test.ts tests/unit/news-publishing-api.test.ts`：5 files、82 tests PASS。
- CLI 边界实测：`node --input-type=module ... main(['--cms-dir','--apply'], spies)` 返回 `{"code":1,"reads":1,"loads":0}`；`--apply` 被当作目录，已经调用 `readEnv`，违反未知/缺参 flag 不读 `.env` 的 AC。`--cms-dir --help` 同样触发读取。
- 并行 `npm run verify` 已报告新增测试 TypeScript 错误：`news-revision-capacity.test.ts` fetch mock 调用元组触发 TS2493/TS18048；CLI 测试第 70、116、136 行 `write(line)` 触发 TS7006。当前不能宣称项目代码门禁通过。
- News revision 错误回归只用 `data` 文本断言 `ORA-12899` 脱敏 502；尚无 `delta` 错误同等实测覆盖，未完整满足本阶段 data/delta AC（路由实现的统一错误映射未据此擅自判定已通过）。

Reproduction:

1. 运行 `node --input-type=module -e "... main(['--cms-dir','--apply'], {readEnv,loadDriver,write}) ..."`，输出 `code=1, reads=1, loads=0`。
2. 定向 Vitest 命令如上，输出 5 files/82 tests PASS；并行 verify 的编译诊断为上述 TS2493/TS18048/TS7006。
3. 阅读 `tests/unit/news-revision-capacity.test.ts:69-85`，其 raw Oracle 错误仅包含 `.data`，没有 `.delta` 变体。
4. 临时 `/tmp/luna-prepare-gate-harness.sh` 安全桩实际确认 gate 失败时事件止于 `bootstrap,gate`，不进入 snapshot/schema/uploads/PM2；成功路径顺序通过。该桩未写入仓库。

Evidence: `deploy/oracle19c/verify-revision-capacity.mjs:14-18`、`tests/unit/oracle-revision-capacity-cli.test.ts`、`tests/unit/news-revision-capacity.test.ts`；本轮定向 Vitest 5/82 PASS；shell 桩输出已记录；未执行 Oracle、SSH、真实 CMS/DB、生产访问、部署或安装。

Likely affected area: revision-capacity CLI 参数解析与新增测试类型/错误覆盖；prepare gate 顺序本地桩验证通过。

Severity: HIGH（flag 形态目录可绕过 no-IO 参数边界；新增测试编译失败会阻断代码交付；delta 回归证据不完整）。

Regression coverage: 覆盖两列 CLOB/有限 VARCHAR2/缺失重复异常、CLI help/noargs/未知参数、配置/驱动/连接/查询/关闭错误脱敏、大中文 News 单请求传递、data 错误 502 及 prepare 顺序；Oracle 驱动和真实库行为未运行。

Remaining risks: Terra 需拒绝 `--cms-dir` 后的 flag 值、修正新增测试类型并补齐 `delta` ORA 错误回归；随后 Luna 按原 Task ID 复测。正式 Oracle 约束、CLOB、Directus 行为和生产修复仍交运维/保持 BLOCKED。

Handoff: 返回 Sol；`XYY-20260904-01` 本地代码独立 QA FAIL，按 `Luna → Sol → Terra → Sol → Luna Re-test` 闭环；本轮仅更新本日志。

### XYY-20260904-01 — local code delivery re-test

Task ID: XYY-20260904-01

Result: PASS

Tests performed:

- 独立运行定向 Vitest：`tests/unit/oracle-revision-capacity.test.ts`、`oracle-revision-capacity-cli.test.ts`、`news-revision-capacity.test.ts`、`news-publishing-errors.test.ts`、`news-publishing-api.test.ts`，5 files / 86 tests 全部通过。
- 独立 Node 边界检查确认 noargs 与 `--help` 返回 exit 0 且 `reads=0, loads=0`；非法 `--apply`、`--cms-dir --apply`、`--cms-dir --help`、`--cms-dir --unknown` 返回 exit 2 且 `reads=0, loads=0`；`./-allowed-directory` 仍可作为目录。
- News mock 真实 POST 路由覆盖 >14,939 与 >32,767 UTF-8 bytes 中文 HTML 单次完整传递，并分别覆盖 `data`/`delta` 的 Oracle 错误脱敏 502，响应不含 ORA、对象名或三枚 Token。
- 执行 `bash /tmp/luna-prepare-gate-harness.sh` 的安全桩通过：gate 失败事件止于 `bootstrap,gate`，不进入 snapshot/schema/uploads/PM2；成功路径顺序完整通过。桩文件在 `/tmp/luna-prepare-gate-harness.sh`，未写入仓库。
- `bash -n deploy/oracle19c/prepare-directus-oracle.sh`、源码边界扫描、`git diff --check` 与目标 MJS/TS/Markdown Prettier 检查均通过。未发现应用源码、DDL/DML、accountability 或新依赖改动。

Regression coverage: 覆盖 checker 恰好两列 lowercase `data`/`delta` CLOB、有限 VARCHAR2/32767、缺失/重复/错误类型；CLI env 解析、flag fail-closed、驱动/连接/查询/关闭错误、固定诊断与关闭；News 大中文 payload、data/delta ORA-12899 502 脱敏；prepare gate 顺序与失败停止。

Remaining risks: 本 PASS 仅针对当前本地代码，不代表 Oracle 19c 驱动、正式 USER_TAB_COLUMNS、CLOB 约束、备份恢复、Directus 在线 create/update/history/revert 或生产修复已验证。Oracle/SSH/真实 CMS/DB/部署均未执行；正式库交运维，真实修复仍是独立 BLOCKED 项。

Handoff: 返回 Sol；`XYY-20260904-01` 本地代码独立 QA PASS，可交 Nova Review；本轮仅更新本日志。

### XYY-20260908-01 — release preflight baseline

Task ID: XYY-20260908-01

Result: PASS（功能发布门禁）；安全 CI 另有阻断，不能据此宣称 release ready。

Tests performed:

- 独立运行 `CI=1 DIRECTUS_URL=http://127.0.0.1:9 PUBLIC_DIRECTUS_URL=http://127.0.0.1:9 PUBLIC_SITE_URL=https://wz.tomatopia.top npm run verify:release`（敏感变量使用非敏感占位值）：类型检查 387 files/0 diagnostics；maintainability 545 files；assets 56 referenced public、103 deployment、覆盖 378 source files；Vitest 54 files/412 tests PASS；build PASS；桌面/移动 Playwright E2E 39 PASS、7 个配置跳过；formal-contract 3 PASS；最终 build PASS。
- `git diff --check`、目标 MJS/TS/Markdown `npx prettier --check` 与 `bash -n deploy/oracle19c/prepare-directus-oracle.sh` 均通过。
- 全部本地 CMS 访问均指向隔离的 `127.0.0.1:9`，日志仅显示预期 network fallback；未访问或写入真实 CMS、数据库、正式站，也未执行部署。Playwright 流程按既有配置执行，未新增 spec。

Regression coverage: release verify 覆盖类型、lint、资源、维护性、54 个 Vitest 文件/412 个测试、桌面/移动 E2E、formal domain contract 及生产构建；此前 `XYY-20260904-01` 的 revision-capacity CLI、News 大中文 payload/data-delta 错误脱敏、prepare gate 独立桩证据沿用，不在本轮重开。

Remaining risks: 本轮证明的是当前本地功能发布门禁，不代表 GitHub push、staging 部署或目标页面 smoke 已完成；Oracle/Directus/数据库仍未实测。主代理另行发现 `npm audit --omit=dev` 失败（`qs` 与 `sanitize-html` 两项 moderate advisory），且 CI 强制 audit，因此安全门禁在依赖修复前阻断发布；本记录未修改依赖或执行 audit fix。

Handoff: 返回 Sol；这是修复前依赖审计基线。功能 verify:release PASS，安全 CI BLOCKED，待最小依赖修复后由 Sol/Terra 按原合同重新运行发布门禁；本轮仅更新本日志。

### XYY-20260908-01 — dependency-fix final release QA

Task ID: XYY-20260908-01

Result: PASS

Tests performed:

- 依赖相关差异审查：仅 `package.json`、`package-lock.json`、`tests/unit/sanitize.test.ts`；`sanitize-html` 升至 `2.17.7` 并带其必要 `htmlparser2@12.0.0` 子树，`qs` override 为 `6.16.0`。`npm ls qs sanitize-html htmlparser2 --all` exit code 0，Express/body-parser 与 sanitize-html 解析树均收敛，无额外业务依赖。
- `npm audit --omit=dev` 明确 exit code 0，输出 `found 0 vulnerabilities`。
- 独立运行隔离命令 `CI=1 DIRECTUS_URL=http://127.0.0.1:9 PUBLIC_DIRECTUS_URL=http://127.0.0.1:9 PUBLIC_SITE_URL=https://wz.tomatopia.top npm run verify:release`（所有凭据均为非敏感占位值）明确 exit code 0：typecheck 387 files/0 diagnostics；maintainability 545 files；assets 56 referenced public、103 deployment、覆盖 378 source files；Vitest 54 files/416 tests PASS；build PASS；E2E 39 PASS/7 configured skips；formal-contract 3 PASS；最终 build PASS。
- 全量单测实际包含 `tests/unit/sanitize.test.ts` 的公告富文本回归：SVG SMIL `values` URI-list、`textarea` literal-close 后的 `img`、XMP/script 均清除；安全图片保留并强制 `loading="lazy"`，安全富文本结构/链接保留。
- `git diff --cached --check`、`git diff --check`、目标 JSON/TS/Markdown `npx prettier --check` 与 `bash -n deploy/oracle19c/prepare-directus-oracle.sh` 均 exit code 0。

Regression coverage: 完整 release verify 覆盖类型、lint、资源、维护性、54 个 Vitest 文件/416 项测试、桌面/移动 E2E、formal domain contract 与生产构建；本轮新增依赖安全审计和 sanitize-html 结构/绕过回归。所有 CMS 请求仍仅指向不可达本机 `127.0.0.1:9`，未访问或写入真实 CMS、数据库、正式站。

Remaining risks: 该 PASS 只代表当前本地依赖、代码和既有 mock 流程通过；未执行 Oracle/Directus/数据库操作。GitHub push、staging 发布身份/hash 和目标页面 smoke 仍属 Sol 的后续发布验收，不由本轮代替。

Handoff: 返回 Sol；XYY-20260908-01 最终本地 release preflight PASS，`npm audit --omit=dev` 与 `verify:release` 均明确 exit 0，可进入 Nova Review/后续发布闸门。本轮仅更新此日志。

### XYY-20260908-01 — post-release QA interrupted / resource FAIL

Task ID: XYY-20260908-01

Result: FAIL（发布后 smoke 未完整收口；观察到前端静态资源错误）。

Expected: 验收站新 Release 四项身份准确，首页与 News 桌面/移动只读 smoke 的正文、图片、无横向溢出和 console 均正常；六个 Oracle 容量资料仅非公开可读，公开路径返回 404。

Actual:

- 已通过：`/version` 精确匹配 `gitSha=1e0a79b82ad873459d2ea22b6526d5a0444d692a`、`releaseId=20260908T081633Z-1e0a79b`、`environment=staging`、`cmsSchemaVersion=2026-08-cms-hardening`；`/healthz` 返回 `status=ok` 且 `cmsContent/contactStorage=ok`。
- 已通过：远端六个实际分发文件与 `/tmp/xyy-release-20260908-ih0cvg` 逐项 SHA-256 相等；`.previous_target` 指向 `/var/www/xyy-web/releases/20260831T081814Z-b91a7b2`；远端 CLI `--help` exit 0 且未连接 DB；远端运行依赖为 `qs@6.16.0`、`sanitize-html@2.17.7`、`htmlparser2@12.0.0`；六个公开路径均 HTTP 404 且响应无脚本文本。
- News 列表与文章 `https://wz.tomatopia.top/news/c-sc-s` 可打开并显示正文和图片；但 console 记录静态资源错误：首页请求 `https://wz.tomatopia.top/_astro/index.BZRdUxSP.css`、`https://wz.tomatopia.top/_astro/Layout.BAzAl_2O.css` 返回 HTML/404，及 `https://wz.tomatopia.top/_astro/index.astro_astro_type_script_index_0_lang.DMdK3ibk.js` 返回 404；News 列表和文章至少请求 `https://wz.tomatopia.top/_astro/Layout.BAzAl_2O.css` 并出现 MIME/404 错误。

Reproduction:

1. `curl -sS -D - -o ...` 对上述 CSS/JS URL 实测 HTTP 404、`content-type: text/html`；CSS body 为 Nginx 404 HTML。
2. Playwright CLI `--session luna-release2 open https://wz.tomatopia.top/news/c-sc-s` + `snapshot` exit 0，文章 snapshot 保存为 `.playwright-cli/page-2026-09-08T08-32-46-706Z.yml`；console 保存为 `.playwright-cli/console-2026-09-08T08-32-42-475Z.log#L1`，内容为 Layout CSS MIME/404。
3. 首页 snapshot 为 `.playwright-cli/page-2026-09-08T08-26-53-386Z.yml`，console 为 `.playwright-cli/console-2026-09-08T08-26-46-130Z.log#L1-L3`，包含上述 index/Layout CSS 与 index JS 错误。

Evidence: 上述公开 GET、远端只读 SSH/hash/CLI/npm ls 输出；Playwright snapshot/console 路径如上。最后一次尝试在同一 exec 中完成桌面尺寸、正文/图片/横向溢出评估和截图时由 Sol 中断（不是用户中断），未返回 session/cell ID；截图未成功保存，run-code 曾返回 `SyntaxError: Unexpected identifier 'page'`。

Likely affected area: staging Release 的 `_astro` 静态资源分发/Nginx 路由或构建资产同步，不判定为 News 内容或 Oracle 工具逻辑问题。

Severity: HIGH（页面可见内容虽能渲染，但 CSS/JS 资源 404 使发布后视觉与交互验收不成立）。

Regression coverage: 完成身份、健康、六文件 hash、previous target、远端 CLI help、运行时依赖和公开路径 404；完成 News 列表/详情基础只读打开。桌面/移动详情的最终正文/图片/overflow/console 全量断言及截图未完成，未提交表单、未写 CMS/DB、未执行 prepare/SQL/容量 CLI。

Remaining risks: 资源错误原因及是否为部署同步/Nginx 配置问题待 Sol 只读核对；在资源问题关闭且桌面/移动 smoke 完成前，不应宣称发布后 QA PASS。

Handoff: 返回 Sol；本轮仅更新此日志，发布后 QA FAIL/未完整，不修改实现、测试、部署或生产环境。

### XYY-20260908-01 — rollback recovery read-only check

Task ID: XYY-20260908-01

Result: PASS（仅针对原子回退恢复）；新 Release 发布仍 FAIL/待权限授权。

Tests performed:

- 单次只读 GET 批量命令 exit code 0：`https://wz.tomatopia.top/version` 精确返回 `gitSha=b91a7b20d96adf086cc2ec50aea1a8dd77ecd199`、`gitShortSha=b91a7b2`、`releaseId=20260831T081814Z-b91a7b2`、`environment=staging`、`cmsSchemaVersion=2026-08-cms-hardening`。
- `/healthz` 返回 `status=ok`，`cmsContent=ok`、`contactStorage=ok`。
- `/` GET 为 HTTP 200 `text/html`；`/news/c-sc-s` GET 为 HTTP 200 `text/html`。
- 先前异常的三个资源恢复为 HTTP 200 且正确 MIME：`/_astro/index.BZRdUxSP.css` 为 `text/css`、`/_astro/Layout.BAzAl_2O.css` 为 `text/css`、`/_astro/index.astro_astro_type_script_index_0_lang.DMdK3ibk.js` 为 `application/javascript`。

Regression coverage: 仅验证回退后的 release identity、health、首页、News 详情与先前三项 CSS/JS 资源；全部为 GET，未启动浏览器，未写 CMS/DB/服务器，未读取 `.env`/Secret，未执行 prepare、SQL 或容量 CLI。

Remaining risks: 该 PASS 只证明回退恢复了旧 Release 的站点与静态资源；新 Release `20260908T081633Z-1e0a79b` 的资源权限/同步问题仍未修复，且目标新发布待用户明确授权后再处理。Oracle 资料未在服务器执行。

Handoff: 返回 Sol；原发布后 QA 的新 Release FAIL 保留不变，本次仅追加“回退恢复 PASS，目标发布仍 FAIL/待授权”证据。

### XYY-20260908-01 — post-release QA after permission repair

Task ID: XYY-20260908-01

Result: PASS（当前已启用的新 Release 页面 smoke；不替代生产发布或 CMS/DB 验收）。

Tests performed:

- 使用既有 Playwright CLI skill，在两个同一 exec 内的会话中以真实浏览器只读检查：`https://wz.tomatopia.top/`、`/news`、`/news/c-sc-s`，视口分别为桌面 `1440x900` 与移动 `390x844`；仅 GET/导航，没有表单提交、CMS 写入或文章创建。
- 批量 `run-code(async page => ...)` 为每个页面收集 `console` error、`pageerror`、HTTP response `>=400`、`document.documentElement.scrollWidth`、正文片段和可见图片 `complete/naturalWidth`，并截图；全部六个组合及已复用的桌面首页均为 `overflow=false`、正文可见、可见图片加载完成且自然宽度大于 0，`consoleErrors=[]`、`pageErrors=[]`、`badResponses=[]`。
- 截图已保存至：`output/playwright/desktop-home.png`、`desktop-news.png`、`desktop-detail.png`、`mobile-home.png`、`mobile-news.png`、`mobile-detail.png`；旧批次只读进程检查无残留。
- 本轮补核六个容量资料公开路径均 HTTP 404、`text/html` 404 页面且无脚本文本；此前已核对新 Release identity/health、六文件 hash、root 目录权限与 CLI `--help`，均符合当前发布输入。

Regression coverage: 覆盖新 Release 首页、News 列表、已发现 News 详情的桌面/移动渲染；检查正文、图片、横向溢出、console/pageerror、资源失败和截图产物；保留前轮资源 404 FAIL 与回退恢复证据，不把旧 Release 回退结果误作本轮页面结果。

Remaining risks: 本 PASS 仅针对验收站当前 staging 页面和非公开容量资料路径；未访问正式站、真实 CMS/数据库，未执行 SQL、prepare 或容量 CLI，未提交表单。GitHub/Release identity、服务器文件权限及运维后续 Oracle 操作仍按 Sol 的发布边界管理。

Handoff: 返回 Sol；`XYY-20260908-01` 当前发布后独立 QA PASS，资源权限修复后的六页面 smoke 已收口；本轮仅更新此日志与 ignored QA screenshots。

### XYY-20260908-03 — independent QA FAIL

Task ID: XYY-20260908-03

Result: FAIL

Expected: 新供应链白皮书路由、桌面/移动/页脚入口及既有三份 E2E 在指定 loopback 环境通过；新尾斜杠规范页应可 200 到达并完成导航点击。

Actual:

- 完整 `CI=1 DIRECTUS_URL=http://127.0.0.1:1 PUBLIC_DIRECTUS_URL=http://127.0.0.1:1 PUBLIC_SITE_URL=http://127.0.0.1:4399 npm run verify` 明确 exit 0：Astro 388 files/0 diagnostics、maintainability 546 files、assets 56/103 across 379、Vitest 54 files/416 tests、build PASS。
- 定向 `npx playwright test tests/e2e/about-cases.spec.ts tests/e2e/service-pages.spec.ts tests/e2e/conversion-cta.spec.ts` 明确 exit 1：10 tests，7 failed、2 passed、1 skipped。7 个失败均涉及 `/supply-chain-whitepapers/`：本地 `http://127.0.0.1:4399` 报 `net::ERR_TOO_MANY_REDIRECTS`，点击断言收到 `chrome-error://chromewebdata/`。
- 已在现有 `http://127.0.0.1:4322` 预览完成首轮只读点击：桌面/移动均到达新 URL，title/H1 正确，overflow=false，console/pageerror/HTTP>=400 均为空；但随后用于确认 active class、页脚入口的专项批次在移动导航 locator 等待 30 秒超时，未形成完整 active 证据。

Reproduction: session `2402` 的失败输出定位至 `tests/e2e/about-cases.spec.ts:170`、`tests/e2e/conversion-cta.spec.ts:28`、`tests/e2e/service-pages.spec.ts:67/100`；共同 URL 为 `http://127.0.0.1:4399/supply-chain-whitepapers/`。本机 4322 active 专项 session `46578` 返回 `TimeoutError: locator.getAttribute: Timeout 30000ms exceeded`，等待移动端白皮书导航链接。

Evidence: `npm run verify` exit 0；三份定向 E2E exit 1（7 failed/2 passed/1 skipped）；Playwright 首轮截图为 `output/playwright/whitepapers-desktop.png`、`whitepapers-mobile.png`，active 专项截图为 `output/playwright/whitepapers-desktop-active.png`、`whitepapers-mobile-active.png`。未提交表单、未访问真实 CMS/DB、未操作 PM2。

Likely affected area: 新路由尾斜杠重定向与通用 request-policy 路径规范化的交互；`/supply-chain-whitepapers/` 可能在本地 server middleware 与页面级 redirect 间形成循环。另需复核移动导航 active 断言/菜单时序。

Severity: MEDIUM（新栏目在指定 E2E 本地运行环境无法稳定到达，阻断该功能独立验收；完整 verify 本身仍通过）。

Regression coverage: 已完成完整 verify 与指定三份既有 E2E；完成 4322 桌面/移动首轮点击、title/H1、overflow、console/pageerror/HTTP 失败检查。页脚精确入口和 active 状态尚未完整确认。

Remaining risks: 需修复或明确本地 4399 重定向循环后重跑三份 E2E，并补做 4322 移动 active/页脚检查；当前不能宣称 Task PASS。

Handoff: 返回 Sol；本轮仅更新此日志，未修改实现或测试。

### XYY-20260908-03 — independent QA re-test

Task ID: XYY-20260908-03

Result: PASS

Tests performed:

- 指定 loopback 环境下完整 `CI=1 DIRECTUS_URL=http://127.0.0.1:1 PUBLIC_DIRECTUS_URL=http://127.0.0.1:1 PUBLIC_SITE_URL=http://127.0.0.1:4399 npm run verify` 明确 exit code 0：Astro 388 files/0 errors/0 warnings/0 hints，maintainability 546 files，assets 56 referenced/103 deployment across 379 source files，Vitest 54 files/421 tests，build PASS。
- 指定三份既有 E2E `CI=1 ... npx playwright test tests/e2e/about-cases.spec.ts tests/e2e/service-pages.spec.ts tests/e2e/conversion-cta.spec.ts` 明确 exit code 0：9 passed、1 configured skip（desktop 5/5，mobile 4 passed/1 skip）。新规范路由、桌面/移动导航、旧路径重定向与 query、PDF/cover 保护、CTA/overflow 均通过。
- `CI=1 npm run test:formal-contract` 明确 exit code 0：3 passed；使用本地 4401 与 dummy CMS，未跟随正式域名、未访问真实 CMS。
- 既有 `http://127.0.0.1:4322` 预览中使用 Playwright CLI 单次 `run-code(async page => ...)` 实际点击桌面和移动入口：入口 href 均为 `/supply-chain-whitepapers/`，目标页 URL/title/H1/canonical/breadcrumb 正确；desktop active link 具 `bg-white/15 text-white` 与 `aria-current=page`，mobile active link 具 `bg-white/15 text-white`；页脚精确链接 count=1、文案为“供应链白皮书”；两个视口均 `overflow=false`，consoleErrors/pageErrors/badResponses 为空。
- 4322 手工截图已保存：`output/playwright/whitepapers-final-desktop.png`、`output/playwright/whitepapers-final-mobile.png`。此前移动 active locator 超时属于隐藏菜单容器的查询方式，改用稳定 CSS locator 后本次证据完整；未修改测试文件。

Regression coverage: 覆盖本次全量类型/Lint/维护性/资源/421 单测/构建、三份指定 desktop/mobile E2E、formal contract，以及本机预览 desktop/mobile 实际入口 click、active 状态、页脚 href/名称、目标页元数据、overflow、console/pageerror/HTTP 失败和截图。所有 CMS 连接均为 loopback/dummy，未提交表单。

Remaining risks: 本 PASS 仅代表本地代码、隔离 E2E/formal 与 4322 预览；未访问正式站、真实 CMS/数据库，未执行 PM2/部署/权限操作。生产/验收站最终页面与 canonical origin 仍由 Sol 的发布流程另行确认。

Handoff: 返回 Sol；`XYY-20260908-03` 返工后独立 QA PASS，可进入 Nova Review；本轮仅更新此日志及 ignored QA screenshots。

### XYY-20260908-04 — independent copy/code QA

Task ID: XYY-20260908-04

Result: PASS（本地 dummy CMS 代码门禁）。

Tests performed:

- 指定隔离环境 `CI=1 DIRECTUS_URL=http://127.0.0.1:1 PUBLIC_DIRECTUS_URL=http://127.0.0.1:1 PUBLIC_SITE_URL=http://127.0.0.1:4399 npm run verify` 明确 exit code 0：Astro 388 files/0 errors/0 warnings/0 hints；maintainability 546 files；assets 56 referenced/103 deployment across 379 source files；Vitest 54 files/421 tests；build PASS。
- 指定 `CI=1 npx playwright test tests/e2e/about-cases.spec.ts tests/e2e/service-pages.spec.ts` 明确 exit code 0：7 passed、1 configured skip（desktop 4/4，mobile 3 passed/1 skip）。覆盖新页面入口、title/H1/canonical、desktop/mobile 导航与 active、页脚 href、14 个 PDF、旧 cover/PDF、301 query、FAQ 可见展开与 JSON-LD、sitemap/llms 及 overflow。
- 完整 verify 与既有 E2E 均只使用 loopback/dummy CMS，未写入 CMS/数据库，未启动 4321/4322、未操作 PM2；本阶段未执行真实 8055 FAQ 同步或最终 4321 页面 smoke。

Regression coverage: 覆盖 Hero 读者/场景/决策参考文案、8 个稳定 `faq-senlinqikan-01..08` 的源/seed 关联、CMS-aware `faqs` 同时驱动 PageFAQ 与 JSON-LD、既有 14 期 PDF/cover 与重定向保护，以及指定页面导航和 SEO/GEO contract。

Remaining risks: 本 PASS 仅针对本地代码与隔离测试；8 条 FAQ 的 8055 本地 CMS 同步、Sol 后续 build:local-preview/4321 桌面移动真实 smoke、Hero 视觉遮挡和 FAQ 逐项展开回读尚未执行。未访问真实 CMS/数据库或线上环境。

Handoff: 返回 Sol；`XYY-20260908-04` 独立代码 QA PASS，可进入 Nova Review；后续 CMS 同步与最终预览验收按 Sol 二阶段安排。本轮仅更新此日志。

### XYY-20260908-04 — corrected current-run evidence

Task ID: XYY-20260908-04

Result: PASS（本地 dummy CMS 代码 QA；更正本节前一版沿用旧任务计数的记录）。

Tests performed:

- 本次实际执行的隔离命令为 `CI=1 DIRECTUS_URL=http://127.0.0.1:1 PUBLIC_DIRECTUS_URL=http://127.0.0.1:1 PUBLIC_SITE_URL=http://127.0.0.1:4399 npm run verify`。session `55353`，开始 `2026-09-08T17:55:43+08:00`，结束 `2026-09-08T17:56:28+08:00`，明确 `EXIT 0`；原始输出保存在 `/tmp/luna-20260908-04-verify.log`。本次输出为 Astro `389 files, 0 errors, 0 warnings, 0 hints`、maintainability `547`、assets `56 referenced/103 deployment across 379 source files`、Vitest `55 files, 424 tests passed`，并完成 build。该 55-file/424-test 结果包含本任务新增 `tests/unit/publication-copy.test.ts` 的 3 tests；不再使用 XYY-20260908-03 的 54/421 与 388 计数。
- 本次实际执行 `CI=1 npx playwright test tests/e2e/about-cases.spec.ts tests/e2e/service-pages.spec.ts`。session `49111`，开始 `2026-09-08T17:56:42+08:00`，结束 `2026-09-08T17:57:36+08:00`，明确 `EXIT 0`；原始输出保存在 `/tmp/luna-20260908-04-e2e.log`，结果为 `7 passed、1 skipped`。当前 `about-cases.spec.ts` 确实执行了新页面的 title/H1/canonical、FAQ heading 与首条 question/answer、展开 `<details>`、JSON-LD question/answer、14 个 PDF/cover、301 query 以及 sitemap/llms 断言；该结果不是复用 XYY-20260908-03 输出。
- 本阶段未执行 8055 FAQ 同步、4321/4322 视觉 smoke，也未访问真实 CMS/数据库、提交表单或操作 PM2；上述均是后续阶段限制，不是本地代码门禁的失败。

Regression coverage: 覆盖本次 Hero/8 FAQ copy、source/seed 一致性、CMS-aware `faqs` 到 PageFAQ 与 JSON-LD、既有 PDF/cover/redirect 保护及指定页面 E2E。

Remaining risks: 本 PASS 仅针对本次本地隔离代码门禁；8 条 FAQ 的本地 CMS 同步、最终 4321 desktop/mobile Hero/FAQ 视觉验收仍待 Sol 二阶段执行。

Handoff: 返回 Sol；本节是 XYY-20260908-04 的当前权威计数与命令证据，已更正前一条日志中的旧计数。

### XYY-20260908-04 — local CMS / visual QA

Task ID: XYY-20260908-04

Result: PASS（本机 8055 数据已由 Sol 按授权同步；Luna 仅通过本机 4321 只读验证页面）。

Tests performed:

- 使用 Playwright CLI skill 的新会话 `luna-x04-final`，只读访问 `http://localhost:4321/supply-chain-whitepapers/`，视口 `1440x900` 与 `390x844`。本地 8055 同步交接证据为 `/tmp/xyy-20260908-04-faq.kuLS98/sync-local-faq.mjs --apply` exit 0、8 updated/8 verified、`unchangedIdentity=true`；Luna 未执行 CMS 写入。
- 本批次截图产物时间锚点（Asia/Shanghai）为桌面 Hero `18:08:55`、桌面 FAQ `18:10:47`、移动 Hero/FAQ `18:10:17/18:10:19`、移动 FAQ 可读版 `18:11:59`（2026-09-08）；各 Playwright `run-code` 与 close 命令均明确 exit 0。
- 桌面与移动 Hero 文案、H1、CTA 均可见且不被 fixed header 遮挡；两端 `overflow=false`，console errors、pageerrors、HTTP failures 均为空。移动坐标证据为 H1 `y=112.5..172.5`、CTA `y=399..447`、header `y=12..62`。截图：`output/playwright/copy04-desktop-hero.png`、`output/playwright/copy04-mobile-hero.png`。
- FAQ 实际逐条 click 展开并再次 click 关闭：8/8 question/answer 与 `scripts/data/approved-faq-seeds.mjs` 中 `faq-senlinqikan-01..08` 精确一致；`openBeforeClose=true`、`closedAfterClick=true`。JSON-LD 解析为 FAQPage 8 项，question/acceptedAnswer 与可见内容 8/8 精确一致。截图：`output/playwright/copy04-desktop-faq-readable.png`、`output/playwright/copy04-mobile-faq-readable.png`。
- 页面 title 为 `供应链白皮书｜鞋服云仓、退货质检与仓配实践 - 新亦源`；description 为新白皮书应用问答文案；canonical 为 `http://localhost:4321/supply-chain-whitepapers/`。
- 页面内 PDF href 去重后为 14 条，完整覆盖 `/senlinqikan/pdf/1.pdf` 至 `/senlinqikan/pdf/14.pdf`；`fetch('/senlinqikan/pdf/14.pdf')` 返回 `200 application/pdf`。本地 `curl` 只读核对 `/senlinqikan?from=copy04` 与 `/senlinqikan/?from=copy04` 均 `301` 至新路径并保留 query；该批命令 exit 0。
- 桌面 FAQ 选型问题与移动 FAQ 首问均有可读展开截图；Playwright 会话已关闭，close 命令 exit 0。未访问线上、未提交表单、未操作 PM2，未读写数据库。

Regression coverage: 覆盖本机 8055 同步后的 SSR FAQ、Hero/CTA、8 条 FAQ 逐项开关、seed 内容、FAQPage JSON-LD、title/description/canonical、14 期 PDF 与旧 URL redirect/query、桌面/移动 overflow、图片加载与运行时错误。

Remaining risks: 本阶段不替代此前已完成的隔离 `verify`/E2E；未访问线上 CMS，未直接读写数据库；仅通过本地 SSR 验证已同步的 CMS 内容，未执行 CMS 写入，且未扩大到全站页面。当前证据仅代表本机 4321 与 Sol 已授权的本地 8055 数据。

Handoff: 返回 Sol；`XYY-20260908-04` 本阶段本地 CMS/视觉 QA PASS，可关闭本地验收阶段。

### XYY-20260908-04 — refined Hero copy re-test

Task ID: XYY-20260908-04

Result: PASS（本轮仅验证 Hero intro 文案增量；不替代原 MEDIUM 任务门禁）。

Tests performed:

- 定向命令 `npx vitest run tests/unit/publication-copy.test.ts` 于 `18:29:41` 开始，`1 file / 3 tests passed`，EXIT 0；本轮两源文件 `git diff --check` 与 `npx prettier --check src/components/publications/PublicationsHero.astro tests/unit/publication-copy.test.ts` 均 EXIT 0。
- 按 Playwright skill 使用新会话 `luna-x04-refined`；`open`/snapshot 于 `18:30:41`（快照时间）完成，后续同一会话 `run-code` EXIT 0。桌面 `1440x900` 与移动 `390x844` 均断言精确新稿：`新亦源供应链白皮书聚焦鞋服行业，分享云仓运营、退货质检、直播仓配与数字化管理的一线经验，为品牌、电商及供应链团队提供仓配选型、流程优化和团队培训的实用参考。`；旧 intro 不存在，H1/CTA 可见，CTA href 仍为 `/senlinqikan/pdf/14.pdf`，固定头未遮挡，`overflow=false`，console/pageerror/HTTP failures 均为空。
- FAQ 仅回归首问：问题仍为“新亦源供应链白皮书是什么？与《森林期刊》有什么关系？”，答案包含《森林期刊》；桌面/移动均实际展开后关闭，状态断言通过。最终 Hero 截图产物时间为 `18:32:03/18:32:04`（Asia/Shanghai）：`output/playwright/copy04-refined-desktop.png`、`output/playwright/copy04-refined-mobile.png`；会话 close EXIT 0。

Regression coverage: 覆盖本轮 Hero intro 精确文案、旧文案排除、两端 CTA/固定头/overflow、运行时错误与 FAQ 首问保留；原 8 FAQ/JSON-LD/PDF/隔离门禁结果沿用上一阶段已记录证据，本轮未重复。

Remaining risks: 本轮未重跑全量 verify/E2E，未执行 CMS/数据库写入、线上访问或其他页面验证；结论仅针对本地 4321 刷新后的 Hero 文案增量。

Handoff: 返回 Sol；XYY-20260908-04 文案返工独立 QA PASS，可进入最终收口。

### XYY-20260908-05 — source PDF audit

Task ID: XYY-20260908-05

Result: PASS（仅源 PDF inventory；不代表 PDF→HTML 功能或第14期样板 PASS）。

Tests performed:

- 只读审查 `public/senlinqikan/pdf/1.pdf`–`14.pdf`：`pdfinfo` 确认总物理页数 187；逐页使用 `pdftotext -layout` 与 bundled PyMuPDF `get_text/get_images` 统计文字层/图像对象，并用 Poppler 渲染封面、目录和代表内页至 `output/whitepapers-audit/`。
- 完成 14 行逐期表与异常清单：[docs/whitepapers-source-audit.md](/home/yj/XYY-GEO/website/docs/whitepapers-source-audit.md)。PDF1–5/10 主体仅在图像中；PDF6–9/11–13 为 0 textchars 但每页均有图像对象，确认不是空白正文；PDF14 p12/p13 为 274/206 字符、各有图像及 1577/1673 drawings 的图解/轮廓字页。
- 已核对第14期源冲突：封面 `No.14 / 2026·6 / 总第014期 6-18`，PDF metadata title 为 `森林期刊 第12期.cdr`，现有网站 `issues.ts` issue14 date 为 `2025`；并记录 PDF1/3/5/10 及 PDF14 的物理页/印刷页不一致。

Regression coverage: 覆盖 14 个原 PDF 的物理页数、尺寸、文字存在/缺失页、图像正文识别、代表版式、原目录主题与页码/metadata 异常。

Remaining risks: 本轮未 OCR 全本、未转换 HTML、未运行浏览器或全量测试；图像文字、PDF14 图解及第14期返工样板仍需后续独立内容 QA。源审查不扩大为 CMS/数据库/线上操作。

Handoff: 返回 Sol；源审查报告可供第14期转换计划使用，保留原 PDF 不变。

### XYY-20260908-05 — source audit TOC supplement

Task ID: XYY-20260908-05

Result: PASS（仅源 PDF 目录补充；不代表 PDF→HTML 功能或第14期样板 PASS）。

Tests performed:

- 依据 `output/whitepapers-audit/pdf{6,7,8,9,11,12,13}-p2-02.png` 目录原图，并以 `/tmp/whitepapers-audit/toc/` 放大裁剪作核对，补录 6、7、8、9、11、12、13 期的栏目、原刊印刷起页号和可辨文章标题；每期追加一条基于原目录内容的 SEO 题名建议及封面季刊/原图日期串。小字不确定处保留“需复核”，没有用 `issues.ts` 摘要替代原图。
- 更正第10期为封面所示“2024年秋刊”，主题为“服装电商倒闭潮来袭：服装云仓或成破局关键”及总部乔迁/新起点；更正第1/3/5/10期表述为“可见 PDF 页脚序号缺口”，并注明 PDF1 另有嵌入刊物的“第 x 页/共 23 页”标记，未将其混作 PDF 页脚或物理页。
- 根据原图复核并更正易混字：`总指挥意识`、`森林擂台`、`从大阅兵到冠军仓`、`服饰混战`、`卓越商学`；补入目录图中可辨的末段条目（如 6/7/8/9/12/13 期），仍对低清字符标记待查。

Regression coverage: 覆盖 7 期目录逐项起页号、栏目归属、封面季刊标识与可辨主题；与既有 14 期物理页/文字层 inventory 及页脚映射异常保持一致。

Remaining risks: 6–13 期正文无可靠文字层，本轮未做整本 OCR、未开始 HTML 转换，也未运行浏览器、构建或 CMS/数据库操作；目录中标记“需复核”的字样和第14期样板仍需后续独立内容 QA。该补充不宣称 PDF→HTML 功能通过。

Handoff: 返回 Sol；更新仅限 `docs/whitepapers-source-audit.md` 与本日志，原 PDF 和应用实现未改。

### XYY-20260908-05 — issue 14 frozen pilot QA

Task ID: XYY-20260908-05

Result: PASS（仅第14期冻结本地 HTML pilot；不代表第1–13期或全项目完成）。

Tests performed:

- 全新 Playwright 会话访问 `http://localhost:4321/supply-chain-whitepapers/14/`；桌面 1440×900 与移动 390×844 截图：[desktop-1440x900.png](../output/playwright/luna-wp05/desktop-1440x900.png)、[mobile-390x844.png](../output/playwright/luna-wp05/mobile-390x844.png)。两端均无横向溢出（桌面 `scrollWidth=1440`，移动 `scrollWidth=390`），控制台 0 errors / 0 warnings；共享 Header/Footer 均存在。
- 页面 DOM/源码契约实测：HTTP 200；唯一 H1；独立 title、description、自引用 canonical；无 `iframe`/`embed`；12 个章节、12 个目录链接，全部 target 存在；正文为真实段落/标题结构。
- 目录跳转实测 `#section-3` 与 `#section-12`：hash 正确，标题 top 分别约 88px（移动，header bottom 62px）与 88px（移动），未被 fixed Header 遮挡；全部章节 target 的存在性及 `scroll-margin-top:112px` 已核对。证据：[toc-section3-metrics.txt](../output/playwright/luna-wp05/toc-section3-metrics.txt)、[toc-section12-metrics.txt](../output/playwright/luna-wp05/toc-section12-metrics.txt)、[section3-anchor.png](../output/playwright/luna-wp05/section3-anchor.png)、[section12-anchor.png](../output/playwright/luna-wp05/section12-anchor.png)。
- 内容边界实测：第3章正文以“过去几年，鞋服行业持续处于高频上新、快速迭代和竞争加剧的环境中”起始；第12章顺序为供需见面会前座谈 → `6月16日` 见面会 → 合作总结。正文图片 41 张、alt 缺失 0；滚动强制加载后浏览器 41/41 naturalWidth>0。浏览器静态请求 41/41 HTTP 200；本地 `file` 检查 41 个 PNG 均有有效尺寸。证据：[image-load-metrics.txt](../output/playwright/luna-wp05/image-load-metrics.txt)、[all-image-http.txt](../output/playwright/luna-wp05/all-image-http.txt)、[image-dimensions.txt](../output/playwright/luna-wp05/image-dimensions.txt)。
- 抽查会议合影、22位名单、校企合影 HTML 资产与原稿 render：分别对照 `public/images/supply-chain-whitepapers/14/annual-meeting-group-photo.png`、`rising-star-roster.png`、`college-cooperation-group.png` 与 [detail-15.png](../output/whitepapers-audit/14/detail-15.png)、[end-18.png](../output/whitepapers-audit/14/end-18.png)、[end-20.png](../output/whitepapers-audit/14/end-20.png)，视觉内容及裁剪对应。
- 路由/下载：`/14?qa=1` 单次 301 到 `/14/?qa=1`；`/15/` 与 `/014/` 真实 404；规范 `/14/` 200；原 PDF 200、`application/pdf`、Content-Length 21224185。证据：[route-headers.txt](../output/playwright/luna-wp05/route-headers.txt)、[pdf-head.txt](../output/playwright/luna-wp05/pdf-head.txt)。
- 定向 Vitest：`npx vitest run tests/unit/whitepaper-content.test.ts tests/unit/request-policy.test.ts`，2 files / 17 tests PASS（[vitest-targeted.txt](../output/playwright/luna-wp05/vitest-targeted.txt)）。未运行会重写冻结 manifest 的 `convert_issue` 测试。

Regression coverage: 覆盖第14期真实正文/H1/元数据/canonical、12章目录及锚点遮挡、41图 HTTP/尺寸/alt/浏览器加载、重点内容顺序、桌面/移动布局与共享壳、query 尾斜杠归一化、未知期数 404、原 PDF 下载及相关 request-policy/content 单测。

Remaining risks: 本轮未运行全量 `npm run verify`/build（按本 pilot 合同不 build），未验证第1–13期并行源码、首页入口或正式环境；未执行 CMS/数据库/部署/外部写入。结论只对本地 4321 第14期冻结预览有效。

Handoff: 返回 Sol；本轮未修改应用代码，仅追加本日志并保留 `output/playwright/luna-wp05/` 忽略证据。

### XYY-20260908-05 — 6–13 期原稿 figures source 锚点有界审查

Task ID: XYY-20260908-05

Result: PASS（source-only；覆盖 6–13 期，不代表 6–13 期 HTML 功能 PASS，也不代表第 1–5 期或全期项目完成）。

Tests performed:

- 只读核对 `public/senlinqikan/pdf/06.pdf` 至 `13.pdf` 的物理页尺寸与页数；6–9、11–13 为约 `1207.56×824.88pt` 横版，10 为 `594.96×841.92pt` A4 竖版，结果见 [bbox-validation.txt](../output/whitepapers-archive-figures-audit/bbox-validation.txt)。
- 实际查看 `output/whitepapers-ocr-layout/issue-06/`、`07/`、`08/`、`09/`、`10/`、`11/`、`12/`、`13/` 的对应原稿 PNG，并从原 PDF 渲染复核 18 个局部 crop；推荐位置及每个 `physicalPage + side + PDF pt bbox` 见 [whitepapers-archive-figures-audit.md](whitepapers-archive-figures-audit.md)。
- 特别确认第 6 期物理页 4 左侧 Fig1–8 纺织价格/汇率/进口数据图表组（Fig4 为涤纶长丝，Fig5 为棕榈油），推荐其中 3 个不重复图表区域；Fig5–6 crop 下边界已收至 y=640，避开下一排 Fig7–8 的标题/曲线残片。确认第 10 期物理页 6 上半印刷页 14–15 电商文章、下半印刷页 16–17 跨境文章的图片属于不同文章，并分别给出 source 锚点。

Regression coverage: 覆盖 6–13 每期 2–3 个真实照片或图表区域，共 18 个；未覆盖第 1–5 期。排除整页、固定复用 bbox 和纯装饰插画，检查裁剪内容可辨识且 bbox 落在对应 PDF 页面范围内。未改应用实现。

Remaining risks: 这是为实现阶段提供的 source 锚点审查，不验证尚在返工的 6–13 期 HTML 的图片 HTTP、alt、响应式布局、目录或正文语义；部分拼图/图表 crop 保留少量原稿文字或版式边缘，接入时需按本表坐标做最小裁边复核。未运行 OCR、build、PM2、CMS、数据库或外部写入。

Handoff: 返回 Sol；仅新增本审查表及忽略的 `output/whitepapers-archive-figures-audit/` 证据，原 PDF 与应用实现未修改。

### XYY-20260908-05 — 6–13 期离线内容有界抽查（首轮，待返工后复测）

Task ID: XYY-20260908-05

Result: FAIL（抽样发现正文遗漏/字符污染；Terra 返工后需沿同 ID 复测）。本次不扩审、不代表未查看范围通过。

Expected: 选定的正文首段与中段应保留原文语义，不把可读原文替换成摘要或乱码；明确不可可靠 OCR 的区域才可用带精确 source 的 `review-note` 占位。

Actual / precise findings:

- Issue 6：physical p3/right 首段 JSON block `s01-b01`（`[660.7,405.7,890.0,469.4]`）与原文 crop 对应；physical p4/left 图表讨论 JSON block `s02-b05`（`[65,340,235,700]`）与原文对应。已核对 p4 图表 source crop；JSON 图块 alt 仍写“涤粘长丝”，原图 Fig4 为“涤纶长丝”，需修正 figure metadata。
- Issue 7：physical p3/left 首段 `s00-b01`（“担任新亦源公司的管理咨询顾问已经快一年半时间了”）与 physical p9/right 中段 `s07-b03`（“2023 年 8 月 5 日…半年度总结及计划会议”）本轮 crop 对照未见明显缺句或图文碎片。
- Issue 8：physical p3/left 首段 `s00-b00` 对照正常；但 physical p8/right 中段 `s06-b01` 原文为“在会议上”，JSON 写成“企会议上”，属于 OCR 字符污染，FAIL。
- Issue 9：physical p3/left 首段原图清晰写“在快速变化的时尚鞋服市场中…环境、社会和治理（ESG）原则”，JSON `s00-b03` 仅为 review-note，清晰原文被遗漏，FAIL；physical p12/left 中段 `s07-b02` 对照正常。
- Issue 11：physical p3/left 首段原文为“对于我们创业团队而言”，JSON `s00-b02` 为“对于我们队而言”，缺失“创业团”，FAIL；physical p10/left 中段年会导语对照正常。
- Issue 12：physical p3/left 首段正文区域 `[65.5,208.4,294.5,270.4]` 在原图可读，JSON 以 review-note 替代，属于清晰原文遗漏，FAIL；其后保留段落及 physical p10/left 中段对照正常。
- Issue 13：physical p3/left 首段前三个正文区域 `[102.6,221.0,370.8,301.3]`、`[102.6,303.5,370.8,412.6]`、`[102.6,419.0,370.8,565.2]` 原图均可读，JSON 均以 review-note 替代，属于正文缺失，FAIL。physical p8/right 中段 `[694.5,253.8,1059.9,486.0]` 原图会议报道正文也清晰，当前同样为 review-note，需返工时决定逐段恢复或保留更精确的不可恢复边界，不得发布泛化占位。

Reproduction: 读取 `src/data/whitepapers/6.json` 至 `13.json` 的对应 `sections[].blocks[]`，按其 `source.pdfPage/side/bbox` 渲染原 PDF crop；逐张查看证据后比较 JSON 短锚点。Python 静态转换契约：`python tests/whitepapers/archive_conversion_test.py`，3 tests PASS。

Evidence: [sample-manifest.txt](../output/playwright/luna-wp05/offline-content-qa/sample-manifest.txt)、[sample-manifest.json](../output/playwright/luna-wp05/offline-content-qa/sample-manifest.json) 及同目录 17 个原 PDF crop；已实际查看的 crop 包括 issue 6（p3/p4）、7（p3/p9）、8（p3/p8）、9（p3/p12）、11（p3/p10）、12（p3/p10），另查看原稿 layout `output/whitepapers-ocr-layout/issue-12/page-003-left.png` 与 `issue-13/page-003-left.png`、`issue-13/page-008-right.png`。图表坐标证据见 [whitepapers-archive-figures-audit.md](whitepapers-archive-figures-audit.md)。

Likely affected area: `scripts/whitepapers/convert_archives.py` 的 OCR 清洗/分段边界与 `src/data/whitepapers/6.json`–`13.json` 的正文及 figure metadata。Severity: High（发布阅读版会造成原文缺失或事实/术语错误）；不涉及生产环境。

Unfinished: Issue 10 physical p3 下半及 p4–p5 的 3 个 crop 已生成并写入 manifest，但本次中断前未逐张视觉查看，不能宣称该部分 PASS；其余未列区域也未扩审。不得复用本轮 FAIL 结论作为返工后 PASS。

Handoff: 返回 Sol；本轮只追加本日志与 `output/playwright/luna-wp05/offline-content-qa/` 证据，未修改实现、JSON、PDF、CMS、数据库或构建产物。

### XYY-20260908-05 — 第10期三个 source 锚点复核与全14契约测试扩展

Task ID: XYY-20260908-05

Result: FAIL（第10期三个已指定 source 锚点均存在定位/边界问题；内容返工后需复测）。

Tests performed:

- 实际逐张查看此前生成的三个原 PDF crop，并与当前 `src/data/whitepapers/10.json` 的 `sections[].blocks[]` 对照：physical p3 下半 `s00-b02` 声明“回首与新亦源共同成长的七年”，但 bbox `[105,620,295,760]` 实际从“一群人、一条心……”创业段中部开始；physical p4 `s01-b01` 声明“女装行业没有秘密……”但 bbox `[100,150,295,300]` 从“店铺 COCO ZONE…”中段开始；physical p5 `s01-b17` 声明“为了保证消费者的购物体验…顺丰发货”，bbox `[315,410,500,500]` 实际落在相邻流量运营文字。三处均不能作为当前声明段落的可靠 source 锚点，未猜测新坐标。
- 完成测试文件扩展：`tests/unit/whitepaper-content.test.ts` 增加全 14 期唯一 issue、metadata/source hash、section/block source、figure 路径/alt/尺寸、本地资产、3–5 期逐节 review-note 及无 viewer/iframe/embed 契约；`tests/formal/production-origin.spec.ts` 增加白皮书栏目与 14 个详情页 indexable/canonical 检查、sitemap 第14期 URL、`/14?qa=1` 单次 301、`/014/` 与 `/15/` 真实 404。
- `npx vitest run tests/unit/whitepaper-content.test.ts`：1 file / 8 tests PASS。formal 尚未运行，避免触发 build 并干扰 Sol 正在准备的本地预览。

Regression coverage: 本轮仅覆盖第10期指定的 p3 下半、p4 首段、p5 中段三个 source 锚点；全14契约已写入测试但 formal/最终本地预览尚未执行。其余 6–13 source FAIL 修复后的最终视觉复测不在本轮扩审范围。

Evidence: [sample-manifest.txt](../output/playwright/luna-wp05/offline-content-qa/sample-manifest.txt)、[sample-manifest.json](../output/playwright/luna-wp05/offline-content-qa/sample-manifest.json)、`issue-10-s00-b02-p3-lower-first-prose.png`、`issue-10-s01-b01-p4-first-prose.png`、`issue-10-s01-b17-p5-middle-prose.png`、[whitepaper-content-contract.txt](../output/playwright/luna-wp05/whitepaper-content-contract.txt)。

Likely affected area: `scripts/whitepapers/convert_archives.py` 第10期 p3–p5 curated source bbox 与段落映射。Severity: High（会使正文 source traceability 失真，且段首/段中被截断或错配）。

Handoff: 返回 Sol；仅修改获授权的两个测试文件与本日志，未改实现或数据；formal 测试待本地预览刷新且 Sol 明确串行时运行。

### XYY-20260908-05 — 已修复 6/8/9/11/12/13 原 FAIL 锚点复测

Task ID: XYY-20260908-05

Result: PASS（本轮限定的原 FAIL 锚点正文保真与 source 定位均已恢复；不扩展为全期内容 PASS）。

Tests performed:

- 6：p4/left 图组 3 个 figure alt 与 bbox 已恢复准确：Fig3–4 为“粘胶短纤与涤纶长丝”，Fig5–6 为“棕榈油与 LDPE”，Fig1–2 为“国内 328 棉指与 Cotlook A”；Fig5–6 使用 `[220,520,550,640]`。
- 8：p8/right `s06-b01` 已恢复“在会议上”，原 bbox `[661.0,471.6,923.8,551.5]` 保持。
- 9：p3/left `s00-b03` 已恢复完整 ESG 引言“时尚鞋服市场…环境、社会和治理（ESG）原则”，bbox `[65.5,296.3,210.6,442.4]`。
- 11：p3/left 首段已恢复“对于我们创业团队而言”，使用修订后的 `[55,255,540,315]` source bbox。
- 12：p3/left 开场已恢复“近两年，服装电商行业经历了深刻变革…”，bbox `[65.5,208.4,294.5,270.4]`。
- 13：p3/left 三段首文与 p8/right 会议中段已从泛 review-note 恢复为带精确 source 的正文；p3 三个 bbox 分别为 `[102.6,221.0,370.8,301.3]`、`[102.6,303.5,370.8,412.6]`、`[102.6,419.0,370.8,565.2]`，p8 中段为 `[694.5,253.8,1059.9,486.0]`。
- `npx prettier --write tests/unit/whitepaper-content.test.ts tests/formal/production-origin.spec.ts` 完成；随后 `npx vitest run tests/unit/whitepaper-content.test.ts`：1 file / 8 tests PASS。

Regression coverage: 仅复测此前已报出的 6/8/9/11/12/13 source 锚点；区分正文保真 PASS 与第10期尚待人工重新定位的 source 锚点 FAIL。未运行 formal/build/PM2，避免干扰 Sol 的本地预览构建。

Evidence: [retest-fixed-anchors.txt](../output/playwright/luna-wp05/offline-content-qa/retest-fixed-anchors.txt)、[whitepaper-content-contract.txt](../output/playwright/luna-wp05/whitepaper-content-contract.txt)，以及对应原稿 layout/crop 证据。

Remaining risks: 第10期 p3 下半、p4、p5 三个原锚点仍待 Terra 给出新定位后复测；本轮不代表 6–13 其他段落或全14网页验收通过。

Handoff: 返回 Sol；测试文件已格式化并冻结，未修改应用实现、JSON 或 PDF。

### XYY-20260908-05 — 第10期新 source 粗定位最终复测

Task ID: XYY-20260908-05

Result: PASS（仅本次指定的 3 个第10期 source 粗定位；不等同于全篇内容验收）。

Tests performed:

- physical p3 下半文章《我们的故事》：`[95,410,300,780]` crop 实际包含原刊印刷页 4 左侧标题、合影及“回首与新亦源共同成长的七年……”正文，页/象限映射正确。
- physical p4 文章《单场 GMV 破亿，轻奢极简风女装在直播间爆发》：`[95,35,300,400]` crop 实际包含原刊印刷页 6 左侧标题及“女装行业没有秘密……”首段，页映射正确。
- physical p5 同文服务段：`[295,35,510,400]` crop 实际包含原刊印刷页 11 右侧文章区域及“为了保证消费者的购物体验…顺丰发货”段落，未发生前后文章/象限颠倒。
- 三处均核对 JSON 当前段落文本与 `source.pdfPage/side/bbox`；对应说明明确写为“定位至对应印刷页正文区域（非逐行框）”，与实际粗粒度 bbox 一致且未冒充逐行框。

Regression coverage: 仅复测此前失败的第10期 p3 下半、p4、p5 三个锚点；未扩展新样本，未据此宣称第10期全文或全14网页内容完成。

Evidence: [issue-10-retest.txt](../output/playwright/luna-wp05/offline-content-qa/issue-10-retest.txt)、[issue-10-retest-p3-story.png](../output/playwright/luna-wp05/offline-content-qa/issue-10-retest-p3-story.png)、[issue-10-retest-p4-gmv.png](../output/playwright/luna-wp05/offline-content-qa/issue-10-retest-p4-gmv.png)、[issue-10-retest-p5-service.png](../output/playwright/luna-wp05/offline-content-qa/issue-10-retest-p5-service.png)。

Remaining risks: 粗定位区域仍需实现阶段保留原文边界与 review-note 说明；未验证区域内每一行 OCR、图内小字或全篇其他段落。未运行 build/formal/PM2。

Handoff: 返回 Sol；第10期此前三个 source 定位 FAIL 已复测 PASS，测试文件与文档均保持在授权范围内。

### XYY-20260908-05 — 最终独立技术门禁

Task ID: XYY-20260908-05

Result: PASS（本次技术门禁；不替代 Sol 已完成的 formal/E2E 与全14网页视觉验收）。

Tests performed:

- `npm run verify`：EXIT 0；Astro check `395 files / 0 errors / 0 warnings / 0 hints`；maintainability `554 project files`；assets `56 referenced public assets + 103 deployment assets across 384 source files`；Vitest `56 files / 434 tests PASS`；Astro server build complete。
- `/tmp/xyy-whitepapers-tools.WpZbp4/venv/bin/python tests/whitepapers/convert_issue.test.py`：EXIT 0，`1 test PASS`；原始输出记录写出第14期 `299 semantic blocks / 41 source crops`。
- `/tmp/xyy-whitepapers-tools.WpZbp4/venv/bin/python tests/whitepapers/early_conversion.test.py`：EXIT 0，`4 tests PASS`；覆盖第1–5期生成契约。
- `/tmp/xyy-whitepapers-tools.WpZbp4/venv/bin/python tests/whitepapers/archive_conversion_test.py`：EXIT 0，`6 tests PASS`；覆盖第6–13期 source-traceable archive 契约及已修复锚点。
- Python 生成测试后追加 `npx vitest run tests/unit/whitepaper-content.test.ts`：`1 file / 8 tests PASS`，确认全14内容契约在生成后仍通过。
- `git diff --check`：EXIT 0。

Regression coverage: 覆盖 typecheck、lint、维护性预算、静态资源、全量 Vitest、构建、三套离线转换契约、全14白皮书内容契约及 whitespace 检查；3–5 期保持“各章节明确 review-note 的未恢复边界”，未将其误报为完整正文恢复。Sol 已另行完成 formal 4 passed、既有 E2E 9 passed/1 configured skip 及全14网页技术/视觉 QA，本轮未重复。

Remaining risks: `convert_issue.test.py` 与 `early_conversion.test.py` 按测试设计重新生成 14 及 1–5 期 JSON/裁剪；对应原始日志已保留，生成结果在 post-python 白皮书契约中复核。3–5 期仍是部分恢复、237 条 manual review 边界，不应表述为逐字全文恢复。未重启 PM2，未访问线上，未执行 CMS/数据库/外部写入。

Evidence: [whitepaper05-luna-verify-final.log](../output/whitepaper05-luna-verify-final.log)、[convert_issue log](../output/whitepaper05-luna-convert_issue-final.log)、[early_conversion log](../output/whitepaper05-luna-early_conversion-final.log)、[archive_conversion log](../output/whitepaper05-luna-archive_conversion-final.log)、[post-python contract log](../output/whitepaper05-luna-whitepaper-contract-post-python.log)、[git diff check](../output/whitepaper05-luna-git-diff-check-final.log)。

Handoff: 返回 Sol；技术门禁 PASS，可进入 Nova；本轮未修改实现，仅记录日志及 QA 证据。

### XYY-20260908-05 — Nova re-test source preparation (bounded)

Task ID: XYY-20260908-05

Result: FAIL（源证据复测边界；不是全站/全14内容最终结论）。

Expected:

- 冻结来源表应准确表达每个 PDF physical page 的页数、尺寸、SHA；第10期 p9、 第12期物流→通知→质检及后续文章、 第13期 p15 left 与当前 JSON 文章/区域应一致；第14期指定 native paragraph bbox 应落在真实原文区域。

Actual:

- `public/senlinqikan/pdf/14.pdf` SHA `3db4a91dcae7e51fb2e7b1f02435c9ee25cb3bb16db4883c62e6cbb1f020603d` 与固定表一致，20页且宽均 1207.56pt；但唯一高度异常是 physical p11 = 825.10pt，p20 = 824.88pt。当前 `tests/helpers/whitepaper-source-pages.ts` 把 issue14 全部记录为 824.88pt，因此逐页尺寸表不精确（且异常页是 p11，不是 p20）。
- 第10期 physical p9 三篇文章映射正确：印刷26 无纸化（左上）、印刷27 上下班安全（右上）、印刷28–29 服务效率（下半，重庆仓/湖北仓分列）。
- 第12期 physical p11 为物流分析（印刷18–19），p12-left 为公众号迁移通知（印刷20），p12-right/p13-left 为质检（印刷21–22），p13-right 已是下一篇印刷23；但 p15-right 原图标题为“粽情端午，暖心相伴——新亦源云仓祝您端午安康”（印刷27），当前 `12.json` 将其置于“新亦源管理开放日·正式上线”小节；管理开放日实际在 physical p16/right（印刷29）。这是文章身份/边界错配。
- 第13期 p15 left 清晰显示团建标题与正文，页/象限正确。第14期 p3/p5/p6/p15 代表段 bbox 的 PDF clip 均含对应正文前缀，未见原文改写的证据。

Reproduction:

- 用 `/tmp/xyy-whitepapers-tools.WpZbp4/venv/bin/python` + PyMuPDF 读取 14 本 PDF 页数、每页 `rect` 与 SHA；用 `pdfinfo -f 11 -l 11`、`pdfinfo -f 20 -l 20` 复核异常页；用 `file` 检查 1–5 缓存 PNG。
- 从原 PDF 新鲜渲染并逐张查看限定区域：`output/playwright/luna-wp05/source-retest/` 下 issue10 p9 三图、issue12 p11–p15 分区图、issue13 p15 left、issue14 四个 paragraph clip；将当前 JSON 的 `source.pdfPage/side/bbox` 与原图标题/段首对照。

Evidence:

- [native-pages.txt](../output/playwright/luna-wp05/source-retest/native-pages.txt)
- [source-findings.txt](../output/playwright/luna-wp05/source-retest/source-findings.txt)
- `issue-10-p9-paperless.png`, `issue-10-p9-commute-safety.png`, `issue-10-p9-service-efficiency.png`
- `issue-12-p11-left.png`, `issue-12-p11-right.png`, `issue-12-p12-left.png`, `issue-12-p12-right.png`, `issue-12-p13-left.png`, `issue-12-p13-right.png`, `issue-12-p14-*-v2.png`, `issue-12-p15-*-v2.png`
- `issue-13-p15-left.png`; `issue-14-p3-sec0-block2.png`, `issue-14-p5-sec1-block28.png`, `issue-14-p6-sec2-block1.png`, `issue-14-p15-sec5-block20.png`

Likely affected area: `tests/helpers/whitepaper-source-pages.ts` issue14 page-dimension catalog (requires a page-specific height override by Native owner) and `src/data/whitepapers/12.json` article grouping/source boundary for physical p15/right. Severity: High for source traceability/content identity; no production impact.

Remaining risks: OCR 6–13 was still subject to the parent’s freeze handoff at the time of this bounded source preparation; no conversion regeneration, build, Vitest, formal, or browser test was run in this phase. Findings cover only the listed source regions, not full-corpus textual fidelity. Do not call this an overall content PASS until the two findings are corrected and re-tested.

Handoff: 返回 Sol；本轮仅追加本日志与忽略的 source-retest evidence，未修改实现、JSON、PDF、测试、CMS、数据库或部署环境。

### XYY-20260908-05 — Native four-locator / p11 height correction re-test

Task ID: XYY-20260908-05

Result: PASS（仅本次 Native 四个修复 locator 与 issue14 页高 override；此前 issue12 p15/right 文章分组 FAIL 仍有效）。

Tests performed:

- 重新读取当前 `src/data/whitepapers/14.json` 的四个实际修复块，并从原 `public/senlinqikan/pdf/14.pdf` 按精确 PDF 点坐标渲染、逐张查看：
  - `s1-b4` physical p3/right `[661.4,222.4,1140.7,739.2]`：目标“针对严峻外部环境，党中央…”完整落在 union 框内，跨两栏续文可见。
  - `s1-b37` physical p5/right `[662.2,348.6,1141.3,755.3]`：目标“一季度，我国共进口棉花33.8万吨…”完整落在 union 框内，页内后续图文仍属该有意 union 区域。
  - `s2-b15` physical p6/right `[660.9,695.6,1142.2,727.8]`：目标“也正因如此，越来越多品牌…”整段精确落框。
  - `s5-b23` physical p15/left `[81.5,605.5,495.5,648.7]`：视觉 crop 同时包含“咨询热线：400-686-5156”及其后“将仓储难题…”正文；PDF 文本层顺序与 JSON 句序不同，但内容均在框内。
- 重新核对 `tests/helpers/whitepaper-source-pages.ts`：issue14 已有 `pageHeights: { 11: 825.1 }`。PyMuPDF 与 `pdfinfo` 再次确认 p11 `1207.56×825.10pt`、p20 `1207.56×824.88pt`，页高异常为 p11，override 与原件一致。

Regression coverage: 仅覆盖本次明确指定的四个坏 bbox 修复块及 p11/p20 页高边界；不扩展到未列段落，不运行转换、fullverify、build 或浏览器测试。

Evidence: [source-findings.txt](../output/playwright/luna-wp05/source-retest/source-findings.txt)、[native-pages.txt](../output/playwright/luna-wp05/source-retest/native-pages.txt)、`issue-14-fixed-s1-b4-p3.png`、`issue-14-fixed-s1-b37-p5.png`、`issue-14-fixed-s2-b15-p6.png`、`issue-14-fixed-s5-b23-p15.png`。

Remaining risks: 本次只纠正证据归属并复测 Native locator；第12期 p15/right “粽情端午”与当前“管理开放日”分组错配仍待 OCR 返工后复测。此前证据中的四个“首段样本”不能替代本次四个坏 bbox 结论。

Handoff: 返回 Sol；本轮仅追加 QA 日志与忽略 source crops/evidence，未修改实现、JSON、PDF、测试或外部环境。

### XYY-20260908-05 — 联合 Re-test：源内容与技术门禁

Task ID: XYY-20260908-05

Result: FAIL（当前冻结数据的源内容/图片裁剪保真；技术门禁单项通过，不能据此发布）。

Expected:

- 第10期 p9 三篇及 p10 续文、第12期物流→通知→质检→周年庆→步履→端午→管理开放日→竞赛→花桥仓、第13期 p15 left 团建均应按原 PDF 页/象限映射，正文不得有裸 OCR 碎片；图片应为完整、准确的局部原图。
- 三组离线转换、全量契约/verify、diff check 均应以本次冻结源码实际结果通过，且原 PDF 不被改写。

Actual:

- 第10期 p9/p10、第12期 physical p10–p18 的文章边界与第13期 p15 left 分区映射经新鲜原 PDF 全页图核对通过；第12期质检五节及表格确实位于 p12 right/p13 left，后续文章边界未再前后颠倒。
- 第12期仍有未标记正文污染：`sections[4].blocks[9]`/`[10]` 为“并车本千”“体平稳结级力质效”图形碎片；`sections[4].blocks[25]` 以“Ft:”开头；周年庆 `sections[7].blocks[7]` 含“干册竞发再攀登。上海他 wa Sh”；花桥段 `sections[12].blocks[0]`/`[5]`/`[11]` 含“花桥仑”“WA重视”“新吴工座谈会”。p17/p18 仍有相似可疑替换，均未以精确 review-note 隔离。
- `public/images/supply-chain-whitepapers/12/quality-defect-table.png`（JSON s6-b13，p13 left/印刷22 bbox `[120,96,550,300]`，645×306）实看左侧首列被截断，底部混入下一节正文开头，非完整忠实表格裁剪。

Reproduction:

- 以 PyMuPDF 重新读取原 PDF 并查看 `output/playwright/luna-wp05/source-retest/joint-issue10-p9-full.png`、`joint-issue10-p10-full.png`、`joint-issue12-p10-full.png` 至 `joint-issue12-p18-full.png`、`joint-issue13-p15-full.png`，逐一对照 JSON `source.pdfPage/printedPage/side/bbox` 与正文。
- 直接查看 `public/images/supply-chain-whitepapers/12/quality-defect-table.png`，并回查 `src/data/whitepapers/12.json` s6-b13 的 source 与尺寸。

Evidence:

- [joint-final-technical-and-content.txt](../output/playwright/luna-wp05/source-retest/joint-final-technical-and-content.txt)
- [joint-source-review.txt](../output/playwright/luna-wp05/source-retest/joint-source-review.txt)
- [joint-issue12-p13-full.png](../output/playwright/luna-wp05/source-retest/joint-issue12-p13-full.png)
- [joint-issue12-p18-full.png](../output/playwright/luna-wp05/source-retest/joint-issue12-p18-full.png)
- [joint-issue10-p9-full.png](../output/playwright/luna-wp05/source-retest/joint-issue10-p9-full.png)
- [joint-issue10-p10-full.png](../output/playwright/luna-wp05/source-retest/joint-issue10-p10-full.png)
- [joint-issue13-p15-full.png](../output/playwright/luna-wp05/source-retest/joint-issue13-p15-full.png)

Technical checks performed:

- `convert_issue.test.py`: EXIT 0，1 test；`early_conversion.test.py`: EXIT 0，4 tests；`archive_conversion_test.py`: EXIT 0，9 tests。
- 定向 Vitest：4 files / 30 tests PASS，EXIT 0。
- `npm run verify` 原始日志已实际完成 Astro check（397 files、0 errors/warnings/hints）、lint、maintainability、assets、Vitest（57 files / 437 tests）及 Astro server build；首个 30 秒 wrapper 在打印 post-command EXIT 标记前被工具超时终止，故不伪造 EXIT 0。
- JSON/source/schema 检查：0 schema errors；73 figures 均有文件、alt、width、height；总计 1,601 paragraph、73 figure、235 review-note、96 subheading、82 quote blocks。全部 PDF SHA/页数/尺寸已重读，PDF 路径 `git diff --check` 对源 PDF EXIT 0；全仓 `git diff --check` EXIT 0。

Likely affected area: `src/data/whitepapers/12.json` OCR 段落隔离/字符恢复，以及 `public/images/supply-chain-whitepapers/12/quality-defect-table.png` 的源 bbox 裁剪；不属于环境阻塞。Severity: High（发布正文与来源追溯风险；技术构建本身无故障）。

Remaining risks: 第3–5期仍为部分恢复并保留 237 条 manual review 边界；本轮未重跑浏览器/formal/E2E，不能把上轮页面证据当成本次数据版本证据。OCR/表格裁剪修复并重新冻结后，应重新执行受影响的源内容复测及带明确 EXIT 标记的完整 verify，再决定是否释放 dist。

Handoff: 返回 Sol；当前联合 Re-test 内容 FAIL，已冻结具体返工点；未修改实现、JSON、PDF、测试、CMS、数据库或部署环境。

### XYY-20260908-05 — 第12期定向返工源复测

Task ID: XYY-20260908-05

Result: PASS（仅第12期上一轮明确 FAIL 点及新增质检表裁剪；尚未代表全14技术/网页最终 PASS）。

Tests performed:

- 独立从原 `public/senlinqikan/pdf/12.pdf` 新鲜渲染 physical p10、p11、p14、p17、p18 指定区域，与当前 `src/data/whitepapers/12.json` 的 `source.pdfPage/printedPage/side/bbox` 对照。物流 p10 装饰碎片已删除，p11 民航段从“Ft:”恢复为“5月民航货邮运输量…”，p14 上海祝福恢复为可读 quote，p17 竞赛和 p18 花桥段落均为清晰原文；照片/装饰区域由 review-note 覆盖。
- 新鲜查看 `public/images/supply-chain-whitepapers/12/quality-defect-table.png`：当前 698×221，完整包含标题、表头及“面辅料、外观、缝制、工艺、异味、配件”六行两列；当前 source 为 p13 left/印刷22 bbox `[55,95,520,242]`，无左侧截断或下一节正文混入。独立原 PDF bbox 渲染亦一致。
- 当前第12期计数：234 paragraph、3 figure、44 review-note、15 subheading、12 quote，17,241 paragraph 字符；全14合计 1,587 paragraph、73 figure、238 review-note、99 subheading、83 quote。上一轮缺陷字符串在 12.json 中均已消失。

Regression coverage: 仅复测上一轮 issue12 物流/周年/竞赛/花桥缺陷与本轮新增表格 crop；不扩展为全14内容或网页验收。此前 10/13 source 锚点与 14 四 locator/p11 高度已有独立证据，本轮不重复。

Evidence: [12-correction-retest.txt](../output/playwright/luna-wp05/source-retest/12-correction-retest.txt)、[p11-corrected-cargo.png](../output/playwright/luna-wp05/source-retest/12-final/p11-corrected-cargo.png)、[p14-anniversary.png](../output/playwright/luna-wp05/source-retest/12-final/p14-anniversary.png)、[p18-flower-left.png](../output/playwright/luna-wp05/source-retest/12-final/p18-flower-left.png)、[p18-flower-right.png](../output/playwright/luna-wp05/source-retest/12-final/p18-flower-right.png)、[p13-quality-table-source-bbox.png](../output/playwright/luna-wp05/source-retest/12-final/p13-quality-table-source-bbox.png)。

Remaining risks: 仍需按调度顺序重跑 archive 9、定向4 files、完整 `npm run verify` 并捕获真实退出码；本轮未运行 build、PM2、formal/E2E 或线上检查。第3–5期仍为部分恢复并保留 237 条 manual review 边界。

Handoff: 返回 Sol；第12期本轮指定源内容与新增表格裁剪 PASS，可进入约定技术门禁；未修改实现或测试。

### XYY-20260908-05 — 第12期修复后技术门禁复测

Task ID: XYY-20260908-05

Result: PASS（本次指定技术门禁；结合上一节第12期源复测 PASS，可交 Sol 进入本地预览/后续页面复测；不替代上轮全14网页证据）。

Tests performed:

- `/tmp/xyy-whitepapers-tools.WpZbp4/venv/bin/python tests/whitepapers/archive_conversion_test.py`：EXIT 0，9 tests PASS。
- `npx vitest run tests/unit/whitepaper-source-contract.test.ts tests/unit/whitepaper-content.test.ts tests/unit/claims.test.ts tests/unit/request-policy.test.ts`：EXIT 0，4 files / 30 tests PASS。
- `npm run verify`：通过可持续 session 轮询取得真实 `exit_code: 0`；Astro check 397 files、0 errors/0 warnings/0 hints；maintainability 556 project files；assets 56 referenced + 103 deployment assets across 384 source files；全量 Vitest 57 files / 437 tests PASS；Astro server build complete。
- 生成后 JSON/source/schema 检查：0 schema errors；全14合计 1,587 paragraph、73 figure、238 review-note、99 subheading、83 quote blocks；73 figures 文件、alt、width、height 均存在。第12期 source SHA 与原 PDF 匹配（`dc5ccb52c536e4a53b2ce34316e8b0df5c2e9b49c88626a900fb3f5a1bf81daf`），`git diff --quiet -- public/senlinqikan/pdf` EXIT 0。
- `git diff --check`：EXIT 0。

Regression coverage: 本轮重跑 archive9、定向 source/content/claims/request-policy 4 文件及完整 verify；native1、early4、14 四 locator/p11 高度与 PDF dimension 已在上一轮独立 PASS，本轮无变更故不重复；未重跑 formal/E2E/浏览器。

Evidence: [12-correction-retest.txt](../output/playwright/luna-wp05/source-retest/12-correction-retest.txt)、[retest archive log](../output/whitepaper05-luna-retest-archive.log)、[retest Vitest log](../output/whitepaper05-luna-retest-vitest.log)、[retest verify log](../output/whitepaper05-luna-retest-verify.log)。

Remaining risks: 本轮未执行 PM2、CMS/数据库、线上访问；需由 Sol 释放本地 dist 后，对受影响第10/12/13期执行桌面/手机预览复测。第3–5期仍为部分恢复并保留 237 条 manual review 边界，不应表述为逐字全文恢复。

Handoff: 返回 Sol；第12期修复后源内容与技术门禁均 PASS，dist 已由本次 verify 构建完成，可在 Sol 确认后刷新本地预览；未修改实现或测试。

### XYY-20260908-05 — Nova 第二轮 Re-test 源证据准备（未验当前 JSON）

Task ID: XYY-20260908-05

Result: PREPARED（只读原 PDF/原图锚点；当前数据尚未复测，不提前 PASS）。

Tests performed:

- 独立查看 `output/whitepapers-ocr-layout/issue-10/page-008.png` 与对应原 PDF physical p8，并用 PyMuPDF 新鲜渲染 `output/playwright/luna-wp05/nova2-source-prep/issue-10-physical-8-pdf-render.png`。确认印刷页阅读顺序与归属：p22 左上为总部乔迁续文“03 新的根据地”；p23 右上为夏日消暑；p24 左下为夏日续文；p25 右下为独立 618 特辑。
- 独立查看 `issue-13/page-015-left.png`、`page-015-right.png` 与对应原 PDF physical p15，并新鲜渲染 `issue-13-physical-15-pdf-render.png`。确认 p26 左侧团建标题/作者/漂流段，p27 右侧依次为“林间小憩：在自然里放松，于交流中蓄力”完整段落、再到“返程：带着热爱，奔赴新程”完整段落。
- 建立了后续整篇核对的原文短锚点、文章归属、分栏阅读顺序和禁止裸 OCR 碎片清单；不以当前 JSON 或转换器期待值替代源证据。

Regression coverage: 仅覆盖 Nova 新增阻断的 issue10 physical p8、issue13 physical p15 左右页；未读取/修改当前实现和 JSON，未运行转换、Vitest、verify、build、浏览器或外部操作。

Evidence: [source-order-anchors.txt](../output/playwright/luna-wp05/nova2-source-prep/source-order-anchors.txt)、[issue10 PDF render](../output/playwright/luna-wp05/nova2-source-prep/issue-10-physical-8-pdf-render.png)、[issue13 PDF render](../output/playwright/luna-wp05/nova2-source-prep/issue-13-physical-15-pdf-render.png)。

Remaining risks: Terra 返工尚未由 Sol 宣布最终冻结；后续必须对整段文章逐项比对正文、断行、归组、阅读顺序及 source bbox，不能只搜索“笔架山／一起闯／奋斗蓄力”等三个词。第3–5期既有部分恢复与 manual review 边界不在本次扩审范围。

Handoff: 返回 Sol；已完成限定源证据准备，等待最终 JSON/实现冻结后再执行正式 Luna Re-test。

### XYY-20260908-05 — 最终有限源内容验收（7 个指定源区）

Task ID: XYY-20260908-05

Result: PASS（仅源阶段；7、8、9、10、11、12、13 均 PASS）。

Tests performed:

- 实际目视对比最终 JSON 与指定原图/原 PDF 证据：10 physical p8 乔迁续文→夏日消暑→618 边界、13 physical p15 团建左页→林间小憩→返程顺序，均与原图一致；争议 crop 复核确认原文为“为了缓解炎热给员工带来的不适”“此刻没有 KPI”“传递货物”。
- 7 physical p16 right 两张局部招聘图均独立包含岗位及工作地点行，bbox `[665,110,895,660]` / `[915,110,1145,660]`，不含共用橙色尾语；历史招聘免责声明保留在 review-note。
- 8 physical p13 left 橙框正文按左后右合并，完整由“总而言之，数字化物流系统已成为鞋服品牌迈向成功的关键因素”至“助力其飞向更加辉煌的未来”；9 physical p3 left 蓝框局部图完整保留“50万 m²”，旧“50万只/©”未作为普通正文。
- 11 physical p7 left/right 实看导语“吞噬”、跨栏衔接“行业最大异常工况数据库”、CargoWare 175/55/120 与 eTower 151/52/99 年迭代原数及后续顺序；未见 `NA WallTech` 或本轮列明的裸 OCR。12 physical p3 right “4. 卷服务质量”连续至“提升消费者购物体验”，无 `_sft`/`3B wa`。
- 只读核对 7 个原 PDF SHA 与 JSON `sourceSha256` 一致；7 个目标 JSON 均由 `jq` 解析成功。完整证据：[source-qa-report.txt](../output/playwright/whitepaper05-final-source/source-qa-report.txt)。

Regression coverage: 仅覆盖本轮合同列出的 7 个源区及 10/13 三张争议原图；未扩展到其他源段或全 187 页，未运行转换、Vitest、verify、build、浏览器、PM2、CMS、数据库或线上操作。

Remaining risks: 本 PASS 不等于全书逐字校对；第 3–5 期仍为明确部分恢复并保留待核查边界。第 11 期未将未列入本轮验收要求的小型英文资源名单作为完整转录目标。后续技术/页面门禁需由 Sol 另行调度。

Handoff: 返回 Sol；本轮未修改实现、JSON、图片、PDF、测试或外部环境。

### XYY-20260908-05 — 独立技术门禁复测（源 QA 后）

Task ID: XYY-20260908-05

Result: PASS（本轮指定技术门禁；不替代后续 localhost 页面复查）。

Tests performed:

- `/tmp/xyy-whitepapers-tools.WpZbp4/venv/bin/python -m unittest tests/whitepapers/archive_conversion_test.py`：实际 `exit_code=0`，`Ran 12 tests`，`OK`。
- `npx vitest run tests/unit/whitepaper-content.test.ts tests/unit/whitepaper-source-contract.test.ts tests/unit/claims.test.ts tests/unit/request-policy.test.ts`：实际 `exit_code=0`，4 files / 30 tests PASS。
- `npm run verify`：通过持久 `exec_command` 会话与 `write_stdin` 取得真实 `exit_code=0`；日志末尾为 `VERIFY_EXIT:0`。Astro 397 files / 0 errors / 0 warnings / 0 hints；维护性 556 files；资源 56 referenced + 103 deployment assets；全量 Vitest 57 files / 437 tests；Astro build 完成。
- 只读完整性检查：14 个 JSON 的 `sourceSha256` 均与 `public/senlinqikan/pdf/1.pdf`–`14.pdf` 实际 SHA 匹配（`JSON_HASH_FAILURES:0`）；引用计数 `FIGURES:76`、`REVIEW_NOTES:235`；source-contract 的有界 locator 测试已在上述 30 tests 中通过；`git diff --quiet -- public/senlinqikan/pdf` 为 0；`git diff --check` 为 0。

Regression coverage: 仅执行调度指定的 archive 12 项、定向 4 files / 30 tests、完整 `npm run verify` 及 PDF/JSON/hash/数量/diff 检查；未重跑 native1、early4、formal、E2E、浏览器或页面复查，未运行 PM2/CMS/数据库/线上操作。

Evidence: [archive log](../output/whitepaper05-nova2-luna-archive.log)、[Vitest log](../output/whitepaper05-nova2-luna-vitest.log)、[verify log](../output/whitepaper05-nova2-luna-verify.log)、[integrity log](../output/whitepaper05-nova2-luna-integrity.log)。

Remaining risks: 本轮技术门禁 PASS 不等于页面运行态 PASS；需由 Sol 按顺序执行 localhost preview build（仅本地 `xyy-web`）后另派桌面/移动页面复查。第 3–5 期仍为明确部分恢复并保留待核查边界。

Handoff: 返回 Sol；本轮未修改实现、测试、JSON、图片或 PDF，未进行外部写入。

### XYY-20260908-05 — 章节提示移除全14期独立 UI 复测

Task ID: XYY-20260908-05

Result: PASS（14→1 串行、28 个视口；仅本轮章节提示增量）。

Tests performed:

- 指定 Vitest：实际 `exit_code=0`，3 files / 18 tests PASS。
- Playwright CLI session `luna-whitepaper05-no-section-notes-2` 单 tab 串行访问 14→1，各 `1440×900`、`390×844`；无 `.whitepaper-article__review-note`、章节提示文案、`查看原版第` 或 `#page=` 链接/空框。3–5 顶部 notice 各 1 且精确为“本期仅部分内容，完整内容请阅读 PDF 原版。”，其余各 0。
- 每期 H1=1、来源/日期、TOC 目标、Header/Footer、PDF 链接=2、返回入口均保留。正文图矩阵（桌面/手机均同）：14 `41/41`、13 `2/2`、12 `3/3`、11 `2/2`、10 `6/6`、9 `3/3`、8 `2/2`、7 `4/4`、6 `5/5`、5 `1/1`、4 `1/1`、3 `1/1`、2 `2/2`、1 `3/3`；共 76 张/端全部 decode，最大中心偏差 `0px`，无横向溢出（桌面 `1425/1425`，移动 `375/375`）。
- 阶段结果：14–10 为 10/10 PASS；9–5 为 10/10 PASS；4–1 为 8/8 PASS。重截并目视确认 14 期桌面/手机及 3 期手机末端上下文定位正确。

Regression coverage: 覆盖全14期两端章节提示移除、保留项、正文图片解码/数量/居中、TOC/Header/Footer/PDF/返回与 overflow；未做 PDF 逐字审、全交互回归、CMS、数据库、PM2、部署或线上检查。

Evidence: 截图目录为 `output/playwright/whitepaper05-no-section-notes/`；每期 `issue{14..1}-mobile-last-section.png`，另有 `issue14-desktop-last-section.png`。唯一 CLI session 已关闭，未触碰用户 Chrome tabs。

Remaining risks: 结果仅证明本机冻结预览；3–5 期仍为部分恢复稿，不代表全文逐字校对。未修改应用实现、数据或测试。

Handoff: 返回 Sol；本轮独立全14期 UI 复测 PASS。

### XYY-20260908-05 — 顶部通用说明删除独立复测

Task ID: XYY-20260908-05

Result: PASS（仅本轮指定 14/3 页首 UI 与 3 个定向 Vitest 文件）。

Tests performed:

- `npx vitest run tests/unit/whitepaper-presentation.test.ts tests/unit/whitepaper-content.test.ts tests/unit/whitepaper-source-contract.test.ts`：实际 `exit_code=0`，3 files / 18 tests PASS。
- Playwright CLI 本地 `localhost:4321` 检查 14、3 期各 `1440×900` 与 `390×844`（4/4 视口）；两期页首均无“本阅读版整理自／历史语境／不构成当前服务承诺”。14 期 `.whitepaper-article__notice` 数量为 0；3 期为 1，文本精确为“本期仅部分内容，完整内容请阅读 PDF 原版。”
- 四个视口均保留来源/出版日期、顶部 PDF 下载、目录、Header/Footer；PDF 链接各 2 个。无横向溢出：桌面 `1425/1425`，移动 `375/375`（scrollWidth/clientWidth）；页面运行命令实际 `exit_code=0`。

Regression coverage: 仅覆盖本次页首说明、空 notice 节点、来源/日期、目录/下载入口、Header/Footer 与两端 overflow；未扩展全14页、全文图片滚动、PDF、CMS、数据库、PM2 或线上。

Evidence: [issue14-desktop-top.png](../output/playwright/whitepaper05-no-banner/issue14-desktop-top.png)、[issue14-mobile-top.png](../output/playwright/whitepaper05-no-banner/issue14-mobile-top.png)。

Remaining risks: 证据仅证明本机冻结预览；第3–5期仍为部分恢复稿，不代表全书逐字校对。Playwright wrapper 初次直接执行因权限/cache 环境失败，改用 `bash` 与 `/tmp` cache/XDG 后成功，未影响实际检查结果。

Handoff: 返回 Sol；未修改应用实现、测试、JSON、图片或 PDF。

### XYY-20260908-05 — 阅读体验增量 UI 验收

Task ID: XYY-20260908-05

Result: PASS（仅指定 localhost UI 矩阵与文案/链接检查）

Tests performed:

- 使用 Playwright CLI 独立会话只读访问 `http://localhost:4321/supply-chain-whitepapers/{3,7,10,12,14}/`。第 14、12、7 期实际检查 `1440×900` 与 `390×844`；第 3 期移动端检查页首部分内容提示，第 10 期检查 6 个图注。
- 第 14 期两端 41/41 图片成功解码，最大图片相对所属 section 中心偏差 `0px`；桌面 `scrollWidth=1425≤1440`，移动 `375≤390`。27 张增强 `/reading/*.webp` 均为 `naturalWidth>displayWidth`；3 张 source-limited 图显示宽分别为 `318/316/315px`。
- 第 12 期两端 3/3 图片成功解码，中心偏差 `0px`，无横向溢出；质量表移动端最终实测原图 `1860×588`、显示宽 `343px`。12 个读者提示链接均为 `/senlinqikan/pdf/12.pdf#page=N`。
- 第 7 期两端 4/4 图片成功解码，中心偏差 `0px`，无横向溢出。所有指定页面均通过唯一 H1、Header/Footer、TOC target 与 PDF 入口检查。
- 第 3 期页首明确显示“本期仅部分内容，完整内容请阅读 PDF 原版”；第 10 期 6 个 figure 的 aria-label/innerText/alt 均不含“上半/下半/左侧文章区域”，公开技术制作术语检查通过。
- 实际点击第 14 期“查看大图”，成功打开独立图片 tab：`/images/supply-chain-whitepapers/14/reading/cross-border-challenges.webp`。

Regression coverage: 覆盖指定第 14、12、7 期两端图片滚动解码、自然尺寸/显示尺寸、section 居中、横向溢出、唯一 H1、Header/Footer、TOC/PDF 链接，以及第 3/10 期指定公共文案边界；未新增测试套件，未重跑全 14 期浏览器矩阵。

Evidence: 截图位于 `output/playwright/whitepaper05-presentation-ui/`：`issue14-desktop-narrow-export.png`、`issue14-mobile-cross-border.png`、`issue12-mobile-quality-table-notice.png`、`issue3-mobile-partial-notice.png`。其中 12 期截图仅作表格/大图入口上下文，不宣称包含下方 aside。

Remaining risks: 结果仅证明本机冻结预览 `localhost:4321`；未访问线上、未部署、未操作 PM2/CMS/数据库。首次逐图等待命令因等待时限超时，缩短等待并加入显式 load/decode 等待后复测通过。第 3–5 期仍为部分恢复稿，不替代全书逐字源稿校对。

Handoff: 返回 Sol；本轮未修改应用实现、测试、JSON、图片或 PDF。

### XYY-20260908-05 — reader presentation rework 技术阶段复测

Task ID: XYY-20260908-05

Result: PASS（仅本轮增量技术门禁；浏览器 UI 阶段待本地 build/restart 后另行复测。）

Tests performed:

- `python3 tests/whitepapers/reading_images_test.py`：4/4 PASS；`python3 scripts/whitepapers/enhance_reading_images.py --check`：`Validated 31 source-locked reading image assets`。
- `npx vitest run tests/unit/whitepaper-presentation.test.ts tests/unit/whitepaper-content.test.ts tests/unit/whitepaper-source-contract.test.ts tests/unit/claims.test.ts tests/unit/request-policy.test.ts`：5 files / 37 tests PASS。
- `npm run verify` retest：Astro 399 files、0 errors/0 warnings/0 hints；lint、maintainability、assets PASS；全量 Vitest 58 files / 444 tests PASS；Astro build 完成；日志末尾真实 `VERIFY_EXIT=0`。
- 只读完整性：`output/whitepaper05-presentation-baseline.json` 的 104 项（14 JSON、14 PDF、76 原图）当前缺失 0、变化 0；14 期原 JSON 内部 `review-note` 总数仍为 235。manifest 31 项尺寸/展示宽度/类型由 Python check 覆盖（28 enhanced、3 source-limited）。
- 已生成并查看 4 组有限 old/new 对照：14 期跨境四栏图、14 期名单图、12 期六行质检表、14 期三张出口图；同图身份及完整边缘未见异常。未扩展 187 页整书源审查。

Regression coverage: 覆盖本轮图片派生校验、presentation/content/source-contract/claims/request-policy 定向测试、完整 lint/类型/维护性/资产/单测/build，以及 104 项源基线、235 条内部 notes 和 31 项 manifest 完整性；未查看旧浏览器预览，未执行 UI 矩阵、CMS/数据库/PM2/部署/外部写入。

Evidence: [verify retest log](../output/whitepaper05-presentation-luna-verify-retest.log)、[initial verify log](../output/whitepaper05-presentation-luna-verify.log)、有限图对照位于 `output/playwright/whitepaper05-presentation-qa/`。

Remaining risks: 页面运行态尚未复测；需在 Sol 通知本地 build/restart 就绪后，按合同覆盖 14/12/7 桌面与移动视口、中心偏差、无溢出、lazy decode、31 链接/PDF 锚点及公共文案禁词。首次 verify 曾因测试 JSON 索引 TS7053 得到 `VERIFY_EXIT=1`，Terra 已最小修复后本轮 retest 通过。

Handoff: 返回 Sol；本轮未修改应用实现、原文、JSON、图片或 PDF，仅追加本日志与 QA output 证据。

### XYY-20260908-05 — 最终 localhost 页面 QA（第 7–13 期）

Task ID: XYY-20260908-05

Result: PASS（仅最终冻结 localhost 预览的第 7–13 期，两种视口；不代表全 14 期浏览器复测或全书逐字源审。）

Tests performed:

- 使用 Playwright CLI 新会话 `luna-wp05-final-data`，通过 `/home/yj/.codex/skills/playwright/scripts/playwright_cli.sh` 实际访问 `http://localhost:4321/supply-chain-whitepapers/{7..13}/`，逐期检查 `1440×900`、`390×844`。
- 7–13 共 14 个视口均通过唯一 H1、title/description/self-canonical、TOC target、Header/Footer、PDF/返回入口；逐张滚动 lazy 图后加载计数 7/8/9/10/11/12/13 = 6/6、4/4、5/5、8/8、4/4、5/5、4/4；桌面宽 1425、手机宽 375，均无水平溢出。
- 每个视口 console error/warning、pageerror、HTTP≥400、request failure 均为 0。TOC target 均存在；实际点击 10 期 `#section-8`、13 期 `#section-12` 后等待平滑滚动稳定，hash 正确且 target top 约 112px，在 Header 下方。
- 重点正文实际确认：10 期“为了缓解炎热”与独立后续“618特辑”；11 期“吞噬”、行业最大异常工况数据库、CargoWare/eTower；12 期“卷服务质量”至“提升消费者购物体验”；13 期“林间小憩”、渲染后的“此刻没有 KPI”、 “奋斗蓄力”及“返程”。
- 目视检查真实 viewport 截图：7 两张独立招聘海报（桌面/手机，底部联系与地点行可见）；9 蓝色历史数据框与图注/note（`超50万m²`）；10 夏日与 618 桌面/手机正文；13 小憩与返程桌面/手机正文。13 return 两张已用精确 `h3` 定位及 instant scroll 重截并确认标题与段落可见（target top 约 110px）。

Regression coverage: 仅覆盖本次页面 Scope 的 7–13 两视口、metadata、TOC anchors/click、Header/Footer、PDF/返回、lazy 图、overflow、console/runtime/network 基础检查及 7/9/10/13 重点视觉证据；未新增 E2E spec、未重跑全 14 浏览器、源 PDF 逐字审、build、PM2/CMS/DB/线上。

Evidence: [page-qa-final-report.txt](../output/playwright/whitepaper05-final-source/page-qa-final-report.txt)；截图位于 `output/playwright/whitepaper05-final-source/`，含 `issue-7-*viewport.png`、`issue-9-*context-viewport.png`、`issue-10-*viewport.png`、`issue-13-*viewport.png`。

Remaining risks: 结果仅证明本机 `localhost:4321` 冻结预览；未证明部署/线上运行。第 3–5 期仍是明确部分恢复并保留 manual-review 边界；8/11/12 按合同仅做 DOM/滚动回归，未增加重点截图。

Handoff: 返回 Sol；本轮未修改实现、测试、JSON、图片或 PDF，未进行外部写入。

### XYY-20260909-01 — 发布候选独立门禁

Task ID: XYY-20260909-01

Result: FAIL（候选发布被格式与生产依赖审计门禁阻断；`verify:release` 本身 EXIT0）。

Expected: 候选 `npm ci`、`format:check`、`npm audit --omit=dev`、`verify:release` 均实际 EXIT0，且候选源码/index 不变。

Actual: 候选 `/tmp/xyy-release-20260909-VEEy4m/candidate` 的 `npm ci` EXIT0；`format:check` EXIT1，唯一警告为 `scripts/whitepapers/ocr/catalog.issues-1-13.json`；`npm audit --omit=dev` EXIT1，4 项漏洞（1 critical/3 high，Astro、js-yaml、sharp、svgo）。`verify:release` EXIT0：Astro 399 files/0 diagnostics、Vitest 58 files/444 tests、E2E 39 passed/7 skipped（1 worker）、formal 4 passed、build complete。

Reproduction: 在候选目录依次运行合同指定 `npm ci`、`CI=1 ... npm run format:check`、`npm audit --omit=dev`、`CI=1 ... npm run verify:release`；未运行修复命令。

Evidence: [release-gate-summary.md](../output/xyy-release-20260909-01/release-gate-summary.md)；末次 `git write-tree` 为 `728002ddf5f2da17c0647b9823f5eb0637959964`，工作树相对 index clean。

Likely affected area: `scripts/whitepapers/ocr/catalog.issues-1-13.json` 格式；候选 `package-lock.json`/生产依赖版本对应的 Astro、js-yaml、sharp、svgo 安全门禁。

Severity: HIGH（发布门禁阻断；未发现应用测试、类型、E2E、formal 或构建失败）。

Handoff: 返回 Sol；未修改候选源码/index，未推送、SSH、部署或访问 CMS/数据库/正式站。

### XYY-20260909-01 — 发布候选依赖返工 Re-test

Task ID: XYY-20260909-01

Result: FAIL（格式与生产 audit 已修复通过，但 `verify:release` 的 E2E webServer 启动失败）。

Expected: 候选 `npm ci`、`format:check`、`npm audit --omit=dev`、指定 `npm ls` 与完整 `verify:release` 均 EXIT0，且 tree 不变。

Actual: candidate `/tmp/xyy-release-20260909-VEEy4m/candidate` 中 `npm ci` EXIT0（785 packages/3m）、`format:check` EXIT0、`npm audit --omit=dev` EXIT0（0 vulnerabilities）、`npm ls astro sharp js-yaml svgo --omit=dev --all` EXIT0（Astro 7.2.8、sharp 0.35.4、js-yaml 4.3.2、svgo 4.1.0）。`verify:release` EXIT1：其 `verify` 子流程 Astro 399 files/0 diagnostics、Vitest 58 files/444 tests、build 均通过；E2E webServer 因 `@astrojs/internal-helpers/path` 缺少 `stripRequestBase` export 启动失败，E2E/formal 未执行。

Reproduction: 在 candidate 依次执行上述合同命令；未执行依赖修复或其他写入。

Evidence: [release-gate-retest-summary.md](../output/xyy-release-20260909-01/release-gate-retest-summary.md)；末次 `git write-tree` 为 `039ac8c0fe314a49d1ba50699b7b18775f92814e`，`git diff --quiet` EXIT0。

Likely affected area: 发布候选的 `@astrojs/node` 与 `@astrojs/internal-helpers` 运行时依赖解析/锁定版本兼容性。

Severity: HIGH（E2E webServer 无法启动，发布门禁阻断）。

Handoff: 返回 Sol；未修改 candidate 源码/index，未推送、SSH、部署或访问 CMS/数据库/正式站。

### XYY-20260913-02 — 八项仓配视频入口独立浏览器验证

Task ID: XYY-20260913-02

Result: PASS（Luna 浏览器验证范围）

Tests performed:

- 独立 Playwright CLI 会话 `luna-xyy-20260913-02` 在本地 `127.0.0.1:4322/product` 完成 1440×900 桌面与 390×844 移动采样；会话已关闭。桌面实际 DOM 为 8 个视频区域、1 个 H1 + 7 个 H2、8 个唯一 source，`scrollWidth=clientWidth=1440`；移动端同样为 8 段、1 H1 + 7 H2，`scrollWidth=clientWidth=390`。
- 八段逐段采样确认标题/说明/链接均在视频边界内，视频填满段区域；固定 Header 与胶囊均以二维矩形相交检查，文字的 `top/bottom` 已按各自 slide.top 归一化，固定导航仍使用视口坐标，桌面/移动均无 Header 或胶囊遮挡。段间最大空隙为 0，copy/video 无背景遮罩、滤镜或文字阴影；说明 computed color 为纯白且 weight=600，链接 computed color 为 `rgb(232, 93, 38)`。
- 桌面首屏与第 8 屏截图在视频正常播放期间保存；初始计数为 `01 / 08`，连续点击下一段到 `08 / 08` 后下一段 disabled、上一段 enabled，再点击上一段回到 `07 / 08`。第 8 段实测 `paused=false`、`muted=true`、`controls=false`、`loop=true`、`autoplay=true`；补采的移动第八屏同样为 `08 / 08`、下一段 disabled、上一段 enabled，视频 `paused=false`、`muted=true`、`controls=false`、`loop=true`，点击上一段回到 `07 / 08`。
- 桌面依次滚入并点击 8 个入口，实际目的路径逐一等于 `/xiefu-yuncang`、`/tuihuo-zhijian`、`/houzheng-xiufu`、`/kuajing-yuncang`、`/huanan-xiefu-yuncang`、`/huadong-xiefu-yuncang`、`/zhibo-cangpei`、`/b2b-mendian-cangpei`。移动菜单打开后可见 7 个链接，仓配入口 href 为 `/product` 且带 active class；程序触发的 touch pointer + scroll 响应后计数推进到 `02 / 08`。两视口 console warning/error 与 pageerror 均为 0。

Regression coverage: 本轮覆盖 `/product` 八段 DOM/文字边界/遮罩/固定 Header 与胶囊避让、无横溢出与段间白隙、自动静音循环无 controls、桌面首尾按钮、8 个详情入口实际导航、390px 移动菜单与触摸推进；未修改应用实现或测试源码，未执行 E2E、ffprobe、hash、SSR 或 build/fullverify（由 Sol 另行安排）。

Evidence: [luna-browser-desktop-result.json](../output/playwright/xyy-20260913-02/luna-browser-desktop-result.json)、[luna-browser-mobile-result.json](../output/playwright/xyy-20260913-02/luna-browser-mobile-result.json)、[luna-mobile-eighth-result.json](../output/playwright/xyy-20260913-02/luna-mobile-eighth-result.json)、[luna-desktop-first-final.png](../output/playwright/xyy-20260913-02/luna-desktop-first-final.png)、[luna-desktop-last-final.png](../output/playwright/xyy-20260913-02/luna-desktop-last-final.png)、[luna-mobile-first-final.png](../output/playwright/xyy-20260913-02/luna-mobile-first-final.png)、[luna-mobile-eighth-final.png](../output/playwright/xyy-20260913-02/luna-mobile-eighth-final.png)。JSON 顶层均为 `{samples, diagnostics}` 对象。

Remaining risks: 当前证据仅覆盖本地 4322 开发预览与 Chromium 视口模拟；移动推进的 touch pointer + scroll 为页面内程序事件响应，真实 iOS/Android 手势尚未覆盖。指定 E2E、媒体 ffprobe/完整解码、1145 项保护 hash 与 SSR 初始回读不在本轮执行范围。

Handoff: 返回 Sol；未修改应用/测试源码、未提交推送部署、未操作 CMS/数据库/生产环境。

### XYY-20260910-02 — 核心服务九项入口与导航下拉移除

Task ID: XYY-20260910-02

Result: PASS

Tests performed:

- 按合同执行 `PLAYWRIGHT_PORT=4322 env -u CI npx playwright test tests/e2e/home-product.spec.ts tests/e2e/product-motion.spec.ts -g 'product page|product navigation'`：`10 passed`（17.5s）。
- 独立 headless 会话 `luna-product-nav2` 在 1440×900 与 390×844 实测九项标题、href 与 `src/data/navigation.ts` 原顺序完全一致；桌面 3×3、手机单列九项，needs 2×3、care 桌面 4×1/手机 2×2、process 桌面 3×2/手机 2×3，四占位、单 H1、无横向溢出且编辑区边框均为 0。完成态截图：[luna-core-1440-final.png](../output/playwright/xyy-20260910-02/luna-core-1440-final.png)、[luna-core-390-final.png](../output/playwright/xyy-20260910-02/luna-core-390-final.png)。
- 桌面导航无箭头、`aria-haspopup` 与 popover；手机展开仅 7 个主项，Escape 回焦菜单按钮，点击仓配服务关闭菜单并停留 `/product`；首末入口真实鼠标点击分别到 `/xiefu-yuncang` 与 `/b2b-mendian-cangpei`，证据见 [luna-click-details-final.json](../output/playwright/xyy-20260910-02/luna-click-details-final.json)。九详情 GET 均为 200、详情 H1 精确 DOM 计数均为 1，见 [luna-product-nav-result.json](../output/playwright/xyy-20260910-02/luna-product-nav-result.json)。
- Hero CTA 后 Tab 连续 10 项在两端均按九项服务 href 再到首个 needs 链接；每项 computed `opacity: 1`、`visibility: visible`、清晰 focus ring，见 [luna-tab-order.json](../output/playwright/xyy-20260910-02/luna-tab-order.json)。正常滚动等待动画完成后九项均可读且再次进入不重隐藏；`#service-process` 深链两端可见可读，`#foundation` 1440 端 top 369px、header bottom 62px，未被遮挡，见 [luna-deeplink.json](../output/playwright/xyy-20260910-02/luna-deeplink.json)、[luna-normal-complete.json](../output/playwright/xyy-20260910-02/luna-normal-complete.json)、[luna-foundation-anchor.json](../output/playwright/xyy-20260910-02/luna-foundation-anchor.json)。
- reduced-motion 与 no-JS 两端九项均可读、无隐藏项、无横溢；`protected.json` 617/617 SHA-256 一致。当前 SSR 的 `#product-care`、`#service-process`、`#assurance` 与 `before.html` 选定边界相同，见 [luna-ssr-boundary.json](../output/playwright/xyy-20260910-02/luna-ssr-boundary.json)。

Regression coverage: 覆盖本轮九入口数据、桌面/手机导航结构、网格与溢出、首末真实跳转、九详情可达性、键盘顺序与 focus、正常滚动、reduced-motion、no-JS 及服务区以下 SSR 边界；未运行无关套件、build 或 full verify。

Remaining risks: 仅在本地 4322 预览与指定 10 项 E2E 验证，未执行构建门禁或目标环境部署验证；旧初始动画截图及旧脚本的宽泛 `h1`/popover 子串计数未作为结论依据。

Handoff: 返回 Sol；仅补写本日志与 `output/playwright/xyy-20260910-02/` 证据，未修改应用源码、测试、依赖、CMS、数据库或外部环境。

### XYY-20260910-01 — 编辑区无框分组独立复测

Task ID: XYY-20260910-01

Result: PASS

Tests performed:

- 使用独立 headless Playwright CLI 会话 `luna-borderless`，仅在 1440×900 与 390×844 各检查一次 `/product`。两端 `series-list/series articles`、needs links、`care-list/articles`、process `ol/li` 的 computed 四边 `border-width` 全部为 `0px`，编辑区视觉分组未出现表格边线。
- 当前网格保持：1440 为核心服务 3×1、needs 2×3、care 4×1、process 3×2；390 为核心服务 1×3、needs 2×3、care 2×2、process 2×3。两端四个 `data-image-placeholder`、单一 H1、编辑区 0 个 `img`、编辑区 ID 唯一且无横向溢出；1440 流程右侧占位图 right 与 1360px 容器 right 对齐。
- `protected.json` 的 96 项源码 SHA-256 全部匹配。对照 borderless `baseline`，CSS 差异仅为约定的 border 声明与无效重置删除，padding、gap、字号、grid、尺寸保持。

Regression coverage: 本次限定覆盖 LOW 纯装饰增量的两份 editorial CSS、1440/390 分组边框与当前网格、四占位、H1、编辑区图片及横向溢出；未重跑单测、E2E、typecheck、build、全量 verify、服务路由或外部写入，按本次合同排除项执行。

Evidence: [luna-borderless-result.json](../output/playwright/xyy-20260910-01-borderless/luna-borderless-result.json)、[css-diff.txt](../output/playwright/xyy-20260910-01-borderless/css-diff.txt)、[luna-1440.png](../output/playwright/xyy-20260910-01-borderless/luna-1440.png)、[luna-390.png](../output/playwright/xyy-20260910-01-borderless/luna-390.png)。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 开发预览；保留的 `#assurance` 及其后区域不在本次 LOW 增量范围内，未重复验证。无本次页面 FAIL 或环境阻塞。

Handoff: 返回 Sol；未修改应用实现、既有测试、依赖、配置、CMS、数据库或外部环境。

### XYY-20260910-01 — 编辑区统一滚动动效独立验证

Task ID: XYY-20260910-01

Result: FAIL

Expected: `/product` 编辑区新动效在 1440×900 与 390×844 正常模式下按滚动进入可见，reduced-motion 与无 JS 下所有新区域保持可见；从 Hero 继续键盘 Tab 时服务与 needs 链接应保持可到达，深链接 `#service-process` 与重复进出不应留下永久隐藏内容。

Actual: 当前版本发现键盘可访问性阻断：正常页面 Hero 动效完成后，将焦点置于 Hero 咨询链接并继续 Tab，`#foundation` 仍为 `visibility:hidden` / `opacity:0`，焦点直接跳到 Footer logo，服务与 needs 链接被键盘顺序跳过。该 FAIL 发生在本轮新编辑区动效初始化与 Tab 顺序交界处；不得以滚动后动画可见替代键盘可达性。

Reproduction:

1. 在当前冻结版本以独立浏览器打开 `http://127.0.0.1:4322/product`，视口 1440×900 或 390×844，等待 Hero 动效完成。
2. 将焦点置于 Hero 的 `/contact` 咨询链接，按一次 `Tab`。
3. 观察焦点跳过仍处于 `visibility:hidden` / `opacity:0` 的 `#foundation` 及其后服务/needs 链接，落到 Footer logo。

Evidence: Sol 独立键盘回归已记录上述当前版本 FAIL；本次 Luna 动效行为证据 [luna-motion-result.json](../output/playwright/xyy-20260910-01-motion/luna-motion-result.json) 与 [luna-process-1440-middle.png](../output/playwright/xyy-20260910-01-motion/luna-process-1440-middle.png)、[luna-process-1440-end.png](../output/playwright/xyy-20260910-01-motion/luna-process-1440-end.png)、[luna-process-390-middle.png](../output/playwright/xyy-20260910-01-motion/luna-process-390-middle.png)、[luna-process-390-end.png](../output/playwright/xyy-20260910-01-motion/luna-process-390-end.png)；CSS/组件/脚本基线与 `protected.json` 位于同一目录。

Likely affected area: `src/scripts/product-page.ts` 的编辑区 `data-reveal="copy"` 目标初始化调用 `revealCopyOnScroll`，其 `autoAlpha: 0` 同时设置 `visibility:hidden`，使尚未滚入视口的编辑区链接从键盘 Tab 顺序消失。

Severity: MEDIUM（编辑区可视滚动动效可运行，但正常键盘用户无法连续到达首个服务分组及后续新链接；需返工后再进行本 Task 独立复测）。

Handoff: 返回 Sol；已停止当前版本后续扩大验证，未修改应用实现、测试、依赖、配置、CMS、数据库或外部环境。

### XYY-20260910-01 — 编辑区动效键盘可访问性返工独立复测

Task ID: XYY-20260910-01

Result: PASS

Tests performed:

- 使用独立 headless Playwright CLI 会话 `luna-motion-retest`，仅在 1440×900 与 390×844 验证正常、reduced-motion、无 JS 三种模式。正常模式初态的实际动画目标保持 `opacity: 0` 但 `visibility: visible`；滚动到流程区后记录中间态 opacity 0.4689/0.4598、可见且仍有 transform/blur，结束态三类目标均 opacity 1、visibility visible、无残留 inline style。深链接 `#service-process` 两端结束态可见，重复回到顶部再进入不重新隐藏。
- 正常模式从 Hero `/contact` CTA 连续按 Tab，1440/390 均依次到达 `/xiefu-yuncang`、`/tuihuo-zhijian`、`/houzheng-xiufu` 和首个 needs `/xiefu-yuncang`；每个目标 opacity/visibility 为 1，绿色 3px focus ring 可见。
- reduced-motion 两端所有新 reveal 目标均无 opacity 0 或 visibility hidden；无 JS 两端 `#service-process` 深链接保持 10 个编辑区链接可用，所有新目标无隐藏状态。正常/reduced/no-JS 结果均 `scrollWidth === clientWidth`；390 的 `#foundation` 深链接 targetTop=111.94px，高于导航 bottom=62px，最终可读。
- 4 个空占位与单一 H1 在正常/reduced/no-JS 路径保持；fresh SSR 选定 Header、`#assurance`、CTA 边界（去除运行时 style）与 `before.html` 相同。`protected.json` 92 项源码 SHA-256 全部匹配。

Regression coverage: 覆盖本次 editorial.css focus visibility 修复、正常滚动初态/中间态/结束态、Hero CTA 键盘顺序、深链接与重复进入、1440/390 reduced-motion、无 JS、占位/H1/溢出及底部 SSR 边界；未重复 motion suite、typecheck、build、verify、无关路由或外部写入。

Evidence: [luna-motion-retest-result.json](../output/playwright/xyy-20260910-01-motion/luna-motion-retest-result.json)、[luna-foundation-anchor.json](../output/playwright/xyy-20260910-01-motion/luna-foundation-anchor.json)、[luna-retest-process-1440-middle.png](../output/playwright/xyy-20260910-01-motion/luna-retest-process-1440-middle.png)、[luna-retest-process-1440-end.png](../output/playwright/xyy-20260910-01-motion/luna-retest-process-1440-end.png)、[luna-retest-process-390-middle.png](../output/playwright/xyy-20260910-01-motion/luna-retest-process-390-middle.png)、[luna-retest-process-390-end.png](../output/playwright/xyy-20260910-01-motion/luna-retest-process-390-end.png)。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 开发预览，未覆盖构建产物或部署环境；本次保留共享 helper、底部 assurance/CTA 及其他页面边界，未扩大检查。

Handoff: 返回 Sol；未修改应用实现、测试、依赖、配置、CMS、数据库或外部环境。

### XYY-20260910-01 — 编辑区布局独立复测

Task ID: XYY-20260910-01

Result: PASS

Tests performed:

- 使用独立 Playwright CLI 会话 `luna-layout-review` 在 `http://127.0.0.1:4322/product` 实测 1366、1440、1846、360、390、768、1024 七个视口；七端 `scrollWidth === clientWidth`，无横向溢出。桌面编辑区高度为 2908.83–2990.86px（1440 为 2969.14px），按内容自然布局；Hero 四个标题 span 各为单一 client rect，无额外折行。
- 几何矩阵通过：桌面服务卡为 3 列、业务问题为图左/右侧 2×3、商品处理为图文加 4 类、流程为左侧 3×2 加右图且右图 right 与容器一致；360/390 的业务问题为 2×3、商品处理为 2×2、流程为 2×3，分隔线与容器边界连续。四个 `data-image-placeholder` 均存在且无编辑区 `img`，页面仅 1 个 H1、无编辑区 tab/button，五个新 ID 均唯一。
- 390×844 与 1440×900 直接访问 `#foundation`、`#product-care`、`#service-process` 后，目标 top 为 111.52–112.45px，固定导航 bottom 为 62/70px，computed `scroll-margin-top` 为 112px，目标可见；六张锚点截图与 1440/390/768 整页截图已保存。
- 键盘 Tab 在 390/1440 均落到编辑区 `/contact` 链接，绿色 3px focus outline 可见；本次页面监听 console warning/error 与 pageerror 均为 0。`/xiefu-yuncang`、`/tuihuo-zhijian`、`/houzheng-xiufu`、`/contact` GET 均 HTTP 200。
- `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/home-product.spec.ts tests/e2e/product-motion.spec.ts --grep 'product page' --workers=2`：6 passed；`npx vitest run tests/unit/image-cache-contract.test.ts`：1 file / 8 tests passed。
- `protected-resume.json` 的 86 项源码 SHA-256 全部匹配，`unchanged.sha256` 的 data/两份测试 hash 全部 OK；fresh SSR 的 Header、`#assurance`、Conversion CTA 选定 DOM（去除运行时 reveal style）与 `resume-before.html` 相同。

Regression coverage: 覆盖本轮四个新 editorial CSS、四组件及 `/product` 新 import 的七视口自然高度、统一容器、标题折行、四占位、服务/问题/商品/流程网格、移动端分隔线、锚点偏移、键盘焦点、console、服务与咨询路由；同时回归 assurance/CTA DOM 保留、编辑区无图片及既有定向 E2E/unit。未提交表单，未访问或写入 CMS/数据库/生产环境，未运行 build、`npm run verify` 或无关全量套件（按本轮合同限制）。

Evidence: [luna-layout-matrix.json](../output/playwright/xyy-20260910-01-layout/luna-layout-matrix.json)、[luna-bounds.json](../output/playwright/xyy-20260910-01-layout/luna-bounds.json)、[luna-anchors.json](../output/playwright/xyy-20260910-01-layout/luna-anchors.json)、[luna-focus-console.json](../output/playwright/xyy-20260910-01-layout/luna-focus-console.json)、[luna-1440.png](../output/playwright/xyy-20260910-01-layout/luna-1440.png)、[luna-390.png](../output/playwright/xyy-20260910-01-layout/luna-390.png)、[luna-768.png](../output/playwright/xyy-20260910-01-layout/luna-768.png) 及六张锚点截图。

Remaining risks: 仅验证本地 4322 开发预览，未覆盖构建产物或部署环境；截图与矩阵证据位于 [xyy-20260910-01-layout](../output/playwright/xyy-20260910-01-layout/)，本轮无页面 FAIL 或环境阻塞。

Handoff: 返回 Sol；未修改应用实现、既有测试、依赖、配置、CMS、数据库或外部环境。

### XYY-20260910-01 — 分屏尺寸精修独立复测

Task ID: XYY-20260910-01

Result: PASS

Tests performed:

- 对照 `/tmp/xyy-20260910-01-sizing/` 三份 CSS 基线，实际差异仅为本轮约定的 Hero 字号、桌面五段 55rem flex 居中尺寸，以及 1024/760 响应式容器规则；`content.sha256` 与原 `protected.sha256` 均全通过。
- `document.fonts.ready` 后在 1366/1440/1846 测量：五个编辑段高度均 `880px`，`#assurance` 为 `880.64px`，最大差值 `0.64px`；各编辑容器与 `#assurance .warehouse-shell` 的 left/width 完全一致（1366: `40/1271`，1440: `40/1345`，1846: `235.5/1360`）。三端 `scrollWidth=clientWidth`，无越界/裁切；Hero 四个 span 均 `getClientRects().length=1`。
- 360/390/768/1024 测量确认各段 computed `min-height=0px`，高度按内容自然流式；四端 `scrollWidth=clientWidth`，无越界/裁切。390 与 1440 代表截图已保存。

Regression coverage: 本轮仅覆盖尺寸精修涉及的七个视口、五段分屏高度、assurance 尺寸/容器对齐、Hero 四行单行渲染、移动端自然高度、溢出/裁切及前轮锚点修复后的关键布局；assurance/CTA 与受保护源保持不变。未重复 unit/E2E/typecheck/build，未执行外部写入。

Evidence: [luna-size-matrix.txt](../output/playwright/xyy-20260910-01-sizing/luna-size-matrix.txt)、[luna-1440.png](../output/playwright/xyy-20260910-01-sizing/luna-1440.png)、[luna-390.png](../output/playwright/xyy-20260910-01-sizing/luna-390.png)。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 开发预览，未运行构建或部署环境验证；本轮未扩展无关路由审计。

Handoff: 返回 Sol；独立浏览器会话 `xyy-product-luna` 已关闭，未修改实现、测试、依赖、配置、CMS、数据库或外部环境。

### XYY-20260910-01 — 仓配服务编辑式首屏独立验证

Task ID: XYY-20260910-01

Result: FAIL

Expected: `/product` 上半页按 Hero → 三类核心服务 → 六类业务问题 → 四类商品处理 → 六步交付顺序呈现；关键新区域 hash 锚点进入视口时不被固定导航遮挡；四个空白图片区、单一 H1、无编辑区图片、链接可用、键盘 focus 可见，并在 360/390/430/1366/1440 视口无横向溢出。`#assurance` 及后续内容、顶部导航保持基线一致。

Actual: 五段顺序、四占位、单 H1、编辑区 0 个 `img`、无重复 ID、0 个 role=tab/编辑区按钮、五视口横向溢出检查均通过；编辑区四个直达链接及 `/contact` 均返回 HTTP 200，目录链接 focus outline 为绿色 3px 且可见，控制台 Error 为 0。直接访问 `#foundation`、`#returns`、`#service-directory`、`#product-care`、`#service-process` 并等待平滑滚动完成后，目标 top 约 `0px`，固定导航底部为 `62px`，目标被导航覆盖；这些新 ID 的 computed `scroll-margin-top` 为 `0px`。原有 `#assurance` 仍为 `112px` 偏移并未复现遮挡。

Reproduction:

1. 使用独立 Playwright 会话 `xyy-product-luna` 打开 `http://127.0.0.1:4322/product`，在 390×844 依次访问上述 hash，等待 1.6 秒。
2. `page.evaluate` 记录目标与 `.site-header` 的 bounding rect：例如 `#foundation targetTop=0.39, headerBottom=62, scrollMargin=0px`；`#service-directory targetTop=0.34`；`#product-care` / `#service-process` 目标 top 约 `0`。
3. 查看锚点截图确认 `#foundation` 页面顶部的 `01/基础仓配` 位于固定导航下方并被遮住。

Evidence:

- [luna-anchor-foundation-390.png](../output/playwright/xyy-20260910-01/luna-anchor-foundation-390.png)；[luna-anchor-service-directory-390.png](../output/playwright/xyy-20260910-01/luna-anchor-service-directory-390.png)；[luna-anchor-assurance-390.png](../output/playwright/xyy-20260910-01/luna-anchor-assurance-390.png)。
- [luna-desktop-1366.png](../output/playwright/xyy-20260910-01/luna-desktop-1366.png)、[luna-desktop-1440.png](../output/playwright/xyy-20260910-01/luna-desktop-1440.png)、[luna-mobile-360.png](../output/playwright/xyy-20260910-01/luna-mobile-360.png)、[luna-mobile-390.png](../output/playwright/xyy-20260910-01/luna-mobile-390.png)、[luna-mobile-430.png](../output/playwright/xyy-20260910-01/luna-mobile-430.png)。
- `npx vitest run tests/unit/image-cache-contract.test.ts`: 1 file / 8 tests PASS；`PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/home-product.spec.ts -g 'product|motion'`: 12 passed；`sha256sum -c /tmp/xyy-20260910-01/protected.sha256`: 全部 OK；Playwright `console error`: 0 errors / 0 warnings。

Likely affected area: `src/styles/product/editorial*.css` 未为新 `#foundation`、`#returns`、`#service-directory`、`#product-care`、`#service-process` 锚点提供固定导航所需的 `scroll-margin-top`（原旧类名规则未覆盖新 ID）。

Severity: MEDIUM（直接 hash 导航的关键标题/内容会被固定导航遮挡；正常从页面顶部滚动的主流程未受影响）。

Handoff: 返回 Sol；未修改实现、测试、依赖、配置、CMS、数据库或外部环境。

### XYY-20260910-01 — 锚点偏移返工独立复测

Task ID: XYY-20260910-01

Result: PASS

Tests performed:

- 复核 Terra 返工交接：仅在 `src/styles/product/editorial-sections.css` 增加 `.product-editorial [id] { scroll-margin-top: 7rem; }`；本次未发现组件、文案、测试、原 product CSS 或全局样式的返工变更。
- 使用独立 Playwright 会话 `xyy-product-luna`，在 390×844 与 1440×900 直接访问 `#foundation`、`#returns`、`#service-series`、`#service-directory`、`#product-care`、`#service-process`。12 个锚点均 computed `scroll-margin-top=112px`，目标 top 约 111.6–112.5px；导航 bottom 为移动 62px、桌面 70px，均未覆盖目标且可见。
- 保障节仍唯一存在，`/product` 页面保留 CTA；五段编辑区顺序保持 Hero → 服务 → 问题 → 商品处理 → 交付。前轮已验证的 360/390/430/1366/1440 溢出、四占位、单 H1、无编辑区图片、链接 HTTP 200、键盘 focus 与定向测试继续有效。
- 返工后 Playwright `console error` 返回 0 errors / 0 warnings；`sha256sum -c /tmp/xyy-20260910-01/protected.sha256` 全部 OK。

Regression coverage: 本次覆盖返工涉及的六个新 hash 锚点双端直接进入与固定导航遮挡回归，并复核 assurance/CTA 保留；沿用同 Task 前轮 `image-cache` 1 file / 8 tests、`home-product` 12 passed、五视口布局、链接与 focus 证据。未运行无关全量套件、build、部署、CMS 或数据库操作。

Evidence: [luna-retest-foundation-390.png](../output/playwright/xyy-20260910-01/luna-retest-foundation-390.png)、[luna-retest-service-process-1440.png](../output/playwright/xyy-20260910-01/luna-retest-service-process-1440.png)；六锚点双端矩形与 computed style 为本次 Playwright run-code 原始结果。

Remaining risks: 本地 4322 开发预览验证通过；未执行 build 或目标环境部署验证，页面仍需由 Sol 按既定本地验收流程决定最终关闭。

Handoff: 返回 Sol；独立浏览器会话 `xyy-product-luna` 已关闭，未修改实现、测试、依赖、配置、CMS、数据库或外部环境。

### XYY-20260909-01 — staging 发布后独立只读 QA

Task ID: XYY-20260909-01

Result: PASS

Tests performed:

- staging HTTP QA 实际 EXIT0：14/14 期 HTML GET 通过（raw article 与本地 baseline、title/description、staging canonical、H1、TOC/PDF/返回入口、章节提示及通用历史声明断言）；14/14 PDF HEAD 返回 200、`application/pdf`、Content-Length 与本地匹配。Sol 独立证据另完成当前 Release 14/14 PDF SHA256 精确一致。
- 旧/无效路由 5/5 通过 Node `fetch(..., { redirect: 'manual' })`：无斜杠与 legacy 301/Location 正确，014/15 为 404；landing HTML CTA 15 个；`/version` 200 对应 gitSha `63deee1dfdd5c9a88e229e52f7f1e0d292de1581`、Release `20260909T112839Z-63deee1`、staging；`/healthz` 200 且 `cmsContent`/`contactStorage` 均 ok。
- 单一命名 headless Playwright session `luna-release-20260909-01`、单 page 串行执行 14→1 × `1440×900`/`390×844`，实际 EXIT0，28/28 视口通过：76/76 正文图解码、source JSON 计数匹配、figure/img 中心偏差最大 0px、无横向溢出；28/28 article 非 viewer、单 H1、来源日期、TOC target、Header/Footer、每期 2 个 PDF 与返回入口均通过；章节 review-note/#page/历史通用文案均为 0；3/4/5 各两视口保留且仅一个精确 partial notice，其余各 0；console/page errors、非 GET/HEAD 请求、跨源请求均 0。
- 已保存 14 期桌面/手机代表顶部截图；关闭了自建 Playwright session，未操作用户 Chrome。

Regression coverage: 仅本次 staging 发布后白皮书 14 期顶部/DOM/图像布局、发布元数据、入口路由、版本/健康与 PDF 可用性/完整性；未提交表单、未写 CMS/数据库、未执行生产操作或全站无关回归。

Evidence: [staging-http-qa.json](../output/xyy-release-20260909-01/staging-http-qa.json)、[playwright-ui-run.txt](../output/playwright/xyy-release-20260909-01/playwright-ui-run.txt)、[remote-pdf-sha256.json](../output/xyy-release-20260909-01/remote-pdf-sha256.json)、[issue14-desktop-top.png](../output/playwright/xyy-release-20260909-01/issue14-desktop-top.png)、[issue14-mobile-top.png](../output/playwright/xyy-release-20260909-01/issue14-mobile-top.png)。脚本位于同一 QA evidence 目录。

Remaining risks: 本轮未逐字复审 PDF、未滚动全书逐图做视觉截图；HTTP PDF hash 由 Sol 独立 SSH 只读证据闭合，Luna 本轮执行全 14 HEAD 大小/MIME 检查并保留已完成的代表性 full GET/hash 过程。

Handoff: 返回 Sol；未修改应用源码、测试、JSON、图片或 PDF，未推送/SSH 写入、CMS/数据库写入或生产操作。

### XYY-20260909-01 — 发布候选环境修复后 Re-test 3

Task ID: XYY-20260909-01

Result: PASS（当前 `58081a6103af3da2599a9e1f53003be00293a036` tree；native 依赖为 Sol 事后 hash 校验的环境修复）。

Tests performed:

- 当前 fresh-install candidate 的 `npm ci --prefer-offline` EXIT0；Sol 仅恢复上游已校验的 `cn-font-split` native 库，Luna 只读 hash 为 `db4690e3b9c4b04f6dfa5965792585c389914038f6a4c90fbe73baaf16bbf19c`，未改源码、lockfile、测试或 index。
- `format:check` EXIT0；`npm audit --omit=dev` EXIT0（0 vulnerabilities）；指定 `npm ls astro @astrojs/node @astrojs/internal-helpers sharp js-yaml svgo --omit=dev --all` EXIT0（Astro 7.2.8、adapter 11.1.4、helpers 0.10.4、sharp 0.35.4、js-yaml 4.3.2、svgo 4.1.0）。
- `CI=1 ... npm run verify:release` 实际 EXIT0：Astro 399 files/0 diagnostics、lint、维护性 558 files、assets 56 referenced + 103 deployment assets across 385 files、Vitest 58 files/444 tests、verify build 均通过；E2E 单 worker 39 passed/7 skipped；formal 4 passed；最终 build complete。

Regression coverage: 完整发布前 verify、单 worker E2E、formal、最终 build、格式/生产依赖 audit 与锁定版本核对；未执行 push、SSH、部署、CMS/数据库、生产写入或用户浏览器操作。

Evidence: [release-gate-retest-3-summary.md](../output/xyy-release-20260909-01/release-gate-retest-3-summary.md)；末次 `git write-tree` 为 `58081a6103af3da2599a9e1f53003be00293a036`，工作树相对 index clean。

Remaining risks: 该 PASS 依赖 fresh install 后的 hash 校验 native 库环境修复，不等同于上游 npm 包裸安装自动具备该库；发布后 staging 页面/版本/健康仍需按 Sol 的后续只读 QA 指令验证。未修改候选源码/index。

Handoff: 返回 Sol；当前候选完整发布前 gate PASS，可进入 Nova/Sol 发布闸门。

### XYY-20260909-01 — 发布候选依赖返工 Re-test 2

Task ID: XYY-20260909-01

Result: FAIL（格式与生产 audit/依赖版本均通过，但 fresh `npm ci --prefer-offline` 后 `verify:release` 在字体 native 依赖阶段失败）。

Expected: 候选 `npm ci`、格式检查、生产 audit、依赖核对与完整 `verify:release` 均 EXIT0，tree 不变。

Actual: candidate `/tmp/xyy-release-20260909-VEEy4m/candidate` 中 `npm ci --prefer-offline` EXIT0（783 packages/2m）、`format:check` EXIT0、`npm audit --omit=dev` EXIT0（0 vulnerabilities）、`npm ls astro @astrojs/node @astrojs/internal-helpers sharp js-yaml svgo --omit=dev --all` EXIT0（Astro 7.2.8、adapter 11.1.4、helpers 0.10.4、sharp 0.35.4、js-yaml 4.3.2、svgo 4.1.0）。`verify:release` EXIT1：Astro check 399 files/0 diagnostics、lint、维护性 558 files 均通过；`prepare:fonts` 因 `cn-font-split` 缺少 `node_modules/cn-font-split/dist/libffi-x86_64-unknown-linux-gnu.so` 报 `ERR_FFI`，assets、Vitest、E2E、formal、最终 build 未执行。

Reproduction: 在 candidate 依次执行上述合同命令；未执行补装、修复或其他写入。

Evidence: [release-gate-retest-2-summary.md](../output/xyy-release-20260909-01/release-gate-retest-2-summary.md)；末次 `git write-tree` 为 `58081a6103af3da2599a9e1f53003be00293a036`，`git diff --quiet` EXIT0。

Likely affected area: fresh npm install 后 `cn-font-split` 的平台 native shared library 打包/可用性。

Severity: HIGH（发布门禁阻断，不能以此前非同一安装状态的 E2E/formal PASS 替代）。

Handoff: 返回 Sol；未修改 candidate 源码/index，未推送、SSH、部署或访问 CMS/数据库/正式站。

### XYY-20260913-03 — 第九区静态能力与保障独立验证

Task ID: XYY-20260913-03

Result: PASS

Tests performed:

- 实际执行 `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/home-product.spec.ts tests/e2e/product-motion.spec.ts --grep 'product page|product video navigation' --workers=2`：8 项全部通过（Chromium 4、mobile 4，26.4s）。
- 独立 Playwright CLI 在 1440×900、1849×907、1024×768、390×844、360×844 检查 9 个分区、8 个视频、静态保障区 0 个 video、4 个指标值、5 个机制 SVG/原文、无水平溢出；HTML 与指定序列滚动宽度差均为 0，各尺寸序列内无额外可滚动元素。
- 1440×900 正常平滑滚动实测 `01 / 09 → 02 / 09`（offset 900）→ `08 / 09`（6300）→ `09 / 09`（7200，下一段 disabled）→ `08 / 09`（6300，下一段恢复）；390×844 直接到底为 `09 / 09`、下一段 disabled，最后机制项完全位于视口内。静态区标题、99.99%+、18:00、24:00前、全流程及五项机制均可达。
- 8 个视频逐一确认 `autoplay`、`loop`、`muted` 属性与 muted property、`playsinline`、`preload=auto`，均无 `controls`；静态区无视频。页面初始 SSR 胶囊为 `01 / 09`，`#assurance` 存在、未设置 `hidden` 且 computed display 为 `block`。
- assurance 顶部对当前可见文本执行 `.site-header` 与分区固定导航二维矩形相交检查，1440×900 与 390×844 均无相交；指标值/对应说明、机制图标/对应文字均在各自列且不相交。移动菜单 390×844 可打开，7 个链接可见，clientWidth 与 scrollWidth 均为 390。
- 已保存桌面第九区完整视口图、手机顶部/静态顶部/底部图；1146 项保护 SHA-256 最终核验 0 mismatch。

Regression coverage: 覆盖本次第九静态区与既有八视频回归、分区导航 01/09 与 08↔09、末尾禁用/回退、静态内容可达、视频媒体契约、减少动效既有 E2E、桌面/移动菜单、1440/1849/1024/390/360 溢出与几何、SSR 未隐藏证据及 1146 项保护 hash。未运行 build/fullverify/unit 或无关测试，未执行 CMS、数据库、部署、生产或外部写入。

Evidence: [luna-result.json](../output/playwright/xyy-20260913-03/luna-result.json)、[luna-hash-check.txt](../output/playwright/xyy-20260913-03/luna-hash-check.txt)、[luna-desktop-assurance-1440x900.png](../output/playwright/xyy-20260913-03/luna-desktop-assurance-1440x900.png)、[luna-mobile-top-390x844.png](../output/playwright/xyy-20260913-03/luna-mobile-top-390x844.png)、[luna-mobile-assurance-top-390x844.png](../output/playwright/xyy-20260913-03/luna-mobile-assurance-top-390x844.png)、[luna-mobile-bottom-390x844.png](../output/playwright/xyy-20260913-03/luna-mobile-bottom-390x844.png)。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 开发预览，未覆盖构建产物或部署环境；按合同未运行 `npm run verify`、build、无关单测或全量回归。无本次实现 FAIL 或环境阻塞。

Handoff: 返回 Sol；未修改应用实现、测试、媒体、依赖、配置、CMS、数据库或外部环境。

### XYY-20260913-07 — 八服务详情页独立 QA

Task ID: XYY-20260913-07

Result: PASS（返工后必需 Chromium E2E 门禁通过）

Expected: 合同指定的 `service-pages` 与 `service-motion` E2E 全部完成且无失败。

Actual: 初轮完整项目统计为 3 passed / 2 failed / 1 skipped；两个失败均为 `Test timeout of 30000ms exceeded`，对应 `shared service landing layout...` 与 `all service dropdown pages...`。Terra 仅将这两个多路由测试累计预算调整为 60 秒后，按合同复测 Chromium 2 passed（44.3s）、0 failed、0 skipped；应用未修改。初轮上下文见 `test-results/service-pages-shared-servi-1d181-enders-every-visual-variant-chromium/error-context.md` 和 `test-results/service-motion-all-service-0b3fe-e-same-prompt-scroll-reveal-chromium/error-context.md`。

Reproduction / retest: 初轮命令为 `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-pages.spec.ts tests/e2e/service-motion.spec.ts --grep 'shared service landing|all service dropdown|service motion remains' --workers=2`；复测命令为 `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-pages.spec.ts tests/e2e/service-motion.spec.ts --grep 'shared service landing|all service dropdown' --project=chromium --workers=2`。

Evidence / Tests performed:

- 独立 Playwright CLI 在 8 个 editorial 路由的 1440×900、390×844 检查通过：HTTP 200、1 H1、Hero 文案、各自 editorial variant、原 src/poster、视频 autoplay/loop/muted/playsinline/无 controls 且真实播放；signature、detail、features、FAQ、CTA 存在。
- 每页滚动查看特色要点并滚到底确认 FAQ/CTA 可达；特色文字非空、特色卡片无相交，页面横向溢出为 0。Hero 文案/视频及 `.site-header` 无相交。已保存各页 Hero/特色截图。
- 1024×768 鞋服与 360×844 B2B 稳态抽检通过；移动菜单开关（7 links）、reduced-motion、真实 noJS（H1/特色/FAQ/CTA 可读）通过。广州、云道 editorial=0；`/product` 保持 9 sections/8 videos。
- Directus 单测实际 `npx vitest run tests/unit/directus-content.test.ts tests/unit/directus-content-resilience.test.ts`：2 files / 6 tests passed。
- 复测原始 stdout 与 Playwright last-run 已保存：2 passed、0 failed、0 skipped；初轮 3 passed / 2 failed / 1 skipped 按统计纠正，skip 未计入通过。
- `current-content.json` 对 baseline 的 8 路由、11 类字段共 88 项比较为 0 mismatch；1125 项保护 hash 为 0 mismatch。Terra 已记录 Prettier/scoped ESLint/typecheck 409 files zero diagnostics/diff PASS。

Likely affected area: 初轮两项多路由 E2E 的 30 秒累计测试预算；60 秒测试预算复测通过，独立浏览器检查未复现页面结构、播放、内容或布局故障。

Severity: MEDIUM（初轮门禁因测试预算失败；测试范围内已由局部预算调整闭合，未发现应用缺陷）。

Regression coverage: 覆盖 8 editorial 路由 × 2 视口、Hero/视频/特色/FAQ/CTA、真实滚动、溢出与遮挡、1024/360 长标题、经典分支、`/product`、mobile menu、reduced-motion、noJS、CMS 内容语义对照与保护 hash。

Evidence: [luna-result.json](../output/playwright/xyy-20260913-07/luna-result.json)、[luna-test-summary.txt](../output/playwright/xyy-20260913-07/luna-test-summary.txt)、[luna-e2e-retest.stdout.txt](../output/playwright/xyy-20260913-07/luna-e2e-retest.stdout.txt)、[luna-e2e-retest.last-run.json](../output/playwright/xyy-20260913-07/luna-e2e-retest.last-run.json)、[xiefu desktop Hero](../output/playwright/xyy-20260913-07/luna-xiefu-yuncang-desktop-hero.png)、[xiefu mobile features](../output/playwright/xyy-20260913-07/luna-xiefu-yuncang-mobile-features.png)、[B2B steady mobile Hero](../output/playwright/xyy-20260913-07/luna-b2b-mendian-cangpei-mobile-hero-steady-360x844.png)、[representative unique screenshots](../output/playwright/xyy-20260913-07/luna-xiefu-yuncang-desktop-unique.png)。

Remaining risks: 初轮 30 秒累计预算问题已由 Terra 的局部 60 秒测试预算调整闭合；Luna 未修改测试或应用。验证仅限本地 `127.0.0.1:4322`，未运行 build/fullverify、提交、部署、CMS 或数据库操作。

Handoff: 返回 Sol；本次复测 PASS，Nova 门禁可继续只读复核。

### XYY-20260913-06 — 视频文案 text-shadow 独立验证

Task ID: XYY-20260913-06

Result: PASS

Tests performed:

- 独立 Playwright CLI 批量检查本地 `/product` 的 1440×900 与 390×844 首屏。9 个分区、8 个视频、静态 assurance 区 0 个 video；初始状态均为 `01 / 09`，滚动容器 `scrollTop=0`。
- 8 个文案块内共 48 个 h1/h2、p、li、a 的 computed `text-shadow` 均为 `rgba(0, 0, 0, 0.45) 0px 2px 6px`；白字为 `rgb(255, 255, 255)`，CTA 为 `rgb(232, 93, 38)`。静态 `#assurance` 文本 shadow 均为 `none`。
- 两端 `.product-video-sequence__copy` 背景均为透明、copy/video filter 均为 `none`；HTML、body、序列横向溢出均为 0，序列内只有 1 个滚动层，当前可见文案与 `.site-header`/分区导航均无二维矩形相交。两张首屏截图已保存。
- 对 task baseline 源文件核对仅增加合同指定单条 CSS 声明；1136 项保护 SHA-256 核验 `0 mismatch`。

Regression coverage: 覆盖本次 CSS 阴影继承至 8 屏文案元素、白字/橙 CTA、静态 assurance 隔离、背景/滤镜、首屏两端溢出与固定导航遮挡；按合同未运行 E2E、typecheck、unit、build 或 fullverify。

Evidence: [luna-result.json](../output/playwright/xyy-20260913-06/luna-result.json)、[luna-dom-check.txt](../output/playwright/xyy-20260913-06/luna-dom-check.txt)、[luna-hash-check.txt](../output/playwright/xyy-20260913-06/luna-hash-check.txt)、[luna-desktop-first-1440x900.png](../output/playwright/xyy-20260913-06/luna-desktop-first-1440x900.png)、[luna-mobile-first-390x844.png](../output/playwright/xyy-20260913-06/luna-mobile-first-390x844.png)。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 开发预览，未覆盖构建产物或部署环境；Terra 已完成局部 prettier/diff 检查。本次实现无 FAIL 或环境阻塞。

Handoff: 返回 Sol；未修改应用实现、测试、媒体、依赖、配置、CMS、数据库或外部环境。

### XYY-20260913-05 — 移动标题语义分行返工独立复测

Task ID: XYY-20260913-05

Result: PASS

Tests performed:

- 仅复测 390×844 与 360×640 八个视频屏。八个标题均为相邻 prefix/value 两个 span，prefix 保留首个中文逗号、≤600px 为 block 且 `white-space: nowrap`；批准标题完整，尤其 `鞋服云仓，`、`B2B门店仓配，` 与最长的 `直播电商仓配，` 均未拆分。value 按空间自然换行。
- 每屏正文、3 个要点与橙色 CTA 均完整位于 video/slide 和 viewport 内；固定 header/胶囊二维矩形无相交，HTML/序列横向溢出为 0，序列内无额外滚动层。8 个视频仍 autoplay/loop/muted/无 controls。
- `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/home-product.spec.ts --grep 'presents eight muted videos' --project=chromium --project=mobile --workers=2`：2 passed（Chromium/mobile）。
- 1133 项保护 SHA-256 最终核验 0 mismatch；保存返工后两张截图。

Regression coverage: 仅覆盖指定 390/360 标题分行返工、八屏文案/要点/CTA 屏内可见、导航遮挡、视频属性及指定 `home-product` Chromium/mobile 直接测试；保留本轮原 8/8 E2E 与全四视口矩阵证据，未重复 motion、全矩阵、unit、build 或 fullverify。

Evidence: [luna-result.json](../output/playwright/xyy-20260913-05/luna-result.json)、[luna-retest-hash-check.txt](../output/playwright/xyy-20260913-05/luna-retest-hash-check.txt)、[luna-retest-mobile-first-390x844.png](../output/playwright/xyy-20260913-05/luna-retest-mobile-first-390x844.png)、[luna-retest-mobile-eighth-360x640.png](../output/playwright/xyy-20260913-05/luna-retest-mobile-eighth-360x640.png)。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 开发预览，未覆盖构建产物/部署环境；Terra 已完成局部格式、ESLint、diff 与 SSR 文本拼接检查。本次返工项无剩余 FAIL 或环境阻塞。

Handoff: 返回 Sol；未修改应用实现、测试、媒体、依赖、配置、CMS、数据库或外部环境。

#### XYY-20260913-05 — 移动端标题视觉复测待返工

Task ID: XYY-20260913-05

Result: RETEST_REQUIRED（已由后续返工复测 PASS 关闭；保留为历史问题记录）

Expected: 390×844 首屏与 360×640 第 8 屏的批准标题按语义自然分行，标题保持可读且不产生生硬的词内断行。

Actual: Sol 复核本轮稳定截图发现 390 首屏“鞋服云仓，让多 / 渠道共用一盘货”、360 第 8 屏“B2B门店仓 / 配”出现不理想断行。逐屏文案、矩形、固定导航、溢出与底部可达性检查仍通过。

Reproduction: 使用证据目录中的 `luna-mobile-first-390x844.png` 与 `luna-mobile-eighth-360x640.png` 查看稳定首屏/第 8 屏；仅需在 Terra 的 ≤600px 标题规则完成语义分行后复测这两个 viewport。

Evidence: [luna-mobile-first-390x844.png](../output/playwright/xyy-20260913-05/luna-mobile-first-390x844.png)、[luna-mobile-eighth-360x640.png](../output/playwright/xyy-20260913-05/luna-mobile-eighth-360x640.png)、[luna-result.json](../output/playwright/xyy-20260913-05/luna-result.json)。

Likely affected area: `src/styles/product/video-sequence.css` 的 `max-width: 600px` 标题换行/宽度规则。

Severity: LOW（移动标题语义断行影响阅读品质；功能、文案完整性、导航与媒体契约未受影响）。

Handoff: 返回 Sol → Terra；后续返工复测已完成并 PASS，本段仅保留历史问题记录。

### XYY-20260913-05 — 八视频服务文案独立验证

Task ID: XYY-20260913-05

Result: PASS

Tests performed:

- 实际执行 `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/home-product.spec.ts tests/e2e/product-motion.spec.ts --grep 'product page|product video navigation' --workers=2`：8 项完成，`test-results/.last-run.json` 为 `status: passed` 且 `failedTests: []`（Chromium/mobile 各 4）。
- 独立 Playwright CLI 在 1440×900、390×844、360×640、844×390 逐屏核对批准稿 8 个标题、8 个正文和 24 个要点，全部逐字匹配；8 个原始 id/href/src 映射保持。1 个 H1、8 个 H2、9 个分区、8 个视频和第九区静态内容保持。
- 四视口逐屏确认 copy 完整位于对应 video/slide 与 viewport 内，无固定 header/胶囊矩形相交；HTML/序列横向溢出均为 0，序列内只有指定滚动容器。白字居中、橙色 CTA、copy 背景透明、filter/text-shadow/box-shadow 均为 none，视频 filter 为 none。
- 四端滚到底均准确为 `09 / 09`，`scrollTop === maxScroll`，第 5 个机制完整可见；视频逐项保留 autoplay/loop/muted/playsinline、无 controls。已保存 1440 首屏与第 8 屏、390 首屏、360×640 第 8 屏稳定截图。
- 对四文件基线与批准文案做独立比对；1133 项保护 SHA-256 最终核验 0 mismatch。

Regression coverage: 覆盖八屏批准标题/正文/三要点、原媒体与详情映射、H1/H2/九区结构、四视口 copy 视觉几何与导航遮挡、溢出/滚动层、CTA 样式、视频属性及第九区底部可达性。按合同未新增或运行 unit、typecheck、build、fullverify 或详情页全套回归。

Evidence: [luna-result.json](../output/playwright/xyy-20260913-05/luna-result.json)、[luna-hash-check.txt](../output/playwright/xyy-20260913-05/luna-hash-check.txt)、[luna-desktop-first-1440x900.png](../output/playwright/xyy-20260913-05/luna-desktop-first-1440x900.png)、[luna-desktop-eighth-1440x900.png](../output/playwright/xyy-20260913-05/luna-desktop-eighth-1440x900.png)、[luna-mobile-first-390x844.png](../output/playwright/xyy-20260913-05/luna-mobile-first-390x844.png)、[luna-mobile-eighth-360x640.png](../output/playwright/xyy-20260913-05/luna-mobile-eighth-360x640.png)。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 开发预览，未覆盖构建产物或部署环境；Terra 已完成局部格式/lint/typecheck/diff 检查，本轮按合同未重复。无本次实现 FAIL 或环境阻塞。

Handoff: 返回 Sol；未修改应用实现、测试、媒体、依赖、配置、CMS、数据库或外部环境。

### XYY-20260913-04 — 第九区标题排版独立验证

Task ID: XYY-20260913-04

Result: PASS

Tests performed:

- 使用独立 Playwright CLI 会话在 1440×900、1024×768、390×844、360×844 验证 `/product`。四端 HTML/序列横向溢出均为 0；9 个分区、8 个视频、静态 assurance 区 0 个 video、4 个指标与 5 个机制 SVG 均保持。
- 英文 `CAPABILITY & ASSURANCE` 不存在；H2 与两段中文说明逐字完整。桌面 header 子节点为 `H2 → DIV`，1440/1024 为约 2:1 两列；390/360 为单列且 H2 在说明之前。各视口 H2/说明矩形不相交，均在 header 内。
- assurance 顶部对 `.site-header` 与分区固定导航执行当前可见文本二维矩形检查，四视口均无相交。1024/360 到最大滚动位置均为 `09 / 09`，第 5 个机制项完整可见；390 顶部/底部截图状态均准确为 `09 / 09`。
- 已保存 1440 静态区、390 静态区顶部和底部截图。对比 baseline 源文件，ProductAssurance 仅 header 内部重排/英文删除，video-assurance.css 仅标题/说明局部规则变化；header 外 DOM 与其余内容保持。1135 项保护 SHA-256 核验 0 mismatch。

Regression coverage: 覆盖本轮 header 排序、桌面 2:1 列、<=1000px 单列顺序、中文文案/英文移除、固定导航遮挡、9 区/8 视频/静态机制保留、四视口溢出与滚动到底可达性。按合同未新增或运行 E2E、typecheck、build、fullverify、unit 或无关回归。

Evidence: [luna-result.json](../output/playwright/xyy-20260913-04/luna-result.json)、[luna-hash-check.txt](../output/playwright/xyy-20260913-04/luna-hash-check.txt)、[luna-desktop-assurance-1440x900.png](../output/playwright/xyy-20260913-04/luna-desktop-assurance-1440x900.png)、[luna-mobile-assurance-top-390x844.png](../output/playwright/xyy-20260913-04/luna-mobile-assurance-top-390x844.png)、[luna-mobile-bottom-390x844.png](../output/playwright/xyy-20260913-04/luna-mobile-bottom-390x844.png)。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 开发预览，未覆盖构建产物或部署环境；Terra 已完成局部 prettier/eslint/diff 检查，本轮未重复。无本次实现 FAIL 或环境阻塞。

Handoff: 返回 Sol；未修改应用实现、测试、媒体、依赖、配置、CMS、数据库或外部环境。

### XYY-20260913-08 — 鞋服云仓独立七区页面独立 QA

Task ID: XYY-20260913-08

Result: PASS

Tests performed:

- 实际执行 `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/footwear-page.spec.ts tests/e2e/service-pages.spec.ts tests/e2e/service-motion.spec.ts --grep 'footwear page|shared service landing|all service dropdown|service motion remains' --project=chromium --project=mobile --workers=2`：10 项中 9 passed、0 failed、1 skipped，耗时 58.4s。skip 是测试显式跳过 mobile 项目的 all-service dropdown 用例，未计入通过数。
- 实际执行三个指定 Vitest 文件：3 files passed、8 tests passed、0 failed。
- 独立 Playwright CLI 在 1440×900、1024×768、390×844、360×844 检查 `/xiefu-yuncang`：HTTP 200、7 区、1 H1、无旧整页模块、六组原 feature 标题/正文各一次、4 stats、5 FAQ、整页横溢出 0、固定导航和内容矩形相交 0。4 个视频（hero+3 履约阶段）均实际播放并保持 autoplay/loop/muted/playsinline、无 controls。
- 手机网络图确认来源组三项→库存中枢→出库组三项；组内 span 箭头 `display:none`，仅组间显示向下连接箭头。履约 tab 的 click、左右方向键、Home/End、`aria-selected`、panel hidden 与对应视频均通过；390px 稳定锚点为 `#footwear-fulfillment`，目标 top 0.36px 可见，outbound panel/video 可见且播放。
- reduced-motion 内容可读；实际 JavaScript disabled 页面中三阶段全部可读、5 个 FAQ 保持原生 details 展开。`/tuihuo-zhijian` editorial 与 `/guangzhou-xiefu-yuncang` classic spot check 均 HTTP 200、无 footwear 模块、无横溢出。11 路由语义对比 differences 为空。
- 1140 项保护 SHA-256 最终核验 0 mismatch；已保存稳定桌面/手机 hero、全页、履约区和网络区截图。

Regression coverage: 覆盖指定 footwear Chromium/mobile E2E、shared service landing、service motion/reduced motion、no-JS、FAQ、履约键盘/点击、hero 锚点、视频属性与实际播放、四视口布局溢出/遮挡、editorial/classic 回归 spot check、11 路由内容语义和 1140 保护 hash。按合同未重复 typecheck、build、fullverify 或扩大到全站截图矩阵。

Evidence: [luna-result.json](../output/playwright/xyy-20260913-08/luna-result.json)、[luna-e2e.stdout.txt](../output/playwright/xyy-20260913-08/luna-e2e.stdout.txt)、[luna-vitest.stdout.txt](../output/playwright/xyy-20260913-08/luna-vitest.stdout.txt)、[luna-browser-targeted.stdout.txt](../output/playwright/xyy-20260913-08/luna-browser-targeted.stdout.txt)、[luna-hash-check.txt](../output/playwright/xyy-20260913-08/luna-hash-check.txt)、[luna-footwear-1440x900-hero.png](../output/playwright/xyy-20260913-08/luna-footwear-1440x900-hero.png)、[luna-footwear-1440x900-full.png](../output/playwright/xyy-20260913-08/luna-footwear-1440x900-full.png)、[luna-footwear-390x844-hero.png](../output/playwright/xyy-20260913-08/luna-footwear-390x844-hero.png)、[luna-footwear-390x844-full.png](../output/playwright/xyy-20260913-08/luna-footwear-390x844-full.png)、[luna-footwear-390x844-fulfillment-steady.png](../output/playwright/xyy-20260913-08/luna-footwear-390x844-fulfillment-steady.png)、[luna-footwear-390x844-network-steady.png](../output/playwright/xyy-20260913-08/luna-footwear-390x844-network-steady.png)。
Independent semantic evidence: [luna-content-comparison.json](../output/playwright/xyy-20260913-08/luna-content-comparison.json) and [luna-content-comparison.stdout](../output/playwright/xyy-20260913-08/luna-content-comparison.stdout).

Remaining risks: 仅验证本地 `127.0.0.1:4322` 开发预览和 Chromium 模拟视口，未覆盖构建产物或部署环境；Terra 已提供 typecheck420 零诊断及 scoped format/lint/diff 证据，本轮按合同未重复。无本次实现 FAIL 或环境阻塞。

Handoff: 返回 Sol → Nova；未修改应用实现、测试、媒体、依赖、配置、CMS、数据库或外部环境。

### XYY-20260913-09 — 鞋服详情专用实拍视频独立媒体 QA

Task ID: XYY-20260913-09

Result: PASS

Tests performed:

- 四个详情 MP4 与同名 JPG 均 HTTP 200。四个 MP4 均为 1280×720、30fps、H.264、yuv420p、无音轨、faststart，ffmpeg 完整解码 exit 0。
- 独立复算 selected-media-plan.json 中指定目录的 5 个原片 SHA-256：5/5 match、0 mismatch。新四个 MP4 与 `/product` 的 8 个 MP4 SHA-256 均无碰撞，`/product` 源码未引用 `footwear-detail-20260913`。
- 独立 Playwright CLI 在 1440×900、390×844 检查 `/xiefu-yuncang`：四资源加载并映射到对应 poster/source，固有尺寸均为 1280×720；Hero 及每个履约 tab 选中后 currentTime 均增长，保持 autoplay/loop/muted/playsinline、无 controls；click、ArrowRight、Home、End 和对应 panel/source 状态通过；页面横向溢出为 0。
- 已查看新素材时间线及与既有服务帧的抽样对照，画面内容分别为分拣线全景、检收、拣货和打包出库，未见与对照帧相同画面。1157 项保护 hash 复算 0 mismatch。

Regression coverage: 覆盖四个新视频及封面 HTTP、编码元数据、完整解码、来源 5 原片 hash、`/product` 八视频引用与 hash 差异、鞋服页 1440/390 资源加载/播放/阶段切换/属性/尺寸/溢出，以及三份指定 Astro 相对基线的局部媒体 diff。未运行 08 E2E、unit、typecheck、build、fullverify，未执行 CMS、DB、部署或外盘写入。

Evidence: [luna-result.json](../output/playwright/xyy-20260913-09/luna-result.json)、[luna-media-verification.json](../output/playwright/xyy-20260913-09/luna-media-verification.json)、[luna-browser-verification.stdout](../output/playwright/xyy-20260913-09/luna-browser-verification.stdout)、[luna-stage-play.stdout](../output/playwright/xyy-20260913-09/luna-stage-play.stdout)、[luna-source-hash-check.txt](../output/playwright/xyy-20260913-09/luna-source-hash-check.txt)、[luna-product-media-check.json](../output/playwright/xyy-20260913-09/luna-product-media-check.json)、[luna-protected-hash-check.json](../output/playwright/xyy-20260913-09/luna-protected-hash-check.json)、[luna-footwear-1440x900-hero.png](../output/playwright/xyy-20260913-09/luna-footwear-1440x900-hero.png)、[luna-footwear-390x844-stage.png](../output/playwright/xyy-20260913-09/luna-footwear-390x844-stage.png)。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 预览和 Chromium 模拟视口，未覆盖构建产物或部署环境；未重跑全站回归。隐藏的未选中履约 panel 视频会暂停，已确认每个阶段选中后均真实播放。无本次实现 FAIL 或环境阻塞。

Handoff: 返回 Sol → Nova；未修改应用实现、测试、媒体、依赖、配置、CMS、数据库或外部环境。

### XYY-20260913-10 — 其余服务详情首屏实拍视频独立 QA

Task ID: XYY-20260913-10

Result: PASS

Tests performed:

- 运行限定 E2E：`PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-pages.spec.ts tests/e2e/service-motion.spec.ts --grep 'shared service landing layout renders every visual variant|all service dropdown pages share the same prompt scroll reveal' --project=chromium --project=mobile --workers=2`，4 项中 3 passed、0 failed、1 skipped（service-motion 的 all-service dropdown 用例显式跳过 mobile 项目），耗时 47.0s。
- 九个 MP4 与九个 JPG 均 HTTP 200。九个 MP4 均为 1280×720、30fps、H.264、yuv420p、无音轨、faststart，ffmpeg 完整解码 exit 0；九个 poster 均 1280×720。
- 独立 Playwright CLI 在九路由的 1440×900、390×844 共 18 次检查中，所有 source/poster 映射、currentTime 增长、paused=false、autoplay/loop/muted/playsinline、无 controls、固有尺寸、页面横向溢出和 Hero 标题/CTA 与 site header 遮挡检查通过。前七页保持 editorial 分栏，广州/云道保持 classic 背景式构图；共保存 18 张稳定首屏截图。
- 独立复算 selected-media-plan.json 的 9 个原片 SHA-256：9/9 match；1164 项保护 hash 与 23 项冻结 hash 均 0 mismatch。映射文件含 9 个且无缺失/意外 slug；product 未引用新目录及与八片 hash 无碰撞由 Nova review 阶段补足核验。新时间线代表帧与既有服务参考帧人工抽看未见相同镜头。

Regression coverage: 覆盖合同指定 service-pages/service-motion E2E、18 个媒体资源 HTTP/编码/解码、九原片 hash、1164 保护 hash、23 冻结 hash、九路由两视口实际播放/映射/尺寸/属性/溢出/遮挡、editorial/classic 分支；`/product` 媒体引用与 hash 由 Nova review 阶段补足核验。未运行 footwear/product E2E、unit、typecheck、build、fullverify，未执行 CMS、DB、部署或外部素材写入。

Evidence: [luna-result.json](../output/playwright/xyy-20260913-10/luna-result.json)、[luna-e2e.stdout.txt](../output/playwright/xyy-20260913-10/luna-e2e.stdout.txt)、[luna-media-verification.json](../output/playwright/xyy-20260913-10/luna-media-verification.json)、[luna-browser-verification.json](../output/playwright/xyy-20260913-10/luna-browser-verification.json)、[luna-browser-corrected.stdout](../output/playwright/xyy-20260913-10/luna-browser-corrected.stdout)、[luna-source-hash-check.json](../output/playwright/xyy-20260913-10/luna-source-hash-check.json)、[luna-protected-hash-check.json](../output/playwright/xyy-20260913-10/luna-protected-hash-check.json)、[luna-frozen-hash-check.json](../output/playwright/xyy-20260913-10/luna-frozen-hash-check.json)、[luna-mapping-check.json](../output/playwright/xyy-20260913-10/luna-mapping-check.json)、[nova-review.json](../output/playwright/xyy-20260913-10/nova-review.json)（product/footwear 媒体引用与 hash 为 Nova review 阶段补足证据）。18 张截图均位于同一证据目录，命名为 `luna-<slug>-1440x900.png` 与 `luna-<slug>-390x844.png`。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 预览和 Chromium 模拟视口，未覆盖构建产物或部署环境；按合同未扩大全站回归。首次浏览器脚本曾因 CTA 全局选择器产生误报，修正为 Hero 内 CTA 后 18/18 检查通过；无实现 FAIL 或环境阻塞。

Handoff: 返回 Sol → Nova；未修改应用实现、测试、媒体、依赖、配置、CMS、数据库或外部环境。

### XYY-20260913-11 — 详情 Hero 清洁实拍媒体定向复测

Task ID: XYY-20260913-11

Result: PASS

Tests performed:

- 复用本地 `127.0.0.1:4322`，先确认 `/product` HTTP 200；实际执行限定 E2E：`PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-pages.spec.ts --grep 'shared service landing layout renders every visual variant' --project=chromium --project=mobile --workers=2`，2 passed、0 failed、0 skipped，耗时 22.7s，原始输出见 `luna-e2e.stdout.txt`。
- 首轮8个未变媒体在 1440×900、390×844 的 16 项浏览器检查保持通过；华南、华东精剪后以带 cache-busting 查询的新 context 定向复测桌面/手机4项。四项均 HTTP 200、readyState 4、currentTime 增长、paused=false，autoplay/loop/muted/playsinline 均为 true、controls=false，固有尺寸 1280×720、source/poster 映射正确、页面横溢出 0、Hero 标题/CTA 与 `.site-header` 无相交。共 20 项浏览器检查通过。
- 华南/华东精剪后 4 个资源（MP4/JPG）HTTP 200；MP4 均 H.264、1280×720、30fps、yuv420p、无音轨、faststart，完整解码 exit 0；文件体积分别为 2,074,175 与 1,781,274 bytes，封面均 1280×720。最终媒体索引明确区分8片首轮未变证据与2片精剪后权威复测证据。
- 查看更新后的 `final-timeline-1.jpg`、`final-timeline-2.jpg`、`final-timeline-3.jpg` 及华南/华东精剪后桌面/手机截图：黑橙品牌工衣可辨、仓库/工位有序；原报告的红马甲路人和摇镜问题在两片最终片段中未复现。
- 最终复算 10 个来源 SHA-256：`luna-source-hash-check-final.json` 为 0 mismatch；1184 项保护 hash 与 23 项冻结 hash 分别为 `luna-protected-hash-check-final.json`、`luna-frozen-hash-check-final.json`，均 0 mismatch。product 八片及鞋服下方媒体由保护/冻结清单覆盖保持。

Regression coverage: 覆盖10路由首屏媒体映射、20项两视口播放/属性/固有尺寸/溢出/导航遮挡、20资源 HTTP/编码/解码、最终10来源 hash、1184保护 hash、23冻结 hash，以及精剪两片的最终视觉时间线。首轮8片证据在两片精剪前采集且其媒体未改动；两片已完成定向复测。按合同未重跑 motion、unit、typecheck、build、fullverify 或无关全站回归。

Evidence: [luna-result.json](../output/playwright/xyy-20260913-11/luna-result.json)、[luna-e2e.stdout.txt](../output/playwright/xyy-20260913-11/luna-e2e.stdout.txt)、[luna-media-verification-final.json](../output/playwright/xyy-20260913-11/luna-media-verification-final.json)、[luna-media-retest-huanan-huadong.json](../output/playwright/xyy-20260913-11/luna-media-retest-huanan-huadong.json)、[luna-browser-eight.json](../output/playwright/xyy-20260913-11/luna-browser-eight.json)、[luna-browser-retest-huanan-huadong.json](../output/playwright/xyy-20260913-11/luna-browser-retest-huanan-huadong.json)、[luna-source-hash-check-final.json](../output/playwright/xyy-20260913-11/luna-source-hash-check-final.json)、[luna-protected-hash-check-final.json](../output/playwright/xyy-20260913-11/luna-protected-hash-check-final.json)、[luna-frozen-hash-check-final.json](../output/playwright/xyy-20260913-11/luna-frozen-hash-check-final.json)、[final-timeline-1.jpg](../output/playwright/xyy-20260913-11/final-timeline-1.jpg)、[final-timeline-2.jpg](../output/playwright/xyy-20260913-11/final-timeline-2.jpg)、[final-timeline-3.jpg](../output/playwright/xyy-20260913-11/final-timeline-3.jpg)。20张两视口截图均位于同一证据目录，命名为 `luna-<slug>-1440x900.png`、`luna-<slug>-390x844.png`；精剪复测以 `luna-retest-<slug>-<viewport>.png` 命名。

Remaining risks: 仅验证本地 `127.0.0.1:4322` Chromium 模拟视口，未覆盖构建产物、真实设备或部署环境；未运行 build/fullverify/全站回归，符合本任务范围。首轮8片媒体探针发生在精剪前，最终索引已明确由8片未变首轮记录与华南/华东精剪后定向探针组成。无本次实现 FAIL 或环境阻塞。

Handoff: 返回 Sol 最终验收；未修改应用实现、测试、媒体、依赖、配置、CMS、数据库或外部环境。

### XYY-20260913-13 — 阶段A退货质检独立验证

Task ID: XYY-20260913-13

Result: FAIL

Expected: returns 分支在完整及合法部分 CMS 内容下，Hero 分级入口均指向存在目标，FAQ 区域的 `aria-labelledby` 均指向存在标题；其余内容、媒体、布局、回归与边界验收通过。

Actual: `ReturnInspectionHero.astro:25` 无条件输出 `href="#returns-grade-heading"`，而 `ReturnInspectionPage.astro:43` 仅在 `features.grade.length > 0` 时渲染 `ReturnGradeFlow`。改名 feature、仅 `contentDesc`、仅 stats 或仅 FAQ 的非空部分内容都会留下无目标死锚点。另 `ReturnInspectionFaq.astro:11` 无条件输出 `aria-labelledby="returns-faq-heading"`，但标题在 `faqs.length > 0` 时才渲染（14–20行），空 FAQ 且有其他内容时形成孤立 ARIA 引用。

Reproduction / Evidence: [luna-boundary-risk.json](../output/playwright/xyy-20260913-13/A/luna-boundary-risk.json) 记录四种部分内容和空 FAQ 的确定性条件、selector 与定位。完整内容实际 DOM 检查通过（`luna-returns-dom-check.json`），该结果不覆盖部分 CMS SSR。独立 helper 边界测试 2 passed，覆盖改名/未知/超长 feature 保留、部分字段可用与全空不可用；未写 CMS，未伪造真实 Directus 部分响应。

Tests performed:

- `service-redesign.spec.ts`：Chromium/mobile 4 passed、0 failed、0 skipped。
- 共享 `service-pages.spec.ts`：Chromium/mobile 2 passed；`service-motion.spec.ts` Chromium 1 passed。
- `service-redesign-content.test.ts`：2 passed；独立边界 helper 测试：2 passed。
- 独立 Playwright CLI 在 1440×900、1024×768、390×844、360×800 检查 Hero、视频实际播放、6 feature、4级、4 stats、5 FAQ、锚点、导航与横溢出，均通过；reduced-motion 与 FAQ 键盘操作通过。
- `/contact`、`/cases`、`/product`、`/houzheng-xiufu` HTTP 均 200；11 路由语义/SEO 对照通过（returns SEO unchanged，其余10路由正文/SEO unchanged）。
- 1197 项 protected hash 与17项阶段A frozen hash 均 0 mismatch。

Likely affected area: `src/components/service/redesign/ReturnInspectionHero.astro`、`ReturnInspectionPage.astro`、`ReturnInspectionFaq.astro` 的部分 CMS 条件渲染与锚点/无障碍引用。

Severity: Medium。完整内容主路径不复现，合法部分内容会出现功能死链与孤立 ARIA 引用，需定向修复后复测。

Regression coverage: 已覆盖指定 returns E2E（含 no-JS）、共享 service-pages/service-motion、四视口全页/核心区、媒体属性与播放、FAQ 键盘、reduced-motion、链接 HTTP、11路由语义/SEO、旧组件排除及 protected/frozen hash。四视口截图、12张证据图和原始 stdout 均在 `output/playwright/xyy-20260913-13/A/`。

Remaining risks: 本地 Chromium 模拟视口，未覆盖真实设备/部署环境；部分/全空 CMS 行为为 helper 边界与冻结源码确定性审计，未连接或写入真实 CMS；以上两个实现边界修复前不能验收 PASS。未运行 build/fullverify，符合合同范围。

Handoff: 返回 Sol → Terra 定向修复 → Sol → Luna re-test；Luna 未修改应用实现、测试实现、媒体、CMS、数据库或外部环境。

#### XYY-20260913-13 A 定向复测

Result: PASS（此前两个部分内容边界缺陷已修复）

- Terra 定向修复后，实际执行 `returns-container.vitest.config.ts`：2 tests passed；Luna 独立 AstroContainer fixture 覆盖仅 stats、仅 FAQ、仅 feature + 超长未知文案：2 tests passed。确认无分级死锚点、无孤立 FAQ `aria-labelledby`，未知长文案完整保留。
- 实际执行 returns E2E：Chromium/mobile 共4 passed、0 failed、0 skipped。
- 独立 Playwright CLI 复测 1440×900、390×844：完整内容 DOM、Hero 视频真实播放及 autoplay/loop/muted/playsinline/无 controls、6 feature、4级、4 stats、5 FAQ、分级入口/目标、FAQ ARIA、导航遮挡、横溢出和旧组件排除均通过；修复前后结构与视觉保持一致。截图为 `luna-retest-returns-1440x900-full.png`、`luna-retest-returns-390x844-full.png`。
- 最终 A frozen hash 17 项 0 mismatch；首轮 protected hash 1197 项 0 mismatch、其余路由语义/SEO及未改媒体证据沿用且仍适用。

Evidence: [luna-retest-result.json](../output/playwright/xyy-20260913-13/A/luna-retest-result.json)、[luna-retest-container.stdout.txt](../output/playwright/xyy-20260913-13/A/luna-retest-container.stdout.txt)、[luna-retest-fixture.stdout.txt](../output/playwright/xyy-20260913-13/A/luna-retest-fixture.stdout.txt)、[luna-retest-e2e.stdout.txt](../output/playwright/xyy-20260913-13/A/luna-retest-e2e.stdout.txt)、[luna-retest-browser.json](../output/playwright/xyy-20260913-13/A/luna-retest-browser.json)、[luna-retest-frozen-hash-check.json](../output/playwright/xyy-20260913-13/A/luna-retest-frozen-hash-check.json)。

Remaining risks: 本轮为定向复测，未重复共享矩阵、4视口、全媒体解码、typecheck、build或fullverify；部分内容由AstroContainer fixture验证，未连接真实CMS；仅本地Chromium模拟视口，未覆盖真实设备或部署环境。无本轮实现FAIL或环境阻塞。

Handoff: 返回 Sol 最终验收；Luna 未修改应用实现、原有测试实现、媒体、CMS、数据库或外部环境，仅新增独立证据fixture与结果文件。

### XYY-20260913-13 B — 后整修复独立 QA

Task ID: XYY-20260913-13

Result: PASS

Tests performed:

- 先确认 `127.0.0.1:4322/` HTTP 200；按合同顺序实际执行 repair E2E（Chromium/mobile）4 passed、repair helper 2 passed、官方 AstroContainer 2 passed、Luna 独立 AstroContainer 边界 fixture 2 passed、shared service-pages（Chromium/mobile）2 passed、shared service-motion（Chromium）1 passed；合计 13 passed、0 failed、0 skipped。原始输出分别在 `output/playwright/xyy-20260913-13/B/luna-e2e-repair.stdout.txt`、`luna-vitest-repair.stdout.txt`、`luna-container.stdout.txt`、`luna-retest-boundaries.stdout.txt`、`luna-e2e-shared-pages.stdout.txt`、`luna-e2e-shared-motion.stdout.txt`。
- 独立 Playwright CLI 复核 `/houzheng-xiufu` 的 1440×900、1024×768、390×844、360×800：四端无横向溢出，Hero 与文案列不相交；视频 `currentTime` 实际增长、`paused=false`、`autoplay/loop/muted/playsinline` 保持、无 controls、固有 1280×720。六个目录首项默认展开，非默认项 click/Enter/Space 通过；5 FAQ 的键盘与 click toggle 通过；三张工艺图逐张滚入后均 `complete`、解码并可见。五个核心标题逐段滚动时均避开固定 `.site-header`，可见性与 ARIA 目标检查通过。
- 内容审计确认原服务名、Hero 两段说明、6 feature 标题/全文（每项 feature node 一次）、4 stats（90%、135+种、24小时、1.53亿件）、9 专区、5 FAQ 原文及 SEO/JSON-LD 保留；`/contact`、`/cases`、`/product`、`/tuihuo-zhijian`、本页均 HTTP 200。独立边界 fixture 覆盖 full、all-empty、仅 desc、仅 stats、仅 FAQ、未知超长 feature，并确认无死 ARIA 引用。
- 当前页四端全页截图及工艺区截图已保存；1197 项 protected hash 与 B 21 项 frozen hash 各 0 mismatch。剩余 9 路由对照 baseline 的正文与 title/description/canonical/JSON-LD 全部相同，9/9 通过。

Regression coverage: 覆盖 B repair 分支的四端布局、Hero 真实播放、目录/FAQ 原生交互、工艺图懒加载后的实际可见性、9 专区、4 stats、6 feature、5 FAQ、链接/ARIA/SEO、reduced-motion、no-JS（repair E2E mobile test）、partial/all-empty CMS 离线渲染，以及 shared service-pages/service-motion 的薄 dispatcher 回归。未运行 build、fullverify、全媒体解码或重复 typecheck。Terra 历史 E2E 曾因未设置 `PLAYWRIGHT_PORT` 使用默认 4399 并隐式 build/start；本轮 Luna 明确使用 4322，未 build、未 restart、未部署。

Evidence: [luna-result.json](../output/playwright/xyy-20260913-13/B/luna-result.json)、[luna-browser-matrix.json](../output/playwright/xyy-20260913-13/B/luna-browser-matrix.json)、[luna-browser-interactions.json](../output/playwright/xyy-20260913-13/B/luna-browser-interactions.json)、[luna-section-geometry-corrected.json](../output/playwright/xyy-20260913-13/B/luna-section-geometry-corrected.json)、[luna-repair-content-audit.json](../output/playwright/xyy-20260913-13/B/luna-repair-content-audit.json)、[luna-semantic-regression.json](../output/playwright/xyy-20260913-13/B/luna-semantic-regression.json)、[luna-frozen-hash-check.json](../output/playwright/xyy-20260913-13/B/luna-frozen-hash-check.json)、[luna-protected-hash-check.json](../output/playwright/xyy-20260913-13/B/luna-protected-hash-check.json)、[luna-repair-1440x900-full.png](../output/playwright/xyy-20260913-13/B/luna-repair-1440x900-full.png)、[luna-repair-1024x768-full.png](../output/playwright/xyy-20260913-13/B/luna-repair-1024x768-full.png)、[luna-repair-390x844-full.png](../output/playwright/xyy-20260913-13/B/luna-repair-390x844-full.png)、[luna-repair-360x800-full.png](../output/playwright/xyy-20260913-13/B/luna-repair-360x800-full.png)、[luna-repair-390x844-craft.png](../output/playwright/xyy-20260913-13/B/luna-repair-390x844-craft.png)。

Remaining risks: 仅本地 `127.0.0.1:4322` 与 Chromium/mobile 模拟视口，未覆盖真实设备、构建产物或部署环境；partial CMS 行为由独立 AstroContainer fixture 验证，未连接或写入真实 CMS。无本轮实现 FAIL 或环境阻塞。

Handoff: 返回 Sol → Nova；Luna 未修改应用、既有测试实现、媒体、依赖、配置、CMS、数据库或外部环境，仅新增 B 目录独立证据与 fixture。

### XYY-20260913-13 C — 跨境仓配独立复测

Task ID: XYY-20260913-13

Result: PASS

Tests performed:

- 初轮 C E2E 的 2 个失败已保留在 `C/luna-crossborder-e2e-failure.json`；原因是测试精确 accessible name 未处理 H1 两个 span 间的空白，Terra 仅调整定位正则后，实际复测 `service-redesign-crossborder.spec.ts` Chromium/mobile 为 4 passed、0 failed、0 skipped。
- 实际执行 C helper 2 passed、官方 AstroContainer 2 passed、Luna 独立边界 fixture 2 passed、shared service-pages Chromium/mobile 2 passed、shared service-motion Chromium 1 passed；合计 13 passed、0 failed、0 skipped。独立 fixture 覆盖 full + unknown long feature、仅 desc、仅 stats、仅 FAQ、全空及 ARIA 目标完整性。
- 独立 Playwright 在 `/kuajing-yuncang` 的 1440×900、1024×768、390×844、360×800 均确认 HTTP 200、无横向溢出、H1 在固定导航下方、Hero 16:9 视频真实播放及 autoplay/loop/muted/playsinline/无 controls、三段交接层级/箭头、三类资料、6 feature、4 stats、5 FAQ、FAQ 键盘与点击、链接和 aria 目标。no-JS E2E 与 reduced-motion 内容均可读。
- 内容审计确认原 h1/heroDesc/contentDesc、6 feature 全文各一次、5 FAQ、4 stats、跨境责任/国内退货/资料说明和 SEO/JSON-LD；其余 8 路由正文及 title/description/canonical/JSON-LD 对 baseline 无差异。
- C 17 项 frozen hash 与总 1197 项 protected hash 均 0 mismatch；Terra/Sol 已提供 450 files、0 diagnostics 的 typecheck 证据，本轮未重复。

Regression coverage: 覆盖本页修复后 E2E、helper/AstroContainer 全空与部分内容边界、四视口布局和实际媒体播放、FAQ/no-JS/reduced-motion、shared pages/motion、其余 8 路由语义/SEO 回归及 17/1197 hash。未运行 build、fullverify、无关页面或真实 CMS。

Evidence: [luna-retest-result.json](../output/playwright/xyy-20260913-13/C/luna-retest-result.json)、[luna-retest-e2e.stdout.txt](../output/playwright/xyy-20260913-13/C/luna-retest-e2e.stdout.txt)、[luna-retest-helper.stdout.txt](../output/playwright/xyy-20260913-13/C/luna-retest-helper.stdout.txt)、[luna-retest-container.stdout.txt](../output/playwright/xyy-20260913-13/C/luna-retest-container.stdout.txt)、[luna-retest-boundaries.stdout.txt](../output/playwright/xyy-20260913-13/C/luna-retest-boundaries.stdout.txt)、[luna-retest-shared-pages.stdout.txt](../output/playwright/xyy-20260913-13/C/luna-retest-shared-pages.stdout.txt)、[luna-retest-shared-motion.stdout.txt](../output/playwright/xyy-20260913-13/C/luna-retest-shared-motion.stdout.txt)、[luna-crossborder-browser.json](../output/playwright/xyy-20260913-13/C/luna-crossborder-browser.json)、[luna-crossborder-content-audit.json](../output/playwright/xyy-20260913-13/C/luna-crossborder-content-audit.json)、[luna-semantic-regression.json](../output/playwright/xyy-20260913-13/C/luna-semantic-regression.json)、[luna-frozen-hash-check.json](../output/playwright/xyy-20260913-13/C/luna-frozen-hash-check.json)、[luna-protected-hash-check.json](../output/playwright/xyy-20260913-13/C/luna-protected-hash-check.json)。四视口截图均在同一 C 证据目录，命名为 `luna-crossborder-<viewport>-full.png`。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 和 Chromium/mobile 模拟视口，未覆盖真实设备、构建产物或部署环境；部分 CMS 行为由 AstroContainer fixture 验证，未连接真实 CMS。无本轮实现 FAIL 或环境阻塞。

Handoff: 返回 Sol 最终验收；Luna 未修改应用、既有测试实现、媒体、依赖、配置、CMS、数据库或外部环境，仅新增 C 目录独立证据与边界 fixture。

#### XYY-20260913-13 B FAQ 定向复测

Result: PASS

- Nova 初审指出 `RepairFaq` 的两个 H2 仍受旧 `.redesign-faq` 选择器影响；Terra 定向改为 `.repair-faq` 并刷新 B frozen manifest。Luna 实际执行 `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-redesign-repair.spec.ts --project=chromium --project=mobile --workers=2`：4 passed、0 failed、0 skipped（16.7s），原始输出为 `output/playwright/xyy-20260913-13/B/luna-retest-faq-e2e.stdout.txt`。
- 独立 Playwright CLI 在 1440×900 与 390×844 检查 FAQ 标题和咨询 CTA 标题：两端 H2 computed font-size 分别为 63.36px 与 35.1px，手机无孤字行或横向溢出；FAQ/CTA 标题逐段稳定滚动后均位于固定 `.site-header` 下方，CTA `/contact`、FAQ Enter 与 click toggle 均通过。截图为 `luna-retest-faq-1440x900.png`、`luna-retest-faq-390x844.png`。
- B 21 项最终 frozen hash 复核 0 mismatch；与 `initial-frozen-hashes.json` 对照仅 `src/styles/service-redesign/repair.css` 变化，其余 20 项不变。结果为 `output/playwright/xyy-20260913-13/B/luna-retest-faq-result.json`。

Remaining risks: 本轮仅针对 FAQ 样式修复复测，其他 13 项测试与四视口/内容/边界证据沿用；未重复 shared、typecheck、build 或 fullverify。仅本地 Chromium/mobile 模拟视口，未覆盖真实设备、构建产物或部署环境。

Handoff: 返回 Sol → Nova；Luna 未修改应用、测试、媒体或其他实现文件。

### XYY-20260913-13 D — 华南选仓独立验证

Task ID: XYY-20260913-13

Result: FAIL

Expected: 390×844 与 360×800 移动端的运输参考说明和仓内截单统计应自然单列并完整可读，避免桌面双列造成过窄文字列。

Actual: `.south-reference > .redesign-shell > div` 在 390px 计算为 `169.625px 141.375px`，在 360px 计算为 `153.266px 127.734px`。长运输说明被压入窄左列，截单统计位于窄右列并与其同高，产生明显空白；页面没有横向溢出，但移动端版式不满足可读性收口。

Reproduction / Evidence: 独立 Playwright CLI session `xyy13d` 访问 `http://127.0.0.1:4322/huanan-xiefu-yuncang`，读取 computed grid、两列矩形和全文；原始结果见 [luna-south-reference-check.raw.txt](../output/playwright/xyy-20260913-13/D/luna-south-reference-check.raw.txt)，汇总见 [luna-result.json](../output/playwright/xyy-20260913-13/D/luna-result.json)。

Likely affected area: `src/styles/service-redesign/south-content.css` 的 `.south-reference > div > div` 移动端响应式规则。

Severity: Medium。

Tests performed:

- 先确认 `127.0.0.1:4322/` HTTP 200；实际执行本页 `service-redesign-south.spec.ts` Chromium/mobile：4 passed、0 failed、0 skipped；shared service-pages 首矩阵 Chromium/mobile：2 passed；shared service-motion 首矩阵 Chromium：1 passed。
- 独立 AstroContainer 边界 fixture：2 passed，覆盖 full、未知长中文及连续 SKU 字符串、仅 desc、仅 stats、仅 FAQ、全空和 ARIA 目标。
- 独立 Playwright 四视口检查：页面及文字元素无横向溢出，Hero 视频实际播放、四城角色/节点、键盘 Enter、touch pointer click、FAQ/链接/ARIA、标题导航避让均通过；四张稳定全页截图已保存。
- D frozen 18 项和 protected 1197 项 hash 均 0 mismatch。

Regression coverage: 覆盖 D 本页 E2E（含 no-JS）、shared pages/motion、四视口布局/视频/地图节点/文字边界、城市交互、reduced-motion、partial CMS 离线渲染及 18/1197 hash。Terra 的历史 shared news 用例失败与本 D 范围无关，未重跑；未运行 build、fullverify、typecheck、about/news 或真实 CMS。

Remaining risks: 移动端运输参考双列需定向 CSS 修复后复测；当前仅本地 Chromium/mobile 模拟视口，未覆盖真实设备、构建产物、部署环境或 live CMS partial 响应。

Handoff: 返回 Sol → Terra 定向响应式修复 → Sol → Luna re-test；Luna 未修改应用、现有测试实现、媒体、CMS、数据库或外部环境，仅新增 D 目录独立 fixture 与证据。

#### XYY-20260913-13 D 定向响应式复测

Task ID: XYY-20260913-13

Result: PASS

Tests performed:

- 仅按合同复测运输参考区：390×844 与 360×800 的 `.south-reference > .redesign-shell > div` 均为单列（分别 343px、313px），说明全宽、截单统计随后，全文 SLA/截单文字保留，无页面或文字溢出；1440×900 仍为双列。
- 保存局部截图：`luna-retest-reference-390x844.png`、`luna-retest-reference-360x800.png`、`luna-retest-reference-1440x900.png`。
- 最终 18 项 frozen hash 与 1197 项 protected hash 均 0 mismatch；与 `initial-frozen-hashes.json` 对照仅 `src/styles/service-redesign/south-content.css` 一项变化，无增删文件。

Regression coverage: D 首轮本页 E2E 4/4、shared pages 2/2、shared motion 1/1、独立边界 fixture 2/2 及四视口/城市/视频/ARIA 证据继续有效；本轮仅针对 CSS 变更复测移动单列与桌面双列，未重复其余测试、typecheck、build 或 fullverify。

Evidence: [luna-retest-result.json](../output/playwright/xyy-20260913-13/D/luna-retest-result.json)、[luna-retest-reference.raw.txt](../output/playwright/xyy-20260913-13/D/luna-retest-reference.raw.txt)、[luna-retest-hash-check.json](../output/playwright/xyy-20260913-13/D/luna-retest-hash-check.json)、[luna-retest-reference-390x844.png](../output/playwright/xyy-20260913-13/D/luna-retest-reference-390x844.png)、[luna-retest-reference-360x800.png](../output/playwright/xyy-20260913-13/D/luna-retest-reference-360x800.png)、[luna-retest-reference-1440x900.png](../output/playwright/xyy-20260913-13/D/luna-retest-reference-1440x900.png)。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 与 Chromium 模拟视口，未覆盖真实设备、构建产物或部署环境；无本轮实现 FAIL 或环境阻塞。

Handoff: 返回 Sol 最终验收；Luna 未修改应用、现有测试、媒体、依赖、配置、CMS、数据库或外部环境。

### XYY-20260913-13 E — 华东库存独立验证

Task ID: XYY-20260913-13

Result: FAIL

Expected: 390×844 与 360×800 移动端的五个目的地摘要中，省份/目的地文字应与右侧原生展开 `+/-` 指示器保持独立、完整可读；页面无横向溢出。桌面 1440×900 与 1024×768 保持四列目的地布局。

Actual: 五个摘要在 390×844 和 360×800 均复现 `plusOverlap: true`。`.east-destinations summary b` 的右边界分别贴近摘要右边界（约 359px / 329px），而 `.east-destinations summary::after` 仍以 `right: 0` 定位并占约 11px，因此江苏、浙江、安徽、福建等省份文字会进入 `+/-` 指示器区域。桌面两视口无该重叠。

Reproduction: 独立 Playwright CLI session `xyy13e` 访问 `http://127.0.0.1:4322/huadong-xiefu-yuncang`，在 1440×900、1024×768、390×844、360×800 采集摘要、省份和伪元素矩形；页面 HTTP 200。

Evidence: [luna-result.json](../output/playwright/xyy-20260913-13/E/luna-result.json)、[luna-east-browser.json](../output/playwright/xyy-20260913-13/E/luna-east-browser.json)、[luna-east-browser.raw.txt](../output/playwright/xyy-20260913-13/E/luna-east-browser.raw.txt)、[luna-east-390x844-full.png](../output/playwright/xyy-20260913-13/E/luna-east-390x844-full.png)、[luna-east-360x800-full.png](../output/playwright/xyy-20260913-13/E/luna-east-360x800-full.png)。

Likely affected area: `src/styles/service-redesign/east-layout.css` 的 `.east-destinations summary` 移动端网格/右侧预留空间，以及 `summary::after` 指示器定位。

Severity: Medium。

Tests performed: 本页 `service-redesign-east.spec.ts` Chromium/mobile 4 passed、0 failed、0 skipped；shared service-pages 首矩阵 Chromium/mobile 2 passed；shared service-motion 首矩阵 Chromium 1 passed；独立 AstroContainer 边界 fixture 2 passed（full、unknown-long 中英文/SKU、desc-only、stats-only、FAQ-only、all-empty、ARIA）。四视口浏览器检查还确认视频真实播放、所需属性、五目的地、FAQ 交互、内容/ARIA/reduced-motion、无页面/文字横溢出。17 项 frozen hash 与 1197 项 protected hash 均 0 mismatch。

Regression coverage: 已覆盖本页 E 行为、共享页面/动效、四视口布局与实际视频、目的地和 FAQ 原生交互、部分/空内容离线渲染、内容/SEO 与 hash 回归；未运行 build、fullverify、typecheck、无关页面或真实 CMS。

Remaining risks: 需仅针对移动摘要为指示器保留独立右侧空间后复测 390×844、360×800，并确认桌面四列与原文字不变；当前无环境阻塞。Luna 未修改应用、测试、媒体或其他实现文件。

Handoff: 返回 Sol → Terra 定向修复 `east-layout.css` → Sol → Luna 定向复测。

#### XYY-20260913-13 E 定向复测

Task ID: XYY-20260913-13

Result: PASS

Tests performed: 复用本地 `127.0.0.1:4322`，独立 Playwright CLI session `xyy13e-retest` 在 390×844、360×800、1440×900、1024×768 检查五行目的地摘要。移动端五行省份与 `summary::after` 指示器实际矩形均无交集（两端均 0 overlap），城市/省份/参考次日达/SLA 文字完整，页面及目的地元素无横向溢出；桌面仍保持四列网格。390×844 下键盘 Enter 和点击均成功展开详情，焦点/内容可见，指示器由 `+` 变为 `−`。证据见 [luna-retest-result.json](../output/playwright/xyy-20260913-13/E/luna-retest-result.json)、[luna-east-retest-browser.json](../output/playwright/xyy-20260913-13/E/luna-east-retest-browser.json)、[luna-east-retest-browser.raw.txt](../output/playwright/xyy-20260913-13/E/luna-east-retest-browser.raw.txt)；手机和桌面局部截图已保存于 E 证据目录。

Regression coverage: 首轮本页 E2E 4 passed、shared pages 2 passed、shared motion 1 passed、独立边界 fixture 2 passed、四视口内容/视频/ARIA/FAQ 证据继续有效；本轮只复测 CSS 影响面，未重复 E2E、容器、类型或全量检查。最终 17 项 frozen hash、1197 项 protected hash 均 0 mismatch；与 initial frozen 对照仅 `src/styles/service-redesign/east-layout.css` 变化。

Remaining risks: 仅覆盖本地 Chromium 模拟视口，未覆盖真实设备、构建产物或部署环境；本轮未运行 build、fullverify、typecheck、无关测试或真实 CMS。无当前实现 FAIL 或环境阻塞。

Handoff: 返回 Sol 最终验收；Luna 未修改应用、现有测试、媒体、依赖、配置、CMS、数据库或外部环境。

### XYY-20260913-13 F — 直播场次叙事独立验证

Task ID: XYY-20260913-13

Result: PASS

Tests performed:

- 先确认 `http://127.0.0.1:4322/` HTTP 200。按合同顺序实际执行 `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-redesign-live.spec.ts --project=chromium --project=mobile --workers=1`：4 passed、0 failed、0 skipped；`service-pages.spec.ts` 共享首矩阵 Chromium/mobile：2 passed、0 failed、0 skipped；`service-motion.spec.ts` 首矩阵 Chromium：1 passed、0 failed、0 skipped。F 的实际 stdout 分别为 [luna-live-e2e.stdout.txt](../output/playwright/xyy-20260913-13/F/luna-live-e2e.stdout.txt)、[luna-shared-pages.stdout.txt](../output/playwright/xyy-20260913-13/F/luna-shared-pages.stdout.txt)、[luna-shared-motion.stdout.txt](../output/playwright/xyy-20260913-13/F/luna-shared-motion.stdout.txt)。
- 实际运行 `npx vitest run tests/unit/service-redesign-live.test.ts`：1 file / 2 tests passed；stdout 为 [luna-live-helper.stdout.txt](../output/playwright/xyy-20260913-13/F/luna-live-helper.stdout.txt)。另实际运行 [live-container.vitest.config.ts](../output/playwright/xyy-20260913-13/F/live-container.vitest.config.ts)：1 file / 2 tests passed，覆盖 full、unknown long feature、仅 desc、仅 stats、仅 FAQ、全空和 ARIA 目标；stdout 为 [luna-live-container.stdout.txt](../output/playwright/xyy-20260913-13/F/luna-live-container.stdout.txt)。
- 独立 Playwright CLI session `xyy13f-live` 在 1440×900、1024×768、390×844、360×800 实际检查：页面及文字无横向溢出，H1/各阶段标题避开固定导航，Hero 文本与视频不重叠；视频 currentTime 增长、paused=false、muted/autoplay/loop/playsinline=true、controls=false、readyState=4、固有尺寸 1280×720，src/poster 正确。三个阶段为“开播前/集中出单/场后履约”，桌面宽度有三档节奏变化；平台→仓内→状态链路有 2 个箭头；6 feature、5 FAQ、4 stats、MCN/接口条件、CTA 及内链均存在，FAQ 键盘交互和 reduced-motion 内容通过。四张稳定全页截图及明细见 [luna-result.json](../output/playwright/xyy-20260913-13/F/luna-result.json)、[luna-live-browser.json](../output/playwright/xyy-20260913-13/F/luna-live-browser.json)。
- 17 项 frozen hash 和 1197 项 protected hash 均 0 mismatch；11 路由语义/SEO 对照证据 `sol-other-routes.json` 无受影响页面差异。Terra 已提供 473 files、0 diagnostics 的 typecheck 结果，本轮未重复。

Regression coverage: 覆盖直播页 helper 2 tests、三阶段叙事、实际视频属性与播放、四视口布局/导航避让/文字边界、FAQ 键盘、no-JS E2E、reduced-motion、离线 CMS partial/full-empty 边界 2 tests、ARIA、内容/SEO、共享 service pages/motion 及 17/1197 hash；合计 11 passed、0 failed、0 skipped。未运行 build、fullverify、无关页面或真实 CMS。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 和 Chromium/mobile 模拟视口，未覆盖真实设备、构建产物或部署环境；无当前实现 FAIL 或环境阻塞。

Handoff: 返回 Sol → Nova；Luna 未修改应用、现有测试、媒体、依赖、配置、CMS、数据库或外部环境。

### XYY-20260913-13 G — B2B 门店分货独立验证

Task ID: XYY-20260913-13

Result: PASS

Tests performed:

- 先确认 `GET http://127.0.0.1:4322/` 返回 HTTP 200。按合同顺序独立执行 `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-redesign-b2b.spec.ts --project=chromium --project=mobile --workers=1`：6 passed、0 failed、0 skipped；共享 `service-pages.spec.ts --grep 'shared service landing layout renders every visual variant'` Chromium/mobile：2 passed；`service-motion.spec.ts --grep 'all service dropdown pages share the same prompt scroll reveal'` Chromium：1 passed。另运行 B2B unit 2 tests 与 `G/b2b-container.vitest.config.ts` 边界 2 tests，均通过。原始 stdout 为 [luna-b2b-e2e.stdout.txt](../output/playwright/xyy-20260913-13/G/luna-b2b-e2e.stdout.txt)、[luna-shared-pages.stdout.txt](../output/playwright/xyy-20260913-13/G/luna-shared-pages.stdout.txt)、[luna-shared-motion.stdout.txt](../output/playwright/xyy-20260913-13/G/luna-shared-motion.stdout.txt)、[luna-b2b-unit.stdout.txt](../output/playwright/xyy-20260913-13/G/luna-b2b-unit.stdout.txt)、[luna-b2b-container.stdout.txt](../output/playwright/xyy-20260913-13/G/luna-b2b-container.stdout.txt)。
- 独立真实 Chromium 浏览器检查在 1440×900、1024×768、390×844、360×800 均确认无页面/文字横向溢出，主要标题滚动后避开固定导航；Hero 文本与视频无重叠。视频 `1280×720`、src/poster 正确，muted/autoplay/loop/playsinline 生效、无 controls、readyState 4，四端 `currentTime` 实际增长。
- B/C/A 原生按钮经键盘 Enter 与 touch tap 分别切换，`aria-pressed`、对应分货明细和箱标各自保持唯一同步高亮，其他状态取消；手机三条记录字段 SKU/颜色/尺码/数量/箱号完整，箱标紧随明细。FAQ 与六行对比均经键盘/点击操作。no-JS 360×800 保留 3 条记录/箱标、6 feature、5 FAQ；reduced-motion 390×844 内容完整。四张全页截图及 no-JS 截图已保存。
- 当前页面实际正文核对 6 个 feature（各一个 data 容器且标题唯一）、5 FAQ、4 stats、三种补货场景、示意免责声明、ERP 品牌、系统费实施/定制条件、线路 SLA、B2C/B2B 一盘货与六行对比信息；11 路由 HTTP/metadata/title/description/canonical/JSON-LD 语义回归通过，B2B 主体按范围变化，其余 10 路由 accepted/baseline 正文不变。19 项 G frozen 与 1197 项 protected SHA-256 均 0 missing、0 mismatch。
- 首轮独立检查器将实际无空格文案“以线路和合同SLA为准”与检查器字面空格写法误判为缺失，并用不稳定缓存坐标触屏点击 C；保留了首轮 raw 观察，修正仅作用于 G 输出脚本，随后用 `locator.tap()` 和实际 DOM 命中/状态重新检查，四端均 PASS。

Regression coverage: 覆盖 B2B 页面 Chromium/mobile 6 项、共享 service-pages 2 项、共享 service-motion 1 项、B2B unit 2 项、AstroContainer full/empty/desc-only/stats-only/FAQ-only/unknown-long 2 项、四视口截图与布局/导航避让/视频播放、键盘/触屏/FAQ/对比、no-JS/reduced-motion、11 路由语义/SEO 与 19/1197 hash。合计既定测试 13 passed、0 failed、0 skipped；未运行 build、fullverify、typecheck 或无关页面测试。

Evidence: [luna-result.json](../output/playwright/xyy-20260913-13/G/luna-result.json)、[luna-b2b-browser.json](../output/playwright/xyy-20260913-13/G/luna-b2b-browser.json)、[luna-b2b-browser.raw.txt](../output/playwright/xyy-20260913-13/G/luna-b2b-browser.raw.txt)、[luna-touch-note.md](../output/playwright/xyy-20260913-13/G/luna-touch-note.md)、[luna-hash-check.json](../output/playwright/xyy-20260913-13/G/luna-hash-check.json)、[luna-semantic-regression.json](../output/playwright/xyy-20260913-13/G/luna-semantic-regression.json)、[luna-b2b-1440x900-full.png](../output/playwright/xyy-20260913-13/G/luna-b2b-1440x900-full.png)、[luna-b2b-1024x768-full.png](../output/playwright/xyy-20260913-13/G/luna-b2b-1024x768-full.png)、[luna-b2b-390x844-full.png](../output/playwright/xyy-20260913-13/G/luna-b2b-390x844-full.png)、[luna-b2b-360x800-full.png](../output/playwright/xyy-20260913-13/G/luna-b2b-360x800-full.png)、[luna-b2b-nojs-360x800-full.png](../output/playwright/xyy-20260913-13/G/luna-b2b-nojs-360x800-full.png)。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 与 Chromium/mobile 模拟视口，未覆盖真实设备、构建产物或部署环境；CMS 边界为离线 AstroContainer fixture，未连接真实 CMS。Luna 仅新增 G 目录独立证据与 `docs/LUNA.md` 日志，未修改应用、既有测试、媒体、依赖、配置、CMS、数据库或其他阶段。

Handoff: 返回 Sol → Nova → Sol 最终验收。

#### XYY-20260915-03 Nova progressive-enhancement 定向复测

Task ID: XYY-20260915-03

Result: PASS

Tests performed: Terra 按 Nova REJECTED 要求仅调整工位 SSR progressive enhancement 后，Luna 执行 `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-redesign-repair.spec.ts --project=chromium --project=mobile --workers=1`，exit 0，6/6 passed。正常 JS、真实 no-JS、实际 abort 模块请求三项测试在 Chromium/mobile 均通过；阻断场景明确记录并断言 `blockedRequests: 1`。独立浏览器脚本 exit 0：no-JS 与模块阻断中 controls hidden、无 tab roles/死 ARIA，三 figure/图注可读，隐藏控件未进入真实 Tab 序列，FAQ 使用浏览器键盘 Enter 展开；正常 JS tablist/tab/tabpanel 引用闭合。

Regression coverage: 复用既有四视口几何脚本，1440×900、1024×768、390×844、360×800 三工位 image frame/caption/figure/panels/section 高度与 zones 文档 Y 差值均 ≤1px；图注 overflow 检查 exit 0。最终冻结清单 19/19、保护文件 1280/1280 均 0 missing、0 mismatch。历史 geometry FAIL 保留为 `luna/retest1-report.md`。完整 shared service-pages 的范围外 news 空态断言失败不属于本页范围，本轮未重跑。

Evidence: [最终 result.json](../output/playwright/xyy-20260915-03/luna/result.json)、[最终 report.md](../output/playwright/xyy-20260915-03/luna/report.md)、[nova-rework-repair-e2e.stdout.txt](../output/playwright/xyy-20260915-03/luna/nova-rework-repair-e2e.stdout.txt)、[nova-rework-progressive-result.json](../output/playwright/xyy-20260915-03/luna/nova-rework-progressive-result.json)、[retest3/repair-geometry.stdout.txt](../output/playwright/xyy-20260915-03/luna/retest3/repair-geometry.stdout.txt)、[luna-hash-check.json](../output/playwright/xyy-20260915-03/luna/luna-hash-check.json)。

Remaining risks: 仅验证本地 Chromium 模拟视口，未覆盖真实设备、构建产物、部署环境或 live CMS；Luna 未修改应用实现、既有测试、CMS、数据库或外部环境。

Handoff: 返回 Sol → Nova 定向复审 → Sol 最终验收。

### XYY-20260915-03 — 后整修复页重设计独立验证

Task ID: XYY-20260915-03

Result: FAIL

Expected: 1440×900、1024×768、390×844、360×800 下三工位切换的 image frame、图注、figure、panels、workshop section 高度及 zones 文档 Y 差值均 ≤1px；FAQ 咨询标题自然断行。

Actual: 字体就绪后 FAQ 标题四视口均无孤字；四视口 active 工位图均完成 decode 并正确显示。1440×900、1024×768、390×844 几何通过。360×800 清污图注高度为 143.96875px，缝补与熨烫均为 128px，差值 15.96875px；figure、panels、section 及 zones 文档 Y 同步下移 15.96875px，切换存在跳动。

Evidence: 独立浏览器脚本 `node output/playwright/xyy-20260915-03/luna/repair-browser-check.mjs`（显式 `document.fonts.ready`）最终 exit 1、1 failure；历史结果保留于 [retest1-report.md](../output/playwright/xyy-20260915-03/luna/retest1-report.md) 与 [repair-browser-check-retest.stdout.txt](../output/playwright/xyy-20260915-03/luna/repair-browser-check-retest.stdout.txt)。四视口首屏/工位/流程/FAQ 及 no-JS 截图已落盘于同一目录。独立 Repair E2E 2/2、边界 2/2、shared motion 2/2、Repair 相关 shared pages 1/1 均 exit 0。冻结源 19/19 与保护文件 1280/1280 hash 均 0 mismatch，见 [luna-hash-check.json](../output/playwright/xyy-20260915-03/luna/luna-hash-check.json)。

Likely affected area: `src/styles/service-redesign/repair-workshop.css` 移动端 `figcaption` 高度；`min-height: 8rem` 未限制最长清污图注的额外一行。

Severity: Medium。

Remaining risks: 等待 Terra 定向 CSS 修复后，仅复测四视口三工位几何稳定与图注不裁切；Luna 未修改应用实现。验证仅覆盖本地 Chromium 模拟视口，未覆盖真实设备、构建产物、部署环境或 live CMS。

Handoff: 返回 Sol → Terra → Sol → Luna 几何复测。

#### XYY-20260915-03 最终 CSS 定向复测

Task ID: XYY-20260915-03

Result: PASS

Tests performed: Terra 仅调整 <=640px 工位 `figcaption` 最小高度后，Luna 运行 `LUNA_GEOMETRY_ONLY=1 LUNA_RUN_DIR=retest2 node output/playwright/xyy-20260915-03/luna/repair-browser-check.mjs`，exit 0。1440×900、1024×768、390×844、360×800 均逐一切换清污、缝补、熨烫，状态与图片映射正确；image frame、caption、figure、panels、section 高度和 zones 文档 Y 在三状态间差值均 ≤1px。另运行独立图注 overflow 检查，exit 0，四视口三状态 `scrollHeight === clientHeight`、`scrollWidth === clientWidth`，无裁切或溢出。

Regression coverage: 既有 Repair E2E 2/2、AstroContainer boundary 2/2、shared service-motion 2/2、Repair 相关 shared service-pages 1/1 保持通过；既有 no-JS、reduced-motion、内容/SEO 证据沿用，本轮未重复。完整 shared service-pages 首次执行的范围外 news 空 CMS 断言失败不属于本页范围。

Evidence: 最终 [result.json](../output/playwright/xyy-20260915-03/luna/result.json)、[report.md](../output/playwright/xyy-20260915-03/luna/report.md)、[retest2/repair-geometry.stdout.txt](../output/playwright/xyy-20260915-03/luna/retest2/repair-geometry.stdout.txt)、[retest2/caption-overflow.stdout.txt](../output/playwright/xyy-20260915-03/luna/retest2/caption-overflow.stdout.txt)、[luna-hash-check.json](../output/playwright/xyy-20260915-03/luna/luna-hash-check.json)。最终冻结清单 19/19、保护文件 1280/1280 均 0 missing、0 mismatch。首轮 FAIL 报告保留为 `luna/retest1-report.md`。

Remaining risks: 仅验证本地 Chromium 模拟视口，未覆盖真实设备、构建产物、部署环境或 live CMS；Luna 未修改应用实现、既有测试、CMS、数据库或外部环境。

Handoff: 返回 Sol → Nova → Sol 最终验收。

### XYY-20260915-05 — South 旧六区验证准备（已被新合同取代）

Task ID: XYY-20260915-05

Result: SUPERSEDED BY keep-warehouses/contract.md

Tests performed: 本轮仅完成验证准备和只读基线核对，未运行 E2E、Vitest、AstroContainer、build、full verify、CMS 或数据库操作。已读取任务合同、根目录 `AGENTS.md`、相关 `DEV_STATE.md` 段落、04 最终方案、仓库地址资料、当前 South 测试入口、Playwright/Vitest 配置及最近 Luna/Terra 相关记录。`HEAD` 为 `63deee1dfdd5c9a88e229e52f7f1e0d292de1581`，任务基线为 1300 项源码/媒体/测试 hash，保护集为 1286 项；`npx` 可用，Node `v24.18.0`、npm `11.16.0`。

Planned verification: 冻结后使用独立 Playwright session，先确认并复用 `127.0.0.1:4322`，所有 E2E 显式 `PLAYWRIGHT_PORT=4322`、`--workers=1`，不触发隐式 build/start。按 hero → 仓库 → 作业 → 时效 → 准备 → FAQ 顺序检查 1440×900、1024×768、390×844、360×800；逐元素检查横溢出、裁切、覆盖、长地址和移动阅读顺序；核对9条地址逐字符、原6 features 映射、原5 FAQ/4 stats、heroDesc/contentDesc、原媒体/metadata/链接及其余8路由；补做视频静音播放时间推进、原生 FAQ/CTA 键盘、真实禁 JS、模块请求阻断、reduced-motion、ARIA 与 1286 保护 hash。独立 fixture 将基于真实 Astro 组件覆盖 full、全空、仅 desc、仅 stats、仅 FAQ、空 features、缺城市、unknown/改名 feature 与长文本输入，不能将 fixture 结果称为真实 CMS 线上验证。

Evidence: [luna/prep-manifest.json](../output/playwright/xyy-20260915-05/luna/prep-manifest.json)；9 地址 oracle、AC、执行门槛、基线计数和未运行命令均记录在该文件。当前 Terra 尚未在 `docs/TERRA.md` 交付本 Task 的最终冻结交接，因此本轮没有 PASS/FAIL 行为结论。

Remaining risks: 当前工作树仍含 Terra 的 South 实现和其他并行改动，冻结前任何浏览器结果都可能失效；本轮尚未验证页面行为、视觉、CMS partial/empty 语义、真实媒体解码或其他路由回归。等待 Sol 发出最终 freeze 后再执行并沿用本 Task ID。

Handoff: 返回 Sol；本条旧六区准备记录不再作为验收依据。Luna 未修改应用实现、既有测试、媒体、CMS、数据库或外部环境。

### XYY-20260915-05 — 仅保留仓库分布的独立验证准备

Task ID: XYY-20260915-05

Result: PREPARED / WAITING FOR NEW TERRA FREEZE

Tests performed: 六区重设计已按用户要求取消。本轮仅读取并执行 `keep-warehouses/contract.md` 的准备核对：恢复基线为 `output/playwright/xyy-20260915-05/before/`，仓库视觉 oracle 为 `keep-warehouses/before-style.json`，仓库 before HTML、revision hash、9 地址资料、当前工作树和相关日志均已确认。未运行任何 E2E、Vitest、AstroContainer、build、full verify、CMS 或数据库操作。

Effective verification: 仅验证当前 South 仓库分布和9条地址（广州3、东莞4、佛山1、肇庆1）；名称、括号别名、地址逐字符一致，保留“朗州仓/朗洲村”“桥头镇/常平桥头”，新塘仓和云谷仓仅显示“暂不公布”，排除昆山/上海/合肥。其余首屏、三业务入口、资源确认、运输参考、FAQ/咨询按 05/before 结构和顺序还原；不再测试已取消的新五步作业、退货流程或独立准备区。

Planned verification: 冻结后使用独立 Playwright session，只运行 1440×900 与 390×844；先确认并复用 `127.0.0.1:4322`，E2E 显式 `PLAYWRIGHT_PORT=4322`、`--workers=1`，不触发隐式 build/start。逐项比较仓库区相对元素几何、字号、行高和颜色，允许与 `before-style.json` 差异≤1px；检查无横溢出/覆盖、无主节点/制造协同/区域协同/平台协同、无旧城市按钮或失效脚本、视频静音自动循环、FAQ/CTA 键盘、无 JS、真实脚本请求阻断（按 `request.resourceType() === 'script'` 计数，含 `.ts`）、empty/partial 真实 AstroContainer 输出、9 地址和1286保护 hash；其他8路由按 `baseline-semantics.json` 回归。

Evidence: [keep-warehouses-prep-manifest.json](../output/playwright/xyy-20260915-05/luna/keep-warehouses-prep-manifest.json)。旧六区准备清单已标记为 superseded：[prep-manifest.json](../output/playwright/xyy-20260915-05/luna/prep-manifest.json)。当前 Terra 尚未交付新合同对应的最终 freeze，因此本轮不发布 PASS/FAIL。

Remaining risks: Terra 的选择性还原尚未冻结；当前任何行为或视觉结果均可能随还原变更失效。尚未验证新合同下的仓库相对几何、任务前结构还原、真实组件 partial/empty、脚本阻断或其他8路由回归。

Handoff: 返回 Sol；等待新 freeze 后按限定范围执行。Luna 仅更新本任务独立准备证据和日志，未修改应用实现、既有测试、媒体、CMS、数据库或外部环境。

### XYY-20260915-05 — keep-warehouses 最终独立验证

Task ID: XYY-20260915-05

Result: PASS

Tests performed:

- 已读取并核对 Terra 冻结交接 [freeze.md](../output/playwright/xyy-20260915-05/terra/freeze.md) 与 `freeze-hashes.txt`；执行 `sha256sum -c output/playwright/xyy-20260915-05/terra/freeze-hashes.txt`，15/15 项均 `OK`。冻结内容确认四个 South 旧布局文件恢复、`SouthNetworkPage.astro` 仅保留批准的“合适仓库”文案和脚本 import 删除、仓库节点与9地址保留，取消的准备组件/旧脚本删除。
- 实际运行 `npx vitest run tests/unit/service-redesign-south.test.ts`：1 file / 4 tests passed；实际运行 Luna 自有真实 AstroContainer 边界 fixture（代表性 partial 与全空）配置：1 file / 2 tests passed。原始日志为 [south-unit.stdout.txt](../output/playwright/xyy-20260915-05/luna/south-unit.stdout.txt)、[keep-warehouses-boundaries.stdout.txt](../output/playwright/xyy-20260915-05/luna/keep-warehouses-boundaries.stdout.txt)；首次 fixture 检查器误计 ARIA class 的失败原文保留在 [keep-warehouses-boundaries.initial-failure.stdout.txt](../output/playwright/xyy-20260915-05/luna/keep-warehouses-boundaries.initial-failure.stdout.txt)，修正仅限测试断言后复跑通过。
- 复用 `127.0.0.1:4322` 服务，实际执行 `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-redesign-south.spec.ts --project=chromium --project=mobile --workers=1`：10 passed、0 failed、0 skipped；HTTP 200 原始响应与测试 stdout 已保存为 [south-e2e.stdout.txt](../output/playwright/xyy-20260915-05/luna/south-e2e.stdout.txt)。测试覆盖9地址逐字、旧 South 区域结构/文案、无旧流程/准备区、无横溢出、FAQ/CTA、no-JS 与按 `resourceType() === 'script'` 计数的真实脚本阻断。
- 独立 headless Chromium session `luna05keep2` 先加载桌面页面再 resize 到手机，避免 `font-display: optional` 的首载字体条件改变 oracle。1440×900 与390×844分别采集仓库区68元素；相对 x/y、w/h、margin、padding、颜色、tag/class/text 均与 `keep-warehouses/before-style.json` 差异 0（≤1px 判定），两端 `document/body.scrollWidth` 均等于 viewport。元素级与首屏截图为 [south-warehouse-element-1440.png](../output/playwright/xyy-20260915-05/luna/south-warehouse-element-1440.png)、[south-warehouse-element-390.png](../output/playwright/xyy-20260915-05/luna/south-warehouse-element-390.png)、[south-warehouse-1440x900.png](../output/playwright/xyy-20260915-05/luna/south-warehouse-1440x900.png)、[south-warehouse-390x844.png](../output/playwright/xyy-20260915-05/luna/south-warehouse-390x844.png)，原始快照/几何/对比日志见 [browser-1440-snapshot.txt](../output/playwright/xyy-20260915-05/luna/browser-1440-snapshot.txt)、[browser-390-snapshot.txt](../output/playwright/xyy-20260915-05/luna/browser-390-snapshot.txt)、[browser-1440-geometry.json](../output/playwright/xyy-20260915-05/luna/browser-1440-geometry.json)、[browser-390-geometry.json](../output/playwright/xyy-20260915-05/luna/browser-390-geometry.json)、[browser-1440-style-compare.txt](../output/playwright/xyy-20260915-05/luna/browser-1440-style-compare.txt)、[browser-390-style-compare.txt](../output/playwright/xyy-20260915-05/luna/browser-390-style-compare.txt)。
- 独立浏览器确认静音视频在首屏可见时 `currentTime` 从 `5.343932` 增至 `6.120027`、`paused=false`、`muted=true`；FAQ 原生 summary 经 Enter 展开，CTA 经 focus 命中。原始交互与视频日志为 [browser-interactions.txt](../output/playwright/xyy-20260915-05/luna/browser-interactions.txt)、[browser-video-visible.txt](../output/playwright/xyy-20260915-05/luna/browser-video-visible.txt)、[browser-video-state.txt](../output/playwright/xyy-20260915-05/luna/browser-video-state.txt)、[browser-video-play.txt](../output/playwright/xyy-20260915-05/luna/browser-video-play.txt)。

Regression coverage: 覆盖 South 9 地址、原6 features 映射、原5 FAQ/4 stats、首屏媒体/CTA、三业务入口/资源确认/运输参考、无旧六区流程、no-JS、真实 script 阻断、FAQ/CTA 键盘、AstroContainer partial/empty、1440/390 仓库逐元素几何与 overflow；最终相关单测4/4、边界2/2、South E2E10/10、冻结 hash15/15 通过。Sol 已独立完成保护 hash 与其余8路由语义核对，本轮未重复全站矩阵。

Remaining risks: 仅验证本地 `127.0.0.1:4322`、headless Chromium 模拟视口和 AstroContainer 离线输入，未覆盖真实设备、构建产物、部署环境或真实 CMS；未运行 build/fullverify。首轮独立 CLI 曾因无 DISPLAY 无法 headed 启动，headless 独立 session 已完成全部浏览器检查。手机 stat 盒宽差异只在新文档首载回退字体时出现；按与 oracle 相同的桌面加载后 resize 序列为0差异，且可见文本位置/样式通过，记录为未改动字体加载条件限制，不构成实现 FAIL。

Evidence: [keep-warehouses-prep-manifest.json](../output/playwright/xyy-20260915-05/luna/keep-warehouses-prep-manifest.json)、[freeze-hashes-check.txt](../output/playwright/xyy-20260915-05/luna/freeze-hashes-check.txt) 及上述命令日志、JSON、截图。

Handoff: 返回 Sol → Nova；Luna 仅新增本任务独立 evidence、边界 fixture 与本日志，未修改应用实现、既有测试、媒体、依赖、配置、CMS、数据库或外部环境。

### XYY-20260915-06 — South 仓库面板 CSS 独立验证

Task ID: XYY-20260915-06

Result: PASS

Tests performed:

- 按合同仅运行一次现有 South E2E：`PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-redesign-south.spec.ts --project=chromium --project=mobile --workers=1`，10 passed、0 failed、0 skipped；原始日志见 [south-e2e.stdout.txt](../output/playwright/xyy-20260915-06/luna/south-e2e.stdout.txt)。
- 独立 headless Chromium session `luna06` 通过一次循环在 1440×900、390×844 加载页面并采集截图/geometry。四个城市面板均为 `rgb(244, 241, 236)`、四边 `0px`、`box-shadow:none`；仓库列表桌面 2 列、手机 1 列，仓库行和服务说明边线均为 `0px`。9 条名称/地址逐字一致，长地址均在容器内换行，`document/body.scrollWidth` 分别为 1440/390。证据见 [browser-visual.json](../output/playwright/xyy-20260915-06/luna/browser-visual.json)、[south-warehouse-1440.png](../output/playwright/xyy-20260915-06/luna/south-warehouse-1440.png)、[south-warehouse-390.png](../output/playwright/xyy-20260915-06/luna/south-warehouse-390.png)。
- 执行 Terra freeze 清单核对：`sha256sum -c output/playwright/xyy-20260915-06/terra/freeze-hashes.txt`，`south-nodes.css`、South E2E、`docs/TERRA.md`、freeze 文档共 4/4 `OK`，原始输出见 [freeze-hashes-check.txt](../output/playwright/xyy-20260915-06/luna/freeze-hashes-check.txt)。

Regression coverage: 覆盖 4 个暖灰无边框/无阴影城市面板、桌面 2×2/手机单列、9 地址、长文本换行、面板及内部边线、整页 overflow、no-JS、script 阻断、原 South DOM/FAQ/CTA/媒体与现有 E2E 回归。Sol 已独立完成 1297 项保护 hash 及非仓库内容/媒体/metadata/尺寸核对。

Remaining risks: 仅验证本地 `127.0.0.1:4322`、headless Chromium 模拟视口；未运行 build、fullverify、typecheck、单测、AstroContainer、真实 CMS、真实设备或部署环境检查。未发现实现 FAIL 或环境阻塞。

Evidence: [result.json](../output/playwright/xyy-20260915-06/luna/result.json) 及上述原始日志、JSON、截图。

Handoff: 返回 Sol → Nova；Luna 仅新增本任务 `luna/` 证据和本日志，未修改应用实现、业务数据、既有测试逻辑、CMS、数据库或外部环境。

### XYY-20260915-07 — South 业务入口与资源确认 CSS 独立验证

Task ID: XYY-20260915-07

Result: PASS

Tests performed:

- 按合同仅运行一次现有 South E2E：`PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-redesign-south.spec.ts --project=chromium --project=mobile --workers=1`，10 passed、0 failed、0 skipped；原始日志见 [south-e2e.stdout.txt](../output/playwright/xyy-20260915-07/luna/south-e2e.stdout.txt)。
- 独立 headless Chromium session `luna07` 在 1440×900、390×844 各采集业务区实际 geometry 与全页截图。1440 业务内容为 3 列、资源确认内容为 2×2；390 两者均为单列。三项业务标题和四项资源标题逐项存在，业务区边框命中数为 0，资源面板为 `rgb(244, 241, 236)`、四边 `0px`、阴影 `none`；两端均无 sibling overlap，`document/body.scrollWidth` 等于 viewport，9 条仓库地址仍逐字可读。证据见 [browser-visual.json](../output/playwright/xyy-20260915-07/luna/browser-visual.json)、[south-business-1440.png](../output/playwright/xyy-20260915-07/luna/south-business-1440.png)、[south-business-390.png](../output/playwright/xyy-20260915-07/luna/south-business-390.png)。
- 执行 Terra freeze hash 核对。`freeze-hashes.txt` 首行是未标记的 CSS 行数，直接 `sha256sum -c` 会给出格式 warning；去掉该元数据行后，`south-content.css` hash 为 1/1 `OK`，原始结果见 [freeze-hashes-check.txt](../output/playwright/xyy-20260915-07/luna/freeze-hashes-check.txt) 和 [freeze-hash-valid-check.txt](../output/playwright/xyy-20260915-07/luna/freeze-hash-valid-check.txt)。未修改 Terra freeze 文件。

Regression coverage: 覆盖三业务内容三列/单列、四项资源确认 2×2/单列、业务区无横竖边线、资源面板背景/边框/阴影、无覆盖与横溢出、9 地址、no-JS、script 阻断及现有 South E2E。Sol 已独立完成 1298 项保护 hash、业务 HTML、非业务区域、链接、metadata、media 与其他回归。

Remaining risks: 仅验证本地 `127.0.0.1:4322`、headless Chromium 模拟视口；未运行 build、fullverify、单测、AstroContainer、真实 CMS、真实设备或部署环境检查。freeze hash 文件含行数头部，已单独验证有效 hash 行通过；未发现实现 FAIL 或环境阻塞。

Evidence: [result.json](../output/playwright/xyy-20260915-07/luna/result.json) 及上述原始 E2E、geometry JSON、截图和 hash 日志。

Handoff: 返回 Sol → Nova；Luna 仅新增本任务 `luna/` 证据和本日志，未修改应用实现、测试、业务数据、CMS、数据库或外部环境。

### XYY-20260915-08 — South Hero CSS 独立验证

Task ID: XYY-20260915-08

Result: PASS

Tests performed:

- 按合同仅运行指定首项 South E2E：`PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-redesign-south.spec.ts --grep 'south network restores its prior sections' --project=chromium --project=mobile --workers=1`，2 passed、0 failed、0 skipped；原始日志见 [south-hero-e2e.stdout.txt](../output/playwright/xyy-20260915-08/luna/south-hero-e2e.stdout.txt)。
- 独立 headless Chromium session `luna08` 在 1440×900、390×844 实际采集首屏。两端背景均为 `rgb(248, 248, 246)`；视频圆角分别为 32px/24px，保持约 16:9；H1 第一 span 与第二 span 字号比均为 0.66，无重叠；4 个城市胶囊均为 `rgb(237, 237, 232)`、999px 圆角，无重叠或横溢出。视频 `readyState=4`、muted/autoplay/loop/playsInline 均为 true、controls=false，两个视口 currentTime 均推进。证据见 [browser-visual.json](../output/playwright/xyy-20260915-08/luna/browser-visual.json)、[hero-1440.png](../output/playwright/xyy-20260915-08/luna/hero-1440.png)、[hero-390.png](../output/playwright/xyy-20260915-08/luna/hero-390.png)。
- 执行 Terra freeze hash 核对：去除 `freeze-hashes.txt` 首行行数元数据后，3 个有效 hash（`south-layout.css`、`docs/TERRA.md`、freeze 文档）均 `OK`；原始结果见 [freeze-hashes-check.txt](../output/playwright/xyy-20260915-08/luna/freeze-hashes-check.txt) 与 [freeze-hash-valid-check.txt](../output/playwright/xyy-20260915-08/luna/freeze-hash-valid-check.txt)。

Regression coverage: 覆盖指定 South 首项 E2E、两端首屏背景、视频圆角/尺寸/播放属性与时间推进、H1 层级、城市胶囊、文字边界及 overflow。Sol 已独立完成 1298 项保护文件、正文/hero HTML、非 hero 样式、metadata、links 与 video HTML 对比。

Remaining risks: 仅验证本地 `127.0.0.1:4322`、headless Chromium 模拟视口；未运行全套 E2E、build、fullverify、单测、AstroContainer、真实 CMS、真实设备或部署环境检查。freeze hash 文件含行数头部，已单独验证有效 hash 行通过；未发现实现 FAIL 或环境阻塞。

Evidence: [result.json](../output/playwright/xyy-20260915-08/luna/result.json) 及上述原始 E2E、geometry JSON、截图和 hash 日志。

Handoff: 返回 Sol；Luna 仅新增本任务 `luna/` 证据和本日志，未修改应用实现、测试、业务数据、CMS、数据库或外部环境。

### XYY-20260915-09 — South 首屏说明文字减重独立验证

Task ID: XYY-20260915-09

Result: PASS

Tests performed:

- 独立 headless Chromium session `luna09` 在 1440×900、390×844 实际检查说明文字。小标题均为 15px/600、`rgb(72, 76, 74)`；正文均为 15px/400、`rgb(98, 102, 96)`、28.8px 行高；标题与正文间距为 8.8px。正文完整，无覆盖或横向溢出。
- 同时确认原 hero 背景、H1 比例、4 个城市胶囊与视频保持：背景 `rgb(248, 248, 246)`，H1 第一/第二 span 比例 0.66，城市胶囊 4 个，视频 muted/autoplay/loop/playsInline、controls=false，两个视口 currentTime 均推进。
- Freeze SHA-256：`sha256sum -c output/playwright/xyy-20260915-09/terra/freeze-hashes.txt`，`south-layout.css` 为 1/1 `OK`；原始日志见 [freeze-hashes-check.txt](../output/playwright/xyy-20260915-09/luna/freeze-hashes-check.txt)。computed JSON 与截图见 [browser-visual.json](../output/playwright/xyy-20260915-09/luna/browser-visual.json)、[hero-copy-1440.png](../output/playwright/xyy-20260915-09/luna/hero-copy-1440.png)、[hero-copy-390.png](../output/playwright/xyy-20260915-09/luna/hero-copy-390.png)。

Regression coverage: 覆盖两端说明文字字号、字重、颜色、行高、间距、完整性、无覆盖/overflow，并复核主标题、城市胶囊、背景和视频属性。Sol 已独立完成 1298 项保护文件及全文、DOM、SEO、链接、媒体、非首屏样式对比。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 和 headless Chromium 模拟视口；未运行 E2E、build、fullverify、单测、AstroContainer、真实 CMS、真实设备或部署环境检查。未发现实现 FAIL 或环境阻塞。

Evidence: [result.json](../output/playwright/xyy-20260915-09/luna/result.json) 及上述 computed JSON、截图和 hash 日志。

Handoff: 返回 Sol；Luna 仅新增本任务 `luna/` 证据和本日志，未修改应用实现、测试、数据、CMS、数据库或外部环境。

### XYY-20260915-10 — South Hero CMS 长句展示映射独立验证

Task ID: XYY-20260915-10

Result: PASS

Tests performed:

- 按合同运行 `npx vitest run tests/unit/service-redesign-south.test.ts`：5/5 passed；运行指定 South 首项 E2E `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-redesign-south.spec.ts --grep 'south network restores its prior sections' --project=chromium --project=mobile --workers=1`：2/2 passed。原始日志见 [south-unit.stdout.txt](../output/playwright/xyy-20260915-10/luna/south-unit.stdout.txt) 与 [south-hero-e2e.stdout.txt](../output/playwright/xyy-20260915-10/luna/south-hero-e2e.stdout.txt)。
- 独立 headless Chromium session `luna10` 在 1440×900、390×844 确认批准短句精确出现 1 次，旧长句不在 hero，标题原样；intro 左侧 3px 灰竖线、19.2px 左内距，正文 15px/400、`rgb(98, 102, 96)`、27px 行高、5px 上距。两端均无文字覆盖或横溢出。
- 同时确认 hero 背景、H1 比例、4 个胶囊和视频保持；视频 muted/autoplay/loop/playsInline、controls=false，两个视口 currentTime 均推进。wrapper 源码审读确认 `(content.h1sub || content.heroDesc)` 两字段为空时不渲染 intro，`服务内容暂不可用` 分支保留。证据见 [browser-visual.json](../output/playwright/xyy-20260915-10/luna/browser-visual.json)、[wrapper-review.txt](../output/playwright/xyy-20260915-10/luna/wrapper-review.txt)、[hero-intro-1440.png](../output/playwright/xyy-20260915-10/luna/hero-intro-1440.png)、[hero-intro-390.png](../output/playwright/xyy-20260915-10/luna/hero-intro-390.png)。
- `sha256sum -c output/playwright/xyy-20260915-10/terra/freeze-hashes.txt`：五个冻结文件 5/5 `OK`，原始日志见 [freeze-hashes-check.txt](../output/playwright/xyy-20260915-10/luna/freeze-hashes-check.txt)。

Regression coverage: 覆盖精确旧长句映射、短句/空值/自定义值/近似值边界（unit 5/5）、首项 E2E 两端、短句计数、旧句排除、标题/intro 视觉、H1/胶囊/背景/视频、包装条件及 unavailable 分支。Sol 已完成 1294 项保护文件和非 hero/全页内容对比。

Remaining risks: 仅验证本地 `127.0.0.1:4322`、headless Chromium 模拟视口；未连接或写入真实 CMS，未运行 full E2E、build、fullverify、真实设备或部署环境检查。未发现实现 FAIL 或环境阻塞。

Evidence: [result.json](../output/playwright/xyy-20260915-10/luna/result.json) 及上述原始 stdout、computed JSON、wrapper 审读、截图和 hash 日志。

Handoff: 返回 Sol → Nova；Luna 仅新增本任务 `luna/` 证据和本日志，未修改应用实现、测试、CMS、数据库或外部环境。

### XYY-20260915-11 — South 单位映射、公开文案与 FAQ 独立验证

Task ID: XYY-20260915-11

Result: PASS

Tests performed:

- 按合同运行 `npx vitest run tests/unit/service-redesign-south.test.ts`：6/6 passed，原始输出见 [south-unit.stdout.txt](../output/playwright/xyy-20260915-11/luna/south-unit.stdout.txt)。
- 按合同运行 `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-redesign-south.spec.ts --project=chromium --project=mobile --workers=1`：12/12 passed，原始输出见 [south-e2e.stdout.txt](../output/playwright/xyy-20260915-11/luna/south-e2e.stdout.txt)。该次完整运行发生在授权修正 H2 探针之前。
- 将 H2 断言收紧为直接读取两个 locator 元素，并断言元素数为 2；这是测试文件内的最小 QA 修正，未改应用实现。修正后按 `--grep 'south presentation keeps the public copy'` 在 chromium/mobile 定向复测：2/2 passed，见 [south-public-copy-e2e-corrected.stdout.txt](../output/playwright/xyy-20260915-11/luna/south-public-copy-e2e-corrected.stdout.txt)。
- 独立 headless Chromium session `luna11` 复核 1440×900 与 390×844：仓库区桌面 2 列、手机 1 列；业务区桌面 3 业务列及资源 2×2、手机单列；9 个仓库地址逐字一致、可读且无横溢出；warehouse/business H2 分别为桌面 64.8px/900、手机 35.1px/900 且两者相等。FAQ 可见 5 组问答与 FAQPage JSON-LD 一致，South 公开页和 schema 均无内部表达；业务区无分隔线，页面无横向 overflow/重叠。视频保持 muted/autoplay/loop/playsInline、controls=false，两个视口 `currentTime` 均推进；CTA focus 通过。完整 computed/DOM 证据见 [browser-visual.json](../output/playwright/xyy-20260915-11/luna/browser-visual.json)。
- 保存独立仓库与业务区两端截图：[south-warehouse-1440.png](../output/playwright/xyy-20260915-11/luna/south-warehouse-1440.png)、[south-warehouse-390.png](../output/playwright/xyy-20260915-11/luna/south-warehouse-390.png)、[south-business-1440.png](../output/playwright/xyy-20260915-11/luna/south-business-1440.png)、[south-business-390.png](../output/playwright/xyy-20260915-11/luna/south-business-390.png)。截图为目标元素独立捕获；固定工具条在部分原始捕获中可见，不作为页面布局内容判定。hero 两端截图也已保存。
- 冻结 hash：排除测试探针变更后，10 个应用/单测冻结条目全部 `OK`，原始输出见 [freeze-source-hashes-check.txt](../output/playwright/xyy-20260915-11/luna/freeze-source-hashes-check.txt)。完整清单仅 E2E 测试条目因本次授权 QA 修正而 `FAILED`，见 [freeze-hashes-check.txt](../output/playwright/xyy-20260915-11/luna/freeze-hashes-check.txt)；当前测试 hash 单列记录为 [test-hash-after-qa-fix.txt](../output/playwright/xyy-20260915-11/luna/test-hash-after-qa-fix.txt)（`a434072131fd8b443c4827b34daa6ae0c3c5805f09aba9e7c33da45eeefdb6a6`）。

Regression coverage: 覆盖 South 单位映射边界、直接 H2 字号/字重一致性、4 城 9 地址、仓库列布局、业务三列/资源四项、公开文案与 FAQ schema、内部表达清理、页面 overflow/重叠、no-JS/module blocking/CTA focus，以及 hero 视频属性和时间推进。Sol 已完成保护文件、正文/非业务区域、metadata、links、媒体等前后审计，本日志不重复扩展全站矩阵。

Remaining risks: 仅验证复用本地 `127.0.0.1:4322` 的 headless Chromium 模拟视口；未运行 build/fullverify、全站矩阵、真实设备、部署环境或真实 CMS/数据库操作。完整 12 项 E2E 日志在测试探针修正前，修正后的相关场景已在两个项目 2/2 复测通过。若保留该测试修正，Terra freeze manifest 需将 E2E 测试 hash 更新为上述当前值；应用冻结条目无差异。

Evidence: [result.json](../output/playwright/xyy-20260915-11/luna/result.json)、[browser-visual.json](../output/playwright/xyy-20260915-11/luna/browser-visual.json)、原始 Vitest/Playwright stdout、两端仓库/业务截图及 freeze hash 日志。

Handoff: 返回 Sol → Nova；Luna 仅新增本任务 `luna/` 证据、测试文件内授权的 H2 断言修正与本日志，未修改应用实现、CMS、数据库或外部环境。

### XYY-20260915-13 — 华东鞋服云仓改版独立验证（预检 FAIL）

Task ID: XYY-20260915-13

Result: FAIL（预检阻塞，已返回 Sol）

Expected: `EastServiceInfo` 应接收 East 页面 `contentDesc` 并在服务信息区展示；冻结源码须先通过 Astro 类型检查，才能进入 East 浏览器验收。

Actual: `npx astro check` 在 `src/components/service/redesign/EastInventoryPage.astro:38` 报 `TS2322`：调用 `<EastServiceInfo {stats} />` 缺少 Props 要求的 `contentDesc`。4322 路由虽返回 HTTP 200，但实际 `east-service-info` header 未输出 route 的 contentDesc 段落。

Reproduction: 已执行 `npx astro check`；并以 `curl --max-time 10 -sS ... http://127.0.0.1:4322/huadong-xiefu-yuncang` 做只读响应核对。原始证据见 [astro-check.stdout.txt](../output/playwright/xyy-20260915-13/luna/astro-check.stdout.txt)、[east-route-curl.stdout.txt](../output/playwright/xyy-20260915-13/luna/east-route-curl.stdout.txt)、[east-route-response.html](../output/playwright/xyy-20260915-13/luna/east-route-response.html) 与 [preflight-fail.json](../output/playwright/xyy-20260915-13/luna/preflight-fail.json)。

Likely affected area: `EastInventoryPage.astro` 到 `EastServiceInfo.astro` 的 prop wiring/`contentDesc` 展示；自定义 contentDesc 可能丢失，且当前类型检查失败。

Severity: HIGH（冻结验收阻塞；不是仅视觉差异）。Luna 未修改应用实现；依赖当前冻结源码的完整 East E2E、AstroContainer/partial fixture 和浏览器矩阵暂停，等待 Terra 定向修复及 Sol 新 freeze。

### XYY-20260915-13 — 华东鞋服云仓改版独立复测

Task ID: XYY-20260915-13

Result: PASS（返工 1 新 freeze 后复测；首轮缺 `contentDesc` 的 FAIL 记录保留在本节前）

Tests performed:

- East 单测 `npx vitest run tests/unit/service-redesign-east.test.ts`：4/4 passed，覆盖精确 legacy → public 映射、空/自定义/近似值原样保留与输入 immutable、6 项 feature 分组各一次、未知 feature/stat 和 unavailable 判定。原始输出：[east-unit.stdout.txt](../output/playwright/xyy-20260915-13/luna/east-unit.stdout.txt)。
- 真实 AstroContainer 边界夹具 `npx vitest run --config output/playwright/xyy-20260915-13/luna/service-redesign-east-render.vitest.config.ts`：3/3 passed，覆盖全空、局部未知 feature/stat、自定义 contentDesc/FAQ，以及空 contentDesc/空 stats 不生成 service-info。原始输出：[east-render.stdout.txt](../output/playwright/xyy-20260915-13/luna/east-render.stdout.txt)。
- `npx astro check`：491 files，0 errors/0 warnings/0 hints；局部 Prettier、ESLint 通过。原始输出：[astro-check-final.stdout.txt](../output/playwright/xyy-20260915-13/luna/astro-check-final.stdout.txt)、[format-check.stdout.txt](../output/playwright/xyy-20260915-13/luna/format-check.stdout.txt)、[eslint-check.stdout.txt](../output/playwright/xyy-20260915-13/luna/eslint-check.stdout.txt)。
- East E2E：`PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-redesign-east.spec.ts --project=chromium --project=mobile --workers=1`，4/4 passed；共享矩阵：`PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-pages.spec.ts --grep 'shared service landing layout renders every visual variant' --project=chromium --project=mobile --workers=1`，2/2 passed。原始输出：[east-e2e.stdout.txt](../output/playwright/xyy-20260915-13/luna/east-e2e.stdout.txt)、[shared-service-pages-east-matrix.stdout.txt](../output/playwright/xyy-20260915-13/luna/shared-service-pages-east-matrix.stdout.txt)。
- 独立 CLI session `luna13` 复核 1440×900、768×900、390×844：七区顺序正确；3 仓地址逐字、完整可读；6 feature、3 业务服务、3 协作项、2 服务信息卡、5 FAQ 与 FAQPage schema 对齐；Service description 与 meta 一致；公开页面无内部表达，装饰边线为 0，地址无重叠，document scrollWidth 等于 viewport；CTA 为 `/contact`；视频 source/poster、muted/autoplay/loop/playsInline、controls=false 和三个视口时间推进均通过。证据：[browser-independent.json](../output/playwright/xyy-20260915-13/luna/browser-independent.json)。
- 保存三端独立全页截图：[east-luna-1440.png](../output/playwright/xyy-20260915-13/luna/east-luna-1440.png)、[east-luna-768.png](../output/playwright/xyy-20260915-13/luna/east-luna-768.png)、[east-luna-390.png](../output/playwright/xyy-20260915-13/luna/east-luna-390.png)。
- 新 Terra freeze SHA-256：17/17 `OK`，原始输出：[freeze-hashes-check.txt](../output/playwright/xyy-20260915-13/luna/freeze-hashes-check.txt)；source-freeze.json 同样 17/17 OK。Terra 行预算记录已审阅，合计 1107 行，未发现本次范围内预算阻塞。

Regression coverage: 覆盖 East 页面 7 区结构、三仓地址、6 feature/4 stats/5 FAQ、精确展示映射和空/自定义/未知边界、真实组件输出、FAQ schema/meta、1440/768/390 排版、无边线/overflow/遮挡、键盘 FAQ、no-JS、CTA、hero 视频静音循环播放，以及共享 service landing 的 chromium/mobile 矩阵。Sol 已完成保护文件、其他路由、SEO、links、media 与前后源审计，本次不重复全站矩阵。

Remaining risks: 验证限复用本地 `127.0.0.1:4322` 与 headless Chromium 模拟视口；未运行 build/fullverify、无关全站测试、真实设备、部署、真实 CMS 写入或数据库操作。首轮 `EastServiceInfo` 缺 `contentDesc` 的类型/局部输出 FAIL 已由 Terra 定向修复并在新 freeze 后通过 Astro check、AstroContainer 与浏览器验证；不代表历史 FAIL 被隐藏。

Evidence: [result.json](../output/playwright/xyy-20260915-13/luna/result.json) 及上述原始命令日志、JSON、截图、freeze hash 和首轮 [preflight-fail.json](../output/playwright/xyy-20260915-13/luna/preflight-fail.json)。

Handoff: 返回 Sol → Nova；Luna 仅修改授权 East 测试/fixture、`docs/LUNA.md` 与 `13/luna` 证据，未修改应用实现、CMS、数据库、部署环境或外部系统。

### XYY-20260916-03 — 直播电商仓配七区独立验证（首轮 FAIL）

Task ID: XYY-20260916-03

Result: FAIL

Expected: 仅有自定义 `contentDesc` 的 CMS 内容应保留原文，不补出无关的场次、库存或 CTA 固定业务段；768px hero/库存布局及 MCN 四组标题、正文应保持可读分组；库存准确率指标使用客户语言，限定解释放在 FAQ。

Actual: AstroContainer 传入仅含 `contentDesc`、空 features/stats/FAQs 后，仍输出 `live-stages`、三段固定场次文案、静态库存接入区和 CTA；contentDesc-only 回归测试 1 项失败。768px 页面仍使用双栏，hero 文案宽 303px、视频宽 379px；库存外层宽 720px，其中标题 224px、内容块 450px。四组 MCN 的 `b` 与 `span` 均为 inline 且纵坐标相同，标题与说明连在一行。当前库存统计描述为“库存准确率 · 仓内库存准确率，不表示同步速度或零超卖”。

Reproduction: `npx vitest run --config output/playwright/xyy-20260916-03/luna/live-render.vitest.config.ts`：1 failed，失败位置为 `tests/unit/service-redesign-live-render.test.ts:36`；`npx vitest run tests/unit/service-redesign-live.test.ts`：2 passed；`PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-redesign-live.spec.ts --project=chromium --project=mobile --workers=1`：4 passed；本地 Live 路由 HTTP 200。

Evidence: [result.json](../output/playwright/xyy-20260916-03/luna/result.json)、[live-render.stdout.txt](../output/playwright/xyy-20260916-03/luna/live-render.stdout.txt)、[live-e2e.stdout.txt](../output/playwright/xyy-20260916-03/luna/live-e2e.stdout.txt)、[live-unit.stdout.txt](../output/playwright/xyy-20260916-03/luna/live-unit.stdout.txt)、[rendered-stats.txt](../output/playwright/xyy-20260916-03/luna/rendered-stats.txt)、三端视口截图 [1440](../output/playwright/xyy-20260916-03/luna/live-1440.png)、[768](../output/playwright/xyy-20260916-03/luna/live-768.png)、[390](../output/playwright/xyy-20260916-03/luna/live-390.png)；Sol 的局部截图 [tablet-hero](../output/playwright/xyy-20260916-03/tablet-hero.png)、[tablet-inventory](../output/playwright/xyy-20260916-03/tablet-inventory.png)、[mobile-mcn](../output/playwright/xyy-20260916-03/mobile-mcn.png)。当前相关源码/测试哈希见 [source-hashes-at-fail.txt](../output/playwright/xyy-20260916-03/luna/source-hashes-at-fail.txt)。

Likely affected area: `LiveCommercePage.astro`/`content-presence.ts` 的可用内容门控、`LiveStages.astro` 与 `LiveSync.astro` 的固定区域门控、`LiveMcn.astro` 与 Live CSS 的标题/正文排版、`live-public-copy.ts` 的库存指标说明。

Severity: MEDIUM（CMS 局部内容会带出无关默认业务段，并存在平板可读性与公开指标文案问题）。

Tests performed: 当前 Live 单测 2/2、Chromium/mobile 指定 E2E 4/4 通过；新增 AstroContainer contentDesc-only 回归复现 1/1 失败。截图使用本地 headless Chromium 模拟视口。

Regression coverage: 现有测试覆盖分组、390px 常规页面和 360px no-JS 可见性；新增组件边界测试复现局部 CMS 数据导致固定内容泄漏。

Remaining risks: 按 Sol 要求在首轮 FAIL 后停止扩展旧版本验证。stage 方向键/Home/End/Enter/Space、reduced-motion、完整 FAQ 与 Schema 一致性、三端完整验收和真实设备尚待同一 Task ID 返工后复测。本轮未运行全量 verify/build，未执行 CMS/数据库写入、部署或生产检查。

Handoff: 已返回 Sol 等待 Terra 定向修复；Luna 仅新增授权范围内的一项组件回归测试、日志与本任务证据，未修改应用实现。

### XYY-20260916-03 — 直播电商仓配七区独立复测 1

Task ID: XYY-20260916-03

Result: FAIL（返工版复测发现两项交互验收缺口；本轮按 Sol 指示停止对该版本继续验证）

Expected: 阶段面板切换有 180ms 淡入并尊重 reduced-motion；禁用 JavaScript 时阶段正文仍可读，且不显示无效 tab 控件。

Actual: 本轮记录的冻结快照中，阶段切换没有正常动效要求的 180ms 淡入；无 JS 时 SSR tablist 按钮仍可见，但脚本未运行、没有交互处理。上述两项是本轮确认的产品 FAIL。原首轮 `contentDesc-only` 门控、响应式布局、MCN 排版与指标文案问题属于此前记录；Sol 已完成对应视觉复核，本条不重复认定。

Reproduction: 观察快照来源为 [scope-check.json](../output/playwright/xyy-20260916-03/scope-check.json) 中 15 项应用源文件 hash。当前 Live E2E 文件已加入淡入与无 JS tablist 断言，但本轮停测前未执行这组新断言；此前 [live-e2e.stdout.txt](../output/playwright/xyy-20260916-03/luna/live-e2e.stdout.txt) 的 4/4 是旧断言的历史结果，不作为本次两项验收通过证据。

Evidence: [retest-1-result.json](../output/playwright/xyy-20260916-03/luna/retest-1-result.json)、[live-render-retest.stdout.txt](../output/playwright/xyy-20260916-03/luna/live-render-retest.stdout.txt)、[live-unit-retest.stdout.txt](../output/playwright/xyy-20260916-03/luna/live-unit-retest.stdout.txt)、[prettier-retest.stdout.txt](../output/playwright/xyy-20260916-03/luna/prettier-retest.stdout.txt)。真实 AstroContainer 专用夹具已移出默认 `tests/unit` 收集目录，位于 `output/playwright/xyy-20260916-03/luna/live-render.test.ts`，通过专用 Astro Vitest config 运行；未修改共享 Vitest 配置。

Tests performed: AstroContainer CMS 边界测试 4/4 passed，覆盖 contentDesc-only、FAQ-only、full empty、partial unknown/empty FAQ。纯映射单测 3 passed、1 failed；失败是新增测试夹具从 `oldContent` 展开后仍留下应被映射的 exact 旧文案，不能据此判为应用缺陷。局部 Prettier 命令报告两个 Live 测试文件 unchanged。E2E 新断言、默认 `npm test` 收集、完整键盘交互和最终三视口矩阵均未运行。

Likely affected area: `LiveStages.astro` / `live-stages.ts` / Live CSS 的 no-JS tablist 门控与面板淡入实现。

Severity: MEDIUM。

Remaining risks: 源码快照以 `scope-check.json` 内 15 项应用 hash 为准；随后观察到相关工作树文件已有变动，本条不宣称那些后续变动已验证。纯映射夹具和新 E2E 断言尚未完成定向修整/执行。最终冻结版需再测点击、方向键、Home/End、Enter/Space、reduced-motion、1440/768/390、七区/feature/stat/FAQ 与 Schema、视频属性及完整 CMS 边界。

### XYY-20260916-03 — 直播电商仓配七区独立最终复测

Task ID: XYY-20260916-03

Result: PASS

Tests performed:

- `npx vitest run tests/unit/service-redesign-live.test.ts`：1 file，4/4 tests passed。将 preserve fixture 中继承的旧文案字段改成自定义或空值后，输入保持断言通过。
- `npx vitest run --config output/playwright/xyy-20260916-03/luna/live-render.vitest.config.ts`：1 file，4/4 passed，覆盖 contentDesc-only、FAQ-only、全空、partial unknown/empty FAQ。
- `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-redesign-live.spec.ts --project=chromium --project=mobile --workers=1`：初次运行4/4 passed。复核发现 tablet geometry 读取时 viewport 已是390px；测试断言现先显式设为768px，再设回390px检查移动 tab。
- 修正后的定向复测 `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-redesign-live.spec.ts --project=chromium --project=mobile --workers=1 --grep="controls, content, media, and responsive layout"`：2/2 passed。no-JS 两项在上述完整矩阵4/4中通过，且本次测试定位修正未改变 no-JS 用例。点击、上下/左右方向键、Home/End、Enter/Space 的焦点与选中状态、180ms fade、reduced-motion、no-JS 三面板与 tablist 隐藏、FAQ/JSON-LD 同文、视频属性、1440/768/390 横溢出、768 hero/库存纵排及 MCN 标题/正文块均通过。
- `npx prettier --check tests/unit/service-redesign-live.test.ts tests/e2e/service-redesign-live.spec.ts` 与 `npx eslint tests/unit/service-redesign-live.test.ts tests/e2e/service-redesign-live.spec.ts`：均通过；E2E 文件为 186 行。
- 对 `final-source-hashes.json` 中 15 项应用源码逐项复算并与 `scope-check.json` 比较：0 mismatch；排序映射汇总 SHA-256 为 `b67af007abbeead5d3fdd8b387237815dbc9e09db0839cad42732f23ba008f2f`。

Regression coverage: 本轮新增/收紧 stage 键盘激活与焦点、左右/上下方向键、Home/End、动画时长/减少动效、禁用 JS 后全部阶段正文可见、FAQ JSON-LD 与页面正文完全对应、七区/六能力/四统计/五 FAQ、视频自动静音循环属性，以及三视口横溢出和 768px 纵向排版断言。AstroContainer 边界矩阵仍位于 task evidence 目录，不进入默认 Vitest 收集。

Remaining risks: 浏览器验证复用已运行的本地 `127.0.0.1:4322`，headless Chromium 使用模拟视口；没有真实设备检查。本轮未核实该服务实际连接的 CMS 状态；CMS 边界使用离线 AstroContainer fixtures 验证，未写入 CMS。没有运行 `npm run verify`、build、数据库操作、部署或生产检查。Sol 的 `typecheck-final.txt`（497 files、0 diagnostics）、路由前后对比 `route-comparison.json` 与已审阅桌面/平板/手机截图作为补充证据，本轮未重复这些检查。

Evidence: [final-result.json](../output/playwright/xyy-20260916-03/luna/final-result.json)、[final-validation.stdout.txt](../output/playwright/xyy-20260916-03/luna/final-validation.stdout.txt)、[live-unit-final.stdout.txt](../output/playwright/xyy-20260916-03/luna/live-unit-final.stdout.txt)、[live-render-final.stdout.txt](../output/playwright/xyy-20260916-03/luna/live-render-final.stdout.txt)、[live-e2e-final.stdout.txt](../output/playwright/xyy-20260916-03/luna/live-e2e-final.stdout.txt)、[live-e2e-final-retest.stdout.txt](../output/playwright/xyy-20260916-03/luna/live-e2e-final-retest.stdout.txt)、[final-source-hashes.json](../output/playwright/xyy-20260916-03/final-source-hashes.json)、[desktop-final.png](../output/playwright/xyy-20260916-03/desktop-final.png)、[tablet-hero-final.png](../output/playwright/xyy-20260916-03/tablet-hero-final.png)、[tablet-inventory-final.png](../output/playwright/xyy-20260916-03/tablet-inventory-final.png)、[mobile-mcn-final.png](../output/playwright/xyy-20260916-03/mobile-mcn-final.png)。首次 FAIL 与返工复测 FAIL 记录均保留；返工结果 JSON 已从误放的 `task/luna/` 移至本任务 Luna evidence 目录并修复原日志链接。

Handoff: 独立最终验证 PASS，返回 Sol 进入 Nova Review；仅修改授权测试、日志与本任务证据，没有修改应用实现、共享测试配置、CMS、数据库或部署环境。

Handoff: 已返回 Sol；测试和应用源均未在本轮报告过程中改写。旧版首轮 FAIL 和本条 retest 结果分别保留，未覆盖历史证据。

### XYY-20260917-02 — 鞋服云仓八区改版独立验证

Task ID: XYY-20260917-02

Result: PASS

Tests performed:

- 初轮独立复现并报告 768px 履约 tab 缺陷：tablist `scrollWidth=2037`、`clientWidth=672`，三个按钮均宽672且后两项超出可视区，`aria-orientation="vertical"` 与横向布局不符。Terra 按原 Task ID 仅修复 `responsive.css` 与 `footwear-page.ts`，复测已通过。
- `npx vitest run tests/unit/footwear-content.test.ts`：1 file、2/2 passed，覆盖 exact 映射、q+a 配对、输入不可变、custom/near/unknown、重排分类与未知统计保留。
- `node output/playwright/xyy-20260917-02/fixtures/astro-container-boundaries.mjs`：AstroContainer 8/8 场景通过，覆盖 empty、description-only、contentDesc-only、FAQ-only、unknown-only、partner-only，以及删 FAQ 后完整能力和未知 feature/stat；脚本含失败即退出断言。
- `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/footwear-page.spec.ts --project=chromium --project=mobile --workers=1`：8/8 passed。覆盖八区、六能力、四指标、五 FAQ、Service/metadata/FAQ Schema 同源、四段原视频属性与比例、切换实际播放、鼠标/键盘/Home/End/focus、reduced-motion、no-JS、链接与横溢出。
- E2E 断点矩阵 1440/961/960/768/390/360 均通过；最终 768/960/390/360 tablist 横溢出为0、三个胶囊完整可见，960及以下 `aria-orientation=horizontal`，961/1440 为 vertical。原始证据见 `retest-*.json`。
- `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-pages.spec.ts --grep 'shared service landing layout' --project=chromium --project=mobile --workers=1`：共享矩阵 2/2 passed。
- 测试与 fixture `npx prettier --check`、`npx eslint` 均通过；Terra `source-sha256.manifest` 逐项复算 20/20 OK，聚合冻结 hash `c4fd16f4e9504b90a41ef75b76157c40c1b9efa3e0859b75b8cd329b365c973b`；测试/fixture 最终 hash 记录于 `final-test-fixture-hashes.txt`。

Regression coverage: 鞋服八区结构和内容去重、exact 双门控映射、未知/空/部分 CMS 边界、FAQ q+a 与 Schema、四视频原资源和实际播放、履约 tab 鼠标键盘与 no-JS、reduced-motion、1440/961/960/768/390/360 响应式几何、共享十路服务 landing 矩阵。未修改业务源码；仅新增/维护合同内单测、E2E、输出 fixture/config 与本日志。

Remaining risks: 浏览器为本地 `127.0.0.1:4322` 的 headless Chromium 与 mobile 模拟视口，未覆盖真实设备、生产环境和真实 CMS 连接；未运行全量 `npm run verify`、build、部署、CMS/数据库操作。旧 `service-redesign-live.spec.ts:52` implicit-any 与既有非本 Scope maintenance 预算错误未纳入本次结论。

Evidence: [footwear-unit-final.stdout.txt](../output/playwright/xyy-20260917-02/luna/footwear-unit-final.stdout.txt)、[astro-container-final.stdout.txt](../output/playwright/xyy-20260917-02/luna/astro-container-final.stdout.txt)、[footwear-e2e-final2.stdout.txt](../output/playwright/xyy-20260917-02/luna/footwear-e2e-final2.stdout.txt)、[shared-service-matrix.stdout.txt](../output/playwright/xyy-20260917-02/luna/shared-service-matrix.stdout.txt)、[desktop-contract-final.json](../output/playwright/xyy-20260917-02/luna/desktop-contract-final.json)、[tablet-tabs-bug.json](../output/playwright/xyy-20260917-02/luna/tablet-tabs-bug.json)、[final-source-hash-check.stdout.txt](../output/playwright/xyy-20260917-02/luna/final-source-hash-check.stdout.txt)、[final-test-fixture-hashes.txt](../output/playwright/xyy-20260917-02/luna/final-test-fixture-hashes.txt)。

Handoff: 返回 Sol → Nova；待 Nova Review。仅写入授权测试、输出 fixture/config 和本角色日志，未修改应用实现、CMS、数据库、生产环境或部署。

### XYY-20260917-02 — Nova 门控返工独立复测

Task ID: XYY-20260917-02

Result: PASS

Tests performed:

- `node output/playwright/xyy-20260917-02/fixtures/astro-container-boundaries.mjs`：14 个 AstroContainer 渲染场景通过（8 个空/部分/完整基础场景，另对六项已知能力逐项执行“缺项 + 同组重复项”矩阵）。每个缺项均未错误启用 `footwear-fulfillment`、`footwear-returns`、`footwear-cta`；完整六能力加额外重复能力与 unknown feature/stat 仍保留标准业务区及未知条目，输入序列未被渲染修改。
- `node output/playwright/xyy-20260917-02/fixtures/service-landing-gates.mjs`：2 个真实 `ServiceLanding.astro` 离线渲染通过。`presentation=footwear` 配合错误 slug 渲染 classic body、保留 fallback SEO title/canonical；精确 `xiefu-yuncang` 才渲染 Footwear body。
- `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/footwear-page.spec.ts --grep "full page" --project=chromium --project=mobile --workers=1`：2/2 passed，定向覆盖八区内容、SEO/Service/FAQ JSON-LD 同源、四视频元数据与实际页面。
- `PLAYWRIGHT_PORT=4322 npx playwright test tests/e2e/service-pages.spec.ts --grep "shared service landing layout" --project=chromium --project=mobile --workers=1`：2/2 passed，共享服务矩阵回归。
- `npx vitest run tests/unit/footwear-content.test.ts`：2/2 passed。测试/fixture Prettier、ESLint 与 `git diff --check` 均通过。
- Terra `source-sha256.manifest`：20/20 OK；本次冻结聚合 hash 为 `f7049a4bf2da4b9d6d2e35810351332dd19e8ffeeddcbeb1e62771fa31997bb8`。测试/fixture hash 见 `final-test-fixture-hashes.txt`，本轮原始日志 hash 见 `final-raw-log-hashes-nova.txt`。

Regression coverage: 沿用此前已通过的 1440/961/960/768/390/360 响应式 tab 可见性、横溢出为0、aria orientation、键盘、no-JS、reduced-motion 与鼠标切换证据；本轮只对 Nova 改动的内容门控、slug/presentation 双门控、主页面内容/SEO 及共享矩阵执行定向回归。未修改应用实现。

Remaining risks: 浏览器为本地 `127.0.0.1:4322` 的 headless Chromium 与 mobile 模拟视口，未覆盖真实设备、生产环境或真实 CMS 连接；CMS 边界为纯离线 AstroContainer mock，未写入 CMS。未运行全量 `npm run verify`、build、部署、CMS/数据库操作。旧 `service-redesign-live.spec.ts:52` implicit-any 与既有非本 Scope maintenance 预算错误仍不纳入本结论。

Evidence: [astro-container-nova-final.stdout.txt](../output/playwright/xyy-20260917-02/luna/astro-container-nova-final.stdout.txt)、[service-landing-gates-nova-final.stdout.txt](../output/playwright/xyy-20260917-02/luna/service-landing-gates-nova-final.stdout.txt)、[footwear-e2e-nova-content-seo.stdout.txt](../output/playwright/xyy-20260917-02/luna/footwear-e2e-nova-content-seo.stdout.txt)、[shared-service-matrix-nova.stdout.txt](../output/playwright/xyy-20260917-02/luna/shared-service-matrix-nova.stdout.txt)、[footwear-unit-nova-final.stdout.txt](../output/playwright/xyy-20260917-02/luna/footwear-unit-nova-final.stdout.txt)、[final-source-hash-check-nova.stdout.txt](../output/playwright/xyy-20260917-02/luna/final-source-hash-check-nova.stdout.txt)、[final-test-fixture-hash-check-nova.stdout.txt](../output/playwright/xyy-20260917-02/luna/final-test-fixture-hash-check-nova.stdout.txt)、[final-test-fixture-hashes.txt](../output/playwright/xyy-20260917-02/luna/final-test-fixture-hashes.txt)、[final-raw-log-hashes-nova.txt](../output/playwright/xyy-20260917-02/luna/final-raw-log-hashes-nova.txt)。

Handoff: Nova 门控返工独立复测 PASS，返回 Sol → Nova Review；仅修改授权测试/fixture 与本角色日志，未修改应用实现、CMS、数据库、生产环境或部署。

### XYY-20260917-03 — 鞋服页三处展示微调独立复测

Task ID: XYY-20260917-03

Result: PASS

Tests performed:

- 使用独立 headless Chromium 对 `http://127.0.0.1:4322/xiefu-yuncang` 在 1440、768、390、360 宽度取证。四端页面与 body `scrollWidth/clientWidth` 均相等；首屏 `.footwear-hero__partner` 为 0 且首屏不含 `150+`，标题、介绍、胶囊、CTA、hero 视频保留。
- CTA 四端均为 `left=0`、`width=viewport`、`border-radius=0px`；内容安全内边距 1440/768 为 64/48px，390/360 为 16/16px，背景为浅灰。履约步骤在 1440/768 均为 3 列，在 390/360 均为单列，无文字碰撞。
- 在四个视口逐一点击 01/02/03 三个 tab，共 12 次阶段切换。三个阶段标题、短标题、灰色说明逐字与原内容一致；三个视频 source/poster、autoplay、loop、muted、playsInline、无 controls 均保持，激活后 `currentTime` 实际推进。
- 页面链接 href/文字数组与任务 browser-before 基线完全一致。1440 首阶段三列标题 top 均为 `3350.28125px`、说明 top 均为 `3376.203125px`，对齐返工通过。
- Terra `source-sha256.manifest`：7/7 `OK`；最终冻结 manifest 聚合 hash 为 `1969213c8cb22af20571a8d08ac0e822c43206ea3795d7804df73ac10b1e7ed1`。原始浏览器 JSON/log、几何对齐 JSON、截图及 evidence hashes 均保存在本任务 Luna 目录。

Regression coverage: 仅覆盖合同指定的首屏 partner 行、履约标题/步骤列布局、合作准备 CTA 全宽/方角/安全边距、四端 overflow/碰撞、三 tab 切换、原文数字与条件、视频属性与实际播放、页面链接和 7 个冻结源文件。未新增持久测试，未修改应用实现。

Remaining risks: 浏览器为本地 headless Chromium 与模拟视口，未覆盖真实设备、生产环境或真实 CMS；未运行全量 unit/E2E、build、`npm run verify`、CMS/数据库操作或部署。截图包含本地固定导航/工具条时，仅按目标元素几何判定，不作为目标区域内容。

Evidence: [browser-final.stdout.txt](../output/playwright/xyy-20260917-03/luna/browser-final.stdout.txt)、[browser-final.json](../output/playwright/xyy-20260917-03/luna/browser-final.json)、[alignment-final.json](../output/playwright/xyy-20260917-03/luna/alignment-final.json)、[source-hash-check.txt](../output/playwright/xyy-20260917-03/luna/source-hash-check.txt)、[evidence-sha256.txt](../output/playwright/xyy-20260917-03/luna/evidence-sha256.txt)，以及 `hero-*`, `fulfillment-*`, `cta-*`, `page-*` 四端截图。

Handoff: 独立复测 PASS，返回 Sol；仅写入授权 task/Luna 证据与本日志，未修改源代码、测试、CMS、数据库或外部环境。

### XYY-20260917-04 — 鞋服页合作准备 CTA 独立复测

Task ID: XYY-20260917-04

Result: PASS

Tests performed:

- 独立 headless Chromium 对本地 `/xiefu-yuncang` 在 1440/768/390/360 取证；四端 CTA 均为全宽浅灰背景，`left=0`、宽度等于 viewport、`border-radius=0px`，页面无横向溢出或 CTA 内容碰撞。
- 1440px `.footwear-cta__inner` 为两栏；768/390/360 为单栏纵排。三项资料标签与新说明逐项可读：`SKU与品类/商品品类、款式与尺码`、`销售渠道/主要销售平台与门店`、`日常与峰值单量/日常订单量与活动预估`。
- 四端动态 `contentDesc` 和原费用/服务条件均逐字保留；三个 CTA 链接 href/text 与基线一致。通过键盘焦点检查，四端三个链接均匹配 `:focus-visible`，outline 为 3px solid、4px offset；未提交表单或触发外部写入。
- Terra 6 文件 manifest：6/6 `OK`；聚合 hash 为 `bb232ab93b707b3740df63a39c3d77d5863f2843e459eb6b22db5376b64ee8f0`。浏览器原始 JSON、4 张 CTA 截图、source/diff/evidence hash 已保存于本任务 Luna 目录。

Regression coverage: 仅覆盖合同指定 CTA 全宽/灰底/安全边距、桌面两栏与小屏纵排、三项标签说明、动态内容与费用条件、链接、焦点可见性及四端 overflow/碰撞。其他七区、head/media/links 基线由 Sol 独立核对；未新增永久测试、未修改应用实现。

Remaining risks: 仅验证本地 headless Chromium 模拟视口，未覆盖真实设备、生产环境或真实 CMS；未运行全量 unit/E2E、build、`npm run verify`、CMS/数据库操作或部署。

Evidence: [browser-final.stdout.txt](../output/playwright/xyy-20260917-04/luna/browser-final.stdout.txt)、[browser-final.json](../output/playwright/xyy-20260917-04/luna/browser-final.json)、[source-hash-check.txt](../output/playwright/xyy-20260917-04/luna/source-hash-check.txt)、[diff-check.txt](../output/playwright/xyy-20260917-04/luna/diff-check.txt)、[evidence-sha256.txt](../output/playwright/xyy-20260917-04/luna/evidence-sha256.txt) 及 `cta-1440.png`、`cta-768.png`、`cta-390.png`、`cta-360.png`。

Handoff: 独立复测 PASS，返回 Sol；仅写入本任务 Luna 证据与本日志，未修改源代码、测试、CMS、数据库或外部环境。

### XYY-20260917-05 — 统一全站底部转化区 QA 预检准备

Task ID: XYY-20260917-05

Result: PREPARED（Terra 尚未最终冻结，本条不作 PASS/FAIL 结论）

Tests performed: 完成一次性浏览器脚本、AstroContainer 边界脚本、选择器与四端/961 路由矩阵清单；`node --check` 两个脚本通过，脚本与清单 `npx prettier --check` 通过，`git diff --check` 通过。未执行未冻结源码的浏览器验收、CMS、数据库、表单提交或生产操作。

Prepared coverage: 1440/390 覆盖 `routes.json` 全 16 路由；768/360 覆盖 Footwear、退货质检、后整修复、华东、首页 spot；961 覆盖广州、云道、案例详情、新闻长标题。脚本检查最外层 CTA 单一性、全宽灰底、安全边距、桌面分栏/小屏堆叠、白色圆角资料卡、黑橙标题、白字橙色按钮、横竖装饰线、overflow/碰撞、baseline href/text、repair 四项、East 动态 feature、首页电话、FAQ toggle、no-JS 与键盘 focus-visible。`conversion-container-boundaries.mjs` 覆盖 shared CTA 旧必填 props、空 optional、四项资料和自定义 East feature。

Remaining risks: 必须等待 Terra 最终 source manifest 后再运行两个 disposable harness 并取截图；当前没有对未冻结源码宣称 PASS。陈旧 `conversion-cta.spec.ts` 未运行，也未修改任何实现或永久测试。

Evidence: [cta-browser-qa.mjs](../output/playwright/xyy-20260917-05/luna/cta-browser-qa.mjs)、[conversion-container-boundaries.mjs](../output/playwright/xyy-20260917-05/luna/conversion-container-boundaries.mjs)、[qa-preflight.md](../output/playwright/xyy-20260917-05/luna/qa-preflight.md)、[preflight-validation.txt](../output/playwright/xyy-20260917-05/luna/preflight-validation.txt)、[preflight-hashes.txt](../output/playwright/xyy-20260917-05/luna/preflight-hashes.txt)。

Handoff: QA harness 已准备好，等待 Sol 通知 Terra 最终 freeze 后执行；仅写入授权 task/Luna 目录与本日志，未修改应用实现、测试、CMS、数据库或外部环境。

### XYY-20260917-05 — 统一全站底部转化区最终独立复测

Task ID: XYY-20260917-05

Result: PASS

Tests performed:

- Terra 最终 13 文件 `source-sha256.manifest` 逐项 `sha256sum -c`：13/13 `OK`；冻结 aggregate hash 为 `d07daf66704560237c50e34c9320ed5416e2a46abbb497ada6e70177a940c3ad`。
- `node output/playwright/xyy-20260917-05/luna/conversion-container-boundaries.mjs`：4/4 AstroContainer 边界场景通过，覆盖旧 API 完整 props、空可选描述/条件、四项资料和自定义 East feature。
- `node output/playwright/xyy-20260917-05/luna/cta-browser-qa.mjs`：46/46 浏览器矩阵通过（16 路由×1440/390，Footwear/退货/后整/华东/首页×768/360，广州/云道/案例详情/新闻×961）。各路由 CTA 的全宽/浅灰底、安全边距、桌面两栏与小屏单列、白色圆角资料卡、黑橙标题、白字橙色按钮、无装饰伪元素、无碰撞/横溢出和链接 href/访问文本均通过。
- 同一矩阵的 computed readability 断言通过：eyebrow/标题强调色、说明正文、资料 detail、费用条件均可读；`/wuliu-shuzihua` 390px 说明正文为共享 CTA 预期 `rgb(93,90,85)`、16px，未再受旧 `digital-proof p` 样式覆盖。FAQ 行为 12/12、no-JS 3/3、键盘 focus-visible 及首页电话/Repair/East 动态条目断言通过。
- 探针 `node --check`、Prettier `--check` 与 `git diff --check` 通过；未运行陈旧 `conversion-cta.spec.ts`，未新增永久测试。浏览器原始输出、Container 输出、最终 hash、预检日志、390px 截图和证据 hash 见本任务 Luna 目录。

Regression coverage: 统一 ConversionCTA 16 路由的 1440/390 主矩阵及 768/360/961 定向断点；覆盖 full-width block、panel/CTA 样式、正文颜色可读性、dynamic East feature、Repair 四项资料、Home 电话链接、FAQ toggle、no-JS、focus-visible、原始链接和 overflow。Sol 已独立完成 16 路由 protected 正文/head/FAQ/media/features/links 对比 PASS；本轮未重复其非 CTA 全站基线。

Remaining risks: 仅验证本地 `127.0.0.1:4322` headless Chromium 与模拟视口，未覆盖真实设备、生产环境或真实 CMS；AstroContainer 为离线边界 fixture。未运行全量 `npm run verify`、build、部署、CMS/数据库操作；未提交或推送。Terra source manifest 与实现日志中的 scoped checks 由 Terra 提供，Luna 仅独立复算 source hash 和页面行为。

Evidence: [cta-browser-qa-final.stdout.txt](../output/playwright/xyy-20260917-05/luna/cta-browser-qa-final.stdout.txt)、[cta-browser-qa-final.json](../output/playwright/xyy-20260917-05/luna/cta-browser-qa-final.json)、[conversion-container-boundaries-final.stdout.txt](../output/playwright/xyy-20260917-05/luna/conversion-container-boundaries-final.stdout.txt)、[source-hash-check-final.txt](../output/playwright/xyy-20260917-05/luna/source-hash-check-final.txt)、[preflight-validation-final.txt](../output/playwright/xyy-20260917-05/luna/preflight-validation-final.txt)、[evidence-sha256.txt](../output/playwright/xyy-20260917-05/luna/evidence-sha256.txt)、[qa-preflight.md](../output/playwright/xyy-20260917-05/luna/qa-preflight.md) 及 `cta-*-390.png`。

Handoff: 独立复测 PASS，返回 Sol → Nova；Luna 仅写入授权 task/Luna 证据与本角色日志，未修改应用实现、永久测试、CMS、数据库、生产环境或部署。

### XYY-20260921-06 — 全站响应式导航独立 QA

Task ID: XYY-20260921-06

Result: PASS

Tests performed:

- `bash output/playwright/xyy-20260921-06/nav-qa.sh` 最终复跑明确 `status: PASS`，77/77 checks 通过，failures/errors 均为空。覆盖 1440/1024/850/768/767/390/360/320 宽度、桌面/移动导航边界、7 条原链接、两列菜单、aria-current、点击/Enter/Tab/Escape/外部点击、移动→桌面 resize 焦点交接、短屏滚动、200% 菜单文字、两种背景、reduced-motion、overflow 与 pageerror。
- 相关 E2E：`home-product.spec.ts` 2/2 passed（chromium/mobile）；`service-pages.spec.ts` 1/1 passed（chromium）。
- 实际查看 1440 桌面、850 紧凑、390 收起/展开、320 展开及 390×320 短屏截图；导航文字、触控目标、两列菜单与底部链接均清晰，无可见裁切/碰撞。首轮第二次脚本曾出现一次 `resize:desktop-focus` 时序性单项失败；保留其 raw 结果，并以独立单例及 5 次重复复现确认 `/about` 焦点始终可见，随后完整脚本复跑通过。
- 五个冻结实现文件 SHA-256 复核与 Terra manifest 一致：Header、DesktopNavigation、MobileNavigation、header-menu、header-responsive.css 均 match。

Regression coverage: 仅覆盖合同指定的全站 header 响应式布局与交互；Sol 已独立完成 8 路由正文/meta/media/links/schema 保护比较（934 个保护文件未变）。未修改应用实现或测试文件。

Remaining risks: 验证限本地 `127.0.0.1:4322` 的 Playwright Chromium 模拟视口，未覆盖真实设备、其他浏览器、生产环境或真实 CMS；未运行全量 `npm run verify`、build、无关套件、CMS/数据库操作、部署或提交推送。

Evidence: [browser-result.json](../output/playwright/xyy-20260921-06/luna/browser-result.json)、[browser-raw.txt](../output/playwright/xyy-20260921-06/luna/browser-raw.txt)、[home-product-navigation-e2e.txt](../output/playwright/xyy-20260921-06/luna/home-product-navigation-e2e.txt)、[service-pages-navigation-e2e.txt](../output/playwright/xyy-20260921-06/luna/service-pages-navigation-e2e.txt)、[final-hashes-recheck.txt](../output/playwright/xyy-20260921-06/luna/final-hashes-recheck.txt)、[resize-focus-repro.txt](../output/playwright/xyy-20260921-06/luna/resize-focus-repro.txt)、[resize-focus-repro-repeat.txt](../output/playwright/xyy-20260921-06/luna/resize-focus-repro-repeat.txt)，以及 `nav-1440-closed.png`、`nav-850-closed.png`、`nav-390-closed.png`、`nav-390-open.png`、`nav-320-open.png`、`nav-390-short-open.png`。

Handoff: 独立验证 PASS，返回 Sol → Nova；仅写入授权 task/Luna 证据与本日志，未修改应用实现、永久测试、CMS、数据库、生产环境或部署。

### XYY-20260921-06 — 常显响应式导航首次独立复测

Task ID: XYY-20260921-06

Result: FAIL（实现返工后首次视觉复测）

Expected: 559px 以下两行常显导航的 header 不遮挡页面首段 breadcrumb；header 与正文首行应无矩形相交。

Actual: 新版 `nav-qa.sh` 功能脚本 83/83 checks 通过，两个更新后的导航 E2E 也通过（2/2、1/1），但 390/320 截图显示橙色 breadcrumb 被两行 header 底部遮住上沿。DOM 几何为两端 header `top=12,bottom=108,height=96`，`.footwear-hero__crumb` `top=96,bottom=124`，相交 12px。

Reproduction: `bash output/playwright/xyy-20260921-06/nav-qa.sh`；查看 `nav-390.png`、`nav-320.png`、`page-390.png`、`page-320.png`，并运行一次性矩形探针。

Evidence: [browser-result.json](../output/playwright/xyy-20260921-06/luna-v2/browser-result.json)、[browser-raw.txt](../output/playwright/xyy-20260921-06/luna-v2/browser-raw.txt)、[content-overlap.txt](../output/playwright/xyy-20260921-06/luna-v2/content-overlap.txt)、[nav-390.png](../output/playwright/xyy-20260921-06/luna-v2/nav-390.png)、[nav-320.png](../output/playwright/xyy-20260921-06/luna-v2/nav-320.png)、[page-390.png](../output/playwright/xyy-20260921-06/luna-v2/page-390.png)、[page-320.png](../output/playwright/xyy-20260921-06/luna-v2/page-320.png)。

Likely affected area: `src/styles/header-responsive.css` 的 `<560px` 两行 header 高度/顶部间距与页面首段布局避让。

Severity: LOW（首屏可读性与视觉遮挡；导航链接、页面内容和功能测试未失败）。

Handoff: 返回 Sol → Terra；Luna 未修改应用或永久测试，等待 CSS 修正后仅复跑新版浏览器视觉脚本。

### XYY-20260921-06 — 常显导航顶距修正后的视觉复测

Task ID: XYY-20260921-06

Result: FAIL（仍需实现修正）

Tests performed: Terra 将 `<560px` header 缩至 88px 总高并将顶部间距调整为 6px；仅复跑当前 `nav-qa.sh`，结果 88 checks、无 errors，但 `559/480/390/360/320:first-copy-clearance` 五项失败。实际状态均为 `headerBottom=102`、首段 copy/crumb `copyTop=96`，仍有 6px 相交。已查看更新后的 `nav-390.png`、`nav-320.png`、`page-390.png`、`page-320.png` 与 `nav-390-short.png`，breadcrumb 仍贴入 header 底部。

Expected: 两行 header 与首段 breadcrumb 完全分离，header 底部不高于首段 copy 顶部。

Actual: header 已比首轮降低，但首段仍上移到 header 内 6px；新版其余 83 项功能/布局检查保持通过，之前两个 E2E 仍为 2/2 与 1/1。

Evidence: [browser-result.json](../output/playwright/xyy-20260921-06/luna-v2/browser-result.json)、[browser-raw.txt](../output/playwright/xyy-20260921-06/luna-v2/browser-raw.txt)、[nav-390.png](../output/playwright/xyy-20260921-06/luna-v2/nav-390.png)、[nav-320.png](../output/playwright/xyy-20260921-06/luna-v2/nav-320.png)、[page-390.png](../output/playwright/xyy-20260921-06/luna-v2/page-390.png)、[page-320.png](../output/playwright/xyy-20260921-06/luna-v2/page-320.png)、[nav-390-short.png](../output/playwright/xyy-20260921-06/luna-v2/nav-390-short.png)。

Likely affected area: `<560px` responsive header 与鞋服首段 copy 的垂直避让规则。

Severity: LOW（首屏 breadcrumb 可读性/遮挡风险；导航功能与链接回归未受影响）。

Handoff: 返回 Sol → Terra；Luna 未修改应用或永久测试，等待下一次 CSS 修正后仅视觉复跑。

### XYY-20260921-06 — 常显导航最终独立视觉复测

Task ID: XYY-20260921-06

Result: PASS

Tests performed:

- Terra 最终 breakpoint 修正后，仅复跑 `bash output/playwright/xyy-20260921-06/nav-qa.sh`：88/88 checks 通过，failures/errors 均为空。12 个宽度覆盖 7 链接常显、559px 以下两行布局、44px 触控高度、无溢出/碰撞、键盘焦点、short 390×240、200% 文字、视频背景与 reduced-motion。
- 五个 `first-copy-clearance` 检查均通过：559/480/390/360/320 的 `headerBottom=96`、`copyTop=96`，无正文相交。实际查看 390/320 导航、完整首屏和 390 短屏截图，breadcrumb 位于 header 下方，首段标题/说明/CTA/图片清晰，无 header 遮挡。
- 最终实现 hash：Header `a934bca54fc5204f1b7e555bf84275e085458847a76fb3ded9a7d5e18de465f0`；DesktopNavigation `6926ca3c6e3681d0e7c25c323acbb8c135cb48e60a60aa888899c9f3a1a92d54`；MobileNavigation `aaf5ba7c8054671c1259775cede4528379bc5ef70daaa53751a39721ea1eccfc`；header-responsive.css `dab0aaa847a124412e1d105b087c10df79f9feecbffd7bd19896a96936838dbf`；`header-menu.ts` 按合同删除。两个既有 E2E 已在 CSS 修正前通过 3/3，本轮按要求未重复执行。

Regression coverage: 新版脚本覆盖 1440/1024/850/768/600/577/560/559/480/390/360/320、7 条原链接、aria-current、常显两行布局、键盘导航、原生跳转、视频背景、短屏、200% 文字、reduced-motion、overflow 与 pageerror。Sol 负责 8 路由正文/meta/media/links/schema 保护比较；旧 hamburger 证据不计入本轮验收。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 的 Playwright Chromium 模拟视口，未覆盖真实设备、其他浏览器、生产环境、CMS/数据库、全量 verify/build 或部署。CSS 修正后未重复已通过的两条 E2E，按 Sol 指示保留其 3/3 结果。

Evidence: [browser-result.json](../output/playwright/xyy-20260921-06/luna-v2/browser-result.json)、[browser-raw.txt](../output/playwright/xyy-20260921-06/luna-v2/browser-raw.txt)、[nav-390.png](../output/playwright/xyy-20260921-06/luna-v2/nav-390.png)、[nav-320.png](../output/playwright/xyy-20260921-06/luna-v2/nav-320.png)、[page-390.png](../output/playwright/xyy-20260921-06/luna-v2/page-390.png)、[page-320.png](../output/playwright/xyy-20260921-06/luna-v2/page-320.png)、[nav-390-short.png](../output/playwright/xyy-20260921-06/luna-v2/nav-390-short.png)、[nav-390-large-text.png](../output/playwright/xyy-20260921-06/luna-v2/nav-390-large-text.png)。

Handoff: 独立最终验证 PASS，返回 Sol → Nova；Luna 仅写入授权 task/luna-v2 证据与本日志，未修改应用实现、永久测试、CMS、数据库、生产环境或部署。

### XYY-20260921-06 — 响应式导航 fluid 尺寸独立 QA

Task ID: XYY-20260921-06

Result: PASS

Tests performed:

- `bash output/playwright/xyy-20260921-06/fluid/qa.sh`：78/78 checks 通过，failures/errors 均为空。覆盖 320/390/559/560/561/600/700/727/728/729/767/768/769/850/1023/1024/1025/1440、7 入口、边界布局、首屏避让、44px 手机触控目标、键盘焦点/原生链接、视频背景及双向 46 步 resize sweep。
- 连续性量化通过：559→560 和 560→561 capsule width 均变化 1px；727→728 width 变化 1px；728→729、767→768、768→769、1023→1024、1024→1025 width 变化 0px；对应 top 最大变化 0.015625px，未见字体或 logo 跳变。宽度随 viewport 单调增加，最大 capsule width 704px；双向 sweep 每一步均通过。
- 实际查看 1440、1023、768、560、390 及视频背景 577 截图。单行/双行允许的 560px 重排清楚，390 首屏 breadcrumb 与正文无遮挡；7 个入口均在胶囊内，无裁切、碰撞或横向溢出。
- 最终两文件 hash 复核与 `fluid/final-hashes.json` 一致：`Header.astro` `b56a8f44c19e7e044528863e5787192f050074d83ce36f4efc56194ccbfbcc49`；`header-responsive.css` `7a0e0cfb39458406e7ac649cea17a2373ea3b159902e197e6b88ce2d1c31ed65`。Sol 的 scope.json：936 个保护文件未变，状态 PASS。

Regression coverage: 仅覆盖本次 fluid sizing 合同指定的导航几何连续性、边界布局、resize、首屏避让与既有可访问/链接/视频背景行为；不重复旧 88 项导航检查、E2E、build 或 fullverify。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 的 Playwright Chromium 模拟视口，未覆盖真实设备、其他浏览器、生产环境、CMS/数据库、全量 verify/build 或部署。

Evidence: [browser-result.json](../output/playwright/xyy-20260921-06/fluid/luna/browser-result.json)、[browser-raw.txt](../output/playwright/xyy-20260921-06/fluid/luna/browser-raw.txt)、[nav-1440.png](../output/playwright/xyy-20260921-06/fluid/luna/nav-1440.png)、[nav-1023.png](../output/playwright/xyy-20260921-06/fluid/luna/nav-1023.png)、[nav-768.png](../output/playwright/xyy-20260921-06/fluid/luna/nav-768.png)、[nav-560.png](../output/playwright/xyy-20260921-06/fluid/luna/nav-560.png)、[nav-390.png](../output/playwright/xyy-20260921-06/fluid/luna/nav-390.png)、[nav-577-video.png](../output/playwright/xyy-20260921-06/fluid/luna/nav-577-video.png)、[page-390.png](../output/playwright/xyy-20260921-06/fluid/luna/page-390.png)。

Handoff: 独立 fluid QA PASS，返回 Sol → Nova；Luna 仅写入授权 fluid/luna 证据与本日志，未修改应用实现、永久测试、CMS、数据库、生产环境或部署。

### XYY-20260921-02 — 鞋服货品管理视觉替换 QA 预检准备

Task ID: XYY-20260921-02

Result: PREPARED（Terra 最终源码 manifest 尚未提供，本条不作 PASS/FAIL 结论）

Tests performed:

- 已读取任务合同、`DEV_STATE.md`、相关 `docs/LUNA.md` 历史日志、任务基线与当前目标区源码；确认当前页面本地预览为 `http://127.0.0.1:4322/xiefu-yuncang`，当前工作树仍包含并行改动，未回退或覆盖。
- `command -v npx` 通过；按 Playwright skill 使用 wrapper 进行 CLI 预检。wrapper 的 npm 缓存遇到 EROFS 后，按工具权限流程以同一 wrapper 命令完成 `--help`，CLI 可用。
- 已在 `output/playwright/xyy-20260921-02/luna/` 准备一次性 `goods-qa.sh` 与 `qa-preflight.md`。脚本在最终 manifest 缺失时以 exit 2 阻止运行，避免对未冻结源码宣称验收；已通过 `bash -n`、`git diff --check`。按 Sol 预检反馈修正为明确 `async (page) => { ... return result; }`，使用 `domcontentloaded` 与 `document.fonts.ready`，矩形相交仅比较视觉外框与两张 feature 卡，并对每个视口/no-JS 结果输出及执行 PASS/FAIL 判据。未执行浏览器验收、未截取最终区域图、未新增永久测试。

Prepared coverage: 最终冻结后使用 Playwright CLI 在 1440×960、768×900、390×844、360×800 检查货品管理区的文档/页面/区域/视觉滚动尺寸、文字盒、视觉与两张动态 feature 卡矩形碰撞、SVG/aria-label/装饰元素焦点性、旧 `directory-objects-20260911.png` 请求、区域截图及浏览器请求记录；另在 390×844 新建 JavaScript-disabled context 验证原生示意可见。标题与两项 feature 精确字符串从 `browser-before.json` 对照；其他七区/head/links/videos 与全 scope hash 由 Sol 负责。

Remaining risks: 必须等待 Sol 提供 Terra 最终 source manifest/hash freeze 后再执行 `goods-qa.sh`。当前无最终浏览器结果，不能判定 PASS 或 FAIL；未运行表单提交、CMS、数据库、部署、生产检查、全量 E2E/unit/build/fullverify。

Evidence: [goods-qa.sh](../output/playwright/xyy-20260921-02/luna/goods-qa.sh)、[qa-preflight.md](../output/playwright/xyy-20260921-02/luna/qa-preflight.md)、[contract.md](../output/playwright/xyy-20260921-02/contract.md)。

Handoff: 已将预检方案返回 Sol，等待最终 manifest/freeze；本轮仅写入授权 task Luna 证据与本日志，未修改应用实现、永久测试、CMS、数据库、生产环境或部署。

### XYY-20260921-02 — 鞋服货品管理视觉替换最终独立验证

Task ID: XYY-20260921-02

Result: PASS

Tests performed:

- Terra 最终 `output/playwright/xyy-20260921-02/terra/frozen-source-sha256.txt`：2/2 `sha256sum -c` 通过。`FootwearGoods.astro` 为 `67cac06af079be4ca4090dfde8477d7d69e0474a00b2daa5028b102a9ed58bae`；最终 `FootwearGoodsVisual.astro` 为 `f23ea78fd77b7d3bea9014164c5a60215c3cc88492897f9db0bd359954fed3c2`，包含去除装饰圆圈/短横后的冻结版本。
- 最终 Playwright CLI harness：`goods-1440x960`、`goods-768x900`、`goods-390x844`、`goods-360x800`、`goods-nojs-390x844` 均明确输出 `PASS`；每端检查 native SVG、零 img、语义 aria label、零 focusable 控件、款式/颜色/尺码文字、区域/文档横向溢出、视觉外框与两张 feature 卡不相交及裁切判据。
- 实际查看四张 goods 区域截图：桌面两端图卡与左右 feature 卡留白清楚；390/360 图示缩入可用宽度，衣服 SVG、颜色圆点、S/M/L 与动态 feature 文字可读，未见目标区内部裁字或碰撞。390 no-JS 截图和 raw 结果仍显示原生示意可见。
- Playwright request 记录中未发现 `directory-objects-20260911.png`；`old-png-request-check.txt` 明确为 `PASS`。旧文件仅保留在工作树，未被本区请求。
- Sol 的 protected `comparison.json` 已复核为 PASS：另外七区/head/links/videos 与两张动态卡原文保持，2 个冻结源码文件变更，1324 项保护文件未变（新增 Astro scoped data 属性按约定忽略）。

Regression coverage: 货品管理区四视口（1440/768/390/360）、390 no-JS、native SVG/aria semantics、装饰元素无焦点/伪交互、目标区与页面横向溢出、视觉与 feature 卡矩形关系、标签裁切、旧 PNG 请求、冻结源码 hash；Sol 独立覆盖其余七区、head、links、videos、动态原文与全 scope protected comparison。

Remaining risks: 验证限本地 `127.0.0.1:4322` 的 Playwright Chromium 模拟视口，未覆盖真实设备、其他浏览器、生产环境或真实 CMS；未运行全量 E2E/unit/typecheck/build/fullverify，未执行表单提交、CMS、数据库、部署或生产操作。截图中可见页面既有的全局移动导航/悬浮控件，未计入 goods 组件内部 DOM 几何判定。

Evidence: [goods-qa.sh](../output/playwright/xyy-20260921-02/luna/goods-qa.sh)、[source-hash-check.txt](../output/playwright/xyy-20260921-02/luna/source-hash-check.txt)、[old-png-request-check.txt](../output/playwright/xyy-20260921-02/luna/old-png-request-check.txt)、[goods-1440x960.raw.txt](../output/playwright/xyy-20260921-02/luna/goods-1440x960.raw.txt)、[goods-768x900.raw.txt](../output/playwright/xyy-20260921-02/luna/goods-768x900.raw.txt)、[goods-390x844.raw.txt](../output/playwright/xyy-20260921-02/luna/goods-390x844.raw.txt)、[goods-360x800.raw.txt](../output/playwright/xyy-20260921-02/luna/goods-360x800.raw.txt)、[goods-nojs-390x844.raw.txt](../output/playwright/xyy-20260921-02/luna/goods-nojs-390x844.raw.txt) 及四张 `screenshots/goods-*.png`。

Handoff: 独立最终验证 PASS，先返回 Sol；本轮仅写入授权 task Luna 证据与本日志，未修改应用实现、永久测试、CMS、数据库、生产环境或部署。

### XYY-20260921-05 — 鞋服履约流程画板独立验证

Task ID: XYY-20260921-05

Result: PASS

Tests performed:

- 按合同 amendment，仅修改既有 `tests/e2e/footwear-page.spec.ts`：将旧四视频/阶段播放时间断言替换为 hero 单视频属性、三阶段画板无 `video/source/img`、操作文案、卡片数、SVG 图标与面板可见性断言；保留页面八区、SEO/FAQ、tab 键盘、断点、reduced-motion 和 no-JS 断言。
- Terra 三文件冻结 hash 逐项核对：`FootwearFulfillment.astro`、`FulfillmentIcon.astro`、`fulfillment-copy.css` 3/3 match。
- `npx prettier --check tests/e2e/footwear-page.spec.ts`、scoped ESLint 与 `git diff --check`：PASS。
- `npx playwright test tests/e2e/footwear-page.spec.ts --config=output/playwright/xyy-20260921-05/playwright.config.ts`：4/4 passed，仅本地 `127.0.0.1:4322`，无新 server/build。
- 准备好的 CLI QA 四视口 1440/768/390/360：PASS。三阶段点击后 selected/visible/ARIA linkage、操作卡内容、SVG 图标、三/二/一列布局、hero video 保留与无横向溢出均通过；键盘 Home/Arrow/End、reduced-motion、no-JS 全部通过。旧三阶段视频/海报请求为 0，pageerror 为 0。
- 已查看 1440、768、390、360 截图；画板与操作卡在桌面、平板和手机均无目标区内部裁切或重叠，outbound 保留 `18:00前截单，当日24:00前发出`。

Regression coverage: 八区页面结构、SEO/FAQ Schema、hero-only 视频属性、三阶段 tab 点击/ARIA/键盘、断点方向与列数、三阶段操作文案与卡片、SVG 图标、媒体请求、reduced-motion、no-JS、四视口 overflow，以及现有测试文件的局部回归。未运行无关全量 verify/build。

Remaining risks: 仅验证本地 Playwright Chromium 模拟视口，未覆盖真实设备、其他浏览器、生产环境或真实 CMS；未执行 CMS、数据库、部署、提交或推送。原始媒体文件仍保留，未作删除验证以外的外部操作。既有测试/仓库范围外问题未扩展处理。

Evidence: [footwear-e2e.txt](../output/playwright/xyy-20260921-05/luna/footwear-e2e.txt)、[browser-result.json](../output/playwright/xyy-20260921-05/luna/browser-result.json)、[browser-raw.txt](../output/playwright/xyy-20260921-05/luna/browser-raw.txt)、[source-hash-current.txt](../output/playwright/xyy-20260921-05/luna/source-hash-current.txt)、[test-prettier.txt](../output/playwright/xyy-20260921-05/luna/test-prettier.txt)、[test-eslint.txt](../output/playwright/xyy-20260921-05/luna/test-eslint.txt) 及 `fulfillment-*.png`。

Handoff: 独立验证 PASS，返回 Sol → Nova；仅修改合同允许的既有 E2E 测试视频断言并写入 task Luna 证据/日志，未修改应用实现、CMS、数据库、生产环境或部署。

### XYY-20260921-05 — 履约画板卡片对齐修正独立复测

Task ID: XYY-20260921-05

Result: PASS

Terra 仅调整 `fulfillment-copy.css` 的卡片行轨道；最新 hash 为 `cc1454cf85cdb0911e870d2a026e8fc7a94538fcaf8c2012679c81424783b8f1`，另外两个应用文件 hash 保持冻结值。已保留首轮 `browser-result.json` 为 `before-alignment-result.json`，复跑 `bash output/playwright/xyy-20260921-05/fulfillment-qa.sh` 后 1440/768/390/360 四视口均 PASS；1440 入仓三张操作卡标题现已同高，390/360 手机卡片与阶段结果仍清晰、无溢出/裁切，媒体请求仍为 0，no-JS/reduced-motion/键盘结果保持 PASS。未重跑已通过的 4 项 E2E、格式检查或无关测试。

Evidence: [source-hash-alignment-retest.txt](../output/playwright/xyy-20260921-05/luna/source-hash-alignment-retest.txt)、[browser-result.json](../output/playwright/xyy-20260921-05/luna/browser-result.json)、[before-alignment-result.json](../output/playwright/xyy-20260921-05/luna/before-alignment-result.json) 及更新后的 `fulfillment-1440-inbound.png`、`fulfillment-390-inbound.png`、`fulfillment-360-inbound.png`。

### XYY-20260921-04 — 产品首段清洁视频独立浏览器验证

Task ID: XYY-20260921-04

Result: PASS

Tests performed: 按预置 `video-browser-qa.sh` 在本地 `/product` 使用 Chromium 验证 1440×900 与 390×844。两端均通过新 video/poster URL、3.433333 秒、854×480、静音自动播放/循环/inline、时间推进、loop 回绕、无 controls、8 个视频、9 个分区及无横向溢出；回绕后 1440 为 `currentTime=0.086653`、`paused=false`、`readyState=4`、`seeking=false`，390 为 `0.065364`、`paused=false`、`readyState=4`、`seeking=false`。

Regression coverage: Terra 冻结证据已覆盖 103 帧、H.264/yuv420p、30fps、无音轨、完整解码、干净接缝/全片抽帧及原始素材保留。首轮脚本结果已保存在 `output/playwright/xyy-20260921-04/luna/attempt-1/`；首轮 JSON 记录 `playing=false`、`currentTime=0`，未记录 `paused/readyState` 字段，符合 seek 边界采样竞态特征。Sol 仅将断言等待条件收紧为 `readyState>=2`、`!seeking` 与 `currentTime>0.05` 后复测通过。未修改应用实现或新增永久测试。

Remaining risks: 仅本地 headless Chromium 模拟视口，未覆盖真实设备、生产环境、真实 CMS/数据库、部署、全量 build 或 `npm run verify`。

Evidence: `output/playwright/xyy-20260921-04/luna/browser-result.json`、`browser-raw.txt`、`product-1440.png`、`product-390.png` 与 `attempt-1/`。

Handoff: 独立浏览器验证 PASS，返回 Sol；仅写入授权 task Luna 证据与本日志，未修改应用实现、永久测试、CMS、数据库、生产环境或部署。

### XYY-20260921-07 — Footer 服务列八项独立 QA

Task ID: XYY-20260921-07

Result: PASS

Tests performed:

- Sol 修正 H1 判据后，仅重跑 `bash output/playwright/xyy-20260921-07/qa.sh`：21/21 checks 通过，failures/errors 均为空。`/product` 视频服务标签/href 与八项 footer 入口顺序一致；`/xiefu-yuncang` 在 1440/768/390/320 的服务列均为八项，列内链接分离、在容器内且页面无横向溢出；首页与华南详情页保持同列；键盘焦点和一次原生 `/kuajing-yuncang` 跳转通过。
- 八个目标均 HTTP 200 且存在非空 H1：`/xiefu-yuncang`、`/tuihuo-zhijian`、`/houzheng-xiufu`、`/kuajing-yuncang`、`/huanan-xiefu-yuncang`、`/huadong-xiefu-yuncang`、`/zhibo-cangpei`、`/b2b-mendian-cangpei`。
- 已实际查看 1440/768/390/320 服务列截图及 1440/390 完整 footer 截图；八个标签均可读，无裁切、碰撞或溢出，其他 footer 列同时可见。
- `src/data/brand/navigation.ts` SHA-256 为 `94940568fce81b0e861825180495b94e7abf0017e4cbb911d935aba8006fced0`，与冻结值一致。Sol scope comparison PASS，937 个保护文件未变，`NAV_LINKS` 保持不变。首次 helper 的过严 `h1.includes(label)` 失败证据已保留为历史，修正后不再复现。

Regression coverage: 覆盖 product 服务顺序、footer 服务列 4 视口、首页/华南详情页、8条服务原生链接、键盘焦点、单次原生跳转、8 个目标 HTTP/H1、页面 overflow 与 footer 视觉截图。未运行旧 E2E、build、fullverify 或无关测试。

Remaining risks: 仅验证本地 `127.0.0.1:4322` 的 Playwright Chromium 模拟视口，未覆盖真实设备、其他浏览器、生产环境、CMS/数据库或部署；H1 断言验证目标页存在非空 H1 与 HTTP 200，营销标题无需重复 footer 标签。

Evidence: [browser-result.json](../output/playwright/xyy-20260921-07/luna/browser-result.json)、[browser-raw.txt](../output/playwright/xyy-20260921-07/luna/browser-raw.txt)、[services-1440.png](../output/playwright/xyy-20260921-07/luna/services-1440.png)、[services-768.png](../output/playwright/xyy-20260921-07/luna/services-768.png)、[services-390.png](../output/playwright/xyy-20260921-07/luna/services-390.png)、[services-320.png](../output/playwright/xyy-20260921-07/luna/services-320.png)、[footer-1440.png](../output/playwright/xyy-20260921-07/luna/footer-1440.png)、[footer-390.png](../output/playwright/xyy-20260921-07/luna/footer-390.png)、[before-headline-check-browser-result.json](../output/playwright/xyy-20260921-07/luna/before-headline-check-browser-result.json)。

Handoff: 独立验证 PASS，返回 Sol 最终验收（LOW，无 Nova 门禁）；Luna 仅写入授权 task07/luna 证据与本日志，未修改应用实现、永久测试、CMS、数据库、生产环境或部署。

### XYY-20260921-08 — 本地候选发布门禁首轮

Task ID: XYY-20260921-08

Result: BLOCKED（候选门禁首轮失败，未进入发布验收）

Expected: 候选在指定隔离环境中通过 `verify:release`（含 `verify`）、`format:check`、`npm audit --omit=dev` 与 `npm ls --omit=dev`。

Actual: `format:check` PASS；`npm audit --omit=dev` FAIL（1 high：smol-toml，1 moderate：devalue）；`npm ls --omit=dev` FAIL（复制的 node_modules 中 `@astrojs/node@11.0.2`、`astro@7.1.6` 不满足 package.json 要求 `^11.1.4`、`^7.2.8`）。`verify:release` 已按合同执行一次并在 `verify → typecheck` 首阶段停止：`tests/e2e/service-redesign-live.spec.ts:52:39` 的 `item` 参数隐式为 any（ts(7006)），505 files、1 error；未进入后续 lint/assets/unit/E2E/formal/build。

Reproduction: 在 `/tmp/xyy-release-20260921-08` 使用合同指定 CI、Directus、Xiansuo、PUBLIC_SITE_URL 与 ENABLE_DOMAIN_REDIRECTS 环境变量，分别执行 `npm run format:check`、`npm audit --omit=dev`、`npm ls --omit=dev`、`npm run verify:release`。

Evidence: [format-check.txt](../output/xyy-release-20260921-08/luna/format-check.txt)、[npm-audit.txt](../output/xyy-release-20260921-08/luna/npm-audit.txt)、[npm-ls.txt](../output/xyy-release-20260921-08/luna/npm-ls.txt)、[verify-release.txt](../output/xyy-release-20260921-08/luna/verify-release.txt)。

Likely affected area: 候选依赖复制状态与 `service-redesign-live.spec.ts` 类型错误；audit 漏洞涉及锁文件依赖版本。

Severity: HIGH（发布门禁未通过，禁止据此宣称可发布）。

Handoff: 返回 Sol；保留真实首轮失败证据，未运行 audit fix、未修改候选源码/锁文件、未部署、未连接 CMS/数据库或外部系统。等待依赖安装与 scoped 修复后再按合同复测。

XYY-20260921-08 claims 定向诊断补充：候选内 `./node_modules/.bin/vitest run tests/unit/claims.test.ts` 一次执行为 10/11 passed、1 failed；失败扫描列出 8 个既有硬编码：`tests/e2e/service-redesign-repair.spec.ts`（90%）、`tests/unit/footwear-content.test.ts`（18:00前截单，当日24:00前发出；50万单/日；100万单/日；150+）、`tests/unit/service-redesign-crossborder.test.ts`（24小时）、`tests/unit/service-redesign-live.test.ts`（18:00前截单，当日24:00前发出；50万单/日）。该诊断不作为发布门禁 PASS。

复测补充：candidate 未变时，`check:assets` PASS（79 referenced public assets、103 deployment assets、526 source files）；`npm test` FAIL，66 files / 489 tests 中 488 passed、1 failed。失败为 `tests/unit/service-page-seed-structure.test.ts` 的 `preserves the exact dropdown-page stats and features from source pages`，实际 `huanan-xiefu-yuncang.astro` features 与 seed 期望不一致。证据：[check-assets.txt](../output/xyy-release-20260921-08/luna-retest-1/check-assets.txt)、[unit-test.txt](../output/xyy-release-20260921-08/luna-retest-1/unit-test.txt)。因单测失败，按合同未继续执行 `test:e2e` 与 `test:formal-contract`；候选未修改，未部署、未连接 CMS/数据库。
后段诊断补充：在同一未变 candidate 继续执行 `npm run test:e2e`，实际 **79 passed、12 failed、7 skipped**（6 类失败在 Chromium/mobile 成对出现），退出 1；`npm run test:formal-contract` 实际 **4 passed、0 failed**，退出 0。E2E 具体失败为：

- `conversion-cta.spec.ts:21`：`/product` `[data-conversion-cta]` 期望 1、实际 0。
- `home-product.spec.ts:64`：`01-overview` poster 期望 `/videos/warehouse-sections-20260911/01-overview.jpg`，实际 `/videos/warehouse-sections-20260911/01-overview-clean-20260921.jpg`。
- `service-pages.spec.ts:4`：`/yundao-zhineng-jijian` `.service-cta` 期望 1、实际 0。
- `service-redesign-east.spec.ts:27,131`：`.east-contact a.redesign-button` 期望 href `/contact`，元素未找到（桌面/移动各两项）。
- `service-redesign-repair.spec.ts:105`：阻断增强模块请求期望 1、实际 0；测试在 `blockedModuleRequests` 断言处失败（桌面/移动各一项）。

完整浏览器断言、截图/trace 路径与回退日志见 [e2e-diagnostic.txt](../output/xyy-release-20260921-08/luna-retest-1/e2e-diagnostic.txt)；formal 证据见 [formal-diagnostic.txt](../output/xyy-release-20260921-08/luna-retest-1/formal-diagnostic.txt)。E2E 的 Directus 网络失败均按合同走静态回退；未写 CMS/数据库，未修改 candidate。整体仍 FAIL，未进入发布后 QA。

最终候选复测：243 路径 before/after SHA-256 均与 `candidate-hashes.json` **MATCH**，0 missing、0 mismatch；`npm run format:check` PASS。`npm run verify:release` 的 `typecheck` PASS（507 files，0 errors/warnings/hints）、lint PASS、maintainability PASS（720 files）、assets PASS（79 referenced、103 deployment、528 source files）、Vitest PASS（67 files / 489 tests）、内层 build PASS；随后 E2E **87 passed、4 failed、7 skipped**，退出 1，因此该命令未进入后续 final formal/release build。最终 E2E 失败均为桌面/移动成对出现：

- `tests/e2e/conversion-cta.spec.ts:30`：`[data-conversion-cta] ol > li` 期望 3、实际 4。
- `tests/e2e/service-pages.spec.ts:4`：`[data-conversion-cta] a[href="/contact"]` accessible name 期望非空、实际空字符串。

证据：[source-hash-before.json](../output/xyy-release-20260921-08/luna-retest-2/source-hash-before.json)、[source-hash-after.json](../output/xyy-release-20260921-08/luna-retest-2/source-hash-after.json)、[format-check.txt](../output/xyy-release-20260921-08/luna-retest-2/format-check.txt)、[verify-release.txt](../output/xyy-release-20260921-08/luna-retest-2/verify-release.txt)。Likely affected area：`ConversionCTA` 每路由 preparation 数据契约与 CTA 联系链接可访问名称；候选未修改，未部署、未连接 CMS/数据库。Severity：HIGH，发布门禁仍 FAIL。

最终两项修复 targeted 复测：243 路径 before/after SHA-256 均与更新后的 `candidate-hashes.json` **MATCH**，0 missing、0 mismatch。命令 `npm run test:e2e -- tests/e2e/conversion-cta.spec.ts tests/e2e/service-pages.spec.ts --grep 'target pages retain|shared service landing'` 实际 **2 passed、2 failed**（Chromium/mobile 各一项），退出 1。conversion path 两项通过；`tests/e2e/service-pages.spec.ts:4` 的 Chromium/mobile 两项仍失败：Expected accessible name `获取专属方案`，Actual `免费获取方案`。证据：[targeted-e2e.txt](../output/xyy-release-20260921-08/luna-retest-3/targeted-e2e.txt)、[source-hash-before.json](../output/xyy-release-20260921-08/luna-retest-3/source-hash-before.json)、[source-hash-after.json](../output/xyy-release-20260921-08/luna-retest-3/source-hash-after.json)。Likely affected area：共享 ConversionCTA 联系链接的 route-specific accessible label；candidate 未修改，未运行 full verify，未部署、未连接 CMS/数据库。Severity：HIGH，targeted gate FAIL。

### XYY-20260921-08 — 最终候选独立发布门禁复测

Task ID: XYY-20260921-08

Result: **PASS**（本地候选门禁；未部署）

Tests performed：

- targeted `service-pages.spec.ts --grep 'shared service landing'`：**2 passed、0 failed**（Chromium/mobile，24.4s）。
- `npm run format:check`：退出 0。
- `npm run verify:release`：退出 0；typecheck 507 files、0 errors/warnings/hints；lint PASS；maintainability 720 files PASS；assets 79 referenced / 103 deployment / 528 source files PASS；Vitest **67 files / 489 tests PASS**；内层 build PASS；E2E **91 passed、0 failed、7 skipped**；formal contract **4 passed、0 failed**；final build PASS。
- E2E 的 7 个 skip 与既有项目配置一致（无新增 skip、无断言削弱、无 gate 改动）；Directus 网络不可达均按合同使用静态 fallback，未发生 CMS/DB 写入。
- 243 路径 source hash before/after 均与更新后的 `candidate-hashes.json` MATCH，0 missing、0 mismatch。

Regression coverage：typecheck、lint、maintainability、public/deployment assets、489 个 unit tests、桌面/移动端 98 项 E2E（含 CMS fallback、SEO/AEO、CTA、product video、响应式、service redesign、无 JS/reduced motion、导航/FAQ/overflow）、4 项 formal production-origin contract、两次 server build、Prettier format check，以及候选 243 路径 hash identity。

Evidence：[targeted-service-pages.txt](../output/xyy-release-20260921-08/luna-retest-4/targeted-service-pages.txt)、[verify-release.txt](../output/xyy-release-20260921-08/luna-retest-4/verify-release.txt)、[format-check.txt](../output/xyy-release-20260921-08/luna-retest-4/format-check.txt)、[source-hash-before.json](../output/xyy-release-20260921-08/luna-retest-4/source-hash-before.json)、[source-hash-after.json](../output/xyy-release-20260921-08/luna-retest-4/source-hash-after.json)。

Remaining risks：尚未执行发布后验收站桌面/移动浏览器 QA；未部署、未推送、未连接真实 CMS/数据库。候选源在本轮未修改，等待 Sol 进入发布后只读 QA 调度。

### XYY-20260921-08 — 恢复候选独立就绪核验

Task ID: XYY-20260921-08

Result: **PASS**（恢复候选就绪；未执行部署或发布后 QA）

Tests performed：

- 重建候选与根目录 `HEAD` 均为 `51d9c473268af11f7f4584042598cc72480d7e21`；候选 `git status --short --untracked-files=all` 为空。
- 独立核对 `candidate-hashes.json` 的 243 条记录：242 条文件 SHA-256 MATCH；`src/scripts/header-menu.ts` 的 `DELETED` sentinel 符合候选缺失状态，无 missing/mismatch。
- `npm --prefix output/xyy-release-20260921-08/candidate ls --depth=0` 退出 0；锁文件解析为 Astro 7.2.8、`@astrojs/node` 11.1.4、`devalue` 5.9.4、`smol-toml` 1.8.0。
- fresh `resume-install.log/json` 记录 `npm ci` 退出 0、783 packages added；`resume-audit.log` 报告 `found 0 vulnerabilities`。
- `post-qa.sh` `bash -n`、10 个生成 route script 与 template 的 `node --check` 均 PASS；10 条 route 与 10 个生成脚本一一对应。
- 静态审阅 post-QA helper：需要 `EXPECTED_GIT_SHA`，校验 staging `/version` 和 `/healthz`，20 个桌面/移动视口覆盖导航、footer/product、layout、媒体及 Range；未见 CMS/DB 写入、部署、SSH、rsync 或非 GET 外部请求。

Regression coverage：243 条候选源/媒体/测试路径、冻结依赖树、fresh 安装与生产依赖 audit、候选 clean state，以及 10 路由 × 1440/390 的发布后 QA 断言准备。

Evidence：[resume-validation.md](../output/xyy-release-20260921-08/luna-resume/resume-validation.md)、[post-qa-review.md](../output/xyy-release-20260921-08/luna-resume/post-qa-review.md)、[resume-source-check.json](../output/xyy-release-20260921-08/resume-source-check.json)、[resume-install.json](../output/xyy-release-20260921-08/resume-install.json)、[resume-audit.log](../output/xyy-release-20260921-08/resume-audit.log)。

Remaining risks：本轮未运行 `post-qa.sh`，未对验收站产生新结果；Terra 的恢复部署脚本仍待 Sol 交接后的 guard review。部署脚本中的完整 `verify:release` 和 Sol 确认 exact deployed SHA 后的发布后桌面/移动 QA 仍是后续门禁。

Handoff：独立候选与 helper review PASS，返回 Sol；Luna 未修改应用、永久测试、候选、Terra 进行中的恢复部署脚本、CMS、数据库、生产环境或外部系统。

### XYY-20260921-08 — 恢复部署 helper 独立 guard review

Task ID: XYY-20260921-08

Result: **PASS**（helper guard 与原部署尾段核验；未执行部署）

Tests performed：

- `resume-deploy.sh` SHA-256 为 `7140c35bc0fd640d394ad5173c76c98e5f8fd84b25d2d7b4d2baab790428ad29`；`resume-staging.sh` SHA-256 为 `1234b4d3cd64ccd16019c453f6f980be879d80ab2068b92b5e82281c43fac073`；两份 `bash -n` PASS。
- 与 `scripts/deploy.sh` 的 diff 限于 exact SHA、staging target、固定 inactive partial seed 目录/非 symlink/active `-ef` guard、`cp -al` seed 和 `rsync --checksum`；修改块之后的 5,690 bytes 通过 `cmp` 字节一致。
- mock wrong-SHA probe 在 verify/SSH 前以 `deployment_requires_expected_git_sha:51d9c473268af11f7f4584042598cc72480d7e21` 退出 1。
- 合法 exact-SHA 的 wrong-target probe 仅创建本地临时 manifest，随后以 `deployment_requires_expected_staging_target` 退出 1；mock `npm`/`ssh`/`rsync` 均未调用。
- wrapper 保持 staging host/site/CMS URL、persistent candidate checkout、`RELEASE_KEEP=100` 与绝对路径 helper 调用。

Regression coverage：helper syntax/hash、原部署原子切换/回滚/cleanup 尾段字节保持、SHA 与 staging target guard 顺序、partial seed guard、checksum 上传方式及 wrapper 环境契约。

Evidence：[helper-review.md](../output/xyy-release-20260921-08/luna-resume/helper-review.md)、Terra [resume-prep.md](../output/xyy-release-20260921-08/resume-prep.md)。

Remaining risks：未执行 SSH、部署、CMS/DB、生产或外部写入；远端 partial seed 与 active `current` 关系仅完成 guard 静态核验。Nova review 与实际部署时 helper 内的完整 `verify:release` 仍是后续门禁。

Handoff：独立 helper review PASS，返回 Sol / Nova；Luna 未修改应用、helper、候选或部署脚本。

### XYY-20260921-08 — staging 发布后独立浏览器 QA

Task ID: XYY-20260921-08

Result: **PASS**（已部署 staging 的 post-QA）

Tests performed：

- 按授权执行 `EXPECTED_GIT_SHA=51d9c473268af11f7f4584042598cc72480d7e21 bash output/playwright/xyy-release-20260921-08/post-qa.sh`；为绕过本地只读 npm/home cache，仅将 npm 与 Playwright daemon cache 定向到 `/tmp`，未修改 helper。
- `/version` 返回 staging、exact SHA `51d9c473268af11f7f4584042598cc72480d7e21`、Release `20260923T070817Z-51d9c47`；`/healthz` 返回 `status=ok`，CMS 与 contactStorage 均 `ok`。
- **10 routes / 154 checks / 0 failures / 0 page errors** 全部 PASS；20 个 route viewport（1440×900、390×900）导航 7 项、无横向溢出；产品 8 服务链接、8 段视频加 1 个静态保障区（共 9 个产品区域）与 clean overview；其余 9 路由页脚 8 项服务链接均通过。
- 16 个视频 Range 请求均 `206` 且 `Content-Range` 正确，16 个 poster/image 请求均 `200`；视频 muted/autoplay/loop、无 controls 通过。
- 已查看首页、产品、华南、华东及 footer 的 desktop/mobile 代表截图；华南/华东 desktop 3 秒等待复核均显示实际 hero 视频帧。post-QA 浏览器 session 已关闭。

Regression coverage：exact version/health、10 路由、桌面/移动导航、overflow、heading、产品媒体序列、footer 服务链接、视频属性与 Range、poster、pageerror 及代表性视觉布局。

Evidence：[post-deploy-review.md](../output/xyy-release-20260921-08/luna-resume/post-deploy-review.md)、[browser-result.json](../output/playwright/xyy-release-20260921-08/browser-result.json)、[version.json](../output/playwright/xyy-release-20260921-08/version.json)、[health.json](../output/playwright/xyy-release-20260921-08/health.json)，以及同目录截图/`raw-*.txt`。

Remaining risks：本轮为 headless Chromium 的 1440×900 与 390×900 验证，未覆盖真实设备、其他浏览器、CMS/数据库写入或生产环境；autoplay 本轮验证属性与媒体可交付性，并以短等待视觉复核 hero 帧，未新增完整播放时长门禁。

Handoff：独立发布后 QA PASS，返回 Sol；Luna 未修改应用、测试、部署脚本、CMS、数据库或生产环境。

### XYY-20260924-01 — 合作案例总览改版独立验证首轮

Task ID: XYY-20260924-01

Result: **FAIL**（移动端横向溢出，已返回 Sol/Terra；等待最小实现修复后复测）

Expected：`/cases` 在 1440×900、768×1024、390×844、360×800 均无横向溢出；页面根节点 `scrollWidth` 至多比 `clientWidth` 大 1px，重点案例标题不产生隐藏横向内容。其他首屏、网格、Logo、FAQ、锚点、详情链接及 CMS 回退行为按合同验证。

Actual：

- 冻结源码 13/13 项 SHA-256 与 `frozen-source-hashes.json` 一致。
- 相关 Vitest 5 个文件 **24/24 passed**；新增案例显示边界测试覆盖 slug 优先/映射无匹配不造链接、简介回退、空指标过滤与 3 项上限。
- 案例独立 Playwright E2E **2/2 passed**，既有 `about-cases`、`home-product` 案例回归在修正选择器后通过；1440×900 与 768×1024 CLI 检查通过。
- 390×844 在开发预览和隔离 build server 均为 `document/body.scrollWidth=392`、`clientWidth=390`；重点标题 `UR（Urban Revivo）` 的 `getBoundingClientRect().width=358`、`scrollWidth=376`，其父 `.cases-featured__content` 同样 `scrollWidth=376`。因此页面超过允许的 1px 容差，不能判定移动端验收通过。

Reproduction：

```text
XDG_CACHE_HOME=/tmp/xyy-20260924-01-playwright-cache \
NPM_CONFIG_CACHE=/tmp/xyy-20260924-01-npm-cache \
npm_config_cache=/tmp/xyy-20260924-01-npm-cache \
bash output/playwright/xyy-20260924-01/luna/cases-overview-qa.sh
```

Evidence：[cases-overview-qa.sh](../output/playwright/xyy-20260924-01/luna/cases-overview-qa.sh)、[cases-1440x900.raw.txt](../output/playwright/xyy-20260924-01/luna/cases-1440x900.raw.txt)、[cases-768x1024.raw.txt](../output/playwright/xyy-20260924-01/luna/cases-768x1024.raw.txt)、[cases-390x844.raw.txt](../output/playwright/xyy-20260924-01/luna/cases-390x844.raw.txt)、[overflow-390-build.raw.txt](../output/playwright/xyy-20260924-01/luna/overflow-390-build.raw.txt)、[cases-390x844.png](../output/playwright/xyy-20260924-01/luna/screenshots/cases-390x844.png)、[cases-1440x900.png](../output/playwright/xyy-20260924-01/luna/screenshots/cases-1440x900.png)、[cases-768x1024.png](../output/playwright/xyy-20260924-01/luna/screenshots/cases-768x1024.png)。

Likely affected area：`src/styles/cases-overview-base.css` 中重点案例移动端标题/内容宽度与换行约束，具体溢出节点为 `.cases-featured__content` / `.cases-featured h2`。Luna 未修改实现，已交 Terra 做最小修复。

Severity：MEDIUM（合同明确要求 390/360 移动端无横向溢出；阻断本任务 PASS）。

Remaining risks：按 Sol 指示已暂停依赖当前实现的后续浏览器检查；因此 360、no-JS 截图/结果尚未进入本轮脚本尾段。CMS 相关既有回退/成功空/401/403/网络语义单测本轮定向 20 项通过；未写 CMS、数据库、联系表单、生产环境、部署或提交。

### XYY-20260924-01 — 合作案例总览修复后复测

Task ID: XYY-20260924-01

Result: **FAIL**（指定 4322 隔离预览的 390×844 横向溢出仍存在，已再次返回 Sol/Terra）

Expected：新增标题换行 CSS 后，字体加载完成的 390×844、360×800 页面均满足 `scrollWidth <= clientWidth + 1px`，重点案例长标题不产生隐藏横向内容；随后继续完成 no-JS、reduced-motion、四视口、Logo/FAQ/详情链接及 CMS 边界验证。

Actual：

- 更新冻结 manifest 共 14 文件，SHA-256 **14/14 MATCH**。
- 隔离 4399 重建后的 `cases-overview.spec.ts` 页面级 E2E **2/2 passed**，其 390/360 页面级 overflow 判据通过；该结果与指定 4322 CLI 证据不一致，未据此覆盖 4322 FAIL。
- 指定 `http://127.0.0.1:4322/cases`，等待 `document.fonts.ready` 后，360×800 为 `360/360`，标题正常换行；390×844 仍为 `document/body.scrollWidth=392`、`clientWidth=390`，重点标题 `UR（Urban Revivo）` 为 `scrollWidth=376`、`clientWidth=358`。新规则 `overflow-wrap:anywhere` 与 `min-width:0` 已计算生效，但未消除 390 溢出。
- 已暂停依赖当前实现的 no-JS、reduced-motion、完整四视口 CLI 及后续边界验证，避免在实现未收口时宣称 PASS。

Reproduction：

```text
XDG_CACHE_HOME=/tmp/xyy-20260924-01-playwright-cache \
NPM_CONFIG_CACHE=/tmp/xyy-20260924-01-npm-cache \
npm_config_cache=/tmp/xyy-20260924-01-npm-cache \
PW_SESSION=xyy-20260924-01-luna-cases-r2 \
bash output/playwright/xyy-20260924-01/luna/cases-overview-qa.sh
```

Evidence：[cases-390x844.raw.txt](../output/playwright/xyy-20260924-01/luna/cases-390x844.raw.txt)、[overflow-360.raw.txt](../output/playwright/xyy-20260924-01/luna/overflow-360.raw.txt)、[css-390.raw.txt](../output/playwright/xyy-20260924-01/luna/css-390.raw.txt)、[overflow-390-build.raw.txt](../output/playwright/xyy-20260924-01/luna/overflow-390-build.raw.txt)、[cases-overview-qa.sh](../output/playwright/xyy-20260924-01/luna/cases-overview-qa.sh)。

Likely affected area：`src/styles/cases-overview-title-wrap.css` 新增的标题换行规则尚未覆盖 4322 390px 字体布局的实际溢出，具体节点为 `.cases-featured__content` / `.cases-featured h2`。Luna 未修改实现。

Severity：MEDIUM（指定隔离预览仍不满足移动端无横向溢出验收，阻断本任务 PASS）。

Remaining risks：CMS、数据库、联系表单、生产环境和部署均未操作；24 项既有定向 Vitest 未因 CSS 复测重复运行。等待 Terra/Sol 对 4322 与 4399 差异及 390px 长标题布局收口后再继续独立复测。

### XYY-20260924-01 — 合作案例总览第三轮独立复测

Task ID: XYY-20260924-01

Result: **PASS**（第三轮最终冻结版本；交 Nova 复核）

Tests performed：

- 最新 `frozen-source-hashes.json` 共 14 个文件，独立 SHA-256 **14/14 MATCH**；`npm run build` 在 14:51 新鲜重建，产物 CSS 明确包含 `letter-spacing:normal`。
- 指定 4322 隔离预览，等待字体完成后 1440×900、768×1024、390×844、360×800 均 PASS：页面无横向溢出，重点标题在 390/360 均两行且 `scrollWidth=clientWidth`；390/360 页面宽度分别为 390/360。Logo/FAQ/reduced-motion 控件检查 PASS，78 个 Logo 逐图滚入并确认 `naturalWidth>0`。
- 新鲜重建 4399 build server 的 no-JS 390×844、360×800 均 PASS；字体为 `loaded`，文档宽度与 viewport 相等，原生 details、Hero、`#cases-grid`、6 张卡片和 FAQ 均保留。
- 新增案例 E2E Chromium **2/2 passed**；about-cases **1/1**、home-product 案例相关 **5/5**、CMS fallback 与 service-pages 定向回归 **2/2**；mobile project 案例新测 **2/2**、CMS fallback **1/1**、service mobile navigation **1/1**。
- 六个本地详情链接 `/cases/ur`、`/cases/maxrieny`、`/cases/xingmian`、`/cases/meiyi`、`/cases/romi-studio`、`/cases/inman` 均 HTTP 200 且有非空 H1。
- AstroContainer SSR boundary：`node output/playwright/xyy-20260924-01/luna/cases-container-boundaries.mjs` 输出 **PASS**；空数组不渲染 Featured 且显示明确空态，无 stats 不渲染空 `<dl>`，无 slug/无映射不生成详情链接且保留完整简介，无 UR 时首项成为 Featured 且列表顺序保持。
- 新增测试修正后 `npx prettier --check`、scoped ESLint、`git diff --check` 与 `npm run typecheck` 均 PASS；typecheck 为 513 files、0 errors/warnings/hints。此前已通过且不受 CSS 影响的案例/CMS Vitest 24/24 保持有效，未无理由重复运行。

Regression coverage：四视口首屏深色 Hero、双 CTA、导航几何、锚点、网格 3/2/1 列、完整卡片、重点四项指标、卡片最多三项指标、详情链接、12+66 Logo 原生展开、逐图资源加载、FAQ 键盘、reduced-motion、fresh build no-JS、CMS 网络回退/成功空/401/403/非法响应单测语义，以及首页案例/关于案例/服务页定向回归。

Evidence：[cases-1440x900.raw.txt](../output/playwright/xyy-20260924-01/luna/cases-1440x900.raw.txt)、[cases-768x1024.raw.txt](../output/playwright/xyy-20260924-01/luna/cases-768x1024.raw.txt)、[cases-390x844.raw.txt](../output/playwright/xyy-20260924-01/luna/cases-390x844.raw.txt)、[cases-nojs-build-fresh.raw.txt](../output/playwright/xyy-20260924-01/luna/nojs-390-build-fresh.raw.txt)、[nojs-360-build-fresh.raw.txt](../output/playwright/xyy-20260924-01/luna/nojs-360-build-fresh.raw.txt)、[detail-links-build.raw.txt](../output/playwright/xyy-20260924-01/luna/detail-links-build.raw.txt)、[cases-container-boundaries.json](../output/playwright/xyy-20260924-01/luna/cases-container-boundaries.json)、[cases-container-boundaries.stdout.txt](../output/playwright/xyy-20260924-01/luna/cases-container-boundaries.stdout.txt)、[cases-container-boundaries.mjs](../output/playwright/xyy-20260924-01/luna/cases-container-boundaries.mjs)、[cases-nojs-build-390.png](../output/playwright/xyy-20260924-01/luna/screenshots/cases-nojs-build-390.png)、[cases-nojs-build-360.png](../output/playwright/xyy-20260924-01/luna/screenshots/cases-nojs-build-360.png)、[cases-controls-390.png](../output/playwright/xyy-20260924-01/luna/screenshots/cases-controls-390.png)。

Remaining risks：验证限本地隔离 4322 与新鲜 4399 的 headless Chromium 模拟视口，未覆盖真实设备、其他浏览器、生产环境或真实 CMS/数据库；未提交、推送、部署或提交真实联系表单。4322 的旧 no-JS 诊断因 Vite 开发模式未注入最新 CSS 已保留为历史证据，已由新鲜 4399 build no-JS 结果 supersede，不作为最终结论。

Handoff：Luna 独立验证 PASS，交 Nova 进行只读质量、范围、契约与回归审阅；Luna 未修改业务实现、CMS、数据库、环境或部署。

### XYY-20260924-01 — remove-featured 增量独立验证

Task ID：XYY-20260924-01

Result：**PASS**（去除重复 Featured 的七文件冻结增量；交 Sol/Nova）

Tests performed：

- `output/cases-redesign/xyy-20260924-01/remove-featured/frozen-hashes.json` 的 7 个路径独立 SHA-256 校验为 `count=7, bad=[]`；删除的 `CasesFeatured.astro` 保持不存在。
- 新鲜 4399 build server 上执行 `PLAYWRIGHT_PORT=4399 npx playwright test tests/e2e/cases-overview.spec.ts tests/e2e/home-product.spec.ts --project=chromium --workers=1`，**7 passed**。
- 独立浏览器脚本在 1440×900、768×1024、390×844、360×800 均 PASS；每张案例图片逐张滚入视口并确认 `naturalWidth>0` 后截图。四视口分别通过 Featured=0、Hero 紧邻 `#cases-grid`、六卡原顺序、UR 单详情链接、最多三指标、详情链接、Logo 12+66、FAQ/CTA、导航无遮挡、无横溢及 3/2/1/1 列。
- 新鲜 4399 build 的 JavaScript-disabled 390×844 PASS：Hero→grid、6 卡、无 Featured、无横溢，原生 CTA 导航至 `#cases-grid`。
- `npx prettier --check tests/e2e/cases-overview.spec.ts tests/e2e/home-product.spec.ts`、scoped ESLint 与 `git diff --check` 均 PASS。

Regression coverage：更新后的 `cases-overview` 两项和 `home-product` 案例页项；相关首页/产品回归共 7 项；去除重复 Featured 后六案例顺序、UR 唯一详情链接、每卡指标上限、Hero 双 CTA、锚点、Logo/FAQ 均保持。

Evidence：[verification-summary.md](../output/playwright/xyy-20260924-01/remove-featured/verification-summary.md)、[e2e-targeted.log](../output/playwright/xyy-20260924-01/remove-featured/e2e-targeted.log)、[luna-remove-featured-qa.sh](../output/playwright/xyy-20260924-01/remove-featured/luna-remove-featured-qa.sh)、四视口及 no-JS 原始结果（同目录 `cases-*.raw.txt`）和截图（同目录 `screenshots/`）。

Remaining risks：验证限本地新鲜 4399 build 与 headless Chromium 模拟视口，未覆盖真实设备、其他浏览器、真实 CMS/数据库或生产环境；未执行真实表单、部署、提交或推送。`about-cases.spec.ts` 不在本次七文件冻结增量内；临时加入的两条重复断言已撤回，当前文件 SHA-256 `23ada6270077cfd8b06d2b204c12812bc7707fe16deb7332437def92c649bb31` 与 `remove-featured/baseline-hashes.json` 一致，既有 UR 标题与 Logo 断言保留。

Handoff：Luna 未修改应用实现；仅新增本轮浏览器证据与验证摘要，交 Sol/Nova 复核。

### XYY-20260924-01 — remove-faq 增量独立验证

Task ID：XYY-20260924-01

Result：**PASS**（移除指定 FAQ 的单文件增量）

Tests performed：

- 4322 隔离预览 HTTP `GET /cases` 返回 **200**；当前正文目标问题出现次数为 `0`，FAQPage JSON-LD 包含 **7** 个 Question。
- `src/pages/cases.astro` SHA-256 为 `7db80c997325b18cc068280f306d37406d9915829e80165ec2a2ec5c68d3895a`，与 Terra 冻结值一致；remove-faq baseline 的 552 个 `src/` 文件中仅该页面发生差异，FAQ 数据、Directus 读取与 SEO helper 保持 hash。
- 现有 4322 预览 Playwright CLI 在 1440×900、390×844 均 PASS：可见 FAQ 与 FAQPage JSON-LD 均为旧 8 题去目标后的 7 题，文案/顺序一致；目标问答从可见内容、JSON-LD 和 body 消失；首条 FAQ 可原生展开且答案非空；无横向溢出。
- 代码只读确认：`allFaqs` 由 `getFaqs('cases', CASE_FAQS)` 得到后按 `q.trim()` 精确过滤，过滤结果同时传给 `PageFAQ` 与 `createFaqSchema`；未改 `getFaqs` 的成功空、错误与回退语义。

Regression coverage：本轮仅验证 `/cases` FAQ 可见层、FAQPage JSON-LD、顺序/文案、1440/390 展开与宽度边界，以及应用单文件 hash 和 `src/` 保护范围；未重跑前轮无关测试。

Evidence：[luna-verification.md](../output/cases-redesign/xyy-20260924-01/remove-faq/luna-verification.md)、[hash-protection.json](../output/playwright/xyy-20260924-01/remove-faq/hash-protection.json)、[http-head.txt](../output/playwright/xyy-20260924-01/remove-faq/http-head.txt)、[faq-1440x900.raw.txt](../output/playwright/xyy-20260924-01/remove-faq/faq-1440x900.raw.txt)、[faq-390x844.raw.txt](../output/playwright/xyy-20260924-01/remove-faq/faq-390x844.raw.txt) 与同目录截图。

Remaining risks：验证限本地 4322 隔离开发预览和 headless Chromium 模拟视口，未执行 fresh build、全量 E2E、typecheck、真实 CMS/数据库/表单、部署、提交或推送；Luna 未修改测试或应用文件。

Handoff：Luna 独立验证 PASS，交 Sol/Nova 增量复核。

### XYY-20260924-01 — release 发布阶段独立预检

Task ID：XYY-20260924-01

Result：**PASS**（发布前独立预检；未执行实际 deploy/SSH/push）

Tests performed：

- root HEAD 与固定 candidate HEAD 均为 `5081bdc372f550894c25d82115a2eb4f6bbcea32`；candidate 工作区 clean，旧 stash `stash@{0}` 保留。root 工作区仍有 18 项既有治理/日志/媒体脏状态，未宣称根目录 clean。
- commit 路径与 `release-paths.json` 精确一致：21 paths，16 present、5 deleted；candidate 21 路径 SHA-256 全部匹配 `frozen-hashes.json`；提交路径未包含治理、媒体、secret 或 `.env`。
- `run-deploy.sh` SHA-256 `9844a8176ec493a64959fb97e39a6005646b7dcc75c8a04352a21d91ac68148f`、`server-snapshot.mjs` SHA-256 `badd0564f02a8fee3a1bcd84802da0a0ee8da5fa91c2ec16a56d868cc1179762`；`bash -n` 与 `node --check` 均通过。
- 在固定 release 目录执行 `DEPLOY_PREFLIGHT_ONLY=true bash ./run-deploy.sh`，退出码 0，输出 `deployment preflight ok`；该分支在 candidate 本地 manifest 后退出，Luna 未触发 SSH。
- wrapper 静态核对 expected SHA、candidate root/HEAD/clean、21 路径 hash gate、staging host/site、`RELEASE_KEEP=100` 与端口 4399 均存在；原 `scripts/deploy.sh` 的首次 SSH 前 `npm run verify:release` gate 保持。
- `precommit-check.json` 与既有日志核对：verify exit 0、512 types、493 unit tests、build PASS；format PASS；production dependency audit vulnerabilities `0`。未重复运行完整 verify:release。
- `server-before.json` 快照契约核对 PASS：仅输出当前 manifest 安全字段、previous target、release names/modes 与 `xyy-web`/`xyy-cms` 的 pid/status；10 个现有 release 均保留，未出现敏感环境值。

Regression coverage：覆盖精确提交/候选 checkout、21 路径增删与 hash、治理/媒体/secret 排除、wrapper 固定目标与 preflight 分支、首次 SSH 前 release gate、verify/format/audit 输入、RELEASE_KEEP=100 与快照安全元数据。

Evidence：[luna-preflight.json](../output/cases-redesign/xyy-20260924-01/release/luna-preflight.json)、[luna-snapshot-safety.json](../output/cases-redesign/xyy-20260924-01/release/luna-snapshot-safety.json)、[luna-wrapper-preflight.log](../output/cases-redesign/xyy-20260924-01/release/luna-wrapper-preflight.log)、[terra-release-prep.md](../output/cases-redesign/xyy-20260924-01/release/terra-release-prep.md)、[precommit-check.json](../output/cases-redesign/xyy-20260924-01/release/precommit-check.json)、[verify.log](../output/cases-redesign/xyy-20260924-01/release/verify.log)、[server-before.json](../output/cases-redesign/xyy-20260924-01/release/server-before.json)。

Remaining risks：Luna 未执行 `npm run verify:release`、真实 SSH/deploy、GitHub push 或发布后线上 QA；candidate/commit/precommit 输入均已独立核对。实际外部写操作仍由 Sol 按授权执行。

Handoff：Luna 发布前独立预检 PASS，交 Nova/Sol 进入后续发布闸门。

### XYY-20260924-01 — release staging 发布后独立 QA

Task ID：XYY-20260924-01

Result：**PASS**

Tests performed：

- 只读 `GET https://wz.tomatopia.top/version` 返回 SHA `5081bdc372f550894c25d82115a2eb4f6bbcea32`、release `20260924T091109Z-5081bdc`、`staging`；`GET /healthz` 返回 `ok`，CMS/contact 依赖均 ok。
- 真实 staging `/cases` 在 1440×900、390×844 均通过：无 console/pageerror、无横溢、Hero/双 CTA/导航无遮挡、无 Featured、Hero 紧邻案例 grid、6 卡与 CMS 顺序正确。
- CMS 六案例顺序与发布前 live baseline 一致：UR、MAXRIENY、幸棉、MEIYI、ROMI STUDIO、初语（TOYOUTH）；未以本地 fallback 的 INMAN 替换。六卡图片逐张滚入并确认 `naturalWidth>0` 后重新截图。
- UR 仅 1 个详情链接；6 个详情路由 `/cases/ur`、`/cases/maxrieny`、`/cases/xingmian`、`/cases/meiyi`、`/cases/romi-studio`、`/cases/toyouth` 均 HTTP 200 且有 H1；每卡最多 3 项指标。
- 目标 FAQ 同时从正文与 FAQPage JSON-LD 消失；余下 7 题与旧 8 题删除目标后的文案/顺序一致。Logo 12+66 原生 details、FAQ 展开、`#cases-grid` 锚点、`/contact` CTA 均通过。

Regression coverage：发布身份/健康、真实 CMS 案例顺序、Hero/grid、卡片链接与图片加载、FAQ 正文/Schema、Logo/FAQ 原生交互、CTA/锚点、1440/390 无溢出及 console/pageerror。

Evidence：[luna-post-qa.md](../output/cases-redesign/xyy-20260924-01/release/luna-post-qa.md)、[luna-post-result.json](../output/cases-redesign/xyy-20260924-01/release/luna-post-result.json)、[luna-post-version.json](../output/cases-redesign/xyy-20260924-01/release/luna-post-version.json)、[luna-post-health.json](../output/cases-redesign/xyy-20260924-01/release/luna-post-health.json)、[recapture-cases-1440x900.raw.txt](../output/playwright/xyy-20260924-01/release/recapture-cases-1440x900.raw.txt)、[recapture-cases-390x844.raw.txt](../output/playwright/xyy-20260924-01/release/recapture-cases-390x844.raw.txt) 与同目录最终截图。首轮 fixed-nav 中部现象已判定为 smooth-scroll 截图时序问题，最终截图在 `scrollY=0` 且连续两帧几何稳定后重取，应用无变更。

Remaining risks：验证限真实 staging、headless Chromium 两个视口与只读 GET/浏览器导航；Luna 未提交表单、写 CMS/数据库、部署、push 或 commit。完整发布门禁与远端部署检查沿用 Sol 已提供结果，未重复执行。

Handoff：Luna 发布后独立 QA PASS，交 Nova/Sol 最终验收。

### XYY-20260926-02 — 首页底部转化区独立验证

Task ID：XYY-20260926-02

Result：**PASS**

Tests performed：在本地 `http://localhost:4322/` 用严格 Playwright CLI 脚本检查 1440×900、1024×900、768×1024、390×844、360×800；五视口均 PASS。1440/1024 为两栏，768/390/360 为单栏；页面与 body 无横向溢出、无 console/page error。批准的标题、说明、右卡标题、三项完整细节、条件文案和 01/02/03 均可见；标题 Range 字形行统计为 `[5]`、`[6]`，无意外单字行。`/contact`、`/cases` GET 均返回 200，主 CTA、案例、电话链接、键盘焦点与 FAQ 通过。

Regression coverage：`HomeFAQ.astro` 当前 hash 为冻结值 `462675806a87b1220533713c1c0ab030d90322e52ae1b39a69cecd9e17efdf88`；新增 `home-conversion-cta.css` hash 为 `5aedd139781abeb9ae498ac46f1339a0e767517ac362c8dc18061ae025a8ae79`。共享 `ConversionCTA.astro` 与 `conversion-cta.css` hash 保持 `4dbedc6f6f63246c22ec6ed4b5773fe60a1a4486d7226952e74d40fb80475d2e`、`9d3816963e9cddfd1b7d677ed40e5034de3c348447459ccbaa42c7b9874eb535`；基线 546 个 `src/` 文件逐项复核仅批准的 `HomeFAQ.astro` 差异。未修改应用、持久测试、CMS、数据库或环境。

Evidence：[luna-verification.md](../output/home-conversion/xyy-20260926-02/luna-verification.md)、[luna-result.json](../output/home-conversion/xyy-20260926-02/luna-result.json)、[1440 screenshot](../output/playwright/xyy-20260926-02/screenshots/home-conversion-1440x900.png)、[390 screenshot](../output/playwright/xyy-20260926-02/screenshots/home-conversion-390x844.png) 及同目录其余视口 raw/check 结果与截图。

Remaining risks：仅覆盖本地 4322 与 headless Chromium 模拟视口；未覆盖真实设备、其他浏览器、构建产物、CMS、表单提交、部署或推送。局部截图保留本地 Astro fixed 导航、浮动按钮和开发工具条，内容与几何断言独立通过；Sol 可另取纯 CTA 展示图。

Handoff：Luna 独立验证 PASS，交 Sol/Nova 复核。

### XYY-20260926-02 — remove-links 增量独立验证

Task ID：XYY-20260926-02（remove-links）

Result：**PASS**

Tests performed：在本地 `http://localhost:4322/` 用 Playwright CLI 检查 1440×900、390×844，实际工具结果为 `status=PASS`。CTA 内“查看合作案例”和“咨询热线：400-6865-156”均不存在，`.conversion-cta__links` 不存在，唯一 CTA anchor 为 `/contact`；标题、说明、三项内容、FAQ 与无横溢通过，console/page error 为空。两视口局部截图已保存。

Regression coverage：`HomeFAQ.astro` 当前 hash `bc30f1938d8d3c0abf8f7f9fd29b8ca3471454bfa4356364a951a20896a23d8c` 与 Terra 冻结值一致。remove-links 646 路径基线逐项复核仅该文件发生预期变更（上一冻结值 `462675806a87b1220533713c1c0ab030d90322e52ae1b39a69cecd9e17efdf88` → 当前冻结值）；未修改实现、测试、CMS、数据库或环境。

Evidence：[luna-verification.md](../output/home-conversion/xyy-20260926-02/remove-links/luna-verification.md)、[luna-result.json](../output/home-conversion/xyy-20260926-02/remove-links/luna-result.json)、[1440 screenshot](../output/playwright/xyy-20260926-02/remove-links/screenshots/home-conversion-1440x900.png)、[390 screenshot](../output/playwright/xyy-20260926-02/remove-links/screenshots/home-conversion-390x844.png)、[raw Result](../output/playwright/xyy-20260926-02/remove-links/luna-remove-links.raw.txt)。

Remaining risks：仅覆盖本地 4322 与 headless Chromium 两个模拟视口，未覆盖真实设备、其他浏览器、构建产物、全量套件、CMS、表单提交、部署或推送；截图保留本地固定导航、浮动按钮与 Astro 开发工具条。

Handoff：Luna 独立验证 PASS，交 Sol 复核。

### XYY-20260926-04 — 广州页删除独立验证

Task ID：`XYY-20260926-04`

Result：**FAIL**。合同要求 `/guangzhou-xiefu-yuncang` 有无尾斜杠均直接 404 且无重定向；fresh build 隔离服务实测无尾斜杠为 `404`，尾斜杠为 `301 Location: /guangzhou-xiefu-yuncang`。这是 MEDIUM，阻塞该 AC 与整体 PASS。

Tests performed：`npx vitest run tests/unit/service-page-seed-structure.test.ts tests/unit/cms-setup.test.ts tests/unit/claims-generated.test.ts --maxWorkers=1` 通过 3 files/23 tests；定向 fresh-build Playwright 通过 8、跳过 2；9 service seeds、85 FAQ seeds、8 specialty links 无广州对象；sitemap/llms 无广州匹配；保护基线 1340 文件检查 `protectedMismatches=0`。运到 classic 1440/390 稳定截图及广州 404 截图已保存。

Evidence：[luna-validation.md](../output/orphan-audit/xyy-20260926-04/luna-validation.md)、[guangzhou 404 desktop](../output/playwright/xyy-20260926-04/guangzhou-404-1440x900.png)、[guangzhou 404 mobile](../output/playwright/xyy-20260926-04/guangzhou-404-390x844.png)、[yundao classic desktop](../output/playwright/xyy-20260926-04/yundao-classic-1440x900-stable.png)、[yundao classic mobile](../output/playwright/xyy-20260926-04/yundao-classic-390x844-stable.png)。

Likely affected area：删除路由后仍生效的 Astro/server 全局尾斜杠 canonical redirect；Luna 未修改实现，已交 Sol/Terra 修复后复测。

Remaining risks：仅本地隔离构建与 headless Chromium；未访问真实 CMS/DB、提交表单、部署或外部写入。尾斜杠行为修复后需复测两种旧 URL。

Handoff：Luna 独立验证 FAIL，交 Sol → Terra → Sol → Luna Re-test。

### XYY-20260926-04 — 修订 AC1 定向复测

Task ID：`XYY-20260926-04`

Result：**PASS（按修订后的 AC1）**。保留初轮 [luna-validation.md](../output/orphan-audit/xyy-20260926-04/luna-validation.md) FAIL；本轮按修订合同验证 canonical 404、尾斜杠既有全站 301 到 canonical 后 404。

Tests performed：`PLAYWRIGHT_PORT=4399 npx playwright test tests/e2e/contracts.spec.ts --grep 'core pages and discovery' --workers=1` 结果 1 passed/1 skipped；`npx vitest run tests/unit/request-policy.test.ts --maxWorkers=1` 结果 1 file/11 tests passed。原始 HTTP：无尾斜杠 `404`、无 `Location`；尾斜杠 `301 Location: /guangzhou-xiefu-yuncang`；跟随一次后 `404`。sitemap/llms 广州匹配均为 0。

Regression coverage：`server/request-policy.mjs` 当前/基线 hash 均为 `793eba0459fd5300ab2ad86a38cb6f158eb342b4386e64d31604e88259089a97`；修订后的 `tests/e2e/contracts.spec.ts` hash 与冻结值 `66ac11065787b52e798d6614fdaca4398a5ed7e45ecb57ddc1fe6be5a470dbbb` 一致；`git diff --check` 通过。未修改应用实现或外部系统。

Evidence：[luna-retest.md](../output/orphan-audit/xyy-20260926-04/luna-retest.md)。

Remaining risks：本轮仅复测修订 AC1，未重复初轮已通过的页面矩阵、业务单测或截图；未访问真实 CMS/DB、部署或推送。交 Sol 后进入 Nova Review。

Handoff：Luna 修订 AC 独立复测 PASS，交 Sol → Nova Review；初轮 FAIL 保留。

### XYY-20260927-01 — 清理后验证准备

Task ID：`XYY-20260927-01`

Status：**READY，未开始清理后验证**。已读取合同、ownership/baseline、清理前 `runtime-before.json` 与 18 个保存响应；未清理候选、未重建 dist、未执行应用构建或外部写入。

Prepared：[luna-validation-plan.md](../output/orphan-cleanup/xyy-20260927-01/luna-validation-plan.md) 与只读 [luna-semantic-probe.mjs](../output/orphan-cleanup/xyy-20260927-01/luna-semantic-probe.mjs)。探针比较 15 个现用页面、广州 404、sitemap、llms 的 status、可见正文、title/description/canonical/JSON-LD、链接和媒体引用；归一化 origin，忽略 Astro 构建 hash、script/style 与空 wrapper，不执行 HTML 脚本。

Validation gate：Terra 冻结新构建后，必须使用全新隔离服务运行语义探针，并用 1440/390 检查 about/product/yundao/xiefu、9 服务路由矩阵、core SEO、广州 404、导航/CTA/About/Product 交互、console/pageerror 与横溢。不得复用旧 4399 bundle 作为新代码证据。

Check：`node --check output/orphan-cleanup/xyy-20260927-01/luna-semantic-probe.mjs` 通过。修正基线路径、H1 映射、对象/数组深比较及已知本地 origin 归一化后，以原 4399 对保存基线做自检：18/18 status、18/18 semantic 通过；该自检只证明探针自身，不能作为清理后证据。本阶段仍没有清理后 PASS/FAIL 结论，等待 Terra 实现冻结。

Handoff：交 Sol，等待清理后独立验证闸门。

### XYY-20260927-01 — 清理后独立验证

Task ID：`XYY-20260927-01`

Result：**PASS**。使用最终版 fresh build 与新隔离服务 `127.0.0.1:4509`；旧 4399 仅用于基线，4322/4321 未触碰。

Tests performed：18 条清理前响应语义比较 `18/18 status、18/18 semantic PASS`；定向 Playwright service-pages/service-motion/conversion-cta 结果 `9 passed、1 skipped`。覆盖 9 服务路由桌面/手机、运到 classic、鞋服移动/Reduced Motion、About 弹层、Product/CTA。Core SEO 6 路由均 200/H1/metadata/JSON-LD 完整；广州 canonical `404`、尾斜杠 `301 Location: /guangzhou-xiefu-yuncang`，随后 canonical 404；sitemap/llms 无广州匹配。

Regression coverage：Product 8 video/8 links 与保障区、运到 Signature/Experience/FAQ/CTA、鞋服 3 tabs/5 FAQ、About 荣誉大图交互均通过；广州 4 个媒体 hash 与 baseline 一致；package/package-lock 仅移除 `@astrojs/sitemap` 及独占传递依赖，无版本升级。截图与完整证据见 [luna-validation.md](../output/orphan-cleanup/xyy-20260927-01/luna-validation.md)。

Remaining risks：仅本地 fresh build、headless Chromium 两视口和不可达 Directus fallback；未访问真实 CMS/DB、提交表单、部署或推送。Terra 最终 typecheck/lint/format/unit/scan 作为实现侧证据，Luna 未重复完整 verify。

Handoff：Luna 独立验证 PASS，交 Sol → Nova Review；未修改应用实现。

### XYY-20260927-01 — Product 移动端补充覆盖

Task ID：`XYY-20260927-01`

Result：**PASS（补充覆盖）**。复用最终 dist，仅重启自己的 4509 隔离服务，未重建或重跑绿色套件。

Tests performed：390×844 Product 检查 9 个 slide、8 个 video/source、初始 `01 / 09`、点击下一个到 `02 / 09`，连续切换到保障区 `09 / 09` 并确认保障标题和 next disabled，再点击上一个回到 `08 / 09`；viewport/content 均 390，console/pageerror 为空。

Evidence：[product mobile screenshot](../output/playwright/xyy-20260927-01/product-390x844.png)，完整结果追加在 [luna-validation.md](../output/orphan-cleanup/xyy-20260927-01/luna-validation.md)。服务已停止，未修改应用实现。

Handoff：补充覆盖通过，交 Sol 继续 Nova Review。

### XYY-20260927-02 — 本地 `/news` 500 独立诊断

Task ID：`XYY-20260927-02`

Result：**诊断完成**。只读复现：4399/news 与 4321/news 均 HTTP 500、空响应；4322/news HTTP 200。当前已有 dist 未重建，由新 4509 进程提供 `/news` HTTP 200，title `行业动态 | 新亦源供应链`、H1 `鞋服物流知识库`，Directus 不可达时进入正常空内容 fallback。

Evidence：当前 `dist/server/entry.mjs` mtime `2026-09-27 07:33:23 +0800`，其 `/news` 映射的 `dist/server/chunks/index_B93yEmUX.mjs` 存在；news/directus 相关源码 baseline hash 均未变。完整证据见 [luna-diagnosis.md](../output/news-diagnosis/xyy-20260927-02/luna-diagnosis.md)。

Likely cause：旧 4399 进程启动时间早于当前 dist 重建，最符合旧 SSR entry/chunk 引用失效导致新闻路由动态加载 500；这是高可信推断，当前命名空间无法读取 PID 57592 的 stderr/`/dev/console`，未捕获缺失 chunk 堆栈。4321 为另一个全路由 500 的失效/过期实例。

Recovery boundary：4509 临时服务已停止；未重启 4399/4321，不宣称既有入口恢复。最小动作是服务所有者确认目标后用当前 dist 重启并复测 `/news`，必要时读取实际 stderr。

Handoff：交 Sol → Nova 复核；未修改应用、测试、配置、媒体或外部系统。

### XYY-20260927-03 — 发布前独立验证

Task ID：`XYY-20260927-03`

Result：**PASS（发布前本地门禁）**。

Tests performed：只读核对 `release-paths.json`/`candidate-check.json`、冻结 hash、主工作区保护 hash、配置与广州媒体；运行隔离环境 `npm run verify`，命令完整日志见 [verify.log](../output/release/xyy-20260927-03/verify.log)。candidate 共 141 路径，38 项保留 hash 与 103 项预期删除项精确匹配；主工作区 1,233/1,233 保护路径匹配。广州四份媒体均存在且 hash 匹配，未修改媒体。依赖与 Astro 配置均无 `@astrojs/sitemap`。

Regression coverage：verify 退出码 `0`；Astro typecheck 457 files、0 errors/0 warnings/0 hints；lint PASS；maintainability 624 files PASS；assets 68 referenced + 103 deployment assets across 429 source files PASS；Vitest 68 files/493 tests PASS；Astro server build PASS。完整结构化结果见 [luna-preflight.json](../output/release/xyy-20260927-03/luna-preflight.json)，报告见 [luna-preflight.md](../output/release/xyy-20260927-03/luna-preflight.md)。

Remaining risks：本轮未运行 `verify:release`、未部署、未推送 GitHub、未访问线上或提交表单；线上 `/healthz`、`/version`、`/news`、桌面/手机与独立 Playwright 4510 留待发布后步骤。中间 hash 脚本曾将 `null` 删除项及主工作区保护文件误作 candidate 缺失，已修正；最终证据按正确口径生成，应用无失败。

Handoff：Luna 发布前独立验证 PASS，交 Sol → Nova 发布前 Review；未修改应用、Git 或外部系统。

### XYY-20260927-03 — contracts 修复后复测（当前尝试）

Task ID：`XYY-20260927-03`

Result：**FAIL（发布门禁阻塞）**。隔离 `PLAYWRIGHT_PORT=4510` 的 contracts 定向用例 1 passed；随后完整 `npm run verify` 退出码 1，在 maintainability 阶段报告 `tests/e2e/contracts.spec.ts` 为 221 行、超过 220 行预算。typecheck 已 457 files、0 errors/0 warnings/0 hints；尚未进入 Vitest/build。

Evidence：[luna-retest.md](../output/release/xyy-20260927-03/luna-retest.md)、[luna-retest.json](../output/release/xyy-20260927-03/luna-retest.json)、[contracts-retest.log](../output/release/xyy-20260927-03/contracts-retest.log)、[verify-retest.log](../output/release/xyy-20260927-03/verify-retest.log)。

Likely affected area：仅测试文件维护性预算；Luna 未修改任何测试、应用、Git 或外部系统。Severity：HIGH，阻塞发布。需最小调整后沿同一 Task ID 重新跑完整 verify。

### XYY-20260927-03 — 最终 candidate verify 复测

Task ID：`XYY-20260927-03`

Result：**PASS（提交前完整 verify）**。Terra 仅将 `tests/e2e/contracts.spec.ts` 的 baseURL 断言排版压回既有 220 行维护性预算，未改变语义；Luna 未修改测试或应用。最终 `npm run verify` 在隔离环境退出码 0：457 files typecheck 零诊断、lint PASS、624 files maintainability PASS、68 files/493 tests PASS、资源检查与 Astro build PASS。

Evidence：[luna-retest-2.md](../output/release/xyy-20260927-03/luna-retest-2.md)、[luna-retest-2.json](../output/release/xyy-20260927-03/luna-retest-2.json)、[verify-retest-2.log](../output/release/xyy-20260927-03/verify-retest-2.log)。此前预算 FAIL 保留于 [luna-retest.md](../output/release/xyy-20260927-03/luna-retest.md) 与 `verify-retest.log`。

Remaining risks：线上部署、`verify:release`、GitHub/服务器状态及 staging 桌面/手机只读验收尚未由 Luna 执行；等待部署成功后按既定脚本验收。

Handoff：Luna 最终 candidate verify PASS，交 Sol → Nova/部署流程；未修改应用、Git 或外部系统。

### XYY-20260927-03 — staging 部署后线上只读验收

Task ID：`XYY-20260927-03`

Result：**PASS**。目标 `https://wz.tomatopia.top` Release `20260927T004516Z-4a5bb2a`，`/version` SHA `4a5bb2a3b8aff7bde49a9b6024222ebba0584502` 且 environment=`staging`；`/healthz` HTTP 200，CMS/contact 双依赖均 `ok`。`/news` HTTP 200，title 为“行业动态 | 新亦源供应链”、H1 为“鞋服物流知识库”。首页保留“获取仓配方案”、FAQ 8 项，Product 8 视频/9 slides/保障区与 `01 / 09 → 02 / 09` 切换，运到与鞋服页均 HTTP 200。

广州 canonical 旧 URL 为 404 无 Location，尾斜杠 301 到 canonical 后 404；sitemap/llms 均无旧页；已跟踪广州 JPG/MP4 HEAD 均 200。Playwright 线上只读检查 1440×900、390×844 均 PASS，无横向溢出、console/pageerror 为 0，截图覆盖首页/News/Product 两视口。完整报告见 [luna-post-report.md](../output/release/xyy-20260927-03/luna-post-report.md)，结构化结果见 [luna-post-result.json](../output/release/xyy-20260927-03/luna-post-result.json)，HTTP 原始结果见 [luna-post-http.json](../output/release/xyy-20260927-03/luna-post-http.json)。

Remaining risks：仅覆盖 staging 线上只读 HTTP/HEAD 与 headless Chromium 模拟视口，未提交表单、写 CMS/数据库，未覆盖真实设备或其他浏览器。验收 harness 的两个初始化问题已在成功运行前修正，未影响应用。

Handoff：Luna 线上独立 QA PASS，交 Sol 继续 GitHub 同 SHA CI 与最终验收；未修改应用、Git 或外部系统。

### XYY-20260927-04 — 冻结候选独立验证

Task ID：`XYY-20260927-04`

Result：**FAIL（完整 verify 被实现/配套英文测试的 claims literal 治理失败阻塞）**。测试前核对冻结应用哈希 163/163 匹配；`4321`、`4322` 保持监听，隔离端口 `4517` 空闲。

Tests performed：在显式 loopback/offline Directus、fake Xiansuo URL/token、`PUBLIC_SITE_URL=http://127.0.0.1:4517` 环境运行完整 `npm run verify`，真实退出码为 `1`。typecheck：510 files、0 errors/0 warnings/0 hints；lint PASS；maintainability 677 files PASS；assets 68 referenced + 103 deployment assets across 467 source files PASS；Vitest 为 80 passed files、1 failed file，529/530 tests passed。失败为 `tests/unit/claims.test.ts` 的 approved operational literals 扫描，发现 `src/i18n/about-ui-captions.ts => 24小时`、`tests/unit/english-claims.test.ts => 100%`、`tests/unit/english-footwear-ui.test.ts => 100%`、`tests/unit/english-footwear-ui.test.ts => 150+`。

Evidence：[verification-result.md](../output/english/xyy-20260927-04/luna/verification-result.md)、[verify.log](../output/english/xyy-20260927-04/luna/verify.log)、[frozen-hash-check.log](../output/english/xyy-20260927-04/luna/frozen-hash-check.log)。失败断言位于 `tests/unit/claims.test.ts:87`；疑似实现/配套英文测试范围，Luna 未修改应用、claim registry、既有测试或配置。

独立 acceptance 自检：三份自有 acceptance 测试 Prettier PASS、ESLint PASS；`tests/unit/english-acceptance-cms.test.ts` 独立运行 1 file/6 tests PASS，结果见 [acceptance-self-check.log](../output/english/xyy-20260927-04/luna/acceptance-self-check.log)。因完整 verify 已确认阻塞，依合同停止依赖该候选的 fresh build、4517 预览、focused E2E、视觉/交互及截图矩阵；没有留下新本地预览进程，也未触碰 4321/4322。

Likely affected area：English claim localization and newly added English About/Footwear literals/fixtures need Sol/Terra review against `src/lib/claims/` and the approved literal allowlist。Severity：MEDIUM，阻塞本任务 acceptance PASS。未执行真实 CMS、数据库、lead 写入、部署、commit 或 push。

Handoff：交 Sol → Terra 修复后沿同一 Task ID 重新运行完整 verify，再由 Luna 继续独立运行 focused E2E 与浏览器验收。

### XYY-20260927-04 — Round 2 独立验收（当前）

Task ID：`XYY-20260927-04`

Result：**FAIL（中文 mobile navigation 无障碍契约回归，且收尾发现候选漂移）**。测试前冻结哈希 163/163 匹配；`4321`、`4322` 未触碰，`4517` 已留置本地预览（managed session `74894`，监听 `0.0.0.0:4517`）。

Tests performed：显式 `DIRECTUS_URL/PUBLIC_DIRECTUS_URL=http://127.0.0.1:1`、fake Xiansuo `http://127.0.0.1:1`、fake token、`PUBLIC_SITE_URL=http://127.0.0.1:4517` 环境下，`npm run verify` 退出码 0：typecheck 510 files/0 diagnostics，lint、maintainability、assets、Astro build PASS，Vitest 81 files/530 tests PASS。focused unit 为 18 files/77 tests PASS。English acceptance fresh 联合 E2E 为 12 passed、2 个按测试设计跳过、退出码 0；接触表单单独复测 Chromium 1/1 PASS。路由机器结果显示 10 个 EN 路径 HTTP 200/lang=en/每页 1 个 H1，unknown EN 为真实 404，尾斜杠为 301，sitemap/llms 均包含 10 个 EN 路径。

Regression coverage：原有受影响 E2E fresh build 在 Chromium/mobile 共 48 passed、3 skipped、3 failed、退出码 1。失败为 `tests/e2e/service-pages.spec.ts:132/:151`（Chromium 与 mobile）和 `tests/e2e/product-video-sequence.spec.ts:198`（mobile）：页面实际可见 7 个中文 mobile 链接，但 `src/components/navigation/MobileNavigation.astro` 通过 `shellCopy('zh-CN').nav` 暴露 `aria-label="主导航"`，既有 contract 查找 `aria-label="移动端导航"` 得到 0 个 landmark。截图/ARIA 快照证实这是实现对既有中文无障碍语义的回归，不能修改原测试或放宽断言。

Evidence：[verification-result.md](../output/english/xyy-20260927-04/luna/verification-result.md)、[verify.log](../output/english/xyy-20260927-04/luna/verify.log)、[focused-unit.log](../output/english/xyy-20260927-04/luna/focused-unit.log)、[e2e-english-acceptance-retest.log](../output/english/xyy-20260927-04/luna/e2e-english-acceptance-retest.log)、[e2e-affected-regression.log](../output/english/xyy-20260927-04/luna/e2e-affected-regression.log)、[route-browser-results.json](../output/english/xyy-20260927-04/luna/route-browser-results.json)、[preview-4517-launch.txt](../output/english/xyy-20260927-04/luna/preview-4517-launch.txt)。

Acceptance harness：Luna 仅修正三处自有 acceptance 选择器缺陷（busy 状态稳定 submit selector、404 正文链接范围、mobile nav 内 button 范围），三份文件 Prettier/ESLint/diff check PASS，94/106/79 行；未修改应用、原有测试、配置或预算。修正后的 route/contact acceptance fresh serial 与并行复测均 PASS。收尾 hash 复核为 154/163，除两份上述自有 acceptance 测试外，另有 7 个 untracked English source/test 文件在验收期间发生漂移；Luna 未编辑这些文件，见 [post-owned-test-hash-check.log](../output/english/xyy-20260927-04/luna/post-owned-test-hash-check.log)。因此候选完整性也未满足，不能把本轮结果视作单一冻结候选 PASS。

Remaining risks：按确认的 MEDIUM 实现回归停止后续 1440/768/390/360 全量视觉截图、九个 Product sections/八视频、About gallery/warehouse、Home modal、FAQ、reduced-motion/no-JS 与 console/media 矩阵；这些不是 PASS 或未发现问题。未写 CMS/数据库、未提交 lead、未部署、未 commit/push；`4517` 仅本地预览供 Sol 检查。

Handoff：交 Sol；需先确认并修复中文 mobile navigation `aria-label` 兼容契约及候选漂移，再沿同一 Task ID 重新冻结、完整 verify、原有回归和浏览器 QA。

### XYY-20260927-04 — Round 3 final retest

Task ID：`XYY-20260927-04`

Result：**FAIL（英文首页中文内容与 About 移动端溢出）**。按 Round 2 归因要求先核对新冻结候选；起点与收尾均为 163/163 hash 匹配，0 missing/0 mismatch。未复用旧 PASS，未触碰 4321/4322；最终 4518 预览保留在 managed exec session `95642`。

Tests performed：loopback/offline Directus、fake Xiansuo 与 `PUBLIC_SITE_URL=http://127.0.0.1:4518` 下完整 `npm run verify` 退出 0（typecheck 510/0 diagnostics、81 files/534 Vitest、lint/maintainability/assets/build PASS）；English acceptance fresh Chromium/mobile 为 12 passed、2 designed skips；原有 home/about/product/footwear/cases/navigation/contact 相关中文回归为 51 passed、3 existing skips；CMS acceptance unit 为 1 file/6 tests PASS。日志与退出码见 `output/english/xyy-20260927-04/luna/final/`。

Visual/interaction：完成 60 条浏览器记录与截图（10 EN 页面 × 1440/768/390/360，10 中文对应页 × 1440/390），0 console error、0 pageerror、0 bad response；完成 Home case modal Escape/overlay、About explorer/history/gallery/honors、Product 10 sections/8 videos、四服务 FAQ/鞋服 tab、mobile contact mock success、5 路由 no-JS 检查。截图和机器结果见 [verification-details.md](../output/english/xyy-20260927-04/luna/verification-details.md) 与 `output/english/xyy-20260927-04/luna/final/visual-matrix/`；已人工读取 EN home/About、returns 及中文 home 代表截图。

FAIL 1：`/en` 在四个验收宽度都渲染非许可中文业务文案，包含 `多渠道订单履约`、`鞋服库存管理`、`快速订单处理`、`运到智能寄件平台` 及其描述；不是语言切换或法律标签。证据：`visual-matrix/screenshots/en-{1440,768,390,360}.png`、`browser-results.json` 的 `/en` `cjkText`。Likely affected area：英文首页服务/解决方案文案绑定。Severity：HIGH，验收阻塞。

FAIL 2：`/en/about` 在 390×844 文档 `scrollWidth=403`（+13px），360×844 为 +30px；直接探针定位 `.about-gallery` 的 `scrollWidth=403`。证据：`visual-matrix/screenshots/en_about-390.png`、`en_about-360.png`、`browser-results.json`。Likely affected area：About gallery responsive layout。Severity：HIGH，验收阻塞。

Evidence：[verification-result.md](../output/english/xyy-20260927-04/luna/verification-result.md)、[verification-details.md](../output/english/xyy-20260927-04/luna/verification-details.md)、`final/frozen-hash-start.log`、`final/frozen-hash-end.log`、`final/verify.log`、`final/e2e-english-acceptance.log`、`final/e2e-affected-regression.log`、`final/visual-matrix/browser-results.json`。

Handoff：未修改应用、原有测试、配置、CMS、数据库或外部系统；已停止依赖实现修复的后续昂贵验收。需由 Sol 派发修复并生成新的 freeze 后，沿同一 Task ID 重新执行完整 verify、中文回归与视觉矩阵。

### XYY-20260927-04 — Round5 targeted final retest

Task ID：`XYY-20260927-04`

Result：**FAIL（About mobile overflow、Retail distribution initial H1 overlap、Contact mobile eyebrow overlap）**。Round5 起止冻结哈希均为 165/165 match，0 missing、0 mismatch；未修改应用、原有测试、配置、CMS、数据库或外部系统。

Tests performed：loopback/offline Directus、fake Xiansuo、`PUBLIC_SITE_URL=http://127.0.0.1:4520` 下完整 `npm run verify` exit 0：typecheck 510 files/0 diagnostics，lint、677-file maintainability、assets、81 files/535 unit tests、build PASS。English acceptance Chromium/mobile 为 12 passed、2 designed skips、exit 0；受影响原有 Home/About/cases、Repair/B2B、service motion/pages、ConversionCTA 回归为 34 passed、2 skips、exit 0。Round3 unchanged CMS evidence 6/6 PASS is reused by scope; current full unit run independently passed all 535 tests。

Browser/interaction：新鲜 4520 预览下完成 60 条页面记录和 60 张初始截图（10 EN × 4 宽度，10 中文 × 1440/390），所有 EN 记录 `scrollY=0`、lang/H1 正确、0 console/page/bad response；English CJK 仅 exact allowed switch/legal labels。独立交互 exit 0，26 states：Home modal Escape/overlay、mobile nav、About explorer/history/gallery/South-East warehouse section/article、9 services slides（8 videos+assurance）、FAQ、footwear/Repair keyboard tabs、mock contact success。人工读取了 EN About/Retail/Contact/Privacy 及中文 Home/About/三服务 CTA 对照图。

FAIL 1：`/en/about` 横向溢出，390 为 +9px、360 为 +24px；direct probe 定位 `.about-gallery__eyebrow` / `.about-gallery__statements` 链。Severity：HIGH。

FAIL 2：`/en/retail-distribution` 初始 H1 在 390/360 被固定 header 覆盖；header `y=6..96`，H1 `y=71.1875..305.4531` / `71.1875..302.8906`。`scrollY=0` 且截图人工确认首行遮挡。Severity：HIGH。

FAIL 3：`/en/contact` 的 `Contact` eyebrow 在 390/360 被固定 header 覆盖；eyebrow `y=64..84`，header `y=6..96`；1440/768 无此覆盖。Privacy English eyebrow/H1 四宽度已通过。Severity：HIGH。

Evidence：`output/english/xyy-20260927-04/luna/round-5/verification-details.md`、`verification-result.md`、`round-5/verify.log`、`round-5/e2e-english-acceptance.log`、`round-5/e2e-affected-regression.log`、`round-5/visual-matrix/browser-results.json`、`round-5/direct-probe.log`、`round-5/hero-spacing-probe.log`。

Handoff：交 Sol；需返修上述三个实现缺陷、生成新 freeze，并沿同一 Task ID 重新执行独立 Round5 retest。4520 预览保持运行供 Sol 复核；真实 CMS/数据库/lead/deployment 均未触碰。

### XYY-20260927-04 — Round6 final independent QA

Task ID：`XYY-20260927-04`
Risk：`MEDIUM`
Result：**PASS**。

Candidate safety：Round6 implementation manifest 166/166 matched at start. At end, 165 matched, 0 missing and 1 mismatch; the only mismatch is Luna-owned `tests/e2e/english-acceptance-contact.spec.ts`, which now contains the required contact response matrix. Unexpected application drift is 0. Round5 artifacts remain archived and reused evidence is labelled as reused.

Tests performed：在正确继承的 Directus/Xiansuo loopback、fake token、`PUBLIC_SITE_URL=http://127.0.0.1:4524` 环境中，`npm run verify` exit 0：Astro check 510 files/0 diagnostics、lint PASS、maintainability 677 files、assets 68 referenced + 103 deployment assets、Vitest 81 files/535 tests、build PASS。English acceptance E2E 为 `13 passed / 1 existing design skip`、exit 0；contact matrix 在 Chromium 与 mobile 均执行。受影响中文 `about-cases`、contact contract、B2B、CTA 回归为 `17 passed / 5 existing skips`、exit 0。CMS acceptance focused unit 为 `1 file / 6 tests`、exit 0。日志集中在 [round-6 evidence](../output/english/xyy-20260927-04/luna/round-6/)。

Behavioral coverage：新增/更新的 owned English contact acceptance 覆盖 busy/network/success、400 validation、503 storage、429 rate limit、unknown/toString/constructor/**proto**、HTTP200 `{}`/`null`/`{success:false}`/invalid JSON；失败态保留输入与 consent、恢复 submit、禁止 Thank you，成功态 reset。均为 mock route，无真实 lead。

Browser coverage：fresh 4524 harness exit 0，22 页面记录、28 张稳定截图、0 console/page/bad-response，覆盖 English About/Contact/Retail/Privacy 四视口、Chinese 三路由对照、B2B CTA mobile、About controls/gallery normal first-middle-end、独立 reduced-motion/no-JS，以及 mobile Product 9/9（8 videos + assurance）。English H1/eyebrow/controls 使用真实 2D overlap 检查；document/internal overflow 均为 0。sitemap/llms 各包含 10 个 English 路由，unknown English 为 404。人工读取关键截图通过。

Remaining risks：仅 local offline Chromium/mock contact 覆盖；未执行 live CMS、真实 lead、数据库、部署、`verify:release`、commit 或 push。B2B CTA 的 `scrollIntoViewIfNeeded` 截图中 eyebrow 位于 fixed header 边界，但本合同要求的 CTA heading/action 完整性与宽度均通过；这不是本轮阻塞项。Round5 未改变的 desktop Product9 与既有 Home/modal/explorer/FAQ/tab 等证据为 reused，不冒充 Round6 新执行。

Handoff：Luna 独立 QA PASS，交 Sol → Nova Review → Sol 最终验收；4524 已停止，4321/4322 未触碰。

### XYY-20260927-04 — returns title targeted retest

Task ID：`XYY-20260927-04`
Result：**PASS**。

Tests performed：仅在自有 `tests/e2e/english-acceptance-routes.spec.ts` 增加真实浏览器 H1 Range 几何回归。测试递归收集 H1 非空文本节点的 `Range.getClientRects()`，逐行检查视口与所有 `overflow-x/y: hidden|clip|scroll|auto` 祖先边界；字体等待上限 2 秒，不以 `document.scrollWidth` 或容器高度代替文字判定。按 Playwright 项目分工完成 10 条英文路由 × 1440/768/390/360 共 40 组合，全部通过。fresh offline `npm run verify` 退出码 `0`：Astro check 510 files/0 diagnostics、lint PASS、maintainability 677 files（owned acceptance test 219 行）、assets PASS、Vitest 81 files/535 tests PASS、Astro build PASS。自有测试格式、ESLint、diff check 通过。实际日志：[verify.log](../output/english/xyy-20260927-04/luna/returns-title-retest/verify.log)、[e2e-routes-returns.log](../output/english/xyy-20260927-04/luna/returns-title-retest/e2e-routes-returns.log)。

Regression coverage：英文 acceptance 与原有 returns service E2E 在 fresh 4524 预览退出码 `0`，共 `17 passed / 1 existing design skip`；其中 route contract/语言切换/404/trailing slash/mobile shell 通过，原 returns redesign 的 Chromium/mobile 正常与 no-JS 共 4 项通过。返回页四宽度英文截图共 4 张、中文 `/tuihuo-zhijian` 对照截图 2 张，实际逐张读取；英文完整 H1、导航、媒体、CTA/FAQ 可用，中文标题 `white-space: nowrap` 在 1440/390 保留。独立 probe 为 6/6 cases、0 failures：H1 Range、header-H1 不相交、nav/media/CTA/FAQ、中文 nowrap、overflow、console/pageerror/bad response 均通过。证据：[returns-preview-probe.json](../output/english/xyy-20260927-04/luna/returns-title-retest/returns-preview-probe.json)、[screenshots](../output/english/xyy-20260927-04/luna/returns-title-retest/screenshots/)。两个 frozen hash 日志均为测试完成后的收尾一致性核验，不能作为测试前/后起止证据；两次均为 167 entries、166 matched、0 missing、1 mismatch，唯一 mismatch 是 Sol 已接受的 Luna 所有 `tests/e2e/english-acceptance-routes.spec.ts`，原始日志保留于 [frozen-hash-start.log](../output/english/xyy-20260927-04/luna/returns-title-retest/frozen-hash-start.log) 与 [frozen-hash-end.log](../output/english/xyy-20260927-04/luna/returns-title-retest/frozen-hash-end.log)。Sol 在测试前已核对最新两应用 delta 与 167-path freeze；本轮未观察到应用漂移。完整汇总见 [verification-result.md](../output/english/xyy-20260927-04/luna/returns-title-retest/verification-result.md)。

Remaining risks：验证限本地离线 Chromium/mock fallback 与模拟视口；未访问 live CMS、未提交真实 lead、未操作数据库、未部署、未 commit/push、未运行 `verify:release`。未覆盖真实设备及 Firefox/Safari。

Handoff：Luna 独立 QA PASS，交 Sol → Nova 增量 Review → Sol 最终验收。4524 已停止，4321/4322 保持原监听；未修改应用、配置、原有中文测试或其他角色日志。

### XYY-20260927-05 — language suggestion independent QA

Task ID：`XYY-20260927-05`
Result：**PASS**。

Tests performed：Luna 仅新增并验证 `tests/e2e/language-suggestion-behavior.spec.ts`（213 行）与 `tests/e2e/language-suggestion-layout.spec.ts`（202 行），均在 220 行预算内；Prettier、ESLint、diff check 通过。显式离线 Directus/Xiansuo 环境下 fresh `npm run verify` exit 0：Astro check 516 files/0 diagnostics、lint/maintainability/assets/build PASS、Vitest 82 files/537 tests PASS。4526 fresh browser 联合 E2E 为 31 passed、1 existing design skip、exit 0，覆盖新 behavior/layout、English acceptance routes 与原有 returns `service-redesign.spec.ts`，Chromium/mobile 两项目均执行。附加 accept persistence probe 为 2 cases/0 failures，验证接受 English 后返回中文及 reload 均不再提示。完整汇总见 [verification-result.md](../output/language-suggestion/xyy-20260927-05/luna/verification-result.md)。

Regression coverage：覆盖首个 supported language、fallback、无自动跳转、paired/unpaired English 目标、accept/keep/close/Escape/manual switch 双向持久化、有效/非法/拒绝 storage、focus/no-JS、scroll/resize/ResizeObserver header offset、dismiss reset、真实 H1/导航/strip 几何与产品内部滚动。7 张代表截图已实际读取：稳定中文 home 1440/390、English About 390，以及中文 product/about/returns/contact 390；两张早期 home 截图保留为动画诊断，不计入代表 PASS 数。截图、hash、命令和退出码均在上述报告及同目录日志中；冻结 7/7 start 与 end 均为 matched，0 missing/0 mismatch。

Remaining risks：验证限本地 offline fallback、Chromium 与模拟 mobile；未覆盖 live CMS、真实设备、Firefox/Safari、真实 lead、部署、`verify:release`、commit 或 push。未重复无关完整媒体互动矩阵；4526 已停止，4321/4322/4524 未触碰。初始两次 verify 失败仅为新增测试自身类型/残留引用问题，已修正并由最终 fresh verify 通过，详见 `verify-test-type-failures.log`。

### XYY-20260927-06 — English stats layout Round2 independent QA

Task ID：`XYY-20260927-06`
Result：**PASS**。

Tests performed：Round2 新冻结测试前后均为 `2/2 matched、0 missing、0 mismatch、exit 0`。显式离线环境下 fresh `npm run build` exit 0。修正后的真实浏览器 probe 覆盖 16 个 EN 宽度（1649、1440、1351、1350、1280、1101、1100、1024、801、800、768、701、700、430、390、360），桌面与真实 mobile context 均执行；所有 `data-raw` 前后均等于实际文字并稳定，EN 16/16 无 Range 文字重叠、clip ancestor 越界或 viewport 横向越界。360px 实际点击展开 Data notes，正文 7 个 Range 完整可见。新 `stat-num` 计算 line-height 1.1 已由浏览器记录确认。完整报告：[verification-result.md](../output/playwright/xyy-20260927-06/luna/round2/correction/verification-result.md)。

Regression coverage：实际读取 13 张代表卡片截图（EN 1649/768/390、ZH 1440/390），30 张正常模式卡片截图均保留；数字、单位、经营能力、tenure 与 lifecycle 标签/说明完整。Luna 使用 bundled HeadlessChrome 149；旧中文 baseline 来自 Chrome 152，文字宽度差异作为跨引擎不可比项保留，不冒充应用回归。Sol 独立使用同引擎 Chrome 152 对中文 1440/390 各 58 元素做 before/after，对比结果为 `0` geometry/style diff；结合 Luna 中文卡片截图确认本次英文 CSS 未改变中文布局。Round2 初始探针的 details/跨引擎误报已归档在 `luna/round2/initial/`，未覆盖。

Remaining risks：验证限本地 offline fallback 与 Chromium/模拟 mobile；未覆盖 live CMS、真实设备、Firefox/Safari、真实线索、部署或 `verify:release`。Sol 的 4531 fresh preview 保持运行供最终验收；Luna 未启停 4531，未触碰 4530 或其他旧端口，未修改应用、配置或已有测试。

### XYY-20260927-07 — navigation language spacing independent QA

Task ID：`XYY-20260927-07`
Result：**PASS**。

Tests performed：Luna 使用 Sol 管理的离线 4532 预览和真实 Chromium（version `149.0.7827.55`）运行独立导航探针；显式假 Directus/Xiansuo 环境，最终命令 exit 0。中文与英文首页在 1440、838、768、640、639、600、560、559、390、360px 共 20/20 组合通过：实际文字 Range 均在 header/viewport 内，点击盒无重叠，导航文字与 href 无基线漂移；桌面语言间距 16px 或以上，窄屏为 8px，桌面一行、窄屏两行且链接全部可见。639/600px 的首页、About、Contact 中英文共 12 个标题边界检查通过。提示条显示时 header 位于条下方，关闭后 offset 从 `76.578125px` 恢复 `0px`；键盘焦点保持在 `site-language-switch`，Enter 双向 `/` ↔ `/en` 通过。完整报告：[verification-result.md](../output/playwright/xyy-20260927-07/luna/correction/verification-result.md)。

Regression coverage：实际读取 8 张截图（中英文 838、390、640、639），确认桌面单行、窄屏双行、语言入口留白及无可见裁切/重叠。冻结 CSS 测试前后均为 1/1 matched、0 missing、0 mismatches、exit 0，详见任务目录 `luna/frozen-hash-start.log` 与 `luna/frozen-hash-end.log`。初次 networkidle 超时和隐藏导航选择器误报保留在 `luna/correction/initial/`，修正后的 domcontentloaded 探针为最终证据。

Remaining risks：验证限本地离线 fallback、模拟视口与 bundled Chromium；未覆盖 live CMS、真实设备、Firefox/Safari、`verify:release`、真实线索、数据库、部署、commit 或 push。Luna 未启动或停止 4532，未修改应用、配置、持久测试或其他角色文件。

### XYY-20260927-08 — English digital details independent QA

Task ID：`XYY-20260927-08`；Risk：`MEDIUM`；Result：**PASS**。本轮由当前继承模型承担 Luna 独立验证职责，未宣称切换至固定 `gpt-5.6-luna`。

Tests performed：接手后独立确认初始应用 freeze 22/22；发现空/变更英文 classic 服务隐藏正文却仍生成 5 条 FAQ JSON-LD，报 Sol 后由 Terra 修复。应用 freeze 开始与收尾均 22/22 matched，0 drift；Sol 收入已冻结的两份 Luna E2E 后，最终再核对 24/24 matched。Luna 只写两份自有 E2E（133/190 行）、本任务证据与本日志。scoped Prettier/ESLint、693-file maintainability、typecheck 524 files/0 diagnostics 通过；限定 8 files/40 单测通过，FAQ guard 增量另以实际源码表达式和真实 helper 验证 7/7 组合通过。详见 [verification-result.md](../output/english/xyy-20260927-08/implementation/luna/independent/verification-result.md)。

Browser/visual：复用 Sol 最终离线 4533 fresh 预览，按分段完成证据计 11 个独立 E2E PASS、1 shared-SSR design skip。首轮 9 PASS/1 skip 后两项 harness 滚动顺序失败已修；Smart desktop reporter 明确 PASS 后父进程 exit143，未将整命令说成通过；mobile 单独补测明确 1 PASS/exit0。两新页×1440/768/390/360 共 8 组合/56 次 Range、真实裁切祖先、邻居、导航及横向溢出采样零失败；console/page/http 错误 0。两中文+四既有英文页正文/媒体/链接基线 6/6 精确相同；4 组末尾 CTA 实际点击到英文联系页，完整滚动后 Smart 19 个 reveal 块均可见。32 张截图保留，实际读取 16 张代表截图。中文 116 元素几何零差异为独立核对并明确复用的 Sol 同 Chrome152 证据，未做跨引擎混比。

Remaining risks：范围限本地离线 Chrome152/模拟视口；CMS 边界为真实 helper/源码表达式组合与既有mock单测，不冒充 live CMS 或空内容 SSR 整栈测试。未访问真实 CMS、提交 lead、操作数据库、启停预览、提交/推送/部署；未重复无关全量 verify/release。前任测试、harness/类型/媒体口径误报及143进程退出日志均保留，详见最终报告；当前 QA 无剩余阻塞。交 Sol → Nova Review，4533 继续由 Sol 管理。

### XYY-20260928-02 — Independent release preflight

Task ID：`XYY-20260928-02`；Risk：`HIGH`；Result：**PASS（仅发布前独立 QA）**。本轮由继承主会话模型承担 Luna 职责，未宣称固定 `gpt-5.6-luna`。前任同任务报告缺少支持其 PASS 的实际执行日志，原件保存在 `output/release/xyy-20260928-02/luna/interrupted-predecessor/`，不纳入门禁；本条结果来自替代会话实际执行。

Tests performed：在候选副本与净化环境中，使用明确的离线 Directus、假 Xiansuo token 和验收站 PUBLIC_SITE_URL，完整 `npm run verify` exit 0：Astro check 524 files、0 errors/warnings/hints；lint PASS；693-file maintainability、68 referenced/103 deployment assets across 477 source files PASS；Vitest 83 files/541 tests PASS；Astro server build PASS。`npm run format:check` exit 0；`npm audit --omit=dev` exit 0、found 0 vulnerabilities。三个完整命令、时间、退出码及原始日志均在 [independent/preflight.md](../output/release/xyy-20260928-02/luna/independent/preflight.md) 和同目录 JSON 中。

Integrity：测试前后 frozen/candidate/workspace 均 194/194 matched、0 缺失/差异；候选 HEAD 为 `4a5bb2a3b8aff7bde49a9b6024222ebba0584502`，实际 Git 变更集合与194条清单精确相等，0额外路径，diff check 通过。候选仅 `.env.example`，未加载真实环境文件；node_modules/.astro/dist 均为忽略项。历史04–08验收合成仅作来源相关性，不冒充本轮浏览器执行。

Remaining scope：本轮未执行 E2E/verify:release 或线上浏览器验收；原部署脚本的完整 verify:release 仍须在远端动作前通过，部署后只读 QA 待 Sol 派发。未修改应用/测试/配置、未真实 CMS/数据库/线索写入、未 commit/push/deploy、未触碰旧服务。交 Sol → Nova 发布前 Review；本次门禁无剩余阻塞。

### XYY-20260928-02 — Initial staging online QA

Result：**FAIL**。目标 wz.tomatopia.top，实际 ce682aba1b4322cea2f6d40a6470efcae357d0d3 / 20260928T002840Z-ce682ab；继承模型独立承担 Luna 职责。Chrome 154.0.8037.57、1440×900 与 390×844，完成 30 首屏与 6 重点样本。12 EN HTTP200/真实404、语言/SEO、语言提示接受/关闭/持久化、两详情中英配对、标题/导航布局通过；最大横向溢出0px，console/pageerror/资源HTTP错误0。

首页 CMS 三服务全部缺失，03 的 digital 入口不存在，固定 Smart shipping 被编号01，真实业务 AC 未满足，已返回 Sol 返工。保留同 heading Range 字体行盒的17条原始误报与视觉/ink 复核；原手机 stats 长图为计数动画/自动滚动采集无效，已用6张终值 viewport 截图替代并逐图读取。媒体取消另经 GET206 核实存在；初始 EROFS 和 guard 超时均保留，不冒充PASS。详见 [post-report.md](../output/release/xyy-20260928-02/luna/online/post-report.md)、同目录 post-result.json 和原始命令/截图。未修改应用或持久测试，未真实写入；所有自有浏览器已关闭。新候选结果另记，不覆盖初版FAIL。

### XYY-20260928-02 — Rework candidate Round1

Result：**FAIL**。完整 npm run verify exit 1；543 单测 PASS、1 FAIL（claims.test.ts:87），新增来源指纹、fixture 与测试触发16条数字字面量守卫，构建未到达，未执行SSR。已返回 Sol → Terra，未修改守卫/白名单/实现。npm run format:check exit 0；196 路径候选/工作区匹配，候选仅4个指定文件变化，原始fixture与本次公开CMS捕获3条完全相同。源文件、冻结清单及失败原始日志均保留，见 [round1-report.md](../output/release/xyy-20260928-02/rework/luna/round1-report.md)。后续新冻结使用独立round2证据；依赖未变，不重复audit。

### XYY-20260928-02 — Rework candidate Round2

Result：**总体FAIL，功能门禁PASS**。独立完整verify exit0（525类型文件零诊断、694文件预算、83文件/544单测、build PASS），format exit0；196冻结路径前后无漂移。真实interpolateClaims展开模板fixture与原始公开3条精确相同，7类空/未知/改写拒绝通过。只读raw-CMS mock→候选SSR，Chrome154、1440/390，01–04 DOM恢复，03/04四次真实点击正确，43请求全部GET、浏览器错误0。

实际逐图读取9张后发现390首页03编号被dashboard覆盖；2/5/8秒稳定几何与数字中心hit-test确认是真实遮挡（badge z=auto/frame z=1），已返回Sol→Terra定向CSS修复。见 [Round2 report.md](../output/release/xyy-20260928-02/rework/luna/round2/report.md) 与原始截图/JSON。未修改实现/持久测试，未写真实CMS/数据库/表单；自有4512/4513与浏览器全部关闭。原线上与Round1FAIL证据保留，后续Round3另记。

### XYY-20260928-02 — Rework candidate Round3

Result：**PASS，仅本地冻结候选**。完整verify与format均exit0：525类型文件零诊断、694文件预算、83文件/544单测、claims守卫/build通过；197路径前后0漂移，原4来源/fixture/test路径相对Round2未变，新增英文03 CSS为第5路径。Round2真实插值/原始snapshot精确相等与7类严格拒绝明确复用，本轮完整单测重新执行。

Chrome154.0.8037.57，原始公开3条→只读mock→候选SSR，1440/390的01–04及03/04四次实点通过；360/768仅03补测。四宽度badge/frame/caption与文字hit-test零问题，独立读取6张最终代表图确认无遮挡；中文新增英文选择器0匹配，标题导航正常。63次mock请求全GET、浏览器异常0，12条CLI命令exit0。详见 [Round3 report.md](../output/release/xyy-20260928-02/rework/luna/round3/report.md)、result.json与原始截图/命令。

保留中文lang探针预期错误与自有端口TIME-WAIT记录，修采集器后重采，未改应用或布局/链接断言、未重跑已过verify。自有4512/4513及浏览器已关闭；未改持久测试、写真实CMS/数据库/表单、提交/部署。限制为本地raw snapshot与Chrome模拟视口；原上线FAIL/Round1/Round2FAIL保留，交Sol→Nova→Sol后续阶段。

### XYY-20260928-02 — Final deployed targeted QA

Result：**PASS**。独立Luna设计探针，Sol协调执行，Luna独立验收；实际使用继承模型，不宣称专用5.6 Luna。Sol运行冻结collector（session45280、exit0），本人独立核对6条CLI原始日志/退出码、生成探针及collector hash、19项记录一致性并实际读取桌面/手机两图。唯一完整run为20260928T033101Z，实际staging SHA5a1227443a722891c41c8006fd738a09063b0510、release20260928T023618Z-5a12274。

/version、health200且依赖ok，12EN200/未知路径真404。Chrome154.0.8037.57，1440×900与390×844，首页01–04正确、03/04四次实点详情及一次中英对应入口/偏好正确；导航间距17.67px/8px，overflow0、browser errors0。手机03badge/frame/caption完整可读，文字hit-test均true；桌面caption在截图屏下，仅计盒/Range分离与包含，不冒称屏内hit-test。自有浏览器全部关闭。见 [最终报告](../output/release/xyy-20260928-02/rework/luna/online-final/post-report.md)、post-result.json及原始证据。

两次权限等待中断均未执行，默认沙箱EROFS仅HTTP通过；全部保留且不算页面PASS/FAIL。原36样本/完整语言交互/stats终值图明确复用为未改代码的既有线上证据，不称最终SHA重跑；初版、Round1、Round2失败记录不覆盖。未重跑collector/全verify/全矩阵、未修改业务或写真实CMS/数据库/表单。范围限Chrome模拟视口、指定staging定向QA，交Sol→Nova最终Review。

### XYY-20260928-03 — Published English cases independent QA

Task ID：`XYY-20260928-03`；Risk：`HIGH`；Result：**PASS，仅冻结本地候选**。继承模型承担独立 Luna 职责，不宣称专用模型。Luna 实际发起完整 verify、来源探针及浏览器执行，独立判读结果；未用实施者自测替代门禁。六个冻结文件前后与 root/candidate 精确匹配，候选 HEAD5a1227443a722891c41c8006fd738a09063b0510、零漂移、仅六路径差异。

Fresh `npm run verify` exit0：527 类型文件零诊断、lint、696 文件预算、资产检查、84 文件/547 单测、claims 守卫和 build 通过；format exit0。实际 getCases 归一化后，公开 raw fixture 六条顺序及 TOYOUTH 正确，未注入 INMAN；独立 probe 验证 img/image_file/accent 三类更新接受保留，正文/名称/分类等七类变更拒绝且有诊断，成功 empty 保持空。fixture 与公开 snapshot 完整 JSON 精确相等。

Chrome154.0.8037.57，1440×900/390×844，raw published 与 successful-empty 共四组：两英文页面各六条且所有实际图片加载；桌面六弹窗、手机 UR/TOYOUTH 共八次实点并关闭，内容/语义为英文。中文 home/cases 两视口各六；空首页无 gallery/案例CTA/modal，案例页明确空态，无回填。横溢0px，page/console/http/requestfailed/blocked均0；53次mock请求全GET，12条CLI命令exit0。实际读取12张代表截图，确认弹窗完整可读、手机关闭按钮可达及两视口空态。

默认 sandbox 首次因 npm cache EROFS 浏览器未启动，保留为环境阻塞；必要权限获批后由 Luna 执行同一collector（session71058 exit0），未通过换缓存规避权限。自有4512/4513及浏览器全部清理，旧4321/4322未操作。详见 [report.md](../output/english-cases/xyy-20260928-03/implementation/luna/report.md)、result.json、原始命令/日志及指定截图。限制为本地公开快照与Chrome模拟视口；未改应用/配置/持久测试，未真实CMS/DB/lead写入、提交/推送/部署，未重复audit或全站矩阵。交 Sol → Nova；verify:release和部署后只读验收仍属后续阶段。

### XYY-20260928-03 — Deployed staging online QA recovery

Task ID：`XYY-20260928-03`；Result：**PASS**。本轮准确身份为“独立Luna设计探针，Sol协调执行，恢复后的Luna独立验收”；Sol 协调未改变的冻结 online runner（session85997，exit0），Luna 独立审阅原始证据，不宣称本轮运行由 Luna 实际发起。首轮默认 sandbox 的 npm cache EROFS 失败保留在 `implementation/luna/online/run-20260928T064859Z/`，不计为页面结果。

线上 `/version` 200 精确匹配 `b90b7771bf58ed7f93ca08c58a2519d9dea52509`、staging、`20260928T054511Z-b90b777`；`/healthz` 200 且 CMS/contactStorage 均 ok。Chrome154.0.8037.57 在 1440×900、390×844 两视口的 `/en` 与 `/en/cases` 均为六项，顺序精确为 `ur`、`maxrieny`、`xingmian`、`meiyi`、`romi-studio`、`toyouth`，无 Inman。六张首页图片均 complete 且 naturalWidth>0；UR/TOYOUTH 弹窗均实际打开并关闭，内容、图片、英文 `Close case` 正常；中文 `/` 与 `/cases` 两视口均六项且 `zh-Hans`。横溢为0，page/console/HTTP/blocked/failed/unexpected request 错误均为0。6/6 原始命令 exit0，run-code JSON 与提取 `browser-results.json` 精确相等，cleanup remainingSessions 为空。

Luna 亲读三张线上代表截图：`online/run-20260928T072929Z/1440/home-gallery.png`、`390/modal-toyouth.png`、`390/cases-toyouth.png`；桌面六列、手机 TOYOUTH 弹窗与案例末卡均可读。成功 empty、CMS 错误边界及源变化拒绝引用同 Task ID 已完成本地独立证据，未通过线上 CMS 制造测试数据。证据与完整结果见 [online/post-report.md](../output/english-cases/xyy-20260928-03/implementation/luna/online/post-report.md) 和 [online/post-result.json](../output/english-cases/xyy-20260928-03/implementation/luna/online/post-result.json)。

Remaining risks：范围限指定 staging 两视口和 Chrome 模拟视口，未覆盖真实设备、Safari/Firefox 或全站矩阵；未运行新的 verify/verify:release，未提交表单、写 CMS/数据库或启停 4321/4322。采集器创建的浏览器已全部关闭。

### XYY-20260928-04 — Complete English cases independent QA

Result：**PASS，仅本地候选**。实际继承父会话模型承担 Luna 职责，未宣称专用5.6 Luna。独立Luna设计/判读，Sol协调完整verify与collector实际执行：verify原始日志541类型文件零诊断、86文件/553单测、lint/维护性/资产/build全通过；完整verify早于最终E2E收入，明确不冒称其覆盖最终spec。

最终r2四宽1440/768/390/360各六详情与32项stats精确通过（合计128项），Range/卡片/裁切祖先0问题，图片ready、溢出0、浏览器错误0。每宽UR/MEIYI真实卡→弹窗→详情→联系GET、关闭/后退，同案例语言按钮/建议条、无JS锚点、新标签均通过。两宽empty、正文变更/unknown/401/403真实SSR边界通过；698次mock请求全GET、18条CLI raw与提取JSON一致。持久spec默认fallback两项目8/8 PASS，无整组skip或ignored依赖。

亲读最终13张代表图，MEIYI手机范围在破折号处换行且端点完整；UR重复单位已修。保留390 UR首卡位于固定导航之后、empty首屏未包含空态正文的取景限制，不冒称截图覆盖。39路径运行前后无漂移，结束后仅等价类型排版修预算，转译JS逐字相同；最终spec hash b625c5c4，fixture fd266002，定向格式/lint/711文件预算/diff PASS。报告及原始证据见 `output/english-cases/xyy-20260928-04/implementation/luna/report.md`。

原采集器失败、EROFS及ROMI Rapid/Fast误报均保留；最终无本地产品阻塞。未修改实现、写真实CMS/DB/线索、提交/推送/部署；自有mock/SSR/浏览器清理完毕。交Sol→Nova，后续verify:release和部署后QA独立执行。

### XYY-20260928-04 — 发布后检查与空格定向复测

- e764 首次成功部署后，独立核对线上六案例32项、三宽96项检查、modal→详情新文档、语言/无JS、version/health及零浏览器错误；原 collector PASS，视觉发现TOYOUTH列表英文词组粘连，经Sol判定需修复，报告总体保留FAIL，不抹去通过的独立功能证据。
- 两行空格补修后本地定向独立PASS：1440/390/360每宽17项精确文本、TOYOUTH两完整短语、实际详情新文档、无溢出/裁切；中文与e764同浏览器SSR/DOM/几何完全相同。亲读7张截图，核对18条CLI/rawJSON、39项冻结和全GET/清理证据。Sol执行冻结collector和完整verify，Luna独立核对原始证据（553单测、541类型、711预算与build），未冒称自行重跑。详见 `implementation/luna/unit-spacing/report.md`；当前只本地通过，待新SHA线上定向补验。

### XYY-20260928-04 — Final deployed English unit-spacing QA

Result：**PASS**。本会话继承模型承担独立Luna职责，Sol实际执行冻结collector，Luna独立核对raw/版本健康并亲读6张最终线上截图；未宣称专用Luna模型或本人发起执行。指定staging SHA `54b41d2388d34de5a8f6ddad2c32b77b1f75dfd5`、release `20260928T110250Z-54b41d2`，/version前后同SHA同release，/healthz及CMS/contactStorage依赖ok。

Chrome154，1440/390/360每宽6卡17项精确通过；TOYOUTH `All-channel unified inventory pool` / `Online and offline integrated operations`空格、自然换行完整。横溢/指标Range裁切/浏览器错误0，6案例图ready；三宽实际TOYOUTH详情入口新文档200。9CLI退出和JSON成功，3raw记录与提取精确一致；冻结runner/模板未变，99浏览器请求全GET，自有会话清理完整。

独立读本次deploy-command/log：exit0，553单测、149E2E+9既有skip、4formal、finalbuild与发布后health/version通过。报告 `implementation/luna/unit-spacing/online-report.md`，机器结果 `online-result.json`，raw `online-run-2026-09-28T111857-973211+0000`。原六详情32项/语言/无JS/边界明确复用未改变功能证据；中文三宽相同使用本地e764对照，CMS空等仅本地mock，不称在线改变CMS。旧e764总体FAIL与早期资源失败记录保留。

未改应用/持久测试/runner，未重复全矩阵或真实外部写入。限制为Chrome模拟视口；全页图不作为整页媒体或所有小字视觉验收。当前窄范围无阻塞，交Sol/Nova最终增量审阅。

### XYY-20260929-01 — 中文仓配详情统一入场效果

Task ID：`XYY-20260929-01`；Result：**PASS**。Luna 独立 QA 仅修改任务证据目录与本日志，未修改应用或持久测试。

Tests performed：

- 复用前任 `output/service-motion/xyy-20260929-01/luna/matrix-1440-390.json` 首屏证据；本轮用 Playwright CLI 独立 session `xyy-motion-luna2` 对八个中文目标路由在 1440×900 逐个滚动 `main > article > section`，每 section 等待800ms，再快速滚底/返回首屏。`output/service-motion/xyy-20260929-01/luna-resume/desktop-sections.txt` 记录 8/8 路由、49 sections、marker 8/8、console/page/HTTP/requestfailed 全0、横溢0、底部及返回首屏 pending opacity 0。
- Sol 的 `sol-boundaries/mobile-sections.json` 覆盖 390×844 八页49 sections、滚底/返回首屏，overflow/errors均0；Luna 复核原始结果，不冒称本会话亲自运行 mobile 矩阵。
- `sol-boundaries/edge-native-recheck.json` 用原生 `IntersectionObserver` 复核桌面及手机边缘候选：桌面 root bottom 实测837、手机785，候选均未达到 `isIntersecting`/0.08 threshold；section 探针中的暂时 opacity=0 均属真实 IO 触发区外，不构成缺陷。此前按 viewport 宽度推算触发边界的旧探针结果保留但不纳入结论。
- `sol-boundaries/interactions.txt` 覆盖 reduced-motion 动态切换（1440/390 pending36→0、active0）、键盘焦点、FAQ、鞋服/直播/后整 tabs、锚点、返回、非法 hash；`summary.json` 中相关单测6 files/21 tests通过。`luna-resume/desktop-current.png` 与 `mobile-hero.png` 两张代表截图已亲读，标题/CTA/导航/媒体/手机换行完整。

Regression coverage：`sol-boundaries/browser.json` 的英文四页、中文 classic 两页、首页和 `/product` marker门控/no-JS可读性通过；八页共享入口、无JS fallback、视频可见播放、tabs/FAQ/链接/焦点/锚点/返回未见新增横溢或页面错误。Terra 已提供 scoped format/lint/typecheck/maintainability 结果；实现冻结由 `sol-verification-summary.json` 与 `implementation-freeze.json` 复核。

Remaining risks：验证限本地 headless Chromium 模拟视口与离线配置，未覆盖真实设备、Safari/Firefox、真实CMS或部署后环境；按合同未运行全量 `npm run verify` / `verify:release`。首次 headed CLI 无 X server、npx缓存曾因 EROFS 失败，均按工具规则重跑；一次临时 mobile 探针因裸 `scrollHeight` 报错，原始失败文件保留且未纳入 PASS。最终报告：[output/service-motion/xyy-20260929-01/luna-resume/report.md](../output/service-motion/xyy-20260929-01/luna-resume/report.md)。

#### 同 ID 用户节奏调整 — slower 定向复测

Task ID：`XYY-20260929-01`；Result：**PASS**。本轮只验证 Terra 的 `duration 460→800`、`stagger 80→150`，`maxStagger=320` 与其余逻辑未变；未修改应用或持久测试。

Tests performed：独立 Playwright CLI 在 `/xiefu-yuncang` 的 1440×900、390×844 记录真实 WAAPI duration=800、delay=`0/150/300/320` 及中间帧；首屏和下方 section 等1.3s后 pending/active均为0，横溢为0。reduced-motion 清理为0；英文 `/en/apparel-fulfillment` marker/pending均为0；console、pageerror、异常响应均为空。Sol 的 `slower/sol-browser.json` 补充核对 H1 与 `#footwear-fulfillment-heading` opacity=1/pending=false，我已复核原始结果。证据：[slower/luna/report.md](../output/service-motion/xyy-20260929-01/slower/luna/report.md)。

Regression coverage：本轮仅覆盖合同指定鞋服代表页和英文门控，初版八页全矩阵作为未变逻辑基线，不重复执行。

Remaining risks：验证限本地 headless Chromium 模拟视口，未覆盖真实设备、Safari/Firefox、build/full verify 或部署后环境。wrapper npx EROFS 与一次探针语法错误均已保留原始记录，不影响最终 PASS。

### XYY-20260929-02 — 英文仓配详情共享动效

Task ID：`XYY-20260929-02`；Result：**PASS**。Luna 独立执行英文四路由×1440/390定向 Playwright CLI（8组合），未修改应用或持久测试。

Tests performed：四页均观察到真实中间帧，WAAPI duration=800ms、delay=`0/150/300/320`，1.3s后首屏与指定下方标题清晰；横溢、console、pageerror、异常响应均为0。reduce 动态检查 targets/pending/active均为0；鞋服 tabs/FAQ、修复 tabs/FAQ结构通过。`retail-edge.txt` 唯一候选位于原生 IO rootBottom=785以下（top=813.05、ratio=0、isIntersecting=false），属未触发边缘，不判实现失败。两张代表图 `english-shoe-1440.png`、`english-repair-390.png` 已亲读。

Regression coverage：Terra scoped format/lint/Astro check（544文件零诊断）和单行 gate 证据通过；Sol 的 `sol-ssr-comparison.json` 覆盖17路无语义差异，`sol-protected-check.json` 覆盖878保护路径无意外变化。Sol 实际执行 `javaScriptEnabled:false` 的鞋服/修复390补测，`sol-nojs.txt` 记录 pending=0、H1 opacity=1、横溢=false，我已复核；原 Luna noJS 两次 `SyntaxError` 探针失败保留，不计入PASS。

Remaining risks：仅本地离线 headless Chromium与模拟视口，未覆盖真实设备、Safari/Firefox、live CMS、部署后环境或合同排除的全量 verify/release。证据：[luna report](../output/service-motion/xyy-20260929-02/luna/report.md)。

### XYY-20260929-03 — English news independent fixture QA

Task ID：`XYY-20260929-03`；Result：**PASS（Luna 独立测试设计与复核范围）**。Luna 未修改应用实现、CMS、数据库或部署；仅新增/更新 Luna 所有权测试与 fixture。最终浏览器/verify 由 Sol 按批准的内存 runner 协调执行，Luna 独立复核原始日志、结果 JSON 与截图。

Tests performed：新增可持续 `tests/helpers/english-news-fixture.ts`、`tests/fixtures/english-news-records.json`、`tests/e2e/english-news-fixture.spec.ts`、`tests/e2e/english-news-visibility.spec.ts`、`tests/e2e/english-news-layout.spec.ts` 与 `playwright.english-news.config.ts`。mock Directus 与独立 `server.mjs` 使用动态 localhost 端口，实际 SSR 读取 mock 状态。Sol 会话 77789 在 `/dev/shm`、1 worker 下执行最终 fixture，`output/english-news/xyy-20260929-03/sol/final-fixture.log` 记录 **9 passed、exit 0**：既有中文旧 schema、发布资格/消毒、draft/archived/missing/future/unknown 真 404、无 hreflang、related/language pair/sitemap、状态转换、CMS fallback/错误边界和 1440/390/360 几何，以及新增 Unicode 空内容边界。新增独立用例逐一覆盖仅 U+200B 标题、U+200D 摘要、`&ZeroWidthSpace;`、`&#8203;`、`&shy;` 正文：均不进入列表、英文详情真 404/no hreflang、中文无英文配对、sitemap 排除；正常重音 Unicode 与含 ZWJ 的 emoji 保持原文并可公开。4439 专属端口仅用于后续旧回归服务器。早期 selector 失败和维护预算失败分别保留在 `luna/attempt-*`、`sol/verify-unicode-attempt-1.*`，均未计产品失败。

Unit/静态验证：最终 Sol `npm run verify` 会话 49706，`verify-final-result.json` 记录 **exit 0**、562 类型文件零诊断、lint、732 文件维护预算、89 文件/574 单测、资产检查与 build 通过。相关 Unicode unit 与边界测试包含在最终单测结果中；测试文件 Prettier、ESLint、`git diff --check` 均 exit 0。先前 95405 维护预算失败（287 行测试文件）保留为测试组织问题，拆分后已清除，未放宽预算。旧 `english-acceptance-routes` 已加入 `/news↔/en/news` 与六项移动导航；language suggestion 的 unpaired 样本改为 `/supply-chain-whitepapers/`。

Regression coverage：Sol 会话 77789 在专属 4439 SSR 服务器上以 1 worker 执行变更后的两个旧回归目标（mobile English navigation、paired/unpaired language suggestion），`output/english-news/xyy-20260929-03/sol/final-regression.log` 记录 **2 passed、exit 0**。完整旧 E2E 矩阵曾尝试但受环境/runner 问题未完成，不计 PASS；本次仅两个定向目标通过。Luna 已实际读取重新生成的四张代表截图：`luna/news-list-1440.png`、`news-list-390.png`、`news-detail-1440.png`、`news-detail-390.png`；桌面/手机列表与详情均显示英文主要 UI/正文、related、导航，未见明显遮挡或横溢。Sol 的最终范围检查 `final-scope-check.json` 显示 32/32 冻结文件匹配、1354 个保护路径无漂移、HEAD 未变。

Remaining risks：验证限本地 mock Directus、构建后的本地 SSR、Chromium 模拟视口；未覆盖 live CMS、真实设备、Safari/Firefox、真实数据、部署或 `verify:release`。32 文件范围与保护路径校验通过；未运行完整旧 E2E 矩阵，保留的早期 ENOSPC/page crash 日志不影响 9/9 fixture 与 2/2 定向回归结果。未写入真实 CMS/数据库，未部署。

### XYY-20260929-04 — English whitepaper QA test preparation

Task ID：`XYY-20260929-04`；Risk：`MEDIUM`；Result：**TEST PREPARED（等待 Sol 协调的 built SSR/浏览器执行）**。Luna 未修改应用、schema、CMS、数据库、部署或旧 server，仅新增本任务测试/fixture/config，并将语言建议未配对样例从 `/supply-chain-whitepapers/` 更新为真实中文报告详情 `/supply-chain-whitepapers/14/`，保留原断言。

Tests prepared：`tests/helpers/english-whitepapers-fixture.ts`（181 行）、`tests/fixtures/english-whitepaper-records.json`（14 期）、`tests/e2e/english-whitepapers-fixture.spec.ts`（200 行）与 `playwright.english-whitepapers.config.ts`。独立 localhost mock 按 `publications`、`faqs` 分开控制 `ok`、成功空、network、5xx、401、403、invalid；site_settings及其他依赖保持有效空响应。六个 E2E 用例覆盖英文标题/摘要/FAQ/CTA/空态、14期原中文 HTML/PDF 入口、第10期来源冲突、第12期目录 03–07 串、第14期 June 2026、根 `/`↔`/en` hreflang、中文白皮书尾斜杠配对、Insights active、sitemap/llms、动态 news/cases 配对、1440/390/360 几何与实际链接/FAQ交互。旧 `english-acceptance-routes` 已加入白皮书英文目录，旧 language-suggestion unpaired 用例保留并改指 `/14/`。

Static validation：`npx playwright test --config=playwright.english-whitepapers.config.ts --list` 列出 6 tests；新增测试与 fixture 均在 220 行预算内。任务文件 Prettier、ESLint、`git diff --check` 通过；`npm run check:maintainability` exit 0（739 files）。按交接要求本阶段未启动 build、完整 verify 或浏览器。

Handoff：交 Sol 使用批准的唯一内存临时目录执行白皮书 fixture 与旧定向回归；执行后 Luna 仅复核实际日志、JSON、必要截图和结果状态，再沿同一 Task ID 追加 PASS/FAIL。当前不宣称浏览器、SSR、build 或线上验证已通过。

#### XYY-20260929-04 — Test contract correction before coordinated run

按 Sol 复核修正白皮书 E2E：network 中断单独验证 200 + 14 期静态回退；401/403/invalid 分别在 `publications` 与 `faqs` 上验证 SSR 明确 500，未把 network 错误当作失败预期。布局用例在字体 ready 并短暂稳定后，将 1440 与 390 viewport 截图写入 `output/english-whitepapers/xyy-20260929-04/luna/whitepapers-{1440,390}.png`，不生成 fullPage 图。

本次仅压缩空行使 `tests/e2e/english-acceptance-routes.spec.ts` 维护性计数从 221 降至预算内 220；白皮书 E2E 219 行、fixture helper 181 行。Prettier、ESLint、`git diff --check` 与 `npm run check:maintainability`（739 files）均 exit 0。未运行 build、SSR 或浏览器，等待 Sol 单次协调执行后再复核真实截图和日志。

#### XYY-20260929-04 — Browser selector correction

首轮 Sol 协调浏览器执行因测试中未限定同名 `Contact us` 链接而 strict-mode 失败；应用未发现问题。两处断言现限定到 `section[aria-labelledby="english-whitepapers-conversion-cta-heading"]`，实际 CTA 语义保持不变。network fallback 断言已单独保留为 HTTP 200 + 14 期，401/403/invalid 仍为明确 SSR 500。

修正后白皮书 spec 为 219 行；Prettier、ESLint、`git diff --check` 与 `npm run check:maintainability`（739 files）均 exit 0。未重复 build、full verify 或浏览器，等待 Sol 重跑 browser 并提供截图/日志后再独立复核。

#### XYY-20260929-04 — Final independent visual QA

Task ID：`XYY-20260929-04`
Result: **FAIL**

Expected：390/360 移动端的 hero eyebrow `XINYIYUAN SUPPLY CHAIN · RESEARCH LIBRARY` 应完整显示在固定 Header 下方，不与导航重叠或被遮挡；1440 桌面端同样保持完整可读。

Actual：亲读 Sol 最终 `390×844` 截图发现固定 Header 覆盖 hero eyebrow 首行，截图只显示第二行 `RESEARCH LIBRARY`；主 H1、说明和 CTA 可见。1440 截图未观察到该遮挡。现有 E2E 的 viewport/overflow 检查通过，但没有检查 hero 文本 Range 与 fixed Header 的相交关系。

Reproduction：在 Sol 最终 built SSR/Chromium runner 中打开 `/en/supply-chain-whitepapers`，viewport `390×844`，等待字体与页面稳定后观察首屏；同一任务证据中的 `whitepapers-390.png` 可复现。该现象属于页面实现问题，不是测试环境错误。

Evidence：`output/english-whitepapers/xyy-20260929-04/luna/whitepapers-390.png`（已亲读）；对照 `whitepapers-1440.png`；`sol/whitepapers-e2e.log` 为 6/6 passed，`sol/news-regression.log` 为 8/8 passed，`sol/shell-regression.log` 为 2/2 passed，`sol/verify.log` exit 0（570 type files/0 diagnostics、739 maintainability files、90 test files/578 tests、lint/assets/build PASS）；`final-code-freeze.json` 与 `sol/pre-review-scope-check.json` 无保护路径漂移。

Likely affected area：`src/components/publications/EnglishPublicationsHero.astro` 的移动端 hero 顶部间距与共享 fixed Header 的安全偏移交互；建议修复后补充 hero 首个可见文字 Range 不得高于 Header bottom 的 390/360 几何断言。Luna 未修改应用或自行修复。

Severity：**HIGH**（合同 AC6 明确要求移动端无导航遮挡；首屏辅助标题首行实际不可读）。

Regression coverage：英文白皮书 fixture 6/6、英文新闻相关回归 8/8、旧 English shell/语言建议 2/2；中文目录/14期详情及 `/`↔`/en`、`/en/cases` 的 Sol SSR 对照与保护冻结均通过。当前 FAIL 仅由 390px hero/header 遮挡阻塞，不否定其余通过项。

#### XYY-20260929-04 — Mobile spacing retest preparation

Terra 已修复 `EnglishPublicationsHero.astro` 的移动端 padding；Luna 未修改应用。为保持维护性预算，布局与视觉用例已拆至 `tests/e2e/english-whitepapers-layout.spec.ts`（130 行），原 CMS/SEO/边界用例 `tests/e2e/english-whitepapers-fixture.spec.ts` 为 171 行。新增 390/360 的 hero eyebrow 与 H1 实际文本 Range 必须位于 fixed Header bottom 之下的断言；1440 维持同一 viewport/overflow/CTA 检查。

布局用例将生成四张非 fullPage 任务截图：`whitepapers-1440-top.png`、`whitepapers-390-top.png`、`whitepapers-390-latest.png`、`whitepapers-390-faq.png`，后两张分别定位最新卡片与 FAQ。Scoped Prettier、ESLint、`git diff --check` 与 `npm run check:maintainability`（740 files）已通过；未运行 build 或浏览器，等待 Sol 统一执行。

#### XYY-20260929-04 — Layout test logic correction

按 Sol 复核，移除布局测试对页面底部 CTA 必须处于初始首屏的错误要求，改为仅检查 CTA 标题横向边界；保留 hero eyebrow/H1 首屏 Range 与 fixed Header bottom 的移动端相交断言。最新卡片截图定位改为 `#issues article h3`，滚动后距 Header 约 110px，以包含英文标题、摘要和链接。

修正后 `tests/e2e/english-whitepapers-layout.spec.ts` 为 122 行。Prettier、ESLint、`git diff --check` 与 `npm run check:maintainability`（740 files）均 exit 0；未运行 build 或浏览器。

#### XYY-20260929-04 — Locale-banner scenario disposition

经核对 `src/scripts/language-suggestion.ts`，语言条显示条件是当前页面 `data-current-locale="zh-CN"` 且浏览器首选语言为 English；英文目录的当前 locale 固定为 `en`，因此“浏览器 zh-CN + English 目录同时显示语言条”的场景在真实机制下不成立。未伪造 CSS 变量、未新增必失败测试，也未将该不可适用场景冒称为已测覆盖；当前 layout spec 保留 English 目录默认无语言条的 1440/390/360 断言。此前 layout spec 的 122 行 scoped Prettier、ESLint、diff 与维护性结果继续有效。

#### XYY-20260929-04 — Visual evidence capture correction

亲读 Sol 首轮复测图确认取证错位：`whitepapers-390-latest.png` 仍显示 hero，`whitepapers-390-faq.png` 实际显示最新卡片；两图未能证明下方目标视觉通过。原因是页面全局 smooth scrolling，原脚本在滚动动画完成前截图。旧图及 Sol 的 `sol/before-mobile-spacing-fix/` 证据保留，不计作 FAQ/最新卡片 PASS。

已将布局测试滚动改为 `window.scrollTo({ behavior: 'instant' })`，并在每个目标截图前轮询其 top 位置落在 100–120px，再保存四张 viewport 图；未改应用。修正后 layout spec 为 144 行。Prettier、ESLint、`git diff --check` 与 `npm run check:maintainability`（740 files）通过；未运行 build 或浏览器，等待 Sol 仅重跑 layout 用例。

#### XYY-20260929-04 — Final independent QA PASS

Task ID：`XYY-20260929-04`
Result：**PASS**。Luna 已独立复核 Sol 最终原始日志、freeze/scope 元数据及四张最新 viewport 截图；未发现剩余 AC 阻塞。

Tests performed：白皮书 fixture/layout 合计 `6 passed`（`whitepapers-e2e.log` 与 `layout-retest.log`，layout session 62486 exit 0）；覆盖英文标题/摘要/FAQ/CTA/空态、14 期原中文 HTML/PDF 入口、第10期来源冲突、第12期 `03–07` 目录串、第14期 June 2026、CMS empty/network/5xx/401/403/invalid、根路由 hreflang、尾斜杠 reciprocal pair、Insights active、sitemap/llms、实际 FAQ/原文链接交互，以及 1440/390/360 hero Range、fixed Header 不相交、横溢和 CTA 横向边界。亲读四图 `whitepapers-1440-top.png`、`whitepapers-390-top.png`、`whitepapers-390-latest.png`、`whitepapers-390-faq.png`；最新卡片图已显示英文标题/摘要/中文原文链接，FAQ 图已显示英文 FAQ 标题和问题控件。无效 smooth-scroll 截图保留在 `sol/invalid-smooth-scroll-screenshots/`，未计入 PASS。

Regression coverage：`news-regression.log` `8 passed`、`shell-regression.log` `2 passed`；最终 `verify-final.log` exit 0：571 type files/0 diagnostics、740 maintainability files、90 files/578 tests、lint/assets/build PASS。`final-code-freeze.json`/`verify-final-code-freeze.json` 共 19 路径，`pre-review-scope-check.json` 显示 1379 protected paths 无漂移；中文目录/14期详情及 `/`↔`/en`、`/en/cases` SSR 对照保持。English 目录语言提示条场景未冒称覆盖，因真实脚本仅在当前 locale 为 `zh-CN` 时显示；本轮验证的是 English 页面默认无条布局。

Remaining risks：验证限本地 built SSR、mock/offline CMS、Chromium 模拟 1440/390/360 viewport；未覆盖 live CMS、真实设备、Safari/Firefox、部署后环境、`verify:release` 或线上行为。未写入真实 CMS/数据库/lead，未部署、提交或推送。交 Nova Review → Sol 最终验收。

### XYY-20260929-05 — Independent release preflight

Task ID：`XYY-20260929-05`；Risk：`HIGH`；Result：**PASS（仅发布前独立只读核对）**。Luna 未修改应用、测试、配置、CMS、数据库或部署，也未 commit、push、clone 候选或运行浏览器/`verify:release`。

Tests performed：`release-files.json` 的49个路径全部存在且当前 SHA-256 全匹配；其中 `approved-code-freeze.json` 的46个代码/测试路径匹配，另3个为合同指定编辑/计划文档。`precommit-scope-check.json` 记录49 frozen、1350 protected、0 hash mismatch、0 unexpected changes、0 credential-pattern hits；清单无 secret/env、生成物、备份、token/password、`dist`/`node_modules`/`output` 路径。Sol 提供的 `verify-precommit.log` 与会话结果为571类型文件零诊断、lint、740文件维护预算、资产检查、90文件/578单测（578 passed）及 build 完成，命令 exit 0；Luna 未重复执行。

Baseline/执行器：当前 HEAD、local `main`、记录的 GitHub `main` 和线上基线均为 `54b41d2388d34de5a8f6ddad2c32b77b1f75dfd5`；线上基线 health 的 `cmsContent`/`contactStorage` 均为 `ok`，保留17个 release，CMS PID 为1401397。Luna 亲读候选准备器、任务部署器及 `scripts/deploy.sh`：候选限定任务独占 `/dev/shm/xyy-20260929-05-*/candidate` 并复核49 hash；部署目标只为 staging `wz.tomatopia.top` `/var/www/xyy-web`，且首个 SSH/上传动作前调用完整 `npm run verify:release`，没有 CMS/schema/数据库/权限写入路径。

Regression coverage：本轮复核任务03 English news + 任务04 English whitepaper 的最终49路径并集及已有保护路径范围，未重复执行已提供的单测、E2E、build 或浏览器矩阵。

Remaining risks：这是发布前准备 PASS，不是 release gate 或线上 PASS。工作区仍处于未 commit 阶段，`output/release/xyy-20260929-05/expected-commit.txt` 尚未生成，因此候选 clone、`verify:release`、commit、push、部署及部署后在线 QA 仍是后续前置条件。证据：[preflight report](../output/release/xyy-20260929-05/luna/preflight.md) 与 [preflight JSON](../output/release/xyy-20260929-05/luna/preflight.json)。

#### XYY-20260929-05 — Post-deployment QA runner prepared

Luna 已按同一 Task ID 准备只读后测脚本与清单：`output/release/xyy-20260929-05/luna/run-online-qa.py`、`online-browser.template.js`、`online-qa-checklist.md`。脚本要求 `--confirmed-deployed-sha` 精确等于 `expected-commit.txt` 且显式提供 `--deployment-complete`，未在部署完成前访问新版、启动浏览器或占用4510/4511。

Runner scope：只对 `wz.tomatopia.top` 发起 GET；先核对 `/version` 的 SHA/environment、`/healthz` 双依赖、根/语言配对、白皮书中文目录与14详情、英文目录、`/en/cases`、`/news`、sitemap、llms、14期PDF及缺失英文新闻404，再以 Chromium 1440×900/390×844 做英文目录内容分支（真实CMS无英文稿时明确空态，不臆造14张卡）、FAQ实际展开、Insights active、canonical/hreflang、语言切换、移动 hero/header 几何与横溢检查。仅FAQ summary等只读交互；不提交表单、不写CMS/数据库/权限。

Evidence limits：最多四张非全文截图（1440 top、390 top、390 latest、390 FAQ；目标不存在时不伪造），记录 console/page/request/HTTP 错误与非GET请求。脚本和清单通过 Python compile、模板替换后的 Node syntax check、scoped Prettier 与 `git diff --check`；本段仅表示 runner 已准备，未表示线上后测或部署完成。

#### XYY-20260929-05 — Runner review corrections before online execution

按 Sol 只读审阅意见修正 runner，仍未访问新版。FAQ 现在先完成首屏 geometry 与 top 截图，再滚动到 FAQ、展开真实 summary、复位目标位置后截图；最新卡片改为定位 `Issue 14`，空目录时跳过不存在的 latest/FAQ截图。每个浏览器 session 均有独立 `finally` close，cleanup 证据记录真实 closed/remaining/errors，不再虚构清理。

英文目录语言按钮与 Insights 入口现在实际执行双向 GET 导航；1440使用桌面入口，390明确定位移动导航中的 Insights 链接，避免把隐藏桌面链接误判为可点击；另明确读取 `/en/news` 的真实卡片或空态。缺失英文文章的预期404仅按准确路径排除对应 response/request/console 错误，其余错误继续失败。runner 固定 `https://wz.tomatopia.top`，浏览器 route guard 只允许 GET/HEAD；`/healthz` 明确要求 `dependencies.cmsContent` 与 `dependencies.contactStorage` 均存在且为 `ok`。浏览器结束后重新 GET `/version`/`/healthz` 并逐项核对起始 identity。

Runner 记录各选定页面的 rendered main-text SHA，并把 `online-pages-before.json` 纳入运行证据；raw `main_sha256` 的精确对比仍由 Sol 独立完成。修正后 Python compile、模板替换 Node syntax、scoped Prettier、LUNA 新后缀 Prettier 与 `git diff --check` 均通过；仍未执行线上后测。

### XYY-20260929-05 — Final staging post-deployment QA

Task ID：`XYY-20260929-05`；Result：**PASS（真实 staging 只读 QA，含明确 FAQ 未渲染限制）**。

Tests performed：最终 runner `online-20260929T050711Z` exit 0，目标 `https://wz.tomatopia.top` 的 `/version` 返回 SHA `79ba3c152bda1866c70f139bb3abe4145c1dc414`、Release `20260929T044842Z-79ba3c1`、`staging`；起始/结束 identity 一致，`/healthz` 为200且 `cmsContent`/`contactStorage` 均为 `ok`。GET 路由根/EN配对、中文白皮书目录/14详情、英文白皮书目录、`/en/news`、`/en/cases`、`/news`、sitemap、llms、14期PDF均200；确定缺失英文新闻为404。1440×900与390×844均渲染14张英文卡，Issue10/12/14来源标注、Issue14中文HTML/PDF、canonical/hreflang、Insights active、真实 Insights/语言按钮双向GET导航、390移动导航入口、hero/header几何与无横溢通过；issues/errors均为0，所有浏览器请求为GET，两个session真实关闭且无残留。

Regression coverage：我亲读 `online-20260929T050711Z/screenshots/whitepapers-1440-top.png`、`whitepapers-390-top.png`、`whitepapers-390-latest.png`；桌面 hero/卡片、手机 hero/Issue14卡片均可读，未见固定Header遮挡或横溢。Sol 已另行提供四个保护页面 raw `main_sha256` 上线前后精确一致证据；本 runner 记录 rendered main-text SHA、语义 title/H1 与完整 raw CLI/HTTP/identity/cleanup日志。证据：[post-QA report](../output/release/xyy-20260929-05/luna/post-qa-report.md)、[result JSON](../output/release/xyy-20260929-05/luna/post-qa-result.json)。

FAQ限制：真实线上页面 `faqCount=0`，因此没有宣称FAQ点击通过，也没有伪造第四张FAQ截图。源码仅在翻译后的FAQ结果非空时渲染 `PageFAQ`，且 `translatePublicationFaqs` 会过滤未匹配审核源 q/a 的条目；当前英文FAQ输出为空，可能源为空或未通过审核源匹配，未直接判定原始CMS记录。未写CMS或制造内容。最终有效截图为3张，仍在4图上限内。

初次失败保留：`online-20260929T050437Z/001-open.log` 为 npx 写 `/home/yj/.npm/_cacache` 时 EROFS，HTTP identity/routes已先通过且浏览器未启动；`online-20260929T050543Z/002-run-code.log` 为 runner `document.documentElement` 空值假设，Chromium已启动且session真实关闭，无页面结果。前者为环境阻塞，后者为测试harness问题；均不计页面FAIL。最小可选根元素修正后 scoped syntax/format/diff通过，最终第三次执行PASS。

Remaining risks：验证限授权 staging、本地CMS实际内容状态、Chromium模拟1440/390；未覆盖真实设备、Safari/Firefox、production及CMS有FAQ时的FAQ交互。raw主文hash以Sol独立证据为准；未写真实CMS/数据库/权限，未触碰正式站。

### XYY-20260929-06 — Independent services footer QA

Task ID：`XYY-20260929-06`；Result：**PASS**。

Tests performed：Luna 仅将 `tests/e2e/product-video-sequence.spec.ts` 中过时的“无页脚”断言拆为旧两个 selector 仍为0及 `footer` 为1；scoped Prettier、ESLint、`git diff --check` 通过。Sol 的内存盘原生回归 `output/playwright/xyy-20260929-06/sol-e2e-memory.log` 为 Chromium 桌面/移动 8/8 passed，覆盖视频自动播放与单滚动容器、减少动态效果、更新后的产品断言及详情页导航。Luna 亲读 `sol-browser-r2/sol5-{product-1440,product-390,services-en-1440,services-en-390}.log`：四份各有一条 `### Result`、无 `### Error`；两页两个视口均为单 footer、9 分区/8 视频、footer 位于服务内容后、与对应首页 locale footer 文本及链接集合一致、底部隐私链接可见、无横溢、无服务导航/footer 相交、浏览器错误0；均到达内层 `09 / 09` 与 max scroll 后再跨到 footer，并通过 wheel 回到服务内容。两个390 run 以 CDP `dispatchTouchEvent` 实际滑动，`touchScrollDelta` 均为844。四张 viewport 图已亲读：`output/playwright/xyy-20260929-06/sol-browser-r2/footer-{product-1440,product-390,services-en-1440,services-en-390}.png`，中英文页脚内容、版权及隐私链接可读，未见重复页脚或横向溢出。

Regression coverage：最终 native E2E 8/8；桌面与移动、reduced-motion、视频/分区导航、服务详情 active navigation 均通过。Luna 未重复执行 Sol 已完成的同套 E2E。

Remaining risks：证据限本地 `127.0.0.1:4322` 离线 CMS 预览、Chromium、模拟1440/390视口及 CDP touch；未覆盖真实设备、Safari/Firefox、live CMS、部署或正式站。Luna 未运行 build/full verify，未写 CMS/数据库，未 commit、push 或部署。初次根盘 EROFS、浏览器崩溃及 synthesize touch 失败日志均保留，未计入 PASS；最终 r2 使用任务内存盘并完整通过。

### XYY-20260929-06 — Static-footer increment runner prepared

本增量沿用同一 Task ID，按 MEDIUM 合同准备独立 runner，尚未执行，不能视为 PASS。`tests/e2e/product-video-sequence.spec.ts` 仅补充页面外层无 `footer`、`[data-product-video-footer]` 内唯一 `footer` 的结构断言；scoped Prettier、ESLint、`git diff --check` 通过。一次 CLI session/一次 `async page =>` runner 已写入 `output/playwright/xyy-20260929-06/static-footer/luna/footer-static-cli-runner.sh`，并通过 `bash -n`：覆盖中英文 `/product`、`/en/services` 的 1440/390，Header 附近滚动时 outer scroll/footer 门控、前8分区无 footer、09/09 后 footer 自然 wheel/touch 到达、静态 `position/transform/animation`、页脚与首页文本/链接一致、版权/隐私、nav 隐藏与返回服务恢复、横溢/浏览器错误、四张 viewport 截图；另以 raw SSR HTML 检查无 JS 所需的 footer/inner-slot 结构。使用 cached wrapper、`NPM_CONFIG_OFFLINE=true` 与任务内存盘 TMP/XDG，未启动浏览器、未重复8项 E2E、未运行 build/full verify。

同一 runner 后续修订仍未执行：在每个中文视口清除自有 browser 的 `xyy-language-preference` 后 reload，断言语言提示条实际高度及 dismiss 后高度归零且 outer scroll max 不增加；四个正常 case 在 return 前均硬断言首页 footer 文本/链接一致且 browser errors 为空；另在同一 run-code 中创建 `javaScriptEnabled:false`、390×844 独立 context，对中英文 Services 实际 wheel 到 footer、版权/隐私可见、outerY 为0及 nav hidden 后关闭 context。CLI 非零退出与 `### Error` 均显式失败。上述仅为 runner 能力与待执行范围，不是通过结论。

#### XYY-20260929-06 — Existing motion test assumption correction

Sol 的 static-footer E2E 首轮为 7 passed/1 failed；失败仅为 mobile `product-motion.spec.ts:78` 的旧测试假设。实际 error-context 显示测试把最后 mechanism `scrollIntoViewIfNeeded()` 后直接点击 `previous`，此时第9分区 footer 已进入内层视口，新的 IntersectionObserver 按合同隐藏分区导航，导致 locator 等待超时；没有实现错误证据。Luna 在授权测试文件中最小补充回到 `#assurance` heading、断言 `previous` 可见后再点击，保留原 status/offset/nav 断言，不改实现。Scoped Prettier、ESLint、`git diff --check` 通过；等待 Sol 仅重跑该失败 mobile case，未自行启动浏览器。

#### XYY-20260929-06 — Static-footer independent evidence review

Luna 已独立复核 Sol 的 `static-footer/sol-browser/footer-static-cli.log` 与 `results.json`：单次 CLI session exit 0、无 `### Error`，4 个中英文 `/product`/`/en/services` 1440/390 case 全部有硬断言结果；两个 390 no-JS context 也实际滚动到页脚并关闭。各 case 均为单 footer、9 分区/8 视频，前 8 分区不露 footer，`09 / 09` 到 max 后 footer/隐私可见，outer scroll 保持 0，footer static/no transform/no animation，导航隐藏后能回服务并恢复；页脚内容与对应首页链接集合匹配，errors 为空。中文 1440/390 语言条实际显示后 dismiss，height 分别为 49/76.578px，outer max 始终为 0；英文页无语言条符合真实显示机制。四张 `sol-browser/footer-{product-1440,product-390,services-en-1440,services-en-390}.png` 已亲读，页脚文字、版权与隐私链接可读，未见横溢或视觉遮挡。

上述仅确认 static-footer runner 证据；旧 E2E 首轮 7/8 的 mobile motion 测试修正仍待 Sol 定向复测，故本增量在该复测完成前不写最终 PASS。

#### XYY-20260929-06 — Static-footer increment final independent QA

Task ID：`XYY-20260929-06`；Result：**PASS**。

Tests performed：Sol 定向复测 `output/playwright/xyy-20260929-06/static-footer/e2e-retest-r2.log` exit 0，`product-motion.spec.ts` 改动后的 desktop/mobile 两项均 passed。首轮 7/8 中 mobile 的失败是旧测试在 footer 进入视口后仍假设导航可见；第一次修正后 desktop 又暴露同类末尾 `next` role locator 假设。Luna 仅在测试文件中保留 `09 / 09`、disabled 与导航 hidden 断言，改用 DOM locator 覆盖 hidden 按钮；未改应用。此前两次失败日志及 error-context 均保留，不计为产品失败。

静态页脚 runner `footer-static-cli.log` exit 0、无 `### Error`：中英文 `/product`、`/en/services` 的 1440/390 四组合均通过单 footer、9 分区/8 视频、前 8 分区不露 footer、内层到 `09 / 09`/max 后页脚可见、版权/隐私可读、outer scroll 为0、页脚 static/no transform/no animation、导航在 footer 隐藏并可回服务恢复、首页页脚文字/链接匹配与浏览器错误0。中文两视口语言条实际显示→dismiss，height 为 49/76.578px 且 outer max 始终0；英文无语言条符合真实机制。两个 390 no-JS context 均实际 wheel 到 footer，隐私可见、outerY 为0、导航 hidden 并真实关闭 context。四张 `sol-browser/footer-{product-1440,product-390,services-en-1440,services-en-390}.png` 已亲读，未见横溢或页脚视觉遮挡。

Regression coverage：旧 E2E 首轮其余 7 项通过，修改后的 motion desktop/mobile 定向复测 2/2 通过；合并证据覆盖原有视频/分区导航、reduced-motion、服务详情导航，以及 static-footer 的桌面/移动 wheel、移动真实 touch、语言条、no-JS 和 footer/home 链接一致性。结构断言仍保留页面外层无 footer、滚动容器内唯一 footer。测试文件 Prettier、ESLint、`git diff --check` 通过；本任务 LUNA 新增后缀单独 Prettier 检查通过。未运行 build/full verify，未重复已通过的其余浏览器用例。

Remaining risks：证据限本地 `127.0.0.1:4322` 离线 CMS 预览、Chromium 模拟 1440/390、CDP touch 与 no-JS Chromium context；未覆盖真实设备、Safari/Firefox、live CMS、部署或正式站。未写 CMS/数据库、未 commit/push/deploy。初始 page crash/EROFS、CLI 语法与触摸探针失败日志均保留并明确未计 PASS。

### XYY-20260929-07 — Narrow header responsive independent QA

Task ID：`XYY-20260929-07`；Result：**PASS**。

Tests performed：Sol 使用冻结后的 Luna 单 session/单 `async page =>` runner 原生执行，CLI exit 0、无 `### Error`，session 已关闭；Luna 独立解析 `output/playwright/xyy-20260929-07/browser-results.json` 的 14/14 结果，覆盖中英文 `/product`、`/en/services` 在 320/360/390/589/639/640/1440px。小于640px均为两排可见导航，640/1440均为桌面单排；中英文目标 href、单一 active 内容、文本 Range 边界、nowrap、client/scroll 尺寸、链接/Logo/语言按钮矩形相交和水平溢出均通过。移动 Logo 与首项最小实测间距为10.3125px，行间 gap spread 在3px阈值内。语言切换实际点击 `/product`→`/en/services` 与 `/en/services`→`/product`；中文320px语言提示条实际显示高115.15625px、outerMax为0、header top为121.15625px，dismiss 后 hidden/0高。四张 `luna/header-{zh-CN,en}-{320,589}.png` 已亲读，中英文两排文字、激活态和语言按钮可读，无明显裁切/覆盖。

Regression/source evidence：Terra交接 CSS SHA `1099ace7c347c1d76b082e908453b606a0701b68b043c32298b6aebcccaaea08` 与 Sol source review 一致，桌面规则字节未变，42 protected files matched。首轮 attempt-1 保留；唯一失败为测试将640px字体 ink Range 高度20px与 line-height14.0896px比较导致的 harness 误报，实际文字完整在链接盒内。最终 runner 改用 nowrap、Range 边界及 client/scroll 尺寸判据后通过。Luna 未修改实现、持久E2E、CMS、数据库、构建、提交、推送或部署。

Remaining risks：验证限本地 `127.0.0.1:4322` 离线 CMS、Chromium 模拟视口及四张裁剪 header 图；未覆盖真实设备、Safari/Firefox、live CMS、部署或正式站。语言提示条只在中文320px组合实测显示/关闭，其余 14 组合验证的是默认导航布局，不扩大为全宽度提示条覆盖。

### XYY-20260929-07 — Overflow-menu final independent QA

Task ID：`XYY-20260929-07`；Result：**PASS**。

Tests performed：Sol 最终 `core-final.json` 为12个中英文首页/服务页布局、2个菜单交互、2个 no-JS context，覆盖320/390/589/640/1440、精确 href/顺序与 active、无横溢、键盘 Enter/Space/Tab/Escape、外点关闭、末项导航、双向语言点击及中文320语言提示条显示/关闭，`errors=[]`。最终 edge `edge-final.json`（session71142）在390×260真实局部 wheel 得到 `popupScroll=87`、window scroll 前后均0、末项可见；`data-lenis-prevent` A/B 对照去除属性后 nav scroll=0且 window scroll=116，恢复后通过。焦点 resize、字体 loadingdone 的3→2→3分配与 no-ResizeObserver `/contact` fallback 均通过且无错误。既有定向 E2E `e2e-retest.log` 为6/6 passed。

Regression coverage：最终 spacing raw/四图显示中英文589/390 header高58、末链接至语言按钮间距均8px，菜单分配与三横线玻璃按钮可读；Luna 已亲读 `sol-preview-final-spacing/{zh,en}-{390,589}.png` 与 `luna/header-edge-390x260.png`。typecheck 572文件0 errors/warnings/hints、7文件 format、6文件 ESLint、diff 与 budget 的初始检查及6项E2E早于最终非视觉 `data-lenis-prevent` 属性；属性加入后仅做 scoped format/lint/diff，并重跑 core/edge，均通过。final freeze 7路径、protected 40路径保持。

Remaining risks：证据限本地 Astro dev preview `127.0.0.1:4322`（本次未build）、离线CMS、Chromium模拟视口与测试时隐藏 Astro dev toolbar 的390×260截图；no-ResizeObserver probe 用 `/contact` 隔离首页 Lenis 运行时依赖，未扩大该既有依赖。未覆盖真实设备、Safari/Firefox、live CMS、部署或生产环境，未写CMS/数据库。attempt-1至5 edge失败日志保留；其中早期 `popupScroll=0` 先后受命中层与首页 Lenis no-ResizeObserver 环境影响，最终以 hitNav=true 与 Lenis A/B 结果为准。

### XYY-20260929-07 — Overflow-menu edge diagnosis

Task ID：`XYY-20260929-07`；Result：**FAIL（edge condition）**。

Expected：390×260 窄视口的折叠菜单在 `overflow-y: auto` 容器内响应真实 wheel，并可滚动到全部导航项。

Actual：edge session `66566` exit 1；wheel 已定位到实测 nav 内部，但 `popupScroll` 保持 `0`。原始失败日志保留在 `output/playwright/xyy-20260929-07/overflow-menu/luna/header-overflow-edge-probe-attempt-1.log` 与 `header-overflow-edge-probe.log`。

Reproduction/Evidence：`src/scripts/home-page.ts:8` 启用 Lenis `smoothWheel`；当前安装的 Lenis 在事件路径没有 `data-lenis-prevent`/`data-lenis-prevent-wheel` 且未启用 `allowNestedScroll` 时拦截原生嵌套滚动（`node_modules/lenis/dist/lenis.mjs:603-610`）。新 mobile nav 只有 CSS `overflow-y:auto`（`src/styles/header-responsive.css:138-148`），其 `<nav>` 没有 Lenis prevent 属性（`src/components/navigation/MobileNavigation.astro:25`）。因此该失败归类为实现集成缺陷，不是 geometry harness 误报。

Likely affected area：Lenis 全局 smooth-wheel 与 mobile overflow nav 的嵌套滚动集成。Severity：Medium；短视口下可能无法触达折叠菜单中的全部入口。建议 Sol/Terra 在 nav 上加入项目约定的 Lenis nested-scroll boundary（如 `data-lenis-prevent` 或更窄的 wheel/touch 属性），然后仅重跑 edge probe 与受影响导航检查。未改实现、未写 CMS/数据库、未部署。

#### XYY-20260929-07 — Edge diagnosis correction and final evidence

上述早期 FAIL 记录仅保留 attempt-1至5 的中间诊断，不是最终产品结论。attempt-4 的 `hitOuterHTML` 为 `<astro-dev-toolbar>`，其下一层才是 mobile nav；390×260 开发工具栏覆盖了探针中心点。attempt-5 在隐藏工具栏后暴露首页 Lenis no-ResizeObserver 依赖。最终 session71142 仅用测试样式隐藏该开发工具栏，未改源码，确认 `hitNav=true`、`popupScroll=87`、window scroll 前后均为0、末项可见。随后同一 open menu 临时移除并恢复 `data-lenis-prevent` 的 A/B 对照为 nav scroll=0、window scroll=116，证明该属性确实提供本地滚动边界。最终 `edge-final.json` 与 final report 结论为 PASS；no-ResizeObserver fallback 改在 `/contact` 独立 context 验证，以隔离首页 Lenis 运行时依赖。

### XYY-20260929-07 — Glass-match CSS increment final independent QA

Task ID：`XYY-20260929-07`；Result：**PASS**。

Tests performed：glass-match CLI session `56110` exit 0，6组合全部通过：中文/英文首页在438/390/1440的真实 summary 展开、Escape关闭、背景/边框/阴影/`::before`高光 computed 等值、有效滤镜比较、8px手机末项至语言入口间距、无横溢、精确 href 集合、1440折叠隐藏。手机 effective glass filter 为 `glass::before` 的 `blur(22px) saturate(1.8) contrast(1.06)`，与菜单自身滤镜一致；桌面为 glass element 与菜单一致，`errors=[]`。

Regression coverage：Luna 独立亲读最终四图 `glass-match/luna/glass-{zh-CN,en}-{438,390}.png`；菜单背景已实际模糊，英文390中原先穿透的橙色 hero 文案不再清晰穿过 Contact 面板，标签、边框和主导航均可读。两 CSS Prettier 与 diff check 通过；未运行 typecheck/full verify/build，未写 CMS/数据库、未提交、推送或部署。

Remaining risks：验证限本地 Astro dev preview `127.0.0.1:4322`、离线CMS、Chromium与6个合同视口；未覆盖真实设备、Safari/Firefox、live CMS或部署环境。首轮 `luna/attempt-1/` raw/四图保留：computed 参数通过但视觉模糊不足，未计入最终PASS。

### XYY-20260929-08 — 发布前独立 preflight 与线上 runner 准备

Task ID：`XYY-20260929-08`；Result：**发布前 PASS**。Luna 独立核对 `release-files.json` 精确15路径及逐文件 SHA-256（15/15）、HEAD/合同基线 `79ba3c1`、1386保护路径、冻结 `baseline-status.txt` 与当前工作区 55/55 一致；未把40个既有并行修改纳入发布清单。`verify-precommit-result.json` 显示 session50610 的候选 `npm run verify` exit0：569类型文件零诊断、737维护预算、90文件/578 tests、lint/assets/build均完成。`remote-before.json` 仅作为部署前旧版本环境基线：staging/GitHub/online均为79ba3c1，healthz双依赖ok、18旧release、CMS/web进程保持；不代表新版本已部署。

保留首次候选准备失败证据（node_modules软链接忽略规则，未启动verify且非应用失败），不计为当前失败。只读线上 runner 已写入 `output/release/xyy-20260929-08/luna/online-qa-runner.sh`，`bash -n` 与内嵌 async probe 的 `node --check` 均通过；固定 `https://wz.tomatopia.top`、只允许 GET/HEAD、显式识别 `### Error`/`### Result`；覆盖中英文首页390/438/1440玻璃/blur/8px/菜单/Escape/语言实点，`/product`与`/en/services` 390/1440内层wheel/touch至09/09静态footer与返回服务，以及英文news/whitepaper GET。此次尚未执行线上runner、部署、push或任何外部写入；candidate native路径不在Luna沙箱可读挂载中，未重复尝试读取。详细证据：`output/release/xyy-20260929-08/luna/preflight-report.md`。后续仅待Nova/ Sol按合同完成部署顺序后，由Luna复核真实线上raw与截图。

同任务预执行复核：初版线上 runner 的 `inspectHeader` 错误依赖 Node 闭包中的 `rect`、`visible`、`styles`，且桌面隐藏菜单仍要求 summary 可见，均属测试 harness 缺陷，未启动线上执行。修正版已将 helper 放入 `page.evaluate`，按移动/桌面分别判断 summary，并依 `src/i18n/routes.ts` 核对英文导航顺序；原始未执行版本保留为 `online-qa-runner-attempt-1.sh`。修正版 `bash -n`、内嵌 `node --check`、`git diff --check` 通过；不改变 preflight 结论，也不构成应用 FAIL。

### XYY-20260929-08 — conversion CTA locator correction

Task ID：`XYY-20260929-08`；Result：**PASS（scoped test-harness correction）**。首轮 release-gate 失败证据显示旧 locator `[data-product-video-slide] a[href^="/"]` 在 `/product` 收到25个链接而非预期8个：Task06 将 Footer 放入第9 assurance slide，该 slide仍带 `data-product-video-slide`，因此 footer links 被计入。Luna 仅修改 `tests/e2e/conversion-cta.spec.ts`，将 locator 限定为 `[data-product-video-slide]:has([data-product-video]) a[href^="/"]`；count=8、精确 `productDetailRoutes`、accessible name、footwear、conversion CTA、a11y 与 overflow 断言均保留，应用未改。

Scoped `prettier --check`、ESLint、`git diff --check` 均通过；diff为3 additions/1 deletion，当前测试文件 SHA-256 为 `eeaeb1355a22a87bb50f088308786abcb1b47a4ffe4c761da0138bf11e6167fc`。Luna 未运行浏览器或全量测试；Sol 将以该最小修正加入候选后执行定向及完整 release gate。原始失败证据保留，当前仅归类为测试 harness 定位问题，不构成应用 FAIL。详见 `output/release/xyy-20260929-08/luna/conversion-cta-fix-report.md`。

### XYY-20260929-08 — conversion CTA locator 修复复核

Task ID：`XYY-20260929-08`；Result：**PASS**。Luna 独立复核 Sol 证据：`test-rework-result.json` session59924 exit0，Chromium/mobile 定向 conversion CTA 测试2/2 passed（31.0s）；两项均执行原完整断言。`verify-rework-result.json` session44699 exit0，候选16路径 verify 完成：569类型文件零诊断、lint、737维护预算、assets、90文件/578 tests、build均通过，candidate tree `663660eb591b35ee8fd2fbfa92106dc64d47d931`。首轮session84172 exit130的87pass/1fail/1interrupt/99未运行及25链接失败证据保留，归因仍为旧locator计入Task06第9 assurance/footer links。

当前结论仅覆盖测试修复和候选门禁；应用源码未改，尚未由Luna执行部署或线上验证，后续仍需Nova增量Review及合同发布流程。详见 `output/release/xyy-20260929-08/luna/conversion-cta-fix-report.md`。

### XYY-20260929-08 — smart-shipping layout audit 修正

Task ID：`XYY-20260929-08`；Result：**PASS（scoped test-harness correction）**。首轮 release gate session71222 的唯一失败为 mobile `smart-shipping` layout：旧 audit 对所有可见文字 Range 使用 `rangeCount > 20`，折叠导航后合法得到20；同一失败无裁切、重叠、overflow、fonts 或 browser errors 证据，不能归类为应用缺陷。

Luna 仅修改 `tests/e2e/english-digital-details-layout.spec.ts`：保留原 Range 几何、section、媒体、overflow、font 和 browser-error 检查，增加每个 sample 的 `mainRangeCount > 0`、`headingRangeCount > 0`、`navigationRangeCount > 0`，替代与可见导航数量耦合的任意总数下限。未把20改19、未删除空扫描防护，应用与其他测试不变。Scoped Prettier、ESLint、`git diff --check` 通过；diff为6 additions/1 deletion，SHA-256 `f16668fcb93c7a4a1f3f0477c1b4bf1530cbbdf4e5881f313f76c2edcc31ba87`。未由Luna重跑浏览器或release gate，首轮失败证据保留；详见 `output/release/xyy-20260929-08/luna/english-digital-details-layout-fix-report.md`，待Sol执行定向复测与候选门禁。

### XYY-20260929-08 — smart-shipping layout audit 修正最终定向复核

Task ID：`XYY-20260929-08`；Result：**PASS**。Luna 复核修正前 `luna/smart-shipping-mobile-failed-layout.json`：两份 mobile initial sample 的 `rangeCount=20`，但 `failures=[]`、overflow=0、fonts loaded、errors为空；该 raw 保留并证明旧 `>20` 门槛误报。Sol 定向 `test-rework-2.log` exit0，digital-operations 与 smart-shipping 在 Chromium1440/768、mobile390/360 共4/4 passed（1.9m）。`rework-2-verification-result.json` session56881 显示完整 verify exit0：569类型文件零诊断、737维护预算、90 files/578 tests、lint/assets/build完成，17 frozen paths/1384 protected paths。

新的正文/标题/导航分别非空守卫通过四组合复测，原几何、媒体、section、overflow、font、browser-error断言保留。应用未改，完整release尚未重跑；当前交付供Nova增量Review。详见 `output/release/xyy-20260929-08/luna/english-digital-details-layout-fix-report.md`。

### XYY-20260929-08 — staging online final independent QA

Task ID：`XYY-20260929-08`；Result：**PASS**。部署 release `20260929T234844Z-b50c4b3` / SHA `b50c4b3e85ecdf60e3cded498b5701d9d107e1c7` 后，Sol runner session15193 exit0；Luna 独立解析 `online-qa-cli.log` 的 Result JSON，与 `online-result.json` 逐字一致：header6、language2、service4、content GET2、errors=[]。中英文390/438/1440导航均单排/无横溢/精确href/唯一active，移动末项至语言入口8px（中文438为7.765625px且在容差内），真实菜单展开/Escape及双向语言点击通过；有效玻璃背景/边框/高光与菜单一致，窄屏真实blur为22px。

`/product` 与 `/en/services` 390/1440均9分区/8视频/单Footer，前段Footer不提前出现，内层滚动至09/09/max后Footer static、privacy可见、分区nav隐藏，outerY保持0，回滚服务后nav与控制恢复；390 touch delta为702/794，Footer/home链接集合一致。英文 `/en/news`、`/en/supply-chain-whitepapers` GET均200且title/main非空。部署证据 `deploy-result.json` session24022 exit0（578 unit、179 E2E、9既有skip、4 formal/finalbuild），`deployment-check.json`确认18旧release、previous有效、CMS PID1401397未变、health ok。

补图 session69213 exit0；raw与`sol-footer-result.json`一致，/product 8172/8172、/en/services 8375/8375，outerY0、privacy bottom约819.9<844、footer static。Luna 亲读 `sol-footer-zh-full.png` 与 `sol-footer-en-full.png`，版权/隐私/备案及链接可读，无分区nav遮挡。首轮补图探针未到末尾的失败日志保留，不计入结果；以真实wheel修正补证为准。

Remaining risks：此处仅为staging线上QA，GitHub main在证据时仍79ba3c1、尚未push；验证限Chromium模拟390/438/1440，未覆盖真机/Safari/Firefox。六张主runner图为header/top裁剪，Footer完整视觉以两张390×844补图为准，桌面Footer仅有raw几何/状态证据。未写CMS、数据库、权限、表单或其他外部系统。详细报告：`output/release/xyy-20260929-08/luna/online-report.md`。

### XYY-20260930-01 — 英文询盘独立复测（anchor FAIL）

Task ID：`XYY-20260930-01`；Result：**FAIL（网站候选，待实现修正后复测）**。

Expected：英文 `/en/contact` 在桌面与移动端应提供邮箱必填、电话选填、国际电话说明、英文失败保留输入、中文对照正常；点击 International enquiries 的 `#contact-form` 入口后，表单首个字段应在固定导航下方可见并可操作。

Actual：精确 Email locator 已修正为 `getByRole('textbox', { name: 'Email', exact: true })`，默认 30 秒总预算下的首轮 session83751 exit1 仅因 mobile 长状态序列耗尽总测试预算；使用 `--timeout=60000`、每项 expect 仍 5 秒的 session24574 exit0，4/4 E2E 通过。三项定向 unit 共 29/29 通过。Sol 独立 CLI session67044 exit0 的 EN/ZH 1440/390 required、无横溢、mock POST、英文 email-only payload 与零 pageerror 均通过；亲读 `sol-en-1440.png`、`sol-en-390.png`、`sol-zh-1440.png`、`sol-zh-390.png` 发现英文锚点跳转后固定玻璃导航覆盖首行姓名标签/输入区域，桌面和移动均可见，影响入口可用性。

Reproduction：打开 `http://127.0.0.1:4331/en/contact`，点击 `International enquiries` 下的 `enquiry form below`，观察 `#contact-form` 顶部；在 1440×900 与 390×900 截图中，固定导航停留在表单首行之上并遮住姓名字段区域。

Evidence：`output/playwright/xyy-20260930-01/sol-final-e2e/.last-run.json`（session86133，4/4 E2E exit0）；`output/playwright/xyy-20260930-01/sol-en-1440.png`、`sol-en-390.png`、`sol-zh-1440.png`、`sol-zh-390.png`；本次 `npm_config_offline=true npx vitest run tests/unit/contact.test.ts tests/unit/contact-integration.test.ts tests/unit/contact-client-copy.test.ts` exit0，3 files/29 tests passed。Luna CLI 复跑受 wrapper npm 缓存限制：首次 exit1 为 EROFS，离线重试 exit1 为 ENOTCACHED；未将环境阻塞伪报为通过。

Likely affected area：英文联系页 `#contact-form` 锚点滚动偏移与固定 Header 的页面内入口衔接（ContactForm/页面布局的 scroll margin 规则）。Luna 未修改应用实现；测试文件当前 Email locator 为精确 role/name 选择器，未放宽断言。

Severity：Medium；英文访客从页面明确入口跳转后可能看不到或误触首个必填字段，降低询盘完成率。

真实接收端限制仍存在：`output/contact/xyy-20260930-01/receiver-schema-check.json` 显示 xiansuo schema 仍拒空 phone 与国际 phone；本次只能判定网站本地候选行为，不能宣称真实保存兼容。待 Terra 修正 anchor scroll offset 后，Luna 仅复测定向 anchor 截图与表单回归，再给出最终 PASS/FAIL。

### XYY-20260930-01 — 英文询盘独立复测（最终网站候选）

Task ID：`XYY-20260930-01`；Result：**PASS（网站本地候选）**。

Tests performed：Terra 仅为英文 `#contact-form` 增加 `scroll-mt-28`，中文路径保持原样；其 scoped format、lint、diff 检查通过。Luna 复核源码 diff，并复测测试文件的精确 role/name Email locator；为满足维护预算，新增单一 `emailField` helper，保持 locator 与断言不变。最终 E2E session22346 exit0，4/4 通过（Chromium/mobile，`--workers=1`，`--timeout=60000`，每项 expect 仍5秒）；三项定向 Vitest 仍为3 files/29 tests通过；scoped Prettier、ESLint、`check:maintainability` exit0，测试文件217行。Sol 最终 session86133 4/4 E2E、21/21 validation boundary 与 EN/ZH 页面 evidence 作为交叉回归证据。

Regression coverage：邮箱必填、电话选填、国际号码提示；英文缺失/非法邮箱与非国际电话本地拒绝、失败保留输入；成功/失败 mock 提交；英文 `locale` 标识不进入下游六字段 payload；中文电话规则回归；桌面/移动无横溢；anchor stable geometry。最终 anchor session48866 exit0：1440 formTop 113.75/nameTop 139.75/navBottom 70，390 formTop 112.75/nameTop 138.75/navBottom 64，`scrollMarginTop="112px"`，Email required、Phone optional、scrollWidth 等于 viewport。Luna 亲读 `sol-anchor-stable-1440.png` 与 `sol-anchor-stable-390.png`，姓名字段完整位于固定导航下方；表单标题被导航覆盖但不是锚点目标字段，未影响操作。

Remaining risks：`output/contact/xyy-20260930-01/receiver-schema-check.json` 仍显示实际 xiansuo 接收 schema 拒绝空 phone 与国际 phone；PASS 仅代表网站本地候选，不代表真实保存兼容。验证限本地 Astro dev server/Chromium 模拟视口，未覆盖真机、Safari/Firefox、部署或生产环境；未运行真实 CMS、数据库或外部写入。Luna 未修改应用实现、未提交、推送或部署。

### XYY-20260930-02 — 发布预检

Task ID：`XYY-20260930-02`；Result：**BLOCKED（接收端契约阻断）**。

Tests performed：审阅 `output/release/xyy-20260930-02/contract.md`、`release-files.json`、`baseline.json`、`candidate.patch` 及 Sol 生成的只读 `remote-preflight.json`。逐文件 `sha256sum` 核对候选 10/10 一致；当前 10 路径 diff SHA `c7cbe2e249bd9a2c83fc924e03b3b69872f1d960b46243ea55dad4f8c9fc29a6` 与 `candidate.patch` 一致。基线 1407 个既有 hash 全部匹配，保护路径无漂移。证据报告：[preflight-report.md](../output/release/xyy-20260930-02/luna/preflight-report.md)。

Regression/source coverage：Task01 最终网站候选的 4/4 E2E、3 files/29 unit、21/21 validation boundary、EN/ZH 1440/390 页面与 anchor evidence 沿用已记录结果；本预检未重新启动 CLI、未运行全量 verify，未改应用/测试。远端当前 website release 与 GitHub main 均为 `b50c4b3e85ecdf60e3cded498b5701d9d107e1c7`，healthz/CMS/contactStorage 为 ok；这只证明服务健康，不证明输入兼容。

Release blocker：精确映射证据 `receiver-nginx-map.json`、`receiver-runtime-map.json` 确认 `xs.tomatopia.top` → `127.0.0.1:3302` → PID `1401452` → `/opt/newxs-xiansuo/releases/records-20260905-01/server`，实际运行文件为 `dist/routes/website-leads.js`，SHA-256 `edd6c298befd35112d90ce6295b11dcfce55f28a56743f87b03c1ddd0ed1c4de`。针对该精确文件的有限纯 schema VM 检查 `receiver-runtime-schema-check.json` 显示 email-only 被拒“电话不能为空”、国际号码用例（`+44 20 7946 0958`）被拒“电话格式不正确”、国内手机号通过，且 `network_submissions=0`、`database_operations=0`。因此网站发布会使英文 email-only/国际电话询盘在真实接收端失败，不能按用户授权直接放行网站部署→GitHub同步。需要另行明确授权的准确缺口是 xs 接收服务契约、空 phone 与国际 phone 校验及对应去重策略；Luna 未修改另库、未部署 xs、未写真实线索/CMS/数据库。

### XYY-20260930-02 — 接收端 route 独立 QA

Task ID：`XYY-20260930-02`；Result：**PASS（接收端候选 scope）；BLOCKED（完整后端发布门禁）**。

Tests performed：在正确源 clone `/tmp/xyy-20260930-02-receiver/server` 独立执行 `npx tsx --test test/website-leads-integration.test.ts`，11/11 passed，exit 0；覆盖 email-only 的 phone 缺失/null/空串与 NULL 存储、国际号码分隔符规范化和查重、国内无 email、缺失联系方式、非法/超长输入零写入拒绝、email-only 不去重、phone 规范化去重、通知快照、audit 失败回滚及 Bearer/JWT 语义。route/test 输入 SHA-256 分别为 `34bd0e064294643b7e622f470d0327e1ef275875cb9147ee767dd18d1c16d4a0`、`59992e057b6e2bef5d1cf9cbae399e8cc75143848192e76a0eefe93fa50c9595`。`receiver-candidate-artifact-check.json` 显示68个编译产物中67个未变，唯一 route 编译文件 SHA 为 `839a05146002fe84858683c1ae16a722624a0278c44f1587ad10aaf29628dbf6`。

Regression coverage：同 clone 的完整 `npm test` 实际 exit 1，279 tests 中278 pass、1 fail；唯一失败为既有 `test/security-upload.test.ts` 隐藏敏感路径用例，合法 `/pages/dashboard/index` 预期 200、实际 404，非 website-leads 路由范围。该失败按证据保留，未伪报全套通过。网站离线部署工具 `python3 output/release/xyy-20260930-02/test-receiver-deploy.py` 独立4/4 passed，覆盖 check/no-write、漂移拒绝、失败回滚和成功完整性；未执行部署 wrapper。候选 website verify 日志显示 typecheck、lint、maintainability、assets、585 Vitest 与 Astro build 完成。

Remaining risks：接收端候选定向契约 PASS，但完整后端 suite 未全绿，发布门禁保持 BLOCKED，需 Sol 处理或裁决无关的 `security-upload` 回归后再放行。测试仅使用每项自建 `/tmp/xiansuo-independent-*` SQLite 库，未加载 `.env`、未启动真实 worker、未连接真实数据库、未发送真实 POST、未部署或 SSH；网站健康/构建通过也不替代真实接收端兼容性与发布验证。详细报告：`output/release/xyy-20260930-02/luna/receiver-qa-report.md`；候选 clone 的 `docs/03-测试验证/TEST_REPORT.md` 已追加本次报告。

### XYY-20260930-02 — 接收端同 ID 重测

Sol 确认首轮完整 suite 的唯一失败来自隔离 clone 缺少既有 `app/dist/build/h5` 测试前置：`server/src/index.ts` 在该目录不存在时按既有设计不注册 H5 fallback，故合法 `/pages/dashboard/index` 得到 404。Luna 按 `receiver-release-metadata.json` 对正确源 `/home/yj/xiansuo/.worktrees/newxs-wecom/app/dist/build/h5` 的48个文件逐一 SHA-256 核对，48/48 匹配后，仅复制该未跟踪且被忽略的 H5 产物到候选 clone；未修改业务源码、依赖或测试。

重测 `npm test > /tmp/xyy-20260930-02-receiver-npm-test-after-h5.log 2>&1` exit0：279 tests/279 pass/0 fail/0 skipped，约34.4s；接收端定向11/11保持通过。当前版本部署工具离线复测 `receiver-deploy-offline-tests-v2.log` exit0，7/7通过，覆盖 check/no-write、漂移拒绝、失败回滚、部分写入回滚、精确 commit/artifact 绑定与完整性保护。

Updated Result：**PASS（接收端候选与完整后端 suite）**。首轮278/1仅保留为缺少H5前置的环境证据；本次匹配 metadata 的前置补齐后全绿。剩余边界不变：未执行部署、SSH、真实数据库、真实 POST 或通知外发；网站 verify/health 不能替代线上接收端兼容性验证。

### XYY-20260930-02 — 线上发布后独立 QA

Task ID：`XYY-20260930-02`；Result：**PASS（网站线上 probe，session35485）**。

Tests performed：只读核对接收端部署 `DEPLOYED`/`LIVE_COMPATIBLE_IDENTITY`、PID `1401452→1781533`、候选 commit `b0c82c8…`、compiled route SHA `839a0514…` 与191/191 manifest；website release `20260930T113222Z-3543ecb` / SHA `3543ecb…`，`healthz=ok`、`cmsContent=ok`、`contactStorage=ok`；`.previous_target` 回退记录有效，对应旧目录保留，19个旧 release 均保留。website `verify:release` 完成585 unit、181 E2E、9 skip、4 formal 与 build。

独立复核最终 probe：第三轮仅将 `page.goto` navigation timeout 调至60秒，session35485 exit0；`live-ui-raw.txt` 无异常、stderr为空，EN/ZH×1440/390四张最终图均生成。脚本内 required 语义、无横溢、英文 anchor 姓名不被导航遮挡、错误邮箱零请求、email-only/国际号码 payload、pageerror 断言均执行完无异常；所有 contact 请求使用浏览器 route mock。Luna 亲读 `live-en-1440.png`、`live-en-390.png`、`live-zh-1440.png`、`live-zh-390.png`，四图表单可读且未见横向溢出，英文姓名字段位于固定导航下方。

Regression coverage：前两轮 `load`/30秒 `domcontentloaded` timeout 原始证据仍保留于 `live-ui-raw-first-timeout.txt`、`live-ui-raw-second-timeout.txt`，归类为 probe 导航等待环境限制；第三轮延长 timeout 后全组合完成。CLI wrapper 未透传 `console.log` JSON，Luna 不虚构具体 payload 数值，以 exit0、无异常、四图和脚本断言作为证据。`prepush-protection.json` 显示1402非日志基线路径零漂移、10发布冻结一致；GitHub 仍为旧 `b50c4b3`，本地线上候选为 `3543ecb`，二者状态未混淆。

Remaining risks：未发送真实表单 POST，未操作 CMS、数据库或接收端数据；验证限部署后的 Chromium 模拟视口与当前线上 staging，未覆盖真实设备、Safari/Firefox。详细报告：`output/release/xyy-20260930-02/luna/postdeploy-qa.md`。该 PASS 供 Nova 进行发布后 Review，不能单独代替 Sol 的 GitHub push 或最终发布授权。

### XYY-20261001-01 — 英文页脚服务与中文对齐

Task ID：`XYY-20261001-01`；Result：**PASS**。

Tests performed：Luna 使用独立 Playwright CLI session `xyy-footer-recovered` 对本地 Astro 预览 `http://127.0.0.1:4322` 执行 1440×900 与 390×900 浏览器验证。英文 `/en/contact` 与中文 `/contact` 的 Contact Footer 均按合同显示八项服务、顺序和 href 完整，四组几何均为 `scrollWidth === clientWidth`，Quick links 与 Contact/address 其他列仍存在；六张 fresh 截图已亲读并保存在 `output/playwright/xyy-20261001-01/luna/`。四个新增英文链接从 Contact Footer 实际点击后，在内层滚动初始化完成的 1000ms 稳定观测点均到达准确 `/en/services#04-cross-border`、`#05-south-china`、`#06-east-china`、`#07-live-commerce`，两宽共 8/8 对应区块可见。四个旧英文详情 GET 均为 200：`/en/apparel-fulfillment`、`/en/returns-inspection`、`/en/garment-care`、`/en/retail-distribution`。英文 `/en/services` 内层 Footer 两宽八项逐项滚动可达，外层 `window.scrollY=0`、无横溢、末尾分区导航隐藏。`src/i18n/routes.ts` SHA-256 为 `e1709daca4519d70c5741247df63d2ff5dda973f9ddfb8597953f3a81a99482a`，scoped `git diff --check` exit 0，diff 仅为合同静态数组。

Regression coverage：覆盖中英文 Contact Footer 1440/390 的八项数量、文案、顺序、href、可达性与横溢；英文 Services 内层 Footer 的两宽八项可达性及滚动容器状态；四个新 section anchor 的真实点击导航与区块可见性；四个既有英文详情 href 的 HTTP 200；其他 Footer 列存在性及实现范围/hash。工具 wrapper 直接执行位缺失且默认 npm cache 只读，改用已缓存 `playwright-cli` 二进制与 `/tmp/xyy-pw-cache`，未修改仓库或实现。

Remaining risks：本次仅验证本地 Astro 预览和 Chromium 模拟视口，未覆盖真机、Safari、Firefox、部署或生产；未运行无关全量 `npm run verify`，未执行 CMS、数据库、POST 或任何外部写入。详细 raw 与报告：`output/playwright/xyy-20261001-01/luna/qa-raw.json`、`qa-report.md`。

### XYY-20261001-02 — 英文页脚发布前独立预检

Task ID：`XYY-20261001-02`；Result：**PASS（发布前预检；未部署、未 push）**。

Tests performed：独立核对隔离候选 `/tmp/xyy-20261001-02-website`：HEAD `7f903056233627c6e9b2007667b827b76a26d963`，父提交精确为 `3543ecbcff6ac7629f6f168db61b2217ea2dd21e`，工作树干净，提交仅改 `src/i18n/routes.ts`（5 additions/1 deletion）。候选文件 SHA-256 `e1709daca4519d70c5741247df63d2ff5dda973f9ddfb8597953f3a81a99482a` 与 `release-files.json`、Task01 最终 Luna `qa-raw.json`、`candidate.patch` 一致。实际读取 `verify-result.json`/`verify.log`：Sol session74497 的 `npm run verify` exit 0，569 文件类型检查零诊断、737 文件维护预算、assets、90 files/585 tests、Astro build 均通过。`run-website-deploy.sh` `bash -n`、`sync-local.py`/`remote-snapshot.py` `py_compile` 均通过。静态审阅确认 wrapper 仅绑定 website staging `/var/www/xyy-web`、web `pm2 xyy-web`、候选单文件 hash 和 512MiB守卫；`scripts/deploy.sh` 保存 `.previous_target`、失败回退 current、`RELEASE_KEEP=100`，未包含接收服务发布或 CMS/数据库写入。`remote-before.json` 只读快照显示现行 `3543ecb`、20 个旧 release、previous 有效、CMS PID `1401397`、health 双依赖 ok。

Regression coverage：覆盖候选提交身份、单文件范围、冻结 hash、Task01 final QA 绑定、verify 当前实际结果、部署包装器语法/隔离守卫、website-only 目标、旧 release/previous 回退条件和部署前远端健康状态。没有重复 Task01 浏览器矩阵，也没有将本地行为证据写成线上结果。

Remaining risks：本结果仅为发布前预检 PASS；`npm run verify:release` 尚未在本报告中宣称通过，部署前仍须由包装器实际执行。尚未部署、push、同步本地 refs 或运行线上只读 QA，后续由 Sol 调度；Luna 未修改应用/测试代码，未操作 CMS、数据库、真实 POST 或外部系统。详细报告：`output/release/xyy-20261001-02/luna/preflight.md`。

### XYY-20261001-02 — 线上只读 QA runner 准备

Task ID：`XYY-20261001-02`；Result：**READY（未执行线上 QA）**。

已准备独立 Playwright session `xyy-footer-sol-1001` 的只读 runner：[postdeploy-qa.sh](../output/release/xyy-20261001-02/luna/postdeploy-qa.sh) 与 [postdeploy-qa.js](../output/release/xyy-20261001-02/luna/postdeploy-qa.js)。脚本固定目标 `https://wz.tomatopia.top`，首次公网页面导航使用 60 秒超时，核对 `/version` SHA `7f903056233627c6e9b2007667b827b76a26d963`、`/healthz`、EN/ZH Contact Footer 1440/390 八项精确顺序与语言、四个英文服务锚点实际点击可见，以及英文 `/en/services` 两宽内层 Footer 到末尾可达；计划生成四张 Contact 与两张 Services fresh 截图。页面路由会阻断非 GET/HEAD 请求，runner 不提交表单、不写 CMS/DB。

验证：`bash -n postdeploy-qa.sh`、`node --check postdeploy-qa.js`、`command -v npx`/`npx --version` 均 exit 0；未执行公网导航，未生成线上 PASS/FAIL。部署成功通知后由 Sol 执行 runner，并由 Luna 独立审阅 `postdeploy-qa-cli.log`、`postdeploy-qa-result.json` 与六张新截图；旧 Task01 截图不作为本轮线上视觉证据。

Remaining risks：当前仅证明 runner 可执行语法与检查范围，不能证明线上版本、行为、截图或部署成功。详细准备说明：[postdeploy-qa.md](../output/release/xyy-20261001-02/luna/postdeploy-qa.md)。

### XYY-20261001-02 — 线上只读 QA 最终结果

Task ID：`XYY-20261001-02`；Result：**PASS（线上网站 Footer scope）**。

部署成功后，Luna 使用独立 Playwright CLI session `xyy-footer-sol-1001` 执行最终 runner，命令 exit 0。`/version` HTTP 200 精确匹配 `7f903056233627c6e9b2007667b827b76a26d963`，release 为 `20261001T012818Z-7f90305`、staging；`/healthz` HTTP 200 且 `status=ok`、`cmsContent=ok`、`contactStorage=ok`。EN/ZH Contact 1440/390 均为八项精确顺序与 href、语言分别 `en`/`zh-Hans`、单 Footer、无横溢；英文四个服务锚点两宽共 8/8 实际点击后到达准确 `/en/services#...` 且目标区块可见。英文 `/en/services` 两宽均 outer `window.scrollY=0`、无横溢、八项可达、末尾 Footer 可见、内层导航隐藏。`unexpectedMethods=[]`、in-scope `errors=[]`。

Luna 逐张亲读六张 fresh 截图：`postdeploy-en-contact-1440.png`、`postdeploy-en-contact-390.png`、`postdeploy-zh-contact-1440.png`、`postdeploy-zh-contact-390.png`、`postdeploy-en-services-1440.png`、`postdeploy-en-services-390.png`；英文/中文内容与文件命名相符，八项服务清晰可见，未见横向溢出。最终 raw、CLI 日志、尝试 exit code 与截图均在 `output/release/xyy-20261001-02/luna/`；详细报告：[postdeploy-qa.md](../output/release/xyy-20261001-02/luna/postdeploy-qa.md)。

Remaining risks：最终 raw 记录 52 个 `/videos/*.mp4` 的 `net::ERR_ABORTED`，发生于 Services 导航/预加载切换；已与 Footer gate 分离并保留为媒体加载限制。首次 ENOTCACHED、语言期望修正和媒体 gate 失败均保留在 `postdeploy-attempts.json`，未伪报为应用失败。未发送真实 POST、未操作 CMS/DB；验证限部署后 Chromium 模拟视口与本次 Footer/锚点/内层滚动范围。

### XYY-20261001-04 — 官网咨询转化一期独立 QA（当前 FAIL）

Task ID: XYY-20261001-04

Result: FAIL

Expected: 16 个服务详情的中文/英文 CTA 均生成对应语言的 `/contact` 或 `/en/contact`，保留正确 `from`、`entry`、`#contact-form`；中文/英文 1440/390 hash 跳转后首字段避开固定 Header；事件 API 对非 JSON MIME 返回 415；报告读取器可接受完整来源白名单、拒绝不存在日期并按固定字段值去重。

Actual: Terra 第 2 轮前浏览器实测中文 hash 首字段被 Header 覆盖（Chromium 1440 fieldTop=25.5/headerBottom=70，390 fieldTop=26.078125/headerBottom=64）；`/en/returns-inspection`、`/en/garment-care`、`/en/retail-distribution` 在 Chromium/mobile 均至少有 bottom CTA 实际为 `/contact?from=...`，应为 `/en/contact?...`；`Content-Type: application/json-patch+json` 实际返回 204，应为 415。报告首轮另发现 `/wuliu-shuzihua` 被拒、`2026-02-30T00:00:00.000Z` 被接受、同 UUID 同字段不同 JSON 属性顺序被判冲突，Terra 已返工。

Reproduction: `env ... npx playwright test --config=output/conversion/xyy-20261001-04/luna/playwright.config.mjs tests/e2e/conversion-contact.spec.ts --project=chromium --project=mobile --workers=1`（首轮 28 passed/10 failed，见 `luna/conversion-e2e.txt`；Terra 第 2 轮新 build 后 31 passed/6 failed，见 `luna/post-terra-browser-retest-1.txt`）；`env ... npx vitest run tests/unit/conversion-events.test.ts`（18 tests，17 passed/1 failed，见 `luna/events-boundary-final-before-fix.txt`）。报告边界复测 `npx vitest run tests/unit/conversion-report.test.ts tests/unit/conversion-source.test.ts` 为 10/10 PASS，`report-wuliu` CLI exit 0。

Evidence: [conversion-e2e.txt](../output/conversion/xyy-20261001-04/luna/conversion-e2e.txt)、[post-terra-browser-retest-1.txt](../output/conversion/xyy-20261001-04/luna/post-terra-browser-retest-1.txt)、[events-boundary-final-before-fix.txt](../output/conversion/xyy-20261001-04/luna/events-boundary-final-before-fix.txt)、[report-edge-vitest-retest.txt](../output/conversion/xyy-20261001-04/luna/report-edge-vitest-retest.txt)、[contact-hash-chromium.png](../output/conversion/xyy-20261001-04/luna/contact-hash-chromium.png)、[contact-hash-mobile.png](../output/conversion/xyy-20261001-04/luna/contact-hash-mobile.png)。截图已亲读；中文 hash 在 Terra 第 2 轮新 build 后 1440/390 2/2 PASS。

Likely affected area: `src/components/service/redesign/RepairFaq.astro`、`src/components/service/redesign/ReturnInspectionFaq.astro`、`src/components/service/redesign/B2BCta.astro` 未将英文 CTA 的 locale/actionHref 传入 `ConversionCTA`；`src/pages/api/conversion-events.ts` 的 Content-Type 判断使用过宽的 `includes('application/json')`。

Severity: MEDIUM（英文服务入口语言/来源契约和统计端点 MIME 边界不符合验收；不涉及真实线索写入）。

Tests performed: Terra 报告修复后报告/16源单测 10/10 PASS；来源/事件/报告初始三件套此前 14/14 PASS；新增 API 边界其余 17/18 PASS；新建 E2E 覆盖 16 路由、SSR/非法/重复参数、语言切换、无 JS、事件 click/start/success、失败/蜜罐、1440/390。Terra 第 2 轮新 build 后中文 hash 2/2、英文 digital 4/4、失败/蜜罐 2/2、中文 CTA/East/Repair/Footwear 回归 24/24 PASS。

Remaining risks: 英文 redesign 三页 CTA 与 API MIME 修复未完成，故不得宣称本 Task PASS；完整 `npm run verify` 在首轮因新增报告 FAIL 退出 1，报告修复后尚未等剩余实现修复完成重跑；未部署、未写 CMS/数据库、未提交真实表单。Playwright wrapper 因 npm cache EROFS 无法启动，浏览器验证改用已安装 Chromium 与独立本地配置完成。

### XYY-20261001-04 — 官网咨询转化一期独立 QA（最终）

Task ID：`XYY-20261001-04`；Result：**PASS（本地候选）**。

Tests performed：最终源码冻结后，显式本地测试环境下 `npm run verify` exit 0：587 个 Astro 文件 0 errors/0 warnings/0 hints，lint、maintainability、assets、93 个 Vitest 文件 613/613、Astro build 全部通过，证据为 [verify-final-current.txt](../output/conversion/xyy-20261001-04/luna/verify-final-current.txt)。报告来源、日期精确回环、属性顺序去重、API 开关/Origin/2KiB 流式限制/限流/MIME 等定向证据保持 PASS；统计开启下 8/8 事件 E2E（Chromium/mobile）覆盖英文真实成功、locale/service、400/429/503/空/null/网络失败保留输入、统计 abort/503 隔离、pending 改选取提交值、清空服务为 `null`，证据为 [conversion-events-final-dist-retest2.txt](../output/conversion/xyy-20261001-04/luna/conversion-events-final-dist-retest2.txt)。16 来源联系回归、SSR 预选、语言切换、无 JS、中文固定 Header 几何、失败/蜜罐与英文询盘回归共 46/46 通过，证据为 [english-contact-final-e2e.txt](../output/conversion/xyy-20261001-04/luna/english-contact-final-e2e.txt)。

Regression coverage：5 个受控真实点击入口均通过并保留准确 `from`/`entry`/hash/SSR service/event：中文仓配 hero、bottom，中文质检 hero，英文 smart-shipping body（`locale=en`、`logistics-cloud`），中文数字化 floating；证据为 [cta-entry-probe-final.txt](../output/conversion/xyy-20261001-04/luna/cta-entry-probe-final.txt)。16 路来源映射含 `/wuliu-shuzihua`，英文 redesign CTA 语言与来源、报告样例 HTML/CSV、受影响 CTA/英文数字化回归均已复核。最终中英文 1440/390 fresh 截图已亲读：[form-zh-1440.png](../output/conversion/xyy-20261001-04/luna/form-zh-1440.png)、[form-zh-390.png](../output/conversion/xyy-20261001-04/luna/form-zh-390.png)、[form-en-1440.png](../output/conversion/xyy-20261001-04/luna/form-en-1440.png)、[form-en-390.png](../output/conversion/xyy-20261001-04/luna/form-en-390.png)；标题与姓名字段均位于固定 Header 下方，几何/无错误/无横溢证据为 [form-fresh-probe-final.txt](../output/conversion/xyy-20261001-04/luna/form-fresh-probe-final.txt)。统计默认关闭浏览器实证为 [analytics-off-probe-final.txt](../output/conversion/xyy-20261001-04/luna/analytics-off-probe-final.txt)：`eventRequests=0`、contact mock 1 次并显示成功。

Remaining risks：验证限本地 Astro server、Chromium 模拟 1440/390 视口与 `/api/contact` 浏览器 mock；未覆盖真机或其他浏览器，未部署、未写真实 CMS/数据库/线索，也未执行真实外部提交。Luna 仅修改测试、fixture、证据脚本和本日志，未修改应用实现、未提交、推送或部署。最终受控预览仍运行于 task session `2584`（4474，统计开启）与 `20569`（4475，默认关闭）；未触碰既有 4321 服务。

### XYY-20261001-04 — r5 恢复独立 QA

Task ID：`XYY-20261001-04`；Result：**PASS（本地 r5 冻结候选）**。本轮承担独立 Luna QA 职责，实际继承主会话模型，未宣称已切换为 `gpt-5.6-luna`；未参与业务实现，未再委派。

Tests performed：仅将 `service-redesign-south.spec.ts` 原底部入口 focus 定位收窄为唯一 `data-conversion-entry="bottom"`，不削弱精确来源/语言/服务断言；`conversion-hero.spec.ts` 在字体就绪、标题/说明有效透明度为 1 且动画结束后拍图，原动画中截图保留。最终源码 `npm run verify` session80797 实际 exit0：588 类型文件零诊断、lint、757 文件维护预算、assets、93 文件616/616单测和 build 全部通过，包含报告新增多输入/零数据/缺文件三项。使用新 dist 的 root session35618（4484）独立运行 conversion-contact、conversion-hero、crossborder、south 四组 E2E，session72704 实际 exit0，62/62 PASS。

Regression coverage：16 路由在1440/390逐个要求 hero/bottom/floating各一个，并精确核对 href/from/entry/locale/service；两页各两视口4次hero实点、4次无JS实点均正确携带来源/hash并预选cloud-warehouse。四张 `hero-{crossborder,south}-{chromium,mobile}-r5-stable.png` 已逐张亲读：标题说明完全显现，首屏正文和按钮无裁切、横溢或Header遮挡，4个hero用例pageerror为空。恢复前Sol的60 PASS/2 FAIL源于新增同名hero导致旧bottom测试strict violation，原始失败证据保留，当前两视口均通过。34/34 r5实现hash无漂移，原r4的32/32实现未变；明确复用r4事件8/8、英文询盘/来源46/46、默认off与中英文表单四视口证据，本轮未称重新运行。缺文件真实CLI的exit1/no output另以Sol本轮证据交叉核对。

Remaining risks：仅本地Chromium模拟视口、offline CMS与mock联系端点；未覆盖真机/其他浏览器/真实接收保存，未读写真实.env、CMS、数据库或线索，未提交、push、部署或启用生产统计。Luna此次只改两处测试、专用配置/证据和追加本日志；预览4484由Sol维护，旧4474/4475及4321未触碰。正式报告与实际命令/退出码：[r5-recovery-qa.md](../output/conversion/xyy-20261001-04/luna/r5-recovery-qa.md)；当前PASS供Nova复审，不代替Sol最终验收。

### XYY-20261001-06 — 移除报告与事件统计独立 QA

Task ID：`XYY-20261001-06`；Result：**PASS（本地 r2 冻结候选）**。本轮承担独立Luna QA，实际继承主会话模型，未宣称切换为`gpt-5.6-luna`，未参与实现或再委派；仅写本任务证据/探针和追加本日志，未修改业务或源测试。

Tests performed：首轮verify session51746因south测试226行超过220预算exit1，按Sol→Terra同ID返工后以r2冻结重新执行。最终`npm run verify` session90360实际exit0：577类型零诊断、lint、746文件维护预算、assets、91文件589/589单测及build通过。新dist预览4486/session4736上，四份变动E2E加英文询盘回归session14202实际exit0，66/66通过、0跳过/0flaky。旧flag=true下独立补充探针session70594实际exit0：旧事件端点GET/POST均404，16路无JS SSR、10组非法/重复来源、双语body无JS实点及双向语言切换、四组桌面移动改选/校验/mock成功均通过；自动事件请求0、统计日志0、pageerror0，探针6次联系POST全部mock。

Regression coverage：16服务页hero/bottom/floating唯一且href精确；两页hero/无JS与中英文成功、失败、字段校验保持。8张联系/隐私图和4张hero稳定图已逐张亲读，无横溢，联系标题与首字段清楚位于Header下方；隐私五段旧内容、同意文案和权利邮箱保留，仅删除统计段并恢复原日期。35项r2冻结含21删除全部一致，1396保护路径无漂移、6个原contact API/lib文件hash不变、无所有权外新增。Terra/Luna/Nova旧日志前缀保持；Sol仅新增本任务状态行与末尾日志，历史保持。所有通过结果来自本次执行，没有复用Task04历史PASS。

Remaining risks：中文privacy橙色眉题局部与导航重叠、移动隐私正文经过右下悬浮按钮，首屏结构/CSS与基线一致，记录为既有表现且未扩大修复。补充探针初次因JS动画区body未先滚入而超时，已保留exit1，只补真实滚动后复测通过；静态探针的原标题与Sol状态行判定问题亦保留修正记录。仅本地Chromium模拟视口、offline CMS与mock接收，未查看或改写真实.env、未写CMS/数据库/真实线索，未提交/push/部署。4486/session4736继续供Nova审阅，由Sol最终关闭；4322/4321/4474/4475未操作。正式报告：[qa.md](../output/removal/xyy-20261001-06/luna/qa.md)，结果供Nova复审，不替代Sol最终验收。

### XYY-20261002-02 — 咨询预选发布独立预检

Task ID：`XYY-20261002-02`；Result：**PASS（候选预检；未部署）**。

Tests performed：独立核对最终候选 `/tmp/xyy-20261002-02-website`，相对 `7f903056233627c6e9b2007667b827b76a26d963` 的 HEAD 为 `b8021b149209f9e391e58f258e9c512fb7bea6aa`，候选 clean，`git diff BASE..HEAD` 恰好 33 项、634 additions/64 deletions，路径集合与冻结 `release-files.json` 一致且逐项 SHA-256 全匹配，证据为 [scope-r2.json](../output/release/xyy-20261002-02/luna/scope-r2.json)。本轮 `npm run format:check` exit 0；修正后的 `npm run verify` exit 0：574 Astro type files 零诊断、lint、742-file maintainability、assets、91 Vitest files/589 tests、Astro build 全部通过，证据为 [verify-r2.log](../output/release/xyy-20261002-02/luna/verify-r2.log)。修正后的 `conversion-contact.spec.ts` 与 `conversion-hero.spec.ts` 在 Chromium desktop/mobile 共 46/46 PASS，证据为 [e2e-conversion-r2.log](../output/release/xyy-20261002-02/luna/e2e-conversion-r2.log)。

首轮 44 PASS/2 FAIL 已保留；两项失败均为 `conversion-hero.spec.ts:54` 将 mobile `scrollWidth` 固定与390比较，而 Pixel 7 项目实际 viewport 为412，实际 `scrollWidth=412`，归类为测试 harness 与视口契约不一致，不是业务溢出。首轮 44/2 原始日志保留；截图/trace 已被复测覆盖，不再作为可用证据。Terra 仅将断言改为 `scrollWidth <= window.innerWidth`，业务源码未改；r2 46/46 通过。独立 Playwright CLI 390×844/1440×900 探针确认两视口 `scrollWidth == viewport`、中英文 SSR 预选/改选后 reload/双向语言切换、非法与重复来源空预选、mock 提交和统计请求隔离；英文 email-only mock 最终提交成功，pageerror=0、统计请求=0。初次英文探针缺 email、非法电话的输入型失败均保留并已修正，不计为应用失败。详细报告与原始证据：[preflight.md](../output/release/xyy-20261002-02/luna/preflight.md)。

Regression coverage：16 个中英文服务路由的 hero/bottom/floating 来源链接、SSR 预选、无 JS、语言切换、非法/重复参数、客户改选、固定 Header 联系表单、成功/失败/honeypot mock 提交和无统计请求均有本轮证据；桌面1440与移动390均有独立截图/结构化结果。Luna 未修改业务实现或仓库测试（Terra 的 harness 修正由 Sol 重新冻结后复测），未写 CMS/数据库/真实线索，未部署、push 或操作主工作区；4520 预览已停止。

Remaining risks：验证限离线 Directus fallback、Chromium 模拟视口和 mock `/api/contact`；未覆盖真机、Safari/Firefox、真实接收端和 staging 上线后行为。部署脚本后续仍需执行完整 `verify:release` 与线上只读 QA；本结果不代表已部署、已推送或线上 PASS。收尾清理见 [preview-stop.md](../output/release/xyy-20261002-02/luna/preview-stop.md)：本轮命名会话 registry 已为空，未执行 `close-all` 或删除其他任务产物。

### XYY-20261002-02 — staging 线上独立 QA

Task ID：`XYY-20261002-02`；Result：**PASS（staging 线上关键 QA）**。

线上 `https://wz.tomatopia.top` 实际身份为 SHA `b8021b149209f9e391e58f258e9c512fb7bea6aa`、release `20261002T001733Z-b8021b1`。Chromium 真实浏览器覆盖 `390×844` 与 `1440×900`：跨境 hero 实点、中文/英文来源 SSR 预选、客户实际改选（即时读取 `other` / `logistics-cloud`）、语言切换来源保留、双语 mock 成功提交均通过。两视口各2次 `/api/contact` POST 均在点击前安装的 route mock 中拦截，mock=4、实际外部写入=0；统计请求=0、pageerror=0、横溢=0。结构化结果见 [postdeploy-result.json](../output/release/xyy-20261002-02/luna/postdeploy-result.json)，原始日志为 [post-390-result.log](../output/release/xyy-20261002-02/luna/post-390-result.log) 与 [post-1440-result.log](../output/release/xyy-20261002-02/luna/post-1440-result.log)。

Regression coverage：HTTP GET-only SSR 抽样覆盖16个中英文来源，16/16 HTTP 200且选中服务正确；旧 `/api/conversion-events` 仅GET返回404，证据为 [nojs-http-sample.json](../output/release/xyy-20261002-02/luna/nojs-http-sample.json)。四张中英文成功截图已亲读：[post-390-en-success.png](../output/release/xyy-20261002-02/luna/post-390-en-success.png)、[post-390-zh-success.png](../output/release/xyy-20261002-02/luna/post-390-zh-success.png)、[post-1440-en-success.png](../output/release/xyy-20261002-02/luna/post-1440-en-success.png)、[post-1440-zh-success.png](../output/release/xyy-20261002-02/luna/post-1440-zh-success.png)。桌面表单与绿色成功反馈完整可读，固定 Header 未覆盖当前表单；移动截图中固定 Header 覆盖已滚离区域的上缘内容，但 textarea、同意框、提交按钮和成功反馈清楚可见，未扩大为全页无遮挡结论。未发送真实表单、未写 CMS/数据库；仅执行线上 GET 与浏览器 mock POST。

Remaining risks：验证限 staging、Chromium 模拟视口和 mock 接收端；未覆盖真机、Safari/Firefox、真实线索接收。线上 QA 已完成，未部署、未push、未操作 CMS/DB。正式报告：[postdeploy.md](../output/release/xyy-20261002-02/luna/postdeploy.md)。会话收尾见 [postdeploy-preview-stop.log](../output/release/xyy-20261002-02/luna/postdeploy-preview-stop.log)，`playwright-cli list` 返回 `(no browsers)`。

### XYY-20261002-02 — GitHub API push plan 独立只读核验

Task ID：`XYY-20261002-02`；Result：**PASS（冻结 plan / 候选 Git 对象；helper 未测试）**。

独立读取 `api-push-plan.json`，SHA-256 为 `e480ccf115fcbc9e76d00c7884c54c4a5ff77be4d816f9930666ba208ea9650e`，与冻结值一致。仅读取隔离候选 `/tmp/xyy-20261002-02-website`：两笔候选 commit `bdc9f55a86b1bd8d15429ab7a4cdcfa7db674ecc`、`b8021b149209f9e391e58f258e9c512fb7bea6aa` 的 parent/tree、author/committer（含 `+0800`）、完整 message 尾部换行均精确匹配；第一笔 33、第二笔 1 个 path 的 mode/type/blob bytes 逐项匹配。由 `base_tree + overlays` 重建 tree 分别得到 `a3b0b808574d58b9f78050c545197582d5f1e6cf`、`b553fc3b45d0aae2591f8d7db02fe757c1e6d873`，并重算 raw Git commit SHA 回到原 SHA。候选 clean，GitHub API GET/POST/PATCH 均为 0，未修改 refs 或 helper。详见 [api-push-plan.md](../output/release/xyy-20261002-02/luna/api-push-plan.md)、[api-push-plan-check.json](../output/release/xyy-20261002-02/luna/api-push-plan-check.json)。

首轮验证器失败证据 [api-push-plan-check-initial-fail.json](../output/release/xyy-20261002-02/luna/api-push-plan-check-initial-fail.json) 的唯一原因是验证器将 Git tree 原始目录 mode 写为 `040000`，实际 object mode 为 `40000`；修正验证器后复测 PASS，plan/候选对象未变。Remaining risks：Terra helper 的默认 dry-run、nested `object.sha`、tree/commit/ref drift、API failure 的零 PATCH 保障尚未测试；本轮未执行真实 POST/PATCH、push 或 ref 写入。

### XYY-20261002-02 — GitHub API helper 独立 QA

Task ID：`XYY-20261002-02`；Result：**PASS（helper；未执行真实写入）**。

独立核对 Terra helper SHA-256：`e1dd6996e6806e2c1f032a8cf09a49223c02ba8742b79dd3cee7f221b7a15454`。默认真实 dry-run exit 0，状态 `ready_for_apply`；本地 preflight、GitHub main base GET、staging `/version` candidate GET 通过，transmission `not_run`，GitHub runner 仅 GET，无 POST/PATCH。独立 fake runner 共 32 场景：成功 apply 1、already-synced 1、预 PATCH 失败 23、PATCH 响应错误 6、最终 GET drift 1；真实 GitHub 写入 0。

成功 apply 的 fake 顺序为 `GET → tree POST → commit POST → tree POST → commit POST → ref GET → PATCH → final GET`；两 tree/两 commit payload 与冻结 plan 一致，唯一 PATCH 为 `force:false`，并核对响应 `ref` 与 `object.sha`。预 PATCH 的 SHA mismatch、初始/PATCH前 ref 或 live drift、API nonzero/invalid JSON/missing SHA 均 0 PATCH；PATCH response 错误和最终 GET drift 均可见失败。证据：[api-push-helper-qa.md](../output/release/xyy-20261002-02/luna/api-push-helper-qa.md)、[api-push-helper-qa.json](../output/release/xyy-20261002-02/luna/api-push-helper-qa.json)、[api-push-dryrun-network.json](../output/release/xyy-20261002-02/luna/api-push-dryrun-network.json)。初次 QA harness 失败与修正见 [api-push-helper-qa-attempts.json](../output/release/xyy-20261002-02/luna/api-push-helper-qa-attempts.json)。

Remaining risks：本轮未执行 `--apply` 真实 GitHub POST/PATCH、push 或 ref 写入；成功 apply 为 fake runner 模拟，等待 Nova Review 与 Sol 授权执行真实发布。

### XYY-20261002-02 — CI font native dependency diagnosis

Task ID：`XYY-20261002-02`；Result：**DIAGNOSIS（CI FAIL 归属为依赖安装/原生库加载环境）**。

独立读取 run `36950908943` 的 `github-ci-latest.json`、完整/失败日志、`scripts/prepare-fonts.mjs`、`scripts/lib/font-generator.mjs`、package/lock 条目和 `node_modules/cn-font-split` 元数据。CI 在 574 文件 typecheck、lint、742 文件 maintainability 后，于 `precheck:assets → prepare:fonts` 进入 `cn-font-split@7.4.3` Node FFI，指定 native library 路径无法由 `dlopen` 加载并报 `ERR_FFI`；Node `v22.23.3`。这只证明原生库缺失或不可加载；日志没有 `ls`/`stat`/`ldd`，不能断言文件本身不存在，也不能排除间接共享库缺失。`npm ci` 本身 exit 0（782 packages added / 783 audited）。

安装包的 postinstall 是 `node ./dist/cli.js i default || node -v`；其 `init.sh` 通过 `ungh.cc` 查询 latest，再从 GitHub release 下载平台 `.so`。fallback 可能掩盖安装失败，但现有 CI 日志不能证明该机制实际发生，也不能证明具体下载或链接原因。本机只读 GitHub 元数据显示 7.6.8 x86_64 Linux asset 存在；本机 ungh 请求状态与证据见 `ci-font-upstream-readonly.json`，不回推 CI 根因。`prepare-fonts.mjs`/font generator 仅在此处调用 `fontSplit`，没有应用代码缺陷证据。结论收紧为 runner 依赖 provisioning 或原生库加载环境阻塞，非网站业务实现。

同 SHA 原生 rerun 仅在先确认 runner 能获取并验证 native asset 后有诊断价值；盲目重跑低价值。最小处理建议是让安装期 native library 无法 provision/load 时显式失败，并将下载改为确定性、可验证的受控 artifact。未修改代码、依赖、workflow，未下载外部依赖，未重跑 CI。详见 [ci-font-diagnosis.md](../output/release/xyy-20261002-02/luna/ci-font-diagnosis.md) 与 [ci-font-diagnosis.json](../output/release/xyy-20261002-02/luna/ci-font-diagnosis.json)。

### XYY-20261002-03 — CI 字体原生库加载独立 QA

Task ID：`XYY-20261002-03`；Result：**PASS（隔离候选；未触发 CI）**。

独立候选 `/tmp/xyy-20261002-02-website` 相对 `b8021b149209f9e391e58f258e9c512fb7bea6aa` 仅保留 `.github/workflows/ci.yml` 脏改；workflow SHA-256 为 `7c493d9b750e7ddd714e59d297ba00ec6ad2f0e90e1a7f88de81ada5413b2d25`。从实际 YAML 抽取的 run block 在隔离 runtime 中执行：真实 HTTPS 下载官方 7.6.8 native asset，尺寸 `6145760`、SHA-256 `db4690e3b9c4b04f6dfa5965792585c389914038f6a4c90fbe73baaf16bbf19c`，安装后 `ldd` 无 `not found`，具体 Node FFI loader 通过，step exit 0。缺失 native 文件的隔离副本随后以全新输出目录生成 `puhuiti-400` 与 `puhuiti-900` 两档 woff2/result.css/manifest。

六类受控失败均按预期非零退出：下载失败、尺寸错误、同尺寸错误 hash、`ldd` 非零、`ldd` 含 `not found`、native loader 非零；前 3 类保留原目标且不安装未校验资产，临时下载/staged 文件均清理。候选本次 `npm run verify` 链路完成，日志含 91 个 Vitest 文件、589 tests passed、assets 通过及 Astro build `Complete!`；会话已结束且无失败输出。原始证据与结构化结果：[preflight.md](../output/ci/xyy-20261002-03/luna/preflight.md)、[preflight-result.json](../output/ci/xyy-20261002-03/luna/preflight-result.json)、[native-failure-matrix.json](../output/ci/xyy-20261002-03/luna/native-failure-matrix.json)、[verify.log](../output/ci/xyy-20261002-03/luna/verify.log)。

Remaining risks：本轮是隔离本机 runner 证据，真实 GitHub CI 仍需 Sol 在 Nova APPROVED 后执行；`ldd`/loader 失败测试在资产已通过尺寸/hash 后才安装，因此只证明失败可见，不证明回滚。Luna 未修改业务、仓库测试、依赖或 workflow，未触发 CI、部署、CMS/DB 或真实询盘。

### XYY-20261002-04 — CI 修复发布前独立预检

Task ID：`XYY-20261002-04`；Result：**PASS（staging preflight；未部署/未 push）**。

独立核对 clean 候选 `/tmp/xyy-20261002-02-website` 为 `ab82cbdafb3923e4d62041b801d700f360ccdf20`，相对线上 `b8021b149209f9e391e58f258e9c512fb7bea6aa` 仅 `.github/workflows/ci.yml` 一项；冻结 workflow SHA-256 为 `7c493d9b750e7ddd714e59d297ba00ec6ad2f0e90e1a7f88de81ada5413b2d25`。GitHub main 与真实 CI run `36953940190` 均为该 SHA，CI `completed/success`。Terra 三个 helper hash 分别为 `dbb82a8f…06171`、`bb847839…e7287`、`c7e415e0…0f5c`，与 `helpers-freeze.json` 一致；静态核对确认固定候选/服务器、单 workflow freeze、512MiB 三处空间守卫、4510/4511 端口守卫、`RELEASE_KEEP=100`、verify-before-write、旧 release 保留和 rollback 路径。

直接在候选执行 `DEPLOY_ENVIRONMENT=staging DEPLOY_PREFLIGHT_ONLY=true bash scripts/deploy.sh`，exit 0；仅生成 release manifest 并输出 `deployment preflight ok`，按脚本分支顺序未进入 SSH、rsync 或 `npm run verify:release`。预检时 `/`、`/tmp`、候选均剩余 `662638592` bytes，远端只读快照有22个旧 release、previous target 和 CMS/contact 健康状态。证据：[preflight.md](../output/release/xyy-20261002-04/luna/preflight.md)、[preflight-result.json](../output/release/xyy-20261002-04/luna/preflight-result.json)、[direct-deploy-preflight.log](../output/release/xyy-20261002-04/luna/direct-deploy-preflight.log)。

初次静态证据检查器因误判 Python `compile()` 返回值而保留 FAIL，修正后复测 PASS；候选和 helper 未变。另有一次固定发布 helper 的同模式 preflight 调用，亦在 deploy preflight 分支提前退出、无外部写入；随后已按合同改用候选 `scripts/deploy.sh` 直接执行作为主证据。未触发 CI、未部署、未 push、未访问 CMS/DB、未提交真实询盘；完整 `verify:release` 和发布由 Sol 经 Nova Review 后执行。

### XYY-20261002-04 — 发布 E2E 失败诊断 r1

Task ID：`XYY-20261002-04`；Result：**FAIL（release gate；导航资源错误，非页面断言结果）**。

发布 wrapper 尚未进入 SSH/部署时，两个 Chromium 用例在 `page.goto(waitUntil=load)` 失败：`tests/e2e/responsive.spec.ts:19` 在 768×900 导航 `/cases` 报 `net::ERR_INSUFFICIENT_RESOURCES`，未到 scrollWidth 断言；`tests/e2e/english-acceptance-routes.spec.ts:189` 在 `/en/contact` 报同错，未到 H1 range 几何断言。responsive trace 显示同一 `/cases` 曾返回 HTTP 200，随后失败 document 为 status `-1`/`x-unknown`；两个失败都发生在同一长 suite 多次导航之后。deploy.log 未见应用异常、ENOSPC 或 route-level HTTP 错误。

分类为**疑似 Chromium/Playwright 或本地 4510 服务累积资源状态阻塞，具体耗尽资源未证实**；不能据此判为页面 overflow/H1 实现缺陷，也不能仅凭错误码断言 FD、内存、共享内存或磁盘原因。原始两个失败目录已复制至 [release-failure-r1](../output/release/xyy-20261002-04/luna/release-failure-r1/)，保留 error-context、trace.zip 与 hashes；结构化诊断：[failure-diagnosis-r1.json](../output/release/xyy-20261002-04/luna/failure-diagnosis-r1.json)，报告：[failure-diagnosis-r1.md](../output/release/xyy-20261002-04/luna/failure-diagnosis-r1.md)。

最小后续验证：当前 suite 结束并释放 4510/4511 后，各失败用例分别以 fresh Playwright 进程、fresh permitted port、单 worker、retries=0 隔离运行并保留请求/响应及服务日志；可附 `DEBUG=pw:browser` 与一次性子进程 `/proc/<pid>/limits`/FD 采样验证 EMFILE/ENFILE/resource-pipe 假设，但不预先断言根因。隔离通过支持累积 runner/server 状态，复现才进入路由资源诊断。R1 当时未重跑、未改测试/源码/helper、未启动额外服务或部署。

### XYY-20261002-04 — 发布 E2E 四用例隔离资源复测

Task ID：`XYY-20261002-04`；Result：**PASS（四项定向隔离复测；R1 发布门禁仍 FAIL）**。

R1 wrapper 已 exit1（223 passed/4 failed/9 skip），未进入 SSH/部署；四个失败目录均已复制并保留 `error-context.md`/`trace.zip`。在 4510/4511 释放后，按 Sol 授权仅运行四个精准 selector，各自 fresh Playwright 进程与端口、`workers=1`、`retries=0`、原断言/超时不变：`responsive.spec.ts:19`（4520）、`english-acceptance-routes.spec.ts:189`（4521）、`language-suggestion-behavior.spec.ts:47`（4522）、`service-pages.spec.ts:4`（4523），全部 exit 0 且各 `1 passed`。

每 0.5 秒循环采集 runner 后代的 `/proc/<pid>/comm`、FD 数和 `Max open files`；有效采样中观察到上限均为 `65536/65536`，四例 FD 峰值分别为 92、91、64、64；进程退出瞬间不可读项明确记录为 `null`。四份 `DEBUG=pw:browser` 日志没有 `ERR_INSUFFICIENT_RESOURCES`、EMFILE、ENFILE、ENOMEM 或 ENOSPC；仅见既有 headless VAAPI/只读 PulseAudio 警告。该结果支持长 suite 累积 runner/server 状态的工作分类，但未证明 R1 精确耗尽资源，也不把完整 release gate 改为 PASS。

原始证据与结构化结果：[isolated-resource-retest-result.json](../output/release/xyy-20261002-04/luna/isolated-resource-retest-result.json)、[isolated-resource-retest](../output/release/xyy-20261002-04/luna/isolated-resource-retest/)、[failure-diagnosis-r1.md](../output/release/xyy-20261002-04/luna/failure-diagnosis-r1.md)、[failure-diagnosis-r1.json](../output/release/xyy-20261002-04/luna/failure-diagnosis-r1.json)。未修改业务、仓库测试、helper 或环境配置，未部署、未 push、未触发 CI。

### XYY-20261002-04 — 上线后只读 QA 预备

Task ID：`XYY-20261002-04`；Result：**READY（未执行）**。

仅读取既有 XYY-20261002-02 线上 CLI 流程与本任务合同，准备 [postdeploy-readonly-qa.mjs](../output/release/xyy-20261002-04/luna/postdeploy-readonly-qa.mjs) 和 [postdeploy-readonly-qa.md](../output/release/xyy-20261002-04/luna/postdeploy-readonly-qa.md)。脚本待 Sol 明确放行后才执行：先 GET `/version`、`/healthz` 核对候选 SHA `ab82cbdafb3923e4d62041b801d700f360ccdf20`、releaseId、CMS/contactStorage 双依赖，再以 Chromium 390×844/1440×900检查跨境 hero 联系入口、中文/英文 SSR 服务预选、客户实际改选、语言切换来源保留、横溢与 pageerror，并输出四张联系页截图。脚本不点击提交、不发送真实表单、不写 CMS/DB/统计；任何 `/api/contact` 请求均记录。

本阶段未启动浏览器、测试、服务或远端请求；仅 `node --check` 与 `git diff --check` 通过，未改变业务/测试/helper。

### XYY-20261002-04 — staging 上线后独立只读 QA

Task ID：`XYY-20261002-04`；Result：**PASS（线上只读 QA）**。

Sol 已确认部署 R2 exit0；线上 GET `/version` 严格匹配 `gitSha=ab82cbdafb3923e4d62041b801d700f360ccdf20`、`environment=staging`、`releaseId=20261002T032358Z-ab82cbd`；`/healthz` HTTP 200，顶层 `status=ok` 且嵌套 `dependencies.cmsContent=ok`、`dependencies.contactStorage=ok`。Chromium `390×844` 与 `1440×900` 均通过跨境 hero 联系入口、鞋服来源中英文 SSR `cloud-warehouse` 预选、客户实际改选 `other`、语言切换来源保留、服务页/联系页无横溢、pageErrors=0、统计请求=0、联系请求=0。context 全局阻止并记录非 GET/HEAD 请求，本轮 blocked=0，`actualContactWrites=0` 来自观察记录；未点击提交。

四张中英文双宽联系页截图已亲读：桌面字段、下拉框、同意框和提交按钮可读；移动当前视口字段和下拉框可读，390 中文截图底部同意条款被截断，提交按钮位于视口下方，因此未声称移动截图完整展示同意框/按钮；固定 Header 未覆盖当前表单。随后中文来源独立补测实际量取联系页几何：390 为 `390/390/390`、1440 为 `1440/1440/1440`（scrollWidth/bodyScrollWidth/viewportWidth），pageErrors、统计与联系请求均为0。证据：[postdeploy.md](../output/release/xyy-20261002-04/luna/postdeploy.md)、[postdeploy-live-result.json](../output/release/xyy-20261002-04/luna/postdeploy-live/postdeploy-live-result.json)、[postdeploy-zh-geometry-result.json](../output/release/xyy-20261002-04/luna/postdeploy-live/postdeploy-zh-geometry-result.json)、[postdeploy-live](../output/release/xyy-20261002-04/luna/postdeploy-live/)。剩余风险限 staging、Chromium 模拟视口与只读/拦截流，未覆盖真机及其他浏览器；未写 CMS/DB/真实询盘。

### XYY-20261002-06 — 咨询体验二期独立 QA（首轮）

Task ID：`XYY-20261002-06`；Result：**FAIL**。

Expected：服务选择器新控件「重新选择」在 360/390/768/1440 下均应提供至少 `44×44px` 触达区域，并在测试文件调整后通过 `npm run verify`。

Actual：独立 Chromium session `21085` 在 `/contact?need=returns-inspection&region=any#contact-form`、390px、reduced-motion 下量到 `.service-finder__reset` 高度 `21px`，断言 `resetHeight >= 44` 失败；Sol 独立截图亦显示该文字链接为小型 inline target。Likely affected area 为 `src/styles/service-finder.css` 的 `.service-finder__reset`。Severity：Medium。Luna 未修改实现。

Reproduction：

```text
PLAYWRIGHT_PORT=4524 npm_config_offline=true npx playwright test tests/e2e/consultation-service-finder.spec.ts --project=chromium --workers=1 --timeout=60000 --grep geometry --reporter=line
```

Evidence：unit session `47902` 为 3 files/16 tests PASS；新增 finder E2E 在加入 reset 断言前 session `85356` 为 7/7 PASS；reset 几何 FAIL 为 session `21085`；当前 `npm run check:maintainability` PASS（新 spec 220 行、英文案例 219 行）。首轮 `npm run verify` session `38683` 在维护性阶段因当时快照中测试文件 221 行退出，Terra 修复实现后需重跑完整 verify。截图及结构化报告见 [qa-result.md](../output/iteration/xyy-20261002-06/luna/qa-result.md)、[qa-result.json](../output/iteration/xyy-20261002-06/luna/qa-result.json)、[finder-result-390-crosscheck.png](../output/playwright/xyy-20261002-06/luna/finder-result-390-crosscheck.png)。

Scope 限制：未写 CMS、数据库、生产环境或真实询盘，未部署；WebKit/Lighthouse 尚未执行，本轮不声称 Safari/微信真机或性能 PASS。等待 Terra 按同 ID 修复后，Luna 只复测 reset 触达、native GET 及受影响回归。

### XYY-20261002-06 — R2 独立复测

Task ID：`XYY-20261002-06`；Result：**FAIL**。

R2 显式 offline `npm run verify` session `23454` 已 PASS：typecheck 581 files/0 diagnostics、91 Vitest files/592 tests、lint、maintainability、assets 和 Astro build 均通过，完整日志为 [verify-r2.log](../output/iteration/xyy-20261002-06/luna/verify-r2.log)。Terra 修复后的联系页 reset 控件在 R2 build 4535 的 390×844 Chromium 实测为 `80×44px`，focus outline 为 `solid`，该项通过（session `68788`）。

新增发现：产品页 finder 入口未满足统一 44px 触达。R2 build 4535 Chromium 实测 `/product` 360/390 均为 `119×25.1875px`，`/en/services` 390 为 `290.96875×25.1875px`；英文 360 因换行为 `264×50.375px`，各宽度不一致。Result：FAIL；Likely affected area 为 `src/components/product/ProductVideoSequence.astro` / `src/styles/product/video-sequence*.css`，Severity：Medium。复现命令、session `50333`、截图和结构化报告见 [qa-result-r2.md](../output/iteration/xyy-20261002-06/luna/qa-result-r2.md)、[qa-result-r2.json](../output/iteration/xyy-20261002-06/luna/qa-result-r2.json)、[product-zh-finder-r2.png](../output/playwright/xyy-20261002-06/luna/product-zh-finder-r2.png)、[product-en-finder-r2.png](../output/playwright/xyy-20261002-06/luna/product-en-finder-r2.png)。

WebKit、移动 Lighthouse 和最终构建回归暂停至该实现缺陷修复；未写 CMS/DB/生产或真实询盘，未部署。R1 reset FAIL 报告与证据保持不变。

### XYY-20261002-06 — R3 最终独立复测

Task ID：`XYY-20261002-06`；Result：**PASS**。

Terra R3 产品 finder 触达修复后，最终 offline `npm run verify` session `34640` exit 0：typecheck 581 files/0 diagnostics、lint、maintainability（finder spec 工具计220行）、assets 68 references/103 deployment assets、Vitest 91 files/592 tests、Astro build 均通过。完整日志见 [verify-r3-final.log](../output/iteration/xyy-20261002-06/luna/verify-r3-final.log)。最终4536 build 的 Chromium 相关回归 session `64168` 为 34/34 PASS，覆盖 finder 15映射、冲突/重复/恶意参数、双语案例、普通 contact 无案例查询上下文、模板保留/不重复/1200边界、mock 失败重试、双语首页/产品实际点击、四宽几何与既有 conversion/case/CMS fallback；R1 56000 的两个失败本轮未复现。no-JS 用普通 Playwright `locator.click()`（非 evaluate/force）session `56658` 为 1/1 PASS。

最终 build 的产品 finder 在 `/product` 360/390/768/1440 分别为 `119×44`；`/en/services` 分别为 `264×50.375`、`290.96875×44`、`297×44`、`297×44`。contact reset 中文/英文390px分别为 `80×44`、`110.40625×44`，均有 solid focus outline。Linux WebKit MiniBrowser 通过 `xvfb-run` session `64440` exit 0，完成中英结果、reset click 和英文产品入口；直接 headless GTK 首次因无 display 失败，xvfb 后通过，未声称 Safari/微信真机。四页 mobile LHCI 显式配置 session `40402` exit 0（390×844、numberOfRuns=1、offline）；分数与资源、截图亲读和限制见 [qa-result-r3.md](../output/iteration/xyy-20261002-06/luna/qa-result-r3.md) 与 [qa-result-r3.json](../output/iteration/xyy-20261002-06/luna/qa-result-r3.json)。

LHCI 是本机单次实验室基线：home/product/contact/en-contact Performance 为 `0.89/0.83/0.93/0.97`，SEO 均为 `0.69` warning；未将其表述为真实用户数据或加速。未写 CMS/DB/生产、未部署、未提交真实询盘。R1/R2 FAIL 报告和原始证据保持不变。

### XYY-20261002-06 — R4 reduced-motion 最终独立复测

Task ID：`XYY-20261002-06`；Result：**PASS**。

针对 Nova 指出的唯一缺口，Terra R4 将真正 `.service-finder__summary-icon` 的 reduced-motion transition 设为 `none`。最终 offline `npm run verify` session `32795` exit 0：typecheck 581/0、lint、maintainability（finder spec 工具计220行）、assets、Vitest 91 files/592 tests、Astro build 全部通过。最终4537 build 的四宽 geometry E2E session `93527` 为 1/1 PASS。独立 Chromium motion probe session `79297` 实测普通模式 `0.16s`、reduce `0s`，鼠标打开和键盘 Enter 关闭均成功；WebKit MiniBrowser+xvfb session `1026` 得到相同结果。证据与原始日志见 [qa-result-r4.md](../output/iteration/xyy-20261002-06/luna/qa-result-r4.md)、[qa-result-r4.json](../output/iteration/xyy-20261002-06/luna/qa-result-r4.json)。

R3 的 34/34 Chromium、双语入口、finder 映射/参数防护、模板边界/mock 重试、WebKit关键流程、mobile LHCI 和截图证据因 R4 仅改变 summary icon motion CSS 而复用；R1/R2 FAIL 和 R3 PASS 原始证据保持不变。未写 CMS/DB/生产、未部署、未提交真实询盘。WebKit 限制为 Linux MiniBrowser+xvfb，不代表 Safari/微信真机。

### XYY-20261002-07 — 第一阶段候选与发布工具独立预检

Task ID：`XYY-20261002-07`；Result：**PASS（待候选提交）**。

隔离候选 `/tmp/xyy-20261002-02-website` HEAD 与基线均为 `ab82cbd`，预期/实际冻结变更均22项，集合与SHA全部匹配；候选保持合同要求的预期 dirty22，未将未提交状态误判为阻塞。候选 offline `npm run verify` session `9208` exit 0：578 typecheck files/0 diagnostics、91 Vitest files/592 tests、assets/build通过。`npm run format:check` 与新增 `lighthouserc.mobile.cjs` Prettier 检查均 exit 0。

四 helper 独立 `bash -n`/`py_compile`、Task04 remote helper byte-cmp、固定目标/22项/512MiB/4510-4511/RELEASE_KEEP/verify gate/CAS/保护守卫静态核对均通过。临时 fake-runner 以 success 1 + SHA/dirty/freeze/protected/index/GitHub/live身份失败7场景验证：成功仅更新临时 refs，失败均 exit1 且无 refs/index 副作用；未触达真实 GitHub、staging 或主工作区 refs。证据见 [phase1-result.md](../output/release/xyy-20261002-07/luna/phase1-result.md)、[phase1-result.json](../output/release/xyy-20261002-07/luna/phase1-result.json)。

本阶段未运行完整 `verify:release`、部署 wrapper、服务器、真实表单/CMS/DB、push、CI 或本地同步；等待 Sol 在候选创建隔离 commit 并生成 `expected-website-commit.txt` 后进入第二阶段只读 preflight。

### XYY-20261002-07 — 第二阶段候选提交只读 preflight

Task ID：`XYY-20261002-07`；Result：**PASS**。

Sol 已创建隔离候选提交 `dd2f07ab8685aa0d73e50c8b81eff66cc941d5ab`（tree `0620bc1ae6c270ad3cd3ad9a37bdd7124becf315`）。提交后核对确认候选 clean、22项冻结集合/SHA无漂移；主工作区 HEAD/origin仍基线 `ab82cbd`、index为空，1399项保护内容无漂移，4510/4511空闲。候选实际执行 `DEPLOY_PREFLIGHT_ONLY=true DEPLOY_ENVIRONMENT=staging bash scripts/deploy.sh`，exit 0，生成 release `20261002T081357Z-dd2f07a` 并输出 `deployment preflight ok`。

该命令在 preflight 分支结束，未运行 `verify:release`、SSH、rsync、远端写入、push、CI 或真实 sync；候选和主工作区状态保持不变。详见 [phase2-result.md](../output/release/xyy-20261002-07/luna/phase2-result.md)、[phase2-result.json](../output/release/xyy-20261002-07/luna/phase2-result.json)。Fake-runner success 的临时 refs 更新与失败场景 `noRefOrIndexSideEffect` 语义已在证据中明确。

### XYY-20261002-07 — 发布门禁失败只读诊断

Task ID：`XYY-20261002-07`；Result：**FAIL（测试定位器缺陷；完整 wrapper 日志尚未最终汇总）**。

完整 `verify:release` wrapper session `95449` 当前日志记录 Chromium/mobile 各两项英文 contact 失败，均发生于 `tests/e2e/english-acceptance-contact.spec.ts` 共享 helper 第31行：宽松 `getByLabel('Your requirements')` 严格模式同时匹配 finder region 的 accessible name “Find a service for your requirements”和真实 textarea “Your requirements”。页面 DOM 源和 Playwright error-context 均确认实际 textarea 存在；失败发生在填写字段阶段，未到提交/API/业务断言。因此归类为**测试缺陷**，不是实现故障或环境阻塞；最小修正为测试中使用 exact role/name locator。

deploy.log 尚无最终汇总或 wrapper exit 证据；Sol 提供的中间节点为 `179 passed / 4 failed / 6 skipped`、已到 #189，日志随后仍继续追加，因此不把该中间计数改写为完整门禁结论。原始 trace/截图保留，Luna 复制的最小诊断 artifacts 和报告见 [deploy-failure-diagnosis.md](../output/release/xyy-20261002-07/luna/deploy-failure-diagnosis.md)、[deploy-failure-diagnosis.json](../output/release/xyy-20261002-07/luna/deploy-failure-diagnosis.json)、[english-contact-failure](../output/release/xyy-20261002-07/luna/english-contact-failure/)。Luna 未启动/停止测试或服务，未修改实现、测试、候选、Git、服务器、CMS/DB或外部系统；等待 Sol 重新派发修正后的独立复测。

### XYY-20261002-07 — R2 独立复测

Task ID：`XYY-20261002-07`；Result：**FAIL**。

候选 `/tmp/xyy-20261002-02-website` HEAD `dd2f07ab8685aa0d73e50c8b81eff66cc941d5ab`，预检 dirty 仅 R2 测试文件；测试 hash `495e3ff0b040f9f12674c2884e4c655a65dbb11f0da2e62286674439fb28d87a`，R2 清单 23 项且原 22 项 hash 不变。独立 `npm run verify` session `50381` exit0（578 类型文件零诊断、91 Vitest 文件/592 tests、lint/维护性/assets/build通过）；`npm run format:check` session `50265` exit0。两份实际日志与 hash 见 [r2-result.md](../output/release/xyy-20261002-07/luna/r2-result.md)。

R2 完整 spec 既有日志记录 Chromium/mobile 各两例失败（共4失败），均在 `getByLabel('Your requirements', { exact: true })` 等待超时。收到 Sol 指示后未重复完整失败版本；此前已启动的独立尝试 session `4643` 在 Chromium 两例复现后 exit130 停止，trace/error-context/截图见 [r2-independent](../output/release/xyy-20261002-07/luna/r2-independent/)，保留了新失败证据。trace 与 DOM 快照显示 label 文本实际为 `Your requirements*`，星号 span 虽 `aria-hidden=true`；textbox accessible name 为 `Your requirements`。因此 exact `getByLabel` 无匹配，Likely affected area 是测试定位器，不是应用字段缺失；最小修正建议为五处 `getByRole('textbox', { name: 'Your requirements', exact: true })`。Severity：High（发布门禁阻塞）。

四 helper 静态 diff 仅为冻结数量 `22→23`，临时 count fixture exit0 验证23接受、22拒绝，复用 phase1 七项保护失败证据，未执行真实 sync。4510/4511 启动前后均无监听；未部署、push、CMS/DB或真实询盘写入。完整结构化报告：[r2-result.json](../output/release/xyy-20261002-07/luna/r2-result.json)。

### XYY-20261002-07 — R3 独立复测

Task ID：`XYY-20261002-07`；Result：**FAIL**。

Terra R3 的 requirements textbox role/name 修复通过实际 DOM 探针：session `67815` exit0，Chromium 1280×720 与 mobile 412×915 均唯一命中 `textarea#message`。完整英文 contact spec session `47854` exit1，4/4 用例均在既有全页 `button[type="submit"]` 处 strict-mode 失败；页面同时有 finder 的 `View service path` 和 contact form 的 `Submit enquiry`。有界按钮探针 session `69338` exit0，确认全页2个、`#contact-form`内1个。

提交前 `npm run verify` session `73828` exit0（578 类型文件零诊断、91 Vitest 文件/592 tests、lint/维护性/assets/build通过）；`npm run format:check` session `15711` exit0。R3 候选测试 hash 为 `6df02482da732dc77ffcf585d03838011e93377cc624e110c41906c5cadb30da`，23项 freeze 全部匹配，原22项保持。helper 继续复用既有证据，R1 副本严格 diff 仅 `22→23` 数量常量，未执行真实 sync。

该 FAIL 属测试 locator 缺陷，Likely affected area 为 `tests/e2e/english-acceptance-contact.spec.ts` 五处 submit 定位；Severity：High。R3 结构化结果和实际日志见 [r3-result.md](../output/release/xyy-20261002-07/luna/r3-result.md)、[r3-result.json](../output/release/xyy-20261002-07/luna/r3-result.json)、[r3-independent](../output/release/xyy-20261002-07/luna/r3-independent/)。未修改应用、测试、候选、refs、helper，未部署、push、CMS/DB或真实询盘写入；4510/4511 已释放。Playwright CLI wrapper 因 `@playwright/cli` 未缓存且默认 npm cache 只读而受阻，DOM 探针使用候选已有 Playwright 与缓存 Chromium，完整 spec 使用既有 runner。

### XYY-20261002-07 — R4 最终定位补全独立复测

Task ID：`XYY-20261002-07`；Result：**FAIL**。

Terra R4 同时加入精确 requirements textbox 与 `#contact-form` submit scope。完整英文 contact spec session `46692` exit1：Chromium 两例、mobile invalid-fields 通过，mobile `localizes contact submission states` 失败，累计串行 response cases 超过原 30s test timeout；失败快照中 `#form-result` 为空、按钮仍为 `Submitting…`。fresh mobile 单用例诊断 session `36341` exit1 在原 30s/worker1/retry0 下稳定复现。trace 显示多轮 fill/check/click 和 mock response 已完成，`success:false` response 约在 37.23s 返回，随后下一轮 checkbox 操作附近触发整体 test timeout；不是单个响应无返回的证据。

本次 `npm run verify` session `85674` exit1：typecheck 578/0、lint通过，维护性检查因测试文件 221 行超过 220 行预算停止；`npm run format:check` session `2215` exit0。R4 23 项 freeze 全匹配、原22项保持；helper 仅复用 R1 的 `22→23` 严格 diff与复杂失败保护证据，未执行真实 sync。完整证据：[r4-result.md](../output/release/xyy-20261002-07/luna/r4-result.md)、[r4-result.json](../output/release/xyy-20261002-07/luna/r4-result.json)、[r4-independent](../output/release/xyy-20261002-07/luna/r4-independent/)。

Likely affected area 为测试结构与 maintainability budget：建议保持原所有 mock、断言和 30s timeout，将 busy/success 与 14 个 response cases 拆为独立 test，或每个 response case 使用 fresh page；不得上调 timeout、删除场景或隐藏失败。Severity：High。所有 Luna 进程已退出，4510/4511 已释放；未修改应用、测试、候选、refs、helper，未部署、push、CMS/DB或真实询盘写入。

### XYY-20261002-07 — R5 最终拆分场景独立复测

Task ID：`XYY-20261002-07`；Result：**PASS**。

候选 `/tmp/xyy-20261002-02-website` HEAD `dd2f07ab8685aa0d73e50c8b81eff66cc941d5ab`，dirty 仅 `tests/e2e/english-acceptance-contact.spec.ts`，R5 测试 SHA 为 `c5313c6f3be263bea6419a9bf673a5c88d01407c72291386c4b417f594319ec6`。完整英文 contact spec session `53032` exit0，Chromium/mobile 共 **32 passed**（各16，覆盖 busy、初次成功、14 个原 response modes、invalid-fields）；原 30 秒 timeout、worker1、retries0、mock 与断言保持。R4 的 mobile 累计超时在本轮 fresh-page 场景拆分后关闭。

提交前 `npm run verify` session `1168` exit0：578 typecheck files/0 diagnostics、lint、747-file maintainability、assets、91 Vitest files/592 tests、Astro build 全部通过；`npm run format:check` session `15558` exit0。日志和 SHA 见 [r5-result.md](../output/release/xyy-20261002-07/luna/r5-result.md)、[r5-result.json](../output/release/xyy-20261002-07/luna/r5-result.json) 及 [r5-independent](../output/release/xyy-20261002-07/luna/r5-independent/)。

R5 freeze 共23项，原22项 hash 不变；两 helper 与 R1 严格 diff 仅冻结数量 `22→23`，保护基线复用 1398 项，既有 23 成功/22 拒绝和7项保护失败证据复用，未执行真实 sync 或新 fixture。4510/4511 与本轮进程均已释放；未修改应用、测试、候选、refs、helper，未部署、push、CMS/DB或真实询盘写入。R1–R4 失败 trace 和报告保留。

### XYY-20261002-07 — R5 提交后只读 preflight

Task ID：`XYY-20261002-07`；Result：**PASS**。候选已提交 HEAD `5beb6a22b846e779ffa03b636d5e9cf4b8241ea5`、tree `6631ca008438a40b0a1b86861759039f40072a72`，clean；R5 freeze 23 项、原22项和测试 hash `c5313c6f...319ec6` 保持。主 root HEAD `ab82cbd...`、index clean、1398 保护基线保持；4510/4511 空闲，磁盘剩余559198208 bytes，高于512MiB。

仅执行 `DEPLOY_PREFLIGHT_ONLY=true DEPLOY_ENVIRONMENT=staging bash scripts/deploy.sh`，同步完成 exit0，manifest `20261002T092941Z-5beb6a2`，输出 `deployment preflight ok`。原始日志和结构化证据见 [r5-preflight.md](../output/release/xyy-20261002-07/luna/r5-preflight.md)、[r5-preflight.json](../output/release/xyy-20261002-07/luna/r5-preflight.json)。未运行 wrapper/verify/E2E、SSH、真实部署、push、sync、CMS/DB或真实询盘；端口与本轮进程已释放。

### XYY-20261002-07 — 发布后线上 QA 工具准备

Task ID：`XYY-20261002-07`；Result：**准备完成，未执行线上 QA**。已写入 [online-r5-core-qa.mjs](../output/release/xyy-20261002-07/luna/online-r5-core-qa.mjs) 与 [online-r5-core-qa-checklist.md](../output/release/xyy-20261002-07/luna/online-r5-core-qa-checklist.md)。脚本固定 `https://wz.tomatopia.top`、目标 SHA `5beb6a22b846e779ffa03b636d5e9cf4b8241ea5` 和 `staging`，首步 GET `/version` 不匹配即停止；随后只读 health/version 和浏览器 GET-only QA。

准备覆盖 zh/en × 390/1440：首页/产品 finder 入口、原生 GET 选择→结果→咨询预选、运行时从公开 `/en/cases` 详情链接选择当前双语案例并沿实际 CTA/语言链接验证语境、提纲保留/去重/1200 边界、Task06 可见点击目标 44px/移动 input-select-textarea 16px/无横溢，以及错误与写请求计数。aria-hidden/隐藏 honeypot 不计入输入量测；视频 media 的 `net::ERR_ABORTED` 单独保留，其他实质 requestfailed 仍失败。浏览器 route 会 abort 并记录所有非 GET/HEAD 请求，不提交表单。仅执行 `node --check`，exit0；未启动浏览器、服务或网络。线上运行命令和四张截图输出路径见清单。

### XYY-20261002-07 — R6 发布门禁环境失败诊断

Task ID：`XYY-20261002-07`；Result：**FAIL（环境/runner 阻塞，根因未证实）**。

完整 wrapper session `8058` exit1，E2E 最终 `267 passed / 2 failed / 9 skipped`，总278；未进入 formal、最终 build 或 SSH/deploy。Chromium 用例此前布局断言已完成，最后截图循环在 `language-suggestion-layout.spec.ts:126` 导航 `/contact` 报 `net::ERR_INSUFFICIENT_RESOURCES`，document status `-1`/`x-unknown`；mobile 在 no-JS 后续断言之前，`language-suggestion-behavior.spec.ts:209` 的 `/about` 导航报 `Page crashed`。失败 screenshot、error-context、trace 已分别保存于 [r6-environment/original](../output/release/xyy-20261002-07/luna/r6-environment/original/) 与 [r6-environment/second](../output/release/xyy-20261002-07/luna/r6-environment/second/)。

归类为 Chromium/Playwright 长 suite 或本地 4510 server 累积资源状态；当前磁盘采样 `482648064` bytes、wrapper 后 `467144704` bytes，均低于512MiB guard，但没有证据证明具体耗尽 FD、内存、共享内存、磁盘或连接资源。Task04 同类失败的 fresh-process 四项复核均通过，FD 峰值92/91/64/64、Max open files 65536/65536且无 EMFILE/ENFILE/ENOMEM/ENOSPC marker；该历史证据仅支持工作假设，不证明本轮根因。完整诊断：[r6-result.md](../output/release/xyy-20261002-07/luna/r6-environment/r6-result.md)、[r6-result.json](../output/release/xyy-20261002-07/luna/r6-environment/r6-result.json)。

空间恢复后，按授权各执行了一次原 timeout、worker1、retries0、fresh process/4520与4521、`DEBUG=pw:browser` 的精准 selector 单例：Chromium session `36254` exit0/1 passed（16.9s），mobile session `44759` exit0/1 passed（15.0s）。采样 Max open files 均 `65536/65536`；Chromium FD/RSS 峰值74/429108KiB，mobile 64/267852KiB；端口已释放，候选保持 clean。证据见 [r6-environment/isolated](../output/release/xyy-20261002-07/luna/r6-environment/isolated/) 与更新后的 [r6-result.md](../output/release/xyy-20261002-07/luna/r6-environment/r6-result.md)。该单例 PASS 只说明 fresh process 下未复现，full wrapper 的 267/2/9 FAIL 仍保留，不能宣称完整门禁 PASS；未改实现/测试/配置/ulimit、未清理历史证据、未部署或线上 QA。

### XYY-20261002-07 — R6 observer runner 纯 stub 验证

Task ID：`XYY-20261002-07`；Result：**PASS（隔离 stub）**。

最终 runner `run-observed-release-r6.py` SHA-256 为 `4c350ab9467200de803694d56236eda0716ea1449ee4fa3c001cc8aff393976a`，测试前后不变。Luna 在独立 child 进程通过 `importlib` 载入 runner，并仅在测试内把固定路径、wrapper hash 和采样间隔替换到本地 fixture；真实 wrapper、浏览器、服务、网络和发布路径均未执行。`test_observer_stub.py` 语法检查 exit0，stub harness exit0，10/10 场景通过：exit0/exit17 传播、采样 OSError 仍等待 END 且标记、已有 LOG/RESOURCES/RESULT 拒绝且 stub 不执行、wrapper hash mismatch 拒绝、PermissionError/ValueError 采样错误可见、正常消失字段可为 null。

四 helper 当前 hash 全部匹配 `helpers-freeze.json`；R1 原22项 hash 未变，当前 release-files 为23项且唯一新增英文 contact spec；候选 clean。结构化证据与实际 fixture 见 [observer-test-report.md](../output/release/xyy-20261002-07/luna/r6-environment/observer-test/observer-test-report.md)、[observer-test-result.json](../output/release/xyy-20261002-07/luna/r6-environment/observer-test/observer-test-result.json)、[scope-check.json](../output/release/xyy-20261002-07/luna/r6-environment/observer-test/scope-check.json)。

### XYY-20261002-07 — 发布后线上 QA

Task ID：`XYY-20261002-07`；Result：**FAIL（资源 requestfailed；业务流程通过）**。

staging `/version` 精确命中 `5beb6a22b846e779ffa03b636d5e9cf4b8241ea5`、environment `staging`、release `20261002T102719Z-5beb6a2`；`/healthz` 及 CMS/contactStorage 依赖均为 ok。session `74878` 的线上脚本覆盖 zh/en × 390/1440：首页/产品入口、finder 原生 GET 选择、contact 预选/上下文、提纲保留/去重/1200 边界、公开案例动态选择和双语 CTA/语言链接；8 条入口流程完成，几何、横溢出、HTTP、console、pageerror 和非 GET/写请求均通过，四张截图已亲读。

结果因 59 个非 media `ERR_ABORTED` 失败而为 FAIL（image44、stylesheet8、font7）；另有 media4 个 `ERR_ABORTED` 单独记录。首轮结果、截图和完整请求事件见 [online-r5-result.md](../output/release/xyy-20261002-07/luna/online-r5-result.md)、[online-r5/result.json](../output/release/xyy-20261002-07/luna/online-r5/result.json)、[online-r5/screenshots](../output/release/xyy-20261002-07/luna/online-r5/screenshots/)。未提交真实询盘，未写 CMS/DB/统计；WebKit、Safari/微信真机和真实接收端未验证。当前不把资源取消归因成业务实现缺陷，等待 Sol/Nova 对 stylesheet/image/font 导航取消阈值作发布判断。部署 wrapper 自身真实 exit0，592 unit、269 E2E、9 skip、4 formal 通过；R6 资源观测为512样本，最小磁盘51331072 bytes、最小 MemAvailable2231896KiB、browser FD峰值135，并有9条 `proc_snapshot:PermissionError`，属于观测缺口，不能将部署写成FAIL或声称资源采样无异常。

R1 原始线上证据已复制到 [online-r5/r1](../output/release/xyy-20261002-07/luna/online-r5/r1/)，脚本 SHA `4d048fe0...474b4ca`。R1 没有记录 request 时间、导航 stage 或 current URL，只能确认59个非 media `GET net::ERR_ABORTED`（image44、stylesheet8、font7）与快速切页/入口流程相邻，不能伪造精确步骤。拟议并获准执行的最小测试时序调整为：按现有20秒上限等待 `load`、`document.fonts.ready` 和当前非 media 请求清空；在每次文档导航、入口点击后及滚动触发懒加载后调用；超时明确失败并记录 stage/current URL；继续保留所有实质资源失败，仅 media `ERR_ABORTED` 单列。

Sol 已批准并执行一次 R2：修正版脚本 `node --check` exit0，SHA `60bbdfd4502fcaedb044fde61661d5de28576ce7bd7c0d69e7b7938003a4ef8b`；session `67168` exit1。R2 将非 media 失败从59降至10，剩余全为首页/英文首页 `after lazy-load scroll` 阶段的 image `GET net::ERR_ABORTED`（当前 URL `/` 或 `/en`），media8 单列，stylesheet/font 已为0；HTTP、console、pageerror、非 GET/写请求为0，业务与几何断言仍完成。R2 四图与日志/JSON/脚本副本见 [online-r5/r2](../output/release/xyy-20261002-07/luna/online-r5/r2/)。未执行第三次线上复测，仍不宣称线上 QA PASS。

针对 R2 剩余 image abort，执行了一次有界四 flow 只读时间线诊断（zh/en ×390/1440），未重跑完整 QA。四次 contact 文档均 HTTP 200，观察到的8项 image `GET net::ERR_ABORTED` 全部位于点击开始→contact load/导航完成窗口内，stage 为 `click-start`、pageUrl 为首页；5个实际公共 PNG 各一次 GET 均200 `image/png`，`Image.decode` 与 natural size 全通过。该证据支持这8项为离页取消，但不能把R2全部10项都证明为同因。

诊断的表单补充步骤因 harness 未先执行 finder 选项→结果链路而在20秒 locator timeout，未生成 form rect/表单截图；按每 flow 一次约束不再重试。完整时间线、截图、局限和结构化结果见 [cancellation-diagnostic/result.md](../output/release/xyy-20261002-07/luna/online-r5/cancellation-diagnostic/result.md) 与 [cancellation-diagnostic/result.json](../output/release/xyy-20261002-07/luna/online-r5/cancellation-diagnostic/result.json)。R1/R2 自动 FAIL 历史保留，等待 Nova 对有界资源证据和未完成表单证据作最终判断。

Sol 随后授权一次 R3 完整线上 QA，仅修正测试分类：所有原始 failed requests 保留；只有5个已独立200/PNG/decode资源在正在离开的首页 `/`/`/en`、GET image、ERR_ABORTED 且位于入口点击→contact 主文档200/load成功窗口内时，才计入 `navigationImageCancellations`，其他资源失败仍 FAIL。R3 session `32529` exit0，脚本 SHA `42acf04a...05893396`；10条历史 image abort 全部满足条件并单列，substantive failed requests、HTTP、console、pageerror、非 GET/write-like 均为0。四个 `#contact-form` rect 顶部约176px，四张中英390/1440表单截图已亲读。R3 结果与脚本副本见 [r3-result.md](../output/release/xyy-20261002-07/luna/online-r5/r3-result.md) 和 [online-r5/r3](../output/release/xyy-20261002-07/luna/online-r5/r3/)。R1/R2 自动 FAIL 历史保留；仍未发 POST、写 CMS/DB/统计或验证真机 Safari/微信。

### XYY-20261002-08 — 独立安全 QA

Task ID：`XYY-20261002-08`；Result：**PASS**。

Tests performed：隔离环境 `DIRECTUS_URL/PUBLIC_DIRECTUS_URL=http://127.0.0.1:1`、合成凭据、`PUBLIC_SITE_URL=http://127.0.0.1:4548` 下，定向安全单测 `npx vitest run tests/unit/contact-http-security.test.ts tests/unit/contact-content-type.test.ts tests/unit/directus-assets-security.test.ts tests/unit/contact-rate-limit-security.test.ts tests/unit/contact-storage-privacy.test.ts` 为 **5 files / 28 tests passed，exit 0**。同环境 `npm run verify` 为 **586 type files 0 errors/warnings/hints、lint/maintainability/assets PASS、96 files / 620 Vitest passed、Astro build complete，exit 0**；构建日志中仅见预期的本地不可达 CMS fallback。

回归：复用已构建本地服务 4548，`contracts.spec.ts` contact 用例 Chromium/mobile **2/2 passed，exit 0**；`conversion-contact.spec.ts` 成功/失败用例 Chromium/mobile **4/4 passed，exit 0**；`english-acceptance-contact.spec.ts` 完整 Chromium/mobile **32/32 passed，exit 0**。证据日志位于 [luna evidence](../output/security/xyy-20261002-08/luna/)。

资源验证使用合成 Directus + 实际 `/api/cms-assets/:id` 路由：Chromium **2/2 passed，exit 0**，证明 HTML/SVG inline script 未执行、PNG/SVG 正常显示、PDF 200/inline/有效字节、206 Range 与 304 ETag 策略及 `sandbox; default-src 'none'`、`nosniff` 保留。`xvfb-run` headed Chromium 对本地有效 PDF 做上游基线与路由对照，**1/1 passed，exit 0**；两张截图均显示内置 PDF viewer 8 页缩略图和内容，frames 均为3，下载/查看行为未因资源策略改变。合成验证工具与截图见 `output/security/xyy-20261002-08/luna/`。

Remaining risks：只验证本地合成上游与本地构建，未访问真实 CMS、数据库、询盘接收端、生产环境或部署；未覆盖真机 Safari/微信及跨进程限流。测试期间创建的 4548/4549/4550/4551 服务和浏览器均已停止。任务结束检查时原有 4524 预览不可达；Luna 未启动、修改或停止该端口。

### XYY-20261003-02 — Luna 独立安全 QA

Task ID：`XYY-20261003-02`；Result：**PASS（本地验证完成）**。

Tests performed：隔离 `npm run verify` exit 0：586 类型文件 0 diagnostics、lint/维护性/资产检查、96 个 Vitest 文件/620 tests、Astro build 全部通过；环境变量将 Directus/Xiansuo 指向不可达 `127.0.0.1:9`，使用合成 token。`npm audit --omit=dev` exit 1，命中 `http-cache-semantics` GHSA-ch52-4w7c-c8xp（报告3 high、无修复版本）；完整 `npm audit` 的 advisory bulk endpoint 原始失败 `ECONNRESET` 保留，Sol 已用独立成功的全量 audit 结果解除总体覆盖缺口。

定向安全测试 8 files/92 tests、CMS 语义测试 3 files/19 tests 均 PASS。新构建实际 Astro/Node HTTP 15 项 PASS：咨询跨站/媒体类型/Content-Length/分块上限/限流与 `X-Real-IP`，新闻鉴权/分块1MiB上限/越权字段/批量上限/本地 mock 发布，资源 UUID/CSP/Range/304。Chromium 390×844 与 1440×900 中英文联系页 PASS；失败提交保留输入、成功提交清空输入；中文/英文恶意新闻是本地 CMS mock 经真实 Node/Astro 路由渲染的合成文章，标题/摘要/富文本未执行 JSON/HTML/SVG 脚本。资源代理 HTML/SVG/PNG/PDF PASS，headed Chromium PDF viewer 截图可见8页缩略图与正文。两个本地构建审阅 HTML 文件返回 200，作为低危本地资料暴露候选单独记录，未修改。

Regression coverage：证据与命令日志位于 [output/security/xyy-20261003-02/luna/](../output/security/xyy-20261003-02/luna/)，主报告为 [report.md](../output/security/xyy-20261003-02/luna/report.md)，结构化结果为 [results.json](../output/security/xyy-20261003-02/luna/results.json)。R5 用修正后的 fixture 在同一窗口完成 HTTP/browser/headed PDF/static，三探针 exit 0，静态 GET exit 0；`dist/server/entry.mjs` SHA-256 为 `63363328b7d020fc612714ef8e5b5ddb607160fbdbcd80e941c2d5d9b00fa652`。本轮未修改应用、仓库测试、锁文件、配置或并行改动；4540–4543 自建服务均已停止。首次 fixture header 错误、早于修正 fixture 的浏览器启动证据缺口和一次将应用端口误作 Directus 的 verify 失败均保留原始日志，R5 启动日志已补齐 fixture/app PID 与 `Server started`。

Remaining risks：`fetchPublishedDirectusAsset` 本轮仅实测单次 6 秒慢上游与约 1 秒客户端断开，观察到客户端 abort 后 5028ms 才发送上游响应，未观察到响应前取消；未开展持续压力或更长时间测试，不能据此推断无限挂起或 DoS。本轮新闻 HTTP 仅记录最终 413，不声称提前停止读取；限流未覆盖多实例，未访问真实 CMS、数据库、询盘接收端、生产环境；浏览器限 Linux Chromium 模拟视口，未覆盖 Safari/微信/真实 CDN 代理。Playwright CLI wrapper 因 `@playwright/cli` 未缓存而阻塞，本轮使用缓存 Playwright Chromium 一次性脚本并保留截图证据。

同一 Task ID 补证：修正 fixture 的 `listening` 事件等待；R5 以命令 `timeout 90s script -q -e -c 'node output/security/xyy-20261003-02/luna/http-fixture.mjs' ...` 启动 4540 Astro、4541 Directus、4542 contact、4543 news mock，日志记录 `fixturePid=4`、`appPid=12`、`Server started`，当前构建 GET `/contact` 返回 200，随后已全部停止。慢资源探针使用有效发布 UUID、上游延迟 6 秒、客户端约 1 秒 abort，在 8 秒内观察到客户端 abort 后 5028ms 才发送上游响应，未观察到响应前取消；该结果仅描述本次有界行为，不推断 DoS。R5 HTTP/browser/headed PDF/static 证据分别见 `http-probe-r5.log`、`browser-probe-r5.log`、`pdf-headed-r5.log`、`static-review-r5.log`，均 exit 0。

Chromium 补测升级为 zh/en × 390/1440 的成功/失败共 8 个 mock 提交场景；失败均保留输入，成功均清空输入。中文/英文恶意新闻为本地 CMS mock 经真实 Node/Astro 路由渲染的合成文章，均断言 HTTP 200 和已知恶意标题存在；无隔离 HTML/SVG 对照 marker 均执行，资源代理 marker 均未执行。新构建后两个审阅 HTML 再次 GET 均 200。publication 旧 `pdf` 字符串协议白名单候选仍未独立复现，本轮不将其称为 XSS。

### XYY-20261003-02 — 用户要求的 F1/R1/F2/F3 同 ID 复现复核

Task ID：`XYY-20261003-02`；Result：**PASS（AC1–AC4 复现证据完整；此 PASS 表示验证任务完成，不表示业务实现无缺陷）**。

Tests performed：新建回环端口 4590/4591/4592，先执行 `node --check output/security/xyy-20261003-02/reproduction/luna/reproduce.mjs && node output/security/xyy-20261003-02/reproduction/luna/reproduce.mjs`，exit 0；该轮离线 `npm run build` exit 0，`dist/server/entry.mjs` SHA-256 为 `e4c83a3c15a493886f0175708bad25c1d262a8c6d06f9325f49a1d0ec2adf49e`。F1 记录无 token 401、声明 Content-Length 超限 413，以及分块发送 1,250,000 字节后暂停 1200ms（无响应），继续至总 2,097,152 字节并 EOF 后 413；咨询分块发送 9,045 字节且不 EOF 时约 19ms 提前 413。R1 直连固定 `X-Real-IP` 6 次为 `[503,503,503,503,503,429]`，轮换头为 6 次 503；本地模拟代理覆盖为固定测试地址后第 6 次 429。F2 两个中文编码 URL 均 200，标题、响应体和 `public`/`dist/client` SHA-256 一致，不存在路径 404。首轮 F3 过早清理的失败历史保存在 `reproduction/luna/attempt-1/`；修正后执行 `node --check ... && node ... --only-f3`，exit 0：客户端约 1 秒断开后，mock 上游在请求开始后 6000ms 发送、随后 `finish` 与 `close(writableFinished=true)`，直接 mock 取消对照约 1 秒 `close(writableFinished=false)`；两次命令和完整日志见 [reproduction/luna](../output/security/xyy-20261003-02/reproduction/luna/)。中间修正轮也原样保留在 `attempt-2/`。

Regression coverage：本轮仅覆盖本地真实 Node/Astro HTTP、合成 Directus、单个重写代理和静态构建资源；未重跑 620 项单测或浏览器矩阵。每请求单并发、请求体不超过 2 MiB、观测总时限有界；启动日志含 harness/app PID、`Server started` 和端口监听，最终 `ss -ltnp` 确认 4590–4592 均已释放。复现脚本、`results.json`、`report.md`、build/app/run 日志和失败历史均在 [reproduction/luna](../output/security/xyy-20261003-02/reproduction/luna/)。脚本默认写入该目录，重跑会更新顶层结果；历史轮需保留到新的 `attempt-*` 子目录后再执行。

Remaining risks：R1 只证明直连或一个本地模拟代理条件，不能推断生产 Nginx/真实入口；F1 只记录客户端发送字节、状态和时间，不测服务端内存或压力；F3 是一次 6 秒慢上游，未覆盖持续压力、更长超时、多实例或真实 CMS；F2 是当前本地构建暴露事实，未做生产探测。AC5 缓存库对照由 Sol 独立完成。

### XYY-20261003-03 — Luna 阶段一：候选冻结与完整 verify

Task ID：`XYY-20261003-03`；Result：**PASS（阶段一完成，尚未执行本任务 HTTP/浏览器复现）**。

Tests performed：先冻结 8 个候选实现/测试文件 SHA-256 至 [candidate-hashes.json](../output/security/xyy-20261003-03/luna/candidate-hashes.json)，随后以 `DIRECTUS_URL/PUBLIC_DIRECTUS_URL=http://127.0.0.1:1`、合成内容/写入/发布 Token、空 `XIANSUO_API_URL`/`XIANSUO_INGEST_TOKEN`、回环 `PUBLIC_SITE_URL`、`ENABLE_DOMAIN_REDIRECTS=false` 执行 `npm run verify`，exit 0。实际日志：[verify.log](../output/security/xyy-20261003-03/luna/verify.log)。本次日志显示 Astro typecheck 0 errors/0 warnings，资产检查 68 referenced / 103 deployment assets，Vitest 99 files / 629 tests passed，Astro server build complete（Server built in 4.35s）。未读取或打印真实 Secret，未启动新服务，4321/4524 保留。

Regression coverage：本阶段仅运行合同要求的全量本地 `verify`；未执行无关咨询矩阵、`verify:release`、HTTP/浏览器复现或外部写入。候选 hash 冻结后未修改任务候选文件；旧 Task02 证据和 Terra 首次完整性 FAIL 均保留。

Remaining risks：F1/F2/F3 合同 HTTP、归档/构建门禁、慢上游取消、PNG/SVG/Range/304、HTML/SVG 对照及 headed PDF 尚待后续阶段独立验证；本条不能替代这些验收证据。

### XYY-20261003-03 — Luna 阶段二/三 HTTP、门禁与浏览器复核

Task ID：`XYY-20261003-03`；Result：**PASS（本地合成环境验证完成）**。

Tests performed：复用阶段一新 dist，以回环 4610（Astro/Node）和 4611（Directus mock）、合成 token、无真实询盘配置执行 `node output/security/xyy-20261003-03/luna/http-phase2.mjs`，exit 0；脚本 `node --check` exit 0。F1：有效 JSON 1 MiB 返回 201，UTF-8 拆分通过；1 MiB+1、声明超限、无效 JSON、无 token 分别为 413/413/400/401。独立 raw TCP 发送恰好 1,250,000 字节的合法分块请求，不发送 EOF，在 8ms 收到 `HTTP/1.1 413 Payload Too Large`，`got413BeforeEof=true`；Node HTTP 观测同样在 `eofSent=false` 时 7ms 收到 413。F2：两个归档 HTML 的 SHA-256 分别为 `650c0c25ffccefa17c2b00a5666bb58b5a611962932e2c76d263deafb5be9235`、`4dafea2bbfedfaf435392e130993732142d012229025b8086bb098cdb3680818`；public/dist 均不存在，两个编码 URL 和缺失 URL 均 404；nested/case.html/htm 门禁 exit 1，普通 SVG/PDF 门禁和当前 CLI exit 0。F3：7 次 items 查询全部完成、峰值并发 7；并发取消发生在查询完成前，取消方没有发出上游 asset 请求，另一方最终 200；慢上游单请求在客户端约 1s abort 后 7ms 关闭且未 finish，中途 body abort 的 close 为 `writableFinished=false`，正常请求 finish/close 为 true。

浏览器命令 `xvfb-run -a node output/security/xyy-20261003-03/sol/browser-compat.mjs` exit 0。headed Chromium 直连 HTML/SVG 脚本对照与代理 sandbox/nosniff 阻断均通过；代理 PNG 为 1×1、SVG 为 16×16；Range 返回 206/10 bytes，条件请求返回 304；PDF 返回 200、inline、1,525,777 bytes，SHA-256 为 `13ba9d5144b595d61e0fe0f46a0681676f51b1387646a77cb036a587a44ecfbb`。已亲读 `images.png` 与 `pdf-proxy-headed.png`，后者显示 Chromium PDF viewer 的 8 页缩略图和正文。首轮图片探针因在 about:blank 上下文等待 naturalWidth 超时的 exit 1 原始证据保存在 `luna/browser/attempt-1/`；Sol 将图片检查改为独立新 page 后复跑通过，未改业务。

Regression coverage：阶段一 `npm run verify` exit 0，实际日志为 99 files/629 Vitest passed、typecheck 0 diagnostics、Astro build complete；本次 dist/server/entry.mjs SHA-256 为 `fe1061f5a89db4fc8005d3ca145e897b26131f7187b1254adf4f871c6df8efa3`。原始 HTTP/F2/F3 事件和结果见 [phase2-results.json](../output/security/xyy-20261003-03/luna/phase2-results.json)、[phase2-report.md](../output/security/xyy-20261003-03/luna/phase2-report.md)、[http-phase2.log](../output/security/xyy-20261003-03/luna/http-phase2.log)；浏览器日志、结果和截图见 [browser](../output/security/xyy-20261003-03/luna/browser/)。失败尝试均保留，未修改应用、仓库测试、配置、lock 或旧 Task02 证据；4610/4611 及浏览器均已停止，原 4321/4524 未触碰。

Remaining risks：证据只覆盖当前本地构建、合成 Directus 和单请求/有限并发回环条件，未访问真实 CMS、数据库、询盘接收端、生产入口或部署；F1 记录客户端字节、状态和时间，不测服务端内存或压力；F3 未覆盖持续压力、多实例和真实 CDN/Nginx；浏览器为 headed Linux Chromium，不覆盖 Safari/微信真机。重跑脚本会更新顶层 phase2 结果，历史轮需先复制到新的 attempt 目录。

### XYY-20261004-01 — Luna 独立缓存依赖 QA

Task ID：`XYY-20261004-01`；Result：**FAIL**。

Expected：本地 4.2.0 补丁应对共享及私有缓存的 `Vary: *`、带空格的 `Vary: " * "`、组合形式 `Vary: "Accept, * "` 一律禁止 stale reuse；受限策略的 TTL、SWR、SIE 和 numeric/unlimited `max-stale` 应为 0/拒绝，同时保留合法正例。

Actual：安装版 `http-cache-semantics@4.2.0-xyy.1` 对 `shared:false` 的三种 Vary wildcard 均仍允许 stale 扩展：精确 `*` 的 TTL 为 118000ms，空格及组合形式 TTL 为 119000ms，且后两者 `maxStaleResponse=true`、SWR/SIE 均为 true。共享缓存的空格及组合形式同样为 119000ms 并可 stale。源码中的 `_isReusable()` 在 private cache 直接返回 true，`_hasVaryStar()` 对端点空格未 trim；补丁声称覆盖的 Vary 约束因此未实现完整。

Reproduction：执行 `node output/security/xyy-20261004-01/luna/vary-private-probe.mjs`，exit 0；该工具分别加载 `sol/upstream-4.2.0/index.js` 与当前安装包，固定响应过期 2 秒，比较 exact/padded/list wildcard 的 TTL、SWR、SIE 和 `max-stale` 结果。

Evidence：结构化结果 [vary-private-results.json](../output/security/xyy-20261004-01/luna/vary-private-results.json)，原始输出 [vary-private-probe.log](../output/security/xyy-20261004-01/luna/vary-private-probe.log)。本次 `npm run verify` 已实际执行并 exit 0，日志为 101 files / 666 tests、0 errors、build complete：[verify.log](../output/security/xyy-20261004-01/luna/verify.log)。完整 verify 通过不能覆盖上述独立边界失败。

Likely affected area：`scripts/vendor/http-cache-semantics/index.js` 的 `_isReusable()` 与 `_hasVaryStar()`，以及其 Vary/stale TTL、SWR/SIE、max-stale 入口。Severity：**High**，因为受限响应在缓存策略边界下仍可被共享或私有缓存延长使用。

Production install status：按合同创建了只含当前 `package.json`、`package-lock.json` 和 `scripts/vendor/http-cache-semantics` 的独立 fixture；标准 `npm ci --omit=dev --ignore-scripts --no-audit --no-fund` 长时间无输出后中断，未形成可验证成功退出，残留不完整 `node_modules` 仅作为本任务证据。升级安装尝试随后被审批/回合中止，不能宣称生产安装 PASS。未重复 audit；网络/TLS 阻塞由 Sol 独立记录。

Scope：本轮未修改实现、仓库测试、package/lock、环境或旧证据；仅新增 `output/security/xyy-20261004-01/luna/` 证据并追加本日志。该 FAIL 已返回 Sol，等待 Terra 按同 Task ID 修复后 Luna re-test。

### XYY-20261004-01 — Luna R2 缓存依赖独立复测

Task ID：`XYY-20261004-01`；Result：**PASS（本地代码行为与 verify）；BLOCKED（生产安装与联网 audit）**。

Tests performed：R2 只读复测当前 Terra 实现，未改实现或仓库测试。独立 probe `node output/security/xyy-20261004-01/luna/r2/cache-boundary-probe.mjs` exit 0；保留的原 4.2.0 snapshot 对照中六种 Vary wildcard 仍可 stale，当前安装 `4.2.0-xyy.1` 的 shared/private exact、padded、list 六组合均为 TTL 0、SWR/SIE false、numeric/unlimited max-stale 拒绝。private Cookie 正例 TTL 58000ms、普通 Vary TTL 约59943ms；序列化恢复 TTL 58000ms；库级 304 `matches=true/modified=false`；SIE 同 URL 成功匹配，其他 URL 与 no-cache 均不匹配。实际 Astro remote consumer 解析到 `4.2.0-xyy.1`：单测确认受限 Set-Cookie 返回时 `expires <= Date.now()`；probe 的 `restrictedExpiresDeltaMs=46` 是 `expires - consumerBefore` 的调用耗时观测，不是 TTL。普通图片约600000ms，304 返回空 data 且约600000ms TTL。

Regression coverage：本次完整 `npm run verify` 使用离线 CMS 环境与合成凭据，exit 0；102 test files / 673 tests passed，typecheck 0 errors、lint/维护性/assets/build 完成。`npm ls http-cache-semantics --all` exit 0，Astro 7.2.8 与根依赖均解析到 `scripts/vendor/http-cache-semantics/index.js`。R2 候选 hash、解析路径和完整原始日志分别见 [freeze.json](../output/security/xyy-20261004-01/luna/r2/freeze.json)、[resolution.json](../output/security/xyy-20261004-01/luna/r2/resolution.json)、[cache-boundary-results.json](../output/security/xyy-20261004-01/luna/r2/cache-boundary-results.json)、[verify.log](../output/security/xyy-20261004-01/luna/r2/verify.log)。

Production install / audit：Sol 的独立 production fixture 已包含完整 package/lock/vendor 布局，但离线 `npm ci --omit=dev --offline` 因 `zwitch` ENOTCACHED 退出 1；联网安装出现 ETIMEDOUT、ECONNRESET、DEPTH_ZERO_SELF_SIGNED_CERT、ERR_TLS_CERT_ALTNAME_INVALID，未获得成功安装或可执行 consumer 证据。npm audit 两次超时，官方 advisory bulk 端点的 TLS 证书过期探针失败；未关闭 TLS、改 registry 或重复联网。该部分按环境 BLOCKED 报告，不能把本地行为 PASS 扩大为完整 AC4 PASS。

Remaining risks：本轮未访问真实 CMS、生产入口、数据库或部署；未运行 verify:release；本地消费者验证使用当前 node_modules，独立 production 安装因网络/缓存条件未完成。旧 R1 FAIL、安装失败和审计阻塞证据均保留，等待同 Task ID 后续安装恢复后再补证。

### XYY-20261003-04 — Luna 恢复候选独立验证

Task ID：`XYY-20261003-04`；Result：**PASS（候选范围、格式与本地 verify）；生产安装状态待 Sol 证据确认**。

Tests performed：针对隔离候选 `/tmp/xyy-20261002-02-website`，基线 HEAD `5beb6a22b846e779ffa03b636d5e9cf4b8241ea5`，核对 `resume-20261004/release-files.json`：实际 diff 27 项、清单 27 项、逐文件 SHA-256 全部匹配，无额外 diff；候选无 `.env` 且 HEAD 一致。`npm run format:check` exit 0；使用回环不可达 CMS、合成 token、清空真实询盘配置执行候选 `npm run verify`，exit 0。

Regression coverage：本次 verify 原始日志显示 typecheck 0 errors、lint/维护性/assets 通过、102 test files / 673 tests passed，Astro build complete；任务期间候选未修改，root node_modules 为现有复用安装，不能代替 clean production install。hash/diff 证据：[candidate-hash-check.json](../output/release/xyy-20261003-04/resume-20261004/luna/candidate-hash-check.json)；格式日志：[format-check.log](../output/release/xyy-20261003-04/resume-20261004/luna/format-check.log)；verify 原始日志：[verify.log](../output/release/xyy-20261003-04/resume-20261004/luna/verify.log)。首次自有检查器语法错误与修正后的成功结果均未修改候选。

Remaining risks：本轮未运行 verify:release、未部署、提交、推送、CMS/数据库/真实询盘写入；准确生产安装与实际生产依赖布局解析以 Sol 当前独立 fixture 的完整安装日志为准，若未成功只能报告 BLOCKED，不能由本地 root node_modules 通过推断替代。

### XYY-20261003-04 — Luna 部署后只读 QA 工具准备

Task ID：`XYY-20261003-04`；Result：**PASS（仅完成可执行工具与清单准备；未执行线上 QA，未对新部署作 PASS 判断）**。

Tests performed：新增 [online-readonly-qa.mjs](../output/release/xyy-20261003-04/resume-20261004/luna/online-readonly-qa.mjs) 与 [online-readonly-qa-checklist.md](../output/release/xyy-20261003-04/resume-20261004/luna/online-readonly-qa-checklist.md)。工具只接受显式 `TARGET_BASE_URL`、期望候选 SHA 与环境名，使用有界 GET 请求检查 `/version` 身份、`/healthz`、中英文首页/联系/新闻页面、两份内部 HTML 编码 URL 的 404、公开 CMS 资源、CSP `sandbox;`、`nosniff`、Range 206/10 bytes 与 ETag 304。缺少目标参数时只落盘 BLOCKED 并退出 2；不发送表单、CMS、数据库或询盘写请求。`node --check` exit 0，原始输出见 [online-readonly-qa.node-check.log](../output/release/xyy-20261003-04/resume-20261004/luna/online-readonly-qa.node-check.log)，退出码见 [online-readonly-qa.node-check.exit](../output/release/xyy-20261003-04/resume-20261004/luna/online-readonly-qa.node-check.exit)。

Regression coverage：本阶段只做本地静态语法核验和工具设计审阅；未访问 `wz.tomatopia.top` 或其他线上目标，未运行浏览器、未运行 `verify:release`，未部署、提交、推送或修改候选/业务代码。原候选范围、hash、format 与本地 verify 证据保持不变。

Remaining risks：线上 `/version` 的实际身份、页面、资源安全响应头、Range/304 及生产代理行为仍待 Sol/部署完成后按确认目标运行这份只读工具；当前不能据此宣称生产发布或线上 QA 通过。

### XYY-20261003-04 — Luna 发布工具独立复核

Task ID：`XYY-20261003-04`；Result：**FAIL（发现 production-preflight preparation 祖先 symlink 守卫缺口；其余准备验证通过）**。

Expected：六个冻结发布工具哈希一致；wrapper 在 production preflight、artifact 拉取或结果读取失败时阻止部署；preflight 对 preparation 源文件做真实路径约束，并保留 npm ci/audit/probe 的实际 exit；候选缓存探针与远端快照 checker 正反例可执行。

Actual：六个 SHA-256 全部与 [terra/freeze.json](../output/release/xyy-20261003-04/resume-20261004/terra/freeze.json) 匹配；两个 shell、一个 Node、三个 Python 工具语法检查 exit 0；候选 `cache-probe.mjs` exit 0，解析 `4.2.0-xyy.1`；`check-remote.py` 合成正例 exit 0，删除旧 release 的反例非零。静态守卫确认 wrapper 在 `bash scripts/deploy.sh` 前检查 preflight/artifact/结果退出，preflight 保存 npm ci/audit/probe exit 并以 `fail` 阻断。独立临时 fixture 发现 preflight 只拒绝最终文件 symlink，未拒绝 `scripts`/`vendor` 祖先目录 symlink：字面路径仍在 preparation 内、最终文件为普通文件，却可解析并读取 preparation 外文件。详细 FAIL 报告见 [tool-report.md](../output/release/xyy-20261003-04/resume-20261004/luna/tool-report.md)，边界证据见 [preflight-symlink-boundary.json](../output/release/xyy-20261003-04/resume-20261004/luna/preflight-symlink-boundary.json)。Sol 的目标服务器只读检查显示本次 preparation 父目录和新 target 当前不存在 symlink；这只是本次环境事实，不能替代工具守卫修复。

Regression coverage：未运行真实 wrapper、production-preflight、SSH、remote snapshot、sync-local、npm ci/audit、verify:release 或任何外部写入；未重跑已通过候选 verify。所有证据保存在本次 `resume-20261004/luna/`，未修改业务、候选、测试或发布工具。

Remaining risks：生产 clean install、有效 production audit、既有 `verify:release`、部署后只读 QA 仍待 Sol 按授权目标执行；当前 FAIL 需 Terra 修正 preflight 的祖先路径真实解析守卫后再由 Luna 复测，不能把本地工具 PASS 扩大为发布通过。

### XYY-20261003-04 — Luna R2 发布工具定向复测

Task ID：`XYY-20261003-04`；Result：**PASS（production-preflight 路径守卫定向复测；生产门禁仍待执行）**。

Tests performed：核对 Terra R2 冻结的 7 个文件哈希，全部匹配。实际运行 Terra 提供的最小 source-boundary helper，exit 0：普通 preparation 内部源通过，安装后 `node_modules/http-cache-semantics` 合法 file symlink 通过，`scripts` 祖先目录指向 preparation 外部目录时在 hash 前被拒绝。原 R1 wrapper 失败阻断、npm exit 留存、cache probe 及 remote checker 正反例证据沿用，不重复运行。

Regression coverage：本轮只覆盖 production-preflight 的修复边界与冻结哈希；未运行 wrapper、SSH、真实 npm ci/audit、remote snapshot、sync-local、部署、外部写入或 `verify:release`。详细 R2 证据见 [tool-report.md](../output/release/xyy-20261003-04/resume-20261004/luna/r2/tool-report.md)。

Remaining risks：本地合成 fixture 不能替代目标服务器真实 preflight；生产 clean install、audit、CI、完整 release 门禁及部署后只读 QA 仍待 Sol 按授权执行。R1 已发现的祖先 symlink 缺口经 R2 复测闭合。

### XYY-20261003-04 — Luna production-preflight 归档核验

Task ID：`XYY-20261003-04`；Result：**PASS（目标服务器 clean production preflight 归档已核验；发布切换仍未由本轮确认）**。

Tests performed：只读列出并检查 `remote-production-preflight-artifacts.tar.gz`，12 个成员均为顶层普通文件，随后仅解压到本任务 `luna/r2/preflight-archive/`。wrapper preflight、artifact 拉取、结果读取 exit 均为 0；preflight status PASS、Node 22。npm ci exit 0（added 290 packages / audited 292 packages / 5s），npm audit exit 0，JSON 漏洞 total 为 0 且 vulnerabilities 为空；cache probe exit 0。安装解析路径位于目标 preparation vendor，版本 `4.2.0-xyy.1`，vendor hash 与 release manifest/冻结源一致，归档 Astro synthetic probe 解析路径一致并 PASS。详细证据见 [preflight-report.md](../output/release/xyy-20261003-04/resume-20261004/luna/r2/preflight-report.md) 与 [preflight-archive-check.json](../output/release/xyy-20261003-04/resume-20261004/luna/r2/preflight-archive-check.json)。

Regression coverage：本轮未重复安装或执行 npm，未运行 wrapper、SSH、部署、sync-local、外部写入或线上新版本 QA；file 依赖不受 npm 公告扫描覆盖，零告警不替代源码/行为证据。

Remaining risks：完整 `verify:release` 的最终退出、部署切换、部署后 `/version`/`healthz`/页面/资源只读 QA 仍待 Sol 后续流程；本条不提前宣称新版本已发布或线上通过。

### XYY-20261003-04 — Luna R3 迁移独立验证

Task ID：`XYY-20261003-04`；Result：**FAIL（内容迁移与 Playwright list 路径通过；根分区空间不足）**。

Tests performed：候选 2592 项（2240 文件、351 目录、1 symlink）逐项 bytes/SHA-256/mode/link target 全匹配；R2 持久归档 5981 文件、560,958,562 bytes 全部匹配原 manifest。随后才读取候选 Git 状态：HEAD 为 `0ffe149df13148d6280b5230979eb0a3d0ea26cb`、clean、无 `.env`；27 release 文件与 7 helper 冻结哈希全部匹配。Playwright `--list --reporter=json` exit 0，146 个 test instances，JSON/outputDir 位于 `/home/yj/data`。

Actual：数据分区可用 11,225,984 KiB，满足 3 GiB；根分区和 `/tmp` 仅 492,572 KiB，低于合同要求的 524,288 KiB（512 MiB）。因此本轮整体 FAIL，未进入旧路径删除、alias 建立或 alias 物理 cwd/默认 outputDir 复验。

Evidence：详细报告见 [r3/report.md](../output/release/xyy-20261003-04/resume-20261004/luna/r3/report.md)，结构化空间证据见 [r3/resource-check.json](../output/release/xyy-20261003-04/resume-20261004/luna/r3/resource-check.json)。本轮未修改来源、候选、R2 归档、业务、配置或 Git index，未运行全量测试、部署或外部写入。

Remaining risks：需先恢复根和 `/tmp` 至至少 512 MiB，再由 Sol 完成路径迁移/alias；随后 Luna 才能复核 alias 和默认 Playwright 输出路径。R2 原始失败及日志缺口仍按合同保留，不能因本轮内容匹配而宣称 R2 通过。

### XYY-20261003-04 — Luna 两项失败定向复测

Task ID：`XYY-20261003-04`；Result：**PASS（两项失败的 fresh-browser 定向复测；R1 全量门禁仍为 FAIL）**。

Tests performed：保存 R1 第二项 `product-video-loading` 原始失败 trace/error-context 与整轮 deployment.log；第一项原始产物已在同目录保留。随后只执行一次新 Chromium 进程定向命令，端口 4512、CI 单 worker、chromium+mobile、独立输出目录。两条测试按项目产生 4 个实例：3 passed、1 skipped；Playwright `.last-run.json` status 为 passed、failedTests 为空，命令 exit 0。

Evidence：完整命令与 exit 见 [targeted-command.txt](../output/release/xyy-20261003-04/resume-20261004/luna/release-r1/targeted-command.txt)，结果见 [targeted-resource-summary.json](../output/release/xyy-20261003-04/resume-20261004/luna/release-r1/targeted-resource-summary.json) 和 [targeted-results/.last-run.json](../output/release/xyy-20261003-04/resume-20261004/luna/release-r1/targeted-results/.last-run.json)。R1 原始报告与第二项产物见 [targeted-report.md](../output/release/xyy-20261003-04/resume-20261004/luna/release-r1/targeted-report.md)。

Regression coverage：定向复测未改测试、配置、断言或业务；未重跑完整 `verify:release`，未进入 formal/final build、上传、部署或外部写入。R1 两项全量失败仍保留，定向通过降低了实现缺陷可能性，但未确定资源错误精确根因。Playwright 清理 `--output` 导致 stdout/before 资源文件丢失，未进行第二次复测；命令、exit、`.last-run` 和 after 磁盘快照保留。

Remaining risks：发布仍须由 Sol 决定是否在资源稳定后重新执行完整门禁；R1 的 267 passed/9 skipped/2 failed 不能被本轮定向 3 passed/1 skipped 覆盖，当前不宣称发布通过。

### XYY-20261003-04 — Luna verify:release 第 108 项失败诊断

Task ID：`XYY-20261003-04`；Result：**FAIL（Chromium 资源错误阻断发布门禁；未证实为业务路由缺陷）**。

Expected：responsive.spec.ts 第 19 项应在 Chromium 的 390/430/768/1024 矩阵中依次成功加载核心页面且无页面/控制台错误，verify:release 才能继续部署。

Actual：第 108 项在 430px 的 `page.goto('/cases')` 报 `net::ERR_INSUFFICIENT_RESOURCES`，失败截图为空白页。Trace 显示 `/cases` 曾成功返回 HTTP 200 HTML（14,205 bytes），失败导航快照为浏览器 status `-1`；12 个关联资源为 10×200、2×304。更早加载 `/about` 时，`/about/gallery/gallery-013.webp` 已出现同一浏览器资源错误。目标 Chrome 的只读观测未接近 fd/内存上限，当前失败后的磁盘快照仅约 149 MiB 可用，不能单独归因磁盘。

Evidence：三份原始失败产物已保存在 [release-r1/responsive-failure](../output/release/xyy-20261003-04/resume-20261004/luna/release-r1/responsive-failure/)，诊断报告与结构化结果见 [report.md](../output/release/xyy-20261003-04/resume-20261004/luna/release-r1/report.md) 和 [diagnosis.json](../output/release/xyy-20261003-04/resume-20261004/luna/release-r1/diagnosis.json)。

Likely affected area：Chromium/宿主资源状态或连续 responsive 导航中的资源回收；静态 gallery 资源仍需在资源稳定后单独确认。当前未证明 `/cases` 业务实现错误。Severity：**High（发布门禁）**；业务缺陷证据不足。

Regression coverage：本轮只读 trace、错误上下文、截图、部署日志及资源观测，未启动新浏览器/测试/服务，未修改断言或业务，未清理磁盘或执行外部写入。

Remaining risks：verify:release 最终退出与部署状态仍由 Sol 流程决定。最小下一步是等待现轮结束、记录健康资源基线后只运行一次定向第 19 项；通过则归类环境瞬态，复现则结合服务器资源与静态资源日志继续定位，不能用重试或过滤掩盖失败。

### XYY-20261003-04 — Luna R3 迁移后独立复核

Task ID：`XYY-20261003-04`；Result：**PASS（迁移后 alias、默认 Playwright 输出路径与资源门槛）**。

Tests performed：在 `/tmp/xyy-20261002-02-website` alias 下运行 `env -u PLAYWRIGHT_TEST_OUTPUT_DIR CI=1 npx playwright test --list --reporter=json`，exit 0；未传 `--output`，未设置 `PLAYWRIGHT_TEST_OUTPUT_DIR`。`pwd -P` 为 `/home/yj/data/xyy-release-20261003-04/candidate`，HEAD 为 `0ffe149df13148d6280b5230979eb0a3d0ea26cb`，Git status clean。递归 JSON 得 56 suites、278 specs、278 test instances、0 errors；chromium/mobile 的 `outputDir` 均精确为 `/home/yj/data/xyy-release-20261003-04/candidate/test-results`。根分区和 `/tmp` 可用 1,197,036 KiB（超过 512 MiB），data 可用 11,225,976 KiB（超过 3 GiB）；4510、4511、4512 均无监听。

Regression coverage：本轮只读核验迁移 alias 的物理路径、候选身份/clean 状态、默认 Playwright 配置解析、容量和端口；未启动浏览器或测试实例，未修改候选、业务、配置或测试，未执行部署、Git 写入或外部写入。首阶段 R3 的内容/归档匹配 PASS 与根空间 FAIL 均保留，未覆盖。

Remaining risks：本轮证明迁移后的本地路径和资源条件满足 R3 合同，不替代完整 `verify:release` 或部署后线上只读 QA；R1/R2 历史门禁结果仍以原始证据为准。证据见 [r3/post-migration/report.md](../output/release/xyy-20261003-04/resume-20261004/luna/r3/post-migration/report.md)、[post-migration-list-check.json](../output/release/xyy-20261003-04/resume-20261004/luna/r3/post-migration/post-migration-list-check.json)、[post-migration-resource-check.json](../output/release/xyy-20261003-04/resume-20261004/luna/r3/post-migration/post-migration-resource-check.json)。

### XYY-20261003-04 — Luna R3 完整门禁与部署后只读 QA

Task ID：`XYY-20261003-04`；Result：**FAIL（完整发布门禁通过；部署后资源缓存检查失败）**。

Expected：候选 `0ffe149df13148d6280b5230979eb0a3d0ea26cb` 的完整 `verify:release` 应通过；部署后 staging 应返回精确版本身份、健康页面和安全资源响应，并对 ETag 条件 GET 返回 304。

Actual：本次完整门禁 exit 0，日志确认 673 单测通过、269 E2E 通过/9 跳过、4 formal 通过、最终 build 完成；27 文件冻结、7 个 helper 冻结、release/archive 保留和 remote-check 均 PASS。线上只读检查中 `/version`、`/healthz`、6 个中英文页面、两份内部审阅 HTML 404、公开资源 200/CSP 和 Range 206 通过，但资源 `a9be7a91-e74c-43f4-947c-52c3fc25879a` 返回 `X-Content-Type-Options: nosniff, nosniff`，且带 ETag `"1786950893"` 的条件 GET 返回 200 而非 304，脚本 exit 1。

Reproduction：

```bash
TARGET_BASE_URL=https://wz.tomatopia.top EXPECTED_GIT_SHA=0ffe149df13148d6280b5230979eb0a3d0ea26cb EXPECTED_ENVIRONMENT=staging node output/release/xyy-20261003-04/resume-20261004/luna/online-readonly-qa.mjs
```

Evidence：完整报告见 [r3gate/report.md](../output/release/xyy-20261003-04/resume-20261004/luna/r3gate/report.md)，结构化门禁证据见 [gate-summary.json](../output/release/xyy-20261003-04/resume-20261004/luna/r3gate/gate-summary.json)，线上原始结果见 [online-readonly-result.json](../output/release/xyy-20261003-04/resume-20261004/luna/r3gate/online-readonly-result.json)，退出码见 [online-readonly.exit](../output/release/xyy-20261003-04/resume-20261004/luna/r3gate/online-readonly.exit)。

Likely affected area：CMS asset 代理或前置缓存层的响应头合并与条件请求处理。重复 `nosniff` 可能来自重复附加响应头；ETag 条件请求未返回 304，说明缓存协商行为未满足只读 QA 合同。Severity：**High（发布后安全响应/缓存合同）**。

Regression coverage：只执行固定目标的 GET：版本、健康、6 个页面、2 个内部 HTML URL、1 个公开 CMS 资源及 Range/条件请求；未发送 POST、表单、CMS/数据库/询盘写入，未运行浏览器或真机测试。完整门禁、27 文件冻结和归档证据保留，未修改应用、候选或部署。

Remaining risks：本轮只覆盖一个公开资源，不能代表所有资源类型；应由责任方处理响应头重复与条件请求行为后再复测。当前不能把完整门禁 PASS 扩大为线上 QA PASS，也不宣称生产环境通过。

### XYY-20261003-04 — Luna HTTP 语义定向诊断

Task ID：`XYY-20261003-04`；Result：**PASS（诊断证据完成；原部署后 QA FAIL 保留，未据此判定真实安全漏洞）**。

Tests performed：先将 R1 原始脚本、命令、日志、exit、结果和 SHA 保存到 [online-r1-preserved](../output/release/xyy-20261003-04/resume-20261004/luna/online-diagnosis/online-r1-preserved/)。对同一公开资源执行有限公共 curl 与 Node fetch GET/ETag 条件 GET，并通过 SSH 在验收服务器读取 `127.0.0.1:50031`。公共 curl 普通/条件 GET 均 200/201655 bytes；条件请求明确带 `If-None-Match: "1786950893"`。Node fetch 默认、显式 `Cache-Control: no-cache` 和 `no-store` 的条件 GET 均 200/201655 bytes。验收服务器 loopback 普通/条件 GET 均 exit 0、200/201655 bytes。

Actual：公共 wire 响应确有两条独立 `X-Content-Type-Options`：`x-content-type-options: nosniff` 与 `X-Content-Type-Options: nosniff`；Node `Headers` 的逗号合并不是唯一来源。loopback 应用只返回一个 `x-content-type-options: nosniff`，说明重复 header 出现在应用与公共边缘之间；但 loopback 应用本身对匹配 ETag 也返回 200，因此条件请求 200 不能只归因 Node fetch 或单独归因 Nginx。原始 QA FAIL 未改写。

Evidence：详细报告见 [online-diagnosis/report.md](../output/release/xyy-20261003-04/resume-20261004/luna/online-diagnosis/report.md)，结构化结果见 [diagnosis.json](../output/release/xyy-20261003-04/resume-20261004/luna/online-diagnosis/diagnosis.json)，公共与 loopback 原始头见 [public-conditional.trace](../output/release/xyy-20261003-04/resume-20261004/luna/online-diagnosis/public-conditional.trace)、[remote-loopback-get.headers](../output/release/xyy-20261003-04/resume-20261004/luna/online-diagnosis/remote-loopback-get.headers)、[remote-loopback-conditional.headers](../output/release/xyy-20261003-04/resume-20261004/luna/online-diagnosis/remote-loopback-conditional.headers)。

Regression coverage：仅执行有界 GET/条件 GET 和响应头读取；未读 `.env`，未写 CMS、数据库或询盘，未修改 QA 断言、业务、Nginx 或部署，未启动新服务，未重试线上 QA。

Remaining risks：当前只覆盖一个资源；实际安全严重度未定，也未测试利用或绕过。责任方需明确重复响应头来源及 ETag/304 合同后再按原 QA 复测。

### XYY-20261003-04 — Luna 部署后只读 QA R2

Task ID：`XYY-20261003-04`；Result：**PASS_WITH_LIMITATION（304 NOT_OBSERVED）**。

Tests performed：仅修改 [online-readonly-qa.mjs](../output/release/xyy-20261003-04/resume-20261004/luna/online-readonly-qa.mjs)，脚本 hash `a5d63aff5ec394cb767c6fd7164608e8e6a8eff879e870bad9d4a7551c1a3ac2`，`node --check` exit 0。新增 nosniff 首值 trim/split 检查、Range 206 的 CSP/nosniff 检查、304 空体检查；条件 GET 返回 200 时只在 ETag/body/CSP/nosniff 全相同时记录 `NOT_OBSERVED` 和 limitation，不冒称 304。固定目标只运行一次，exit 0，结果 `PASS_WITH_LIMITATION`：版本、health、页面、内部 HTML 404、资源 200、Range 206 和安全头均通过；条件 GET 返回 200，ETag 相同且 body 201655 bytes 完全相同，304 未观察到。

Regression coverage：未发送 POST，未写 CMS/数据库/询盘，未运行浏览器或全量门禁；R1 原始脚本/结果/日志已归档且未覆盖。证据见 [online-r2/report.md](../output/release/xyy-20261003-04/resume-20261004/luna/online-r2/report.md)、[online-readonly-result.json](../output/release/xyy-20261003-04/resume-20261004/luna/online-r2/online-readonly-result.json)、[script.diff](../output/release/xyy-20261003-04/resume-20261004/luna/online-r2/script.diff)。

Remaining risks：本次只能确认等价 200，不能宣称 304 通过；304 行为仍是未观测限制。重复 `nosniff` 按 Fetch 语义首值验证有效。

### XYY-20261003-04 — Luna 清理后最终只读复核

Task ID：`XYY-20261003-04`；Result：**PASS**。

Tests performed：通过 SSH 只读确认三个 preparation target 仍存在且仅各自 `node_modules` 缺失，命令 exit 0。逐项读取 data 分区归档 `raw.tar.gz` 并对照 `full-manifest.json` 的 mode/bytes/SHA-256，72 条全部匹配（60 文件、12 目录、0 mismatch）。cleanup 前后远端快照的 current、25 release（current 加 24 旧版）、previous、CMS/web、共享环境 hash、version、healthz 全部保持；current 为 `20261004T044635Z-0ffe149`。清理后 freeBytes `1,033,854,976`，超过 512 MiB。

Regression coverage：只做清理范围、归档 hash/mode 和远端快照只读核对；未安装、未运行应用测试、未写远端、未操作 CMS/DB/询盘、未改候选或业务代码。证据见 [cleanup-final/report.md](../output/release/xyy-20261003-04/resume-20261004/luna/cleanup-final/report.md)、[summary.json](../output/release/xyy-20261003-04/resume-20261004/luna/cleanup-final/summary.json)、[archive-verification.json](../output/release/xyy-20261003-04/resume-20261004/luna/cleanup-final/archive-verification.json)。

Remaining risks：本轮仅确认清理与保护证据，不能替代应用回归或线上功能 QA；归档后续删除/恢复需另行授权。

### XYY-20261004-03-F/C — Luna 最终正文与 C 增量独立QA

Task ID：`XYY-20261004-03-F/C`；F Result：**FAIL**；C 增量 Result：**PASS**。

F 逐条读取并对照原PDF/crop，覆盖第3、4、5期全部45条新增恢复记录；不重复此前190条来源观察抽样。确认8项问题：WP03-005连字符与原稿不符；WP03-010模块阅读顺序倒置；WP03-016遗漏“省内外多地遭遇强降水袭击”且无缺口标记；WP03-017“要学会解决困难、学会适应能力”被写成“要有解决困难、学会适应的能力”；WP04-004、WP04-005章节顺序倒置；WP05-004遗漏“市”并加入“质量”；WP05-013“分配资源揽收”被写成“分配承运收”。另记录4项低风险标点/空格规范化差异。45个crop均存在；历史中仅16条保存cropSha256，16/16复算匹配，3/4期其余29条没有哈希字段，未扩大为已核验。

F 证据见 [report.md](../output/maintenance/xyy-20261004-03/F/luna-final/report.md) 与 [integrity-and-observations.json](../output/maintenance/xyy-20261004-03/F/luna-final/integrity-and-observations.json)。未修改正文、台账或实现。原PDF部分163dpi细字仍保留明确缺口，本结果不等同3–5期全文恢复；Terra返工后需同ID复验8项。

C 增量执行 `npm run typecheck`：634 files、0 errors、0 warnings、4 hints；`npx eslint src/env.d.ts` exit 0；request-policy/trusted-proxy 17/17通过。证据见 [C report](../output/maintenance/xyy-20261004-03/C/luna-final/report.md)。未运行完整verify/build/E2E或真实代理入口。

### XYY-20261004-03-F — Luna R3 正文返工独立复验

Task ID：`XYY-20261004-03-F`；Result：**PASS（R3返工8项及冻结完整性）**。

重新打开实际原稿 crop 复验 WP03-005、010、016、017，WP04-004、005，WP05-004、013，8/8通过。第3/4/5期45条新增记录 crop SHA 全匹配；235条 originalRecord SHA 与PDF SHA均匹配。history保持44条 `text_recovered_in_current_reading_copy`、1条 `specific_character_gap_retained`，旧 `scripts/data` 路径已不存在，`docs/data` 路径保留235条。`src/lib/claims` 与主工作区 diff为零。R1 FAIL证据保留未覆盖。

证据：[R3报告](../output/maintenance/xyy-20261004-03/F/luna-r3/report.md)、[结构化结果](../output/maintenance/xyy-20261004-03/F/luna-r3/r3-summary.json)。本轮未启动构建、verify:release、浏览器或外部写入。

### XYY-20261004-03-D/H — Luna 浏览器验收方案准备

当前 `verify:release` 重跑尚未结束，按 Sol 指示未启动浏览器、构建或 Lighthouse。已准备 [浏览器矩阵方案](../output/maintenance/xyy-20261004-03/D/luna-plan/matrix.md)：中文9条、英文5条详情及英文总览4个分组锚点，Chromium desktop 1440/768 与 mobile viewport 390/360，覆盖横溢出、关键模块、正文数字、SEO、链接、键盘和 reduced-motion。

组合 fixture 设计为同盘 hard-link clone，仅覆盖主工作区5个动效文件；`public`/媒体和 `node_modules` 复用既有目标，不复制339MB资源，不覆盖候选或用户文件。待 Sol 发门禁结束信号后执行。

### XYY-20261004-03-C — Luna formal测试契约增量

核对 `tests/formal/production-origin.spec.ts` 与 `server/request-policy.mjs` 后确认：非可信直连请求不能采用伪造的 `X-Forwarded-Proto: https`。因此 `/index.html?source=old`、Host `56xyy.com`、直连 HTTP 且带伪造 XFP 时，legacy path 应返回 `301` 到 `https://56xyy.com/?source=old`。仅将旧相对断言更新为绝对 formal origin，并添加原因注释；未改 server、配置或全局信任设置。

原文件 SHA：`6907c30db1c8d33a5a4f9dc6d4c0f30f73666187986c98bb576b8213bff90f84`；更新后 SHA：`da57b05c71e73cf34bf188b04df40274c9f3f8741a361b3fd30715b0b48f8b9e`。`npx prettier --check tests/formal/production-origin.spec.ts` exit 0，`git diff --check` 通过。实际 formal 4项由当前门禁阶段执行，本轮未启动 server/build。

### XYY-20261004-03 — Luna integration helper Nova 返工独立复验

Task ID：`XYY-20261004-03`；Result：**PASS（helper R3；未执行真实合入）**。

Tests performed：独立隔离脚本 [luna_helper_retest.py](../output/maintenance/xyy-20261004-03/integration-helper-luna/luna_helper_retest.py) 将 helper 的 `ROOT`/`OUT`/固定 hash/HEAD 重定位到临时 git fixture，保留生产 `fileCount == 113` 门禁，生成 1 个 modified + 112 个 added 的真实 patch。普通 Python 与 `python -O`/`PYTHONOPTIMIZE=2` 下分别篡改 manifest 和 patch，4/4 均在 apply 前以精确 SHA 错误退出，target、HEAD、index 与证据文件均无副作用。positive 113 文件真实 `git apply` exit 0，target 0664 保留，1 个保护文件保持，HEAD/index 未变。注入 0664→0644 漂移得到 `postimage_posix_mode_mismatch`；删除得到 `postimage_missing`；目录替代得到 `postimage_invalid_type`，均显式失败。生产 helper 未修改，SHA-256 为 `53fede36d9564d6ec758ed804c5005c1cfb52161deeefe4b5a7b0e64490b452c`。

Evidence：结构化结果与完整 stdout 见 [luna-helper-retest.json](../output/maintenance/xyy-20261004-03/integration-helper-luna/luna-helper-retest.json)、[luna-helper-retest.stdout](../output/maintenance/xyy-20261004-03/integration-helper-luna/luna-helper-retest.stdout)；每个场景的原始 stdout/stderr/exit 在 [cases](../output/maintenance/xyy-20261004-03/integration-helper-luna/cases/)；脚本运行 exit 0。主仓库只读核对记录 79 条 baseline 路径、113 条候选 manifest、HEAD/index 前后保持；4 条角色治理日志按合同允许由并行任务更新，非治理保护路径无 mismatch，未执行真实 helper apply。

Regression coverage：覆盖 Nova 指出的 assert 在优化模式移除风险、manifest/patch 完整性门禁、113 文件计数、真实 git apply、POSIX mode、missing/nonregular postimage、protected file、HEAD/index 与生产 helper SHA。未修改业务实现、未访问 CMS/外部服务、未启动浏览器/build、未执行真实主仓库合入。

Remaining risks：本轮仅验证临时 fixture 的 helper 行为与主仓库只读保护状态；真实 113 文件合入仍需 Sol 在所有适用门禁完成后执行，并由后续步骤复核合入结果。Terra 原 selftest 的 one-file fixture count 失败记录保留，未据此修改生产 113 限制。

### XYY-20261004-03-D/H — Luna R3 独立浏览器矩阵与生产性能复核

Task ID：`XYY-20261004-03`；Result：**PASS（D/H；未部署、未合入、未写入 CMS/数据库）**。

Tests performed：在同一组合 fixture、离线 Directus fallback 和 Chromium 模拟环境执行中文9条、英文5条详情及英文总览4个锚点，四种 viewport（1440/768/390/360）。reduced-motion 原始浏览器记录72项保留；normal no-preference 原始记录72项完成滚动触发复核。按修正后的命名 failureReasons 离线重判后，reduced 72/72、normal 72/72 effective PASS：正文、数字、独有模块、SEO 元数据、内部链接、键盘契约、横向溢出、console/pageError、failedRequests 和动效可见性均通过。R1/R2 原始 FAIL 未覆盖；语言切换控件按精确目标单独判定，不能泛化忽略中文 href。浏览器中出现的具体 mp4 `net::ERR_ABORTED` 保留在 raw events，并由同环境逐 URL Range `bytes=0-15` 得到 HTTP 206、`video/mp4` 和 Content-Range 后归类为可解释媒体取消；16字节 Range 只证明资源可读，不证明完整播放。

普通模式代表截图使用全新无 hash 页面上下文：中文后整与英文 garment-care 在1440/390各保存 top/body；top 均记录 `scrollY=0` 且 H1 在视口，body 通过真实 wheel 记录 `scrollY=760/724`，无错误。此前 normal raw 中误命名的 `normal-top.jpg` 保留并标为旧底部截图，不用于顶部验收。

生产性能：fixture 自有 `dist` 构建 exit 0，容量监控器独立测量 baseline `peakBytes=720896`、`peakInodes=12`；该数值是已有 dist 上重建峰值，R4 完整构建参考峰值仍为 `755077120/6848`。同一生产构建服务上完成移动 390×844 Lighthouse 3轮×3页，9份 raw JSON 与 median 均保存且 exit 0：首页/产品/代表服务页性能中位 `0.80/0.81/0.90`，无障碍 `0.96/1/0.97`，最佳实践均 `1`，SEO 均 `0.69`。SEO 分数如实记录，未以警告阈值改写结果。

Evidence：矩阵、raw events、修正重判和媒体正向核验见 [D/luna-r3](../output/maintenance/xyy-20261004-03/D/luna-r3/)，核心文件为 `matrix-reduced`、`matrix-normal-r2-raw`、`rejudge-final.json`、`media-positive-probe.json`、`representative-normal/shots.json`；生产构建和 Lighthouse 原始/中位结果见 `production-capacity-build.log`、`lighthouse/raw/`、`lighthouse/median.json`。最终 candidate 113 文件与5个 protected motion 文件联合冻结（path/type/gitMode/SHA，另记录 fsMode）118/118 unchanged，见 `freeze-comparison-final.json`。

Regression coverage：仅写入 Luna 自有 D/luna-r3 证据、测试 runner/重判/采集辅助脚本和本日志；未修改应用实现或主5动效文件，未运行真实 CMS POST、数据库、部署或真机。4595 dev fixture 与4596 production server均已停止；最终两个端口均无监听。

Remaining risks：浏览器为模拟 Chromium，不能替代真机；Range 仅为短正向资源探针；Lighthouse SEO 中位为0.69，需由 Sol 决定是否作为发布策略风险处理。首次 production build 因 fixture 缺 baseline 的 exit 1 已由 Sol 的 observed-attempts 记录保留，随后按容量监控器重建通过，不归因产品实现。

### XYY-20261004-03-C/H — Luna 测试计时返工独立复核

Task ID：`XYY-20261004-03`；Result：**PASS（仅测试修正）**。

Expected：Astro remote image consumer 对带 `set-cookie` 的受限响应返回无正 TTL；普通 `max-age=600` 缓存和成功 304 revalidation 仍保留正 TTL。断言不应依赖机器运行速度，fake clock 结束后全局 Date 必须恢复。

Actual：主工作区 R1 原始失败保留在 [main-verify-r1-fail.log](../output/maintenance/xyy-20261004-03/main-verify-test-rework/main-verify-r1-fail.log)：721/722，`image.expires` 比 `before` 晚117ms；Astro 实际消费者为 `Date.now() + (storable ? timeToLive() : 0)`，故原 `before + 100` 是计时误差门槛。仅修改 [http-cache-semantics-astro.test.ts](../tests/unit/http-cache-semantics-astro.test.ts)，用 `vi.useFakeTimers({ toFake: ['Date'] })` 固定 `2026-10-05T00:00:00.000Z`，受限响应断言精确 `expires === fixedNow`，并在 finally 调用 `vi.useRealTimers()`；随后断言 Date 构造器身份恢复。普通缓存和304断言保持不变。

Evidence：修正后该测试 2/2 PASS，exit 0，日志见 [targeted.log](../output/maintenance/xyy-20261004-03/main-verify-test-rework/targeted.log)。原测试 SHA `35859e97da056034e5094409dec23053e0baf0997fed5c0d580967750231805f`（以 `test-before.sha256` 原始文件为准）与修正后 SHA `9f9a82af8b3746b452e6dabca490aa2e8d428f45cfd664d6980723009b6714da` 见 [test-after.sha256](../output/maintenance/xyy-20261004-03/main-verify-test-rework/test-after.sha256)，最小 diff 为21 insertions/13 deletions，`git diff --check` 通过。保留的倒置断言负控 exit 1 显示当前值等于 fixedNow；额外真实 Astro consumer mutant 临时令实际 `CachePolicy.prototype.timeToLive()` 返回1000，断言按预期 exit 1（收到 `fixedNow + 1000`），finally 恢复 prototype 与 Date，日志见 [astro-positive-ttl-mutant.log](../output/maintenance/xyy-20261004-03/main-verify-test-rework/astro-positive-ttl-mutant.log)。

Regression coverage：R1 `main-verify` 原始 exit 1 未覆盖；本轮只运行定向2测试、两个独立反例探针和格式检查，未运行主工作区全量 verify，由 Sol 执行最终门禁。未修改实现、依赖、其他113冻结文件、媒体或环境文件。独立测试及原始/修正日志见 [main-verify-test-rework](../output/maintenance/xyy-20261004-03/main-verify-test-rework)。

Remaining risks：本轮证明测试对真实 Astro consumer、正 TTL mutant 和时钟恢复的判据有效；主工作区全量 `npm run verify` 尚待 Sol 运行，不能以本次定向 PASS 代替全量门禁。

### XYY-20261007-01 — Luna 候选 clean install 前置

Task ID：`XYY-20261007-01`；Result：**BLOCKED（clean npm ci 未在有界窗口内完成）**。

Expected：候选 `/home/yj/data/xyy-release-20261007-01/candidate` 在独立 data cache/TMP 下由本次 `scripts/capacity-baseline.mjs` 监控完成 `npm ci`，随后才能进行 npm 实际解析、audit、verify 和 verify:release。

Actual：候选分支 `release/xyy-20261007-01`、HEAD `0ffe149df13148d6280b5230979eb0a3d0ea26cb`、锁文件存在且初始无 `node_modules`；4590/4591 无监听。首次 clean `npm ci` 于 `2026-10-07T21:29:59+08:00` 启动，约300秒仍未完成，日志仅有 deprecated warnings，没有 TLS 错误或成功完成标记；已停止，outer exit `130`。不把当前约545M的部分 `node_modules` 和138M cache视为 clean install，不继续重试，也未执行 audit/verify。

Evidence：独立记录见 [npm-ci-blocked.json](../output/release/xyy-20261007-01/luna/npm-ci-blocked.json)、[npm-ci.log](../output/release/xyy-20261007-01/luna/npm-ci.log)、[npm-ci.outer.exit](../output/release/xyy-20261007-01/luna/npm-ci.outer.exit)、[df-after-npm-ci-interrupt.txt](../output/release/xyy-20261007-01/luna/df-after-npm-ci-interrupt.txt)。npm cache 使用独立 data 路径，TLS 校验未被关闭；无真实 CMS、数据库或生产写入。

Regression coverage：仅完成候选基线、114变更工作区只读核对、端口检查和一次容量监控安装尝试；未修改业务、配置、锁文件或114清单，未启动应用 server。

Remaining risks：候选依赖安装状态不完整，npm 实际 Astro 补丁解析、audit、`npm run verify`、`npm run verify:release`及生成 dist 均未验证。需 Sol 决定是否另行授权清理/重试或以明确标记的 existing-deps 模式继续，不能以本次结果宣称发布通过。

### XYY-20261007-01 — Luna 候选 clean install R2

Task ID：`XYY-20261007-01`；Result：**BLOCKED（warm-cache clean npm ci 仍超时）**。

Tests/operation：先保存 R1 部分 `node_modules` 元数据（约459,000,649 bytes、34,094 files、3,260 directories），随后按限定命令执行一次 `npm ci --prefer-offline --no-audit --fetch-timeout=20000 --fetch-retries=0`，由 `scripts/capacity-baseline.mjs` 监控，外层300秒；R1 与 R2 日志、exit、容量快照分开保存。

Actual：R2 exit `124`，未生成 `candidate/output/capacity-baseline.json`，日志仍只有 deprecated warnings，没有 TLS 错误或安装脚本失败。timeout 后残留 npm 子进程已清理；当前 node_modules/cache不视为 clean install。`package-lock.json` R2 前后 SHA 一致，未修改锁文件、业务或配置。

Evidence：R1 部分目录记录见 [npm-ci-r1-partial-metadata.txt](../output/release/xyy-20261007-01/luna/npm-ci-r1-partial-metadata.txt)；R2 见 [npm-ci-r2.log](../output/release/xyy-20261007-01/luna/npm-ci-r2.log)、[npm-ci-r2.exit](../output/release/xyy-20261007-01/luna/npm-ci-r2.exit)、[npm-ci-r2-child-cleanup.exit](../output/release/xyy-20261007-01/luna/npm-ci-r2-child-cleanup.exit)、[package-lock-after-r2.sha256](../output/release/xyy-20261007-01/luna/package-lock-after-r2.sha256)。

Regression coverage：未执行第三次安装、npm audit、候选补丁解析、verify、verify:release、build、CMS/数据库或部署；未启动应用 server。不能以 R2 结果宣称发布通过。

Remaining risks：候选没有完成可验证的 clean dependency install，后续所有源码/发布门禁仍阻塞。需 Sol 决定下一步，不再由 Luna 无界重试。

### XYY-20261007-01 — Luna release candidate R3 / production-only final QA

Task ID：`XYY-20261007-01`；Result：**PASS_WITH_LIMITATION（existing-deps 完整门禁与 production-only 安装通过；clean dev npm ci 与 audit 仍有明确环境限制）**。

Tests performed：候选 `release/xyy-20261007-01`、HEAD `0ffe149df13148d6280b5230979eb0a3d0ea26cb` 的 114 文件身份核对通过：114/114 的内容 SHA、文件类型和 manifest Git mode 一致，证据见 [114-identity.json](../output/release/xyy-20261007-01/luna/114-identity.json)。候选 existing-deps fixture 在修复 `.bin` 解析和 `file:` 本地依赖链接后，由本次容量监控执行 `npm run verify:release`，实际 exit 0；日志确认 typecheck 634 files/0 errors/0 warnings/4 hints、单测 722 passed、E2E 269 passed/9 skipped、formal 4 passed、最终 build 完成，容量峰值 `1091219456` bytes/`7769` inodes，见 [verify-release-existing-deps-r3.log](../output/release/xyy-20261007-01/luna/verify-release-existing-deps-r3.log) 与 candidate `output/capacity-baseline.json`。这次 verify 明确是 existing-deps 验证，不冒称 clean full dev install。

另建独立 production-only fixture，复制精确 `package.json`、`package-lock.json`、容量脚本和本地 vendor patch，按 `npm ci --omit=dev --prefer-offline --no-audit --fetch-timeout=20000 --fetch-retries=0` 执行一次，exit 0；容量峰值 `186146816` bytes/`13502` inodes。实际 consumer probe exit 0，解析路径为 fixture 内 `scripts/vendor/http-cache-semantics/index.js`，patched source SHA `60318d6615aa1c7cbce1df85909ba67ac632f761dec33cea64ca3e32083c11a3`，见 [npm-ci-production.log](../output/release/xyy-20261007-01/luna/npm-ci-production.log)、[production-cache-patch-consumer.log](../output/release/xyy-20261007-01/luna/production-cache-patch-consumer.log)。

Regression coverage：R1 clean `npm ci` exit 130、R2 bounded warm-cache clean `npm ci` exit 124 均原样保留，均未视为成功；candidate lock/source 未因安装改变。R3 覆盖 Astro check、lint、maintainability、asset/font checks、cache patch resolution、722 单测、269 E2E/9 skip、4 formal 和生产 build。production-only 覆盖真实 npm file dependency 安装及 patched cache consumer。此前 114 身份脚本错误的反例保留为 [114-identity-initial-script-bug.json](../output/release/xyy-20261007-01/luna/114-identity-initial-script-bug.json)，修正后以类型归一化重新核对通过。

Remaining risks：production-only `npm audit --omit=dev` 已按 20s/0 retries、120s 外层窗口单独执行但 exit 1，npm debug 显示官方 advisory bulk endpoint `ETIMEDOUT`，因此 audit 结果为环境阻塞而非安全通过/失败，见 [npm-audit-production.log](../output/release/xyy-20261007-01/luna/npm-audit-production.log) 与 [npm-audit-production-debug-tail.txt](../output/release/xyy-20261007-01/luna/npm-audit-production-debug-tail.txt)。两次 full dev clean install 超时，故本报告不能替代干净 dev dependency install；CMS candidate_unverified 门禁、提交/推送、部署和真实 CMS/数据库写入均未执行。候选可交 Sol 进行后续授权范围内的提交门禁判断，不能据本报告宣称已发布。

### XYY-20261008-01 — Luna 独立验收

Task ID：`XYY-20261008-01`；Result：**PASS**。

Tests performed：读取任务合同、当前 `DEV_STATE.md` 相关段落、Git 基线/状态、`src/scripts/contact-enquiry.ts` diff 和本日志相关上下文；确认实现 diff 仅替换中文两项 `title/line`，`git diff --check -- src/scripts/contact-enquiry.ts` exit 0。按 Playwright 技能使用缓存 CLI 与本地离线 Astro dev（显式 `DIRECTUS_URL/PUBLIC_DIRECTUS_URL=http://127.0.0.1:1`、空 token、空 Xiangsu 接口、`ENABLE_DOMAIN_REDIRECTS=false`，未读取真实 `.env`），打开 `/contact` 与 `/en/contact`，先 snapshot 后操作并保存截图。中文 1440×900 点击提纲后精确得到五行 `品类：`、`SKU/订单规模：`、`销售渠道：`、`日均发货单量：`、`B2B还是B2C模式：`，每项 1 次且旧 `退货情况：`/`计划时间：`均为 0；使用实际换行的已有输入 `已有需求\n品类：鞋` 点击两次后已有内容保留、结果稳定、字段不重复。中文 390×844 同样顺序通过，viewport `390×844`、`scrollWidth=clientWidth=390`，按钮 `44px` 高且可用。英文一次抽查仍精确为基线五行 `Category:`、`SKU / order scale:`、`Sales channels:`、`Returns scenario:`、`Target timeline:`，无中文新增字段且无水平溢出。未勾选同意框、未提交表单、未向 CMS/数据库/外部系统写入。

Regression coverage：覆盖中文空文本插入、中文已有字段保留、重复点击幂等、桌面/移动视口按钮与横向溢出、英文基线文案；证据保存在 [contact-outline](../output/contact-outline/xyy-20261008-01/) 与 [playwright](../output/playwright/xyy-20261008-01/)，截图为 `zh-desktop.png`、`zh-mobile.png`。浏览器为本地 Chromium 模拟视口，未运行 `npm run verify`/`verify:release`，符合本次 LOW 任务合同。

Remaining risks：未覆盖真机、Safari/微信浏览器和真实询盘接收；本次无业务实现遗留。Playwright daemon 已执行 `kill-all`；Astro CLI 的后台服务状态在沙箱跨命令空间不可见，`astro dev stop` 未能确认回收，端口 4598 的停止状态受该环境限制，未对其他进程做破坏性 kill。

复测补证（同一 Task ID）：使用 `const nl=String.fromCharCode(10)` 与 `['已有需求','品类：鞋'].join(nl)` 实际换行输入，断言 `initialHasRealLf=true`、`initialHasLiteralBackslashN=false`、已有内容保留、`品类：`出现 1 次、包含 `品类：鞋`，连续两次点击结果稳定。证据见 [zh-existing-real-newline-assertion.txt](../output/playwright/xyy-20261008-01/zh-existing-real-newline-assertion.txt)；本地启动命令日志见 [astro-dev-live.log](../output/contact-outline/xyy-20261008-01/astro-dev-live.log)，该命令的 functions.exec session 已结束，后台进程记录 pid `49` 仅存在于沙箱外命名空间，当前会话无法通过 `write_stdin` 操作。

### XYY-20261008-01 R2 — Luna 英文同步独立验收

Task ID：`XYY-20261008-01`；Result：**PASS**。

Tests performed：读取 R2 合同、最新 `DEV_STATE.md` 相关段落、目标 diff 和最近 Luna 日志；确认 `src/scripts/contact-enquiry.ts` 的中文五项与英文两项替换均符合合同，`git diff --check -- src/scripts/contact-enquiry.ts` exit 0。复用 Sol 已启动的 `http://127.0.0.1:4322`，GET `/en/contact` 返回 200、103131 bytes；未启动或停止该服务。使用独立 Playwright session `xyy-20261008-01-r2`，先 snapshot 后操作。英文 1440×900 点击提纲后精确得到 `Category:`、`SKU / order scale:`、`Sales channels:`、`Average daily shipments:`、`Business model (B2B or B2C):`，各 1 次，旧 `Returns scenario:`/`Target timeline:` 均为 0，无水平溢出。英文 390×844 同样顺序通过，`scrollWidth=clientWidth=390`，按钮高 44px 且可用。使用 `String.fromCharCode(10)` 构造真实换行已有内容 `Existing request\nBusiness model (B2B or B2C): B2C`，两次点击后已有内容和 `B2C` 保留，Business model 字段仅 1 份，结果稳定。中文联系页五项顺序、旧字段为 0、无水平溢出回归通过。未提交表单、未写 CMS/数据库/外部系统。

Regression coverage：英文桌面/移动空文本插入、旧字段移除、按钮可用与横向溢出；英文真实换行已有字段保留和重复点击幂等；中文五项回归。截图与断言见 [output/playwright/xyy-20261008-01-r2](../output/playwright/xyy-20261008-01-r2/)，命令与 GET 结果见 [output/contact-outline/xyy-20261008-01/r2](../output/contact-outline/xyy-20261008-01/r2)。英文桌面/移动截图已亲看。

Remaining risks：验证限本地 Chromium 模拟视口，未覆盖真机、Safari/微信浏览器、真实询盘接收和线上版本；未运行全量 `verify`/`verify:release`，符合本次 LOW R2 合同。仅关闭本次 Playwright session，4322 按合同保持运行。

### XYY-20261008-03 — Luna 页脚小红书入口独立验收

Task ID：`XYY-20261008-03`；Result：**PASS（本地实现；外站跳转受平台限制）**。

Tests performed：读取任务合同、当前 `DEV_STATE.md`、目标四文件及最近日志；目标格式/diff 已由 Terra 交接通过，本轮未修改实现。复用 Sol 运行中的 `http://127.0.0.1:4322`，`/contact`、`/en/contact`、`/about`、`/en/about` GET 均 200；未启动或停止该服务。使用 Playwright session `xyy-20261008-03`，先 snapshot 后操作，覆盖四页 1440×900 与 390×844，关于页额外 768×900。每个组合入口计数均为 1；中文显示 `小红书`、英文显示 `Xiaohongshu`；完整 href 比较均为 `hrefMatches: true`，profile id 均为 `6182ae3e0000000021028953`，未在日志保留分享参数；`target=_blank`、`rel=noopener noreferrer`、本地化新窗口 aria、可见性、文字可读性和高度 44px 均通过。所有组合无水平溢出；入口与电话、地址、返回顶部均无几何重叠；Tab 可聚焦并观察到 `:focus-visible`、2px solid outline/2px offset；版权与电话/地址节点保留，iframe 数为 0。平台名资源计时的唯一一项实际为本地 Astro HMR `/src/components/XiaohongshuLink.astro`，不是外部平台请求；独立 origin probe 确认为 `http://127.0.0.1:4322`。当前中文/英文填写提纲回归各自精确通过五项既有文案。未登录、关注、提交表单或写入任何外部系统。

外链只读：点击本地入口打开新标签，初始 profile id 正确且本地联系页保持；有限等待后小红书落到 `website-login/error`，观察到 `error_code=300012` 的 IP 风险提示。未继续重试、未登录/关注/写入；该结果归类为外站限制，本地 href/新标签实现仍独立通过。完整比较仅保留布尔值/profile id，参数已从保存证据脱敏。

Regression coverage：通用页脚与关于页独立页脚中英文桌面/移动矩阵、关于页 768 宽度、按钮尺寸、键盘 focus-visible、电话/地址/返回顶部/版权保留、第三方 iframe/平台请求、既有中英文提纲；四张代表截图已亲看：`contact-zh-mobile.png`、`contact-en-mobile.png`、`about-zh-desktop.png`、`about-en-desktop.png`。证据见 [output/playwright/xyy-20261008-03](../output/playwright/xyy-20261008-03/) 与 [output/footer-social/xyy-20261008-03](../output/footer-social/xyy-20261008-03/)；外链摘要见 [external-click-summary.md](../output/playwright/xyy-20261008-03/external-click-summary.md)。

Remaining risks：浏览器为本地 Chromium 模拟视口，未覆盖真机、Safari/微信浏览器和真实线上版本；小红书外站受当前 IP 风险页限制，未验证登录后页面内容。未运行全量 `verify`/`verify:release`，符合 LOW 合同；仅关闭本次 Playwright session，4322 按要求保持运行。

### XYY-20261008-03 R2 — Luna 页脚视觉独立验收

Task ID：`XYY-20261008-03`；Result：**PASS**。

Tests performed：复用 Sol 保持运行的 `http://127.0.0.1:4322`，本次 GET `/contact` 与 `/en/about` 均返回 200；未启动或停止该服务。使用独立 Playwright session `xyy-20261008-03-r2`，先 snapshot 后检查 `/contact`、`/en/contact`、`/about`、`/en/about` 的 1440×900 与 390×844，并对关于页增加 768×900。10 个实际 URL/视口结果均通过：中文标题 `关注我们`、英文标题 `FIND US ON`，各页仅 1 个入口；真实 Simple Icons path（1 个 path，长度 3469）渲染为深色 `rgb(17, 24, 39)`，SVG 48×48；无粉色/胶囊 border/background、无可见账号标签或外链箭头。href 完整一致性由本地 source check 布尔结果 `hrefUnchanged=true` 证明，浏览器仅记录 profile id 和形状，不记录分享参数；`target=_blank`、`rel=noopener noreferrer`、本地化 title/aria、`aria-hidden`、focusable 与 ≥44px 触控尺寸通过。Tab 聚焦 10/10 观察到 2px solid、2px offset outline；无水平溢出，电话/地址/版权保留且无重叠；页面未产生小红书外部资源请求。补拍并亲看默认态页脚截图四张，标题在上、黑色图标在下且无 focus 外框。headed 尝试因容器无 X server 受限，改用同一 CLI 的 headless 截图完成视觉检查；未访问或点击外站。

Regression coverage：覆盖通用页脚和关于页独立页脚中英文、桌面/移动/768 宽度、单入口与精确 heading、SVG 实际 path/深色填充、无胶囊样式、href/target/rel/aria/title、键盘 focus-visible、横向溢出、电话/地址/版权与布局重叠。视觉证据与本次命令结果见 [output/playwright/xyy-20261008-03-r2](../output/playwright/xyy-20261008-03-r2/)，四张默认态代表截图为 `contact-zh-mobile-default-footer.png`、`contact-en-desktop-default-footer.png`、`about-zh-mobile-default-footer.png`、`about-en-desktop-default-footer.png`；源检查摘要见 [source-check-summary.json](../output/footer-social/xyy-20261008-03/r2/source-check-summary.json)。完整分享参数未写入日志或摘要。仅关闭独立 session，4322 保持运行。

Remaining risks：本地 Chromium 为模拟视口，headed 截图受当前无 X server 环境限制，未覆盖真机、Safari/微信浏览器和真实线上版本；未访问外站，因而不判断平台页面内容。未运行全量 `verify`/`verify:release`，符合本轮 R2 视觉合同；实现与 href 未由 Luna 修改。

### XYY-20261008-03 R3 — Luna 三平台页脚与微信公众号弹层独立验收

Task ID：`XYY-20261008-03`；Result：**PASS**。

Tests performed：沿重新冻结后的源码执行本地独立检查：三条 SVG path 长度为 `[3469, 597, 1220]` 且与 R3 指定参考逐字一致，无自定义脚本；小红书 href 完整一致性为 `true`（仅记录 profile id），抖音 href 精确匹配用户输入，二维码源/目标/HTTP 资源 SHA256 均为 `c9b19b7b0bc10ecbc2db4399c0076cfd111aa27ce27f53733ab06cb22df885ba`。复用 `http://127.0.0.1:4322`，`/contact` 与 `/about` GET 均返回 200，未启动或停止服务。

使用独立 Playwright session `xyy-20261008-03-r3`，每个页面均 fresh snapshot 后检查 `/contact`、`/en/contact`、`/about`、`/en/about` 的 1440×900/390×844，关于页增加 768×900，共 10 组合。每组合均通过本地化 heading、唯一三入口及顺序“小红书/抖音/微信”、精确外链安全属性、48px 入口尺寸、深色 SVG、无默认背景/边框、键盘 focus、电话/地址/版权保留、无横向溢出/重叠、无外部图片请求。微信默认收起；键盘 Space 与鼠标点击均打开，二维码实际加载 258×258 且卡片完整位于视口；关闭按钮、Esc、外部点击均关闭并可重新打开。关闭按钮和 Esc 后 focus 返回微信触发按钮；外部点击关闭后 focus 返回为 `false`，已如实记录。中英文标题、说明、alt、关闭 aria 均通过。

联系提纲使用实际 textarea 交互验证：中文与英文空文本各五项均 1 次、旧字段均 0；用实际换行构造既有内容后字段值保留、每项仍 1 次，重复点击结果稳定。未勾选同意、未提交表单、未访问或点击抖音/小红书外站。

Regression coverage：三平台通用/关于页中英文 10 视口矩阵、移动 QR 视口约束、popover 鼠标/键盘/关闭按钮/Esc/外部点击/重开、SVG 参考路径、href/target/rel/aria/title、二维码完整性与原图 hash、电话地址版权、横向溢出、中文/英文提纲。四张默认态页脚截图与两张中英文 QR 打开态截图已亲看：证据见 [output/playwright/xyy-20261008-03-r3](../output/playwright/xyy-20261008-03-r3/)，摘要见 `r3-summary.json`，源与 hash 见 [source-summary.json](../output/footer-social/xyy-20261008-03/r3/source-summary.json)。首轮严格定位、脚本三元表达式和由此产生的隐藏截图超时均保留在证据目录，均判定为验证脚本错误；最终结果只采用修正后的 10 组合与 smoke/textarea 证据。仅关闭独立 session，4322 保持运行。

Remaining risks：本地 Chromium 为模拟视口，容器无 X server，未覆盖真机、Safari/微信浏览器；未执行扫码真机验证，未访问外站，外链落点内容不在本轮结论内。外部点击关闭后的 focus 不自动回到触发按钮，已记录为实现行为观察项；合同要求记录该情况，本轮关闭/重开本身通过。未运行全量 `verify`/`verify:release`，未进行 CMS、数据库、真实询盘、提交或部署。

焦点补证（同一 Task ID）：Result：**PASS**。独立 session `xyy-20261008-03-r3-focus` fresh snapshot 后，选择通用中文 `/contact` 与关于英文 `/en/about`，分别在 1440×900、390×844 用键盘 Tab 获取三个社交控件及微信公众号 popover 关闭按钮焦点。4/4 组合、16/16 控件均 `:focus-visible=true`，computed outline 为 `2px solid rgb(10, 26, 51)`，入口尺寸 48×48；popover 打开状态下关闭按钮也由 Tab 获取并通过。证据见 [focus-visible-summary.json](../output/playwright/xyy-20261008-03-r3/focus-visible-summary.json)，亲看截图为 `contact-zh-desktop-focus-visible.png`。仅追加本证据与本日志，未改实现；session 已关闭，4322 保持运行。

### XYY-20261008-04 — Luna 通用页脚企业文化独立验收

Task ID：`XYY-20261008-04`；Result：**PASS**。

Tests performed：先以 `/contact` 1440×900 smoke 验证真实 200 返回与目标 DOM，再使用独立 Playwright session `xyy-20261008-04`，每个组合均 fresh snapshot 后检查 `/contact`、`/en/contact` 的 1440/390/768，共 6 组合。中文标题为“企业文化”，英文为“Corporate culture”；四组 `dt/dd` 顺序、标点及文案逐字符合合同，dt 为加粗，旧成立年份/规模简介在该文化块移除。六组合文化块自身无列内重叠、无横向溢出、无裁切；Logo、电话、导航、地址、三社交入口与版权保留。首页 `/` 与 `/en` 只读 GET 均返回 200。微信按钮一次抽查默认关闭、打开、二维码加载、卡片在视口内、关闭按钮关闭均通过。

为避免 element screenshot 的滚动对固定导航造成视觉伪影，另用真实 390×844 当前 viewport 将文化块置于既有导航下方并亲看中文/英文截图：中文文化块 `top=76.17,bottom=258.67`、英文 `top=76.34,bottom=349.84`，导航底部约 64px，四项与电话均完整可见。之前 element screenshot 中固定导航覆盖文化块的现象已保留在 `post-probe.txt`，分类为截图定位伪影，不作为本轮页面失败。

Regression coverage：覆盖文化文案及旧文案移除、中文/英文 1440/390/768 布局、Logo/电话/导航/地址/三社交/版权保留、微信原生二维码开关、首页中英 HTTP、页脚文化源码边界哈希。`FooterSocialLinks.astro`、`AboutMinimalFooter.astro`、`contact-enquiry.ts` 相对基线均 unchanged；摘要见 [culture-summary.json](../output/playwright/xyy-20261008-04/culture-summary.json) 与 [source-summary.json](../output/footer-culture/xyy-20261008-04/source-summary.json)。已亲看中文/英文桌面与移动默认页脚，以及真实 viewport 中文/英文移动文化区截图：证据见 [output/playwright/xyy-20261008-04](../output/playwright/xyy-20261008-04/)。未重跑 R3 全矩阵、未运行全量 typecheck/verify，未访问外站、CMS、数据库、真实询盘或部署；仅关闭独立 session，4322 保持运行。

Remaining risks：浏览器为本地 Chromium 模拟视口，未覆盖真机、Safari/微信浏览器；真实 viewport 移动截图证明文化区本身可读，element screenshot 的固定导航伪影不代表正常页面布局失败。未验证线上版本和扫码真机行为。

### XYY-20261008-05 R1 — Luna 首页统计发布状态与字段投影复测

Task ID：`XYY-20261008-05`；Result：**PASS**。

Tests performed：读取最终合同、Terra 冻结 diff、`tests/unit/homepage-cms-contract.test.ts` 和相关 Directus 测试。最终实现请求 `homepage_content` 的 `fields: ['id', 'status', 'stats']`，只接受 `published`；`draft`、成功空 singleton 和 published 空 stats 均返回 `[]`，不使用 fallback；缺失、null、archived、unknown 状态及非法 stats 均抛出 `invalid_data`。新契约测试在 `fetch` 边界解析真实 URL 的 `fields` 参数，并按字段动态投影完整记录，未返回固定完整对象。独立运行 `npx vitest run tests/unit/homepage-cms-contract.test.ts tests/unit/directus.test.ts tests/unit/directus-resilience.test.ts tests/unit/homepage-claims-contract.test.ts tests/unit/directus-error-semantics.test.ts tests/unit/directus-content-resilience.test.ts tests/unit/english-acceptance-cms.test.ts`，exit 0，7 files / 47 tests passed，见 [targeted-r1.log](../output/homepage-stats/xyy-20261008-05/luna/targeted-r1.log)。运行 `npm test`，exit 0，114 files / 729 tests passed，证明新测试被现有 Vitest glob及 `verify` 使用的 `npm test` 路径收录；原始日志保留一行工具输出 `Terminated`，但命令最终 exit 0 且汇总全绿，见 [npm-test-r1.log](../output/homepage-stats/xyy-20261008-05/luna/npm-test-r1.log)。目标源码/测试 `prettier --check`、`eslint`、`git diff --check` 分别 exit 0，见 `format-r1.log`、`eslint-r1.log`、`diff-check-r1.log`。

Regression coverage：published 记录返回 `partnerBrands` 的审核数字 `150+`，CMS value 不覆盖 Claims；draft、空 singleton、published 空 stats 在非空 fallback 下均保持 `[]`；缺失/null/archived/unknown status 与 null stats 均明确 `invalid_data` reject。既有 `directus.test.ts`、`directus-resilience.test.ts`、`homepage-claims-contract.test.ts`、`directus-error-semantics.test.ts`、`directus-content-resilience.test.ts`、`english-acceptance-cms.test.ts` 覆盖网络错误、超时、500 回退，401/403、非法 JSON/数据不回退，及英文 CMS 语义；相关 7 文件全部通过。最终源码行 `src/lib/directus-queries.ts:44-57` 与新契约投影逻辑 `tests/unit/homepage-cms-contract.test.ts:13-26,58-109` 已核对。

Remaining risks：本轮只使用本地 Vitest `fetch` mock 和测试 requester，未访问真实 Directus、网络数据库、生产环境、CMS 写入或部署；未运行 `npm run verify`/`verify:release`，但 `npm test` 全量已通过，typecheck 沿用 Terra 当前日志的 639 files / 0 errors / 0 warnings / 4 existing hints。未修改实现或正式测试，仅追加本日志与 `output/homepage-stats/xyy-20261008-05/luna/` 证据；交 Sol 进入 Nova Review。
补充核对（同一 Task ID）：只读搜索并定位 `npm-test-r1.log` 中孤立的 `Terminated`。`tests/unit/maintenance-capacity.test.ts:54-79` 明确启动 `process.kill(process.pid, 'SIGTERM')` 子进程并断言 `capacity_baseline_command_failed`；`scripts/capacity-baseline.mjs:50-54` 对该 shell 使用 `stdio: 'inherit'`，故 shell 的终止诊断会出现在 npm/Vitest 输出；实现 `:59-61,:83` 与测试断言共同完成预期非零子进程路径。该行出现在全量测试成功汇总之前，归因已确认，不是首页 CMS 测试错误。证据见 [term-provenance-r1.txt](../output/homepage-stats/xyy-20261008-05/luna/term-provenance-r1.txt)；未重跑全量、未修改实现或正式测试。

### XYY-20261008-06 R2 — Luna 首页并行 SSR 独立验收

Task ID：`XYY-20261008-06`；Result：**PASS**。

Tests performed：使用本地 loopback Directus mock 与 Astro dev SSR，固定每个 CMS 请求 200ms；修改前隔离副本与当前源码分别对 `/`、`/en` 预热后各采样 3 次。每个样本均为 5 个 CMS 请求且 `site_settings` 恰好 1 次。当前结果文件记录 baseline 中文中位 `439.11ms`、英文 `454.51ms`，修改后中文 `251.23ms`、英文 `252.04ms`；baseline settings 启动偏移约 `207.06–210.09ms`，修改后约 `0.74–1.95ms`。连续请求返回 `400-TEST-0003..0008` 与对应 `粤ICP备TEST-0003..0008号`，证明每次 SSR 都重新读取设置。实际请求、字段查询、启动/结束时序及响应值见 [ssr-comparison.json](../output/homepage-parallel/xyy-20261008-06/luna/ssr-comparison.json) 和同目录 mock NDJSON。

使用 Playwright CLI 对本地 SSR mock 页面检查中文/英文首页的 `1440×900` 与 `390×844`。四组均得到 200 页面、正确 `lang`/标题、动态电话与备案信息，英文页面保留英文内容和导航；`document.documentElement.scrollWidth <= innerWidth` 四组均为 `true`。截图见 [output/playwright/xyy-20261008-06](../output/playwright/xyy-20261008-06/)，包括 `zh-desktop-1440x900.png`、`zh-mobile-390x844.png`、`en-desktop-1440x900.png`、`en-mobile-390x844.png`。本地 benchmark/browser app 与 mock 端口已关闭；复核时既有 `4321` 仍在监听，`4322` 当时未监听，未停止或触碰既有服务。

Regression coverage：定向执行 8 个相关 Vitest 文件，exit 0，`8 files / 41 tests passed`，覆盖 Directus 内容、成功空内容、错误语义、英文 settings、首页 CMS 与 Claims 合同；目标 `prettier --check`、`eslint`、`git diff --check` 均 exit 0。Sol 已提供最终 typecheck exit 0（639 files、0 errors、0 warnings、4 existing hints），本轮未重复。未运行全量 `verify`/`verify:release`，符合本任务合同。

Remaining risks：证据只代表本机固定延迟与 loopback mock，不代表线上 TTFB、真实 CMS 权限或真实网络；browser fixture 将非 settings CMS 集合设为 503，以检查静态 fallback 页面，未访问真实 CMS/数据库，也未提交、部署或写入外部系统。实现文件、正式测试和配置未由 Luna 修改；交 Sol 进入 Nova Review。

### XYY-20261008-07 R1 — Luna Lighthouse/CrUX 独立验证

Task ID：`XYY-20261008-07`；Result：**FAIL**。

Expected：CrUX 官方 CLS p75 使用比例小数；成功 observed 必须有有效 `collectionPeriod`，并拒绝 boolean、空白、负数或非有限 p75；缺 key、NOT_FOUND、403 和网络错误需明确失败/无数据。Lighthouse 两设备应覆盖同一八路由、每路三次并以 native median 聚合；runner 对路由、样本、运行时、HTTP 和 assert 失败返回非零。

Actual：`scripts/crux.mjs:35` 将 fixture 的官方 CLS `p75=0.1` 输出为 `0.001`；缺少 `collectionPeriod` 仍输出 `observed` 且为 `null`；`true`、`"  "`、`-1` p75 均 exit 0 并输出 observed；fetch 无 timeout，永不完成的网络请求会无界等待。已确认缺 key exit 1、404/`NOT_FOUND` 输出 PHONE/DESKTOP `no_data` 并 exit 2、403 exit 1、网络异常 exit 1。Lighthouse 配置/runner loopback fixture 通过八路由、三样本 median 及各类硬失败/断言非零传播。

Reproduction：`npx vitest run tests/unit/crux.test.ts` 为 7 tests / 5 failed；`npx vitest run tests/unit/lighthouse-config.test.ts tests/unit/lighthouse-runner.test.ts` 为 2 files / 9 tests passed。测试与官方格式 fixture 均为本地 loopback，不访问外部写入。实现 `node --check`、测试 Prettier、ESLint、scoped `git diff --check` 均 exit 0。

Evidence：详细报告见 [R1 report](../output/lhci/xyy-20261008-07/luna/report-r1.md)；分配范围新增测试为 [crux.test.ts](../tests/unit/crux.test.ts)、[lighthouse-config.test.ts](../tests/unit/lighthouse-config.test.ts)、[lighthouse-runner.test.ts](../tests/unit/lighthouse-runner.test.ts)。Terra 的容量阻塞和正式 CrUX key 缺失沿合同记录，未以 fixture 冒充生产数据。

Likely affected area：`scripts/crux.mjs` 的 CLS/p75 解析、collection window 校验与 fetch 生命周期；`docs/PERFORMANCE_BASELINE.md` 的 enforce 稳定性轮数/阈值 JSON 启用条件仍不够可操作；CI 当前一个 upload-artifact 步骤包含两个设备目录，若 AC 要求两个独立下载 artifact 仍需核对。

Severity：CrUX 数据正确性为 High，任务整体按合同为 MEDIUM；错误 CLS 单位和非法 observed 会误导真实体验结论，无界 fetch 可能阻塞 CI/CLI。Lighthouse 配置/runner 当前已测范围未发现失败。

Remaining risks：Sol 后续已清理两份旧依赖并确认 `check:capacity` exit 0、约 3.2 GiB 可用；完整生产 build 与两设备 48 次采样仍待 Terra 返工后按 Sol 调度顺序执行。真实 CrUX key 未配置，生产 PHONE/DESKTOP p75 仍 unknown；未修改实现、CI、生产环境、CMS、数据库或部署。

补充构建证据（同一 Task ID）：按 Sol R2 前置合同使用 loopback CMS、空询盘配置和关闭域名跳转执行离线 `time npm run build`。既有容量 gate 实测 `freeBytes=3151908864`、`requiredBytes=3221225472`、`freeInodes=7885408`、`requiredInodes=8560`，`capacity_preflight_blocked` exit 1，耗时 0.38s；未进入 Astro build，未运行监控脚本、48 次采样或 verify:release。证据见 [build-r1](../output/lhci/xyy-20261008-07/luna/build-r1.md)。

R2 构建补证（同一 Task ID）：Sol 清理合同允许的四份历史 dist 后，容量 gate `capacity_check_ok`。同一 loopback/空询盘/关闭域名跳转命令 `npm run build` exit 0，`check-public-artifacts`、字体准备、`check-public-assets`（69 referenced、103 deployment、527 source）及 Astro server build 均通过，server built in 5.40s，shell elapsed 9.52s。`/404.html` 的 `site_settings` 仅触发既有网络 fallback。未运行监控脚本、48 次采样或 verify:release。证据见 [build-r2](../output/lhci/xyy-20261008-07/luna/build-r2.md)。

### XYY-20261008-07 R2 — Luna 完整 Lighthouse / CrUX 独立复测

Lighthouse Result：**PASS（pipeline；指标告警单列）**。使用 Node `v24.18.0`、Google Chrome `154.0.8037.57`、`LHCI_MODE=observe`、`LHCI_CHROME_PATH=/usr/bin/google-chrome`，执行 `npm run test:lhci:all` 顺序 desktop→mobile，exit 0，elapsed 15:16.87。两设备均生成 24 manifest entries、8 路由×3 样本、median summary；manifest 解析的 runtimeErrors/httpErrors 均为 0。desktop 当前24 JSON+24 HTML；mobile 当前 manifest 引用24 JSON+24 HTML，目录额外保留采样前已有4 JSON+4 HTML，未删除且不计入当前样本。原始证据副本见 [raw](../output/lhci/xyy-20261008-07/luna/raw/)，摘要与完整说明见 [lhci-r2-report](../output/lhci/xyy-20261008-07/luna/lhci-r2-report.md)。

Observe 不是“全部阈值通过”：最终 fresh mobile assertion-results 快照为 13 个 warn，包括 mobile 全8页 SEO 0.69、首页/关于 performance、产品/关于 LCP、关于 TBT。desktop 运行日志另独立打印 8 个 SEO warn；未保留独立 desktop assertion-results 快照，因此 13 不是两设备合计，也不宣称有可复核的持久化合计21。其余路由样本仍按实际 median 记录；Lighthouse TBT 不替代 INP。

Native enforce Result：**PASS（故障传播）**。不重采样，直接对本次 mobile fresh LHR 执行合法完整 threshold JSON（performance=1，其余合理宽松），`npx lhci assert --config=lighthouserc.mobile.cjs` exit 1，8 个 performance native error assertions；observe exit 0 与 enforce exit 1 结果分别保留为 [assertion-results-observe](../output/lhci/xyy-20261008-07/luna/assertion-results-observe.json) / [assertion-results-enforce](../output/lhci/xyy-20261008-07/luna/assertion-results-enforce.json)。CI R2 已拆为 desktop/mobile 两个 `always()` artifact 步骤，静态核对路径分别为 `output/lighthouse/desktop/` 与 `output/lighthouse/mobile/`。

CrUX contract Result：**PASS（本地契约）**。Terra R2 后 `npx vitest run tests/unit/crux.test.ts` 为 1 file / 14 tests passed，覆盖官方 CLS 比例、字符串 p75、URL/PHONE、合法闰日、非法日期/倒序/字符串日期、非法 p75、NOT_FOUND、403，以及真实 CLI response body 挂起并缩短 timer 后确认 `crux_api_timeout`。目标 Prettier、ESLint、`node --check scripts/crux.mjs`、scoped `git diff --check` 均 exit 0；`npm run typecheck` exit 0，645 files、0 errors、0 warnings、4 hints。

Production field data Result：**BLOCKED/unknown**。真实 `CRUX_API_KEY` 仍未配置，既有公开 PageSpeed 只读请求超时；不把本地 LH 或无响应推断为 CrUX 无样本、通过或失败。未访问真实 CMS/询盘/数据库，未部署、提交或推送。

### XYY-20261008-09 — Luna robots AI 独立验收

Task ID：`XYY-20261008-09`；Result：**PASS**。

Tests performed：读取本任务合同、`AGENTS.md`、相关 `DEV_STATE.md` 段落、Terra 交接 diff、`src/pages/robots.txt.ts`、`output/robots-ai/xyy-20261008-09/robots-before.txt`、`tests/unit/robots-policy.test.ts` 及最近相关日志。定向 `npx vitest run tests/unit/robots-policy.test.ts` exit 0（1 file / 3 tests）；`npx prettier --check src/pages/robots.txt.ts tests/unit/robots-policy.test.ts` exit 0；`git diff --check -- src/pages/robots.txt.ts tests/unit/robots-policy.test.ts` exit 0；业务 diff 独立检查 exit 0，为 0 additions / 3 deletions，删除行仅为 GPTBot 分组的 `User-agent`、`Disallow: /` 和空行。

独立启动专用 Astro dev 服务 `127.0.0.1:4399`，环境显式使用不可达 loopback CMS `DIRECTUS_URL=http://127.0.0.1:9`、空内容/联系 token、本地 `PUBLIC_SITE_URL`，未接触真实 CMS。实际 `curl -sS -D - --max-time 10 http://127.0.0.1:4399/robots.txt` exit 0、HTTP 200。响应无 GPTBot 分组、无根 `Disallow: /`；通用组与 OAI-SearchBot 组均有 `Allow: /` 及 `/admin/`、`/api/`、`/cms/`、`/preview/`、`/search?` 五项限制；Sitemap、`text/plain; charset=utf-8` 与 `public, max-age=86400` 保持。独立 Node fetch/parser 校验 exit 0，结构化结果见 [luna-validation.json](../output/robots-ai/xyy-20261008-09/luna-validation.json)，完整 HTTP 证据见 [luna-http-response.txt](../output/robots-ai/xyy-20261008-09/luna-http-response.txt)。验证后已发送 Ctrl-C 关闭本次 4399 服务；复核端口仅既有 4321 仍监听。

Regression coverage：覆盖现有三项 robots policy parser 单测、目标格式、scoped diff check、三行业务 diff 边界和实际本地 HTTP 响应/响应头/robots 分组解析。既有单测中的 GPTBot 禁止 fixture 保留为 parser 负向样例，未修改正式测试或应用实现；未运行全量 `verify` / `verify:release`，符合本次 LOW 静态变更合同。

Remaining risks：验证仅代表当前本地 Astro 服务和显式不可达 CMS 环境，未验证线上部署版本、真实爬虫抓取或代理缓存；本任务未提交、推送、部署、写入 CMS/数据库或访问外部系统。证据目录为 [output/robots-ai/xyy-20261008-09](../output/robots-ai/xyy-20261008-09/)。

### XYY-20261008-10 — Luna llms 内容独立验收

Task ID：`XYY-20261008-10`；Result：**PASS**。

Tests performed：读取任务合同、`AGENTS.md`、当前 `DEV_STATE.md` 相关段落、Terra 交接与 `src/pages/llms.txt.ts`、`llms-before.txt`、案例 fixture 及指定相关测试。定向 `npx vitest run tests/unit/claims.test.ts tests/unit/english-cases-published.test.ts tests/unit/english-case-routes.test.ts tests/unit/english-routes.test.ts tests/unit/whitepaper-content.test.ts` exit 0（5 files / 22 tests）；`npx prettier --check src/pages/llms.txt.ts` exit 0；`npx eslint src/pages/llms.txt.ts` exit 0；`git diff --check -- src/pages/llms.txt.ts docs/LUNA.md` exit 0。

使用本地案例 fixture 启动 Directus mock `127.0.0.1:4400`，仅返回 `tests/fixtures/cases.published.json` 或成功空数组；Astro 专用服务运行于 `127.0.0.1:4399`，显式使用 loopback `DIRECTUS_URL`、dummy content token、空询盘端点和 `PUBLIC_SITE_URL`，未连接真实 CMS。最终 `node /tmp/llms-content-validate.mjs` exit 0：发布案例与空案例两次真实 HTTP `/llms.txt` 均 HTTP 200，`Content-Type: text/plain; charset=utf-8`、`Cache-Control: no-store`；四项企业文化与当前 `shellCopy('zh-CN')` 值匹配，六项 Claims 值分别出现，49 个静态绝对 URL、6 个中英文动态案例 slug、14 个白皮书 URL 均通过。切换 mock 为成功 `cases=[]` 后，6 个中英文案例详情 URL 均不出现，证明空内容未静态回填。发布/空响应见 [luna-http-published.txt](../output/llms-content/xyy-20261008-10/luna-http-published.txt) / [luna-http-empty-cases.txt](../output/llms-content/xyy-20261008-10/luna-http-empty-cases.txt)，结构化结果见 [luna-validation.json](../output/llms-content/xyy-20261008-10/luna-validation.json)。验证后已关闭 4399 与 4400，复核仅既有 4321 监听。

Regression coverage：覆盖 Claims registry、发布案例英文映射/同源 Claims、英文案例路由、英文路径、14 期白皮书内容及真实 SSR HTTP 响应；保留案例动态请求、英文路径、白皮书链接和响应头契约。临时 validator 首次 exit 1 是断言漏写文化标签与值之间空格，修正后最终 exit 0，未归因应用失败。

Remaining risks：验证仅代表本地 Astro 与 loopback CMS fixture，未验证线上版本、真实 CMS、真实爬虫或外部链接可达性；未运行全量 `verify`/`build`，未提交、推送、部署或写入 CMS/数据库。证据目录为 [output/llms-content/xyy-20261008-10](../output/llms-content/xyy-20261008-10/)。

### XYY-20261008-12 — Luna 分支合并身份与 CI manifest 独立诊断

Task ID：`XYY-20261008-12`；Result：**PASS_WITH_LIMITATION**。

Tests performed：从 Git 对象重算 `f04bd1e0e7b0fb921f7031606dc417b92e033e5a` 相对唯一父提交 `0ffe149df13148d6280b5230979eb0a3d0ea26cb` 的精确差异，共 114 路径（51 added / 63 modified / 0 deleted）；与历史 `staged-verification.json` 的 114 行逐项比较，缺失、内容 SHA-256 和 Git mode 不匹配均为 0。随后从该提交隔离抽取 `scripts/create-release-manifest.mjs`、`config/cms-contract.mjs`、`config/release-contract.mjs`，执行与 CI 相同的 manifest 命令，exit 1，stderr 为 `release_manifest_blocked: cms_schema_status=candidate_unverified`，manifest 未生成。未运行全量 `verify` / `verify:release`，未启动外部 workflow。

Regression coverage：覆盖提交身份、114 文件范围、历史候选绑定、candidate_unverified fail-closed 语义、CI manifest 失败及输出文件不存在；核对 `.github/workflows/ci.yml` 的 manifest 步骤位于 audit/verify 前，及 `scripts/deploy.sh` 在容量检查、verify、SSH 前调用同一生成器。证据见 [report.md](../output/merge/xyy-20261008-12/luna/report.md)、[identity-r1.json](../output/merge/xyy-20261008-12/luna/identity-r1.json)、[ci-manifest-r1.json](../output/merge/xyy-20261008-12/luna/ci-manifest-r1.json)。

Remaining risks：当前 candidate 的 CI 绿灯条件不满足；CI 与部署共享 CMS schema release-identity 门禁。若选择最小 CI 修复，应只让 CI 在 candidate_unverified 时进行不写 release manifest 的源码/身份结构校验，保留部署脚本的真实 CMS manifest gate，并由 Terra → Luna → Nova 重新验收。原始提交历史 `verify:release` PASS 不替代本轮 CI PASS；本轮未修改实现、CI、GitHub、CMS、数据库或部署环境。

### XYY-20261008-12 — Luna 最小 CI 修复独立 QA 收口

Task ID：`XYY-20261008-12`；Result：**PASS（含已分类环境限制）**。候选为 `/home/yj/data/xyy-merge-20261008-12/candidate`，本轮只读实现并写入本证据目录。

Tests performed：在独立 node_modules、数据盘 npm cache 和容量 wrapper 下执行 `npm ci --no-audit`，exit 0，实际新增 776 packages；安装 baseline 峰值 `833388544` bytes / `41406` inodes。实际运行版本为 compression 1.8.2、proxy-addr 2.0.8、sharp 0.35.5、smol-toml 1.9.0、source-map-js 1.2.2，lockfileVersion 3。cn-font FFI runtime 大小 6145760 bytes，SHA-256 为 `db4690e3b9c4b04f6dfa5965792585c389914038f6a4c90fbe73baaf16bbf19c`，`ldd` 无缺失且 Node require 通过。fresh production audit exit 0，vulnerability total 0（prod 278 / total 888）。

使用 loopback CMS 与 dummy 接收端、数据盘短 `TMPDIR`、`CI=true` 单 worker 运行 `npm run verify:release`，exit 0：`verify` 为 114 files / 727 tests passed，E2E 为 278 tests 中 269 passed、9 skipped、0 failed，formal contract 4/4 passed，最终 Astro build 通过；该次 capacity 峰值 `741703680` bytes / `7883` inodes。8 个定向 Vitest 文件为 59/59 passed。真实压缩中断 probe exit 0，捕获 gzip created 1、closed 1、destroyed true；Sharp SVG→PNG/resize probe exit 0，输出 32×16 PNG。结构化收口见 [qa-r2-summary.json](../output/merge/xyy-20261008-12/luna/qa-r2-summary.json)。

Regression coverage：R1 真实全量记录为 17 failed / 253 passed / 8 skipped，未覆盖为本轮 PASS。日志明确记录深层 `TMPDIR` 造成 Chrome `Socket path too long`；language suggestion 另命中总 30s timeout；service-redesign-live 的一次 mobile animation event 未观察到，未改实现也未把它归因于单一根因。随后在短路径数据盘 `TMPDIR`、`CI=true`、单 worker 下对 4 个相关 spec 做受监控复测，25 passed / 1 skipped；同环境完整 R2 以 0 failures 完成。首次 compression probe 因等待 request error 而挂起并以 exit 130 保留，修正临时 probe 后才得出上述 PASS，未修改应用实现。

候选四个冻结文件 hash 未变：`.github/workflows/ci.yml` `28abedc2…b4b6b`、`scripts/validate-ci-release-identity.mjs` `a94d5f91…d23ef`、`tests/unit/ci-release-identity.test.ts` `c060555e…a8cfe2`、`package-lock.json` `eebf3042…c69a0`。candidate Git status 仅包含这四个任务文件的预期差异；主工作区既有并行修改已保留。相关证据包括 [clean-ci-r2.log](../output/merge/xyy-20261008-12/luna/clean-ci-r2.log)、[fresh-audit-r1.json](../output/merge/xyy-20261008-12/luna/fresh-audit-r1.json)、[verify-release-r2.log](../output/merge/xyy-20261008-12/luna/verify-release-r2.log)、[e2e-diagnosis-r3.log](../output/merge/xyy-20261008-12/luna/e2e-diagnosis-r3.log) 及压缩/Sharp probe 日志。

Remaining risks：R1 环境失败证据仍应保留，不能被历史或 R3 结果覆盖；本轮结论代表短 TMPDIR、CI 单 worker 的隔离环境，不代表真实 GitHub runner 的所有资源差异。未写 GitHub、CMS、数据库或部署，未提交或推送；交 Sol 进入 Nova Review。

### XYY-20261009-01 — Luna Release R4 独立 QA 收口

Task ID：`XYY-20261009-01`；Result：**PASS**。

Tests performed：正式候选由 `scripts/capacity-baseline.mjs` 外层真实监测运行 `npm run verify:release`，统一 exec session `37158` 于 2026-10-09 15:35:49 exit 0。`verify` 阶段 typecheck、lint、maintainability、assets、cache patch 通过，Vitest **118 files / 757 tests passed**；E2E 为 **278 tests、269 passed、9 skipped、0 failed**，CI 单 worker；formal contract **4/4 passed**；最终 Astro server build 通过。容量实测为 **552108032 bytes / 3838 inodes**，见 [R4 log](../output/release/xyy-20261009-01/luna/verify-release-r4.log) 与 [R4 capacity](../output/release/xyy-20261009-01/luna/verify-release-capacity-r4.json)。生产依赖 audit 由 Sol 归档于 [production-audit.json](../output/release/xyy-20261009-01/production-audit.json)，exit 0、metadata vulnerabilities total 0。Terra 交接记录其 Footer、detail-reveal 实现文件的格式检查通过；Luna 负责的两个测试文件完成目标格式检查，R4 lint 通过。

Footer QA：独立候选预览 4403 已关闭。中英文 contact/about × desktop 1440/mobile 390 的 8 组合原始结果为 7 pass、1 个 `en-contact-desktop` QR 时序失败；在既有 5000ms 内等待 `complete && naturalWidth > 0` 后仅补测该组合并通过，最终 8/8 通过，覆盖无横向溢出、社交链接、微信 popover 开关/Esc/键盘焦点/二维码及真实表单无 POST。证据为 [footer-browser-qa.json](../output/release/xyy-20261009-01/luna/footer-browser-qa.json)、[footer-en-contact-desktop-r2.json](../output/release/xyy-20261009-01/luna/footer-en-contact-desktop-r2.json) 和同目录截图。真实触摸 `tap`、桌面 click、键盘 Enter、pointerup/cancel 清理均通过 [touch-tap-probe-r3.json](../output/release/xyy-20261009-01/luna/touch-tap-probe-r3.json) / [pointer-keyboard-probe-r3.json](../output/release/xyy-20261009-01/luna/pointer-keyboard-probe-r3.json)。

Regression coverage：R1 的两个 H1 时序失败和两个 service-redesign 导航失败保留于 [report-r1.md](../output/release/xyy-20261009-01/luna/report-r1.md)；R2 主动中断及旧服务证据保留于 [report-r2-interrupted.md](../output/release/xyy-20261009-01/luna/report-r2-interrupted.md)；恢复会话时主机已重启，R3 日志停在 E2E 203 且无完成结果，具体终止时点和原因未确认，保留 [verify-release-r3.log](../output/release/xyy-20261009-01/luna/verify-release-r3.log)，未计为 PASS。R4 使用新候选服务及独立容量输出完成，未重现上述失败；新版 CMS 状态契约、动效、候选部署阻断和合法空内容语义随全量执行。

Remaining risks：证据仅覆盖隔离候选、CI 单 worker、loopback CMS fallback 和本机浏览器，不替代真实 CMS、外站账号、生产部署或数据库验证；未提交、推送、部署或写入外部系统。最终报告见 [report-r4-final.md](../output/release/xyy-20261009-01/luna/report-r4-final.md)。

### XYY-20261009-01 — Luna 隔离备份恢复 QA 准备

Task ID：`XYY-20261009-01`；Result：**BLOCKED（等待 Sol 提供成对备份路径，未执行恢复）**。

只读审阅了最新 release/external-acceptance 合同、测试站部署前置清单，以及 `deploy/postgresql/backup-directus.sh`、`restore-test-directus.sh`、`deploy/uploads/backup-directus-uploads.sh`、`restore-test-directus-uploads.sh` 和相关 CMS 合同。发现现有数据库 restore 脚本无条件查询 `homepage_stats`、`case_details`、`case_stats`、`service_stats`、`service_features` 等 legacy 表；uploads restore 只校验 SHA、归档路径安全和文件总数，未验证 `directus_files.filename_disk` 与 storage 文件的双向映射，因此未直接调用现有 restore 脚本。

已准备 [restore-qa-plan.md](../output/release/xyy-20261009-01/luna/restore-qa-plan.md) 与 [restore-qa-draft.sh](../output/release/xyy-20261009-01/luna/restore-qa-draft.sh)，并仅执行 `bash -n` 语法检查。方案限定 pair manifest、custom dump、uploads archive 均在任务私有目录；要求 SHA/字节/共同截止点/backup ID 一致、使用预拉取 digest 镜像、本机 `--internal` Docker 网络、数据库无端口发布、Directus 仅可回环发布、邮件/webhook/真实询盘无外发。验收输出仅包含实际版本、active/private/legacy 集合计数、FAQ 聚合关系计数、附件双向映射计数、资源抽样 status/bytes/hash 前缀和清理结果，不记录 PII、SQL、Token 或附件内容。

独立 AC 明确要求：custom dump 忠实恢复；legacy 表缺失可单列放行，active/private 集合不可缺失；FAQ 在恢复阶段只核对旧 contract/备份快照中的总数、空值、孤儿、重复 identity 和关系元数据是否忠实恢复，不把旧 CMS 尚未具备的目标 `faq_page` 非空或 `RESTRICT` 约束误判为恢复失败；`directus_files` 每条 metadata 与 storage 文件双向完整映射；至少三个本机 loopback asset 只读抽样；无外部连接或写入；容器、网络、临时解密/解包目录清理成功。目标 FAQ 约束留给隔离 E/G 演练及 live 后验证并输出 `target_contract_pending`。只有恢复忠实性等上述条件全部通过才可判定隔离恢复成功；当前不代表备份就绪或测试站部署完成。

Remaining risks：Sol 尚未提供准确 pair manifest/备份路径、镜像 digest 和运行时版本核对输入；因此本轮未读取备份内容、未解密、未创建容器、未连接 CMS/数据库、未产生远端或外部写入。待 Sol 提供路径并确认恢复窗口后，继续同一 Task ID 执行独立恢复 QA。

### XYY-20261009-01 — Luna cleanup R3 首轮夹具复测

Task ID：`XYY-20261009-01`；Result：**FAIL（实现问题，删除前阻断）**。

在本地 fake release root/proc 夹具运行 `node output/release/xyy-20261009-01/luna/release-cleanup-r3-qa.mjs`，`preflight=0`，`preview=1`，stderr 为 `unsafe_maintenance_permissions`；fixture 的 maintenance、tools、tools/lib 均为 `0700`，工具文件为 `0600`，没有删除任何 release。失败发生在任何 `rm` 前，故 AC20/5、plan 参数/权限/symlink、root/current/previous/pinned 变化及 cwd/exe/fd 后代 guard 尚未取得结果，不能记 PASS。

Likely affected area：`output/release/xyy-20261009-01/ops/release-cleanup-r3-remote.sh:69` 的 `((8#${mode} & 8#022 == 0))` 算术优先级；Bash 将其解析为 `mode & (mask == 0)`，合法 0700 目录被拒绝。R3 runner SHA 为 `41951225180c4fb13e22d7924b7e83dfde67685bea7c1d6f954cfc075eabfa4e`。完整 FAIL 字段与 hashes 见 [release-cleanup-r3-qa-fail.md](../output/release/xyy-20261009-01/luna/release-cleanup-r3-qa-fail.md)，原始日志见 [release-cleanup-r3-qa.log](../output/release/xyy-20261009-01/luna/release-cleanup-r3-qa.log)。

Remaining risks：本轮未修改 Terra ops 文件、未执行 SSH、未上传工具、未执行真实删除；需 Terra 交付修复后的新 SHA 后沿同一 Task ID 重新执行全部本地夹具，再决定是否交 Nova 有限 Review。

### XYY-20261009-01 — Luna cleanup R3.1 独立夹具复测

Task ID：`XYY-20261009-01`；Result：**PASS（本地隔离夹具；未执行远端）**。

Terra R3.1 runner SHA 为 `5ac729890b535734accebb74e96400839c3890039da6d45689badcb1ee6e5692`。执行 `node output/release/xyy-20261009-01/luna/release-cleanup-r3-qa.mjs`，真实 exit 0；合法 `preflight`/`preview` 生成精确 **20 candidates / 5 retained**，合法 apply 删除恰好 20 个 fake candidate，5 个固定保留版本、current、previous 保持。结构化结果见 [release-cleanup-r3-qa.json](../output/release/xyy-20261009-01/luna/release-cleanup-r3-qa.json)，日志见 [release-cleanup-r3-qa-r2.log](../output/release/xyy-20261009-01/luna/release-cleanup-r3-qa-r2.log)，PASS 报告见 [release-cleanup-r3-qa-pass.md](../output/release/xyy-20261009-01/luna/release-cleanup-r3-qa-pass.md)。

负向覆盖均发生在删除前：plan ID/path 替换、plan symlink/非 0600、root inode/current/previous/pinned 变化，以及真实 `/proc` 后代 cwd/exe/fd 引用；每项 exit 1，候选目录未减少。首轮括号优先级 FAIL 及其 exit 1 证据保留于 [release-cleanup-r3-qa-fail.md](../output/release/xyy-20261009-01/luna/release-cleanup-r3-qa-fail.md)，未被本轮 PASS 覆盖。

本地夹具仅将生产 runner 的 root-owner/inode 常量映射到临时 fake root，未修改 Terra ops 文件；未执行 SSH、远端 preflight/preview/apply、上传工具或真实删除。结果仅支持向 Nova 提交有限 cleanup Review，不证明测试站状态已改变。

### XYY-20261009-01 — Luna capture R4.1 独立夹具验收

Task ID：`XYY-20261009-01`；Result：**PASS（本地合成夹具；未执行远端）**。

Terra capture runner `output/release/xyy-20261009-01/ops/staging-cms-pair-backup-remote.sh` 冻结 SHA-256 为 `1070e4919e6816ea3bcc9113ccaf01242fca5565673f9999bb9d9186bd6f3394`。`node --check output/release/xyy-20261009-01/luna/capture-r4-qa.mjs` 与夹具实际运行均 exit 0。夹具只创建临时 loopback fake CMS/PM2/PostgreSQL、合成非 PII 上传和临时 `.env`，没有 SSH、真实数据库、远端/生产写入或 Git 操作。

Tests performed：六个场景均按合同结果完成：成功 pair exit 0，归档精确含 `manifest.json`、一个 custom dump、一个 uploads archive 共 3 个成员；manifest 校验 directus `12.1.1`、PostgreSQL client `16.15`、server `160015`、正字节数和 64 位 SHA-256（manifest JSON 592 bytes）。stop failure exit 1 且尝试恢复；backup failure exit 1 且为 `database_command_failed` 并尝试恢复；restart failure 与 restart ping failure 均 exit 1 且为 `cms_restart_or_health_check_failed`；16.14 版本漂移 exit 1 且为 `postgres_version_changed`，在 capture 前拒绝。特殊字符密码包含 `$`、`#`、`;`、`=`，dotenv/`PGPASSWORD` 校验通过且未写入日志。

Evidence：结构化结果为 [capture-r4-qa.json](../output/release/xyy-20261009-01/luna/capture-r4-qa.json)，实际日志和 exit marker 为 [capture-r4-qa.log](../output/release/xyy-20261009-01/luna/capture-r4-qa.log)，独立夹具为 [capture-r4-qa.mjs](../output/release/xyy-20261009-01/luna/capture-r4-qa.mjs)，完整 PASS 报告为 [capture-r4-qa-pass.md](../output/release/xyy-20261009-01/luna/capture-r4-qa-pass.md)。

Remaining risks：本轮不证明加密 staging pair 存在、可用受保护 key 解密、或在隔离 Docker 中恢复成功；真实 PM2/PostgreSQL、附件 UUID 映射、真实备份和外部环境仍待收到准确 cipherpath 后按恢复 QA 合同执行。未执行远端、生产、CMS、数据库写入、部署或应用实现修改。

### XYY-20261009-01 — Luna capture R4.1 guard 回归

Task ID：`XYY-20261009-01`；Result：**PASS（本地合成夹具；未执行远端）**。

Terra 当前 capture runner SHA-256 为 `a666df61d396996af3a028cac59a64303b29584c7f20ceca448780d3d416b198`，已包含 uploads symlink 与非 regular entry（FIFO/device）防护。Luna 独立夹具 `node --check` 与完整运行均 exit 0，七场景全部按合同完成：原成功 pair、stop/backup/restart/ping 故障、16.14 拒绝均保持结果；新增 synthetic FIFO 在 capture 前 exit 1，错误为 `uploads_unsafe_entry_present`。静态断言确认 symlink guard 和 `! -type f ! -type d` guard 均存在；后者覆盖 FIFO/device 类条目。成功 pair 仍为精确 3 成员，manifest 版本、bytes/hash 与特殊字符 dotenv 检查通过，日志无密码。

Evidence：结构化结果 [capture-r4-qa.json](../output/release/xyy-20261009-01/luna/capture-r4-qa.json)、新增运行日志 [capture-r4-qa-r2.log](../output/release/xyy-20261009-01/luna/capture-r4-qa-r2.log)、夹具 [capture-r4-qa.mjs](../output/release/xyy-20261009-01/luna/capture-r4-qa.mjs)、报告 [capture-r4-qa-r2-pass.md](../output/release/xyy-20261009-01/luna/capture-r4-qa-r2-pass.md)。当前 Sol-owned `capture-pair.sh` 仍固定旧 runner SHA `1070e491...`，已通知 Sol 同步后再使用；Luna 未修改该脚本。

Remaining risks：夹具不证明真实加密 pair、真实 device node、staging 数据或隔离恢复成功；restore runner 仍待准确 cipherpath。

### XYY-20261009-01 — Luna 隔离恢复执行器准备 R4.1

Task ID：`XYY-20261009-01`；Result：**BLOCKED（cipher 未到，未执行恢复）**。

已准备 [restore-qa-runner.sh](../output/release/xyy-20261009-01/luna/restore-qa-runner.sh)，强制只接受任务私有 `private-backups/` 下的 cipher、既有 0600 key、0700 `private-restore/` 和核准 digest 镜像；解密 pair、manifest/bytes/hash、outer/uploads 归档路径与成员类型、`pg_restore --list` 均在 Docker 前完成。执行器使用 internal-only Docker network，PostgreSQL 不发布端口，Directus 仅 `127.0.0.1:18059`，restore 使用 `--exit-on-error --no-owner --no-acl`，附件以 DB `filename_disk` 与 storage 文件双向集合校验，日志只记录版本/计数/状态，不输出 PII、SQL、Token 或附件内容；退出时清理容器、network 和 private-restore 临时目录。

验证：`bash -n` exit 0；缺失 cipher 门禁实际 exit 2，证据为 [restore-qa-preflight.log](../output/release/xyy-20261009-01/luna/restore-qa-preflight.log)。当前没有读取备份、解密、创建容器、连接数据库或启动 Directus；待 Sol 提供准确 cipherpath 后才运行，当前不代表恢复 PASS。

R4.2/R4.3 执行器修正：cipher sidecar 与 Sol metadata 的 path/bytes/SHA 现做三方比对；manifest 时间可解析且顺序有效；legacy 表先存在性判断再查询计数，active/private 缺失硬失败；`pg_restore --list` 在 PostgreSQL 容器内执行；成功写脱敏 state 并暂留容器/network/private workdir 给 Sol E/G，失败清理并用 `docker rm -f -v`；Directus asset HTTP/hash 抽样规则为至少3个、总数少于3时全量；signal trap 先 exit1 再由 EXIT trap 清理；uploads 成员严格限定 `uploads`/`uploads/...`，拒绝 `.`、`..`、双斜线和根外路径。真实首次/复跑已完成解密与 PG restore，但附件映射发现 DB 2、storage 5、未引用3，未到 HTTP 抽样；证据见对应 restore-qa 日志，当前结论 FAIL。

### XYY-20261009-01 — Luna 真实隔离恢复 QA

Task ID：`XYY-20261009-01`；Result：**FAIL**。

真实 cipher preflight 通过：556132 bytes、SHA-256 `f3fe4e5a13ba46feccd83a6a4095a010c75f6b3d3c42c923b6179ef9d5f9f8f0`、0600、sidecar 与 metadata 一致。manifest pair ID 为 `xyy-20261009-01-20261009T082731Z`，window `08:27:31Z–08:27:32Z`，Directus `12.1.1`，PG client/server `16.15`/`160015`；database/uploads bytes/hash 均匹配。三次真实 runner 均在失败后清理容器和临时目录，最终修正版日志仍 exit 1。

PG custom dump 在 internal-only Docker 中恢复成功；active/private 集合可读，legacy 集合均存在。FAQ 观察为 `faqs=100`、`faq_pages=17`、null relation/orphan/duplicate page key/duplicate content key 均 0。附件门禁失败：`directus_files=2`，storage regular files=5，DB missing=0，storage unreferenced=3，duplicate=0；因此未启动 Directus，也未执行 HTTP asset 抽样。私有诊断确认 3 个 extra 均为 regular：两个 AVIF、derived-like 命名模式；一个 5-byte extensionless ASCII；三者均无 exact DB filename 或 content-hash 关联。未把它们伪造为 Directus thumbnail/cache/.gitkeep，未删除或修改任何文件/数据库。

Evidence：[restore-qa-fail.md](../output/release/xyy-20261009-01/luna/restore-qa-fail.md)、[restore-qa-20261009T082940Z-62471.log](../output/release/xyy-20261009-01/luna/restore-qa-20261009T082940Z-62471.log)、[restore-pair-metadata.json](../output/release/xyy-20261009-01/luna/restore-pair-metadata.json)。详细 names/hash 仅保存在任务私有 `/home/yj/data/xyy-release-20261009-01/private-restore/attachment-diagnosis.json`（0600）。

Likely affected area：测试站 uploads 与 `directus_files` 备份不一致，可能含派生或残余文件，但当前证据不足以证明其生命周期；runner 按合同 fail-closed。Severity：**High**，阻断恢复成功和后续 E/G；无远端部署、CMS 写入或生产操作。

### XYY-20261009-01 — Luna capture caller 当前身份独立验收

Task ID：`XYY-20261009-01`；Result：**PASS（本地 fake 路径/SSH/GPG；未执行远端）**。

Sol 已同步 caller：`capture-pair.sh` SHA-256 `fc5dbe1c828412d2b918b2d88f10756547612716d2369d3dee65cdd6ff704539`，其 embedded runner SHA 与当前 Terra runner `9309b88903d4348ea0263bb06c917f299b5fd4d3ee5ca2543f657d9e2a60174e` 一致。Luna 独立替身 `node --check`/运行 exit 0，7 项均通过：成功 sidecar/archive hash 与 metadata；key-root symlink、已有 archive、已有 sidecar、dangling archive 均在 pipeline 前拒绝；fake SSH exit 7 与 fake decrypt exit 9 均不 rename partial。

Evidence：[capture-pair-qa-pass.md](../output/release/xyy-20261009-01/luna/capture-pair-qa-pass.md)、[capture-pair-qa.json](../output/release/xyy-20261009-01/luna/capture-pair-qa.json)、[capture-pair-qa-r3.log](../output/release/xyy-20261009-01/luna/capture-pair-qa-r3.log)。此前 Terra 变更期间 stale expected SHA 的失败记录保留于 [capture-pair-qa-fail.md](../output/release/xyy-20261009-01/luna/capture-pair-qa-fail.md)，不代表当前 caller 缺陷。未读取真实 key、未 SSH、未写 private-backups、未执行外部操作。

### XYY-20261009-01 — Luna capture caller 独立 gate

Task ID：`XYY-20261009-01`；Result：**FAIL_WITH_LIMITATION（caller 身份漂移）**。

当前 `capture-pair.sh` SHA-256 为 `dea4745edec...f52f2549`，内嵌 expected runner SHA 为 `a666df61...416b198`；Terra 最新 runner 实际为 `9309b889...2a60174e`，所以未修改的 workspace caller 在身份门禁处 exit 1，未进入 SSH/GPG pipeline。失败报告为 [capture-pair-qa-fail.md](../output/release/xyy-20261009-01/luna/capture-pair-qa-fail.md)。

为验证 caller 其余合同，Luna 在临时替身中仅将 expected 行对齐当前 runner，并将 key/backup 路径、SSH、GPG 全部替换为本地 fake；七项结果均符合预期：成功 sidecar/hash、key-root symlink、archive/sidecar collision、dangling archive 拒绝、SSH pipeline exit 7、decrypt exit 9 且不 rename。结构化结果为 [capture-pair-qa.json](../output/release/xyy-20261009-01/luna/capture-pair-qa.json)，其结果明确为 `PASS_WITH_IDENTITY_LIMITATION`，不替代 workspace caller PASS。无真实 key 读取、SSH 连接、外部写入或备份生成。

Terra runner 当前版本再次独立复测：SHA-256 `9309b88903d4348ea0263bb06c917f299b5fd4d3ee5ca2543f657d9e2a60174e`，本地 fake PM2 提供 exact online/cwd/exec/listener identity 后，七场景（成功 pair、四故障恢复、16.14 拒绝、FIFO 拒绝）exit 0；证据 [capture-r4-qa-r3.log](../output/release/xyy-20261009-01/luna/capture-r4-qa-r3.log)，报告 [capture-r4-qa-r3-pass.md](../output/release/xyy-20261009-01/luna/capture-r4-qa-r3-pass.md)。该 PASS 不覆盖 caller 当前 expected SHA 漂移。

### XYY-20261009-01 — Luna 最终候选两文件独立复测

Task ID：`XYY-20261009-01`；Result：**PASS**。

Tests performed：在最终候选 `/home/yj/data/xyy-release-20261009-01/candidate` 执行指定命令 `TMPDIR=/home/yj/data/xyy-release-20261009-01/t ./node_modules/.bin/vitest run tests/unit/ci-release-identity.test.ts tests/unit/release-deployment.test.ts`，exit 0；Vitest 报告 **2 files passed、19 tests passed**。原始日志与退出码见 [target-tests.log](../output/release/xyy-20261009-01/luna-final/target-tests.log) 和 [target-tests.exit](../output/release/xyy-20261009-01/luna-final/target-tests.exit)。

Regression coverage：覆盖 CI release identity 的精确身份、非法 SHA/时间戳/环境、未验证 CMS candidate 阻断、verified manifest 创建，以及部署前 worktree、release identity、CI 权限和 Directus 隔离契约；本次仅执行这两份最终候选测试，不重复完整 verify、浏览器或部署验证。

Remaining risks：结果仅证明最终候选中上述 19 项定向测试通过；不替代 Sol 已执行的完整 `verify:release`、Nova review、测试站部署后检查或真实 CMS/生产环境验证。本轮未修改实现或测试，未执行远程写入、真实 API、数据库、CMS 或部署操作。

### XYY-20261009-01 — Luna 测试站上线后公开页独立 QA

Task ID：`XYY-20261009-01`；Result：**PASS**。

Tests performed：针对 Release `40591be3f362e81eed13ccf7a129fa22efc55932/release20261009T091340Z-40591be`，测试站公开页 `/`、`/en/`、`/contact`、`/en/contact` 在 1440×900 桌面与 390×844 移动共 8 组均 HTTP 200、H1 可见、无文档/body 横向溢出、无致命 pageerror。代表截图为 [zh-home-desktop.png](../output/playwright/xyy-20261009-01-staging-luna/zh-home-desktop.png) 与 [zh-contact-mobile.png](../output/playwright/xyy-20261009-01-staging-luna/zh-contact-mobile.png)。完整 8 组结构化结果见 [public-qa.json](../output/release/xyy-20261009-01/luna-final/public-qa.json)。

补证：仅对中文联系页桌面与英文联系页移动两组验证页脚二维码按钮打开、二维码图片在既有 5000ms 预算内完成加载、Esc 关闭；点击 `插入填写提纲` / `Insert enquiry outline` 后，textarea 分别包含 `日均发货单量`、`B2B还是B2C模式` / `Average daily shipments`、`Business model (B2B or B2C)`。两组均无 POST、无 pageerror。R1 原始时序探针与 R2 修正后 PASS 证据见 [qr-outline-supplement-r1.json](../output/release/xyy-20261009-01/luna-final/qr-outline-supplement-r1.json)、[qr-outline-supplement-r2.json](../output/release/xyy-20261009-01/luna-final/qr-outline-supplement-r2.json)。未提交表单、未点击外部社交链接、未写 CMS 或其他外部系统。

Remaining risks：本轮为上线后公开页只读验证，覆盖指定 8 组及 2 组补证；不替代后台/CMS、真实表单提交、生产主站或数据库验证。此前 R1 `naturalWidth` 立即读取为 0 的记录保留，原因是探针时序；在既有 5000ms 图片加载等待内复测 R2 通过，未修改应用实现。

### XYY-20261010-04 — Luna 移除服务选择入口独立验收

Task ID：`XYY-20261010-04`；Result：**PASS**。

Tests performed：按合同复用 4322 本地源码服务，执行 `PLAYWRIGHT_PORT=4322 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261010-04/e2e npx playwright test tests/e2e/consultation-service-finder.spec.ts --workers=1`。首轮 chromium 几何用例因 `page.evaluate` 时页面导航上下文被销毁而 exit 1（7 passed、1 failed）；mobile 4/4 通过。保留首轮失败 trace/screenshot 后，以相同命令重试（独立 `e2e-rerun` artifacts）exit 0，最终 **8 passed**（chromium 4/4、mobile 4/4）。失败提交保留字段与重试、案例上下文、填写提纲、1200 字上限及四宽几何均通过，所有提交请求由 spec route mock。

独立 Playwright CLI session `xyy-20261010-04-luna7` 先 `open` 再 `snapshot`，随后检查 `/`、`/en`、`/product`、`/en/services`、`/contact`、`/en/contact` 的 1440×900 与 390×844，共 12 组：HTTP **12/12 200**、H1/主要内容 **12/12 可见**、文档无水平溢出 **12/12**、目标文案/服务选择块/`#service-finder` 锚点 **0/12**、pageerror **0**。首页手机在图片加载等待 3000ms、滚动到第一段服务 `h2[1]` 并再等待 2000ms 后补拍，中文/英文服务标题及内容清晰可见；联系页截图滚动至 `#contact-form`。六路由双端截图与结构化结果见 [page-checks.json](../output/playwright/xyy-20261010-04/luna/page-checks.json) 和 [output/playwright/xyy-20261010-04/luna](../output/playwright/xyy-20261010-04/luna/)。首轮/重试摘要见 [e2e-summary.txt](../output/playwright/xyy-20261010-04/luna/e2e-summary.txt)。

独立执行 `npx vitest run tests/unit/conversion-source.test.ts`，exit 0（1 file、7 tests）；目标文件 `npx prettier --check ...` exit 0；目标 `git diff --check` exit 0。静态确认专属组件/样式已删除，目标文案、块和锚点在 scoped source 命中 0。Terra 提供的本次 typecheck 结果为 exit 0（647 files、0 errors、0 warnings、4 existing hints）。Luna 未修改应用实现或正式测试，仅写入本目录证据与本日志。

Regression coverage：中英文首页、产品/服务页、联系页删除入口；联系页联系方式、表单、填写提纲、查询参数解析、案例上下文、失败保留输入与成功重试；四宽表单几何；桌面/移动主要内容可见、无水平溢出和无 pageerror；llms 目标失效链接及 scoped target scan 均无残留。

Remaining risks：本地 Chromium 模拟视口，未覆盖真机、Safari/微信浏览器；未直接执行真实 CMS/数据库操作、未测试生产站，未提交真实表单，未部署/提交/推送。首轮导航上下文竞态已在同命令重试通过，原始失败证据保留，不代表当前实现回归。

### XYY-20261010-05 — Luna 提交前 verify 独立门禁

Task ID：`XYY-20261010-05`；Result：**PASS**。

Tests performed：按合同使用既有容量基线 `/home/yj/data/website/output/release/xyy-20261009-01/luna/verify-release-capacity-r4.json`，隔离 `TMPDIR` 与 Playwright artifacts，并将 Directus/询盘地址指向本地无效测试地址，执行 `CI=true npm run verify`。命令 exit **0**，原始日志见 [precommit-verify.log](../output/release/xyy-20261010-05/luna/precommit-verify.log)，退出码见 [precommit-verify.exit](../output/release/xyy-20261010-05/luna/precommit-verify.exit)。

本次门禁结果：Astro typecheck **647 files / 0 errors / 0 warnings / 4 hints**；ESLint 通过；maintainability **819 project files**；public/deployment assets **69/103** 检查通过；cache patch 检查通过；全量 Vitest **119 files / 762 tests passed**；capacity check、资源检查与 Astro server build 均通过，build 最终输出 `Complete!`。日志保留一行 `Terminated`，但随后 Vitest 汇总为全绿且总命令 exit 0，未将该诊断误报为失败。

Regression coverage：本次 `npm run verify` 覆盖当前候选的类型、Lint、维护性预算、公共资源、缓存语义、全量单测和生产构建；未运行额外全量 E2E。工作区回读未发现由 verify 产生的已跟踪构建/测试产物或范围外实现修改；既有任务修改与并行角色文档保持不变。未读取或打印真实 `.env`，未操作 4321/4322、CMS、数据库、真实表单或外部系统。

Remaining risks：本次只证明本地隔离环境的提交前 verify，通过后仍需 Nova 发布前审查、标准部署脚本内 `npm run verify:release`、测试站部署及上线后独立浏览器 QA；未据此宣称已提交、部署或推送。

### XYY-20261010-05 — Luna staging 上线后独立 QA

Task ID：`XYY-20261010-05`；Result：**PASS**。

Tests performed：针对 staging `https://wz.tomatopia.top`，核对应用 source SHA `eb05b8fb95e87fbd8895224e67d9b3a3cd23e043`、release `20261010T071221Z-eb05b8f`、schema `2026-10-cms-maintenance`。使用独立 Playwright CLI session，先以 `about:blank` 打开并 snapshot，再安装仅允许 GET/HEAD 的 route guard；只读检查 `/`、`/en`、`/product`、`/en/services`、`/contact`、`/en/contact` 的 1440×900 与 390×844，共 12 组。12/12 HTTP 200，12/12 H1 与主要内容可见，12/12 无文档横向溢出，目标文案/服务选择块/`#service-finder` 锚点均为 0，pageerror 为 0；非 GET/HEAD 请求拦截列表为空。中文/英文联系页 4/4 组合均看到 `form#contact-form` 与 `400-6865-156` 联系方式。首页截图等待图片/动画后滚动至第一段服务内容，联系页截图滚动至 `#contact-form`；代表桌面/移动截图已目视复核。

证据：结构化结果见 [online-checks.json](../output/release/xyy-20261010-05/luna/online/online-checks.json)，CLI 原始输出及退出码见 [online-cli.log](../output/release/xyy-20261010-05/luna/online/online-cli.log) 与 [online-cli.exit](../output/release/xyy-20261010-05/luna/online/online-cli.exit)，12 张截图位于 [online evidence](../output/release/xyy-20261010-05/luna/online/)。本轮未提交表单、未执行真实 POST、未直接操作 CMS/数据库、未操作本地 4321/4322。

Regression coverage：覆盖已发布移除服务选择入口的中英文首页、产品/服务页及联系页；目标按钮、文案、模块与锚点持续消失；联系信息与表单可见；桌面/移动 HTTP、H1、主内容、横溢和脚本异常均通过。此前提交前 `npm run verify` 的 647 文件 typecheck、119 files/762 tests 与 build 结果见本 Task ID 前一段及对应 `precommit-verify` 证据。

Remaining risks：本轮仅验证 staging 公网只读页面，不覆盖真机、Safari/微信浏览器、生产站、真实表单提交或 CMS/数据库写入；未扩展到合同外路由或外部链接。

### XYY-20261010-08 — Luna 基础内容初始化独立验收

Task ID：`XYY-20261010-08`；Result：**PASS（本地隔离，R2 复测通过）**。

Tests performed：独立新增 `tests/fixtures/cms-initialization.ts` 与三份 `cms-initialization-acceptance*.test.ts`，使用12集合白名单的内存/loopback HTTP 模拟器。集中定向 Vitest 首轮 **18 files / 135 tests passed**；覆盖默认预览与check只GET、空数据171行显式apply、FAQ关系、回读ready、二次零内容写入、编辑/草稿/留空保护、`id:null`空默认Singleton、已保存空Singleton保护、400/401/403/500/非法响应/重复身份/缺FAQ主键预检零写、写后缺项非成功、未知参数与缺凭据无网络、种子/英文绑定/原生产指纹回归。所有新初始化请求均受fixture端点白名单约束，无news/private/legacy/Schema/permission请求。

独立追加 `fields=*` 却缺 `id` 的Singleton响应回归，首次真实复现 **FAIL**：`{key:'main',status:'draft'}` 被当成新记录PATCH并报告ready。已返回Sol，由Terra修复；Luna最终复测faults文件 **13/13 PASS**（包含新增回归），未自行修改实现。类型首轮另发现本人fixture与Terra测试各一项TS7053，分别由所有者修复；最终Astro check **660 files / 0 errors / 0 warnings / 4 existing hints**。目标Prettier、ESLint、维护性 **832 files** 与 `git diff --check` 均通过。没有运行完整verify、发布构建或全量E2E。

Browser evidence：使用专用Astro dev `127.0.0.1:4398` 与合成CMS `127.0.0.1:4408`，双语cases、产品/服务、鞋服云仓、联系、白皮书 × 1440×900/390×844 共 **20/20 PASS**。案例四组均6卡、6张本地封面decode成功，英文卡片无中文；白皮书四组均14条；联系页表单与电话四组齐全；全部HTTP200、H1/正文非空、无横向溢出、无pageerror。随后补测 `/about`、`/en/about` 双端 **4/4 PASS**：公司概述非空，历史10、仓点12、荣誉15、FAQ8，16次面板打开均可见且文字非空。合成CMS共91次请求，全部GET，禁止集合/路径0；浏览器外部或写请求0。

隔离方式：Astro/Vitest专用配置 `envDir:false`；运行时preload禁用 `process.loadEnvFile` 并限制fetch到loopback，使用最小环境与虚拟Token；未读取真实.env。浏览器使用已缓存Playwright CLI，未安装依赖，命名会话只允许loopback GET/HEAD。首次Astro配置URL类型错误和历史output目录watch ENOSPC属于验收harness问题，修正专用配置后启动成功；About首次networkidle等待因背景视频超时，改用load事件后4组通过，未修改应用或放宽内容断言。

证据：[luna-validation.json](../output/cms-initialization/xyy-20261010-08/luna-validation.json)、[target-tests.log](../output/cms-initialization/xyy-20261010-08/target-tests.log)、[singleton-projection-r1.log](../output/cms-initialization/xyy-20261010-08/singleton-projection-r1.log)、[singleton-projection-r2.log](../output/cms-initialization/xyy-20261010-08/singleton-projection-r2.log)、[typecheck-r3.log](../output/cms-initialization/xyy-20261010-08/typecheck-r3.log)、[browser-results.json](../output/cms-initialization/xyy-20261010-08/browser-results.json)、[about-results.json](../output/cms-initialization/xyy-20261010-08/about-results.json)。已目视复核中文案例桌面、英文案例手机、中文About仓网桌面及英文About仓网手机代表截图；全套截图位于同目录。本次日志新增段落与Prettier输出一致；整份LUNA日志的历史空行/下划线格式差异保留，不扩大修改历史记录。

Remaining risks：仅代表本地模拟HTTP和Chromium视口验证，不代表真实新服务器已初始化或真机效果。未访问外部服务器、真实CMS/数据库/询盘，未提交、推送、部署或修改权限。验收结束已关闭本任务4398/4408与命名浏览器 `xyy-20261010-08-luna`；复核原4321/4322仍监听，其他会话保持。既有与并行实现改动完整保留。

### XYY-20261010-09 — Luna GitHub 同步前完整 verify 门禁

Task ID：`XYY-20261010-09`；Result：**PASS（R2，本地隔离候选）**。

Tests performed：将当前1544份受版本管理/本次新增文件按原字节与mode复制到ignored候选目录，不复制真实.env。复用已安装依赖和任务05使用的真实容量基线，项目/TMPDIR/测试产物均位于设备66310；R2可用63013957632 bytes、5747616 inodes，门槛3221225472 bytes、4798 inodes，preverify/prebuild容量门禁实际通过，未使用测量或跳过标志。以最小环境、两个不同虚拟Token、Directus/询盘loopback地址、npm offline与禁止外部fetch的preload，实际运行 `CI=true npm run verify`。

R2于 `2026-10-10T11:09:37.280Z–11:10:53.250Z` 完成，exit **0**：Astro typecheck **660 files / 0 errors / 0 warnings / 4 existing hints**；ESLint通过；maintainability **832 project files**；公共/部署资源 **69/103**（扫描526源码文件）；本地缓存补丁检查通过；全量Vitest **125 files / 836 tests passed**；Astro SSR build输出 **Complete!**。日志中的单行 `Terminated` 来自测试运行期间，随后完整Vitest汇总与总命令均成功，不作实现失败判断。

R1隔离失败已保留：最初复用整个node_modules软链接，导致候选的 `require.resolve('http-cache-semantics')` 指向原仓vendor路径，cache-patch以 `runtime_does_not_resolve_local_patch` exit1；尚未运行单测/build。经Sol同意，R2仅把既有依赖复制进新的隔离候选并保留相对vendor链接，未安装依赖、改动原依赖或实现，随后从头重跑完整verify通过。

Candidate identity：R1/R2的1544文件all-files SHA-256均为 `cec2907f8ff482a2a29c03d02591a7e5f52c9852320cdfcc041f7b9d8a233d24`；排除可追加记录文档后的runtime digest为 `7363cc6a19b1f37a74b76d96f27befa0c9d551bededcac84127e018e7a7ff36e`。验证完成后逐文件比对候选与原始manifest、当前工作区的字节和mode，均无差异；本条日志在该比对之后追加，不改变已验证业务代码。证据见 [candidate-check.json](../output/git-sync/xyy-20261010-09/luna/candidate-check.json) 与 [candidate-r2-manifest.json](../output/git-sync/xyy-20261010-09/luna/candidate-r2-manifest.json)。

Evidence：[verify-r2.log](../output/git-sync/xyy-20261010-09/luna/verify-r2.log)、[verify-r2.exit](../output/git-sync/xyy-20261010-09/luna/verify-r2.exit)、[verify-r2-command.json](../output/git-sync/xyy-20261010-09/luna/verify-r2-command.json)、[verify-r2-result.json](../output/git-sync/xyy-20261010-09/luna/verify-r2-result.json)、[capacity-preflight-r2.json](../output/git-sync/xyy-20261010-09/luna/capacity-preflight-r2.json)；首轮原始失败保留为同目录 `verify.log` / `verify.exit`。

Remaining risks：仅证明本次候选通过完整本地verify，不代表GitHub CI、推送或部署成功；未重复任务08浏览器、不运行verify:release。Luna未改实现/配置、Git暂存/提交、真实.env、CMS/数据库/表单或外部系统；未启停原4321/4322，最后复核两端口原PID仍监听。交Sol → Nova候选复核后再由Sol操作正常提交/推送。

### XYY-20261010-15 — Luna 英文仓配详情独立验收

Task ID：`XYY-20261010-15`；Result：**PASS（跨境标题空格缺陷经R2定向复测通过）**。

Tests performed：基线 `/home/yj/data/website`、HEAD `0ff161f9cef3e124169d5ba2c0cd3b45c34affae`，沿用本任务已完成的独立integration **6 files / 43 tests PASS**，覆盖source绑定、空值及变化源边界，未无变更重复运行。全部实现冻结后，独立执行英文分组及四份中文redesign测试 **5 files / 24 tests PASS**；Astro check **679 files / 0 errors / 0 warnings / 4 existing hints**；55个src/tests范围文件的ESLint与Prettier、maintainability **851 files**、`git diff --check`均通过。未运行全量verify、build或发布门禁。

Browser evidence：专用本地Astro `127.0.0.1:4515`、合成CMS `127.0.0.1:4516`，Playwright CLI命名会话完成四个新英文详情×1440×900/390×844共 **8/8** 组合；HTTP200、单一H1、正文/媒体/5条FAQ完整，main正文及alt/aria-label等属性无中文泄漏，标题与description为英文，canonical/hreflang精确，无横向溢出。**40次FAQ实开、16次hero/bottom联系CTA实点、8次中英文往返切换**通过；联系页保持 `/en/contact`、对应 `from`、入口标记和 `#contact-form`，Service预选 `cloud-warehouse` / Apparel fulfilment，未提交表单。对应中文页H1/正文/区块及5条FAQ保持，无横溢。总览双端 **16次真实点击**均到八个不同详情，第1和第5项路径及H1不同；四项页脚、sitemap与llms入口齐全。原完整浏览器矩阵的非loopback/写请求、pageerror、consoleerror均为0，R2标题补测无pageerror或被拦截请求。

视觉复核发现跨境英文桌面H1实际显示 `domesticwarehouse` 粘连，已判FAIL并交Sol→Terra；仅 `CrossborderPage.astro` 英文标题补空格。Luna未改应用，实现修复后仅补跨境1440/390标题DOM空格、可见文字、无横溢与新 `hero-r2.png` 截图，并复验该文件格式/Lint/diff，全部通过。旧FAIL截图、`visual-findings-r1.json`及其余原成功截图均保留；最终报告仅用R2替换标题补测项。其余54文件与旧freeze完全一致，R2该文件SHA为 `3b57ed0e41330040eff31764c84e9008345348cc5806aea1f65eace2df08ac22`；55文件R2清单SHA为 `7cc0d58e36c515d53408e0c91d771b1dc673a9e1bf1f17ad27438561795df6fe`，未覆盖旧清单。

隔离与工具修正：最小显式环境、Vite `envDir:false`、preload禁用loadEnvFile并阻断外部fetch，浏览器只允许loopback GET/HEAD；合成CMS两阶段共299次请求全部GET。初始Astro入口路径及CLI结果状态捕获错误仅修正验收工具，原日志保留。sitemap首轮因旧mock未提供news而按403返回500，补合法空news模拟响应后复测200且四链接齐全，应用fail-closed行为未改。验收结束已关闭4515/4516与 `xyy-20261010-15-luna`，原4321/4322仍为PID1548/30469。

Evidence：[final-report.json](../output/english-services/xyy-20261010-15/luna/final-report.json)、[gates.json](../output/english-services/xyy-20261010-15/luna/gates.json)、[source-freeze-r2-check.json](../output/english-services/xyy-20261010-15/luna/source-freeze-r2-check.json)；页面/CTA/语言结果为同目录 `browser-layout-1440.json`、`browser-layout-390.json`、`browser-overview-1440.json`、`browser-overview-390.json`、`browser-retitle-1440.json`，后者包含双端R2补测；全部截图位于 [本轮Playwright证据](../output/playwright/xyy-20261010-15/)。已亲看跨境R1/R2、华南手机、华东双端、直播桌面及手机FAQ代表图。

Remaining risks：本地合成CMS与Chromium模拟视口验证，不代表真实CMS、真机、Safari/Firefox或部署后效果；未连接真实CMS/数据库/线索、未发送真实询盘、未提交/推送/部署。Luna仅写本角色日志与ignored验收工具和证据，保留其他角色修改，交Nova复核。

#### XYY-20261010-15 — R3：MCN 分组及华南地址定向复测

Result：**PASS**。针对Nova新增的两个finding，待Sol最终冻结后独立执行 `service-redesign-live.test.ts` 与 `english-regional-service-groups.test.ts`，**2 files / 13 tests passed**，包括独立中英文MCN标签分组断言；`live-content.ts`、`SouthNetworkNodes.astro`、`service-redesign-live.test.ts` 三文件ESLint、Prettier、diff检查均exit0。既有R2报告和67项前轮检查证据保持，未重跑其余integration或完整页面矩阵。

本地隔离模拟CMS复用4515/4516，华南英文/中文×1440/390共 **4/4 PASS**：英文桥头仓地址完整包含 `Changping Qiaotou, No. 2, Duobao Road, Qiaotou Town, Dongguan`；中文仍精确为“东莞市桥头镇多宝路2号常平桥头”。两种语言的地址文字Range均在视口可见范围内，无横向溢出；英文main无中文泄漏；HTTP200、blocked/pageerror/consoleerror均为0。亲看英文桌面与手机地址截图，四张截图均使用新 `south-qiaotou-address-*-r3.png` 文件名，未覆盖R2图片。12次模拟CMS请求全部GET，无真实系统访问。

最终核对root R3冻结清单56文件全部匹配，manifest SHA-256 `212a4afcc7ab8ad979676548f3e61fa0e7381342b59abb60fbb38dda0757cd0f`；相对R2仅两份实现文件变化，清单新增本次修改的live测试文件。证据为 [R3 final-report.json](../output/english-services/xyy-20261010-15/luna/r3/final-report.json)、同目录 `gates.json`、`unit.log`、`browser-address.json` 及四张 [本轮地址截图](../output/playwright/xyy-20261010-15/)。已关闭本轮命名浏览器和4515/4516，原4321/4322保持；未改应用、测试实现或Git状态，未提交、推送或部署。限制仍为本地合成CMS与Chromium模拟视口。

### XYY-20261010-16 — Luna main 提交前完整门禁

Task ID：`XYY-20261010-16`；Result：**PASS（第一阶段，本次隔离候选）**。

Tests performed：在数据盘ignored目录建立1565份源码/文档的独立候选，基线HEAD `0ff161f9cef3e124169d5ba2c0cd3b45c34affae`。不复制真实.env，以 `cp -a --reflink=auto` 复制既有node_modules并保留相对vendor链接，不安装或修改原依赖。使用最小显式环境、虚拟Token、loopback CMS/询盘地址、npm offline与阻断外部fetch的preload，实际执行本次完整 `CI=true npm run verify` 和全量 `npm run format:check`，两者exit **0**。

verify于 `2026-10-10T13:29:11.204Z–13:30:32.853Z` 完成：Astro check **679 files / 0 errors / 0 warnings / 4 existing hints**；ESLint通过；maintainability **851 files**；公共/部署资源 **69/103**（扫描543源码文件）；本地cache patch通过；Vitest **127 files / 866 tests passed**；Astro SSR build输出 `Complete!`。全量格式检查于 `13:29:12.655Z–13:29:27.725Z` 完成，所有匹配文件符合Prettier。

Capacity：沿用同设备66310的任务09真实成功峰值基线，preflight及verify/prebuild内容量门禁实际通过；可用59171520512 bytes、5663758 inodes，门槛3221225472 bytes、4798 inodes。未使用测量或跳过标志。候选all-files SHA-256为 `4d70ffb357d72381167485b4c53e93f76a75e0d153ae505386edd7200f9ad9eb`，runtime digest为 `6938451e58c5cfda77bbc65651ab67b346f7c2c8dbe51b0ec58d42daddc8c411`；结束后1565候选文件字节/mode与初始清单全部一致，当前工作区业务文件无漂移，仅并行 `docs/TERRA.md` 记录变化。本段日志在比对后追加。

Evidence：[summary.json](../output/release/xyy-20261010-16/luna/summary.json)、[verify.log](../output/release/xyy-20261010-16/luna/verify.log)、[verify-result.json](../output/release/xyy-20261010-16/luna/verify-result.json)、[format.log](../output/release/xyy-20261010-16/luna/format.log)、[candidate-check.json](../output/release/xyy-20261010-16/luna/candidate-check.json)、[capacity-preflight.json](../output/release/xyy-20261010-16/luna/capacity-preflight.json)。实际命令、环境摘要及退出码保存在同目录对应command/result/exit文件。

Remaining risks：仅证明当前main候选通过本次提交前门禁；任务15已有页面证据未额外重复。尚未执行原生集成、verify:release或最终原生制品构建；等待Sol交付独立原生候选。未改应用/测试/原依赖、真实环境或Git状态，未连接真实端、提交/推送/部署；原4321/4322仍为PID1548/30469。

#### XYY-20261010-16 — 原生发布门禁、最终制品及公网上线验收

Result：**PASS**。原生候选在独立工作区 `/home/yj/data/xyy-native-update-20261010-16` 实际完成 `CI=true npm run verify:release`，exit0：类型 **691 files / 0 errors / 0 warnings / 4 hints**，维护性 **865 files**，Vitest **133 files / 896 tests**，E2E **263 passed / 9 skipped**，formal **4 passed**，首末build均通过。完整第二阶段记录已在原生merge提交内的LUNA日志保存。1589文件字节/mode门禁前后不变，runtime digest为 `2ea53964ed5f11db0c068016a9b6f93a8f5c6553981e2ccc3b8c22388c29ef4a`；任务15最终56文件和旧native兼容差异独立核对通过。

Sol创建merge SHA `e64db32b4bd7208502ef11727fa6573bffe9c053` 后，Luna按确认参数运行最终 `npm run build`，于 `2026-10-10T13:54:58.274Z–13:55:03.789Z` exit0。`PUBLIC_SITE_URL=http://127.0.0.1:18080`、`PUBLIC_DIRECTUS_URL=http://127.0.0.1:18055`、staging、联系表单开启；实际构建CMS/询盘均loopback9虚拟环境，真实容量门禁通过。源码clean且runtime与release gate一致；dist **656文件**，inventory digest `83df06907b65a27226aee629c7b0a397d122383b781791af211a57e5e8a38091`。Luna未部署或修改原生tracked文件。

收到Sol部署成功后，以Playwright CLI命名会话对 `http://8.138.148.179` 独立只读验证。浏览器 `/version` HTTP200精确匹配上述SHA和release `20261010T135801Z-e64db32`；`sitemap.xml`、`llms.txt`均HTTP200且四条新英文详情路径齐全。1440×900与390×844双端总览 **16次真实入口点击**均进入八个不同详情，两端第1/5项路径和H1均不同。

四个新英文详情双端 **8/8 PASS**：HTTP200、完整英文主体/属性、标题/description、5条FAQ、媒体、页脚四链接和精确语言配对齐全，无横向溢出；均保持 `noindex, nofollow`。**40次FAQ实际展开、16次hero/bottom联系CTA实际点击、8组中英文往返**通过；中文对应页正文/5条FAQ完整、无横溢。联系页保持 `/en/contact`、正确 `from`/入口参数及 `#contact-form`，表单存在，Service为 `cloud-warehouse` / Apparel fulfilment预选；未填写或提交。跨境标题空格与华南 `Qiaotou Town` 补译在双端均通过。

所有浏览器请求限定目标origin GET/HEAD，blocked/pageerror/consoleerror均0；未访问真实CMS/数据库/线索接口。保存 **18张截图**，亲看跨境双端、华南双端、华东手机hero和直播手机FAQ，未见新问题。截图目录为 [本轮公网页面证据](../output/playwright/xyy-20261010-16/)，主要结果为 [live/final-report.json](../output/release/xyy-20261010-16/luna/live/final-report.json)；完整原生门禁和制品结果见 [native/summary.json](../output/release/xyy-20261010-16/luna/native/summary.json)、[native-build-summary.json](../output/release/xyy-20261010-16/luna/native/native-build-summary.json)。Sol的健康双ok证据独立保存在 `public-after-deploy.json`，未冒记为Luna直接检查。

Remaining risks：本次覆盖Chromium桌面/手机视口模拟及已列公开路径，不代表物理真机或其他浏览器；没有真实询盘提交。已关闭唯一自建浏览器 `xyy-20261010-16-live-luna`，未启动本地服务；原生工作区再次确认clean。Luna本次收尾仅追加主仓库本日志及ignored证据，未改应用、配置、依赖或其他角色修改，交Sol/Nova终验。

### XYY-20261011-01 — Luna 本地 Oracle 19c 方案删除独立验收

Task ID：`XYY-20261011-01`；Result：**PASS（仅本地删除候选）**。基线为 main `00318b57442903b7c28e5c541795a0dc05f91af8`。收到实施冻结后独立验证37路径清单：27文件删除、10代码/活跃文档修改全部匹配冻结SHA；Oracle专属20文件、production包装4文件、专属测试3文件已移除，`deploy/oracle19c`、`deploy/production/backend`、`deploy/production/database` 三目录均不存在。结束时再次回读冻结路径，无变化。

实际执行完整Vitest，`2026-10-11T06:58:16.840Z–06:58:34.825Z` exit **0**，**124 files / 835 tests passed**；其中部署契约10、新闻时间10、revision错误保护4项全部通过。4个共享代码文件ESLint、4代码及7文档Prettier、维护性 **834 project files**、`git diff --check` 均exit0。另独立对剩余deploy/scripts的 **15份Shell** 执行 `bash -n` 全部通过，7份本轮文档内 **12条本地相对链接** 均存在。

保护检查：PostgreSQL/Web/uploads脚本、运行配置和package依赖等 **26文件** 与基线完全相同。使用TypeScript scanner排除注释及空白后比较 `news-publication-time.ts`，全部运行token保持一致；共享revision测试仅替换数据库错误样例并保留502、脱敏与令牌保护断言。活动src/server/scripts/deploy/tests/README/维护说明/package范围的Oracle入口、驱动、错误码及旧production路径搜索零命中（git grep exit1代表无匹配）。历史角色日志、DEV_STATE、任务合同、AGENTS/.codex治理限制及无关业务品牌或随机SHA中的19c字样按范围保留，未做全仓关键词清除。

隔离：仅使用既有本地依赖，最小显式loopback CMS/询盘地址和虚拟Token；Vitest专用配置 `envDir:false`，preload禁用 `process.loadEnvFile` 并阻断非loopback fetch，不读取真实.env。未启动或停止服务，原4321/4322仍为PID1548/30469；未访问外部CMS、数据库、服务器或提交询盘。

Evidence：[summary.json](../output/oracle-removal/xyy-20261011-01/luna/summary.json)、[gates.json](../output/oracle-removal/xyy-20261011-01/luna/gates.json)、[unit-all.log](../output/oracle-removal/xyy-20261011-01/luna/unit-all.log)、[candidate-check.json](../output/oracle-removal/xyy-20261011-01/luna/candidate-check.json)。各命令的实际参数、时间、退出码、格式/Lint/维护性日志及Shell/链接/冻结清单结果均保存在同目录。

Remaining risks：结论只覆盖本地删除及模拟/静态检查。无页面行为变化，本轮不提交或部署，故未运行完整verify、build、verify:release、类型或UI门禁；若后续提交/部署仍须执行对应门禁。Luna仅写本日志和ignored证据，未改实现、测试、依赖或他人修改，交Sol → Nova终审。

### XYY-20261011-03 — Luna Nginx HTTP 候选独立验证

Task ID：`XYY-20261011-03`；Result：**PASS（应用前候选，不代表已重载）**。只读核对用户原始 `requested.conf` 与Terra冻结 `nginx-http.conf`；候选SHA-256为 `beb51fd97623a244090f3f360182bd9340a5069b90ba5f05e3f03705b5984c21`，与交接一致。独立脚本按批准的五处替换从原文重建候选，确认只有三条HTTPS监听/证书指令被注释以及两处解释注释变化，其余配置字节完全相同。

静态断言全部通过：80端口default server、任意Host、`/cms`精确404、`/cms/`前缀404、隐藏路径deny、127.0.0.1:50031 upstream、代理请求头、日志、gzip和原有TLS协议默认值保持；无活动443监听或证书指令。检查脚本exit0，unified diff的exit1仅表示存在上述批准差异。

审阅Sol提供的本轮服务器证据：Nginx **1.26.3** 对相同候选SHA的 `nginx -t -c` 输出syntax ok/test successful；指定证书不存在且用户批准先HTTP。备份位于 `/data/xyy/backups/nginx-20261011T071831Z-xyy-20261011-03`，tar与配置checksum为OK，preflight记录archive/live compare PASS；原配置SHA为 `48118607a2ef8f1c4ca89e9bfc30e81eb38f0aae179b8a8bcf7822c945af5597`。这些是已审阅的Sol原始证据，不冒记为Luna重新连接或执行。

Evidence：[candidate-report.json](../output/nginx-config/xyy-20261011-03/luna/candidate-report.json)、[candidate.diff](../output/nginx-config/xyy-20261011-03/luna/candidate.diff)、同目录 `candidate-check.log` / `candidate-check.exit`。本轮是Nginx配置检查，无应用代码或制品变更，未运行应用全量测试、构建或UI；尚未公网复测。Luna未SSH、外部请求/写入或修改配置，仅追加本日志与ignored证据，保留此前Oracle清理及其他角色改动；等待Sol应用成功后按合同独立只读复测。

#### XYY-20261011-03 — 应用后独立公网 GET 验收

Result：**PASS**。收到Sol应用成功通知后，Luna在本地对 `http://8.138.148.179` 实际执行只读GET；每个curl均显式使用 `--noproxy '*' --connect-timeout 5 --max-time 15`，没有自动跟随跳转。公网首页 **200**，仅修改请求头 `Host: nginx-check.invalid` 的首页 **200**（未查询该域名DNS）；`/cms`和`/cms/`均 **404**，`/.xyy-nginx-check`为 **403**。`/version`为200，gitSha精确保持 `e64db32b4bd7208502ef11727fa6573bffe9c053`。

首轮 `--compressed` 首页HTTP200且成功解压78988字节，但响应为 `Content-Encoding: br`，脚本误把支持多算法的协商限定为gzip，初始断言FAIL原样保留。核对响应后仅补一次同路径GET，保留所有原参数并显式增加 `Accept-Encoding: gzip`，结果 **200、Content-Encoding:gzip、curl exit0、解压78988字节**。未修改服务器或放宽gzip断言，其余六项未重复执行；合计8次GET，最终七项有效检查全部通过。

Evidence：[public-final-report.json](../output/nginx-config/xyy-20261011-03/luna/public-final-report.json)，原始首轮为同目录 `public-report.json`；各请求的完整命令、开始结束时间、curl退出码、传输状态、headers与version/body均保存，gzip定向补测为 `public-gzip-explicit.json`。未访问443、SSH、真实CMS/数据库或提交表单，也未改配置。HTTPS仍未启用；Nginx重载、服务PID/启动时间保持属于Sol的应用证据，本轮没有冒记为Luna直接复验。日志新增段落格式与diff检查通过。

#### XYY-20261011-03 — 临时 HTTPS 候选独立验证

Result：**PASS（候选静态验证，尚未启用）**。按用户追加授权审阅完整冻结 `enable-https.sh`，SHA为 `ca27904a4cd6da09739f4eaefb076200a22e41990a92f2eebba82392f1220752`，实际 `bash -n` exit0。完整 `nginx-https.conf` 与用户 `requested.conf` 字节相同，SHA均为 `9be5edd79dfda1b4aa06932e0bea9f12584dac9960ea213e5764d6d829c0b3d3`。

19项静态检查全部通过：备份及现行/候选哈希门槛、已存在或软链接证书拒绝、RSA3072/SHA256/30天/IP SAN/CAfalse/仅serverAuth生成参数、700临时目录、root:root 600私钥、只导出公钥做SHA比对、不输出私钥、单次逗号分隔 `-ext` 查询、`--cacert`配合IP地址校验；候选 `nginx -t` 在原子替换前，正式语法检查在reload前，失败trap恢复HTTP配置并保留生成TLS文件，临时目录只用rmdir；应用版本和四服务身份均有cmp，不重启应用/CMS/数据库。

Evidence：[HTTPS candidate-report.json](../output/nginx-config/xyy-20261011-03/https/luna/candidate-report.json)，同目录保存检查脚本、原始输出及bash-n退出码。Luna未执行整脚本、生成或读取私钥、SSH或请求443；本轮不运行应用构建/全量测试。结论仅为候选，实际证书属性、配置重载和公网TLS仍待Sol应用后验证；之后只以公开证书作显式信任文件，不使用`-k`，不把临时自签名证书称为浏览器普遍信任。

#### XYY-20261011-03 — 临时 HTTPS 公网独立验收

Result：**PASS（7/7，只读GET）**。Sol启用临时HTTPS并交付公开证书后，Luna独立读取公开证书：RSA **3072**、SHA256签名、IP SAN仅 `8.138.148.179`、CA:false、扩展用途仅serverAuth、自签名验证均通过；有效期 `2026-10-11 07:32:24 GMT` 至 `2026-11-10 07:32:24 GMT`，精确30天。SHA-256指纹为 `9C:E2:FD:DE:39:7C:E6:EB:7F:6D:B3:F2:FD:A8:0D:FA:02:57:70:EA:03:E6:BF:D1:F3:3A:E0:33:D0:2D:BC:FA`。未读取或生成私钥。

每个curl均使用 `--noproxy '*' --connect-timeout 5 --max-time 15` 和GET；六个HTTPS请求均使用公开 `server-certificate.pem` 作为 `--cacert`，保留默认IP/主机身份验证，不使用`-k`。分别限定TLS1.2与TLS1.3的主页请求均 **200**，实际握手日志确认对应协议且 `SSL certificate verify ok` / verify_result=0；HTTPS `/cms`与`/cms/`均 **404**，隐藏路径 **403**，`/version`为 **200** 且SHA精确保持 `e64db32b4bd7208502ef11727fa6573bffe9c053`。HTTP首页仍 **200**。全部首轮成功，无超时或重试，公网443确实可达。

Evidence：[HTTPS public-report.json](../output/nginx-config/xyy-20261011-03/https/luna/public-report.json)、[certificate-report.json](../output/nginx-config/xyy-20261011-03/https/luna/certificate-report.json)，同目录保存公开证书文本检查、七次请求的命令/headers/body/curl握手日志/状态与退出码。此结果依赖显式信任该临时自签名证书，不代表系统或浏览器默认信任；证书期限按上述时间记录。Luna未SSH、访问私钥、写外部系统或提交表单；重载与其他服务进程保持属于Sol执行证据，未冒记为Luna直接操作。仅追加本日志和ignored证据，保留既有修改。

### XYY-20261011-04 — Luna 可信 IP HTTPS 候选独立验收

Task ID：`XYY-20261011-04`；Result：**PASS（候选阶段，bootstrap R2定向复测通过）**。独立核对四个原始Terra候选和Sol的 `apply-acme-route.sh` 冻结哈希；Nginx相对Task03用户原文仅新增 `^~ /.well-known/acme-challenge/` webroot例外与缺文件404，其他字节完全相同。候选配置SHA `9728e9294a13927ee390e201727df8dda53737b2789f2068990a70e891ac0569`；部署hook、路由应用脚本及最终bootstrap三份 `bash -n` 均exit0，service/timer静态审阅通过。

Hook检查覆盖指定lineage/archive、root权限、默认CA的sslserver链/IP校验、至少1天余期、公钥匹配、受限文件权限、指纹版本目录、原子current切换、语法/重载/实际服务指纹及默认信任读回。定时器每日四次并有随机延时/persistent，oneshot在renew成功或无需续期后执行幂等部署重试。路由应用有基线/候选哈希与备份校验、语法先验、失败恢复和版本比较，不重启业务服务。

使用仅有非秘密占位文件和外部命令替身的本地fixture，部署hook **5/5 PASS**：无效链拒绝且零reload；新证书下nginx-t失败、reload失败、健康读回失败均恢复旧current；current已是新证书但服务仍旧证书时会补reload并成功。fixture只替换两个系统路径根，不运行真实openssl、curl、nginx/systemctl或读取私钥；首个fixture因PATH缺node失败，原日志保留，仅修正验收环境后完成五项。

新增bootstrap R1真实复现 **FAIL**：`restore_regular_tls`作为if条件执行使errexit失效，注入cp失败后仍移动空临时文件、返回成功，两份占位文件变为0字节。证据保留并交Sol→Terra修复。R2 SHA `51036b831ceece7b9717838419b101ba74e040ffc15b4d82ededc70f96817141` 在mktemp/cp/mv三步显式返回失败；Luna只定向复测恢复函数，正常恢复及三步各自失败共 **4/4 PASS**，失败时旧文件保持。未执行完整bootstrap；其root/原文件比较/现有状态拒绝/权限/原子链接/先语法后hook及失败恢复流程另作静态检查。其余五候选最终哈希保持。

Evidence：[candidate-final-report.json](../output/trusted-https/xyy-20261011-04/luna/candidate-final-report.json)、[mock-results.json](../output/trusted-https/xyy-20261011-04/luna/mock-results.json)、[bootstrap-copy-failure.json](../output/trusted-https/xyy-20261011-04/luna/bootstrap-copy-failure.json)、[bootstrap-r2-report.json](../output/trusted-https/xyy-20261011-04/luna/bootstrap-r2-report.json)。原始脚本语法、fixture与命令日志均位于同目录。

Remaining risks：仅候选和本地模拟验证，不代表生产CA已签发或默认浏览器信任成立；真实证书、renew dry-run/定时器、实际启用及独立公网默认CA验收待Sol实施后验证。本轮未SSH、访问外部CA/服务器、读真实私钥或修改候选，保留已有Oracle清理及其他角色修改；仅写本日志和ignored证据，交Sol→Nova。

#### XYY-20261011-04 — 可信 IP HTTPS 公网独立验收

Result：**PASS（8/8 公网 GET，加一次默认浏览器信任检查）**。收到 Sol 正式上线通知后，Luna 从本地实际请求新 ECS `8.138.148.179`；每次 curl 均显式使用 `--noproxy '*' --connect-timeout 5 --max-time 15 --request GET`，子进程仅保留 PATH/LANG，不使用 `-k`、自定义 `--cacert` 或 CA 环境覆盖。限定 TLS1.2 与 TLS1.3 的 HTTPS 首页分别 **200**，握手日志确认对应协议及默认系统 CA 验证成功；HTTP 首页 **200**，HTTPS `/cms` 和 `/cms/` 均 **404**，隐藏路径 **403**，不存在的 ACME challenge **404**。`/version` 为 **200**，gitSha 精确保持 `e64db32b4bd7208502ef11727fa6573bffe9c053`。八次 curl 均 exit0，七次 HTTPS 的 ssl_verify_result 均为0，首轮通过且无重试。

从本次公网 TLS1.3 GET 的 curl 证书信息提取公开叶证书，独立确认签发者 `Let's Encrypt / YR2`、IP SAN `8.138.148.179`、CA:false、IP 匹配；有效期 `2026-10-11 06:50:59 GMT` 至 `2026-10-17 22:50:58 GMT`。SHA-256 指纹 `BB:89:6E:B4:08:E7:20:45:3F:DD:07:78:47:7F:87:E9:69:87:34:55:E0:F7:FC:C3:9B:A9:03:36:B2:00:73:58` 与 Sol 上线指纹精确一致。仅保存公开证书，未接触私钥。

按 Playwright CLI 技能新建命名浏览器 `xyy-20261011-04-live-luna`，未提供 `ignoreHTTPSErrors`、自定义 CA 或证书绕过选项，直接打开 HTTPS 首页返回200，标题/H1 正常，实际安全信息为 YR2/TLS1.3，无证书拦截页、脚本错误或被阻止请求。浏览器路由守卫仅允许目标 HTTPS origin 的 GET/HEAD；未操作表单。已亲看1440×900稳定帧截图，首页导航和主体正常；首次动画帧截图保留。该命名浏览器已关闭（exit0），未操作其他浏览器或4321/4322服务。

Evidence：[live/summary.json](../output/trusted-https/xyy-20261011-04/luna/live/summary.json)、[public-report.json](../output/trusted-https/xyy-20261011-04/luna/live/public-report.json)、[certificate-report.json](../output/trusted-https/xyy-20261011-04/luna/live/certificate-report.json)、[browser-report.json](../output/trusted-https/xyy-20261011-04/luna/live/browser-report.json)、[浏览器截图](../output/trusted-https/xyy-20261011-04/luna/live/browser-default-trust-settled.png)。同目录保存逐请求命令、时间、headers/body/握手日志/退出码及浏览器运行/关闭原始输出。

Remaining risks：证书为短周期证书，实际续期 dry-run、timer/服务状态与生产 hook 执行由 Sol 记录，未冒记为 Luna 执行；本结论覆盖上述独立公网信任与路径行为。未 SSH、修改服务器/环境/信任库、访问真实 CMS/数据库或写入外部系统；未运行无关应用全量测试或重新部署。仅追加本日志与 ignored 证据，保留其他改动，交 Sol → Nova 终审。

### XYY-20261011-05 — Luna 公网 /admin Nginx 候选独立验证

Task ID：`XYY-20261011-05`；Result：**PASS（仅 Nginx 候选子集，未应用）**。按用户最新要求验收根级 `/admin`，旧 `/cms` 草稿未上线。冻结候选 SHA-256 `d86ed014a68cb1e2463b791a5798d31da051f445e2e903b233bb08c87eb28057` 与交接一致；独立删除唯一新增的 Directus 正则 location 块后，剩余字节与 Task04 线上基线 `9728e9294a13927ee390e201727df8dda53737b2789f2068990a70e891ac0569` 完全相同。

静态检查与独立路径匹配模型 **261/261 PASS**，覆盖36个明确命名空间的完整路径、子路径和相似前缀排除；原隐藏路径正则位于 Directus 正则之前，ACME `^~` 例外保持；`/`、`/robots.txt`、`/version` 等 Web 路径保持，旧 `/cms` 两条404规则保持。Directus 上游为 `127.0.0.1:8055`，HTTP 仅在匹配后台路径时308到固定 `https://8.138.148.179$request_uri`；转发头、升级头及超时明确，无 Cookie Path 改写、响应文本替换或包修改。首轮路径模型误将 `//admin//login` 交给 URL 解析器识别为host，导致单项验收错误；保留R1证据，仅修正本地URI解析后通过，未改候选。

Evidence：[nginx-report.json](../output/public-cms/xyy-20261011-05/luna/nginx-report.json)、[nginx.diff](../output/public-cms/xyy-20261011-05/luna/nginx.diff)，同目录保留检查脚本、命令日志、退出码与R1结果。本结论是静态差异和路由模型，不冒记为实际Nginx运行；服务器 `nginx -t`、应用脚本/四键env验收及上线默认CA双端登录仍是后续闸门。尚未公网请求、读取登录凭据、SSH或改变配置，未运行无关应用测试；仅写本日志和ignored证据，保留其他修改。

#### XYY-20261011-05 — 应用脚本 R3 独立验收

Result：**PASS（冻结候选，尚未应用）**。最终 `apply-public-cms.sh` SHA `147465d579d7303e27028765d2ce56e61667b47a0e523c47bb974d07f290c642` 匹配，`bash -n` exit0，Nginx候选原hash保持。Sol在R1发现旧env路径 `/var/www/xyy-cms/.env`、候选文件名及等待缺陷并交Terra修复；Luna未执行R1。最终代码使用实际 `/data/xyy/config/directus.env`、同目录临时文件及 `$backup/nginx-candidate.conf`，候选语法、备份校验和当前文件cmp均先于正式替换；env继承原属主/权限并明确要求 `root:xyy-cms 640`。

独立提取原Python转换代码，在合成数据上验证 **5/5 PASS**：LF、CRLF、末行无换行、重复管理键、NUL。仅设置 `PUBLIC_URL=https://8.138.148.179`、两个Secure键为true及 `IP_TRUST_PROXY=loopback`，其余行字节保持；原末行无换行时仅补追加键所需换行。重复键/NUL失败且不输出半成品。恢复函数在实际if条件调用形式下执行 **4/4 PASS**：正常恢复，以及mktemp/cp/mv各自失败；失败返回且现有目标文件不被覆盖。只使用非秘密占位数据，未读实际env。

静态确认失败trap安装早于正式替换，恢复env和Nginx后只重启Directus、检查Nginx再reload，失败明确报告并保留非零退出；正常流程同样仅重启Directus和reload Nginx。Directus `SECONDS+30` 与admin/base `SECONDS+10` 为有界等待，每次curl最多2秒并sleep1，故最后一次探测最多使实际耗时略超deadline约3秒；未用30次网络等待冒称30秒。真实服务启动、文件权限及未重启Web/PG仍由Sol现场证据验证。

R2的精确base匹配不接受Directus实际 `<base href="/admin/" />`，Sol发现后Luna用相同旧谓词独立复现FAIL并保留。R3仅改该grep一行，反向替换能精确重建R2 SHA `5fb24696da69623b12781763e4e531c6d9566192215a751f8f8e4f8648c5ea65`；定向 **4/4 base案例PASS**，正常/自闭合均接受，错误前缀/后缀拒绝。验收过程中候选由R2切到R3，首轮以旧hash期望产生一项哈希FAIL（其他40项已在R3字节上通过），原报告保留并明确为冻结交接竞态；新hash、最小diff、语法及base复测后最终PASS。

Evidence：[apply-r3-report.json](../output/public-cms/xyy-20261011-05/luna/apply-r3-report.json)、[apply-r3.diff](../output/public-cms/xyy-20261011-05/luna/apply-r3.diff)、[R2 base失败](../output/public-cms/xyy-20261011-05/luna/r2-base-known-failure.json)、[冻结切换记录](../output/public-cms/xyy-20261011-05/luna/apply-hash-transition-report.json)，同目录保存合成输入/输出/实际退出码及检查脚本。未执行完整应用脚本、SSH、改变服务器、请求公网或读取登录凭据；只修改本日志和ignored证据。候选交Sol→Nova，上线后仍须默认CA双端实际认证与读取验收。

#### XYY-20261011-05 — 上线初轮事实与 TEMP_PATH 候选

初轮公网只读检查 **11/11 PASS**：默认CA `/admin`200及正确base、HTTP后台308、未认证users/me401/roles403、Web首页/version/robots200、ACME缺文件404、普通与admin内隐藏路径403、相似API前缀走Web404。版本仍为精确e64db32。1440/390两端真实登录200、users/me200、collections200（50个元数据集合）、session refresh200、重载后读取200、API logout204、注销后users/me401并返回登录页；实际cookie的Secure/HttpOnly/Lax/Path=/均正确，无页面横溢。认证秘密仅经临时loopback单次内存桥输入，不写密码、token、cookie值或认证响应体。

初始浏览器报告保持 **FAIL**，没有以局部成功覆盖：其“logout后立即无cookie”断言遇到仍在浏览器但已被服务端拒绝的cookie；禁止所有非auth写入的守卫拦截了SPA自身 `PATCH /users/me/track/page` 并引发AxiosError。Sol随后明确授权这一条正常导航状态请求，守卫只为该精确路径放行，业务内容/权限写入继续阻止。另查到真实扩展资源404，不能称作零控制台错误；Sol证据显示直达与代理响应一致，启动日志为默认临时目录在只读node_modules下mkdir ENOENT。两端读写认证核心事实与这些失败分开记录。

补测只读Cases列表成功显示6条，最小items/cases读取200。许可证提示只点Skip/Remind Later，未勾协议、填写owner或更改套餐；桌面截图捕获关闭过渡帧，后续需补稳定帧。真正UI退出按钮被头像层遮挡，指针/键盘定向尝试未完成导航，故未声称UI退出PASS；最终回退API logout204、服务端401后清理cookie/storage，已关闭本次命名浏览器并暂停认证，等待运行时修复。原失败、UI尝试和截图保留于 [live/phase-index.json](../output/public-cms/xyy-20261011-05/luna/live/phase-index.json) 所列证据。

`fix-directus-temp.sh` 冻结 SHA `7b96929d4448e2aa0545ab164cb8841755b302ce36b17d18f7771890b3de75cf` 独立候选 **PASS**，bash-n exit0，共32项检查通过（含5个合成env案例）。仅追加 `TEMP_PATH=/data/xyy/cms-home/tmp`；LF、CRLF、末行无换行精确保留原字节（必要换行除外），已存在TEMP_PATH/NUL拒绝且不覆盖目标。backup必须cmp等于当前已公开后台的env，恢复因此不会退回旧PUBLIC_URL；same-dir staging、root:xyy-cms640、临时目录xyy-cms:xyy-cms750、拒绝symlink/不安全现有目录、显式失败恢复、仅重启Directus及有界ready均核对。脚本从真实Directus端点检查200/JavaScript类型/非空bundle，不修改软件包或伪造JS。首轮检查器误把systemctl行末分号算入服务名，仅模型纠正后通过，原FAIL保留。

Evidence：[temp-candidate-report.json](../output/public-cms/xyy-20261011-05/luna/temp-candidate-report.json)、[public-report.json](../output/public-cms/xyy-20261011-05/luna/live/public-report.json)、[browser-report-r1.json](../output/public-cms/xyy-20261011-05/luna/live/browser-report-r1.json)。Luna未执行运行时修复、SSH或操作业务数据。候选交Sol→Nova；修复后只定向验证真实bundle200、一次基本登录/读取/退出及稳定截图，不重复已通过的双端矩阵。

#### XYY-20261011-05 — TEMP_PATH 修复后定向终验

Result：**PASS**。收到Sol运行时修复成功通知后，仅执行约定定向检查，未重复全套双端矩阵。默认系统CA公网 `GET /extensions/sources/index.js` **200**，`application/javascript`、真实JS结构、219字节、ssl_verify_result=0。新命名浏览器未设置ignoreHTTPSErrors或自定义CA，一次登录200、Cases最小读取200、session刷新200、重载users/me200；三次页面加载的扩展JS均200，**0扩展警告、0pageerror、0守卫拦截**。既有首次未认证自动refresh400如实记录，不声称零控制台错误。

已亲看 [无遮挡桌面列表](../output/public-cms/xyy-20261011-05/luna/live/cases-list-1440-post-temp.png)，6个案例清楚显示；无横溢，弹窗只使用Skip/Remind Later并等关闭完成，没有填写owner、勾选协议/订阅、更改license/设置或保存内容。此前手机列表及1440/390认证、Secure/HttpOnly/Lax/Path=/属性证据保留。最终guard仅允许同源GET/HEAD、三条auth POST和经Sol明确授权的自身导航 `PATCH /users/me/track/page`，其他业务写入仍阻止。

真正UI退出已完成：根据实际DOM聚焦退出控制打开“Are you sure you want to sign out?”确认弹窗，点击其真实 `Sign Out` 链接，收到 `/auth/logout` **204**，进入 `/admin/login?reason=SIGN_OUT`，随后受保护 `/users/me` **401**。原最后断言误要求完整URL没有查询串而标false，原日志保留；仅按实际登录页pathname和204/401重新判定，无额外登录或网络重跑。此前指针遮挡/未处理确认弹窗的失败是验收交互问题，不归为服务失败。

退出后浏览器仍有session cookie，但服务端已拒绝它；只记录属性，未保存cookie值。随后清空本次cookie/localStorage/sessionStorage并关闭命名浏览器（exit0）；所有单次loopback内存桥已关闭。Sol确认删除临时600凭据文件，并对本任务证据按实际密码扫描得到0泄露，属Sol执行证据。Luna没有持久保存密码、认证响应体、token或cookie值。

Evidence：[最终summary.json](../output/public-cms/xyy-20261011-05/luna/live/summary.json)、[bundle-after-temp.json](../output/public-cms/xyy-20261011-05/luna/live/bundle-after-temp.json)、[post-temp-browser-report.json](../output/public-cms/xyy-20261011-05/luna/live/post-temp-browser-report.json)、[ui-logout-final-report.json](../output/public-cms/xyy-20261011-05/luna/live/ui-logout-final-report.json)、[退出后登录页](../output/public-cms/xyy-20261011-05/luna/live/ui-logout-confirmed.png)。初轮真实404、guard引发错误、API退出cookie断言、UI选择器/确认及URL查询串断言失败全部原样保留并在phase-index/最终报告对应说明；没有用最终PASS覆盖旧证据。

结论覆盖同公网 `/admin` 的代理、安全登录、刷新、只读访问和退出。主站版本/robots/ACME保持已由本轮11路由检查验证；备份、实际env字节/权限、服务身份、Directus loopback及续期hook由Sol现场证据承担，Luna未SSH或操作服务器/数据库。仅写本日志与ignored证据，未修改应用、业务内容、权限或账号，未提交/部署。交Sol→Nova终审，无剩余独立验证动作。

### XYY-20261012-02 — 关于页视频收边独立验收

Task ID：`XYY-20261012-02`；Result：**PASS**。

Tests performed：本地隔离 `http://127.0.0.1:4322` 上独立 Chromium E2E **3 passed**。`about-hero-reveal.spec.ts` 覆盖 `/about` 与 `/en/about` 的 1440×900、768×900、390×844、360×768；验证视频首屏资源/poster、首屏只保留媒体控件、介绍区唯一 H1 与四入口、1200px 容器、桌面32px/移动20px内边距、滚动中间收边圆角、回顶部还原、无横向溢出和 32 张状态截图。`about-hero-accessibility.spec.ts` 覆盖播放/暂停、静音键盘行为、四弹窗 Escape/焦点回归、FAQ 深链、图库157图与专用页脚、reduced-motion 实时切换及 no-JS正文可读。既有 `about-cases.spec.ts` 当前复测 **1 passed**。相关 About 单测3文件 **13/13 passed**。

Regression coverage：目标测试文件 Prettier、ESLint、`npm run check:maintainability`（837 files）和 `git diff --check` 均通过；新测试拆分后均低于220行，英语路由测试保持220行。English 路由全量尝试的9项失败归因于 4322 Astro 开发预览差异：dev toolbar shadow H1 注入页面 DOM，且该预览未挂生产 Express middleware，`/en/about/` 直出200；Sol已核对生产 `server/request-policy.mjs:28-79` 的 `/en/about/` 301 规则，因此不将其写成项目实现缺陷。该差异不影响本 Task 定向测试；本任务未修改应用实现。实现冻结文件 SHA-256 与 `output/playwright/xyy-20261012-02/source-freeze.sha256` 一致：AboutHero、AboutHeroMedia、about-stage 两 CSS、about-page、hero-reveal 共6/6 match。

实际命令与结果：`PLAYWRIGHT_PORT=4322 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261012-02/luna npx playwright test tests/e2e/about-hero-reveal.spec.ts tests/e2e/about-hero-accessibility.spec.ts --project=chromium --workers=1` exit 0，3 passed；同参数运行 `tests/e2e/about-cases.spec.ts --project=chromium --workers=1` exit 0，1 passed；`npx vitest run tests/unit/english-about-content.test.ts tests/unit/english-about-ui.test.ts tests/unit/about-warehouses.test.ts` exit 0，3 files/13 tests passed；`npx prettier --check tests/e2e/about-hero-reveal.spec.ts tests/e2e/about-hero-accessibility.spec.ts tests/e2e/english-acceptance-routes.spec.ts` exit 0；`npx eslint tests/e2e/about-hero-reveal.spec.ts tests/e2e/about-hero-accessibility.spec.ts tests/e2e/english-acceptance-routes.spec.ts` exit 0；`npm run check:maintainability` exit 0；`git diff --check` exit 0。

首轮 English 组合命令 `PLAYWRIGHT_PORT=4322 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261012-02/luna npx playwright test tests/e2e/about-cases.spec.ts tests/e2e/english-acceptance-routes.spec.ts --project=chromium --project=mobile --workers=1` exit 1，about-cases 1 passed、English 5 passed/9 failed/2 skipped。失败原始目录为 `output/playwright/xyy-20261012-02/luna/test-results/english-acceptance-routes--85395-procal-SEO-links-and-one-H1-chromium/`、`--cc34d-for-an-unknown-English-path-chromium/`、`--4647a-g-the-English-canonical-URL-chromium/`、`--f61bc--the-four-acceptance-widths-chromium/`、`--51ce7-e-inside-visible-boundaries-chromium/`，以及 mobile 对应的 `--cc34d-for-an-unknown-English-path-mobile/`、`--4647a-g-the-English-canonical-URL-mobile/`、`--f61bc--the-four-acceptance-widths-mobile/`、`--51ce7-e-inside-visible-boundaries-mobile/`。这些目录中的 `error-context.md`/截图是首轮原始证据；后续同一 artifacts 目录的定向重跑由 Playwright 清理了 `test-results` 子目录，当前保留最终截图、report 与 `.last-run.json`，不冒称原始失败目录仍在。

Evidence：截图位于 `output/playwright/xyy-20261012-02/luna/`，包括 `luna-zh-1440-top.png`、`luna-zh-1440-middle.png`、`luna-zh-1440-introduction.png`、`luna-zh-1440-restored.png`、`luna-en-390-introduction.png`、`luna-zh-no-js-390.png` 及四宽度中英文完整矩阵。未执行真实 CMS/数据库/生产写入、部署、提交或推送。

Remaining risks：浏览器证据限定本地隔离 Chromium 与模拟视口；English 全量路由的既有开发工具 shadow DOM 与 trailing-slash 服务行为仍需由 Sol/Nova 按项目基线分别判断。未重复无关全量 `npm run verify` / `verify:release`，Terra 已提供同候选 typecheck 通过证据。

Handoff：返回 Sol；独立验证完成，候选可进入 Nova Review。

#### R2 — 底部黑带裁切复测

Task ID：`XYY-20261012-02`；Result：**PASS**。

Tests performed：Terra 冻结的 `src/styles/about-stage.css` 仅将 `.about-stage__media` 调整为 `height: 112%`、`object-position: center top`；Luna 仅把 `tests/e2e/about-cases.spec.ts` 受影响断言更新为 `50% 0%`。实际浏览器脚本在隔离 `http://127.0.0.1:4322/about` 记录 `innerWidth/innerHeight`：1848×905、1440×900、390×844，三端均等待约5秒播放并检查滚动态；另以 MP4 请求阻断检查 poster 阶段。`r2-visual-report.json` 中三端 `readyState=4`、`paused=false`、`currentTime` 约5.6–5.8s，桌面 source 为 `introduce-desktop.mp4`、手机 source 为 `introduce-540p.mp4`；poster 阶段 `readyState=0`、`currentTime=0`、`paused=true`、poster 仍为 `/introduce-poster.jpg`。四项现有 About 回归命令 exit 0，**4 passed**（about-cases、hero-reveal、hero-accessibility）。

视觉结论：1848×905、1440×900、390×844 的播放5秒截图、滚动截图及1440×900 poster 截图中，底部原黑色字幕带均不可见；仓库画面充满媒体区域，无新增黑边、拉伸或留白。滚动态仍保留两侧收边和圆角。截图尺寸以 PNG metadata 为准：播放首屏分别为1848×905、1440×900、390×845（移动浏览器截图包含1px滚动条布局差异），滚动态截图为1794×905、1386×900、378×845；实际 viewport 仍以 `r2-visual-report.json` 的 innerWidth/innerHeight 为准。

Regression coverage：`PLAYWRIGHT_PORT=4322 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261012-02/r2/luna npx playwright test tests/e2e/about-hero-reveal.spec.ts tests/e2e/about-hero-accessibility.spec.ts tests/e2e/about-cases.spec.ts --project=chromium --workers=1` exit 0，4 passed。R2 实现冻结 SHA `690d5433c93e333cf12153aabd687d6f968699f99f71648ee68d696150fc634e` 与 `output/playwright/xyy-20261012-02/r2/source-freeze.sha256` 一致；`public/introduce-desktop.mp4`、`introduce-540p.mp4`、`introduce-poster.jpg` 与 `r2/media-before.sha256` 三项 cmp 均 exit 0。未运行 typecheck、build、unit、English 全量，符合 R2 合同。

Evidence：`output/playwright/xyy-20261012-02/r2/luna/r2-visual-report.json`；`1848x905-play-5s.png`、`1848x905-scroll.png`、`1440x900-play-5s.png`、`1440x900-scroll.png`、`1440x900-poster.png`、`390x844-play-5s.png`、`390x844-scroll.png`。未修改 CMS、数据库、生产环境或原始媒体。

Remaining risks：视觉证据为本地 Chromium 模拟视口；黑带结论基于三尺寸实际播放、滚动和 poster 截图，未覆盖真实设备 GPU/浏览器差异。R2 未重复无关全量门禁。

Handoff：R2 独立验证完成，返回 Sol → Nova 增量 Review。

#### XYY-20261012-02 — R3 字幕字号与同步独立复测

Task ID：`XYY-20261012-02`；Result：**PASS**。

Tests performed：最终 R3 候选将字幕字号设为 `clamp(1.375rem, 2.5vw, 1.875rem)`（手机22px、桌面30px）。在隔离 `http://127.0.0.1:4322` 的 Chromium 中，对 `/about`、`/en/about` 的 1440×900、390×844、360×768 实际 `innerWidth/innerHeight` 六组合做定向验证，**6/6 PASS**：字幕稳定淡入后暂停/恢复、7.15s 空档稳定隐藏、首 cue 回环恢复、顶部与滚动后的 frame 安全边距、无横向溢出均通过。报告记录每组合实际 viewport、时间、opacity、text、caption/frame 几何和截图。

既有定向 E2E 命令：
`PLAYWRIGHT_PORT=4322 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261012-02/r3/luna npx playwright test tests/e2e/about-hero-reveal.spec.ts tests/e2e/about-hero-accessibility.spec.ts tests/e2e/about-cases.spec.ts --project=chromium --workers=1`，最终输出 **4 passed（exit 0）**，覆盖 about-cases、键盘控制/四弹窗 Escape/焦点、reduced-motion/no-JS，以及 hero reveal 几何与滚动行为。

独立探针命令 `node --input-type=module < /tmp/r3_luna_targeted.mjs` 输出 **PASS、6/6**；初始全 cue 探针已完成 **186/186 cue、84/84 gap**，其两份被保留的失败报告均为测试等待 CSS 160ms 淡入/淡出过渡造成的探针时序误判，未归因为实现故障。稳定等待后的定向报告已通过 pause/resume、gap、loop 和布局检查。

证据：[r3-targeted-report.json](../output/playwright/xyy-20261012-02/r3/luna/r3-targeted-report.json)、[r3-caption-report-pre-pause-transition.json](../output/playwright/xyy-20261012-02/r3/luna/r3-caption-report-pre-pause-transition.json)、[pre-font-probe-transition-failure.json](../output/playwright/xyy-20261012-02/r3/luna/pre-font-probe-transition-failure.json)、[中文桌面顶部截图](../output/playwright/xyy-20261012-02/r3/luna/zh-1440x900-target-top.png)、[英文手机顶部截图](../output/playwright/xyy-20261012-02/r3/luna/en-390x844-target-top.png)、[中文360滚动截图](../output/playwright/xyy-20261012-02/r3/luna/zh-360x768-target-scroll.png)。截图已亲读；中文桌面顶部语言提示使 frame 延伸到视口下方，滚动截图确认字幕完整，frame 内安全区未裁切。

Regression coverage：`preserved-before.sha256` 对 31 条字幕数据、历史数据、原视频脚本、桌面/手机媒体及 poster **6/6 cmp exit 0**；R3 源冻结实现 SHA 与 `source-freeze.sha256` 一致：`AboutHero.astro` `0887ba15754317cdb03d8bcb1019fdced689494bd531272f3cbe4b22d624ab98`，`about-stage.css` `614fee516fb6d4df116fcd0a4ea7c4af577c5a564b7a95edc943eec4053a37bf`。Luna未修改应用或仓库测试，仅追加本日志和 R3 ignored 证据。

Remaining risks：证据限定本地 Astro 4322 与 Chromium 模拟 viewport；未运行全量 typecheck/build/unit/English/verify，符合 R3 排除项。字幕文本覆盖由已完成的 186 个 cue 中点采样保留，暂停/回环/布局由最终六组合定向复测覆盖。

Handoff：R3 独立验证完成，返回 Sol → Nova Review。

#### XYY-20261012-02 — R4 标题新增最终撤销独立验证

Task ID：`XYY-20261012-02`；Result：**PASS**。

Tests performed：仅针对撤销增量在隔离 `http://127.0.0.1:4322` Chromium 检查 `/about`、`/en/about` 的 1440×900、390×844，**4/4 PASS**。每个组合均确认新主/小标题文本、hero-copy 节点与新样式不存在；原下一屏唯一 `#about-hero-heading` 保持；现有字幕按 locale 显示且 computed 字号为桌面30px/手机22px；视频播放/暂停、静音切换、桌面滚动收边、字幕安全区和无横溢均通过。实际四组合 `innerWidth/innerHeight` 分别为 1440×900、390×844（中英文各一次）。

独立探针命令 `node --input-type=module < /tmp/r4_luna.mjs` 最终输出 **PASS、4/4（exit 0）**。首轮报告中四组合产品断言均已通过，仅最后宽泛 `locator('h1')` 被 Astro dev toolbar shadow DOM 的额外 H1 拦截；原始报告保留为环境/探针失败，修正为既有 `#about-hero-heading` 后同一有限检查全绿。

证据：[r4-rollback-report.json](../output/playwright/xyy-20261012-02/r4/luna/r4-rollback-report.json)、[r4-rollback-hash-report.json](../output/playwright/xyy-20261012-02/r4/luna/r4-rollback-hash-report.json)、[首轮 dev toolbar 探针报告](../output/playwright/xyy-20261012-02/r4/luna/r4-rollback-report-devtoolbar-failure.json)、[中文桌面顶部截图](../output/playwright/xyy-20261012-02/r4/luna/zh-1440x900-top.png)、[中文桌面滚动截图](../output/playwright/xyy-20261012-02/r4/luna/zh-1440x900-scroll.png)、[英文手机顶部截图](../output/playwright/xyy-20261012-02/r4/luna/en-390x844-top.png)、[英文手机滚动截图](../output/playwright/xyy-20261012-02/r4/luna/en-390x844-scroll.png)。截图已亲读：媒体仅保留原视频、控件与现有字幕，滚动后两侧留白/大圆角和下一屏 H1 均保持。

Regression coverage：`AboutHero.astro`、`AboutHeroMedia.astro`、`about-ui.ts`、`about-stage-responsive.css` 与各自 R4 before 快照逐字 `cmp` **4/4 PASS**；`about-stage.css` 仅保留合同允许的两处空行删除，去空行后的语义内容匹配。R4 六项保护 hash **6/6 PASS**，source-freeze 四项 **4/4 PASS**；新增 `about-hero-copy.css` 不存在，相关标题文案/节点/import 残余搜索为空。未修改实现、测试或环境，未重跑已撤销方案的 R3 矩阵、unit 或 E2E。

Remaining risks：浏览器证据限定本地 Astro 4322 与 Chromium 模拟视口；首轮宽泛 H1 探针失败仅由 dev toolbar shadow DOM 造成，已保留原始证据并用页面既有 H1 精确选择器复测通过。未执行生产、CMS、数据库、部署或提交。

Handoff：R4 撤销独立验证完成，返回 Sol → Nova 小范围 Review。

#### XYY-20261012-02 — R5 收边后半程独立复测

Task ID：`XYY-20261012-02`；Result：**PASS**。

Tests performed：仅修改既有 `tests/e2e/about-hero-reveal.spec.ts`，增加后半程稳定几何断言和 80ms 连续稳定帧等待；文件 **186 行**。独立 Chromium 探针在 4322 对 `/about`、`/en/about` × 1440×900、768×900、390×844、360×768 共 **8/8 PASS**，每组合记录 55%、85%、100%、120% 四阶段、实际 scrollY、frame width/radius、字幕/控件边界和截图。宽度结果（中英文一致）：1440 为 **1218→1097→1037→1037**，768 为 **650→585→553→553**，390 为 **347→324→312→312**，360 为 **320→299→288→288**；后半程持续收窄，100% 达目标内缩，120% 钳制。

同一探针额外验证：回顶恢复满宽/0圆角；同页从桌面 resize 到390后 55% 重新测量得到 width347；reduced-motion 动态切换和恢复动画通过；中英文 no-JS 均保持唯一可读 H1、正文和无横溢；字幕与控件均在独立 frame 内。截图目录包含 8 组合 × 55/85/100/120% 阶段。

既有定向回归命令：
`PLAYWRIGHT_PORT=4322 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261012-02/r5/luna npx playwright test tests/e2e/about-hero-reveal.spec.ts tests/e2e/about-hero-accessibility.spec.ts --project=chromium --workers=1`，最终输出 **3 passed（exit 0）**。目标格式/Lint：`npx prettier --check tests/e2e/about-hero-reveal.spec.ts`、`npx eslint tests/e2e/about-hero-reveal.spec.ts` 均 exit0；`npm run check:maintainability` exit0；`git diff --check -- tests/e2e/about-hero-reveal.spec.ts` exit0。

证据：[r5-reveal-report.json](../output/playwright/xyy-20261012-02/r5/luna/r5-reveal-report.json)、[最终 E2E stdout](../output/playwright/xyy-20261012-02/r5/luna/r5-e2e-final.stdout)、[1440 55%](../output/playwright/xyy-20261012-02/r5/luna/zh-1440-p055.png)、[1440 85%](../output/playwright/xyy-20261012-02/r5/luna/zh-1440-p085.png)、[1440 100%](../output/playwright/xyy-20261012-02/r5/luna/zh-1440-p100.png)、[英文390 100%](../output/playwright/xyy-20261012-02/r5/luna/en-390-p100.png)。上述截图已亲读；未见横溢、黑带或标题残留。

Regression coverage：R5 `preserved-before.sha256` 九项保护文件 **9/9 match**；`source-freeze.sha256` 当前实现 `src/scripts/about/hero-reveal.ts` SHA 为 `764ea20ae21b7cc06ceb5cd95491b3a20646ead2317697e278f0b9b63842650f`，匹配冻结，详见 [r5-hash-report.json](../output/playwright/xyy-20261012-02/r5/luna/r5-hash-report.json)。初始探针因 frame helper 基准错误、过渡等待不足和 locale stageTop 回顶坐标误判的失败报告均保留；E2E 首轮 2 passed/1 failed 的过渡等待失败也保留为测试证据，稳定等待修正后最终全绿。Luna仅修改既有 reveal spec 和 R5 证据/日志，未修改实现或其他测试。

Remaining risks：浏览器证据限定本地 Astro 4322 与 Chromium 模拟 viewport；未运行无关全量 verify/build/unit/English。未执行 CMS、数据库、部署、提交或推送。

Handoff：R5 独立验证完成，返回 Sol → Nova Review。

#### XYY-20261012-02 — R6 介绍排版与图片入口卡片独立验收

Task ID：`XYY-20261012-02`；Result：**PASS**。

Tests performed：Luna仅调整既有 `tests/e2e/about-hero-reveal.spec.ts` 的介绍布局断言，将桌面两栏/移动堆叠定位到 `.about-introduction__header`，保留1200px容器、桌面32px/手机20px内边距及视频断言；文件最终190行，未修改实现或其他测试。隔离 `http://127.0.0.1:4322` Chromium 定向命令：

`PLAYWRIGHT_PORT=4322 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261012-02/r6/luna npx playwright test tests/e2e/about-hero-reveal.spec.ts tests/e2e/about-hero-accessibility.spec.ts --project=chromium --workers=1`

结果 **3 passed，exit 0**：hero reveal既有滚动/回顶/收边行为、视频控件键盘行为、四入口弹窗/关闭/Escape/焦点恢复、PRM切换和无JS可读性均通过。独立布局探针 `node --input-type=module < /tmp/r6_probe_fixed2.mjs` 最终 **PASS，8/8双语视口**，并检查 noJS 中英文 **2/2 PASS**。实际 viewport 与几何如下：中英文一致，1440×900为4列、卡片269×400；768×900为2列、342×368；390×844为1列、350×340；360×768为1列、320×340。每张卡片图片 `complete=true` 且 `naturalWidth>0`，4卡等高，标题居中，说明文字有内容并位于卡片安全边界内，`aria-controls="about-explorer-dialog"` 与既有 `data-about-explorer-open` 保持，无横向溢出。桌面 header computed `display:grid` 两栏，移动 `display:block`；noJS 保持唯一页面 H1、完整简介和四入口。

独立视觉截图已亲读，覆盖中1440/768、英390/360：[`r6-visual-report.json`](../output/playwright/xyy-20261012-02/r6/luna/r6-visual-report.json)、[`visual-zh-1440x900-header-cards.png`](../output/playwright/xyy-20261012-02/r6/luna/visual-zh-1440x900-header-cards.png)、[`visual-zh-768x900-header-cards.png`](../output/playwright/xyy-20261012-02/r6/luna/visual-zh-768x900-header-cards.png)、[`visual-en-390x844-header-cards.png`](../output/playwright/xyy-20261012-02/r6/luna/visual-en-390x844-header-cards.png)、[`visual-en-360x768-header-cards.png`](../output/playwright/xyy-20261012-02/r6/luna/visual-en-360x768-header-cards.png)。截图记录实际 viewport 分别为1440×900、768×900、390×844、360×768，页面宽度等于 viewport；标题、简介和卡片文字未见遮挡、裁切或重叠，固定导航未覆盖介绍内容。另有八组合卡片截图在同目录 `*-introduction-cards.png`。

回归与完整性：`npx prettier --check tests/e2e/about-hero-reveal.spec.ts`、`npx eslint tests/e2e/about-hero-reveal.spec.ts`、`git diff --check -- tests/e2e/about-hero-reveal.spec.ts docs/LUNA.md` 均 exit 0；`r6-hash-report.json` 核对 `preserved-before.sha256` **9/9**、`source-freeze.sha256` **7/7** match。初始布局探针因把中文 H1错误按英文字符阈值 `>20` 判断而失败，原始报告保留于 [`r6-probe-initial-failure.json`](../output/playwright/xyy-20261012-02/r6/luna/r6-probe-initial-failure.json)；state 中中文4视口的实际布局、图片和卡片边界均已记录，修正为非空中文标题条件后通过，属于测试探针问题，不归因实现缺陷。

Remaining risks：证据限定本地隔离 Astro 4322 与 Chromium 模拟 viewport；Terra已提供本候选类型、目标格式/Lint和维护性通过证据，Luna未重复无关 typecheck/unit/build/全量 English 或视频字幕时间轴矩阵。未访问真实 CMS/数据库，未部署、提交或推送。

Handoff：R6 独立验证完成，返回 Sol；按 LOW 流程交由 Sol 做最终验收。

#### XYY-20261012-02 — R7 四种纯色卡片独立验收

Task ID：`XYY-20261012-02`；Result：**PASS**。

Tests performed：R7 为 LOW 纯色呈现增量，Luna未修改实现或仓库测试，仅写 `output/playwright/xyy-20261012-02/r7/luna/` 证据和本日志。独立 Chromium 探针命令 `node --input-type=module < /tmp/r7_probe.mjs` exit 0，在隔离 `http://127.0.0.1:4322` 对 `/about`、`/en/about` 的 1440×900、390×844 共 **4/4 PASS**。四个卡片分别核对：`history #243a52`、`warehouse #32656b`、`honors #795d44`、`faq #625b70`，四值不同且各组合一致；卡片内无 `img`，computed `background-image` 及 `::before`/`::after` 背景图均为 `none`，无遮罩渐变；标题居中，短说明 computed 14px，文字在卡片边界内无裁切/重叠，卡片等高，桌面四列、手机单列，页面无横向溢出。白字对比度实际为 **11.65 / 6.54 / 6.07 / 6.46**，均达到4.5；四入口 `aria-controls`、data 属性和 dialog 结构保持，页面 `main h1` 唯一。

授权回归命令：

`PLAYWRIGHT_PORT=4322 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261012-02/r7/luna npx playwright test tests/e2e/about-hero-accessibility.spec.ts --project=chromium --workers=1 --grep 'keyboard-operable'`

结果 **1 passed，exit 0**，覆盖视频控件键盘操作、四入口打开、Escape、焦点恢复、深链 FAQ、原图库与页脚保留。桌面和手机截图已亲读：[`r7-zh-1440x900-cards.png`](../output/playwright/xyy-20261012-02/r7/luna/r7-zh-1440x900-cards.png)、[`r7-en-1440x900-cards.png`](../output/playwright/xyy-20261012-02/r7/luna/r7-en-1440x900-cards.png)、[`r7-zh-390x844-cards.png`](../output/playwright/xyy-20261012-02/r7/luna/r7-zh-390x844-cards.png)、[`r7-en-390x844-cards.png`](../output/playwright/xyy-20261012-02/r7/luna/r7-en-390x844-cards.png)。完整状态和实际 viewport 见 [`r7-color-report.json`](../output/playwright/xyy-20261012-02/r7/luna/r7-color-report.json)。

Regression coverage：`r7-hash-dialog-report.json` 核对保护 hash **9/9**、R7 三文件 source freeze **3/3**；dialog block 与 HEAD 逐字匹配，Sol提供的 `r7/sol-preservation-check.json` 记录 **46** 既有 tracked diff chunks、无 unexpected changes、dialog exact match。目标 Prettier、ESLint、`git diff --check` 均 exit 0；静态搜索确认卡片源码无 image 字段/路径、背景 URL、gradient、blur 或 scale token。未运行 R6 八组合、R5 收边、字幕矩阵、全量 type/build，符合 R7 合同。

Remaining risks：证据限定本地 Astro 4322 与 Chromium 模拟视口，未覆盖真实设备浏览器/GPU；卡片外原荣誉/仓网弹窗图片未作全页面网络禁载断言，按合同仅验证四 trigger 无装饰图片和背景资源。未访问真实 CMS/数据库，未部署、提交或推送。

Handoff：R7 独立验证完成，返回 Sol；按 LOW 流程由 Sol 完成最终视觉收口。

#### XYY-20261012-02 — R8 Editorial Gallery 独立验收

Task ID：`XYY-20261012-02`；Result：**PASS**。

Tests performed：按合同仅更新图库相关测试断言与英文 gallery copy 契约，未修改应用实现。`tests/e2e/about-cases.spec.ts` 保留其他案例/白皮书/Yundao断言，更新为6图、3组、固定六路径顺序、自然比例属性；`tests/e2e/about-hero-accessibility.spec.ts` 更新图库6图和3组/noJS正文断言；`tests/unit/english-about-ui.test.ts` 改为验证新的 `aboutGallery.en` 六图双语契约。三项受影响 Chromium E2E 命令：

`PLAYWRIGHT_PORT=4322 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261012-02/r8/luna npx playwright test tests/e2e/about-hero-accessibility.spec.ts tests/e2e/about-cases.spec.ts --project=chromium --workers=1`

结果 **3 passed，exit 0**；覆盖 About cases 受影响回归、视频控件与四入口弹窗/Escape/焦点/深链、reduced-motion/noJS、原图库与页脚保留。英文 UI 单测 `npx vitest run tests/unit/english-about-ui.test.ts` 为 **3 passed，exit 0**。`npm run typecheck` 为 **675 files，0 errors/0 warnings/4 existing hints，exit 0**；`npm run check:maintainability` 为 **838 files，exit 0**；目标 Prettier、ESLint、`git diff --check` 全部 exit 0。

独立临时探针 `node --input-type=module < /tmp/r8_probe_fixed.mjs` 为 **8/8 PASS**：`/about`、`/en/about` × 1440×900、768×900、390×844、360×768。每个组合均确认一个 gallery、一个 h2、三个 h3、六张指定图片按固定顺序加载，`complete=true` 且 `naturalWidth>0`；alt/caption双语存在，caption computed ≥13px，图片保持自然比例，图文无重叠/裁切，章节间留白、无横溢。桌面仓储主图面积大于辅助图；手机仓储主图与团队主图同宽允许规则通过。PRM 中英 **2/2 PASS**；noJS 中英 **2/2 PASS**，六图、正文、三组标题和页脚均可读/可达。实际布局尺寸摘要见 [`r8-gallery-report.json`](../output/playwright/xyy-20261012-02/r8/luna/r8-gallery-report.json)：1440主图844×474、768主图523×294、390主图350×197、360主图320×180；组间距桌面152/100px、手机62/58px。

截图已亲读，覆盖双语桌面/手机三组：`zh-1440-group-{warehouse,people,together}.png`、`en-390-group-{warehouse,people,together}.png`；全八组合截图均位于 `output/playwright/xyy-20261012-02/r8/luna/`。最终截图将每个 group header 滚到约100px以下，并仅在 QA 截图上下文隐藏 Astro dev toolbar；实际 group header 顶部位置记录在报告中。首次探针曾以组内 layout 而非 group header 定位，导致英文390截图 heading 被固定导航遮挡；该证据问题已在 [`r8-screenshot-anchor-note.txt`](../output/playwright/xyy-20261012-02/r8/luna/r8-screenshot-anchor-note.txt) 保留并修正后重拍，不归因产品实现。

Regression coverage：[`r8-hash-report.json`](../output/playwright/xyy-20261012-02/r8/luna/r8-hash-report.json) 核对 Terra source freeze **7/7**、保护源码 **13/13**、原媒体 **158/158**；旧 `src/scripts/about/gallery.ts` 已删除，旧随机/statement/frame断言引用在 src/tests 清理为空。Sol preservation check 记录45份其他 tracked diff、无 unexpected changes，legacy copy/import removal和脚本删除均保持。未重跑视频字幕时间轴、完整 reveal 矩阵或全量 E2E/build/verify，符合 R8 范围。

Remaining risks：浏览器证据限定本地 Astro 4322 与 Chromium 模拟视口；noJS 图像断言覆盖 SSR 六图和文字/页脚结构，懒加载自然解码的完整尺寸由启用JS探针逐组滚动确认；未覆盖真实设备、Safari/Firefox/GPU。未访问真实 CMS/数据库，未部署、提交或推送。

Handoff：R8 独立验证完成，返回 Sol，随后进入 Nova Review。

#### XYY-20261013-02 — 连续密集拼贴图库独立验证

Task ID：`XYY-20261013-02`；Result：**长网格阶段候选验证 PASS，已被用户 R2 改版要求取代，不构成最终验收**。用户最新要求全部照片缩小放入一屏区域并支持悬停放大查看；本节证据仅描述此前长网格候选，未证明新要求已实现。收到 Sol 停止通知后已停止源码/测试写入与额外验证，等待 R2 实施。本轮由未参与实现的独立 Luna 角色验证，实际模型继承主会话；未宣称切换为固定 GPT-5.6 型号。验证基线为当前本地冻结实现、任务合同和本次实测，既有脏差异保持。

Tests performed：仅更新 `tests/e2e/about-cases.spec.ts`、`tests/e2e/about-hero-accessibility.spec.ts`、`tests/unit/english-about-ui.test.ts` 的受影响图库断言：85 张图片、一个直属 figure 网格、零章节/分区、一个角标、src 唯一及刷新顺序保持，英文场景 alt 与双语键覆盖；原视频控件、弹窗和其他页面断言保留。`PLAYWRIGHT_PORT=4321 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261013-02/luna npx playwright test tests/e2e/about-hero-accessibility.spec.ts tests/e2e/about-cases.spec.ts --project=chromium --workers=1` 为 **3 passed（49.1s，exit 0）**；`npx vitest run tests/unit/english-about-ui.test.ts` 为 **3 passed（exit 0）**；`npm run typecheck` 为 **677 files、0 errors、0 warnings、4 既有 hints（exit 0）**；三测试目标 Prettier、ESLint 与 diff 空白检查均通过。

独立浏览器探针在隔离 `http://127.0.0.1:4321` 完成中英文 × 1440×900、768×900、390×844、360×768，**8/8 PASS**。每组合逐张滚动并 decode，85 张 `complete=true`、`naturalWidth>0`，src 与 Sol 选图清单一致且唯一，width/height 属性、自然尺寸与原尺寸清单逐项相同；所有图片 `lazy/async`、中英 alt 非空且语言正确。首屏只请求 10/13/5/5 张图库图片，滚动后加载全部 85 张。实际网格桌面三列、51 行、16px 间隙，手机两列、102 行、12px 间隙；按实际图框覆盖检查无空洞、重叠或横溢，主图/小图/竖图层次成立，刷新保持顺序。中英 no-JS **2/2 PASS**、reduced-motion **2/2 PASS**：85 图均解码，图库标题/导语可读、页脚和返回顶部可达，无横向溢出。

截图与故障分类：已亲读中文1440首中末、中文390首中末及下半衔接、中文360首单元下半、中文768标题、英文1440标题、英文768末单元、英文390标题/中部下半/末部，以及 no-JS 首图和页脚截图。可见照片在连续区域中排列，没有分组大留白、新增明显裁脸或文字遮图；只有首图白角标。截图等待目标位置与已入视口图片 decode，普通模式再等待绘制。初次探针的中文 no-JS 已通过85图/正文/页脚检查，但回首图截图的辅助 `requestAnimationFrame` 等待发生 context destroyed，随后探针进程 exit 143；原因未确证，归为验证辅助步骤/运行中断，未归为产品缺陷。原始报告和日志保留。仅复测中文 no-JS、英文 no-JS、英文 reduced-motion，改为 Node 等待、目标 boundingBox 和 decode 确认后截图，三模式 **3/3 PASS、exit 0**；未改实现、未重跑八组合。

Evidence：[`gallery-report.json`](../output/playwright/xyy-20261013-02/luna/gallery-report.json) 汇总最终矩阵/模式/哈希；[`gallery-report-initial.json`](../output/playwright/xyy-20261013-02/luna/gallery-report-initial.json)、[`gallery-probe-initial.log`](../output/playwright/xyy-20261013-02/luna/gallery-probe-initial.log) 保留初次中断；[`gallery-modes-retest.json`](../output/playwright/xyy-20261013-02/luna/gallery-modes-retest.json) 为定向复测。脚本、E2E/unit/typecheck/格式/Lint日志及首中末短截图均在同目录；未截整页长图。

Regression coverage：本次与结束时均核对保护源码 **16/16**、原媒体 **160/160**、实现 freeze **7/7** 一致，`preserved-final.log`、`media-final.log`、`source-final.log` 均 exit 0。应用实现保持冻结，仅改三测试和本日志。Remaining risks：证据限定本地 Chromium 模拟视口，未覆盖真实设备/Safari/Firefox；仅使用隔离审核静态 CMS 回退，未访问真实 CMS/数据库。未运行无关全量 verify/build、字幕完整时间轴或全站矩阵；未提交、推送、部署、安装依赖、修改环境或重启服务。Handoff：本阶段停止，证据留存；后续 R2 完成后重新独立测试，本阶段不再进入最终验收。

#### XYY-20261013-02 — R3 一屏五格照片墙与预览独立验证

Task ID：`XYY-20261013-02`；Risk：MEDIUM；Result：**Luna PASS，待 Nova Review 与 Sol 最终验收**。实际验证角色继承主会话模型，未参与图库实现；本轮只更新三个既有图库测试、新增 `tests/e2e/about-gallery-preview.spec.ts`（193 行）及本日志/ignored证据。应用十个冻结源码保持。

实际验证：隔离4321的中英文1440×900、768×900、390×844、360×780 **8/8 PASS**；85原选图片按既有顺序、唯一src/原图href、真实双语alt、lazy/async、原尺寸属性和natural尺寸均匹配。标题/说明/85图在一个视口内，section高度不超过viewport+2；桌面15×12、中屏12×15、手机9×21，统一6/4/3px间隙；逐一验证17组左上2×2主图、左下双小图、右上小图/右下竖图关系，实际网格无空洞、重叠、内部滚动或横溢。中英 no-JS **2/2 PASS**：85图可读且原图链接实际打开；中英 reduced-motion **2/2 PASS**：照片墙/大图/关闭与页脚可达。

定向E2E结果按本次实际运行合并：原 `about-cases`/`about-hero-accessibility` **3/3 PASS**；新照片墙触摸测试 **1/1 PASS**；最终仅重跑曾失败的几何、hover、键盘三个测试 **3/3 PASS（1.7m，exit 0）**。合计七项均已实际通过，未声称一次完整七项执行全绿。覆盖鼠标预览四处边缘不出视口/不遮触发图、移入预览保持、离开与Escape关闭；focus-visible预览、Enter原生dialog、Escape/关闭按钮/背景关闭、触发焦点恢复/滚动锁清理、ControlOrMeta点击仍打开原图、原介绍弹窗可用；触摸不自动hover，点击大图原比例contain、关闭后还原焦点。运行命令与完整输出见 `r3/luna/e2e-initial.log`、`e2e-retest.log`、`e2e-final-retest.log`，失败截图/trace分别保存在初轮、retest、final-retest目录，未覆盖原失败。

测试准备修正与限制：首轮新四项在并发Promise.all解码85张原图时报EncodingError；独立诊断确认85图均complete且naturalWidth>0、无HTTP/网络失败，同页逐张decode **85/85通过**，故仅改测试为顺序decode。第二轮两项是相对href与currentSrc绝对URL的比较错误，一项因八次导航等待视频load超出90秒总预算；仅将测试URL归一化、改为DOMContentLoaded后等待图库初始化，未弱化图库/交互断言。触摸通过后未重跑，三失败项定向复测通过。手机早期截图在自然尺寸/解码通过后仍有绘制暂态灰块；保留初图及短等待图，默认headless同一英文390页10秒截图与逐图decode/rAF后的截图均已全绘制并亲看。所有img computed opacity=1、display=block、visibility=visible，无filter/animation；未修改产品来处理截图时序，不将测试helper修正说成产品修复。补充完整Chromium单页对比已单独保留，不扩展全站测试。

其他验证：英文UI单测 **3/3 PASS**；本轮类型 **680 files、0 errors/0 warnings/4既有hints**；目标四测试最终Prettier/ESLint/diff检查通过；维护性 **844 files PASS**。保护源码 **16/16**、原媒体 **160/160**、最终源码freeze **10/10** 与本轮前/后核对均一致。证据根目录 [`r3/luna`](../output/playwright/xyy-20261013-02/r3/luna/)；主要报告 [`gallery-report.json`](../output/playwright/xyy-20261013-02/r3/luna/gallery-report.json)，最终手机墙 [`en-390-wall-10s.png`](../output/playwright/xyy-20261013-02/r3/luna/en-390-wall-10s.png)，悬停 [`gallery-hover-desktop.png`](../output/playwright/xyy-20261013-02/r3/luna/final-retest/gallery-hover-desktop.png)，触摸 [`gallery-touch-dialog.png`](../output/playwright/xyy-20261013-02/r3/luna/retest/gallery-touch-dialog.png)。桌面/平板墙、英文390稳定墙、悬停原比例大图与手机dialog截图均已亲看。

真实限制：本地Chromium模拟视口，未覆盖真实手机/Safari/Firefox、真实公网加载速度或实际CMS；一屏85原图加载后的布局/交互已验证，未承诺初次绘制耗时。未改实现、依赖、环境或服务，未访问真实CMS/数据库，未提交/推送/部署，未重复全站verify/build、字幕时间轴或此前长网格探针。返回 Sol → Nova Review。

#### XYY-20261013-02 — R4 仅保留原图库照片独立验证

Task ID：`XYY-20261013-02`；Risk：LOW；Result：**Luna PASS，返回 Sol 验收**。仅修改三个既有 E2E 的图库断言：82张、首图gallery-128及1280×960原尺寸、全部/about/gallery路径、16组五格与末尾两张同高左右填满；旧hover末索引84改为81，测试文件198行。英文UI单测无必要变化，未修改。应用源码未改。

实际证据：单次运行About结构和既有图库geometry两项，geometry **PASS（1.1m）**，包含现有八组合及末尾两图；About已通过图库断言，在非图库白皮书重定向请求阶段耗尽30秒总预算，原失败日志/trace保留。按Sol要求仅用CLI `--timeout=90000` 定向复测about-cases，**1 passed（23.6s，exit 0）**，未改变持久测试超时或产品代码，未重跑geometry。三测试目标Prettier、ESLint、diff检查通过。

最小浏览器冒烟中文1440×900、英文390×844 **2/2 PASS**：82个唯一src全部属于 `git show HEAD:src/data/about/gallery-images.ts` 的原图库，width/height属性、naturalWidth/naturalHeight与HEAD原值逐项一致，全部complete且加载成功，原图href一致；首图128、末两图156/035正确。实际网格无空位、重叠、内部滚动或横溢；首图悬停及末图触摸显示对应原图、contain、Escape关闭/手机焦点恢复通过。桌面悬停、英文手机完整82图墙和触摸大图截图均已亲看，无灰占位。166项R4保护哈希全部保持。

证据：[`smoke-report.json`](../output/playwright/xyy-20261013-02/r4/luna/smoke-report.json)、[`e2e.log`](../output/playwright/xyy-20261013-02/r4/luna/e2e.log)、[`structure-retest.log`](../output/playwright/xyy-20261013-02/r4/luna/structure-retest.log)、[`英文手机照片墙`](../output/playwright/xyy-20261013-02/r4/luna/en-390-wall.png)、[`桌面悬停`](../output/playwright/xyy-20261013-02/r4/luna/zh-1440-hover.png)、[`触摸大图`](../output/playwright/xyy-20261013-02/r4/luna/en-390-tap.png)。限制：本地Chromium模拟视口；本轮只针对静态选图/排位增量，不重复此前全交互、noJS/PRM、类型或全站verify/build。未改实现、原媒体、依赖、环境、服务、CMS/数据库，未提交、推送或部署。

#### XYY-20261013-02 — R5 全部157张原图库独立验证

Task ID：`XYY-20261013-02`；Risk：LOW；Result：**Luna PASS，返回 Sol 最终验收**。本轮按用户完整原图库要求验证，取代此前85/82张候选。仅更新三个既有E2E的受影响图库断言及英文UI单测，未改实现；图库测试211行。数量统一157、末图160、hover末索引156；geometry直接读取 `public/about/gallery/gallery-*.webp` 文件清单与DOM集合完全相等，不依赖实现catalog自证；删除固定五图组形状要求，保留一屏、正尺寸、大小主次、无重叠和视口边界断言。英文单测补充新增archive中英alt契约。

实际命令：`PLAYWRIGHT_PORT=4321 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261013-02/r5/luna npx playwright test tests/e2e/about-gallery-preview.spec.ts --grep 'keeps all 157' --project=chromium --workers=1` 为 **1 passed（2.1m，exit 0）**，单次覆盖中英文1440×900、768×900、390×844、360×780八组合；每组合157图全部解码、唯一且与独立目录集合相等，一个直属figure网格、section不高于视口+2、无重叠/内部滚动/横溢并保留大小层次。`npx vitest run tests/unit/english-about-ui.test.ts` 为 **3 passed（exit 0）**；`npm run typecheck` 为 **680 files、0 errors、0 warnings、4既有hints（exit 0）**。四个目标测试Prettier、ESLint及diff空白检查均exit 0。本轮无失败；未运行跨页面about-cases综合测试或完整交互套件。

最小独立冒烟命令 `node output/playwright/xyy-20261013-02/r5/luna/smoke.mjs` exit 0。中文1440×900、英文390×844 **2/2 PASS**：目录集合与独立HEAD原图库清单相等，DOM均为157张唯一原图，**missing=[]、extra=[]、原82张全部覆盖、恢复75张全部覆盖**；每张href、width/height属性、naturalWidth/naturalHeight均与原记录一致，complete为true。首图128、末两图159/160，实际网格空位0、重叠0、横溢0、无内部滚动；首图悬停与新增末图160触摸均显示对应完整原图、contain，Escape关闭及手机焦点恢复通过。166项保护哈希全部保持。

四张截图均已亲看，全部照片已绘制，无灰占位；桌面和手机同一紧凑区域内有大小层次，悬停仓储原图和手机末图生日海报显示完整比例。证据：[`geometry.log`](../output/playwright/xyy-20261013-02/r5/luna/geometry.log)、[`smoke-report.json`](../output/playwright/xyy-20261013-02/r5/luna/smoke-report.json)、[`中文桌面墙`](../output/playwright/xyy-20261013-02/r5/luna/zh-1440-wall.png)、[`桌面悬停`](../output/playwright/xyy-20261013-02/r5/luna/zh-1440-hover.png)、[`英文手机墙`](../output/playwright/xyy-20261013-02/r5/luna/en-390-wall.png)、[`新增末图触摸大图`](../output/playwright/xyy-20261013-02/r5/luna/en-390-tap.png)。同目录保留unit/typecheck/目标格式和Lint日志、原图逐项核对结果及验证前源码freeze。

真实限制：证据限定隔离本地4321、Chromium及模拟手机视口；未覆盖真实设备/Safari/Firefox或公网首次加载耗时。本轮按静态增量合同未重复完整交互、noJS/PRM、全站verify/build；未访问真实CMS/数据库，未改实现、媒体、依赖、环境或服务，未提交、推送或部署。

#### XYY-20261013-03 — 首页页脚留白与入口下划线独立验证

Task ID：`XYY-20261013-03`；Risk：LOW；Result：**Luna PASS，返回 Sol 最终验收**。实际角色继承主会话模型，未参与实现；只写本日志及本任务ignored证据，未改应用源码或仓库测试。已读合同、当前状态与Footer增量diff；其他既有脏差异保持。

使用Playwright CLI技能，在既有隔离 `http://127.0.0.1:4321` 执行 `bash /home/yj/.codex/skills/playwright/scripts/playwright_cli.sh -s=luna-footer run-code --filename output/playwright/xyy-20261013-03/luna/probe.js`，最终exit 0、报告failures为空。中英文首页1440×900、390×900四组合 **4/4 PASS**：中文桌面高度454.25→580px（+125.75），英文612.5→716.5px（+104），均超过80px；中文手机1286.23→1418.23px（+132），英文1381.98→1509.98px（+128）。桌面padding为96/48px、主网格gap48px、底部间距56px；手机64/32px、gap40px、底部间距48px；四组合页脚/页面横溢均0，可见内容无裁切。

实际基线为中文15条导航、英文14条（8服务+6快速入口），英文并非15条；本轮保持原内容。四组合逐条验证，共58条hover与58条真实Tab进入焦点：默认none→hover/focus-visible underline→移出/blur none，下划线1px、offset4px、字号16px，文字布局位置/尺寸无变化。整个页脚所有href/text与before逐字一致（中文21、英文20个链接）。中英文390微信popover点击打开、二维码解码及关闭按钮均通过；`/contact` 无home-footer类，padding40/24px、gap32px、底部间距32px、导航14px及默认无下划线保持。

中英文桌面常态、悬停及两张手机完整页脚/二维码截图已亲看，内容完整、桌面四列与手机单列层次清晰。证据：[`report.json`](../output/playwright/xyy-20261013-03/luna/report.json)、[`逐链接状态`](../output/playwright/xyy-20261013-03/luna/interaction-details.json)、[`中文桌面`](../output/playwright/xyy-20261013-03/luna/zh-1440-footer.png)、[`中文悬停`](../output/playwright/xyy-20261013-03/luna/zh-1440-hover.png)、[`英文桌面`](../output/playwright/xyy-20261013-03/luna/en-1440-footer.png)、[`中文手机`](../output/playwright/xyy-20261013-03/luna/zh-390-footer.png)、[`英文手机`](../output/playwright/xyy-20261013-03/luna/en-390-footer.png)。目标两源码Prettier、Footer ESLint及scoped diff空白检查通过；保护哈希 **30/30**，无差异。

初次探针微信选择器同时匹配打开/关闭两个按钮，保留 `probe-initial-failure.log`，只收窄证据脚本选择器；随后CLI未返回run-code内部console.log，改为return结构化结果完成证据采集，保留 `probe-no-report.log`。两项均为验证helper问题，没有修改实现或掩盖产品失败。CLI wrapper无执行位，使用bash调用成功，未修改权限。浏览器会话已关闭，开发服务保持。

真实限制：本地Chromium模拟视口，手机微信以click打开，未覆盖真实触屏硬件/Safari/Firefox。按低风险CSS合同未跑类型、build、全站E2E或verify，未新增仓库测试；未访问真实CMS/数据库、提交、推送、部署、安装依赖或修改环境。

#### XYY-20261013-03 — R2 整屏页脚布局独立复验

Task ID：`XYY-20261013-03`；Risk：LOW；Result：**Luna PASS，返回 Sol 验收**。R2仅CSS整屏体量增量；Luna只写本日志和r2/luna证据，未修改实现或仓库测试。已审合同R2与CSS相对r2/before的完整差异，仅新增min-height/flex及主网格垂直居中；Footer组件与r2/before逐字一致，30项保护hash全部匹配。

既有隔离4321的Playwright CLI命令 `bash /home/yj/.codex/skills/playwright/scripts/playwright_cli.sh -s=luna-footer-r2 run-code --filename output/playwright/xyy-20261013-03/r2/luna/probe.js` exit 0，五组合 **5/5 PASS**：中英1440×900页脚均900px，与hero900px相同（R1分别580/716.5px）；中文1280×720页脚与hero均720px。中文390×844页脚1418.23px、英文1509.98px，保持R1自然内容高度；所有组合内容边界完整、横溢0、内部溢出0、无内部滚动。主网格align-content:center，版权距底桌面48px/手机32px，全部href/text与既有基线一致。

中文桌面首个入口抽查默认none→hover underline→移出none、Tab focus-visible underline→blur none，位置/尺寸无变化。`/contact`仍无home-footer，padding40/24px、min-height0、导航14px；本轮不重复全链接交互或微信。目标CSS Prettier通过；相对before的no-index diff审阅仅含预期变更、check无空白诊断（exit 1为文件存在差异），tracked scoped `git diff --check` exit 0。CSS无适用ESLint项，未重复组件Lint或类型/build/全站测试。

四张中英桌面及手机完整页脚截图已亲看，桌面整屏留白、内容居中和底部版权符合要求，手机内容完整且未裁切。证据：[`report.json`](../output/playwright/xyy-20261013-03/r2/luna/report.json)、[`中文桌面`](../output/playwright/xyy-20261013-03/r2/luna/zh-1440-footer.png)、[`英文桌面`](../output/playwright/xyy-20261013-03/r2/luna/en-1440-footer.png)、[`中文手机`](../output/playwright/xyy-20261013-03/r2/luna/zh-390-footer.png)、[`英文手机`](../output/playwright/xyy-20261013-03/r2/luna/en-390-footer.png)。R2无产品或探针失败；浏览器会话已关闭、开发服务保持。限制：本地Chromium模拟视口，未覆盖真机/其他浏览器；未改源码、依赖、环境或外部系统，未提交/推送/部署。

#### XYY-20261013-03 — R3 仓配服务列右移独立复验

Task ID：`XYY-20261013-03`；Risk：LOW；Result：**Luna PASS，返回 Sol 最终验收**。仅写本日志及r3/luna证据，未改实现或测试。审阅R3合同和相对before的完整CSS diff，仅桌面断点新增一条 `grid-template-columns`；断点外样式及hover/focus规则逐字保持，Footer组件与r3/before逐字相同，30项保护hash全部匹配。

在隔离4321使用Playwright技能执行 `bash /home/yj/.codex/skills/playwright/scripts/playwright_cli.sh -s=luna-footer-r3 run-code --filename output/playwright/xyy-20261013-03/r3/luna/probe.js`，exit 0、failures为空。中英1440×900、1280×720及中文390×844 **5/5 PASS**：1440两语言列起点均112/481.59375/744/1060px，服务列较before428px右移 **53.59375px**，后两列差0；列宽321.59375/214.40625/268/268px，footer保持900px。1280两语言起点32/401.59375/664/980px，footer保持720px，内容自然容纳。手机四个堆叠区域均x16px、宽358px，footer1418.234375px，与R2一致，无额外水平位移。

五组合逐一检查可见元素与文本Range边界，裁切/文本越列/列重叠均为空，页面及页脚横向溢出0、页脚内部纵向溢出0；所有href/text与before逐字一致。中英1440、英文1280及中文390截图已亲看：品牌栏文字完整，英文服务长链接自然换行，列间留白清晰，手机内容保持。CSS Prettier与scoped `git diff --check`通过。按合同复用R1/R2已有hover/键盘/微信证据，未重复交互、类型、build或全站测试。

证据：[`report.json`](../output/playwright/xyy-20261013-03/r3/luna/report.json)、[`中文桌面`](../output/playwright/xyy-20261013-03/r3/luna/zh-1440-footer.png)、[`英文桌面`](../output/playwright/xyy-20261013-03/r3/luna/en-1440-footer.png)、[`英文1280`](../output/playwright/xyy-20261013-03/r3/luna/en-1280-footer.png)、[`中文手机`](../output/playwright/xyy-20261013-03/r3/luna/zh-390-footer.png)。本轮无失败，浏览器会话已关闭，开发服务保持。限制：本地Chromium模拟视口，未覆盖真机或其他浏览器；未提交/推送/部署或访问真实CMS/数据库，未修改依赖、环境或其他既有差异。

R3截图附带观察：英文1280右下既有悬浮咨询控件遮住ICP备案文字尾部；这是页脚自身边界/列重叠检查之外的实际画面现象，已向Sol报告。R3单条网格列宽变更未触及底栏或浮动控件样式，未做同尺寸R2视觉对照，因此不声称是本次新增或已经修复；本轮按服务列右移范围收口，不扩大实现或测试。

#### XYY-20261013-04 — 全站共享首页页脚独立验证

Task ID：`XYY-20261013-04`；Risk：LOW；Result：**Luna PASS，返回 Sol 最终验收**。仅更新 `tests/e2e/about-cases.spec.ts` 的旧独立页脚断言：单个 `footer.site-footer`、电话/总部地址与服务/快速入口，删除旧aside/专用aria-label/返回顶部要求；图库、案例、白皮书及Yundao断言保持。实现冻结不变，未改其他测试。

代码引用覆盖核对全部44个Astro页面文件：**43个实际页面外壳+1个纯重定向**，均经Layout/EnglishLayout/ServiceLanding输出共享Footer；仓配中英两页继续在既有ProductVideoSequence插槽内输出一次，未增加第二份。中英About已无简版页脚。样式反向改名后与before首页CSS逐字相等，Footer内容模板逐字保持；188项保护hash、4项实现freeze全部匹配，3个旧组件/样式路径已删除，原图库目录157文件保持。

Playwright CLI命令 `bash /home/yj/.codex/skills/playwright/scripts/playwright_cli.sh -s=luna-shared-footer run-code --filename output/playwright/xyy-20261013-04/luna/probe.js` 及同目录 `layout-retest.js`、`final-focused.js` 完成独立验收。中英首页/About/联系页/仓配总览×1440×900与390×844，共**16组合PASS**：单个共享页脚、原链接和文本完整，中文15/英文14导航保持；桌面高度900px、四栏x为112/481.59375/744/1060px，手机自然高度中文1418.234375px/英文1509.984375px；内容边界/文字越列/重叠/横向溢出均0。导航16px/28px、正文14px、字体family/颜色/首页背景一致，About DOM仍157张唯一原图。8个桌面入口抽查hover及真实Tab focus-visible下划线/离开恢复/无尺寸变化通过；中英About390微信弹层打开、二维码decode及关闭通过。产品四组合逐栏可滚至完整可见，版权均可达；英文390使用实际wheel两步抵达scrollTop=scrollMax=8909，版权底812.33px在844px视口内。

受影响E2E命令 `PLAYWRIGHT_PORT=4321 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261013-04/luna/e2e-retest npx playwright test tests/e2e/about-cases.spec.ts --project=chromium --workers=1 --timeout=90000` 为**1 passed（33.4s，exit 0）**，复用既有本地服务，未改持久超时。`npm run typecheck` 为**679文件、0 errors、0 warnings、4既有hints**；5文件目标Prettier、4文件ESLint、scoped diff检查均exit0。首轮E2E因旧简版背景RGB断言失败；共享Footer的Tailwind computed值为OKLCH，将仅此旧断言改为共享 `bg-slate-50` 类后通过。首轮日志、失败截图和trace保留，没有修改产品。

探针限制与修正：首轮背景同样按旧RGB预期误判；另滚到备案链接底部却检查含32/48px padding的footer底边，改为最大滚动后的实际版权与页脚边界。字体稳定复核中一次英文About内容高度短暂388.5px，后续只对英文首页与About各采3次，均稳定442px且文字几何/字体逐字相同；未要求首次字体绘制像素一致。英文仓配手机一次立即scrollTo仍处于snap前段，后续实际wheel确认全部版权可读。初轮/复核原报告均保留，所有修正只在ignored验证脚本和允许的测试断言内。

证据：[`report.json`](../output/playwright/xyy-20261013-04/luna/report.json)、[`source-audit.json`](../output/playwright/xyy-20261013-04/luna/source-audit.json)、[`定向复测`](../output/playwright/xyy-20261013-04/luna/e2e-retest.log)、[`最终有限复核`](../output/playwright/xyy-20261013-04/luna/final-focused.json)。中英About桌面/手机、产品手机首尾截图均已亲看，列距、文本和版权完整；英文桌面稳定截图为[`en-about-1440-focused.png`](../output/playwright/xyy-20261013-04/luna/en-about-1440-focused.png)，产品手机底部为[`en-product-390-bottom-focused.png`](../output/playwright/xyy-20261013-04/luna/en-product-390-bottom-focused.png)。仅本地4321合成loopback CMS回退与Chromium模拟视口，未覆盖真机/其他浏览器；未重复全站verify/build或无关回归，未改依赖/环境/服务、访问真实CMS/数据库或提交/推送/部署。Task03英文1280浮动控件覆盖备案尾部观察保持为原边界，本轮未修改或重新验收该控件。

#### XYY-20261013-05 — 157张照片拼字首轮独立验证

Task ID：`XYY-20261013-05`；Risk：LOW；Result：**FAIL，返回 Sol 判断定向复现或修复范围**。Luna仅写本日志和ignored证据，没有修改实现或任何仓库测试；既有 `about-gallery-preview.spec.ts` SHA保持 `fea0e16fa59f21d5ff559908156dcf9e00fa4ea58016de09859fda9110c71d19`。182项保护hash与4项实现freeze均保持，preferredOrder与全catalog排序代码逐字相同。

原样命令 `PLAYWRIGHT_PORT=4321 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261013-05/luna/e2e npx playwright test tests/e2e/about-gallery-preview.spec.ts --project=chromium --workers=1` 为**3 passed / 1 failed（3.4m，exit 1）**。157原图八组合完整性/一屏/非零/大小变化/无重叠越界项通过（2.5m）；keyboard/native dialog/焦点/modified link及touch完整比例弹窗两项通过。Mouse项第128行在索引65/gallery-117的hover后等待预览可见失败；索引0与23及移入大图/Escape步骤已通过。trace call@335记录旧指针位置触发gallery-109预览并拦截下一次hover，随后Playwright自动滚动重试出现grid拦截/不稳定，最终preview hidden；失败截图显示页面已滚向页脚。该项不能转述PASS，也未通过修改测试、放宽断言或产品样式掩盖。

独立CLI `visual-probe.js` 四代表组合**PASS**：中1440×900、英768×900横排可读56XYY；中390×844、英360×780为同一区域上56下XYY，157图全部加载、非零可见、中心可点击、原图href一致，无整体mask/clip与内部滚动/横溢，三类圆角可见。五个字符各抽索引0/40/78/109/133，原图预览contain及Escape关闭全部通过。四张字形截图及X字预览截图已亲看，字腔留白、两行结构清楚。类型**680文件0错误/0警告/4既有hints**，4源码Prettier、2TS ESLint、scoped diff通过。

证据：[`report-initial.json`](../output/playwright/xyy-20261013-05/luna/report-initial.json)、[`E2E日志`](../output/playwright/xyy-20261013-05/luna/e2e.log)、[`失败trace摘录`](../output/playwright/xyy-20261013-05/luna/mouse-failure-trace-excerpt.json)、[`视觉报告`](../output/playwright/xyy-20261013-05/luna/visual-report.json)、[`hash-final.json`](../output/playwright/xyy-20261013-05/luna/hash-final.json)。失败完整trace/截图保留在同目录e2e/test-results，浏览器CLI会话luna-wordmark暂留供Sol决定后的有限复核；开发服务未改。限制：本地4321合成loopback CMS回退、Chromium模拟视口；未全站build/verify、未改测试或实现/依赖/环境、未访问真实CMS/数据库或提交推送部署。后续仅处理此Mouse阻塞，已通过八组合与其他交互不重复扩张。

#### XYY-20261013-05 — R2 Escape悬停修复独立复验

Task ID：`XYY-20261013-05`；Risk：MEDIUM；Result：**Luna PASS，待 Nova Review 与 Sol 验收**。经Sol扩展范围后，仅在 `tests/e2e/about-gallery-preview.spec.ts` 新增47行行为回归，现258行；除新增测试块外原测试文本逐字相同，未降低原断言或改持久超时。最终测试SHA `b7dd5a2fab97e4448f9e2916dedf681de994d983a7781ceb3c6394fc2d8c7e9c`。应用实现未修改，180项其余保护hash、4项拼字静态freeze及R2脚本SHA `089a4735669bd1ad87f13340237bcc964cc1ce6e5257cb625043e2dc73be32cc` 全部匹配。

新增回归在真实浏览器中动态寻找被预览大图覆盖的另一缩略图：指针移至该覆盖位置后按Escape，静止260ms保持关闭；确认露出的链接处于hover，再在同一缩略图内移动1px，正确原图预览恢复；再次Escape后键盘Tab仍可显示与关闭预览。为证明能捕捉旧缺陷，额外只在一个本地CLI页面临时路由中注入 `r2/before` 原脚本的转译结果，完全同场景260ms后原代码重开gallery-021，`newRegressionWouldFail=true`；路由实际拦截一次，执行后已撤销并导航about:blank，没有替换应用文件或服务器资源。红证见 [`red-proof.json`](../output/playwright/xyy-20261013-05/r2/luna/red-proof.json)，新实现回归通过。

首轮命令 `PLAYWRIGHT_PORT=4321 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261013-05/r2/luna/e2e npx playwright test tests/e2e/about-gallery-preview.spec.ts --project=chromium --workers=1 --grep 'mouse previews|Escape keeps|keyboard and native|touch opens'` 为**3通过/1失败（总1.8m）**：新增Esc回归29.0s、keyboard17.7s、touch11.2s通过；原mouse耗尽既有30s总预算，报告36.9s含结束处理，不能算通过。trace量化导航8.89s、157图顺序decode18.35s，首张hover及可见性断言已成功，随后读href时总预算耗尽；与原先第三图hidden缺陷不同。Sol认可后仅原mouse用CLI `--grep 'mouse previews' --timeout=90000` 定向复测，保持所有断言和源码不变，**1 passed（测试16.5s/总17.8s，exit0）**。四项行为均已实际通过，不声称首轮单次四项全绿；已PASS八组合几何/四代表字形视觉通过静态freeze复用，未重复。

类型检查**680文件、0错误、0警告、4既有hints**；脚本与测试目标Prettier/ESLint、scoped diff通过。Esc移动后恢复图、mouse连续悬停与手机原比例dialog截图均已亲看，图片完整、关闭入口可读；初轮失败日志、trace和截图原样保留。证据：[`最终报告`](../output/playwright/xyy-20261013-05/r2/luna/report.json)、[`首轮E2E`](../output/playwright/xyy-20261013-05/r2/luna/e2e.log)、[`mouse定向复测`](../output/playwright/xyy-20261013-05/r2/luna/mouse-retest.log)、[`超时trace耗时`](../output/playwright/xyy-20261013-05/r2/luna/mouse-timeout-trace.json)、[`最终hash`](../output/playwright/xyy-20261013-05/r2/luna/hash-final.json)。仅本地4321合成loopback CMS回退与Chromium模拟视口，未真机/跨浏览器或全站verify/build；未改实现/依赖/环境/服务、访问真实CMS/数据库或提交推送部署。浏览器会话已关闭，开发服务保持，交回Sol安排Nova审阅。

#### XYY-20261013-05 — R3 拼字放大独立复验

Task ID：`XYY-20261013-05`；Risk：LOW；Result：**Luna PASS，返回 Sol 最终验收**。本轮仅写本日志及 `r3/luna` 证据，没有修改实现或仓库测试。已审相对 `r3/before` 的两份 CSS 完整差异，仅拼图区最大宽度/比例、说明栏阅读宽度与手机左右间距调整；184项保护hash及2份CSS冻结hash全部匹配。

在既有隔离4321执行 `bash /home/yj/.codex/skills/playwright/scripts/playwright_cli.sh -s=luna-wordmark-r3 run-code --filename output/playwright/xyy-20261013-05/r3/luna/probe.js`，exit 0、failures为空。中英1440×900、768×900、390×844、360×780共 **8/8组合PASS**。逐页先解码157图并等待字体和两帧绘制，临时注入before CSS测量后移除，再测候选；没有修改磁盘CSS。两语言尺寸相同：1440由1136×313.375增至1376×427.03125px，宽 **+21.13%**、高 **+36.27%**；768由704×194.203125增至704×218.46875px，高+12.50%；390由350×329.40625增至358×421.171875px，高 **+27.86%**；360由320×301.171875增至328×385.875px，高 **+28.13%**，全部满足合同阈值。

八组合DOM原图集合均与独立目录清单157文件完全相同，href与src对应、全部加载、非零可见且中心点可命中。所有缩略图在同一屏内，图片重叠、页面横溢、网格内部溢出均0，标题与导航、说明与拼图区均不重叠，整体无mask/clip。桌面及768为横排56XYY，手机为同区上56下XYY。抽查中文1440悬停原图gallery-147、contain显示和Escape关闭通过；英文390在hasTouch/isMobile真实触摸上下文点击gallery-094，完整比例contain显示、比例误差0.00001675以内及关闭通过。

两份目标CSS `npx prettier --check` 与scoped `git diff --check` exit 0。CSS无适用ESLint项；按纯CSS合同未运行类型、build、verify、全站E2E或新增仓库测试，既有R2行为回归未修改。已亲看中1440/390、英1440/768/360字形截图及英390原图弹窗截图，照片加载完整、字腔和两行结构清楚、标题留白正常。证据：[`report.json`](../output/playwright/xyy-20261013-05/r3/luna/report.json)、[`hash-report.json`](../output/playwright/xyy-20261013-05/r3/luna/hash-report.json)、[`中文桌面`](../output/playwright/xyy-20261013-05/r3/luna/zh-1440-wordmark.png)、[`中文手机`](../output/playwright/xyy-20261013-05/r3/luna/zh-390-wordmark.png)、[`英文窄屏`](../output/playwright/xyy-20261013-05/r3/luna/en-360-wordmark.png)、[`触摸原图`](../output/playwright/xyy-20261013-05/r3/luna/en-390-tap.png)。

本轮无产品或探针失败，CLI会话 `luna-wordmark-r3` 已关闭（exit 0），开发服务保持。限制：仅本地loopback合成CMS回退及Chromium模拟视口/触摸，未覆盖实体手机或其他浏览器；未访问真实CMS/数据库、修改依赖/环境、提交/推送/部署。

#### XYY-20261013-05 — R4 图库文案独立复验

Risk：LOW；Result：**Luna PASS，返回 Sol 验收**。仅将 `tests/unit/english-about-ui.test.ts` 三个既有英文字符串更新为新eyebrow/heading/hint，其余测试与r4/before逐字相同，没有新增测试或修改实现。测试SHA为 `eeba55a03c95323268424b3126f12d5eff514035daed97b99956948e87b41116`；185项保护hash、文案源码freeze全部匹配；排除中英四字段后文案源码与before逐字相同，alt/dialog/close保持。

`npx vitest run tests/unit/english-about-ui.test.ts` 为 **3/3 PASS（1.06s）**；文案与测试目标Prettier、ESLint及scoped diff检查exit0。Playwright CLI `-s=luna-wordmark-r4 run-code --filename output/playwright/xyy-20261013-05/r4/luna/probe.js` 完成中英1440×900、360×780四组合，新eyebrow/heading/introduction/hint逐字正确；157原图同集且全部加载、非零可见、中心可命中，一屏边界及无横溢通过。R3尺寸保持：桌面1376×427.03125px、手机328×385.875px，桌面56XYY横排、手机56/XYY两行；四张截图已亲看，标题、说明、导航和照片互不遮挡。

首轮探针把桌面h2的scrollHeight超过clientHeight判为裁切，保留 `report-initial.json`。仅追加两个桌面标题定向 `text-overflow-check.js`：h2及所有祖先均overflow visible、clip-path none，实际文字Range无裁切；首轮Range已证明与相邻文本/导航/图片不重叠。修正ignored探针判据并将有限复核附入最终报告，没有改源码或放宽仓库断言，未重复四组合或增加其他回归。证据：[`最终报告`](../output/playwright/xyy-20261013-05/r4/luna/report.json)、[`定向文字边界`](../output/playwright/xyy-20261013-05/r4/luna/text-overflow-check.json)、[`中文桌面`](../output/playwright/xyy-20261013-05/r4/luna/zh-1440-copy.png)、[`英文手机`](../output/playwright/xyy-20261013-05/r4/luna/en-360-copy.png)。

仅本地4321合成loopback CMS回退与Chromium模拟视口；未覆盖真机/其他浏览器，按文案范围未重复图片交互、八尺寸或全量类型/build/verify。没有提交、推送、部署或真实CMS/数据库/依赖/环境操作，开发服务保持。

本轮CLI会话 `luna-wordmark-r4` 已关闭（exit 0）。

#### XYY-20261013-05 — R5 背景柔光与颗粒独立复验

Risk：LOW；Result：**Luna PASS，返回 Sol 验收**。仅写本日志及r5/luna证据，未改实现或仓库测试。相对before审阅唯一CSS差异：新增背景与颗粒伪元素，shell只增加relative/z-index；其余全部既有布局规则逐字保持。186保护hash及1份CSS freeze复核匹配，目标CSS Prettier与scoped diff通过。

Playwright CLI `-s=luna-wordmark-r5 run-code --filename output/playwright/xyy-20261013-05/r5/luna/probe.js` exit0，中英1440×900、360×780 **4/4 PASS**。图片解码及字体/绘制稳定后，在原style节点临时替换before内容，保留响应式层叠位置，测完恢复；四组合标题/图库/157张照片相对section几何最大差均 **0px**。图源、顺序、alt、圆角、object-fit与字体/文字颜色逐项相同；157图全部加载、可见、中心可命中且一屏完整，横溢/内滚0，无文字与导航/照片重叠。伪元素pointer-events:none、z-index0、opacity0.045，内容z-index1，只有颗粒层有30%淡入mask。中文桌面hover正确原图及Escape关闭、英文手机真实tap正确原图与关闭均通过。

四张背景截图和手机原图弹窗已亲看：浅灰蓝、淡蓝/暖橙柔光与微粒克制，中心及标题区近白，上下渐变自然，照片没有被装饰染色。针对指定橙色eyebrow，额外读取文字左侧3px窄条背景像素：桌面估算对比4.738–4.770，手机4.499–4.661；手机取样包含既有导航阴影，最低4.499未四舍五入称为4.5。该邻近像素采样不是字形下完整色彩审计，视觉文字清楚，已将采样范围和数值交Sol；没有扩大为整站审计或改动文字/导航。

证据：[`report.json`](../output/playwright/xyy-20261013-05/r5/luna/report.json)、[`hash-report.json`](../output/playwright/xyy-20261013-05/r5/luna/hash-report.json)、[`中文桌面`](../output/playwright/xyy-20261013-05/r5/luna/zh-1440-background.png)、[`英文手机`](../output/playwright/xyy-20261013-05/r5/luna/en-360-background.png)、[`触摸原图`](../output/playwright/xyy-20261013-05/r5/luna/en-360-tap.png)。本轮无几何或交互失败。仅本地4321合成loopback CMS回退和Chromium模拟视口/触摸；CSS无适用ESLint项，未跑类型、全量测试/build/verify或新增测试，未覆盖真机/其他浏览器。未访问真实CMS/数据库或修改依赖/环境，未提交推送部署，开发服务保持。

本轮CLI会话 `luna-wordmark-r5` 已关闭（exit 0）。

#### XYY-20261013-05 — R6 雾面玻璃背景独立复验

Risk：LOW；Result：**Luna PASS，返回 Sol 验收**。仅写本日志及r6/luna证据，未改源码或仓库测试。唯一CSS增量限定背景与两个伪元素；从shell至文件末尾的全部内容样式与before逐字相同。186保护hash及1份CSS freeze最终复核匹配，目标CSS Prettier与scoped diff通过。

Playwright CLI `-s=luna-wordmark-r6 run-code --filename output/playwright/xyy-20261013-05/r6/luna/probe.js` exit0，中英1440×900、360×780 **4/4 PASS**。原style节点临时替换before内容并恢复，图片解码/字体和双rAF稳定后对照：标题、网格、157图相对section最大几何差均 **0px**。全量原图、顺序、alt、圆角、object-fit、字体与文案保持；全部加载、非零可见、中心可命中且一屏完整，横溢/内滚0，文字与导航/照片不相交。before装饰层为blur(24px) saturate(0.85)，after为0.065静态颗粒，二者pointer-events:none、z-index0，内容层z-index1；section及全部内容元素filter/backdrop-filter均none。

中文桌面hover正确原图及Escape关闭、英文手机真实tap正确原图及关闭通过。仅中文桌面和英文手机临时禁用backdrop-filter模拟回退：背景渐变和半透明光层保留，全部图可见可命中，几何差仍0px；临时覆盖已移除。四张常态、两张回退和触摸原图截图均已亲看：灰白雾面/斜光与右下克制暖色可辨，顶部明亮，文字照片锐利，回退仍清楚。

证据：[`report.json`](../output/playwright/xyy-20261013-05/r6/luna/report.json)、[`中文桌面`](../output/playwright/xyy-20261013-05/r6/luna/zh-1440-background.png)、[`英文桌面`](../output/playwright/xyy-20261013-05/r6/luna/en-1440-background.png)、[`中文手机`](../output/playwright/xyy-20261013-05/r6/luna/zh-360-background.png)、[`英文手机`](../output/playwright/xyy-20261013-05/r6/luna/en-360-background.png)、[`桌面回退`](../output/playwright/xyy-20261013-05/r6/luna/zh-1440-no-backdrop.png)、[`手机回退`](../output/playwright/xyy-20261013-05/r6/luna/en-360-no-backdrop.png)。本轮无失败，证据SHA清单见同目录 `evidence-freeze.json`，CLI会话已关闭（exit0），开发服务保持。限本地4321合成loopback CMS回退及Chromium模拟视口/触摸；无滤镜回退使用临时CSS模拟，并非旧版浏览器实测。CSS无适用ESLint项，未跑类型/全量测试/build/verify、未新增测试或访问真实服务，未修改依赖/环境、提交推送部署。

#### XYY-20261014-01 — Google验证文件独立验证

Risk：LOW；Result：**Luna PASS，返回 Sol 验收**。仅写本日志与 `output/search-console/xyy-20261014-01/luna` 证据，未改实现或测试。源文件、public目标和实际HTTP响应均53字节，逐字节相同，SHA256均为合同基线 `d845e80bd2a399ebf7e2de2b6e0a692fa447eae7707c79e714408e4bc9c4bac9`。使用不跟随重定向的 `curl --silent --show-error --max-time 15 --dump-header … --output … --write-out '%{json}' http://127.0.0.1:4321/google4adb4e763f43adcd.html`，exit0、直接HTTP200、redirectCount0、无Location，Content-Type为text/html;charset=utf-8，没有模板/开发脚本注入。

`git check-ignore --no-index -q` 对目标exit1，`git ls-files --others --exclude-standard`能发现该文件；两个其他public HTML路径探针均exit0，未创建探针文件。`.gitignore`相对HEAD仅增加准确文件名例外，两份实现freeze匹配；排除本任务忽略规则及授权角色日志/状态文件后，其他tracked diff与baseline完全一致。scoped `git diff --check`通过。原厂验证文件以精确字节为准，不对其运行会改变内容的格式化；本轮无UI/逻辑变化，未新增镜像测试或运行浏览器、类型/build/verify。

证据：[`report.json`](../output/search-console/xyy-20261014-01/luna/report.json)、[`HTTP元数据`](../output/search-console/xyy-20261014-01/luna/http.json)、同目录原始响应头/响应体。本地4321服务保持，未修改环境或访问真实CMS/数据库，未提交推送部署或操作Search Console；本地响应成功不代表线上发布或站点所有权验证完成。

#### XYY-20261014-02 — GitHub同步候选独立门禁

Task ID：`XYY-20261014-02`；Risk：MEDIUM；Result：**Luna FAIL，返回 Sol 处理候选门禁后再复测**。

Expected：当前候选应在 loopback 不可达 CMS 合成环境下通过 `npm run verify`（exit 0）、`npm run format:check`、`git diff --check`，并可执行 About/页脚桌面与手机定向回归。Actual：`npm run format:check` exit 0；`git diff --check` exit 0；`npm run verify` exit 1，在 `check:maintainability` 停止，报告 `src/data/about/gallery-catalog.ts` 211 行超过 180 行、`tests/e2e/about-gallery-preview.spec.ts` 259 行超过 220 行。verify 已完成的 typecheck 为 680 files、0 errors、0 warnings、4既有hints，lint 已通过；该两项是候选实现/测试预算缺陷，不能转述为环境阻塞或 PASS。

Reproduction：

```text
DIRECTUS_URL=http://127.0.0.1:1
PUBLIC_DIRECTUS_URL=http://127.0.0.1:1
PUBLIC_SITE_URL=http://127.0.0.1:4521
PLAYWRIGHT_PORT=4521 PLAYWRIGHT_ARTIFACTS_DIR=output/git-sync/xyy-20261014-02/luna/playwright npm run verify
```

同一环境下的 `npx playwright test tests/e2e/about-cases.spec.ts tests/e2e/about-hero-accessibility.spec.ts tests/e2e/about-hero-reveal.spec.ts tests/e2e/about-gallery-preview.spec.ts tests/e2e/english-acceptance-routes.spec.ts --project=chromium --project=mobile --workers=1 --timeout=90000` 未进入浏览器测试：Playwright webServer 的构建前 `check-public-artifacts` 直接递归扫描 `public`，因批准白名单尚未包含该准确根文件及53字节内容而拒绝 `google4adb4e763f43adcd.html`，与 Git tracked/staged 状态无关，进程 exit 1。依 Sol 指示未将后续手动 `npx astro build` 或未启动的重测解释为 UI PASS；手动构建仅作为诊断，exit 0，未替代正式门禁。

Evidence：[`verify.log`](../output/git-sync/xyy-20261014-02/luna/verify.log)、[`format-check.log`](../output/git-sync/xyy-20261014-02/luna/format-check.log)、[`maintainability.log`](../output/git-sync/xyy-20261014-02/luna/maintainability.log)、[`diff-check.log`](../output/git-sync/xyy-20261014-02/luna/diff-check.log)、[`about-footer-e2e.log`](../output/git-sync/xyy-20261014-02/luna/about-footer-e2e.log)、[`about-footer-e2e-retest.log`](../output/git-sync/xyy-20261014-02/luna/about-footer-e2e-retest.log)、[`manual-build.log`](../output/git-sync/xyy-20261014-02/luna/manual-build.log)。基线 HEAD 为 `00318b57442903b7c28e5c541795a0dc05f91af8`；`baseline-status.txt` 记录 89 项候选状态。未修改应用实现、仓库测试、环境文件、CMS、数据库、权限、提交或推送。

Likely affected area：维护性预算配置/候选新增图库数据与其 E2E 测试文件；测试启动门禁还受公共 HTML 精确白名单与内容校验影响。Severity：**MEDIUM**，因 `npm run verify` 未达成，不能进入 Nova review 或 GitHub 同步验收。

Regression coverage：完成格式检查、空白 diff 检查、verify 的 typecheck/lint 阶段及候选门禁诊断；About/页脚桌面与手机 Playwright 本轮未执行，上一任务日志中的历史 PASS 不替代本轮证据。Remaining risks：需 Sol 按本 Task ID 交 Terra 做最小预算/候选修复并由公共 HTML 白名单准确放行，随后 Luna 重新执行 `npm run verify` 与定向浏览器回归；本轮未部署、未访问真实 CMS/数据库、未提交或推送。

#### XYY-20261014-02 R1 — GitHub同步候选复测

Task ID：`XYY-20261014-02`；Risk：MEDIUM；Result：**Luna FAIL，返回 Sol 处理剩余测试断言后再复测**。

Expected：R1 应保持157项图库元数据/顺序和原E2E断言覆盖，且在 loopback 不可达 CMS 合成环境下通过 `npm run verify`、格式/diff 门禁和 About/页脚桌面手机定向 E2E。Actual：

- `npm run verify` exit 0：typecheck 683 files、0 errors/0 warnings/4既有hints；lint 通过；maintainability 847 files；public assets 69 referenced/103 deployment；Vitest 124 files、837 tests passed；build Complete。
- `npm run format:check` exit 0；`git diff --check` exit 0。
- 正式定向 E2E exit 1：**18 passed、4 failed、10 skipped（5.3m）**。`about-gallery-layout`、English acceptance、其余 gallery mouse/keyboard/touch 通过；4项失败为2个已由R2修订的旧断言（`about-cases` 背景纯白、`about-hero-accessibility` 两处旧具名简版footer）和 Escape 回归第92行 `:hover` 断言。R2两文件定向复测为 **3/3 passed（32.3s，exit 0）**。
- Escape 单项正式复测在独立 TMPDIR 通过容量门禁后仍为 **1 failed（9.3s，exit 1）**，失败保持在 `tests/e2e/about-gallery-preview.spec.ts:92` 的 `exposed.matches(':hover')`，未进入后续真实移动/键盘断言。

Reproduction：

```text
DIRECTUS_URL=http://127.0.0.1:1 PUBLIC_DIRECTUS_URL=http://127.0.0.1:1
PUBLIC_SITE_URL=http://127.0.0.1:4522 PLAYWRIGHT_PORT=4522
PLAYWRIGHT_ARTIFACTS_DIR=output/git-sync/xyy-20261014-02/luna/r1/playwright
npx playwright test tests/e2e/about-gallery-layout.spec.ts tests/e2e/about-gallery-preview.spec.ts tests/e2e/about-cases.spec.ts tests/e2e/about-hero-accessibility.spec.ts tests/e2e/about-hero-reveal.spec.ts tests/e2e/english-acceptance-routes.spec.ts --project=chromium --project=mobile --workers=1 --timeout=90000
```

Escape 诊断在与正式 runner 相同的 headless Chromium 1440×900 上重复3次：覆盖点固定为 `index=9, (209.5547,385.4609)`；Esc 后260ms，3/3 hit-test 均命中 `/about/gallery/gallery-141.webp`，目标 bbox 为 `x=198.1875,y=370.6719,w=22.7344,h=29.5781`，无遮挡、`pointer-events:auto`，preview 已关闭；`:hover` 为 **false/true/false**。随后同点移动 `(+1,+1)` 后3/3 `:hover=true`，preview 3/3 恢复 `gallery-141.webp`。这证明真实 hit-test 和预览恢复路径有效，失败来自静止指针的 CSS 伪类更新时序，不是产品预览行为复现失败。

Evidence：[`verify.log`](../output/git-sync/xyy-20261014-02/luna/r1/verify.log)、[`format-check-rerun.log`](../output/git-sync/xyy-20261014-02/luna/r1/format-check-rerun.log)、[`diff-check.log`](../output/git-sync/xyy-20261014-02/luna/r1/diff-check.log)、[`e2e.log`](../output/git-sync/xyy-20261014-02/luna/r1/e2e.log)、[`about-footer.log`](../output/git-sync/xyy-20261014-02/luna/r1/r2-retest/about-footer.log)、[`escape-retest-tmpdir.log`](../output/git-sync/xyy-20261014-02/luna/r1/escape-retest-tmpdir.log)、[`escape-headless-diagnostic.log`](../output/git-sync/xyy-20261014-02/luna/r1/escape-headless-diagnostic.log)、[`trace-extract/0-trace.trace`](../output/git-sync/xyy-20261014-02/luna/r1/trace-extract/0-trace.trace)。首轮 `/tmp` 容量不足的 Escape 启动阻塞也保留于 `escape-retest.log`；改用本任务独立数据盘 TMPDIR 后正式复测进入 runner。所有服务端口4522–4526均已停止，无真实 CMS/数据库/部署/提交/推送操作。

Likely affected area：`about-gallery-preview.spec.ts` 第92行测试断言将 CSS `:hover` 采样时机当作产品契约；其余R2修订的旧断言已通过。Severity：**MEDIUM**，因为正式 E2E 仍有1项测试失败，不能报告整体 PASS 或进入 Nova review。

Regression coverage：R1完整 verify、格式/diff、双设备 About/页脚定向矩阵及R2两个旧断言复测均有实际证据；layout、gallery mouse/keyboard/touch、hero reveal、English acceptance均实际通过。Remaining risks：需 Sol 按同一 Task ID 交 Terra 只修 Escape 测试的命中判据并由 Luna 重跑该失败用例及适用回归；不应修改产品实现或以放宽等待替代。未运行 `verify:release`，未部署或访问真实外部服务。

#### XYY-20261014-02 R3 — GitHub同步候选最终独立复测

Task ID：`XYY-20261014-02`；Risk：MEDIUM；Result：**Luna PASS，返回 Sol 并可交 Nova review**。仅写本日志及 `output/git-sync/xyy-20261014-02/luna/r3` 证据；未修改实现、测试、环境、CMS、数据库、权限，未提交、推送或部署。

Tests performed：

- Terra R3 仅将 Escape 用例的 `:hover` 伪类采样替换为同一点的 `document.elementFromPoint(...).closest('[data-gallery-thumbnail]') === link` 命中断言；260ms关闭等待、1px真实移动、预览、键盘与超时保持。正式 headless Chromium Test Runner 命令 exit 0：`npx playwright test tests/e2e/about-gallery-preview.spec.ts --project=chromium --workers=1 --timeout=90000 --grep 'Escape keeps'`，**1 passed（21.3s）**。
- 最终候选使用绝对数据盘 `TMPDIR=/home/yj/data/website/output/git-sync/xyy-20261014-02/luna/r3/tmp`、loopback 不可达 CMS/线索 API（127.0.0.1:1）运行 `npm run verify`，exit 0。typecheck：683 files，0 errors、0 warnings、4 hints；lint 通过；maintainability：847 project files；public assets：69 referenced/103 deployment；Vitest：**124 test files、837 tests passed**；`astro build` Complete。
- `npm run format:check` exit 0；`git diff --check` exit 0。R3 前后候选测试/门禁文件 SHA 一致，见 `source-hashes-pre.txt` 与 `source-hashes-post.txt`；当前工作树状态仅记录并行任务已有差异及本任务日志，未将其误报为本角色所有权。

Regression coverage：三轮不重复计数共 **22 个不同 page use cases** 实际通过：R1正式定向矩阵18 passed，R2修订旧 About/hero footer/background 断言3 passed，R3 Escape 1 passed；R1矩阵保留 **10 个既有 skip**。R1已通过的 layout、gallery mouse/keyboard/touch、hero reveal、English acceptance 与 R2三项未重跑；本轮最终 verify、format、diff 与 R3 Escape 均为当前实际证据。R1四项失败证据、R2修订证据和相对 TMPDIR 首轮失败日志均保留，且相对路径环境失败已用绝对路径重跑得到 PASS。

Evidence：[`escape.log`](../output/git-sync/xyy-20261014-02/luna/r3/escape.log)、[`verify-absolute.log`](../output/git-sync/xyy-20261014-02/luna/r3/verify-absolute.log)、[`verify.log`](../output/git-sync/xyy-20261014-02/luna/r3/verify.log)、[`format-check.log`](../output/git-sync/xyy-20261014-02/luna/r3/format-check.log)、[`diff-check.log`](../output/git-sync/xyy-20261014-02/luna/r3/diff-check.log)、[`source-hashes-pre.txt`](../output/git-sync/xyy-20261014-02/luna/r3/source-hashes-pre.txt)、[`source-hashes-post.txt`](../output/git-sync/xyy-20261014-02/luna/r3/source-hashes-post.txt)。R3 完成后未留下本轮 Playwright/verify 服务进程；仅保留现有无关 esbuild 进程。

Remaining risks：验证局限于本地 Chromium 桌面定向用例、既有 Pixel7/桌面矩阵和 loopback CMS fallback，未覆盖真实 CMS、Safari/Firefox、真机、生产环境或 `verify:release`；本轮不代表已提交、推送或部署。Nova review 与 Sol 的 GitHub main 推送仍是后续阶段。

#### XYY-20261014-02 R4 — 公开候选历史记录脱敏独立复核

Task ID：`XYY-20261014-02`；Risk：MEDIUM；Result：**Luna PASS，返回 Sol，交 Nova 增量 Review**。仅追加本日志及 `output/git-sync/xyy-20261014-02/luna/r4` 证据；未改实现、测试、其他记录或暂存区，未提交、推送、部署或外部写入。

Tests performed：

- 对照 Nova 原暂存快照与当前暂存候选，当前路径数为 **95**；差异仅限 `docs/NOVA.md`、`docs/SOL.md`、`docs/TERRA.md` 与本任务合同四个记录/合同路径。`docs/NOVA.md` 的快照差异只有1条删除行，当前候选对该原行的精确匹配数为0；原机器标识未复制到本日志或证据。
- 按 `final-candidate-hashes.json` 独立重算暂存内容，**78项非记录 hash 全部匹配，mismatches=[]**。审计结果见 [`staged-vs-nova-audit.json`](../output/git-sync/xyy-20261014-02/luna/r4/staged-vs-nova-audit.json) 与 [`final-hash-and-redaction-audit.json`](../output/git-sync/xyy-20261014-02/luna/r4/final-hash-and-redaction-audit.json)。
- README 与合同定向 Prettier exit 0；staged `git diff --check`、工作树 `git diff --check` 均 exit 0。完整 `docs/NOVA.md` 历史格式未扩大审计，沿用 Terra 对既有全文件格式问题的记录。
- 按 R3 成功的绝对数据盘 `TMPDIR` 与 loopback 不可达 CMS/线索 API 假数据执行 `npm run verify`，exit 0：typecheck 683 files（0 errors、0 warnings、4 hints）、lint 通过、maintainability 847 files、public assets 69 referenced/103 deployment、Vitest **124 test files/837 tests passed**、build Complete。Vitest 输出中的既有 `Terminated` 文本未影响命令 exit 0 或通过汇总。

Regression coverage：应用和测试冻结，本轮复用已完成的 **22个不同 page use cases** 与 **10个既有 skip** 证据，不重跑 E2E；本轮新增验证仅针对公开候选记录、78项冻结 hash、README/合同格式、staged/worktree diff 与最终 verify。

Evidence：[`staged-vs-nova-audit.json`](../output/git-sync/xyy-20261014-02/luna/r4/staged-vs-nova-audit.json)、[`final-hash-and-redaction-audit.json`](../output/git-sync/xyy-20261014-02/luna/r4/final-hash-and-redaction-audit.json)、[`readme-contract-format.log`](../output/git-sync/xyy-20261014-02/luna/r4/readme-contract-format.log)、[`gates-summary.log`](../output/git-sync/xyy-20261014-02/luna/r4/gates-summary.log)、[`staged-diff-check.log`](../output/git-sync/xyy-20261014-02/luna/r4/staged-diff-check.log)、[`verify.log`](../output/git-sync/xyy-20261014-02/luna/r4/verify.log)。

Remaining risks：未重跑 E2E、`verify:release`、真实 CMS/生产环境；本轮只证明当前公开候选的脱敏增量和提交前 verify 通过，不代表已提交或推送。Nova 增量 APPROVED 与 Sol 后续提交/推送仍是必要阶段。

#### XYY-20261014-04 R2 — 安全修复候选独立复测

Task ID：`XYY-20261014-04`；Risk：HIGH；Result：**Luna FAIL，返回 Sol 处理门禁失败后再复测**。未修改应用实现；仅更新本日志与忽略目录 `output/security/xyy-20261014-04/luna/` 的测试 harness/证据。

Expected：R2 候选在显式公开 HTTPS 环境及 loopback 假服务下通过 `npm run verify`，并满足公开 origin、请求策略、CSP/SEO、启动 manifest、双语桌面/手机和交互 AC。Actual：配置 fixture、定向单测、构建/启动负例、浏览器补充检查均取得独立证据；最终 `npm run verify` **exit 1**，在 `check:maintainability` 停止，报 `tests/unit/request-policy.test.ts: 232 lines exceeds 220`。因此本任务整体不能报告 PASS，且 verify 后的依赖性复测不继续。

Reproduction：

```text
TMPDIR=/home/yj/data/t1404 DEPLOY_ENVIRONMENT=production \
PUBLIC_SITE_URL=https://8.138.148.179 \
DIRECTUS_URL=http://127.0.0.1:1 DIRECTUS_CONTENT_TOKEN=luna-fake-content \
XIANSUO_API_URL=http://127.0.0.1:1 XIANSUO_INGEST_TOKEN=luna-fake-ingest \
PUBLIC_DIRECTUS_URL=http://127.0.0.1:1 npm run verify
```

Evidence：[`verify-r2.log`](../output/security/xyy-20261014-04/luna/verify-r2.log)（完整 stdout/stderr 与 `LUNA_EXIT_CODE=1`）；R2 定向单测为 **3 files / 36 tests passed**，日志见 [`r2-targeted-unit.log`](../output/security/xyy-20261014-04/luna/r2-targeted-unit.log)。隔离 mode fixture 的 `--mode development`、`--mode=development` 和进程环境优先级均 exit 0，manifest 分别为 loopback 与 `https://env.example`，日志见 [`mode-fixture`](../output/security/xyy-20261014-04/mode-fixture/)。构建/启动/HTTP、Host/XFP、staging invalid、manifest missing/mismatch 原始结构化证据见 [`runtime-negative.json`](../output/security/xyy-20261014-04/luna/runtime-negative.json) 与 [`runtime-negative.mjs`](../output/security/xyy-20261014-04/luna/runtime-negative.mjs)。

浏览器既有 12 组合结果保留于 [`public-origin-browser.json`](../output/security/xyy-20261014-04/luna/public-origin-browser.json)，最新补充检查 exit 0，覆盖 `/`、`/contact`、`/about` 的 OG:image/JSON-LD origin、真实中英入口导航、桌面图库 hover/Enter/Escape、手机 tap/Escape；原始报告见 [`browser-supplement.json`](../output/security/xyy-20261014-04/luna/browser-supplement.json)，桌面/手机截图见 [`screenshots`](../output/security/xyy-20261014-04/luna/screenshots/)。harness readiness 使用 `redirect: 'manual'` 与可信测试 XFP，所有浏览器及 API 请求仅允许 loopback；本轮 `blockedExternalRequests=0`，无真实写入。此前修订前的 browser 计数仅能代表浏览器 route 拦截，不能证明 readiness 未跟随公网重定向，已保留该限制记录。

Likely affected area：`tests/unit/request-policy.test.ts` 的新增安全策略断言使文件超过维护性预算；属于候选测试门禁问题，非环境阻塞。Severity：**HIGH**，因为强制提交前门禁 `npm run verify` 未达成，不能进入 Nova 最终审阅或 Sol 验收。

Regression coverage：typecheck 已实际完成 687 files、0 errors、0 warnings、4 hints；lint 已通过后才在 maintainability 处停止。构建与运行时负例、请求策略、CSP/SEO、公开 origin 双设备浏览器补充和 12 组合已有证据；由于 verify FAIL，未将其升级为完整 PASS，也未声称 `npm run verify` 的 test/build 阶段已执行。无生产写入；最终验证使用本地 Chromium、loopback 假 CMS/API 和合成 fixture。首轮 readiness 使用默认重定向跟随，可能跟随到公开 HTTPS health GET，现有证据不能证明全部历史请求零外连；后续 harness 已改为 `redirect: 'manual'` 与 local guard。未部署、提交或推送。

Remaining risks：需 Sol 按原 Task ID 处理测试文件维护性预算失败后，由 Luna 重新运行 `npm run verify` 及适用复测；Nova review 尚未执行。运行中的本轮 app/fake 服务已清理。

#### XYY-20261014-04 R3 — 安全修复候选最终独立复测

Task ID：`XYY-20261014-04`；Risk：HIGH；Result：**Luna PASS，返回 Sol，交 Nova 最终 Review**。R3 相对 R2 仅拆分测试文件：`tests/unit/request-policy.test.ts` 208 行、`tests/unit/request-policy-security.test.ts` 24 行；未修改应用实现、维护性预算或既有 R2 行为证据。

Tests performed：

- 4 个定向单测文件共 **36/36 passed**，exit 0，见 [`r3-targeted-unit.log`](../output/security/xyy-20261014-04/luna/r3-targeted-unit.log)。
- 完整 `npm run verify` 使用短 `TMPDIR=/home/yj/data/t1404`、公开 HTTPS `PUBLIC_SITE_URL=https://8.138.148.179`、loopback 假 CMS/API 与显式测试令牌，exit 0。typecheck：**688 files，0 errors、0 warnings、4 hints**；lint 通过；maintainability：**852 files**；assets/cache checks 通过；Vitest：**127 test files、861 tests passed**；最终 Astro build Complete。完整 stdout/stderr 见 [`verify-r3.log`](../output/security/xyy-20261014-04/luna/verify-r3.log)，退出码旁证见 [`verify-r3.exit`](../output/security/xyy-20261014-04/luna/verify-r3.exit)，日志末尾含 `LUNA_EXIT_CODE=0`。
- `git diff --check` exit 0；R3 工作树测试差异仅为上述拆分文件，未扩大到实现文件。

Regression coverage：复用 R2 已实际通过且实现未变的证据：隔离 `--mode development`/`--mode=development`/进程环境优先级 fixture（[`mode-fixture`](../output/security/xyy-20261014-04/mode-fixture/)）、构建与启动 manifest/HTTP/Host/XFP/staging invalid 负例（[`runtime-negative.json`](../output/security/xyy-20261014-04/luna/runtime-negative.json)）、公开 origin 12 组合浏览器矩阵（[`public-origin-browser.json`](../output/security/xyy-20261014-04/luna/public-origin-browser.json)）及补充 SEO、JSON-LD、OG:image、真实语言导航和图库交互（[`browser-supplement.json`](../output/security/xyy-20261014-04/luna/browser-supplement.json)）。R3 未重复这些无关浏览器/fixture检查；本轮新增门禁覆盖为测试拆分后的 36 项定向单测与最终完整 verify。

Remaining risks：本轮最终验证使用本地 Chromium、loopback 假服务与显式 fixture，无生产写入；首轮 readiness 可能跟随公开 HTTPS health GET，现有证据不能证明全部历史请求零外连，后续 harness 已改为手动重定向和 local guard。未部署、提交或推送；`verify:release`、真实浏览器/真机及 Nova Review 仍是后续阶段。verify 和定向测试结束后无本轮服务进程残留。

#### XYY-20261014-05 R1 — 内容默认可见修复独立复测

Task ID：`XYY-20261014-05`；Risk：MEDIUM；Result：**Luna FAIL，返回 Sol 处理实现缺陷后再复测**。仅新增本任务测试/helper、同步 `service-motion` 断言及 ignored 证据；未修改应用实现、Task04 文件、预算、环境、CMS、数据库、提交或部署。

Expected：中英首页及纳入范围的服务正文在正常、禁用/阻断脚本、reduced-motion 和动画初始化异常后保持祖先链有效可见；部分创建后的 GSAP/WAAPI 异常应清理已建动画并立即恢复正文，后续采样不再回写透明；无外部浏览器请求。

Actual：R1 显式 CI loopback 构建 exit 0，manifest 为 `http://127.0.0.1:4399`。主 Playwright 定向套件 **6/6 passed**，覆盖中文桌面/手机 no-JS、正常/阻断脚本/reduced-motion、部分 WAAPI、observer、18 条中英服务路由、12 条代表页及既有 service-motion。补充 harness 的英文桌面/手机 no-JS/正常、服务手机正常/reduced、CTA 本地导航、detail WAAPI 部分失败和 CSP/网络 guard 均通过，`blockedExternal=[]`。

精确 GSAP 故障 harness 对本地构建的 `ServiceLanding...Cdblpyw3.js` 中 `reveal-copy.fromTo(targets)` 做 post-registration、pre-assignment 抛错，仅当 trigger 匹配 `.service-detail__header` 时触发，确认注入错误命中目标（2 targets）。R1 catch 的 `killTweensOf(i)` 和 `set(i,{clearProps:"transform,opacity,visibility,filter"})` 均实际执行；插桩记录 kill 前后该 tween 均为 `active:true,parent:true`。早期及 900ms 后 target 仍 `inlineOpacity:"0"`、computed opacity `0`，后期 tween 虽 inactive 仍保持透明。因此发现真实实现缺陷：部分创建后的 shared GSAP 异常后正文仍被隐藏。

Reproduction：

```text
TMPDIR=/home/yj/data/t1404 DEPLOY_ENVIRONMENT=ci PUBLIC_SITE_URL=http://127.0.0.1:4399
DIRECTUS_URL=http://127.0.0.1:1 PUBLIC_DIRECTUS_URL=http://127.0.0.1:1
DIRECTUS_CONTENT_TOKEN=luna-ci-token XIANSUO_API_URL=https://127.0.0.1:1
XIANSUO_INGEST_TOKEN=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa HOST=127.0.0.1 PORT=4399
TRUSTED_PROXY_CIDRS=127.0.0.1/32 npm run build
env -u CI PLAYWRIGHT_BASE_URL=http://127.0.0.1:4399 node output/diagnostics/xyy-20261014-05/luna/repair/gsap-fault-r1.mjs
```

Evidence：[`build-r1.log`](../output/diagnostics/xyy-20261014-05/luna/repair/build-r1.log)、[`e2e-r1b.log`](../output/diagnostics/xyy-20261014-05/luna/repair/e2e-r1b.log)、[`supplement-r1.json`](../output/diagnostics/xyy-20261014-05/luna/repair/supplement-r1.json)、[`gsap-fault-r1.json`](../output/diagnostics/xyy-20261014-05/luna/repair/gsap-fault-r1.json)、截图目录 [`repair`](../output/diagnostics/xyy-20261014-05/luna/repair/)。暂停前 R0 的 RAF 采样失败及中断日志保留为历史工具输出，不计入本轮结果。

静态与回归门禁：`npm run typecheck` exit 0（690 files、0 errors/0 warnings/4 hints）；`npm run lint` exit 0；`npm run check:maintainability` exit 0（854 files）；`npm run test` exit 0（127 files、861 tests passed）；R1 `npm run build` exit 0；主 E2E exit 0；精确 GSAP 故障复现 exit 1。所有浏览器 route 仅允许 localhost/127.0.0.1，补充 harness `blockedExternal=[]`；本轮无生产写入，服务已清理。

Likely affected area：`src/scripts/motion/reveal-copy.ts` 的异常清理路径及其共享 ServiceLanding 滚动正文 target；需 Terra/Sol 按原 Task ID 修复后由 Luna 重测。Severity：**MEDIUM**，因为 AC 要求故障后正文不永久隐藏，当前真实复现失败，不能进入 Nova APPROVED 或 Sol 验收。

Regression coverage：正常/禁用 JS、脚本阻断、reduced-motion、手机/桌面、中英首页、受影响服务矩阵、代表页、CTA 导航、detail WAAPI、observer、CSP/本地网络 guard 和正常 service-motion 均有实际通过证据；精确 post-registration GSAP 清理为 FAIL。Remaining risks：需处理实现缺陷后沿用同一 Task ID 进行 Luna 复测；本轮未运行 `verify:release`，未访问真实 CMS/数据库/咨询 API，未部署、提交或推送。

#### XYY-20261014-05 R2 — 故障 harness 判定修正准备

Task ID：`XYY-20261014-05`；Risk：MEDIUM；Result：**R2 harness 已准备，等待 Terra 冻结，未运行候选验证**。保留 R1 `gsap-fault-r1.mjs` 与 `gsap-fault-r1.json`，新增 [`gsap-fault-r2.mjs`](../output/diagnostics/xyy-20261014-05/luna/repair/gsap-fault-r2.mjs)。

R2 判定已修正为：必须分别覆盖 `reveal-copy` 滚动正文与 `reveal-entrance` 首屏路径，恰好捕获对应预期 pageerror、无意外 pageerror/外连/harness error、命中实际 target；不再要求调用某个具体 GSAP API，而检查已创建 timeline/child 不活动且脱离 parent、早期及 900ms 后 opacity 大于 0.95。当前仅执行 `node --check` 与 Prettier，均 exit 0；未启动服务、未构建、未运行候选实现。证据：[`gsap-fault-r2-framework.log`](../output/diagnostics/xyy-20261014-05/luna/repair/gsap-fault-r2-framework.log)。

#### XYY-20261014-05 R2 — 内容默认可见修复最终独立复测

Task ID：`XYY-20261014-05`；Risk：MEDIUM；Result：**Luna PASS，返回 Sol，交 Nova 最终 Review**。仅更新本日志及本任务 ignored 证据；未修改应用实现或 Task04 文件。

Tests performed：

- 显式 `DEPLOY_ENVIRONMENT=ci`、`PUBLIC_SITE_URL=http://127.0.0.1:4399`、loopback 假 CMS/API 与 HTTPS-form 本地咨询 URL 执行 `npm run build`，exit 0；manifest 为 `{"origin":"http://127.0.0.1:4399"}`，见 [`build-r2.log`](../output/diagnostics/xyy-20261014-05/luna/repair/build-r2.log) 与 [`build-r2.manifest.json`](../output/diagnostics/xyy-20261014-05/luna/repair/build-r2.manifest.json)。R2 16 个冻结实现 hash **16/16 匹配**。
- `gsap-fault-r2.mjs` 双路径实际运行 exit 0：`reveal-copy` 与 `reveal-entrance` 均捕获恰好预期 post-registration 错误，命中目标；早期/900ms 后 opacity 均为 1，timeline/child 均 inactive 且脱离 parent，`blockedExternal=[]`。证据见 [`gsap-fault-r2.json`](../output/diagnostics/xyy-20261014-05/luna/repair/gsap-fault-r2.json)。
- 受影响页面 no-JS 回归：18 条中英服务路由 **1/1 passed**；正常 service-motion 与 reduced-motion **2/2 passed**。见 [`e2e-service-nojs-r2b.log`](../output/diagnostics/xyy-20261014-05/luna/repair/e2e-service-nojs-r2b.log) 与 [`e2e-service-motion-r2b.log`](../output/diagnostics/xyy-20261014-05/luna/repair/e2e-service-motion-r2b.log)。R1 已通过的中英首页桌面/手机、脚本阻断、reduced-motion、代表页、CTA、WAAPI/observer、CSP 与截图证据复用，未重复无关矩阵。
- 独立静态门禁：`npm run typecheck` exit 0（690 files、0 errors/0 warnings/4 hints）、`npm run lint` exit 0、`npm run check:maintainability` exit 0（854 files）、本任务文件 Prettier exit 0。完整 861 项 Vitest 沿用 R1 未改实现范围证据，未重复运行。

Regression coverage：R2 新增验证覆盖两个真实修改 helper 的异常路径、目标命中、错误重抛、延迟可见性、无外连和服务清理；R1 的首页/代表页/交互/CSP/WAAPI/observer 证据保持有效。所有本轮本地服务已停止，未访问真实 CMS、数据库或咨询写接口，未部署、提交或推送。

Remaining risks：本轮未运行 `verify:release`，也未覆盖 Safari/Firefox、真机或生产环境；Nova Review 与 Sol 最终验收仍是后续阶段。

#### XYY-20261015-03 R2 — 发布兼容性独立复测

Task ID：`XYY-20261015-03`；Risk：HIGH；Result：**Luna FAIL，返回 Sol 处理门禁预算后再复测**。未修改应用实现；仅新增/适配本任务单测、`docs/LUNA.md` 与 ignored evidence。formal R2 冻结 `scripts/formal-test-server.mjs` SHA-256：`ad9337d4493370a45671b902e2bba6ee384b48a99b45c9dbabf46fc453b5a23c`。

Expected：隔离 staging/production 父环境可启动并通过本地兼容性矩阵；formal readiness、正常 SIGTERM、启动失败均有界且无 proxy/child 残留；`npm run verify:release` exit 0。

Actual：

- 定向 Vitest **7 files / 70 tests passed**，包括 local probe、release compatibility、旧 deployment consumers、runtime/public-site/health contracts；本任务测试侧 `astro check` exit 0（695 files、0 errors、0 warnings、4 hints），Prettier 与 `git diff --check` 通过。
- staging 隔离 hard-link worktree build/runtime exit 0：origin manifest `https://staging.example`；trusted home/version 200、health 503、CMS 空结果 404、HTTP GET 308、明文 POST 400。
- production 隔离 build/runtime exit 0：origin manifest `https://56xyy.com`；home/version 200、health 503、CMS 空结果 404、HTTP GET 308、明文 POST 400；缺失 release manifest 的 `/version` 为 503；origin mismatch 启动 exit 1。
- R2 唯一 fixture readiness SIGTERM 复测通过：同一 fixture 以旧 guard 前文本先复现 `proxy_seen_during_shutdown=1` 且 parent 超时，再以 R2 文本得到 `readiness_request_seen=1`、`proxy_seen_during_shutdown=0`、parent exit 0；正常 shutdown exit 0 且无残留，启动失败非零且无 proxy/残留。证据见 [`formal-readiness-r2-valid-summary.json`](../output/optimization/xyy-20261015-03/luna/formal-readiness-r2-valid-summary.json)、[`formal-readiness-r1.process`](../output/optimization/xyy-20261015-03/luna/formal-readiness-r1.process)、[`formal-readiness-r2.process`](../output/optimization/xyy-20261015-03/luna/formal-readiness-r2.process)、[`formal-normal-shutdown.process`](../output/optimization/xyy-20261015-03/luna/formal-normal-shutdown.process) 与 [`formal-start-failure.process`](../output/optimization/xyy-20261015-03/luna/formal-start-failure.process)。早期带旧 marker 的 R2 采样已标为无效并保留，不计结果；唯一 runId fixture、控制器及脚本已归档于 [`formal-readiness-r2-valid`](../output/optimization/xyy-20261015-03/luna/formal-readiness-r2-valid/)，污染样本记录见 [`formal-readiness-sigterm-r2-invalid-marker.json`](../output/optimization/xyy-20261015-03/luna/formal-readiness-sigterm-r2-invalid-marker.json)。
- 最终 `npm run verify:release` 实际启动但在 `check:maintainability` 停止，exit 1；未进入 assets、cache、Vitest、build、普通 E2E 或 formal contract 阶段。本次失败为维护性预算：`scripts/deploy.sh` **203 行 > 200**，`tests/e2e/contracts.spec.ts` **227 行 > 220**。二者均属 Terra 文件所有权，Luna 未修改。完整原始日志见 [`verify-release-r2-final.log`](../output/optimization/xyy-20261015-03/luna/verify-release-r2-final.log)，首轮测试类型失败另见 [`verify-release-r2.log`](../output/optimization/xyy-20261015-03/luna/verify-release-r2.log)。

Reproduction：

```text
env -i PATH=/home/yj/.local/bin:/home/yj/data/website/node_modules/.bin:/usr/bin:/bin \
HOME=/home/yj TMPDIR=/home/yj/data/t1503 CI=1 NODE_ENV=test \
DEPLOY_ENVIRONMENT=ci PUBLIC_SITE_URL=http://127.0.0.1:4399 \
DIRECTUS_URL=http://127.0.0.1:1 PUBLIC_DIRECTUS_URL=http://127.0.0.1:1 \
DIRECTUS_CONTENT_TOKEN=luna-release-content-check \
XIANSUO_API_URL=https://127.0.0.1:1 \
XIANSUO_INGEST_TOKEN=luna-release-xiansuo-check-token-012345678901234567890123 \
PLAYWRIGHT_PORT=4399 PLAYWRIGHT_FORMAL_PORT=4401 PLAYWRIGHT_FORMAL_APP_PORT=4402 \
PLAYWRIGHT_ARTIFACTS_DIR=/home/yj/data/website/output/optimization/xyy-20261015-03/luna/verify-playwright-final \
PLAYWRIGHT_FORMAL_ARTIFACTS_DIR=/home/yj/data/website/output/optimization/xyy-20261015-03/luna/verify-playwright-formal-final \
npm run verify:release
```

Evidence：矩阵原始日志与结构化结果在 [`matrix`](../output/optimization/xyy-20261015-03/luna/matrix/)，定向测试在 [`r2-test-fix-targeted.log`](../output/optimization/xyy-20261015-03/luna/r2-test-fix-targeted.log)，R2 typecheck 在 [`r2-test-fix-typecheck.log`](../output/optimization/xyy-20261015-03/luna/r2-test-fix-typecheck.log)。所有本任务 app/fixture 服务均已清理；主 4321 预览未停止。测试仅使用本地 loopback 假 CMS/咨询依赖与隔离 worktree，未执行生产写入、CMS/数据库写入、部署、提交或推送。

Likely affected area：`scripts/deploy.sh` 与 `tests/e2e/contracts.spec.ts` 的维护性预算回归。Severity：**HIGH**，因为强制发布门禁未完成，不能进入 Nova 最终审阅或 Sol 验收。

Remaining risks：需 Terra/Sol 在原 Task ID 处理上述预算后，由 Luna 重跑 `npm run verify:release`；当前 release gate 的后续 tests/build/E2E/formal 阶段没有本轮 exit 证据。staging/production 矩阵和 R2 生命周期行为已独立通过，但不能替代完整门禁。

#### XYY-20261015-03 R3 — 发布兼容性最终独立复测

Task ID：`XYY-20261015-03`；Risk：HIGH；Result：**Luna FAIL，返回 Sol 处理旧消费者测试契约后再复测**。R3 Terra 变更仅为 `scripts/deploy.sh`、`tests/e2e/contracts.spec.ts` 与新增 `tests/e2e/helpers/contract-server.ts`；当前行数分别为 194、190、39，冻结 hash：`f0d2effea49c660207dc429163776d1aeb3b7065ecdee3a5c422e7d33b912b85`、`5df78d39b327d10cf9d2dbfef854244acda3f9080ecb4115d64c45ef7bb788ca`、`eb50d97c991b00cfc542ba285c94a0dc2b04d02a170ce9c61656835250bd50eb`；formal server R2 hash 保持 `ad9337d4493370a45671b902e2bba6ee384b48a99b45c9dbabf46fc453b5a23c`。

Expected：R3 维护性修复后完整 `npm run verify:release` exit 0，既有部署消费者与全量 Vitest 保持通过。

Actual：

- R3 受影响核对通过：`bash -n scripts/deploy.sh`、contracts/helper Prettier、`git diff --check` 均 exit 0；相关 Vitest 2 files / 19 tests passed。
- 完整 `npm run verify:release` 实际进入 typecheck、lint、maintainability、assets、cache check 和全量 Vitest；typecheck 为 696 files、0 errors、0 warnings、4 hints，维护性阶段通过。
- 全量 Vitest 129 files / 883 tests 中 **126 files / 880 tests passed，3 files / 3 tests failed**，因此 gate exit 1，未进入本次 gate 的 build、普通 E2E、formal contract 或末尾 build。
- 两项既有 CMS 测试因默认 5 秒超时失败：单独将 `--testTimeout=30000` 后分别通过（`cms-initial-case-content`: 18/18；`cms-initialization-acceptance-cli`: 9/9），故归类为并行全量测试时序/资源限制，不是实现失败。
- 唯一稳定失败为 `tests/unit/deployment-capacity.test.ts` 的 `deploys through an isolated release and switches the current symlink`：它要求旧的 `curl -fsS http://127.0.0.1:$WEB_PORT/healthz` 和 `health_payload/cmsContent/contactStorage` 文本；R3 已将部署健康/identity 检查提取为 `scripts/local-release-probe.mjs`。该测试不在 Luna 本任务授权适配文件范围内，未修改或弱化。

Reproduction：

```text
env -i PATH=/home/yj/.local/bin:/home/yj/data/website/node_modules/.bin:/usr/bin:/bin \
HOME=/home/yj TMPDIR=/home/yj/data/t1503 CI=1 NODE_ENV=test \
DEPLOY_ENVIRONMENT=ci PUBLIC_SITE_URL=http://127.0.0.1:4399 \
DIRECTUS_URL=http://127.0.0.1:1 PUBLIC_DIRECTUS_URL=http://127.0.0.1:1 \
DIRECTUS_CONTENT_TOKEN=luna-release-r3-content \
XIANSUO_API_URL=https://127.0.0.1:1 \
XIANSUO_INGEST_TOKEN=luna-release-r3-xiansuo-check-token-012345678901234567890123 \
PLAYWRIGHT_PORT=4399 PLAYWRIGHT_FORMAL_PORT=4401 PLAYWRIGHT_FORMAL_APP_PORT=4402 \
npm run verify:release
```

稳定复现旧消费者：

```text
npx vitest run tests/unit/deployment-capacity.test.ts
```

Evidence：完整日志 [`verify-release-r3.log`](../output/optimization/xyy-20261015-03/luna/verify-release-r3.log)、exit [`verify-release-r3.exit`](../output/optimization/xyy-20261015-03/luna/verify-release-r3.exit)；失败分类及单独复测日志见 [`r3-failed-tests-diagnosis.json`](../output/optimization/xyy-20261015-03/luna/r3-failed-tests-diagnosis.json)、[`r3-deployment-capacity-diagnosis.log`](../output/optimization/xyy-20261015-03/luna/r3-deployment-capacity-diagnosis.log)、[`r3-cms-case-diagnosis.log`](../output/optimization/xyy-20261015-03/luna/r3-cms-case-diagnosis.log) 与 [`r3-cms-cli-diagnosis.log`](../output/optimization/xyy-20261015-03/luna/r3-cms-cli-diagnosis.log)。此前 staging/production 矩阵仍以 `https://staging.example` 与 `https://56xyy.com` origin 通过；本次 CI gate 的预期 origin 为 `http://127.0.0.1:4399`，但未到末尾 build 产出新的 final-origin 证据。

Likely affected area：`tests/unit/deployment-capacity.test.ts` 的旧部署脚本静态契约，与 R3 release-local probe 重构不一致。Severity：**HIGH**，因为强制 `verify:release` 未完成，不能进入 Nova 最终审阅或 Sol 验收。

Remaining risks：需 Sol/Terra 按原 Task ID 决定并适配该旧消费者测试后，由 Luna 重跑完整 `npm run verify:release`；不得将单独通过的两项超时诊断或 R2/R3 矩阵通过替代完整 gate。所有本轮 app/fixture 进程已清理，4321 主预览未停止；未部署、提交、推送或写入真实 CMS/数据库/咨询系统。

#### XYY-20261015-03 R3 consumer adaptation — independent gate rerun

Task ID：`XYY-20261015-03`；Risk：HIGH；Result：**Luna FAIL，返回 Sol 处理既有 E2E fixture origin 契约后再复测**。按新增授权仅修改 [`tests/unit/deployment-capacity.test.ts`](../tests/unit/deployment-capacity.test.ts)，将旧 `curl/health_payload` 静态检查替换为 `local-release-probe`、`assertWebHealthPayload`、`cmsContent`/`contactStorage` 双依赖成功和单次轮询断言；未修改应用实现或其他测试。

Tests performed：该消费者测试 **3/3 passed**；Prettier check、typecheck（696 files，0 errors/0 warnings/4 hints）和 maintainability（860 files）均通过。两项 CMS 默认超时定向重测也通过：18/18 与 9/9，未改变测试超时或实现。

完整门禁使用 `CI=1`、`DEPLOY_ENVIRONMENT=ci`、`PUBLIC_SITE_URL=http://127.0.0.1:4399`、loopback 假依赖、短 `TMPDIR` 和 `VITEST_MAX_WORKERS=2` 启动。Vitest **129 files / 883 tests passed**。Playwright 在 296 项、CI 单 worker 下运行至第 105 项后确认系统性 fixture 启动失败并停止：**100 passed、7 failed、1 interrupted、188 did not run**，受控中断 exit 130；未进入 formal contract 或最终 build。

Expected：完整 `npm run verify:release` exit 0，E2E fixture 使用与构建一致的 loopback origin。Actual：`tests/helpers/english-news-fixture.ts` 与 `tests/helpers/english-whitepapers-fixture.ts` 的 fixture 子进程固定 `PUBLIC_SITE_URL=http://127.0.0.1`，而 Playwright 构建 origin 为 `http://127.0.0.1:4399`；`server.mjs` 的 `assertBuildPublicSiteOrigin` 因 mismatch 退出 1。news/whitepaper 多个测试因此在 fixture 启动阶段失败。另 language suggestion 两项在页面已渲染后各超时 30s，待 fixture 契约修复后再判断是否独立问题。

Reproduction：

```text
env -i PATH=/home/yj/.local/bin:/home/yj/data/website/node_modules/.bin:/usr/bin:/bin \
HOME=/home/yj TMPDIR=/home/yj/data/t1503 CI=1 NODE_ENV=test \
DEPLOY_ENVIRONMENT=ci PUBLIC_SITE_URL=http://127.0.0.1:4399 \
DIRECTUS_URL=http://127.0.0.1:1 PUBLIC_DIRECTUS_URL=http://127.0.0.1:1 \
PLAYWRIGHT_PORT=4399 VITEST_MAX_WORKERS=2 npm run verify:release
```

Evidence：[`verify-release-r3-rerun.command`](../output/optimization/xyy-20261015-03/luna/verify-release-r3-rerun.command)、[`verify-release-r3-rerun.log`](../output/optimization/xyy-20261015-03/luna/verify-release-r3-rerun.log)、[`verify-release-r3-rerun.exit`](../output/optimization/xyy-20261015-03/luna/verify-release-r3-rerun.exit)；失败上下文在 [`verify-playwright-r3-rerun/test-results`](../output/optimization/xyy-20261015-03/luna/verify-playwright-r3-rerun/test-results/)，定向结果见 [`r3-cms-case-rerun.log`](../output/optimization/xyy-20261015-03/luna/r3-cms-case-rerun.log)、[`r3-cms-cli-rerun.log`](../output/optimization/xyy-20261015-03/luna/r3-cms-cli-rerun.log) 和 [`r3-deployment-capacity-rerun.log`](../output/optimization/xyy-20261015-03/luna/r3-deployment-capacity-rerun.log)。

Likely affected area：既有 `tests/helpers/english-news-fixture.ts`、`tests/helpers/english-whitepapers-fixture.ts` 与新的 build/runtime public-origin contract 不一致；本次未获授权修改它们。Severity：**HIGH**，因为完整发布门禁未完成，不能进入 Nova 最终审阅或 Sol 验收。

Remaining risks：需 Sol 决定是否授权适配上述既有 fixture 并复测 language suggestion；本轮所有测试服务已清理，主 4321 预览未停止，未访问真实 CMS/数据库/咨询系统，未部署、提交或推送。

#### XYY-20261015-03 R4 — language suggestion timeout diagnosis

Task ID：`XYY-20261015-03`；Risk：HIGH；Result：**Luna FAIL，返回 Sol 处理测试组织/预算问题后再复测**。未修改实现或受控测试；仅复用已构建的 `http://127.0.0.1:4399` dist，新增 ignored trace/诊断证据。

原样定向命令（Chromium、原 30 秒测试预算）两个失败用例均再次 exit 1。`persists keep, close, Escape, and manual switch choices` 在前三个 action context 累计约 25.95s 后，manual 段完成 `/about` 2.25s、语言切换点击 0.44s、URL 断言 0.94s，随后第二次 `page.goto('/about')` 未返回；trace 记录未完成的本地图集请求 `gallery-079.webp`。`handles malformed, denied, and fallback storage safely` 在四个前置 context 累计约 28.27s 后进入 denied 场景，`/about` 2.20s，关闭按钮已解析、可见并进入 performing click，但测试预算耗尽；没有 expect 断言失败。新鲜 context 下同 denied-storage click 独立诊断 151ms 返回，未证明业务 handler 死锁。

两组 trace 请求均只到 `127.0.0.1:4399`（分别 414/176 条，外部 0）。诊断结论为测试用例在 30 秒预算内累计多次完整 About 导航和 157 张图库资源，停在导航/点击动作而非断言。建议拆分为独立用例或每个动作独立 context，保留全部动作与断言，不提高 timeout、不删覆盖。

Evidence：[`language-timeout-diagnosis.json`](../output/optimization/xyy-20261015-03/luna/r4-language/language-timeout-diagnosis.json)、[`targeted.log`](../output/optimization/xyy-20261015-03/luna/r4-language/targeted.log)、[`targeted.exit`](../output/optimization/xyy-20261015-03/luna/r4-language/targeted.exit)、[`persist trace`](../output/optimization/xyy-20261015-03/luna/r4-language/playwright/test-results/language-suggestion-behavi-6cbb2-e-and-manual-switch-choices-chromium/trace.zip)、[`fallback trace`](../output/optimization/xyy-20261015-03/luna/r4-language/playwright/test-results/language-suggestion-behavi-29541-and-fallback-storage-safely-chromium/trace.zip)。本轮我启动的 4399 服务已停止；主 4321 PID 20029 仍在监听。未构建、未访问真实 CMS/数据库/咨询系统、未部署、提交或推送。

#### XYY-20261015-03 R4 — language suite split and release gate

Task ID：`XYY-20261015-03`；Risk：HIGH；Result：**Luna FAIL，返回 Sol 处理 R5 测试消费者适配后再复测**。本轮仅修改已授权的语言 E2E 文件与本日志，未修改应用实现或 Terra 文件。

Tests performed：

- `tests/e2e/language-suggestion-behavior.spec.ts` 将原先累计 5 个入口 context 拆为 5 个独立 test，保留原 URL、可见性、导航、刷新、焦点、Escape、manual 和 no-JS 动作；新增 [`tests/e2e/helpers/language-suggestion.ts`](../tests/e2e/helpers/language-suggestion.ts) 与 [`tests/e2e/language-suggestion-storage.spec.ts`](../tests/e2e/language-suggestion-storage.spec.ts) 保留 storage/denied/malformed 场景。三文件均 ≤220 行，Prettier、`git diff --check`、typecheck/lint/maintainability 均通过。
- 独立语言双端定向命令 exit 0：**32/32 passed**（Chromium 16、mobile 16），日志与退出码见 [`r4-language-final`](../output/optimization/xyy-20261015-03/luna/r4-language-final/)。Terra 5 个 English news/whitepaper fixture 自测报告 30/30 passed，复用其冻结结果。
- 完整 `npm run verify:release` 使用 `CI=1`、`VITEST_MAX_WORKERS=2`、短 `TMPDIR=/home/yj/data/t1503`、loopback 假 CMS/API 与 `PUBLIC_SITE_URL=http://127.0.0.1:4399`，实际 exit 1。Vitest **129 files / 883 tests passed**；E2E **299 passed、2 failed、17 skipped**，失败均为同一 repair 注入 test 的 Chromium/mobile 两个项目。因 npm 链在 E2E 非零停止，formal contract 与末次 build 未执行。原始日志、命令和 exit 见 [`verify-release-r4`](../output/optimization/xyy-20261015-03/luna/verify-release-r4/)。

Failure：`tests/e2e/service-redesign-repair.spec.ts:111` 仍以 `src/scripts/repair-workshop.ts` 或含 `data-repair-workshop` 的内联 script 为故障注入目标；当前构建已外置为同源 `/_astro/RepairWorkshop.astro_astro_type_script_index_0_lang.-NnKJOVC.js`。因此两路计数均为 0，断言 Expected 1 / Received 0；页面三个 workshop panel 仍存在且可见，controls 保持隐藏，邻近 normal/no-JS repair 与全部其他 E2E 通过。该失败是测试注入入口与当前构建产物不一致，尚未证明产品退化。

定向证据：忽略测试修改的本地 probe 对 Chromium 1440 与 mobile 390 均实际阻断上述外置模块恰好 1 次，三个 panel 全部可见、controls hidden、无 page error、无外部请求，结果见 [`repair-injection-diagnosis/probe.json`](../output/optimization/xyy-20261015-03/luna/repair-injection-diagnosis/probe.json)；失败原始 error-context 与 trace 见 [`verify-release-r4/playwright/test-results`](../output/optimization/xyy-20261015-03/luna/verify-release-r4/playwright/test-results/)。完整 gate 失败后所有 4399/fake 服务已清理，主 4321 PID 20029 保持运行。

Likely affected area：`tests/e2e/service-redesign-repair.spec.ts` 故障注入选择器；按 R5 将仅把故障目标扩展为当前确切外置同源 module，同时保留 legacy/dev 与内联 fallback、恰好一次阻断及所有原可见性断言。Severity：**HIGH**，因为 `verify:release` 未完成；当前失败归因于测试适配，不是已证实业务回归。

Remaining risks：formal contract、末次 build 和 R5 适配后的完整 gate 尚未有本轮 PASS。验证使用本地 Chromium/loopback 假依赖、无生产写入；服务端日志显示应用 dotenv loader 注入了 1 项环境（未读取或输出其值），因此不宣称未加载任何 `.env`。未部署、提交或推送。

#### XYY-20261015-03 R5 — final release compatibility gate and parent-environment matrix

Task ID：`XYY-20261015-03`；Risk：HIGH；Result：**Luna PASS，返回 Sol，交 Nova 最终 Review**。本轮仅更新授权测试、该日志与 ignored evidence；未修改应用实现、发布脚本或 4321 预览。R5 候选冻结 hash 与 [`r5-candidate-hashes.json`](../output/optimization/xyy-20261015-03/r5-candidate-hashes.json) 对照 **19/19 匹配**，无范围外漂移。

Tests performed：

- R5 故障注入定向 Chromium/mobile **2/2 passed**；静态 Prettier、scoped ESLint、typecheck（698 files、0 errors/0 warnings/4 hints）、maintainability（862 files）和 diff check 均 exit 0。证据见 [`r5-repair`](../output/optimization/xyy-20261015-03/luna/r5-repair/)。
- 最终 `npm run verify:release` 使用 `CI=1`、`DEPLOY_ENVIRONMENT=ci`、loopback 假 CMS/API、短 `TMPDIR=/home/yj/data/t1503`，exit 0：Vitest **129 files / 883 tests passed**；E2E **301 passed / 17 skipped**；formal contract **6 passed**；末次 CI loopback build 成功。完整原始命令、stdout/stderr 与退出码见 [`verify-release-r5`](../output/optimization/xyy-20261015-03/luna/verify-release-r5/)。
- 父环境矩阵均为实际 Playwright/formal 执行，子构建/启动显式 `DEPLOY_ENVIRONMENT=ci`，依赖均指向 loopback：staging normal contracts **2/2 passed，exit 0**（health closed 与 CMS-empty case 404，origin `http://127.0.0.1:4491`）；staging formal **6/6，exit 0**（formal metadata origin `https://56xyy.com`）；production normal CMS-empty/health 定向 **2/2，exit 0**（origin `http://127.0.0.1:4493`）；production formal **6/6，exit 0**（formal metadata origin `https://56xyy.com`）。结构化汇总与四组日志见 [`parent-matrix`](../output/optimization/xyy-20261015-03/luna/parent-matrix/)。
- 独立 production metadata build 使用 `DEPLOY_ENVIRONMENT=production` 与 `PUBLIC_SITE_URL=https://8.138.148.179`，loopback 假依赖，`npm run build` exit 0；`dist/server/public-site-origin.json` 实际为 `{"origin":"https://8.138.148.179"}`。证据见 [`production-build-r5`](../output/optimization/xyy-20261015-03/luna/production-build-r5/)。该包是 origin 核验包，不等同于 CI loopback 门禁包。
- 在隔离 dist 副本删除 `dist/server/public-site-origin.json` 后以 production origin 启动，进程 exit 1 且端口 4511 无 listener，错误为 `Missing build public-origin manifest`；证据见 [`public-site-manifest-missing-r5`](../output/optimization/xyy-20261015-03/luna/public-site-manifest-missing-r5/)。这与既有 release-manifest 缺失导致 `/version` 503 的证据分开记录。

矩阵早期一次错误样本标为 `INVALID_SAMPLE`，分类证据见 [`invalid-sample.json`](../output/optimization/xyy-20261015-03/luna/parent-matrix/staging-formal/invalid-sample.json)：`npm exec --no-install` 将 `--config` 当 npm 配置，启动了普通 318-test 配置；该进程已停止，未计入结果。该首次原始 run.log 随同路径纠正重跑被覆盖，现只保留实际观察到的分类记录，未重构原始日志。正确重跑命令使用 `npx --no-install playwright test --config=playwright.formal.config.ts`，日志开头明确 `Running 6 tests`。

Regression coverage：完整 CI release gate、R5 外置 RepairWorkshop module 故障注入、staging/production 父环境的 normal CMS-empty/health 与 formal 6-test consumers、production HTTPS origin manifest、public-site manifest 缺失启动保护均有本次实际证据。所有测试服务已清理；主 4321 PID 20029 持续监听且未被停止。测试仅使用本机 loopback 假依赖与显式占位令牌，无生产写入、部署、提交、推送、真实 CMS/数据库/咨询 API 操作。应用 dotenv loader 可能加载环境文件，但本轮未读取或输出其内容。

Remaining risks：矩阵子构建使用 CI loopback origin，不能代替真实部署；production HTTPS build 只验证构建元数据与本地代码路径，不访问 `8.138.148.179`。正式发布仍需 Nova Review 与 Sol 最终验收。

#### XYY-20261015-04 第一部分 — Lighthouse 隔离工具独立单测

Task ID：`XYY-20261015-04`；Risk：MEDIUM；Result：**Luna FAIL，返回 Sol/Terra 修复 workspace 外链隔离后再复测**。本轮仅修改授权的 Lighthouse 测试与 helper，未修改实现；未运行 build、typecheck、lint、format、maintainability 或 48 次 Lighthouse 采样。

Tests performed：迁移旧 runner fixture 到真实复制的 runner/helpers、隔离项目根、本地假 `npm` 构建与假 LHCI CLI；新增 workspace、command-runner 生命周期及失败 raw 证据覆盖。定向 Vitest 命令共 4 files / 18 tests：**16 passed、2 failed**。runner 的 8 条路由/3 次采样、原生 median、运行/HTTP/final-origin/assert/build failure 路径，command runner 正常失败和 TERM→KILL 路径均通过；两个 workspace 外链负例失败。

Failure：`tests/unit/lighthouse-workspace.test.ts` 的 `rejects a src symlink that resolves outside the fixture` 与 `rejects a public symlink that resolves outside the fixture` 均实际观察到 workspace 被接受。测试在 fixture 的 `src/escape-link` 或 `public/escape-link` 创建指向 fixture 外临时文件的 symlink，然后调用 `createLighthouseWorkspace({ projectRoot, temporaryRoot: /home/yj/data/t1504 })`；实际 `accepted=true`，预期应拒绝。

Evidence：原始日志 [`lighthouse-targeted-unit-r3.log`](../output/optimization/xyy-20261015-04/luna/lighthouse-targeted-unit-r3.log)、退出码 [`lighthouse-targeted-unit-r3.exit`](../output/optimization/xyy-20261015-04/luna/lighthouse-targeted-unit-r3.exit)、结构化失败 [`first-part-failure.json`](../output/optimization/xyy-20261015-04/luna/first-part-failure.json)。旧 fixture 曾误启动真实隔离采样，已中断并单独保留 [`initial-lighthouse-unit.log`](../output/optimization/xyy-20261015-04/luna/initial-lighthouse-unit.log)，不计入结果。

Likely affected area：`scripts/lib/lighthouse-workspace.mjs` 的 `assertContainedSymlinks` 当前只递归检查 `node_modules`，没有验证复制后的 `src`/`public` 内部 symlink 是否回链到 workspace 外。Severity：**HIGH for isolation contract**。按合同已停止后续门禁与采样；4321 PID 20029 保持，未访问外部服务、未写 CMS/数据库、未部署或推送。

#### XYY-20261015-04 R2 — Lighthouse 与图库基线独立复测

Task ID：`XYY-20261015-04`；Risk：MEDIUM；Result：**Luna PASS（第一部分与基线采样）**。本轮未修改应用实现；仅保留已授权测试/helper、该日志与 ignored 证据。R2 实现 workspace hash 与 Terra 记录一致；R1 外部 `src/public` symlink 失败已保留，未覆盖。

Tests performed：定向 Vitest **4 files / 24 tests passed**，命令与原始日志见 [`lighthouse-targeted-unit-r2-final-rerun.log`](../output/optimization/xyy-20261015-04/luna/lighthouse-targeted-unit-r2-final-rerun.log) 与 [`lighthouse-targeted-unit-r2-final-rerun.exit`](../output/optimization/xyy-20261015-04/luna/lighthouse-targeted-unit-r2-final-rerun.exit)。`astro check`（704 files，0 errors/0 warnings/4 hints）、scoped Prettier、ESLint、maintainability（868 files）和 `git diff --check` 均 exit 0；对应证据均在本任务 `luna/` 目录。

48LHR 基线使用单次 `npm run test:lhci:all`，`TMPDIR=/home/yj/data/t1504`、Chrome `/usr/bin/google-chrome`（155.0.8059.39）、隔离 workspace `/home/yj/data/t1504/xyy-lhci-OGkNdA`、本地假依赖和 loopback origin。一次 build 后 desktop/mobile 各 8 路由×3 次，**24+24 reports、7 commands 全部 exit 0**，`failure:null`、`rawReports:true`、`workspaceRemoved:true`、无 cleanup failure；summary 的 requested/final origin 均为 `http://127.0.0.1:4400`。原始 run/summary 及每份 report 见 [`lighthouse-all-index.json`](../output/optimization/xyy-20261015-04/luna/lighthouse-all-index.json) 与 [`output/lighthouse/2026-10-15T09-44-04-970Z-296f0278`](../output/lighthouse/2026-10-15T09-44-04-970Z-296f0278)；命令、退出码见 [`lighthouse-all-command.txt`](../output/optimization/xyy-20261015-04/luna/lighthouse-all-command.txt) / [`lighthouse-all.exit`](../output/optimization/xyy-20261015-04/luna/lighthouse-all.exit)。LHCI 有 warning：本地 SEO 多为 0.69，about 桌面一次 LCP 6238.62ms，about 移动 LCP 31169.83–38526.41ms 且 TBT 最高 1528ms，product 移动 LCP 约 4153ms；这些未导致命令失败，需在资源方案中作为波动/预算输入，不能当作稳定归因。

图库正式基线使用一次新的隔离 build/start（`PUBLIC_SITE_URL=http://127.0.0.1:4412`），不把 4321 开发页初样当作冻结传输预算。ZH/EN × desktop 1440/mobile 390 × `not-in-viewport`、`gallery-wall`、`dialog` 共 **12/12**，同一 context 按 A→B→C 顺序采样；Chrome 155.0.8059.39、DPR 1、CDP `Network.setCacheDisabled`，以 `Network.loadingFinished.encodedDataLength` 记账，并记录 response status/MIME/cache source、失败与 redirect。正式证据、逐图几何/currentSrc/anchor href、截图和每阶段全网络/图库增量见 [`gallery-cdp-baseline.json`](../output/optimization/xyy-20261015-04/luna/gallery-baseline/cdp/gallery-cdp-baseline.json)。A 四组合原图请求均为 0；自然进入图墙后四组合均加载 157 张现有原图，encoded bytes 均 16,998,686（派生路径 `/about/gallery-thumbnails/` 当前为 0）；C dialog 均严格 decode 成功并读取 `http://127.0.0.1:4412/about/gallery/gallery-128.webp`。非本地 origin 阻断计数为 0，隔离 workspace 已清理；开发页初样及修订前无效 CDP 证据均保留并明确标记，不纳入正式预算。

Regression coverage：R2 workspace 递归 symlink/复制失败清理、all 模式单次 build 与双端同 origin、production parent 隔离/enforce 透传、collect/upload raw、assert summary、7 metric median、缺输入清理及 command lifecycle 已由 24 项独立测试覆盖；48 LHR 和正式 CDP 12 组合图库数据形成后续资源优化前基线。首轮后台采样的 SIGTERM 失败 run [`2026-10-15T09-28-24-217Z-2d797d60`](../output/lighthouse/2026-10-15T09-28-24-217Z-2d797d60) 保留且未计入本 PASS。

Remaining risks：Lighthouse 是本地 loopback/fake dependency 基线，不能代表生产真实网络或 INP；SEO warning 可能受本地 CI 条件影响。当前图库仍展示原图，12 组合记录的是改动前请求/字节基线；资源生成与实施候选尚未验证。无部署、提交、推送或外部写入。

#### XYY-20261015-04 资源实施前准备

Task ID：`XYY-20261015-04`；Result：**准备完成，等待 Terra 交接**。已读取合同资源实施冻结段、`performance-budgets.json`、图库既有 E2E/helper 和 Terra 设计记录；未启动构建、Lighthouse、浏览器重测或资源实施。

已将 ignored CDP sampler 的输出目录改为 `GALLERY_OUTPUT` 参数，并保留每阶段 blocked 快照，避免后测覆盖有效基线。有效基线未重跑；48 LHR 与 CDP A/B/C 仍分别指向既有证据。修正 `lighthouse-all-index.json` 的 externalWrites 为“受保护上下文实际未观测到非本地请求、未执行 CMS/API 提交；该观察不证明上下文外请求不存在”。经 `pgrep`/`fuser` 确认无活跃归属后，仅清理旧失败 workspace `xyy-lhci-YpcoRo`，证据见 [`stale-workspace-cleanup.txt`](../output/optimization/xyy-20261015-04/luna/stale-workspace-cleanup.txt)；未触碰 4321。

实施后定向验证将保留 157 原图 hash/顺序/alt/anchor，新增派生 URL `/about/gallery-thumbnails/gallery-NNN.webp` 的完整性、可解码、缺失/损坏/cache/source/AST 失败及原图保护；E2E 覆盖中英 1440/768/390/360、DPR 2/3、hover/keyboard/touch/no-JS/关闭焦点。后测仍使用冻结 `performance-budgets.json`，并重新执行 48 LHR 与隔离 CDP A/B/C；当前基线源 hash 见 [`source-freeze-hash.json`](../output/optimization/xyy-20261015-04/luna/gallery-baseline/source-freeze-hash.json)。

视觉限制：有效 CDP gallery-wall 截图包含若干浅灰/空白样式 tile，尽管 DOM `complete`/`naturalWidth` 与严格 decode 检查通过；原因未判定，记录见 [`visual-observation.txt`](../output/optimization/xyy-20261015-04/luna/gallery-baseline/visual-observation.txt)。这不构成当前实现缺陷结论；后测需确认实际绘制与 DPR 2/3 清晰度。

#### XYY-20261015-04 R4 — contact overlay、clean build 与 contact-only 性能复测

Task ID：`XYY-20261015-04`；Risk：MEDIUM；Result：**Luna PASS**。本轮未修改应用实现；只更新了授权测试/helper、ignored harness/证据与本日志。R4 候选三项实现 hash 与冻结记录一致：`LanguageSuggestion.astro` `2a5a1d…ea31d8`、`ContactHero.astro` `79f7ee…266bd6`、`scripts/lib/lighthouse-summary.mjs` `1eebfa…e2b673`。

Tests performed：

- 定向 Chromium 隔离 E2E **24 passed / 24**（desktop/mobile）：中文 contact 360/390/430/1440 的 overlay、header/kicker/H1 矩形与关闭后 hero 稳定性，English/no-JS，home/footwear scroll/resize，以及非目标 product/about 保持 `position:relative` 均通过。隔离 workspace、假 Directus/Xiansuo 与 loopback server 已清理；截图见 `gallery-after-r4/e2e/screenshots/`，日志见 `gallery-after-r4/e2e/stdout-stderr.log`。
- clean checkout build **exit 0**：删除派生目录后实际构建生成 manifest + **157/157** 图片，全部由 Sharp 解码；结果见 `gallery-after-r4/clean-build/result.json`，workspace 已清理。
- Lighthouse summary 单测 **6/6 passed**，覆盖 first/later missing `total-byte-weight` audit、missing/non-numeric/null/string numeric value 与有效 median；日志见 `gallery-after-r4/summary-unit-r4-final2.log`。
- 最终补跑 Lighthouse 工具单测（config、runner、command-runner、workspace）与 summary 单测：**5 files / 30 tests passed，exit 0**；日志见 `gallery-after-r4/lighthouse-tools-and-summary-final.log`，退出码见同名 `.exit`。
- 使用修复后的 summary helper 对已保留的 baseline、R1、R3 三个 48-report run 重新汇总：desktop/mobile 各 **8 routes × 3 samples**，共 6 summaries，`allAuditsFinite:true`、`finalOrigins:[http://127.0.0.1:4400]`，与原已落盘 summary 的 metrics/结构逐项一致；证据见 [`summary-recheck-baseline-r1-r3.json`](../output/optimization/xyy-20261015-04/luna/gallery-after-r4/summary-recheck-baseline-r1-r3.json)。
- R3→R4 非 contact HTTP 对照与浏览器实际资源闭包均通过：`/`、`/product`、`/about`、`/xiefu-yuncang`、`/b2b-mendian-cangpei`、`/houzheng-xiufu` 的 CSS/JS pathname+query 集合稳定，入口及传递资源 body hash 一致、均 2xx；结果见 `gallery-after-r4/noncontact-compare/comparison.json` 与 `gallery-after-r4/browser-assets/result.json`。这组闭包检查用于支持复用 R3 非 contact 性能证据。
- R4 contact-only LHCI **12/12 samples**（`/contact`、`/en/contact` × desktop/mobile × 3）完整通过：构建、desktop/mobile collect、upload、assert 全 exit 0，`failure:null`、`rawReports:true`、`cleanupFailures:[]`、`workspaceRemoved:true`。冻结逐路预算 **4/4 route-device groups、32/32 metric checks pass**；结构化实际值与限制见 [`budget-comparison.json`](../output/optimization/xyy-20261015-04/luna/gallery-after-r4/contact-lhci/budget-comparison.json)，原始报告见其 run 目录。桌面 `/contact` LCP 1123.15ms、mobile `/contact` LCP 2579.30ms，均低于各自冻结上限。
- 静态/类型：scoped Prettier、ESLint 和 `git diff --check` exit 0；最终 `npm run typecheck` **712 files，0 errors/0 warnings/5 hints，exit 0**，日志见 `gallery-after-r4/typecheck-r4-final.log`。

回归覆盖：复用 R1–R3 已接受的图库单测、157 派生图 CDP A/B/C、DPR1/2/3 视觉证据与非 contact 48-route baseline；R4 只补 contact 相关行为和 12 个冻结预算样本，未重跑无关矩阵。R3 的 mobile `/contact` CLS 超限样本仍保留，R4 contact-only 复测在同一冻结预算下通过，未放宽阈值或择优重跑。

证据限制：contact runner 曾有两次 harness-only 失败，分别为初版配置生成的 `ReferenceError` 与构建后 `Unexpected end of input`，均发生在性能采样前，原始证据保留在 `gallery-after-r4/contact-lhci/invalid-config-before-sampling/` 及旧 run 目录，未计入 12 samples；修正为复制已验证 `config/lighthouse.cjs` 后仅替换 routes，并通过 `node --check` 后得到上述有效 run。所有 R4 构建与浏览器只使用短 TMPDIR、本机 loopback 假依赖和占位 token；没有生产写入、真实 CMS/数据库/咨询 API、部署、提交或推送，主 4321 预览未停止。Lighthouse 仍是本地模拟网络，不能代表真实生产网络或 INP；最终验收仍需 Nova Review 与 Sol 决定。


#### XYY-20261015-04 资源实施 R1 — 独立功能/性能复测

Task ID：`XYY-20261015-04`；Risk：MEDIUM；Result：**Luna FAIL，返回 Sol/Terra 处理冻结性能预算失败后再复测**。本轮未修改应用实现；仅修改授权测试、ignored harness/证据及本日志。候选实现仍以 `output/optimization/xyy-20261015-04/resource-candidate-hashes.json` 为冻结依据。

Tests performed：

- 定向 unit：`tests/unit/gallery-catalog-source.test.ts` 与 `tests/unit/gallery-thumbnails.test.ts`，**2 files / 8 tests passed**，退出码 0；覆盖实际 157 原图集合、固定小图不放大、缺源/坏图/非法尺寸、缓存失效与失败清理。
- 隔离 E2E：候选独立 workspace build/start，About gallery/cases/layout/preview 共 **6 passed / 6 skipped**（mobile 项目按既有配置 skip），退出码 0；保留 157 顺序/alt、派生展示 src、原图 anchor、预览 decode/focus/touch 路径。证据见 `gallery-r1/e2e-r1/`。
- 静态：最终 typecheck **709 files，0 errors/0 warnings/4 hints**；format、lint、maintainability（873 files）均 exit 0。隔离 E2E 已包含候选 build exit 0。
- no-JS / reduced-motion 本地补充：中英 `/about` 在 390px 视口均 HTTP 200，H1 与图墙可见，157 缩略图节点存在，原图 anchor 在禁 JS 下原生导航到本地 `/about/gallery/gallery-128.webp`；reduced-motion 中英 H1/图墙可见，0 observed blocked external request。About 没有 `[data-service-section]`，该字段在 JSON 标为 selector 不适用，未作为服务正文结论。证据见 `gallery-after-r1/nojs-reduced-motion.json`。
- 图库 CDP：DPR1 after 四组合和 DPR2/3 补充八组合均完成 A/B/C；DPR1 每组 wall 为 157 display/0 original、display encoded bytes 1,742,456、0 blocked/0 loadingFailed，几何与 baseline 最大差异 0 CSS px；DPR2/3 同为 157/157 display decode，抽查 DPR3 中文手机图墙实际绘制清晰。workspace 均已清理。证据见 `gallery-after-r1/cdp-dpr1/`、`gallery-after-r1/cdp/`；唯一一次全量补采中的 `ERR_ABORTED` 仅发生在 zh 1440 DPR3 dialog，单独重跑为 0 failure，证据保留在 `cdp-retry-zh1440-dpr3/`。
- 48 条 after LHCI：desktop/mobile 各 8 routes × 3，隔离 build、CI/loopback 假依赖、`LHCI_MODE=enforce` 和冻结阈值 JSON；runner 7 commands 全部 exit 0，raw reports、summary、workspace cleanup 均成功。原始证据见 `output/lighthouse/2026-10-15T10-50-43-794Z-dd3c6347/` 与 `gallery-after-r1/lhci-after.*`。桌面 24/24 route budgets 通过。

Failure：

- mobile `/`：CLS **0.1194460900473934**，冻结上限 **0.10194928142524501**；其余该 route 的 LCP 3639.61ms、TBT 221ms、resourceBytes 591,534、requestCount 21 及分数均在预算内。原始 3 samples 的 layout-shifts 均定位到 `body.bg-white > main > section#s-hero`，最大 shift 0.119446；before samples 为 0.091949、0.000717、0.091949，说明现有测量有显著运行波动，但本次 after median 仍未达冻结上限。
- mobile `/xiefu-yuncang`：TBT **263.9999999999998ms**，冻结上限 **249ms**；LCP 2722.98ms、CLS 0.091949、resourceBytes 3,724,425、requestCount 18 及分数均在预算内。原始 after TBT samples 为 264、342、166ms；before 为 5、199、197ms。long-task 来源主要是该页 document（1059–1174ms）以及 LanguageSuggestion bundle（163–194ms）；网络资源集合和 transfer bytes 在 before/after 三轮均相同（18 requests、3,724,425 bytes，未请求图库/缩略图），因此未发现图库资源身份变化可解释该项。
- 程序化逐 route 比较结果为 **18 checks，2 failed**，未放宽预算、未择优重跑或覆盖失败证据；详见 `gallery-after-r1/after-budget-comparison.json`。只读布局/长任务/资源审计详见 `gallery-after-r1/mobile-budget-failure-diagnostic.json`。LHCI native enforce 通过不替代上述 route-specific budget comparison。

Expected：冻结 `performance-budgets.json` 中所有 device/route 的 afterMedianMaximum 与 afterMedianMinimum 均满足，并保持图库 157 display/0 original/几何上限。Actual：两项 mobile route-specific budget failure 如上。

Reproduction：

```text
env TMPDIR=/home/yj/data/t1504 LHCI_CHROME_PATH=/usr/bin/google-chrome ASTRO_TELEMETRY_DISABLED=1 LHCI_MODE=enforce LHCI_ENFORCE_THRESHOLDS="$(cat output/optimization/xyy-20261015-04/lhci-enforce-thresholds.json)" npm run test:lhci:all
node output/optimization/xyy-20261015-04/luna/gallery-after-r1/compare-after-budgets.mjs
```

Likely affected area：mobile Lighthouse measurement/budget envelope for unchanged home hero layout and shoe-fulfillment page main-thread scheduling；the xiefu resource identity is unchanged, and the candidate's gallery files are not requested on that route. This evidence does not establish a specific application defect versus baseline noise; it does establish that this after sample fails the frozen route budgets. Severity：**MEDIUM**，because the resource candidate cannot be accepted against the frozen performance AC until Sol decides the permitted diagnostic/retest path.

Evidence/cleanup：候选隔离 workspace、LHCI server 与 CDP workspace 已清理；主 4321 PID 20029 仍监听且 cwd 为 `/home/yj/data/website`。本轮仅本机 loopback 与假依赖，未执行真实 CMS/咨询/数据库写入、部署、提交或推送；未读取或输出 secret。


#### XYY-20261015-04 R2 — language suggestion layout FAIL

Task ID：`XYY-20261015-04`；Risk：MEDIUM；Result：**Luna FAIL，停止 R2 后续 48 条性能复测，返回 Sol/Terra 处理实现后再复测**。本轮未修改实现或测试。

Tests performed：

- 定向 Chromium：`language-suggestion-behavior.spec.ts` 与 `language-suggestion-storage.spec.ts` 通过，连同 layout 已完成 **17 passed / 1 failed**。
- 失败用例为 `tests/e2e/language-suggestion-layout.spec.ts:57` 的 `keeps the strip, header and headings inside the viewport`。
- 失败发生于中文 `/contact`、390px 视口：`headingUnderHeader` Expected `true`，Actual `false`。截图显示 language suggestion 在顶部后，站点 header 覆盖联系页 hero 标题区域；该结果直接违反 R2 “桌面/手机提示条与导航互不遮挡、代表路由标题可见” AC。
- 证据：`output/optimization/xyy-20261015-04/luna/gallery-after-r2/existing/test-results/language-suggestion-layout-8936b-eadings-inside-the-viewport-chromium/test-failed-1.png`、同目录 `error-context.md` 与 `trace.zip`；原始命令与 exit 见 `existing/language-targeted.log/.exit`。

Expected：提示条显现时，contact hero 标题与 header 不相交且位于可见区域。
Actual：390px 中文 `/contact` 的标题与 header 相交，断言失败。

Reproduction：

```text
env CI=1 TMPDIR=/home/yj/data/t1504 ASTRO_TELEMETRY_DISABLED=1 PLAYWRIGHT_PORT=4419 PLAYWRIGHT_ARTIFACTS_DIR=output/optimization/xyy-20261015-04/luna/gallery-after-r2/existing npx playwright test tests/e2e/language-suggestion-layout.spec.ts tests/e2e/language-suggestion-behavior.spec.ts tests/e2e/language-suggestion-storage.spec.ts --config=playwright.config.ts --project=chromium
```

Likely affected area：`src/styles/language-suggestion.css` 的 absolute 顶部定位与 contact hero/header 的空间补偿关系。Severity：**MEDIUM**，因为共享 CSS 的 R2 AC 未达成，不能启动或宣称 48 条 R2 after 性能复测通过。

范围限制：本次 Playwright 配置从主 cwd 自动 build，实际将主 `dist/server/public-site-origin.json` 写为 `http://127.0.0.1:4419`；该范围偏差已记录，未将其称为隔离 E2E。主 4321 预览未停止。未执行真实 CMS/数据库/咨询写入、部署、提交或推送；R1 FAIL 与其证据保留。


证据口径补充：R1 图库 E2E 的 6 skipped 来自 `about-gallery-layout.spec.ts` 明确的 `test.skip(testInfo.project.name !== 'chromium', 'Gallery contract runs in Chromium')`，即 mobile 项目按该测试设计跳过，不是运行阻塞。DPR3 retry 由 zh 1440 DPR3 dialog 阶段唯一一次 CDP `Network.loadingFailed`（`net::ERR_ABORTED`, `canceled:true`）触发；仅重跑该组合后 3 个 A/B/C 状态 exit 0、0 failure，原始样本仍保留。R1 no-JS JSON 的 `serviceTextVisible:false` 对应 About 页面不存在 `[data-service-section]`，应解释为 `NOT_APPLICABLE/selector_missing`，不能作为服务正文不可见结论。

#### XYY-20261015-04 R3 — language suggestion layout and fixed 48-route after gate

Task ID：`XYY-20261015-04`；Risk：MEDIUM；Result：**Luna FAIL，返回 Sol；未放宽预算、未择优重跑、未修改应用实现**。Terra 的 R3 候选实现 hash 与 [`resource-r3-candidate-hashes.json`](../output/optimization/xyy-20261015-04/resource-r3-candidate-hashes.json) 一致：`LanguageSuggestion.astro` `9f248f…550484`、`language-suggestion.css` `b0064b…3b493b0`。本轮仅修改授权测试/helper、该日志与 ignored evidence。

Tests performed：

- 隔离 Chromium E2E **14/14 passed**，包括既有 language layout（home/footwear desktop/mobile、scroll/resize）与 R3 stability（实际延迟 `LanguageSuggestion*.js`、SSR overlay 属性、显现前后 hero 坐标、header/h1 不遮挡、关闭恢复、English/no-JS）；原始日志与退出码见 [`gallery-after-r3/e2e-final`](../output/optimization/xyy-20261015-04/luna/gallery-after-r3/e2e-final/)。主 4321 补拍中文首页桌面/手机与联系页手机稳定截图均 HTTP 200、`heroY=0`、标题可读且无遮挡：[`settled-screenshots`](../output/optimization/xyy-20261015-04/luna/gallery-after-r3/settled-screenshots/)。
- Prettier、scoped ESLint exit 0；`npm run typecheck` 完整结果 **711 files，0 errors/0 warnings/5 hints**，退出码 0。早期修正前 hidden 类型错误的失败工具输出不计当前结果；修正版完整日志见 [`gallery-after-r3/typecheck-r3.log`](../output/optimization/xyy-20261015-04/luna/gallery-after-r3/typecheck-r3.log)。
- 唯一一次 R3 `npm run test:lhci:all` 使用 `TMPDIR=/home/yj/data/t1504`、Chrome `/usr/bin/google-chrome`、`CI=1`、loopback 假依赖和 `LHCI_MODE=enforce` 冻结阈值。隔离 runner 7 commands 全部 exit 0，`failure:null`、`rawReports:true`、`workspaceRemoved:true`、`cleanupFailures:[]`；桌面/移动各 8 routes×3（24+24）内置 assertions 全通过。原始证据见 [`lhci-r3-after.log`](../output/optimization/xyy-20261015-04/luna/gallery-after-r3/lhci-r3-after.log)、[`lhci-r3-after.exit`](../output/optimization/xyy-20261015-04/luna/gallery-after-r3/lhci-r3-after.exit)、[`output/lighthouse/2026-10-15T11-37-22-904Z-84e01ad6`](../output/lighthouse/2026-10-15T11-37-22-904Z-84e01ad6)。

Failure：冻结 [`performance-budgets.json`](../output/optimization/xyy-20261015-04/performance-budgets.json) 的逐 route 比较共 18 checks，**1 failed**：`mobile:/contact` 的 CLS median **0.1194460900473934**，上限 **0.10194928142524501**；其余 LCP/TBT/resource/request 与分数满足该 route 预算，其他 route 也通过。该 route 三份原始样本 CLS 为 `0.1194460900473934 / 0.1194460900473934 / 0.09194928142524501`，所以按冻结中位数规则判 FAIL；原始 layout shift 节点为 `body.bg-white > main`，见 `output/lighthouse/2026-10-15T11-37-22-904Z-84e01ad6/mobile/*contact*report.json`。程序化结果与完整 actual/limit 见 [`after-budget-comparison.json`](../output/optimization/xyy-20261015-04/luna/gallery-after-r3/after-budget-comparison.json)。

Expected：所有 device/route 均满足冻结 after median 最大/最小预算，并保持既有图库 DPR1 对照。Actual：`mobile:/contact` CLS median 超限；R3 复用已接受的 gallery DPR1 对照（4 cases，157 display/0 original、1,742,456 encoded bytes、最大几何差 0），该对照在本次比较中通过。

Likely affected area：contact 页面在移动 Lighthouse 采样期间的 `LanguageSuggestion`/页面主内容布局位移；R3 E2E 的接触页视觉与布局断言通过，但该性能预算仍未达成，现有三样本不足以把波动归因到单一应用节点。Severity：**MEDIUM**，因为 route-specific frozen performance AC 未完成。

限制与清理：LHCI 使用隔离 workspace、loopback 假 Directus/咨询依赖及显式占位令牌；未访问真实 CMS/数据库/咨询 API、未生产写入、未部署/提交/推送。主 4321 预览未停止；隔离 workspace 已清理。图库 CDP、资源 unit/E2E 与 R1 已通过证据按合同复用，未因 R3 重复采样。

#### XYY-20261015-05 — 移动端联系表单独立验证

Task ID：`XYY-20261015-05`；Risk：MEDIUM；Result：**Luna PASS**。本轮未修改应用实现；仅新增/维护授权测试、ignored 隔离 runner/证据与本日志。8 个冻结实现文件实际 SHA256 与 [`implementation-r1-hashes.json`](../output/optimization/xyy-20261015-05/implementation-r1-hashes.json) 一致。

Tests performed：

- Vitest 相关回归：首轮 5 files / **71 passed**，覆盖 20 个中英文来源、当前 locale 文案、冲突/重复/非法参数，以及中英主/选填字段校验；日志见 [`unit-r1-final4.log`](../output/optimization/xyy-20261015-05/luna/unit-r1-final4.log)。随后在同一 service-context 文件补入“有效 `from` + 非法 finder 保留”和“`from`+finder 同服务一致”两例，最终定向 **25/25 passed**，见 [`unit-context-final.log`](../output/optimization/xyy-20261015-05/luna/unit-context-final.log)；合并后新增 2 项，唯一测试数为 **73**。
- 隔离 Chromium/mobile E2E：排除已独立通过的长 timeout 用例后 **74/74 passed**；覆盖中英 360/390/430/1440、四个主可见字段与六个业务控件（排除 honeypot/hidden locale）、横向溢出、native details 键盘/触摸、可选字段值保留、SSR 来源文案、no-JS native details 与本地原图/页面结构、English 响应矩阵、既有 contract API 400 case。日志、构建输出、client catalog scan 和 workspace 清理见 [`e2e-r1-final-nontimeout2`](../output/optimization/xyy-20261015-05/luna/e2e-r1-final-nontimeout2/)。
- 实际 15 秒 pending fetch：中英 × Chromium/mobile **4/4 passed**；首请求在真实 15 秒 abort 后保留六字段、第二次本地 mock 成功并 reset，证据见 [`timeout-r1`](../output/optimization/xyy-20261015-05/luna/timeout-r1/)。English 非法可选 phone 的折叠 details 展开适配定向重测 **2/2 passed**，见 [`english-invalid-r1`](../output/optimization/xyy-20261015-05/luna/english-invalid-r1/)。该 2/2 已包含在 74/74 的最终套件覆盖中，属于修正后的定向复核，不重复计数。
- 格式、类型、lint 与维护性：scoped Prettier、`npm run typecheck`（719 files，0 errors/0 warnings/5 hints）、`npm run lint`、`npm run check:maintainability`（883 files）均 exit 0；证据见本任务 `luna/format-final.log`、`typecheck-final3.log`、`lint-final2.log`、`maintainability-final.log`。E2E 隔离 runner 已实际 build/start 并 exit 0，未改主 dist。

Regression coverage：覆盖 ZH phone / EN email 必填、ZH optional email / EN optional phone 非法时 details 自动展开并聚焦、400/503/network 错误值保留与 summary focus、成功 reset、服务预选保值、来源与 finder 组合、no-JS 与本地 route mock。业务依赖与提交 mock 均使用 loopback；浏览器测试对非 loopback 请求设置了阻断，但未将此观察表述为全流量审计。Directus/咨询依赖使用不可达 loopback 和占位令牌，未发送真实咨询、未访问生产 CMS/数据库或外部 API。主 4321 PID 20029 保持监听，所有自有 4525/临时 workspace 已清理。

Remaining risks：15 秒“响应头已到但 body 延迟”的流式分支未另起浏览器 mock；当前 timeout 测试覆盖的是完整 pending fetch，body-abort 分支由现有 `contact-page.ts` 同一 AbortController/JSON 路径源码覆盖，未将其伪称为独立行为证据。此前一次隔离 runner 因漏拷 `contract-server.ts`、一次因字段定位 `getByLabel(... exact)`、一次因折叠 optional phone 产生的失败均保留在 `e2e-r1-invalid-before-fix/`、`e2e-r1-locator-failure/`、`e2e-r1-final-nontimeout-partial-before-optional-fix/`，均为测试编排问题，未计入 PASS；这些中断副本保留了 HTML/error-context/test-results，未形成完整的当轮 stdout，不将其称为完整原始日志；端口冲突记录见 `smoke-r2/`，修正后的 smoke 为 `smoke-r3/`。代表截图已由 Playwright CLI 在现有本地 4321 预览只读保存为 [`contact-zh-desktop.png`](../output/optimization/xyy-20261015-05/luna/contact-zh-desktop.png)、[`contact-en-mobile.png`](../output/optimization/xyy-20261015-05/luna/contact-en-mobile.png) 及表单专用的中英 390 收起/展开与中文桌面表单截图（见本目录 `contact-zh390-*`、`contact-en390-*`、`contact-zh-desktop-form.png`）。中文 390 收起状态另将提交按钮滚动到视口中央，中心 `elementFromPoint` 命中 `#submit-btn`，证据见 `zh390-collapsed-submit-hit.txt` 与 `contact-zh390-collapsed-button-centered.png`；Astro toolbar 的设置面板只提供终端级隐藏命令，未改配置，故该截图保留工具栏但按钮中心未被遮挡。命令见 `screenshots-command.txt` 与 `form-screenshots-command.txt`；仅读取本地预览，无提交或外部导航。未运行全量 `npm run verify`/`verify:release`，本任务仅执行合同规定的相关 unit/E2E、隔离 build、type/lint/format/maintainability。

#### XYY-20261015-06 — 旧入口最终成对采样（采样器无效，待复核）

本轮按固定副本 `/home/yj/data/t1506/xyy-lhci-M2XO8E`、固定 loopback 端口执行了旧 `npm run dev -- --host 127.0.0.1 --port P --mode development` 的 3 冷 + 3 暖采样；六次均在 60 秒内取得中文/英文页面、当前项目 logo hash 与 Vite client 响应。原始启动时间为冷 `24459.0 / 19604.9 / 20248.8ms`、暖 `18901.0 / 19843.1 / 20816.7ms`，但该轮结果标记 **INVALID_SAMPLER**，不作为验收或性能基线：公式错误地硬编码了早期数据，Vite 只检查 HTTP 200，且清理即时快照未证明每轮整个进程组静默（一次有活动脱离子进程，五次为僵尸记录；僵尸不代表仍执行，但采样器未等待组内状态稳定）。原始证据见 [`final-old-six`](../output/optimization/xyy-20261015-06/luna/final-old-six/)，结果见 [`old-six-results.json`](../output/optimization/xyy-20261015-06/luna/final-old-six/old-six-results.json)。

已新增修正采样器 [`final-old-six-sampler-r2.py`](../output/optimization/xyy-20261015-06/luna/final-old-six-sampler-r2.py)，仅完成 `py_compile`，尚未运行；它改为动态计算当前六次数据的中位数/最大值、校验 Vite JavaScript 特征与 MIME、确认监听 PID 属于本轮进程组，并等待活动子进程与端口监听清零后再进入下一轮。等待 Root/Nova 只读核对后再复测。主 4321 预览未触碰。

#### XYY-20261015-06 — R3 旧入口采样（汇总脚本 FAIL）

R3 按冻结脚本执行了固定副本 `/home/yj/data/t1506/xyy-lhci-M2XO8E` 的旧 `npm run dev -- --host 127.0.0.1 --port P --mode development`，固定端口 `45089`，3 冷 + 3 暖六轮均在 60 秒内就绪。每轮中英页面、无重定向、监听 inode→PID/PGID/CWD 归属、Vite `text/javascript` 与 `createHotContext`、同次 logo `image/png` hash 均通过；六轮 `cleanup_ok=true`，无活动进程或监听残留。

本轮 **Result: FAIL（采样器汇总故障，非应用故障）**。六个单轮 JSON 已保留在 [`final-old-six-r3`](../output/optimization/xyy-20261015-06/luna/final-old-six-r3/)；耗时冷 `20811.4 / 20464.6 / 21054.7ms`、暖 `20700.9 / 20131.0 / 21047.0ms`。脚本在最终 `parity_from_index()` 将既有 index 的 `indexes.code` 列表按字典处理，抛出 `TypeError`，exit 1，未生成最终 `old-six-results.json`，因此不代入预算或宣称 PASS。原始 stdout 与错误见 [`final-old-six-r3-runner.log`](../output/optimization/xyy-20261015-06/luna/final-old-six-r3-runner.log)。

Expected：单一脚本在六轮成功且清理通过后生成动态中位数/最大值与后续预算。Actual：六轮数据已完成，但 parity 汇总异常阻断最终 JSON。Likely affected area：Luna 采样器的 workspace index 读取；Severity：MEDIUM（测试证据阻断）。主 4321 未触碰，无外部业务请求、源码/依赖/环境文件修改。

XYY-20261015-06 R3 事后汇总恢复：未重跑样本、未修改 R3 六个原始 JSON/日志。独立只读脚本 [`recover-old-six-summary.py`](../output/optimization/xyy-20261015-06/luna/recover-old-six-summary.py) 严格读取固定六文件并正确展开 index 的 list/dict 结构，生成 [`recovered-summary.json`](../output/optimization/xyy-20261015-06/luna/final-old-six-r3-recovery/1792072913-631d4df6ab/recovered-summary.json)。六文件同 runId、固定端口 `45089`、同副本、ready/监听归属/清理均通过；source、packages、fonts、gallery 原图/缩略图 parity index 全部 equal。冷 `20811.4 / 20464.6 / 21054.7ms`（median `20811.4`，max `21054.7`），暖 `20700.9 / 20131.0 / 21047.0ms`（median `20700.9`，max `21047.0`）；按冻结公式得到后续新入口参考上限冷 median `25973.68ms`、冷 max `27318.375ms`、暖 median `25841.08ms`、暖 max `27308.75ms`。结果标为 **RECOVERED_SUMMARY_ONLY**：原 R3 runner exit 1、`TypeError` 与未生成原 summary 的 provenance 均保留，不改写为原脚本 PASS。

#### XYY-20261015-06 — `dev:local` 新入口六次采样首轮 FAIL

Task ID：`XYY-20261015-06`；Risk：MEDIUM；Result：**Luna FAIL，首轮即停止后续采样与行为测试**。仅将 Terra 冻结的六个实现文件同步到隔离副本 `/home/yj/data/t1506/xyy-lhci-M2XO8E`，其余索引 scope 无差异；实现 hash 与 [`implementation-r1-hashes.json`](../output/optimization/xyy-20261015-06/implementation-r1-hashes.json) 一致。主 4321 未触碰。

Expected：`npm run dev:local -- --port 45089` 在外部完整身份检查成功后输出严格 `LOCAL_DEV_READY` JSON（固定 origin、真实 listener PID、`identityVerified:true`、`reused:false`），首轮成功后继续完成冷 3 + 暖 3，并满足冻结四项预算。

Actual：仅 `cold-1` 启动。采样器的四路外部身份探针曾取得中文/英文 HTML、Vite `text/javascript`、logo `image/png` 与正确 hash，listener 当时为本轮 PGID/CWD；但启动器随后记录 `local_dev_failed:local_dev_owner_check:free` 并以 exit 1 退出，未输出严格 Ready marker。样本状态为 `process_exit_before_ready`，`cleanup_ok:true`；后续五轮未启动，预算不计算，结果为 FAIL。

Reproduction：

```text
env HOME=/home/yj LANG=C.UTF-8 TMPDIR=/home/yj/data/t1404 NODE_ENV=development DEPLOY_ENVIRONMENT=ci PUBLIC_SITE_URL=http://127.0.0.1:45089 DIRECTUS_URL=http://127.0.0.1:1 PUBLIC_DIRECTUS_URL=http://127.0.0.1:1 XIANSUO_API_URL=https://127.0.0.1:1 ASTRO_TELEMETRY_DISABLED=1 ASTRO_DISABLE_UPDATE_CHECK=true HOST=127.0.0.1 PORT=45089 /home/yj/.local/bin/npm run dev:local -- --port 45089
```

Evidence：[`new-six-runner.log`](../output/optimization/xyy-20261015-06/luna/new-six-runner.log)、[`cold-1.stdout.log`](../output/optimization/xyy-20261015-06/luna/final-new-six/cold-1.stdout.log)、[`cold-1.json`](../output/optimization/xyy-20261015-06/luna/final-new-six/cold-1.json)、[`new-six-results.json`](../output/optimization/xyy-20261015-06/luna/final-new-six/new-six-results.json)。

Likely affected area：`scripts/local-dev.mjs` 在 `dev()` 返回后调用 `inspectLocalDevPort({ expectedPid: process.pid })` 的 owner-check 控制流；现有证据显示该检查返回 `free`，随后启动器失败，需 Terra/Sol 定位监听归属与检查时序。Severity：**MEDIUM**，因为新入口未达到 Ready 契约，不能进入六次预算或后续测试。

清理与限制：45089 已无监听或自有进程残留，主 4321 PID 20029 保持；未访问真实 CMS/咨询/数据库、未执行外部写入、部署、提交或推送。R3 旧六次恢复摘要仍保留，未覆盖。

#### XYY-20261015-06 R2 — identity 单测 FAIL

R2 新入口六次采样 **PASS** 后，Luna 开始授权的独立 identity 行为测试；首个文件 **1 passed / 1 failed**，发现真实实现缺陷后停止其余夹具与行为验证，未修改实现。

Task ID：`XYY-20261015-06`；Result：**FAIL**。

Expected：`verifyLocalDevIdentity` 必须确认品牌出现在 `<title>` 内容中；正文其他位置出现品牌不能满足标题身份契约。

Actual：中文响应为 `<title>Wrong title</title>`，正文另有 `新亦源正文品牌`，函数仍 resolve `{ origin, logoHash }`。

Reproduction：

```text
TMPDIR=/home/yj/data/t1504 ASTRO_TELEMETRY_DISABLED=1 npm test -- --run tests/unit/local-dev-identity.test.ts
```

Evidence：[`local-dev-identity-r2.log`](../output/optimization/xyy-20261015-06/luna/local-dev-identity-r2.log)、[`local-dev-identity.test.ts`](../tests/unit/local-dev-identity.test.ts)。

Likely affected area：`scripts/lib/local-dev-identity.mjs` 的 `requirePageIdentity`，当前用整段 body 的 `includes(expected.brand)` 代替对 `<title>` 文本的精确检查。Severity：**MEDIUM**，因为错误页面身份可能被新入口误判为可信 Ready。

限制：R2 六次采样原始结果仍为 6/6 Ready、6/6 cleanup、四项预算通过；本次单测 FAIL 后未运行其他 local-dev 单测、child 生命周期、隔离环境、HMR、background 或主 4321 reuse。

#### XYY-20261015-06 R3 — 新入口独立复测收口（环境清理事故，主 reuse 未完成）

Task ID：`XYY-20261015-06`；Risk：MEDIUM；Result：**Luna INCOMPLETE_FAIL**。Terra R3 六个实现文件保持冻结，Luna 未修改应用实现；本轮受控测试文件仅增加 stop-timeout 分支与 TypeScript 类型适配。

已完成并有本轮证据：

- 新入口六次 R3 采样复用 [`final-new-six-r3/new-six-results.json`](../output/optimization/xyy-20261015-06/luna/final-new-six-r3/new-six-results.json)：冷 `22750.7 / 21782.1 / 21981.6ms`，暖 `20718.4 / 20672.0 / 22152.6ms`；6/6 严格 `LOCAL_DEV_READY`、身份/端口归属、清理和四项冻结预算通过。
- 受控 local-dev 单测最终 **4 files / 12 passed**，覆盖 title/body 品牌误判、redirect/语言/Vite/logo、相对入口、占用端口、参数尾随 `=`、pending、stop rejection、stop timeout 与未 attach 失败；证据 [`local-dev-unit-r3-final5.log`](../output/optimization/xyy-20261015-06/luna/local-dev-unit-r3-final5.log)。格式、scoped lint、完整 typecheck（729 files，0 errors/0 warnings/5 hints）和 maintainability（893 files）均 exit 0。
- 实际隔离子进程 [`real-child-r3/result.json`](../output/optimization/xyy-20261015-06/luna/real-child-r3/result.json)：`45139` 在 19.678s 输出严格 Ready，中英 HTML、Vite marker、logo MIME/hash 通过，SIGTERM 后 5s 内端口释放。占用端口负例 [`negative-occupied-r3/result.json`](../output/optimization/xyy-20261015-06/luna/negative-occupied-r3/result.json) 以 exit 1 拒绝且 foreign HTTP 仍 200。
- production 父哨兵 + 异 cwd 实际启动 [`env-cwd-r3/result.json`](../output/optimization/xyy-20261015-06/luna/env-cwd-r3/result.json) 仍输出 loopback origin；合成 `.env.development/.env.production` 与 parent sentinel 实际启动 [`fake-env-r3/result.json`](../output/optimization/xyy-20261015-06/luna/fake-env-r3/result.json) 首页 200、无 sentinel 泄漏，假文件已删除。
- 同一已打开 headless Chromium 页面实际看到 HMR marker 后恢复原文，源文件 SHA 已恢复；记录 [`hmr-r3/edit.json`](../output/optimization/xyy-20261015-06/luna/hmr-r3/edit.json)，截图 [`hmr-marker.png`](../output/playwright/xyy-20261015-06/hmr-marker.png)。headed 模式因无 X server 启动失败，未将其计为产品失败。
- 新 `scripts/local-dev.mjs --background` 明确 exit 1 拒绝，证据 [`background-r3/result.json`](../output/optimization/xyy-20261015-06/luna/background-r3/result.json)。旧 `npm run dev -- ... --background` 实际启动了隔离 Astro daemon、父命令 exit 0，证据 [`background-legacy-r3/result.json`](../output/optimization/xyy-20261015-06/luna/background-legacy-r3/result.json)。该旧入口清理存在环境事故：误用 `astro dev stop --port 45142` 时共享 Astro lock 指向主 4321，命令报告停止 PID 20029；45142 daemon 随后已仅按核验 `/proc/286628/cwd` 的自有 PID 直接 TERM/KILL 清理。完整影响与命令见 [`cleanup-incident.json`](../output/optimization/xyy-20261015-06/luna/background-legacy-r3/cleanup-incident.json)。

未完成/不能宣称：主 4321 reuse 未执行，因上述事故后主 PID 20029 已不存在且 4321 无 listener；Luna 未重启或再操作主预览。readiness 失败真实夹具第一次注入仍含模板追加的品牌词，达到 Ready，已标记无效并清理自有 `45145`，不能作为失败行为证据。自有服务、45139/45140/45141/45142/45143/45144/45145、浏览器和隔离源临时修改均已清理；主 4321 的恢复由 Sol 决定。

Expected：完成全部 local-dev 行为验证并保留主 4321 最终 reuse。Actual：新入口与大部分行为证据通过，但主 reuse 被环境清理事故阻断。Likely affected area：测试环境共享 Astro lock/旧 background daemon 清理路径，非已证实的应用实现回归。Severity：MEDIUM（验证合同未闭合；不将本轮称为完整 PASS）。本轮未访问真实 CMS/数据库/咨询、未写生产、未部署/提交/推送。

#### XYY-20261015-06 — 复核口径补充

后续复核确认：`real-child-r3` 只实测了正常启动、四路身份响应和正常 SIGTERM/端口释放；pending API/body timeout、真实 stop rejection/timeout 尚未以真实子进程执行，当前仅由 `local-dev-unit-r3-final5.log` 的 12 项单测覆盖。`fake-env-r3` 证明的是合成 `.env.development` 与 `.env.production` 同时存在时无 sentinel 泄漏和 loopback origin，不足以证明 development 文件被实际读取或 production 文件未读取，mode-specific precedence 标为 **NOT_MEASURED**。HMR 为同一已打开页面先观察 marker、再还原原文，各显式等待 3000ms；未记录 wall-clock elapsed，证据为 `output/optimization/xyy-20261015-06/luna/hmr-r3/edit.json` 与 `output/playwright/xyy-20261015-06/hmr-marker.png`。

readiness 失败夹具 [`identity-failure-r3/cleanup-incident.json`](../output/optimization/xyy-20261015-06/luna/identity-failure-r3/cleanup-incident.json) 无效：只改首页 title prop，Layout 仍追加“新亦源供应链”，所以实际 Ready；该结果不计失败证据。未来有效夹具应改变隔离副本的品牌 suffix 或最终渲染响应，且尚未执行。旧 background 清理事故的完整命令、cwd、时间和影响仍以 [`background-legacy-r3/cleanup-incident.json`](../output/optimization/xyy-20261015-06/luna/background-legacy-r3/cleanup-incident.json) 为准；不能写成主 4321 保持未受影响。

#### XYY-20261015-06 — lifecycle helper 真实负例小批次 A

Task ID：`XYY-20261015-06`；Risk：MEDIUM；Result：**Luna PASS（仅 lifecycle helper 负例批次）**。未启动 Astro、未修改 COPY、未触碰主 4321；每个 child 直接 import 实际 `scripts/lib/local-dev-lifecycle.mjs`，各自监听随机 `127.0.0.1` TCP 端口。

命令：`node output/optimization/xyy-20261015-06/luna/lifecycle-negative-r4/lifecycle-negative-r4.mjs`；exit 0。6/6 case 通过并可追溯：未 attach ready timeout→1、未 attach startup reject→1、attached stop reject→1、attached stop timeout→1、未 attach SIGINT→130、attached stop pending 后第二信号→130。每项错误日志匹配预期，listener 均在 5s 内消失；最终无 child 或对应端口残留。结果与逐 case 原始日志见 [`lifecycle-negative-r4`](../output/optimization/xyy-20261015-06/luna/lifecycle-negative-r4/)。

口径限制：这是 lifecycle helper 的真实子进程/真实 TCP 清理验证，不是 Astro pending 或真实 API body timeout 验证；短 timeout 仅通过 `createLocalDevLifecycle` 的测试注入参数设置，产品默认 60s/5s 未改。


#### XYY-20261015-06 — R4 最终独立验证收口

Task ID：`XYY-20261015-06`；Risk：MEDIUM；Result：**Luna PASS（R4合同范围）**。未修改应用实现；本轮受控测试仅维护 local-dev 生命周期/launcher 测试与 helper。主预览最终由 Sol 恢复为 `127.0.0.1:4321`、PID `289258`，本轮仅复用核验，未停止或重启。

- R4 新入口六次采样：固定隔离副本 `/home/yj/data/t1506/xyy-lhci-M2XO8E`、端口 `45089`、同一份冻结公式；3 冷 + 3 暖均严格 Ready、外部身份/监听 PID-CWD 归属、logo/Vite 身份、清理与 parity 通过。冷 `15079.3 / 15070.4 / 15213.9ms`，median `15079.3ms`、max `15213.9ms`；暖 `14733.7 / 14931.4 / 15583.4ms`，median `14931.4ms`、max `15583.4ms`。原始结果见 [`new-six-results.json`](../output/optimization/xyy-20261015-06/luna/final-new-six-r4/new-six-results.json)，运行日志见 [`new-six-r4-runner.log`](../output/optimization/xyy-20261015-06/luna/new-six-r4-runner.log)，采样器 SHA 为 `c51b3a5e4c842e26ebd4cca42d22f5a69f511ff659b73f05726aac8e82929494`。
- B1 mode sentinel：隔离 COPY 同时放入合成 `.env.development`/`.env.production` 与临时探针页，父环境为 production；真实 `dev:local -- --port 45091` 页面读到 `development-file`，未读到 production sentinel，child 与端口已清理。首个下划线路由 404 的无效样本保留在 [`mode-r4/invalid-underscore-route.json`](../output/optimization/xyy-20261015-06/luna/mode-r4/invalid-underscore-route.json)；有效结果见 [`mode-r4/result.json`](../output/optimization/xyy-20261015-06/luna/mode-r4/result.json)。
- B2 readiness 失败：临时最小 HTML 的错误 title/identity 真实启动 exit 1、未输出 Ready、端口在清理期限内消失，原 `index.astro` 已精确恢复；证据见 [`readiness-failure-r4/result.json`](../output/optimization/xyy-20261015-06/luna/readiness-failure-r4/result.json)。
- B3 HMR：在隔离端口 `45094` 保持同一已打开 headless Chromium 页面，source marker `HMR_R4_TRUE_SOURCE` edit 后同页 DOM 观察到，未调用 `page.goto`；edit 到观察的 wall-clock 为 `14265ms`，同页轮询命中耗时 `51ms`。还原后同页观察原文，edit 到观察 `2272ms`、轮询命中 `41ms`。证据见 [`hmr-r4b/result.json`](../output/optimization/xyy-20261015-06/luna/hmr-r4b/result.json)。此前 public 文本探针仅作为静态读取记录，未计作 watcher 证明。服务、浏览器和临时源文件均已清理；主 4321 未触碰。
- Public watcher 补测：固定隔离端口 `45104`，同一已打开 Playwright 页面连接 Vite WebSocket；唯一 public HTML 修改后 15ms 收到 `event.payload={type:"full-reload",path:"/public/luna-public-watch-final.html"}`，随后 loopback GET 仍 200 且字节由 102 变为 101、hash 改变。fixture 删除、child 退出、端口释放均通过。原子脚本、SHA、日志与结果见 [`public-watch-html-final`](../output/optimization/xyy-20261015-06/luna/public-watch-html-final/)。此前 CSS/public 时序 harness 失败保留在 `public-watch-r5*`，不计入 PASS；该失败是测试编排问题，未作为产品失败。
- 主复用：`npm run dev:local -- --port 4321` 在显式本地假依赖环境下 exit 0，输出 `LOCAL_DEV_READY` 且 `reused:true`、PID `289258`；命令前后监听 PID/CWD 均一致。证据见 [`main-reuse-r4.log`](../output/optimization/xyy-20261015-06/luna/main-reuse-r4.log)。
- 质量检查：相关 Vitest **4 files / 19 passed**；scoped Prettier、ESLint、完整 `npm run typecheck`（729 files，0 errors/0 warnings/5 hints）和 `npm run check:maintainability`（893 files）均 exit 0。日志与 exit 文件见 [`quality-r4`](../output/optimization/xyy-20261015-06/luna/quality-r4/)。受控改动文件为 [`local-dev-process.ts`](../tests/helpers/local-dev-process.ts)、[`local-dev-fixtures.ts`](../tests/helpers/local-dev-fixtures.ts)、[`local-dev-lifecycle.test.ts`](../tests/unit/local-dev-lifecycle.test.ts)、[`local-dev-launcher.test.ts`](../tests/unit/local-dev-launcher.test.ts)。

Regression coverage：新入口的六次真实 cold/warm 身份与清理、development mode 文件优先级、错误身份 readiness 拒绝、source 同页 HMR edit/restore、output watcher matcher、六个真实 lifecycle child 负例、主 4321 reuse。Sol 既有 watch 观测 [`sol-preview-watch-count.json`](../output/optimization/xyy-20261015-06/sol-preview-watch-count.json) 是 PID 289258 的 inotify 计数（3614），不是系统级逐路径审计；本轮不把它扩大解释为全量 watcher 证明。

Remaining risks：旧冻结基线时主预览为 PID 20029，后因测试清理事故由 Sol 恢复为 PID 289258；R4 与旧 `20.8/20.7s` 数据的差异受运行时/监听状态变化影响，不能宣称为入口改动的严格因果提速。R4 采样使用本地 fallback/loopback 假依赖，未访问真实 CMS、咨询、数据库或外部写入；该限制不等于对所有历史请求做过全流量外连审计。B3 的 corrected 证据只证明 source HMR 同页可见更新；早先 public 静态探针结果已明确不作为 watcher 证明。


#### XYY-20261016-01 — Git 同步前独立门禁

Task ID：`XYY-20261016-01`；Risk：HIGH；Result：**Luna PASS**。在隔离副本 `/home/yj/data/t1601/verify-snapshot` 中按白名单注入 CI、loopback origin、不可达本地依赖和假 token，未读取或复制 `.env`，未启动主预览或执行外部写入。

- `npm run verify`：exit `0`；`140` test files / `970` tests passed；typecheck `729 files, 0 errors, 0 warnings, 5 hints`；维护性检查覆盖 `893` 文件；public asset、cache patch、字体/157 张图库派生资源和 Astro server build 均通过。
- `npm run format:check`：exit `0`，所有受检文件符合 Prettier。证据：[`verify-r2.log`](../output/git-sync/xyy-20261016-01/luna/verify-r2.log)、[`verify-r2.exit`](../output/git-sync/xyy-20261016-01/luna/verify-r2.exit)、[`format-check.log`](../output/git-sync/xyy-20261016-01/luna/format-check.log)、[`format-check.exit`](../output/git-sync/xyy-20261016-01/luna/format-check.exit)、[`snapshot-parity.json`](../output/git-sync/xyy-20261016-01/luna/snapshot-parity.json)。冻结候选 `120` 个文件 parity 为 true，禁止复制项与 `.env` 均未进入副本。
- 首次 `verify-r1` 保留为无效环境证据：错误复制规则排除了依赖包内部 `node_modules/astro/dist`，导致 CLI 模块缺失；重建为仅排除根目录 `dist/output/.astro` 及缓存后，`verify-r2` 完整通过。该失败不指向产品实现。

Parity 口径：快照后可见的差异均为文档记录（`README.md`、`DEV_STATE.md`、`docs/SOL.md` 及本段 Luna 日志）；README 的日期、历史部署身份和近期摘要变化已明确归档。实现/测试/配置路径无意外 mismatch，详见 [`post-doc-parity.json`](../output/git-sync/xyy-20261016-01/luna/post-doc-parity.json)。Luna 未修改应用实现、测试或配置，也未 commit/push；本结果只覆盖隔离副本的两个合同命令，后续 Git 同步仍由 Sol 按授权处理。

#### XYY-20261016-02 — 独立目标策略验证 FAIL

Task ID：`XYY-20261016-02`；Risk：HIGH；Result：**Luna FAIL**。Terra 的 16 个实现文件 freeze hash 与 `implementation-freeze.json` 一致；Luna 仅修改本任务授权的测试、helper、ignored evidence 与本段日志，未修改实现。

定向消费者与策略测试：6 files / 51 tests，exit 0。覆盖 loopback、精确 ECS（全部 mock）、旧域名及未知目标在 fetch 前拒绝且调用计数为 0；旧 IP 由纯策略矩阵覆盖；Directus admin/runtime permission consumer；health `SITE_URL` 必填、formal canonical/robots/sitemap/noindex 断言、redirect:error；news loopback 正例和本地 302 不跟随；真实 `deploy.sh` 入口在 verify/SSH/rsync 前拒绝非法目标，fake 命令 marker 未创建。`astro check`：736 files，0 errors / 0 warnings / 5 hints，exit 0。

最终隔离副本 `/home/yj/data/t1602/verify-snapshot` 使用显式 CI、loopback 与假 token，未复制 `.env`，依赖为独立副本且保留 `node_modules` 内部 dist；网络护栏仅在拦截事件时写日志，本轮未保留独立护栏事件日志，不将其表述为完整网络审计；无活动自有进程。首次副本缺 `output/capacity-baseline.json`、后续测试同步方向和测试类型问题均保留在独立失败日志中并已修正，不计为产品失败。

FAIL：唯一最终 `npm run verify` 在 `check:maintainability` 退出 1，报告 `scripts/deploy.sh: 201 lines exceeds 200`（检查器按末尾换行计数；当前文件物理行数为 200）。因此未运行 `npm run format:check`，也未进入 build/test 阶段；不宣称本任务 PASS。证据：[`verify-isolated-final4.log`](../output/environment-scope/xyy-20261016-02/luna/verify-isolated-final4.log)、[`verify-isolated-final4.exit`](../output/environment-scope/xyy-20261016-02/luna/verify-isolated-final4.exit)、[`targeted-unit-final2.log`](../output/environment-scope/xyy-20261016-02/luna/targeted-unit-final2.log)、[`typecheck-isolated-r3.log`](../output/environment-scope/xyy-20261016-02/luna/typecheck-isolated-r3.log)、[`final-result.json`](../output/environment-scope/xyy-20261016-02/luna/final-result.json)。

Expected：`npm run verify` 与 `npm run format:check` 均 exit 0。Actual：verify 在维护性预算阻断；无已证实目标策略业务回归。Likely affected area：`scripts/deploy.sh` 维护性预算，需 Sol/Terra 在实现范围内处理后按原 ID复测。Severity：HIGH（发布门禁未闭合）。

#### XYY-20261016-02 R1 — 独立目标策略复测 PASS

Task ID：`XYY-20261016-02`；Risk：HIGH；Result：**Luna PASS**。Terra R1 freeze 仅调整 `scripts/deploy.sh`，hash `475641bba351a5d9611f410a8baafaaca994b356055ab941af8f15d4370e12ba`；主仓与隔离副本 hash 一致。上轮 FAIL 原件已保存为 `failed-r0.json`，未覆盖。

定向复测：6 files / 55 tests，PASS。loopback `localhost`、`127.0.0.2`、`::1` 与精确 ECS mock 通过；Directus admin/runtime permission consumer 旧域名及未知目标在 fetch 前拒绝且调用计数为 0。R1 原记录将旧 IP 写成“由纯策略矩阵覆盖”，该表述不完整；旧 IP consumer/SSH 边界由 R2 才实际补齐。health formal SEO 负例、version 零 fetch、news loopback 200 与本地 302 不跟随通过。两个真实 deploy 入口均验证：合法目标只到 fake npm 的受控 exit 99，SSH/rsync 未调用；缺失、旧域名、未知 URL/SSH 均在远程命令前拒绝，所有 marker 为 0。目标 Prettier check exit 0。

隔离副本 `/home/yj/data/t1602/verify-snapshot` 使用显式 CI、loopback 与假 token，未复制 `.env`；网络护栏仅在拦截事件时写日志；本轮未保留独立护栏事件日志，因此不将其表述为完整网络审计；无活动自有进程。`npm run verify` exit 0：typecheck 736 files、0 errors/0 warnings/5 hints；Vitest 144 files / 1011 tests；lint、maintainability 900 files、assets、cache patch 与 Astro server build 全部通过。`npm run format:check` exit 0。证据：[`final-result-r1.json`](../output/environment-scope/xyy-20261016-02/luna/final-result-r1.json)、[`retest-targeted-r2.log`](../output/environment-scope/xyy-20261016-02/luna/retest-targeted-r2.log)、[`retest-verify-r1.log`](../output/environment-scope/xyy-20261016-02/luna/retest-verify-r1.log)、[`retest-format-check-r1.log`](../output/environment-scope/xyy-20261016-02/luna/retest-format-check-r1.log)。

Regression coverage：目标策略、health/canonical SEO、Directus/news/runtime permission 入口、deploy.sh 与 deploy-web.sh 前置阻断、完整既有 Vitest、类型/Lint/维护性/资源检查和隔离 build。Remaining risks：exact ECS 仅 mock，未访问远程环境；网络护栏覆盖 Node fetch/net/tls 与 loopback，不能替代对非 Node 二进制的系统级审计；无生产/CMS/数据库/SSH/rsync 写入，无部署、commit 或 push。

#### XYY-20261016-02 R2 — 旧目标边界证据更正复测

Task ID：`XYY-20261016-02`；Risk：HIGH；Result：**Luna PASS**。本轮仅补测试证据，未修改实现；实现仍与 `implementation-freeze-r1.json` 一致。R1 中“旧 IP 由纯策略矩阵覆盖”的表述不完整，已在 R2 实际补入：旧 IP HTTP/HTTPS、旧域名大小写与尾点、带 userinfo 的 ECS URL、Directus admin/runtime consumer 旧 IP 零 fetch，以及 SSH 旧 IP/旧域名拒绝。

- 定向测试：6 files / **62 tests passed**，exit 0；证据 [`targeted-r2-final.log`](../output/environment-scope/xyy-20261016-02/luna/targeted-r2-final.log)。目标格式检查 exit 0。
- 隔离副本 `/home/yj/data/t1602/verify-snapshot` 的测试 hash 与主仓一致；依赖为独立副本，保留 `node_modules` 内部 dist，未复制 `.env`。`npm run verify` exit 0：typecheck 736 files、0 errors/0 warnings/5 hints；Vitest 144 files / 1018 tests；lint、maintainability 900 files、assets、cache patch 与 Astro server build 全部通过。`npm run format:check` exit 0。证据 [`final-result-r2.json`](../output/environment-scope/xyy-20261016-02/luna/final-result-r2.json)、[`retest-verify-r2.log`](../output/environment-scope/xyy-20261016-02/luna/retest-verify-r2.log)、[`retest-format-r2.log`](../output/environment-scope/xyy-20261016-02/luna/retest-format-r2.log)。
- R1 定向日志路径被本轮复用覆盖；当前 62 项结果已另存为 `targeted-r2-final.log`，原 R1 55 项定向原始日志无法从该路径回溯。R1 full verify 证据未被覆盖，限制记录见 [`r1-targeted-log-overwrite-note.txt`](../output/environment-scope/xyy-20261016-02/luna/r1-targeted-log-overwrite-note.txt)。
- 网络护栏仅在拦截事件时写记录；本轮未保留独立护栏事件日志，因此不将其表述为完整网络审计或以 `blocked=0` 作为全流量证明。请求配置为 loopback/mock；未访问 ECS、旧站、真实 CMS/数据库/SSH/rsync，未部署、提交或推送。

#### XYY-20261016-04 R1 — Sharp 0.35.5 独立安全复测 FAIL

Task ID：`XYY-20261016-04`；Risk：HIGH；Result：**Luna FAIL，返回 Sol/Terra 处理图库版本门禁后再复测**。候选 freeze 的 `package.json`/`package-lock.json` hash 与 Terra 证据一致；Luna 未修改实现、测试或依赖。

- 全新隔离副本 `/home/yj/data/t1604/verify-snapshot` 排除了 `.git`、全部 `.env*`（含 `.env.example`）、`.astro`、`dist`、`output` 和旧 `node_modules`。官方 registry clean `npm ci` exit 0，加入 776 packages；`npm audit --omit=dev` exit 0，生产漏洞总数 0。
- 依赖解析实际为 Sharp `0.35.5`、全部 Sharp native `0.35.5`、libvips native `1.3.4`；运行时 Sharp `0.35.5`、vips `8.18.7`、librsvg `2.63.2`。证据见 `output/security/xyy-20261016-04/luna/sharp-runtime-r1-corrected.json`。
- 删除隔离副本中复制来的旧 `gallery-thumbnails` 后，定向命令 `npx vitest run tests/unit/gallery-thumbnails.test.ts tests/unit/gallery-catalog-source.test.ts` exit 1：catalog 2 项通过，thumbnail 6 项全部失败。`scripts/lib/gallery-thumbnails.mjs:114` 仍要求 `sharp.versions.sharp === '0.35.4'`，实际为 `0.35.5`，因此在生成/解码前抛出 `gallery_thumbnail_sharp_version:0.35.5`。

Expected：Sharp 0.35.5 应被生成器接受并完成 157 张派生图重新生成与解码。Actual：版本门禁拒绝候选依赖。Likely affected area：图库缩略图生成器及其版本断言。Severity：HIGH。完整 `verify:release`、157 图重生成/解码和 `format:check` 已按失败即停规则未运行。原始失败见 [`gallery-unit-r1.log`](../output/security/xyy-20261016-04/luna/gallery-unit-r1.log)，汇总见 [`final-result-r1.json`](../output/security/xyy-20261016-04/luna/final-result-r1.json)。本轮未访问远程站点/ECS/旧站、CMS、数据库或生产环境，未部署、提交或推送。

补充只读核验：Terra 同步后的主仓 `node_modules` 中 Sharp/runtime 为 `0.35.5`、vips `8.18.7`、librsvg `2.63.2`；`@fontpkg/alibaba-puhuiti-3-0` 的 regular/heavy TTF 文件存在，但 `cn-font-split` import 返回后触发 `ERR_FFI`，缺少 `node_modules/cn-font-split/dist/libffi-x86_64-unknown-linux-gnu.so`，主仓 native font import 不判通过。该检查未启动构建或服务，证据见 [`main-native-readonly-r2.json`](../output/security/xyy-20261016-04/luna/main-native-readonly-r2.json)。

#### XYY-20261016-04 R2 — 隔离依赖与 release 环境准备

Task ID：`XYY-20261016-04`；Risk：HIGH；Result：**准备完成，未运行 R2 release**。R1 图库版本门禁失败及其原始日志保持不变；等待 Terra R2 四文件 freeze 与哈希核对后才执行 release。

- 隔离副本 `/home/yj/data/t1604/verify-snapshot` 已补齐 CI 规定的 `cn-font-split` native artifact：`6145760` bytes，SHA256 `db4690e3b9c4b04f6dfa5965792585c389914038f6a4c90fbe73baaf16bbf19c`；`ldd` 和 `require('cn-font-split/dist/node/index.js')` 均 exit 0。证据见 [`cn-font-native-prepare-r2.json`](../output/security/xyy-20261016-04/luna/cn-font-native-prepare-r2.json)、[`cn-font-native-ldd-r2.log`](../output/security/xyy-20261016-04/luna/cn-font-native-ldd-r2.log)、[`cn-font-native-import-r2.log`](../output/security/xyy-20261016-04/luna/cn-font-native-import-r2.log)。隔离环境中已有缓存产物与 CI 固定的官方 release hash 一致；本次 prepare 未重新下载，仅写入隔离副本，未修改主仓依赖。
- 已建立 release 环境清单与 Node egress guard：loopback 假 Directus/Xiansuo、CI/development 环境、唯一本地测试端口和短 `TMPDIR`；formal origin 仅作为 metadata，浏览器/代理仍使用本地端口。guard 自检允许 loopback HTTP，并在连接前拒绝 `8.8.8.8` 的 HTTP/TCP；这不是系统级全流量审计。证据见 [`release-environment-r2.json`](../output/security/xyy-20261016-04/luna/release-environment-r2.json)、[`release-network-guard-r2.cjs`](../output/security/xyy-20261016-04/luna/release-network-guard-r2.cjs)、[`release-network-guard-selfcheck-r2.exit`](../output/security/xyy-20261016-04/luna/release-network-guard-selfcheck-r2.exit)。
- 尚未执行 `npm run verify:release`、`npm run format:check`、157 张图库重新生成/解码或浏览器 formal 测试；这些属于 R2 freeze 后的单次验证。

#### XYY-20261016-04 R2 — 独立安全复测 FAIL

Task ID：`XYY-20261016-04`；Risk：HIGH；Result：**Luna FAIL，返回 Sol**。R2 四文件 freeze 与 4/4 哈希一致；未修改实现或测试。

- 定向图库/catalog：10/10 PASS。旧 `sharpVersion: 0.35.4` manifest 实际触发重建；生成 157 张、157/157 metadata/raw decode、原图 157 张 hash 不变、无临时文件；最终 manifest 为 Sharp 0.35.5。
- 初次完整 `npm run verify:release` 使用 4520 端口，exit 1：unit `144 files / 1020 tests passed`；E2E `356 passed / 9 failed / 17 skipped`。其中 8 项 `content-visibility` 因 helper 默认固定 `127.0.0.1:4399` 与本次 4520 webServer 不一致而 connection refused，另有 1 项 mobile optional-details touch 失败；formal/build 未到达，format 未运行。原始证据 [`verify-release-r2.log`](../output/security/xyy-20261016-04/luna/verify-release-r2.log)。
- 按默认 4399 修正环境后，两份受影响 spec 定向为 `31 passed / 1 failed`；所有 content-visibility 通过，contact mobile 唯一失败稳定复现于 `contact-mobile.spec.ts:43`：键盘关闭 details 后复用旧 `summary.boundingBox()` 做 raw `touchscreen.tap`，实际命中 checkbox，`details[open]` 未打开。trace/screenshot 已保存；这属于测试交互定位问题，未据此判定应用实现缺陷，当前合同禁止 Luna 修改测试。
- 网络护栏本次仅记录 Node 子进程安装事件，`blocked` 事件为 0；loopback 假依赖与不可达本地端口均已配置。该护栏不是系统级全流量审计。主仓 Sharp/native/rsvg 只读复核 exit 0。

Expected：`verify:release`、`format:check` exit 0 且 E2E 无失败。Actual：完整门禁 exit 1；R2 不通过。证据汇总见 [`final-result-r2.json`](../output/security/xyy-20261016-04/luna/final-result-r2.json)。R1 失败与首个汇总脚本路径误判原件均保留。

#### XYY-20261016-04 R4 — Sharp 安全修复最终独立验收

Task ID：`XYY-20261016-04`；Risk：HIGH；Result：**Luna PASS**。R3 五文件 freeze 与隔离副本 5/5 哈希一致；Luna 未修改应用实现或受控测试逻辑，保留 R1/R2/R3 全部失败证据。

- 修正后的 native optional details 定向用例：chromium/mobile `2 passed`，默认 4399；证据 [`targeted-r4.log`](../output/security/xyy-20261016-04/luna/targeted-r4.log)。
- `npm run verify:release`：exit `0`。Unit `144 files / 1020 tests passed`；常规 Playwright E2E `365 passed / 17 skipped / 0 failed`；formal contract `6 passed`；最终 build 日志含 `Complete!`。证据 [`verify-release-r4.log`](../output/security/xyy-20261016-04/luna/verify-release-r4.log)、[`verify-release-r4.exit`](../output/security/xyy-20261016-04/luna/verify-release-r4.exit)。17 项为既有条件 skip，未被改为通过。
- `npm run format:check`：exit `0`，证据 [`format-check-r4.log`](../output/security/xyy-20261016-04/luna/format-check-r4.log)。
- 复用并核对图库证据：10/10 定向测试；旧 Sharp 0.35.4 manifest 实际重建；157/157 派生图 raw decode；157 张原图 hash 不变、无临时文件。最终原图复核 [`original-gallery-hash-final-r4.json`](../output/security/xyy-20261016-04/luna/original-gallery-hash-final-r4.json)。
- 主仓只读复核：Sharp `0.35.5`、vips `8.18.7`、librsvg `2.63.2`；cn-font native `6145760` bytes、SHA256 `db4690…bbf19c`，import exit 0。证据 [`main-native-readonly-r4.json`](../output/security/xyy-20261016-04/luna/main-native-readonly-r4.json)。clean `npm ci` 与生产 audit 的 exit0 证据沿用 R1，因 package/lock 未变未重复运行。
- R3 计数按实际日志分列：`targeted-r3.log` 为两 spec 合计 `31 passed / 1 failed`；此前 mobile-only `contact-mobile-r2.log` 为 `12/12 passed`，未合并成单一数字。R2 初始完整 run 的 `356/9 failed/17 skipped` 保留为失败证据。
- R4 隔离服务端口 4399、4401、4402 均已释放；主 4321 未启动或触碰。网络护栏记录 Node 安装事件、blocked `0`；业务依赖均为 loopback 假服务，护栏不是系统级全流量审计。

Regression coverage：Sharp/native/libvips/librsvg 版本与审计、图库缓存失效与 157 张实际生成/解码、完整 unit/E2E/formal/build、桌面/移动 contact details、no-JS、CMS fallback、SEO/formal origin 与格式门禁。

Remaining risks：17 项既有条件 skip；正式 ECS/旧站/CMS/数据库未访问，未执行部署或外部写入；网络护栏不能替代系统级 egress 审计。隔离快照及 artifacts 保留给 Nova Review，尚未清理。最终汇总见 [`final-result-r4.json`](../output/security/xyy-20261016-04/luna/final-result-r4.json)。

#### XYY-20261016-05 — Sharp 修复提交前独立验证

Task ID：`XYY-20261016-05`；Risk：HIGH；Result：**Luna PASS（仅提交前验证，未执行 Git 写操作）**。

- 当前工作树状态路径恰为合同列出的 10 个候选路径，无额外 tracked 状态路径；5 个应用/依赖/测试候选（`package.json`、`package-lock.json`、`scripts/lib/gallery-thumbnails.mjs`、`tests/unit/gallery-thumbnails.test.ts`、`tests/e2e/contact-mobile.spec.ts`）与 Task04 R3 freeze **5/5 SHA-256 一致**。其余 5 个为 DEV_STATE 与角色文档增量，已单独完成 `git diff --check`，无格式错误。
- 沿用本会话已实际完成的 Task04 R4 门禁证据，未重跑无漂移的全量测试：`npm run verify:release` exit 0，144 files/1020 unit、365 E2E passed/17 个既有条件 skip/0 failed、6 formal、最终 build Complete；`npm run format:check` exit 0。生产依赖 audit 与 clean `npm ci` 的 exit 0 证据因 package/lock 哈希不变而复用。
- Task04 的 R1/R2/R3 失败原件仍由原任务证据保留；本轮未把历史失败改写为通过，也未访问站点、ECS、CMS、数据库或执行部署。未发现候选状态中新增的密钥/私钥/真实环境文件；文档中的 `.env`/URL 仅为历史验证说明。

Regression coverage：Sharp 0.35.5 依赖与锁文件、图库 157 项生成/解码与原图哈希、完整 unit/E2E/formal/build、格式门禁均由 Task04 R4 实际证据覆盖。

Remaining risks：Luna 未检查远端分支 divergence、未 commit/push，也未重跑 CI；Sol 仍需在 Nova APPROVED 后执行合同授权的 Git 提交、推送和状态回读。隔离副本与 Task04 证据按 Sol/Nova 生命周期保留。

#### XYY-20261019-02 — 联系页八项仓配服务独立验证

Task ID：`XYY-20261019-02`；Risk：MEDIUM；Result：**Luna PASS（独立行为验收；R2 类型门禁由 Sol/Terra 收敛）**。未修改应用实现；当前候选 R2 哈希与 `output/contact/xyy-20261019-02/candidate-r2.sha256` 一致，产品三文件 hash 保持不变。

Tests performed：

- `npx vitest run tests/unit/contact-service-context.test.ts tests/unit/contact-integration.test.ts` exit `0`，2 files / **48 passed**，覆盖 16 个中英来源、finder 区域映射、非法/冲突保持空，以及八个中文值经 mock API 原样透传。
- 首轮限定 Chromium/mobile E2E 共 132 项：127 passed、4 failed、1 skipped。唯一联系相关失败为 Chromium 中文 API 400 恢复用例在并发开发预览时 `#form-result` 未出现；同一用例 workers=2 复测 1/1 passed，完整 `contact-mobile-recovery.spec.ts` 双项目 workers=2 最终 **20/20 passed**。三项 `english-digital-details` 失败来自 4321 开发服务注入 dev toolbar 的额外 shadow `h1`（业务截图仅一个 h1），文件未改且与本候选选项行为无关，原始截图/trace 保留在 `output/contact/xyy-20261019-02/luna/e2e/`。
- Playwright CLI loopback 视觉/交互证据：中文下拉为占位加精确八项，英文显示对应译名且提交值均为中文；选择 `跨境云仓` 后 URL 仍为 `/contact`；选项内链接数为 0；移动 390px `scrollWidth > innerWidth` 为 false，提交按钮滚动后可见。截图见 [desktop](../.playwright-cli/page-2026-10-19T06-38-57-697Z.png) 与 [mobile](../.playwright-cli/page-2026-10-19T06-41-36-597Z.png)。
- 初始候选 `npm run typecheck` exit `1`，仅报 `tests/e2e/conversion-contact.spec.ts:106` 的 `HTMLElement | SVGElement` 无 `.value`；Terra 已按授权进行测试代码元素类型收窄，R2 复跑由 Sol 负责。首轮增量 Prettier 与 ESLint 均 exit `0`，未运行完整 `verify`/`verify:release`。

Regression coverage：八项顺序、占位、中文提交值、16 个中英来源预选、finder-only 区域映射、非法/冲突空选、SSR/no-JS、桌面/390px 移动端无溢出、选择不导航、失败保值/成功反馈/API 400/503/network/15 秒重试均有单测或相关 E2E 覆盖。主预览 PID `24357` 仍监听 `127.0.0.1:4321`，所有请求为 loopback/mock；未访问生产、CMS、数据库或外部业务 API，未发送真实询盘，未部署、提交或推送。

Remaining risks：Sol/Terra R2 typecheck 结果是本轮 AC5 收口条件；4321 dev toolbar 干扰的未改 `english-digital-details` 既有断言未在本轮修复或改写。

#### XYY-20261019-03 R2 — 合作案例页非仓库主题首屏独立验证

Task ID：`XYY-20261019-03`；Risk：LOW；Result：**Luna PASS**。R2 候选为 Ron Lach / Pexels 服饰设计团队围桌协作照片；R1 仓库题材仅保留为历史失败候选，未作为本次结论。未修改实现；R2 三个候选文件 hash 与 [`candidate-r2.sha256`](../output/cases/xyy-20261019-03/candidate-r2.sha256) 一致。

Tests performed：

- 静态检查：`public/cases-collaboration-hero.webp` 为 WebP，ImageMagick 解码成功，尺寸 `2400×1600`、`151880` bytes（≤600KB），SHA-256 `a1f3821e…62fb012`；`/cases`、`/en/cases`、图片 URL 在 loopback 均 HTTP 200。旧 `public/w-apparel.webp` hash 检查通过，未删除或覆盖；`git diff --check` exit 0。
- `PLAYWRIGHT_PORT=4321 ... npx playwright test tests/e2e/cases-overview.spec.ts --project=chromium --workers=1 --grep 'keeps its responsive'` exit `0`，1/1 passed，覆盖 1440、768、390、360 的标题、正文、CTA、导航、图片自然尺寸、渐变、无溢出与导航遮挡。
- Playwright CLI 补充中英 `/cases`、`/en/cases` 首屏：1440/390/360 截图均显示新图，标题、正文、按钮可读；390/360 几何检查自然宽 `2400`、无横溢出、标题与导航不重叠；中英文 CTA href 保持 `#cases-grid` 与 `/contact`、`/en/contact`。请求列表全部为 `127.0.0.1:4321`，未见第三方图片运行时请求。
- 截图证据：[`cases-zh-1440.png`](../output/playwright/xyy-20261019-03/luna-r2/cases-zh-1440.png)、[`cases-zh-390.png`](../output/playwright/xyy-20261019-03/luna-r2/cases-zh-390.png)、[`cases-zh-360.png`](../output/playwright/xyy-20261019-03/luna-r2/cases-zh-360.png)、[`cases-en-1440.png`](../output/playwright/xyy-20261019-03/luna-r2/cases-en-1440.png)、[`cases-en-390.png`](../output/playwright/xyy-20261019-03/luna-r2/cases-en-390.png)、[`cases-en-360.png`](../output/playwright/xyy-20261019-03/luna-r2/cases-en-360.png)。汇总证据见 [`final-result.json`](../output/cases/xyy-20261019-03/luna-r2/final-result.json)。

Regression coverage：仅验证本合同指定的静态资源、双语共享 CasesHero、1440/390/360 首屏裁切、文字/按钮/导航几何、旧图片保留及无第三方图片运行时请求；未运行全量 typecheck、verify/release 或无关业务测试。

Remaining risks：验证限本地 `127.0.0.1:4321` dev preview 与 Chromium；未访问生产、CMS、数据库或外部业务环境，未部署、提交或推送。

#### XYY-20261019-05 — 案例选择理由区 R3 独立验证

Task ID：`XYY-20261019-05`；Risk：LOW；Result：**Luna PASS**。R3 两个候选文件 hash 与冻结清单一致，前任务受保护的 `value-props.ts`、案例首屏 CSS/组件 hash 均通过；未修改实现。

Tests performed：

- Playwright CLI loopback 检查中英 `/cases`、`/en/cases` 的 1440/768/390/360 共 8 组：h2 与 3 篇 h3/正文逐字匹配数据；3 个 article 顺序保持；3 个内联 SVG 均位于 `aria-hidden="true"` 图形容器；section `aria-labelledby` 正确指向 h2；无链接、按钮或外部图片；无横向溢出。
- 1440 桌面两列几何：左深蓝主卡 `497×480` 跨两行，右侧两张 `695×228` 浅色卡上下排列；768/390/360 均为单列且三卡有可见尺寸。中文桌面/手机截图见 [`values-zh-1440.png`](../output/playwright/xyy-20261019-05/luna/values-zh-1440.png)、[`values-zh-390.png`](../output/playwright/xyy-20261019-05/luna/values-zh-390.png)。
- 目标格式与质量检查：Prettier exit `0`、组件 ESLint exit `0`、`git diff --check` exit `0`；汇总证据见 [`final-result.json`](../output/cases/xyy-20261019-05/luna/final-result.json)。固定导航/开发工具层在 section 截图顶部出现，未计作内容遮挡。

Regression coverage：仅覆盖本次静态组件/CSS 的中英四视口内容完整性、两列/单列响应式布局、装饰语义、无外部交互和目标格式检查；未运行业务 E2E、全量 typecheck、verify 或 release。

Remaining risks：验证限本地 `127.0.0.1:4321` dev preview 与 Chromium；未访问生产、CMS、数据库或外部业务环境，未部署、提交或推送。

#### XYY-20261019-04 — 案例首屏按钮圆角独立验证

Task ID：`XYY-20261019-04`；Risk：LOW；Result：**Luna PASS**。候选 CSS hash `fbfcdf1c76c9031a4e05136d982f6d84dcea3f1342114484ae80a47a7012a54f` 与冻结清单一致；未修改实现。

Tests performed：Playwright CLI loopback 检查中英 `/cases` 与 `/en/cases` 的 1440、390、360 视口：两个 CTA 计算 `border-radius` 均为 `12px`（0.75rem），与首页首个 `.btn-solid/.btn-ghost` 的 `12px` 一致；中文 href 保持 `#cases-grid`、`/contact`，英文保持 `#cases-grid`、`/en/contact`；六组均无横向溢出。中文桌面/手机截图见 [`cases-zh-1440.png`](../output/playwright/xyy-20261019-04/luna/cases-zh-1440.png)、[`cases-zh-390.png`](../output/playwright/xyy-20261019-04/luna/cases-zh-390.png)，汇总见 [`final-result.json`](../output/cases/xyy-20261019-04/luna/final-result.json)。

Regression coverage：仅覆盖本任务一行 CSS 的中英文 CTA 圆角、文案箭头可读性、href 与 1440/390/360 几何；未运行业务 E2E、全量 typecheck、verify 或 release。

Remaining risks：验证限本地 `127.0.0.1:4321` dev preview 与 Chromium；未访问生产、CMS、数据库或外部业务环境，未部署、提交或推送。

#### XYY-20261019-06 — 案例 FAQ 复用首页组件独立验证

Task ID：`XYY-20261019-06`；Risk：MEDIUM；Result：**Luna PASS**。未修改应用实现或测试；四个候选文件与 `output/cases/xyy-20261019-06/candidate.sha256` 4/4 一致，受保护文件及 XYY-20261019-03/04/05 前任务候选 hash 全部通过。完整证据见 [`final-result.json`](../output/cases/xyy-20261019-06/luna/final-result.json)。

Tests performed：

- `PLAYWRIGHT_PORT=4321 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261019-06/luna/cases-overview npx playwright test tests/e2e/cases-overview.spec.ts --project=chromium --workers=1` exit `0`：3/3 passed，覆盖响应式、FAQ 首项默认展开/键盘互斥及 `/`、`/en`、`/cases`、`/en/cases` 四路由 CTA/DOM/JSON-LD 回归。
- Playwright CLI 仅访问 `http://127.0.0.1:4321`：中英案例 `/cases`、`/en/cases` 在 1440/390/360，首页 `/`、`/en` 在 1440/390 均检查；案例均 7 条问答、初始仅第 1 条展开、无横溢，案例仅保留自身 CTA，首页仅保留首页 CTA。中文与英文案例 Q&A 渲染值与 `baseline-faqs.json` 逐项一致，目标 E2E 的 JSON-LD/DOM 等值断言通过。
- 独立交互检查：点击第 2 项关闭第 1 项；键盘 Enter 可关闭第 2 项；案例 FAQ 与首页 FAQ 的 summary/answer 计算字体、行高、颜色、间距、内边距和边框样式一致；案例区未发现外部运行时请求。
- JavaScript 禁用浏览器上下文：中英案例均保留 7 个原生 `details`、第 1 项 `open`、7 个答案节点、`page-faq-heading` 和案例唯一 CTA，原生内容可读。
- 目标 Prettier、ESLint、`git diff --check` 均 exit `0`；行数为 HomeFAQ 94、中文案例页 82、英文案例页 90、目标 E2E 174，均在合同上限内。截图：[`faq-section-zh-1440.png`](../output/playwright/xyy-20261019-06/luna/faq-section-zh-1440.png)、[`faq-section-zh-390.png`](../output/playwright/xyy-20261019-06/luna/faq-section-zh-390.png)、[`faq-section-zh-360.png`](../output/playwright/xyy-20261019-06/luna/faq-section-zh-360.png)、[`faq-section-en-1440.png`](../output/playwright/xyy-20261019-06/luna/faq-section-en-1440.png)、[`faq-section-en-390.png`](../output/playwright/xyy-20261019-06/luna/faq-section-en-390.png)、[`faq-section-en-360.png`](../output/playwright/xyy-20261019-06/luna/faq-section-en-360.png)。

Regression coverage：共享 FAQ 组件默认首页 props/CTA、案例双语原问题与 JSON-LD、heading/aria 关系、原生 no-JS details、鼠标/键盘互斥、桌面/390/360 几何、前任务首屏/选择理由/按钮候选 hash 均已核对；未运行全量 typecheck、verify/release 或无关业务套件。

Remaining risks：证据限本地 loopback dev preview 与 Chromium；固定导航和现有开发工具栏在部分 section 截图滚动位置会覆盖视口层，未计作 FAQ 内容遮挡；未访问生产、CMS、数据库或外部业务环境，未部署、提交或推送。等待 Nova Review 与 Sol 最终验收。

#### XYY-20261019-07 — 行业动态与供应链白皮书 FAQ 独立验证

Task ID：`XYY-20261019-07`；Risk：MEDIUM；Result：**Luna PASS**。未修改应用实现或测试；三页面及目标 E2E 候选 hash 4/4 一致，protected 12/12、一项 Task06 候选及 XYY-20261019-02～05 候选 hash 全部通过。完整证据见 [`final-result.json`](../output/content-faq/xyy-20261019-07/luna/final-result.json)。

Tests performed：

- `PLAYWRIGHT_PORT=4321 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261019-07/luna/content-faq npx playwright test tests/e2e/content-faq.spec.ts --project=chromium --workers=1` exit `0`：2/2 passed，原三页 FAQ 的默认首项、鼠标/键盘互斥、问答与 JSON-LD、CTA 和响应式溢出回归均通过。原始日志见 [`content-faq-e2e.log`](../output/content-faq/xyy-20261019-07/luna/content-faq-e2e.log)。
- Playwright CLI loopback 矩阵覆盖 `/news`、`/supply-chain-whitepapers/`、`/en/supply-chain-whitepapers`、`/en/news` 的 1440/390/360；前三页均 8 条问答、初始仅第一项展开、无横溢、各保留自身唯一 CTA，英文 news 始终无 FAQ。临时基线 HTTP 仅绑定 loopback，三页 Q&A 与 `baseline-faqs.json` 逐项相等，FAQPage JSON-LD 逐项相等；英文 news 的空 FAQ 也相等。原始矩阵见 [`browser-matrix.log`](../output/content-faq/xyy-20261019-07/luna/browser-matrix.log)、[`baseline-compare.log`](../output/content-faq/xyy-20261019-07/luna/baseline-compare.log)。
- 独立交互/no-JS 检查：等待 toggle 事件后点击第二项关闭第一项，Enter 可关闭/重开；JS 禁用时三页保留 8 个原生 `details`，点击第二项后答案可读；FAQ summary/answer 计算样式与首页一致；业务页面无外部运行时请求。见 [`interaction-check.log`](../output/content-faq/xyy-20261019-07/luna/interaction-check.log)。
- 目标 Prettier、ESLint、`git diff --check` 均 exit `0`；页面/测试行数为 89/106/84/70，均在合同上限内。静态原始日志见 [`static-checks.log`](../output/content-faq/xyy-20261019-07/luna/static-checks.log)。三页 1440/390/360 截图见 [`faq-news-1440.png`](../output/playwright/xyy-20261019-07/luna/faq-news-1440.png)、[`faq-news-390.png`](../output/playwright/xyy-20261019-07/luna/faq-news-390.png)、[`faq-news-360.png`](../output/playwright/xyy-20261019-07/luna/faq-news-360.png)、[`faq-whitepapers-zh-1440.png`](../output/playwright/xyy-20261019-07/luna/faq-whitepapers-zh-1440.png)、[`faq-whitepapers-zh-390.png`](../output/playwright/xyy-20261019-07/luna/faq-whitepapers-zh-390.png)、[`faq-whitepapers-zh-360.png`](../output/playwright/xyy-20261019-07/luna/faq-whitepapers-zh-360.png)、[`faq-whitepapers-en-1440.png`](../output/playwright/xyy-20261019-07/luna/faq-whitepapers-en-1440.png)、[`faq-whitepapers-en-390.png`](../output/playwright/xyy-20261019-07/luna/faq-whitepapers-en-390.png)、[`faq-whitepapers-en-360.png`](../output/playwright/xyy-20261019-07/luna/faq-whitepapers-en-360.png)。

Regression coverage：覆盖三页 HomeFAQ 复用、原中英文 8 条问答/顺序/JSON-LD、heading/aria、唯一自身 CTA、原生 no-JS details、鼠标/键盘互斥、1440/390/360 无横溢、英文 news 无 FAQ、首页样式对照，以及前任务 XYY-20261019-02～06 候选 hash 保持。

Remaining risks：证据限本地 loopback dev preview 与 Chromium；固定导航和既有开发工具栏在部分 section 截图滚动位置会覆盖视口层，未计作 FAQ 内容遮挡；未访问生产、CMS、数据库或外部业务环境，未部署、提交或推送。等待 Nova Review 与 Sol 最终验收。

#### XYY-20261019-08 — 首页数字化方案移动标签修复独立验证

Task ID：`XYY-20261019-08`；Risk：LOW；Result：**Luna PASS**。未修改实现；`src/styles/home-core-solutions/digital.css` 与冻结 `repair-candidate.sha256` 一致，严格为最后移动媒体规则内 4 个 selector 去除 `[data-locale='en']` 条件，声明、断点和其他字节保持不变。protected 7/7 及 XYY-20261019-02～07 前任务候选 hash 全部通过。完整证据见 [`final-result.json`](../output/playwright/xyy-20261019-08/luna/final-result.json)。

Tests performed：

- Playwright CLI 仅访问现有 `http://127.0.0.1:4321/` 与 `/en/`，检查 360/390/480/768、769/1440。中英文移动四宽度第三方案 badge 完整可见，`badge.bottom <= dashboard.frame.top`，caption 位于 frame 下方且无相交/截断，页面和 section 无横溢；769/1440 保持 badge absolute 与 media row；第一、二方案 badge/media 规则未受匹配。
- 严格 diff 核对：候选 diff `cmp` exit `0`；before/current 归一化比较为恰好 4 个 selector 替换。`npx prettier --check src/styles/home-core-solutions/digital.css` 与 `git diff --check` 均 exit `0`；CSS 行数 119。原始日志见 [`browser-matrix.log`](../output/playwright/xyy-20261019-08/luna/browser-matrix.log)、[`static-checks.log`](../output/playwright/xyy-20261019-08/luna/static-checks.log)。
- 截图证据：[`digital-zh-390.png`](../output/playwright/xyy-20261019-08/luna/digital-zh-390.png)、[`digital-zh-768.png`](../output/playwright/xyy-20261019-08/luna/digital-zh-768.png)、[`digital-en-390.png`](../output/playwright/xyy-20261019-08/luna/digital-en-390.png)。固定导航/开发工具栏属于既有视口层，未作为候选内容遮挡判定。

Regression coverage：覆盖中英文第三方案的四个移动宽度、两个桌面边界、badge/frame/caption 几何、页面横溢、第一二方案 selector 边界、候选/protected hash、Prettier 和 diff 格式门禁；未运行业务 E2E、typecheck、verify 或 release。

Remaining risks：验证限本地 loopback Chromium；未访问生产、CMS、数据库或外部业务环境，未部署、提交或推送。等待 Sol 最终验收。

#### XYY-20261019-09 — 首页案例画廊响应式独立验证

Task ID：`XYY-20261019-09`；Risk：LOW；Result：**Luna PASS**。未修改实现或测试；三项候选与 `candidate.sha256` 一致，14 项 protected 文件、XYY-20261019-02～08 候选 hash 均保持一致。完整汇总见 [`final-result.json`](../output/home-cases/xyy-20261019-09/luna/final-result.json)。

Tests performed：

- 定向既有 E2E：`PLAYWRIGHT_PORT=4321 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261019-09/luna/homepage npx playwright test tests/e2e/home-product.spec.ts --grep 'homepage (loads|case dialogs)' --workers=1` exit `0`，Chromium/移动项目共 **4 passed**；证据 [`home-product-e2e.log`](../output/playwright/xyy-20261019-09/luna/home-product-e2e.log)。
- Playwright CLI loopback 矩阵覆盖中英文 `/`、`/en/` 的 360/390/480/768/769/900/1440：移动端六张卡每次滚动停一张，卡片宽与 gallery 相等（312/342/432/720px），无页面横溢、正文截断或导航跳转；769/900/1440 保留多面板布局。标题完整，`150+` 为 `rgb(194, 65, 12)`；中英文所有卡片 href 和全文保持。证据 [`browser-matrix.log`](../output/playwright/xyy-20261019-09/luna/browser-matrix.log)。
- 390px JavaScript 禁用补查：gallery `342px`、scrollWidth `2052px`，6 张卡各 `342px`；原生首卡导航到 `/cases/ur` 与 `/en/cases/ur`，外部请求为空。1440px 中英文 hover 均为首卡 flex-grow `2.7`、其余 `0.72`，首卡 detail 显示且其余隐藏。证据 [`nojs-focused.log`](../output/playwright/xyy-20261019-09/luna/nojs-focused.log)、[`hover-check.log`](../output/playwright/xyy-20261019-09/luna/hover-check.log)。
- Modal 点击首卡后 URL 保持首页路径，Escape 可关闭；目标 Prettier、组件 ESLint、`git diff --check`、candidate/protected/prior hash 和 candidate diff 检查均 exit `0`。静态证据 [`static-checks.log`](../output/home-cases/xyy-20261019-09/luna/static-checks.log)。
- 截图：[`home-cases-zh-390-initial.png`](../output/playwright/xyy-20261019-09/luna/home-cases-zh-390-initial.png)（橙色 `150+` 标题与首张 UR 卡）、[`home-cases-zh-390.png`](../output/playwright/xyy-20261019-09/luna/home-cases-zh-390.png)、[`home-cases-en-390.png`](../output/playwright/xyy-20261019-09/luna/home-cases-en-390.png)、[`home-cases-zh-1440.png`](../output/playwright/xyy-20261019-09/luna/home-cases-zh-1440.png)。

Regression coverage：覆盖中英文案例全文/顺序/href、150+ 橙色标记、360～768 单卡原生滚动与 snap、769～1440 桌面多面板/hover、modal/Escape、no-JS 原生 href、移动端长英文正文、页面无横溢与 loopback-only 网络；前任务候选与受保护文件 hash 均复核。

Remaining risks：证据限本地 `127.0.0.1:4321` dev preview 与 Chromium；按合同未运行全量 typecheck、verify/release 或无关套件。固定导航/开发工具栏属于既有视口层，未计作页面内容遮挡；未访问生产、CMS、数据库或外部业务环境，未部署、提交或推送。

XYY-20261019-09 补充边界证据：390px touch-enabled Chromium 通过 CDP `Input.dispatchTouchEvent` 对中英文首页各执行 5 次真实横滑，停止点依次为 1/2/3/4/5，单次仅 1 张卡可见，modal 始终 hidden、URL 始终保持首页路径，外部请求为空；原始证据 [`touch-swipe-390.log`](../output/playwright/xyy-20261019-09/luna/touch-swipe-390.log)，终点截图为 [`touch-zh-390-final.png`](../output/playwright/xyy-20261019-09/luna/touch-zh-390-final.png) 与 [`touch-en-390-final.png`](../output/playwright/xyy-20261019-09/luna/touch-en-390-final.png)。360px 中英文六张卡的 `.cg-detail`、正文、指标节点及正文 Range 文本矩形均在各自卡片边界内（0.75px 容差），无页面横溢，证据 [`bounds-360.log`](../output/playwright/xyy-20261019-09/luna/bounds-360.log)。补证仍为 PASS，未修改实现。

#### XYY-20261019-09 R2 — 首页案例跟随鼠标独立复测

Task ID：`XYY-20261019-09`；Risk：MEDIUM；Result：**Luna PASS**。R2 最终业务候选为 `HomeCases.astro` + `home-cases-pointer-scroll.ts`；hash 分别为 `b629f9a3…2740`、`87836675…296a`，与 [`implementation.sha256`](../output/home-cases/xyy-20261019-09/r2/implementation.sha256) 一致；10 项 protected hash 与 XYY-20261019-02～08 前任务候选均通过。Luna 仅修改授权 E2E 测试的 390px reduced-motion 视口和 `Element.scrollTo` overload 转发类型，未修改业务/CSS。完整汇总见 [`final-result-r2.json`](../output/home-cases/xyy-20261019-09/r2/luna/final-result-r2.json)。

Tests performed：

- 首轮新 E2E 原始失败已保留：Chromium/mobile 各在快速反向移动时出现 `720px` 偏差；CLI 复现显示旧 smooth 动画继续到末卡。根因是 R1 `scrollToPanel` 在新目标接近当前 `scrollLeft` 时提前 return，忽略了旧动画后的新目标。证据 [`pointer-e2e.log`](../output/playwright/xyy-20261019-09/r2/luna/pointer-e2e.log)、[`pointer-race-cli.log`](../output/playwright/xyy-20261019-09/r2/luna/pointer-race-cli.log)。Terra 仅删除该提前 return 后重新冻结业务。
- 修复后 `PLAYWRIGHT_PORT=4321 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261019-09/r2/luna npx playwright test tests/e2e/home-cases-pointer-scroll.spec.ts --project=chromium --project=mobile --workers=1` exit `0`，**6 passed**；原 `home-product.spec.ts --grep 'homepage (loads|case dialogs)'` 同配置 exit `0`，**4 passed**。证据 [`pointer-e2e-r1.log`](../output/playwright/xyy-20261019-09/r2/luna/pointer-e2e-r1.log)、[`home-product-e2e.log`](../output/playwright/xyy-20261019-09/r2/luna/home-product-e2e.log)。
- `npm run typecheck` exit `0`：740 files、0 errors、0 warnings、5 个既有 hints；证据 [`typecheck-r2.log`](../output/home-cases/xyy-20261019-09/r2/luna/typecheck-r2.log)。目标 Prettier、ESLint、`git diff --check` 均 exit `0`；测试文件最终 119 行，指针脚本 57 行。
- CLI loopback-only 补证：中英 390/768 鼠标移动到中/末/首，390/768 均单卡对齐、URL 首页、modal hidden；768 在目标动画稳定后 pointerleave 保持位置。中英 769/900 scrollLeft 可改变且保留 3 卡可见；1440 hover 展开且 scrollLeft 保持 0。真实 CDP touch 390 中英各 5 次横滑均到达末卡，modal hidden、URL 不变；该序列只证明末卡可达，不宣称每个中间索引均被访问。补充的英文短横滑在预期位置稳定后再继续，明确到达索引 1→2→3。普通 click/Enter 打开 modal，Escape 关闭。证据 [`browser-r2-final.log`](../output/playwright/xyy-20261019-09/r2/luna/browser-r2-final.log)、[`browser-r2-boundary-final.log`](../output/playwright/xyy-20261019-09/r2/luna/browser-r2-boundary-final.log)、[`touch-en-390-index3.log`](../output/playwright/xyy-20261019-09/r2/luna/touch-en-390-index3.log)。
- 截图：[`mouse-zh-390-mid.png`](../output/playwright/xyy-20261019-09/r2/luna/mouse-zh-390-mid.png)、[`mouse-en-390-mid.png`](../output/playwright/xyy-20261019-09/r2/luna/mouse-en-390-mid.png)；Sol 首末截图 [`sol-mouse-first.png`](../output/home-cases/xyy-20261019-09/r2/sol-mouse-first.png)、[`sol-mouse-last.png`](../output/home-cases/xyy-20261019-09/r2/sol-mouse-last.png)。

Regression coverage：覆盖无按键鼠标指针移动、快速反向竞态、pointerleave 不自动轮播、390/768 单卡、769/900 多卡、1440 hover、真实 touch、普通点击、键盘 Enter/Escape、modal/URL、前任务保护 hash 和 loopback-only 网络。失败原件未覆盖，最终实现与测试结果均已复核。

Remaining risks：验证限本地 `127.0.0.1:4321` Chromium 和合同指定定向套件；未运行全量 verify/release 或无关测试。未访问生产、CMS、数据库，未部署、提交或推送。等待 Nova Review 与 Sol 最终验收。

#### XYY-20261019-10 — Git 同步前完整门禁独立验证（R1）

Task ID：`XYY-20261019-10`；Result：**FAIL**。未修改业务、测试、配置或 Git 状态；4321 既有开发进程保持运行。按指定 `DEPLOY_ENVIRONMENT=ci`、loopback Directus/Xiansuo、假 token、`PUBLIC_SITE_URL=http://127.0.0.1:4399`、关闭域名重定向和 Astro 更新检查的隔离环境执行。

Expected：当前 37 路径候选的 `npm run verify` 与 `npm run format:check` 均 exit `0`，随后才能交付 Git 同步门禁。

Actual：`npm run verify` exit `1`，在 `check:maintainability` 阶段停止：`src/styles/cases-values.css` 为 **201 行**，超过 **200 行**预算。此前 `preverify` capacity check、`typecheck`（740 files，0 errors、0 warnings、5 hints）和 `lint` 已完成；未执行 unit test、build，因此没有本次 unit/build 计数。按 Sol 要求继续执行的 `npm run format:check` exit `0`（All matched files use Prettier code style）。

Reproduction：在仓库根目录运行 `npm run verify`，并注入合同指定隔离环境变量；命令在 `check:maintainability` 报告 `src/styles/cases-values.css: 201 lines exceeds 200` 后退出。原始日志与退出码见 [`npm-verify.log`](../output/git-sync/xyy-20261019-10/luna/npm-verify.log)、[`npm-verify.exit`](../output/git-sync/xyy-20261019-10/luna/npm-verify.exit)。格式门禁见 [`npm-format-check.log`](../output/git-sync/xyy-20261019-10/luna/npm-format-check.log)、[`npm-format-check.exit`](../output/git-sync/xyy-20261019-10/luna/npm-format-check.exit)。

Evidence：容量检查通过；维护性失败为当前可观察阻断。原始身份核对见 [`identity-report.json`](../output/git-sync/xyy-20261019-10/luna/identity-report.json)，其 R1 结果为 29/31；补全映射见 [`identity-report-r1-complete.json`](../output/git-sync/xyy-20261019-10/luna/identity-report-r1-complete.json)：09 旧候选中的 `home-cases/section.css` 与 `home-cases/responsive.css` 仍有效，只有 `HomeCases.astro` 由 09/r2 替代，因此 R1 候选映射为 31/31，37 个 baseline 路径均与 baseline 一致。补全文件明确是 R1 快照，不是 Terra 修复后的 verify 结果；身份核对不替代完整 verify。

Likely affected area：`src/styles/cases-values.css` 的维护性预算/候选文件身份，属于本次 Git 同步前质量门禁阻断；未自行修复或放宽断言。

Severity：HIGH（完整 verify 未通过，不能宣称候选可同步；format 已通过）。Remaining risks：unit、build 未运行；未访问生产、CMS、数据库或外部写入，未部署、提交或推送。等待 Terra 最小修复后按同一 Task ID 复测。

#### XYY-20261019-10 — Git 同步前完整门禁独立验证（R2）

Task ID：`XYY-20261019-10`；Result：**FAIL**。按 Sol 交接的 Terra 修复 hash `fcf3b9db40a811b768df15f18cae3e2f7b0cb8fb0a73dc8ddba50ae6f24dd7dd`，使用同一 CI/loopback 隔离环境重跑；未修改业务、测试、配置或 Git 状态，R1 证据保持不变。

Expected：当前候选完整 `npm run verify` 与 `npm run format:check` 均 exit `0`，unit 与 build 完成后再交付 Git 同步门禁。

Actual：`npm run verify` exit `1`，Vitest 统计 **144 test files：1 failed、143 passed；1028 passed、1 failed（1029 total）**。唯一失败为 `tests/unit/publication-copy.test.ts > supply-chain whitepapers copy contract > keeps the visible FAQ and JSON-LD on the same CMS-aware FAQ object`：断言仍要求 `<PageFAQ heading="供应链白皮书常见问题" items={faqs} />`，实际 `src/pages/supply-chain-whitepapers.astro` 使用 `<HomeFAQ ... />`。本轮未执行 build；R2 `format:check` 因 verify 失败按失败即回报规则未运行，R1 format:check 已 exit 0。

Reproduction：按 R2 合同环境执行 `npm run verify`，在 Vitest 复现上述断言失败后退出。原始证据见 [`npm-verify-r2.log`](../output/git-sync/xyy-20261019-10/luna/npm-verify-r2.log)、[`npm-verify-r2.exit`](../output/git-sync/xyy-20261019-10/luna/npm-verify-r2.exit)。

Evidence：R2 已通过 capacity check、typecheck（740 files，0 errors、0 warnings、5 hints）、lint、maintainability、assets、cache patch；Vitest 仅上述 1 项失败。Terra 修复说明见 [`cases-values-blank-line-fix.md`](../output/git-sync/xyy-20261019-10/terra/cases-values-blank-line-fix.md)。

Likely affected area：`tests/unit/publication-copy.test.ts` 的旧组件断言与 `src/pages/supply-chain-whitepapers.astro` 当前 HomeFAQ 实现之间的契约不一致；Luna 未自行修改断言或业务实现。

Severity：HIGH（完整 verify 未通过，不能宣称候选可同步）。Remaining risks：build 与 R2 format:check 未运行；未访问生产、CMS、数据库或外部写入，未部署、提交或推送。等待 Sol/Terra 处理后按同一 Task ID复测。

#### XYY-20261019-10 — Git 同步前完整门禁独立验证（R3）

Task ID：`XYY-20261019-10`；Result：**PASS**。R1/R2 失败日志与证据保留；R3 仅包含 Terra 已交接的 `tests/unit/publication-copy.test.ts` 修复（hash `8a91325d00fdd44d9985690de753bae089df26cc97d0eb26fda2214fbd4c2216`）及此前冻结的 31 个候选身份。未修改业务实现、测试、配置或 Git 状态。

Tests performed：

- 指定隔离环境 `DEPLOY_ENVIRONMENT=ci`、Directus/Xiansuo loopback、假 token、`PUBLIC_SITE_URL=http://127.0.0.1:4399`、`ENABLE_DOMAIN_REDIRECTS=false`、Astro 更新检查/遥测关闭、任务目录 `TMPDIR` 下运行 `npm run verify`，exit `0`。capacity check、typecheck（740 files，0 errors、0 warnings、5 hints）、lint、maintainability（904 project files）、assets、cache patch 均通过。
- Vitest：**144 test files passed，1029 tests passed**。无新增 E2E；按交接要求未扩张测试范围。
- `npm run build`：exit `0`；Astro server build 完成，loopback CMS fallback 仅产生预期 `/404.html` 网络失败回退日志。
- `npm run format:check`：exit `0`，所有文件通过 Prettier。

证据：[`npm-verify-r3.log`](../output/git-sync/xyy-20261019-10/luna/npm-verify-r3.log)、[`npm-verify-r3.exit`](../output/git-sync/xyy-20261019-10/luna/npm-verify-r3.exit)、[`npm-format-check-r3.log`](../output/git-sync/xyy-20261019-10/luna/npm-format-check-r3.log)、[`npm-format-check-r3.exit`](../output/git-sync/xyy-20261019-10/luna/npm-format-check-r3.exit)、[`identity-report-r3.json`](../output/git-sync/xyy-20261019-10/luna/identity-report-r3.json)。R3 身份核对为 **32/32 matched**，其中 `cases-values.css` 使用 Terra 修复后 hash，`HomeCases.astro` 使用 09/r2，新增 publication-copy 测试使用 R3 hash。

Regression coverage：完整 typecheck、lint、maintainability、资源/缓存检查、Vitest 全量 144/1029、生产 server build、全量 Prettier；Task02/r2、03/r2、04、05/r3、06、07、08、09/r2 候选与冻结页面/CSS/资源身份均已复核。4321 既有开发进程未被停止或替换。

Remaining risks：验证仅限本地 CI 隔离依赖与构建，未访问真实 CMS、Xiansuo、生产、数据库或外部写入；未部署、提交或推送。工作区仍保留并行 Agent 修改，Git 同步及最终主分支状态由 Sol 负责。

#### XYY-20261019-11 — 共享页脚毛玻璃背景独立验证

Task ID：`XYY-20261019-11`；Risk：LOW；Result：**Luna PASS（页脚 Scope）**。未修改应用实现；仅更新 `tests/e2e/about-cases.spec.ts` 两处过时的 `bg-slate-50` 断言为 `background-color: rgb(248, 250, 252)`，并核对候选 `Footer.astro` / `site-footer.css` SHA-256 与 Terra 交接值一致。

Tests performed：

- Playwright CLI wrapper（`bash /home/yj/.codex/skills/playwright/scripts/playwright_cli.sh`）仅访问既有 `http://127.0.0.1:4321`。中英文首页在 1440/390/360，以及关于页、服务总览页在桌面/390px 手机均存在共享 `footer.site-footer`；实底为 `rgb(248, 250, 252)`，`::before` 为 `blur(18px)`，Chromium 支持时 `::after` 为 `blur(18px) saturate(1.2)`，两伪元素 `pointer-events: none`，内容容器 `z-index: 2`，正文后代无滤镜（仅既有 Logo `IMG` 的 `brightness(0)`），页脚链接/微信按钮存在，`scrollWidth === innerWidth` 且滚动后页脚可达。矩阵证据见 [`home-matrix.log`](../output/playwright/xyy-20261019-11/luna/home-matrix.log) 与 [`about-product-matrix.log`](../output/playwright/xyy-20261019-11/luna/about-product-matrix.log)。
- 交互证据：页脚导航链接 hover/focus 均恢复 underline；Tab 后焦点仍在页脚且 `:focus-visible`；点击“关于我们”到达 `/about`；微信公众号 popover 可打开、可见并由关闭按钮关闭。见 [`interaction.log`](../output/playwright/xyy-20261019-11/luna/interaction.log)。
- 降级证据：注入临时规则禁用 `backdrop-filter` 与前景 `filter` 后，浅色实底、深色标题、390px 无横溢仍保留；CDP `prefers-reduced-transparency: reduce` 下 `::before`/`::after` 均隐藏、实底和文字仍可读、无动画。见 [`degradation.log`](../output/playwright/xyy-20261019-11/luna/degradation.log)。代表中英桌面/手机 top/bottom 截图已实际读图：[`home-zh-1440-top.png`](../output/playwright/xyy-20261019-11/luna/home-zh-1440-top.png)、[`home-zh-1440-bottom.png`](../output/playwright/xyy-20261019-11/luna/home-zh-1440-bottom.png)、[`home-en-390-top.png`](../output/playwright/xyy-20261019-11/luna/home-en-390-top.png)、[`home-en-390-bottom.png`](../output/playwright/xyy-20261019-11/luna/home-en-390-bottom.png)。
- 按合同运行既有第一条定向 E2E：`PLAYWRIGHT_PORT=4321 PLAYWRIGHT_ARTIFACTS_DIR=output/playwright/xyy-20261019-11/luna/about-e2e npx playwright test tests/e2e/about-cases.spec.ts --project=chromium -g 'refactored about, cases, publications and Yundao modules preserve their contracts'`。页脚相关新断言已通过；整条用例在既有白皮书 FAQ 断言 `tests/e2e/about-cases.spec.ts:192` 失败，首个 FAQ 实际初始带 `open=""`，与本页脚候选无关，原始失败证据见 [`error-context.md`](../output/playwright/xyy-20261019-11/luna/about-e2e/test-results/about-cases-refactored-abo-92011-es-preserve-their-contracts-chromium/error-context.md)。按合同未扩大修改该测试或业务实现。
- `npx prettier --check tests/e2e/about-cases.spec.ts` exit `0`；目标 `git diff --check` exit `0`。候选 hash 证据见 [`candidate-hashes.sha256`](../output/playwright/xyy-20261019-11/luna/candidate-hashes.sha256)。未运行 `verify`/`verify:release`、build，未访问远程、CMS、数据库，未提交、推送或部署。

Regression coverage：中英首页 1440/390/360、关于/服务总览桌面与移动共享页脚、背景/滤镜层级、无横溢与底部可达、hover/focus/Tab/真实内部导航、微信 popover、无 backdrop-filter 临时降级、CDP reduced-transparency、候选 hash、格式与 diff；截图为真实当前候选且已读图。

Remaining risks：整条既有 `about-cases` 用例当前仍因白皮书首个 FAQ 默认展开而 exit `1`，属于范围外已有契约/实现不一致，Luna 未修改；验证限本地 loopback Chromium，未覆盖真机、Safari 或线上环境。另一工作树的并行 `run-release-r3.py` 未触碰。

#### XYY-20261019-11 R2 — 页脚补充边界探针

Task ID：`XYY-20261019-11`；Result：**PASS（补证）**。未修改实现；未改写既有 FAQ 失败结论。

- 英文首页 360px 补测通过：页脚宽 `360`、`scrollWidth=360`、底部 `bottom=800.125` 在 `800px` viewport 视口边缘 1px 容差内，`backgroundColor=rgb(248, 250, 252)`，`::before blur(18px)`、`::after blur(18px) saturate(1.2)`、伪元素 pointer-events 均为 `none`。原始 CLI 输出见 [`home-en-360-r2.log`](../output/playwright/xyy-20261019-11/luna/home-en-360-r2.log)。
- 旧 [`degradation.log`](../output/playwright/xyy-20261019-11/luna/degradation.log) 的标题查询与当前 Footer 实际结构不一致；R2 改用真实 `h3` 并直接保存原始 CLI 输出。支持滤镜、临时禁用滤镜、CDP `prefers-reduced-transparency: reduce` 三态均为 `h3Count=3`、`h3Color=rgb(10, 26, 51)`、实底保留、`scrollWidth=390`，无动画；R2 原始证据见 [`degradation-r2.log`](../output/playwright/xyy-20261019-11/luna/degradation-r2.log)。
- `/product` 与 `/en/services` 在 1440/390 均实际滚至共享页脚：服务页使用内层 `#product-video-scroll` 滚动容器（桌面 `scrollTop=8100/8183`，手机 `8531/8909`），文档根滚动值保持 0；页脚底边在视口边缘 1px 容差内，底栏完整位于 viewport 内，四组 `footerBottomInViewport=true`、`bottomBarInViewport=true`。原始 CLI 输出见 [`product-scroll-r2.log`](../output/playwright/xyy-20261019-11/luna/product-scroll-r2.log)。

R2 Remaining risks：同一既有 `about-cases` 用例仍因白皮书 FAQ 默认 `open` 而失败；该失败未修复、未记绿，保持原证据与范围外分类。所有补证仍限本地 `127.0.0.1:4321` Chromium，未运行全量门禁、未访问远程/CMS/数据库、未提交或部署。

#### XYY-20261019-12 — 关于页简介标题对齐独立验证

Task ID：`XYY-20261019-12`；Risk：LOW；Result：**Luna PASS**。未修改应用源码或测试；候选 `AboutHero.astro`、`about-stage.css` hash 与 Terra 交接一致，Task11 的 Footer、footer CSS、`about-cases.spec.ts` 保护 hash 也保持。

Tests performed：

- Playwright CLI 仅访问本地 `http://127.0.0.1:4321`，六组 `/about` 与 `/en/about` 的 1440/390/360 viewport 均通过：简介区 `img=0`、`a=0`，保留 `h2#about-overview-heading` 与原正文；标题/正文左边界差均为 `0px`，无截断，页面与 body `scrollWidth` 分别等于 viewport（1440/390/360）。
- 六组均保留 Header Logo 与 Footer Logo 各 `1` 个；中英文原文、标题/正文颜色及字号均可见，桌面标题为 `12px`、正文 `16px`，移动正文 `15px`，颜色与现有 CSS 计算值一致。原始 CLI 输出见 [`about-overview-matrix.log`](../output/playwright/xyy-20261019-12/luna/about-overview-matrix.log)。
- 代表图已等待 `document.fonts.ready`，滚动简介区至真实 viewport 后截图并读图：[`about-en-1440-final.png`](../output/playwright/xyy-20261019-12/luna/about-en-1440-final.png)、[`about-zh-390-final.png`](../output/playwright/xyy-20261019-12/luna/about-zh-390-final.png)；滚动位置与 rect 原始输出见 [`final-screenshots.log`](../output/playwright/xyy-20261019-12/luna/final-screenshots.log)。旧首屏 hero 图保留，不作为简介区证据。
- `npx prettier --check src/components/about/AboutHero.astro src/styles/about-stage.css` 与目标 `git diff --check` 均 exit `0`；候选/保护 hash 输出见 [`static-checks.log`](../output/playwright/xyy-20261019-12/luna/static-checks.log)。本地 4321 原有进程在验证前已停止，按合同启动同一 `scripts/local-dev.mjs --mode development --port 4321` 隔离预览；未运行 about-cases 综合 E2E、build、fullverify，未访问远程/CMS/数据库，未提交、推送或部署。

Regression coverage：中英文关于页简介区 1440/390/360、图片/首页链接删除、h2/正文对齐、原文与计算字号/颜色、无横溢/截断、Header/Footer Logo 保留、代表 viewport 截图、目标格式/diff 与 Task11 保护 hash。

Remaining risks：验证限本地 loopback Chromium，未覆盖真机、Safari 或线上环境；其他关于页模块、视频/动画与 CMS 来源未扩展验证，按合同排除。

#### XYY-20261019-13 — 行业动态首屏本地图独立验证

Task ID：`XYY-20261019-13`；Risk：LOW；Result：**Luna PASS**。未修改源码或测试；本地图、中文/英文组件 hash 与 Terra 交接一致，Task11/12 四份实现文件及 `about-cases.spec.ts` 保护 hash 保持。

Tests performed：

- Playwright CLI 仅访问本地 `http://127.0.0.1:4321`，中英文 `/news` × 1440/390/360 共 6 组；先等待 `document.fonts.ready`，中文 `img[src="/news-fashion-hero.webp"]` 完成并 `decode()`，英文 CSS 背景用独立本地 `Image.decode()` 验证。每组本地图 HTTP `200`、`image/webp`、`285916` bytes、`2400×1602`，运行时 `images.pexels.com` 请求为 `[]`。原始输出见 [`news-hero-matrix.log`](../output/playwright/xyy-20261019-13/luna/news-hero-matrix.log)。
- 六组均为单一 H1，标题/正文可见，白色标题文字清晰；中文/英文原文与分类链接保持（中文 `/news?cat=...`、英文 `/en/news?category=...`）；页面 `scrollWidth === innerWidth`，首屏 hero 与分类栏尺寸记录见 [`layout-matrix.log`](../output/playwright/xyy-20261019-13/luna/layout-matrix.log)。
- 初始矩阵的桌面 `scrollHeight > clientHeight` 仅来自 h1 行盒与 glyph overhang；`overflow` 实际为 `visible`，基于可见裁切条件的六组复核均 `visuallyClipped=false`，见 [`h1-visibility-r2.log`](../output/playwright/xyy-20261019-13/luna/h1-visibility-r2.log)。
- 代表截图已实际读图：中英文桌面/390 均显示本地服装陈列与绿植背景，主体可辨、标题和正文清晰；见 [`news-zh-1440.png`](../output/playwright/xyy-20261019-13/luna/news-zh-1440.png)、[`news-zh-390.png`](../output/playwright/xyy-20261019-13/luna/news-zh-390.png)、[`news-en-1440.png`](../output/playwright/xyy-20261019-13/luna/news-en-1440.png)、[`news-en-390.png`](../output/playwright/xyy-20261019-13/luna/news-en-390.png)。
- `npx prettier --check` 两个目标组件与 scoped `git diff --check` 均 exit `0`；asset 体积/hash、候选组件 hash 和五份保护 hash 见 [`static-checks.log`](../output/playwright/xyy-20261019-13/luna/static-checks.log)。未运行 about-cases 综合 E2E、build、fullverify，未访问远程、真实 CMS 或数据库，未提交、推送或部署。

Regression coverage：中英文首屏图片 HTTP/解码、CSS 背景与本地 img 两种接入、无 Pexels 运行时请求、标题/正文/单一 H1、分类 href、hero 尺寸、1440/390/360 无横溢与内容可见性、四张当前候选截图、格式/diff、候选与 Task11/12 保护 hash。

Remaining risks：验证限本地 loopback Chromium，未覆盖真机、Safari 或线上 CDN；未对后续文章封面作图片承诺，CMS 数据仍按本地 fallback 展示。未运行范围外综合 E2E 或全量门禁。

### XYY-20261020-05 · Luna 独立验证 · 2026-10-20

- 完整 `verify:release` R3 通过（exit 0）：148 个单测文件 / 1046 测试；E2E 387 通过、17 个既有条件跳过；正式域名合同 6 通过；747 文件类型检查无错误/警告。1689 个候选文件前后哈希一致。loopback 假依赖及 Node 出网 guard 下完成，未访问真实 CMS/线索数据；guard 不代表系统级网络审计。容量基线已复制为 `luna/capacity-baseline.json`。
- 生产 release `20261020T052050Z-c6b7267`：中文首页、英文首页、联系页 × 390/1440，共 6 组合通过并亲看截图；无横溢、可见坏图或旧 IP 引用。线上 DPR2 订单图选择 899px，覆盖需求 571px，通过；主物流图受既有 926px 原图上限约束。
- 同条件实测图片 encoded bytes：手机首屏 276297→191608（-30.65%），纵向滚动后 2821199→560620（-80.13%）；桌面首屏 464423→273360（-41.14%），滚动后 3329265→905112（-72.81%）。所有实际请求图片字节与核验资产一致；手机样本未横滑案例，均未打开二维码，不等同全部引用资源总量。
- 仅运行 1 次上线后 Lighthouse 12.6.1，与 Task02 mobile simulated 4G/CPU4 设置一致。Performance 80→81、SEO 100→100；LCP 4223.481→3596.856ms，TBT 151→129.048ms，CLS 0.000801→0，总传输 593817→404884B；FCP 2630.827→2964.808ms、Speed Index 3189.507→4652.619ms 变慢。属于混合的单次实验室结果，未读取 CrUX/GSC 真实用户指标，不能宣称全面提速或确定因果。
- Root 首次严格 health 断言发生一次失败，原因未捕获；Root 后续公网 5 次及 loopback 3 次均 HTTP 200、双依赖 ok。保留初次失败，Luna 未重复健康探针。浏览器会话、测试服务已关闭；未登录、提交表单或写 CMS。
- 汇总：`luna/final-result.json`；原始门禁/UI/图片/Lighthouse 证据均按该文件索引留存。范围内验收 PASS，保留上述测量与健康事件限制。
#### XYY-20261020-07 — 合作案例与行业动态首屏尺寸独立验证（R1）

Task ID：`XYY-20261020-07`；Result：**FAIL**。

Expected：`/cases`、`/en/cases`、`/news`、`/en/news` 与对应首页在 1440×900、768×1024、390×844、360×640、844×390 的首屏宽高误差不超过 1px，且追加 1440×600 四个目标路由时实际高度为 600px；案例首屏文字和两个 CTA 均应完整位于 hero 内，图片/背景覆盖且无导航遮挡或横溢。

Actual：五种视口的 30 组全路由矩阵中，20 个目标页及对应首页高度均与 `max(viewportHeight, 600)` 相等、宽度全视口、无横溢；图片与文字矩阵通过。追加 1440×600 时 `/en/cases` 的 hero 高度为 600px，但英文案例 `.cases-hero__actions` 实际 `top=560.33`、`bottom=612.33`，两个 CTA 均有 12.33px 超出 hero 底部，未满足完整可见条件。英文案例 H1/副标题/正文均在容器内；案例图片 `2400×1600` 完成并解码，图片展示矩形为 `1440×600`。

Reproduction：启动/复用隔离预览后执行：

```bash
node scripts/local-dev.mjs --mode development --port 4321
PLAYWRIGHT_CLI_SESSION=xyy-20261020-07-luna bash /home/yj/.codex/skills/playwright/scripts/playwright_cli.sh run-code 'async(page)=>{await page.setViewportSize({width:1440,height:600});await page.goto("http://127.0.0.1:4321/en/cases");await page.evaluate(()=>document.fonts.ready);return await page.evaluate(()=>{const h=document.querySelector(".cases-hero"),r=h.getBoundingClientRect();return [...h.querySelectorAll(".cases-hero__actions a")].map(a=>({href:a.getAttribute("href"),bottom:a.getBoundingClientRect().bottom,heroBottom:r.bottom}))})}'
```

Evidence：完整原始 CLI 输出见 [`full-matrix.log`](../output/playwright/xyy-20261020-07/luna/full-matrix.log)（30 rows）、失败边界见 [`fail-en-cases-1440x600.log`](../output/playwright/xyy-20261020-07/luna/fail-en-cases-1440x600.log)；六张已实际读图的代表截图为 [`cases-zh-1440.png`](../output/playwright/xyy-20261020-07/luna/cases-zh-1440.png)、[`cases-zh-390.png`](../output/playwright/xyy-20261020-07/luna/cases-zh-390.png)、[`news-zh-1440.png`](../output/playwright/xyy-20261020-07/luna/news-zh-1440.png)、[`news-zh-390.png`](../output/playwright/xyy-20261020-07/luna/news-zh-390.png)、[`cases-en-390.png`](../output/playwright/xyy-20261020-07/luna/cases-en-390.png)、[`news-en-390.png`](../output/playwright/xyy-20261020-07/luna/news-en-390.png)。候选五文件 hash 与 Terra 交接一致，76 份保护 hash `76/76`，scoped `git diff --check`、Prettier、目标 ESLint 与维护预算均通过，证据在 `output/playwright/xyy-20261020-07/luna/`。

Likely affected area：`src/styles/cases-overview-base.css` 的 `.cases-hero__inner` 桌面上下 `clamp()` 留白，在 600px 最小 hero、英文大字号标题/正文/CTA 组合下使 actions 底边越界；Terra 已按 Sol 调度处理该范围内最小修正，Luna 未修改实现。

Severity：MEDIUM（目标桌面短屏案例首屏 CTA 被 hero 边界裁切，阻断本任务 AC；常规五视口矩阵未复现）。

Remaining risks：R1 仅限本地 loopback Chromium，未访问真实 CMS/生产，未运行 full verify/build，未提交、推送或部署；首页英文 360×640 与 844×390 的既有 eyebrow/header overlap 属首页范围外现象，未改动。待 Terra 同 Task ID 交付新候选后复测受影响案例矩阵与必要截图。

#### XYY-20261020-07 — 合作案例与行业动态首屏尺寸独立验证（R2）

Task ID：`XYY-20261020-07`；Result：**PASS**。

Tests performed：Terra R2 仅更新 `src/styles/cases-overview-base.css` 的 `.cases-hero__inner` 留白（候选 hash `e170ea42261cbe3aa0c51d219e58cfb36f1ab577c3243697c10795f181e4b13b`）后，独立用 Playwright CLI 复测中英文 `/cases`、`/en/cases` 五种视口及 1440×600，共 12 组。每组等待字体和首屏案例图 `decode()`；hero 宽度全视口，高度均与对应首页及 `max(viewportHeight,600)` 相等，`heightDelta=0`；案例标题、正文、两个 CTA 实际边界均在 hero 内，无导航重叠、横溢或 body 横溢。R1 失败的英文 1440×600 CTA 已由 `bottom=612.33` 收敛为 `bottom=570.16`，短桌面完整可见。

- 案例图片 `/cases-collaboration-hero.webp` 在 12 组均 `complete=true`、`naturalWidth=2400`、`naturalHeight=1600`、decode 成功、`object-fit: cover`，展示矩形与 hero 一致。
- 中英文 CTA href 保持：浏览/`Browse cases` 为 `#cases-grid`，第二 CTA 为中文 `/contact`、英文 `/en/contact`；实际点击两语 anchor 后均得到 `location.hash="#cases-grid"`，等待平滑滚动后 `#cases-grid` 位于 viewport（`gridTop=0.47`）。
- 代表截图已实际读图：R2 案例中文桌面/手机、英文手机与英文 1440×600 短桌面见 [`r2-cases-zh-1440.png`](../output/playwright/xyy-20261020-07/luna/r2-cases-zh-1440.png)、[`r2-cases-zh-390.png`](../output/playwright/xyy-20261020-07/luna/r2-cases-zh-390.png)、[`r2-cases-en-390.png`](../output/playwright/xyy-20261020-07/luna/r2-cases-en-390.png)、[`r2-cases-en-1440x600.png`](../output/playwright/xyy-20261020-07/luna/r2-cases-en-1440x600.png)；R1 新闻中英手机/中文桌面截图仍对应未变新闻候选，见同目录 `news-zh-1440.png`、`news-zh-390.png`、`news-en-390.png`。
- R2 候选五文件 hash 与交接值一致（cases base 为 R2 hash，其余四份不变），`protected.json` 76/76，目标 Prettier、英文/中文新闻 ESLint、scoped `git diff --check` 和维护预算均 exit 0。证据索引见 `output/playwright/xyy-20261020-07/luna/`。
- 补充英文新闻 CSS 双层背景证据：`/en/news` 在 1440×900 与 390×844 的 computed background 均指向本地 `/news-fashion-hero.webp`、`background-size: cover, cover`，背景层矩形与 hero 一致；独立 `new Image()` `await decode()` 均成功，`complete=true`、自然尺寸 `2400×1602`。原始输出见 [`news-en-background-decode-r2.log`](../output/playwright/xyy-20261020-07/luna/news-en-background-decode-r2.log)。

Regression coverage：R1 的 30 组全路由矩阵仍保留在 [`full-matrix.log`](../output/playwright/xyy-20261020-07/luna/full-matrix.log)：首页与四个目标页在 1440×900、768×1024、390×844、360×640、844×390 高度一致且无横溢；新闻中文本地图解码、英文 CSS 双层背景尺寸、分类栏紧随 hero、分类 href 与新闻截图均通过。R2 对案例追加 12 组边界、实际 anchor 点击、CTA href、文字/导航遮挡、图片解码、R2 hash 与保护 hash 复核，R1 失败证据保留在 [`fail-en-cases-1440x600.log`](../output/playwright/xyy-20261020-07/luna/fail-en-cases-1440x600.log)。

Remaining risks：验证限本地 loopback Chromium，未覆盖真实设备、Safari/Firefox 或线上 CDN；未访问真实 CMS/生产，未运行 `npm run verify`、build，未提交、推送或部署。首页英文窄短屏 eyebrow/header overlap 是首页既有范围外现象，未修改；Terra R2 之外的并行工作区脏改动均保留。

#### XYY-20261020-09 — 行业动态首屏文案与字号独立验证

Task ID：`XYY-20261020-09`；Result：**PASS**。

Tests performed：

- 复用身份已验证的本地预览 `http://127.0.0.1:4321`（PID 98418），未关闭或替换服务。Playwright CLI 独立验证 `/news`、`/en/news` × 1440×900、768×1024、390×844、360×640、1440×600、360×560，共 12 组；每组等待 `document.fonts.ready` 与首屏图片 decode，不等待懒加载全页图片。
- 12 组均为单一 H1、新文案准确匹配、两个 block span、hero 宽度全视口且高度为 `max(viewportHeight, 600)`；标题/配文实际计算字号满足桌面 `86.4px/24px`、手机 `44px/20px` 下限。眉题、标题、配文真实矩形均在 hero 内，无 header overlap、文字滚动溢出、页面/body 横溢。
- 分类栏 12 组均与 hero 紧接（gap `0px`），中文/英文分类 href 保持；中文首屏图片完成并 decode（`2400×1602`），英文 CSS 背景确认本地 `/news-fashion-hero.webp`，已知路径 `new Image()` `await decode()` 成功。
- CLI role/name 选择器复核中英文 H1 各唯一命中 `1`：中文 `/看见行业变化\s*读懂鞋服仓配/`，英文 `/Industry insights\.\s*Apparel operations\./`，原始输出见 [`h1-role-selector.log`](../output/playwright/xyy-20261020-09/luna/h1-role-selector.log)。
- 四张截图已等待字体与首屏图后拍摄并实际读图：[`news-zh-1440.png`](../output/playwright/xyy-20261020-09/luna/news-zh-1440.png)、[`news-zh-390.png`](../output/playwright/xyy-20261020-09/luna/news-zh-390.png)、[`news-en-1440.png`](../output/playwright/xyy-20261020-09/luna/news-en-1440.png)、[`news-en-390.png`](../output/playwright/xyy-20261020-09/luna/news-en-390.png)。
- 仅同步合同允许的两处旧 H1 测试断言：`tests/e2e/service-pages.spec.ts` 中文正则、`tests/e2e/english-news-fixture.spec.ts` 英文正则；两处相对 `baseline/` 各只有对应一行变化。目标源码与两测试 Prettier、ESLint、scoped `git diff --check` 均 exit `0`；三候选 hash 与 Terra 交接值一致，77/77 保护 hash 通过。

Regression coverage：首屏文案/单一 H1、字体下限、真实边界、导航遮挡、横溢、六视口高度、分类衔接与 href、中文 img 解码、英文 CSS 双层背景与本地图解码、H1 role/name 唯一选择器、四张桌面/手机截图、文章页选择器范围、候选/保护 hash 及格式/Lint/diff。未运行两个完整 CMS fixture 测试、全量 E2E、`npm run verify`、typecheck 或 build。

Remaining risks：验证限本地 loopback Chromium，未覆盖真实设备、Safari/Firefox 或生产环境；未访问真实 CMS、未提交、推送或部署。中文未知文章 slug 在本地 fallback 下重定向回 `/news`，英文未知文章页为 404；文章组件源码不包含新的 `news-hero__title/description` 选择器，范围验证受本地无 CMS 文章数据限制。

#### XYY-20261020-10 — 白皮书首屏尺寸与图片

Task ID：`XYY-20261020-10`；Result：**PASS**。

Tests performed：

- 仅访问本地 `http://127.0.0.1:4321`（PID 98418 保持运行），Playwright CLI Chromium 独立验证 `/supply-chain-whitepapers/`、`/en/supply-chain-whitepapers` × 1440×900、768×1024、390×844、360×640、1440×600、360×560，共 12 组；每组等待 `document.fonts.ready` 和首屏图 `decode()`。Hero 高度均为 `max(innerHeight, 600)`，并与对应 `/`、`/en/` 首页 `.s-hero` 高度一致。按 `document.documentElement.clientWidth` 核对浏览器滚动条占位后的实际内容宽度，12 组 hero/home 宽度与 `scrollWidth` 均一致且无横溢；原始输出见 [`matrix.log`](../output/playwright/xyy-20261020-10/luna/matrix.log)。
- 眉题、H1、配文和全部 CTA 以文本 Range 实际边界检查，均在 header 底部以下及 hero 底部以内；两语每页业务 `main h1` 唯一，原文案及 3 个 CTA 的 href/target/rel 与 [`baseline/browser-content.json`](../output/playwright/xyy-20261020-10/baseline/browser-content.json) 保持。点击中文“浏览全部资料”和英文“Browse all issues”均实际得到 `#issues`，目录区可见。
- 两语均请求本地 `/whitepapers-research-hero.webp`，观察到 HTTP 200、`image/webp`，自然尺寸 `2400×1589`，computed `object-fit: cover`，运行时外站请求为空；静态候选 5 项与 Terra hash 一致，89 份保护 hash 无差异，见 [`static-checks.log`](../output/playwright/xyy-20261020-10/luna/static-checks.log)。
- 英文 360×560 仅做 CSS 变量布局模拟：将 `--language-suggestion-visible-height` 临时设为 `48px` 后，全部文字和 CTA 仍在 hero 内；未触发真实语言建议条交互，原始结果与说明见 [`matrix.log`](../output/playwright/xyy-20261020-10/luna/matrix.log)。中英文 1440/390 四张截图已等待字体和图片解码后拍摄并实际读图：[`zh-1440.png`](../output/playwright/xyy-20261020-10/luna/zh-1440.png)、[`zh-390.png`](../output/playwright/xyy-20261020-10/luna/zh-390.png)、[`en-1440.png`](../output/playwright/xyy-20261020-10/luna/en-1440.png)、[`en-390.png`](../output/playwright/xyy-20261020-10/luna/en-390.png)。截图 CLI 原始输出见 [`screenshots.log`](../output/playwright/xyy-20261020-10/luna/screenshots.log)。
- 首次矩阵脚本因辅助函数错误传参而失败，已保留 [`matrix-attempt-error.log`](../output/playwright/xyy-20261020-10/luna/matrix-attempt-error.log)；随后修正为在浏览器回调内部定义 Range 辅助函数并完成上述完整矩阵。该事件是测试脚本问题，不是应用失败。

Regression coverage：两语六视口首屏高度/实际内容宽度、首页几何对比、Range 级文字可见性、header 遮挡、单一业务 H1、原文案、阅读/PDF/目录 CTA 属性与实际 hash 点击、本地图 HTTP/解码/尺寸/cover、外站图片请求、CSS 变量短屏布局模拟、四张桌面/移动截图、5 项候选 hash 与 89 项保护 hash。

Remaining risks：验证限本地 Chromium，未覆盖真机、Safari/Firefox、线上 CDN 或真实 CMS；未运行全量 E2E、build、`npm run verify`，未提交、推送或部署。截图和矩阵中的 15px 差异来自 Chromium 标准垂直滚动条，已按 `clientWidth` 与 `scrollWidth` 判定实际内容全宽，无横溢。

#### XYY-20261020-10 R2 — 按合作案例统一字号

Task ID：`XYY-20261020-10`；Result：**PASS**。

Tests performed：

- 仅访问本地 `http://127.0.0.1:4321`（PID 98418 保持运行），Playwright CLI Chromium 等待字体和对应 Hero 图片 `decode()` 后，定向比较中英文白皮书与对应 cases 在 1440×900、768×1024、390×844、360×560 共 16 个页面样本的五级字体。眉题、H1、副标题、正文的 computed `fontSize` 与 cases 逐项相等；CTA 全部 computed `fontSize` 独立补采为 `14.4px`（见 [`cta-fonts.log`](../output/playwright/xyy-20261020-10/r2/luna/cta-fonts.log)）。白皮书另测 1440×600，两语均通过。
- 所有文字以 element 与真实 Range 边界检查，全部 CTA 逐个检查 element/Range，均位于 Hero 内并避开 header；各目标 Hero 高度为 `max(innerHeight,600)`，按 `document.documentElement.clientWidth` 与 `scrollWidth` 判定无横溢。原始矩阵见 [`matrix.log`](../output/playwright/xyy-20261020-10/r2/luna/matrix.log)。
- 白皮书原文案和 3 个 CTA 的 href/target/rel 与 [`baseline/browser-content.json`](../output/playwright/xyy-20261020-10/baseline/browser-content.json) 保持；R2 三份候选 hash 与交接值一致，91 份保护 hash 无差异，见 [`static-checks.log`](../output/playwright/xyy-20261020-10/r2/luna/static-checks.log)。
- 英文 360×560 临时设置 `--language-suggestion-visible-height: 48px` 后，所有文字和 CTA 的 element/Range 仍在 600px Hero 内且无横溢；变量已移除，记录明确为 CSS 变量布局模拟，未触发真实建议条，见 [`css-variable.log`](../output/playwright/xyy-20261020-10/r2/luna/css-variable.log)。
- 四张最终截图均在等待字体和 Hero 图片解码后拍摄并实际读图：[`zh-1440.png`](../output/playwright/xyy-20261020-10/r2/luna/zh-1440.png)、[`zh-390.png`](../output/playwright/xyy-20261020-10/r2/luna/zh-390.png)、[`en-1440.png`](../output/playwright/xyy-20261020-10/r2/luna/en-1440.png)、[`en-390.png`](../output/playwright/xyy-20261020-10/r2/luna/en-390.png)；截图原始 CLI 输出见 [`screenshots.log`](../output/playwright/xyy-20261020-10/r2/luna/screenshots.log)。
- 三次 CLI 辅助脚本语法/作用域错误均保留在 [`matrix-attempt-error.log`](../output/playwright/xyy-20261020-10/r2/luna/matrix-attempt-error.log)、[`css-variable-attempt-error.log`](../output/playwright/xyy-20261020-10/r2/luna/css-variable-attempt-error.log)、[`cta-fonts-attempt-error.log`](../output/playwright/xyy-20261020-10/r2/luna/cta-fonts-attempt-error.log)；修正后的实际矩阵、变量模拟和 CTA 字号证据均通过，不是应用失败。

Regression coverage：R2 两语白皮书/cases 四视口五级字号对比、白皮书 1440×600 短屏、文字与全部 CTA 的 element/Range 边界、header 避让、Hero 高度、clientWidth/scrollWidth 无横溢、原文案/href 属性、CTA `14.4px`、英文 48px 变量模拟、R2 候选与 91 项保护 hash、四张最终截图。前轮已验证且本轮未改的本地图 HTTP/解码/锚点行为未重复执行。

Remaining risks：验证限本地 Chromium，未覆盖真机、Safari/Firefox、线上 CDN 或真实 CMS；未运行全量 E2E、单测、build、`npm run verify`，未提交、推送或部署。截图中的 15px 差异来自 Chromium 标准垂直滚动条，矩阵按 `clientWidth` 与 `scrollWidth` 判定实际内容宽度。

#### XYY-20261020-11 — 用户撤回后的基线恢复独立核验

Task ID：`XYY-20261020-11`；Result：**PASS（恢复核验）**。

Tests performed：用户撤回白皮书出版概况重设计后，Luna 仅做有限本地恢复核验。当前 `src/pages/supply-chain-whitepapers.astro` 与 `output/playwright/xyy-20261020-11/baseline/supply-chain-whitepapers.astro` 字节一致，SHA-256 均为 `a161f550630f434d36218c7d78d78576cc951b3c4e6dc36c548034f9aaab9af6`。新组件 `src/components/publications/PublicationsOverview.astro` 与 `src/styles/publications-overview.css` 均不存在；`protected.json` 的 94 项 hash 全部一致。原始结果见 [`withdrawal-static.log`](../output/playwright/xyy-20261020-11/luna/withdrawal-static.log)。

- 保持运行的本地服务 `http://127.0.0.1:4321/supply-chain-whitepapers/` 返回 HTTP 200；页面恢复原 `aria-label="森林期刊出版概况"`，四项原值/标签 `14`、`2022`、`150+`、`已出版期数`、`创刊年份`、`服务品牌`、`更新安排` 均存在。
- 页面不含撤回设计的“白皮书概览”、`PUBLICATION OVERVIEW` 或 `publications-overview` 标记。原始 curl/文本结果见 [`withdrawal-page.log`](../output/playwright/xyy-20261020-11/luna/withdrawal-page.log)。
- 原重设计期间已产生的矩阵/截图证据保留在本任务 Luna 目录，但不作为本次恢复核验的通过依据；按用户要求未继续四视口验收、截图读图或全量测试。

Regression coverage：目标页面回到 baseline 字节、撤回组件/CSS 不存在、94 项保护 hash、中文页 HTTP 200、原概况 section、四项原数据可见及新标记缺失。

Remaining risks：本次仅验证本地恢复状态，未运行浏览器矩阵、截图、全量测试、build 或 `npm run verify`；未访问远程/CMS/数据库，未提交、推送或部署。

#### XYY-20261020-13 — 提交前完整门禁与候选身份核验

Task ID：`XYY-20261020-13`；Result：**PASS（verify/format gate）**，保留一个提交前 E2E 契约风险。

Tests performed：

- 候选清单 99 路在本次 LUNA 日志追加前全部与 `baseline.json` SHA-256 一致；报告 `docs/reports/2026-10-20-contact-form-diagnosis.html` 也精确匹配基线。证据见 [`candidate-hashes.log`](../output/git-sync/xyy-20261020-13/luna/candidate-hashes.log) 与 [`candidate-hashes-final.log`](../output/git-sync/xyy-20261020-13/luna/candidate-hashes-final.log)。
- 按 CI 隔离环境执行 `npm run verify`，exit 0：146 个 Vitest 文件、1036 个测试通过，typecheck、lint、维护性、资源/缓存检查及 build 均完成。`verify.log` 中的 `Terminated` 来自 `tests/unit/maintenance-capacity.test.ts:54-75` 的故意 SIGTERM 子进程负例；Vitest 汇总完成，父 gate 继续 build 并记录 exit 0，结束后无残留 verify/vitest 进程。原始输出见 [`verify.log`](../output/git-sync/xyy-20261020-13/luna/verify.log)。
- 同一 CI 环境执行 `npm run format:check`，exit 0，所有文件通过 Prettier。原始输出见 [`format-check.log`](../output/git-sync/xyy-20261020-13/luna/format-check.log)。

Regression coverage：候选 99 路身份与报告副本、完整本地 verify（类型、Lint、维护预算、资源/缓存、146/1036 单测与 build）、全仓格式检查；未访问真实 CMS、数据库、线索接口或生产环境，未改实现/测试、未部署。

Remaining risks：`tests/e2e/about-cases.spec.ts:188-195` 仍断言白皮书 FAQ 初始关闭，而当前已验收 HomeFAQ 行为为默认展开；所需三行默认展开/答案可见/收起同步 hunk 尚未在候选中。该风险不在 `npm run verify` 覆盖内，Terra 完成最小测试修正后需先独立运行该 E2E，再重新执行提交前 verify；本次不将候选宣称为最终可提交状态。

#### XYY-20261020-13 R2 — FAQ 补丁独立复测

Task ID：`XYY-20261020-13`；Result：**FAIL**。

Expected：补丁后的 `npm run verify`、`npm run format:check` 与定向 `about-cases.spec.ts` Chromium 用例均 exit 0，且维护性预算不超过 220 行。

Actual：按合同 CI 隔离环境运行 `npm run verify` exit 1；`typecheck` 完成并报告 0 errors、0 warnings、5 hints，但 `scripts/check-maintainability.mjs` 在进入单测/build 前报告 `tests/e2e/about-cases.spec.ts: 223 lines exceeds 220`。`npm run format:check` exit 0。隔离端口 4399 上运行 `npx playwright test tests/e2e/about-cases.spec.ts --project=chromium` exit 0，1/1 通过，实际覆盖 FAQ 默认展开、点击收起、再次点击展开。

证据：[`verify.log`](../output/git-sync/xyy-20261020-13/luna/r2/verify.log)、[`format-check.log`](../output/git-sync/xyy-20261020-13/luna/r2/format-check.log)、[`about-cases.log`](../output/git-sync/xyy-20261020-13/luna/r2/about-cases.log)、[`candidate-hashes-before-luna.log`](../output/git-sync/xyy-20261020-13/luna/r2/candidate-hashes-before-luna.log)、[`final-assessment.log`](../output/git-sync/xyy-20261020-13/luna/r2/final-assessment.log)。R2 候选在本日志追加前 99/99 路 hash 匹配，冻结测试文件 SHA 为 `fdb4889fc063e670e4b9da1f77133e20e1af465759a35dc4a2d2b2a25787b23f`。

Likely affected area：`tests/e2e/about-cases.spec.ts` 的维护性行数预算；FAQ 运行时行为本次定向 E2E 已通过。Severity：MEDIUM，提交前门禁被阻断。

Regression coverage：FAQ 默认展开/收起/再次展开定向回归、格式检查、候选与冻结测试 hash；未宣称 verify 的单测、资源检查或 build 通过，因为 verify 在维护性阶段提前退出。

Remaining risks：需在 Terra 取得最小范围修正后，沿用本 Task ID 重新执行 verify；本次未修改实现或测试。验证仅限本地 Chromium 与 loopback CI 隔离服务，未访问真实 CMS、数据库、线索接口或生产环境；4399 服务已退出，现有 4321/PID98418 保持运行。

#### XYY-20261020-13 R3 — FAQ 补丁维护预算复测

Task ID：`XYY-20261020-13`；Result：**PASS**。

Tests performed：

- 独立比较 Terra 提供的 R2 快照 [`about-cases.r2.spec.ts`](../output/git-sync/xyy-20261020-13/terra/r3/about-cases.r2.spec.ts) 与当前 `tests/e2e/about-cases.spec.ts`：检查器行数由 223 降至 220，非空行序列逐字节一致，仅删除三个空行；FAQ 默认展开、答案可见、收起与再次展开断言均保持。当前测试 SHA 为 `b34eec14e13443a607a08275a7798c004a420335fc33f832855e981b8d9a0c98`。
- 按合同 CI 隔离环境重新运行 `npm run verify`，exit 0：typecheck 745 文件、0 errors/0 warnings/5 hints；维护性预算 910 文件通过；146 个测试文件、1036 个测试全部通过；资源/缓存检查与 Astro server build 完成。输出中的 `Terminated` 是既有维护测试故意触发的子进程信号，父 gate 已成功完成。
- 同一环境运行 `npm run format:check`，exit 0，全部文件通过 Prettier。
- R3 未重复浏览器：R2 定向 Chromium 已 1/1 通过并覆盖 FAQ 默认展开、点击收起、再次展开；R3 仅删除空行且非空源代码逐字节一致，因此按派发要求复用该行为证据，依据见 [`e2e-reuse.log`](../output/git-sync/xyy-20261020-13/luna/r3/e2e-reuse.log)。

Regression coverage：R2→R3 测试源非空内容等值、维护性预算、类型检查、Lint、资源/缓存检查、146/1036 单测、server build、格式检查；R2 已通过的 FAQ Chromium 行为证据复用。候选清单中全部非角色日志业务路径 hash 保持；`docs/LUNA.md` 与 `docs/TERRA.md` 的追加属于角色日志变化，见 [`candidate-hashes.log`](../output/git-sync/xyy-20261020-13/luna/r3/candidate-hashes.log)。

Remaining risks：浏览器行为本轮未重新执行，仅因 R3 变更经证据确认只删空行；验证仍限本地 CI loopback，未覆盖真实 CMS、数据库、生产环境、其他浏览器或设备，未提交、推送或部署。现有 4321/PID98418 预览保持运行。

证据：[`source-delta.log`](../output/git-sync/xyy-20261020-13/luna/r3/source-delta.log)、[`verify.log`](../output/git-sync/xyy-20261020-13/luna/r3/verify.log)、[`format-check.log`](../output/git-sync/xyy-20261020-13/luna/r3/format-check.log)、[`final-assessment.log`](../output/git-sync/xyy-20261020-13/luna/r3/final-assessment.log)。

#### XYY-20261020-14 — 原生发布候选独立门禁

Task ID：`XYY-20261020-14`；Risk：HIGH；Result：**PASS（R2 有效）**。

Tests performed：

- 在候选 `/home/yj/data/xyy-native-update-20261020-14` 的正确工作目录内执行完整 `npm run verify:release`，实际 exit `0`。Vitest 为 **148 个文件 / 1046 tests passed**；Chromium 桌面与手机 E2E 为 **387 passed / 17 existing conditional skipped**；formal contract 为 **6 passed**；最终 Astro server build 完成。`verify-release.exit` 与 `capacity-preflight.exit` 均为 `0`，容量 wrapper 峰值为 `1,452,711,936` bytes、`13,122` inodes。证据：[`verify-release.log`](../output/release/xyy-20261020-14/luna/verify-release.log)、[`capacity-baseline.json`](../output/release/xyy-20261020-14/luna/capacity-baseline.json)。
- Node egress guard 只允许 loopback；本次记录 584 个 guard 安装事件、0 个 blocked 事件，未访问旧站、真实 CMS、数据库或外部依赖。构建与测试的 Directus/Xiansuo 均指向 loopback mock。环境和依赖解析见 [`environment.txt`](../output/release/xyy-20261020-14/luna/environment.txt)：`http-cache-semantics` 解析至候选 `scripts/vendor`，lock SHA 保持 `d5e8013d…0d77ec`。
- 冻结 tracked manifest SHA `55cc8b713df2186f95fe73b84c2d2afd8f3198566b321a2599cbc5ebf4feb3d7`；source-before/after 均为 1702/1702，前后 mismatch `0`。证据：[`source-before.json`](../output/release/xyy-20261020-14/luna/source-before.json)、[`source-after.json`](../output/release/xyy-20261020-14/luna/source-after.json)。Sol 随后仅创建 merge metadata commit `c5ca1e4f7c8ada095c32acfeefb3a42609591c91`，parents 为 `c6b7267dc3cc7a5fd2082a09db7c403879987681` 与 `f9bcf4675b07e1639af888f54c093216ceeb8c17`。
- 依据本次 14 路径增量做独立页面验收：桌面 `1440×900` 与手机 `390×844` 各 **14/14 HTTP 200**，每页单一 H1、无横向溢出、无 console/page/bad-response 错误；`product-zh` 与 `services-en` 各记录一次页面切换视频源的既有 `ERR_ABORTED`，没有 HTTP 失败。矩阵和 28 张截图见 [`matrix-summary.json`](../output/playwright/xyy-20261020-14/matrix-summary.json)。矩阵 server/browser 已清理，4399/4401/4402 无监听；4321/PID 98418 保持。
- Terra 三脚本仅做本地静态/输入核验：`py_compile` exit `0`，`build-package.py --check-inputs` 返回 `INPUTS_VALID`；未调用 upload/deploy。最终 SHA 分别为 `build-package.py=e6ee948d557db0b96c486707c1b425891acc44796531205771cdabbc11efa475`、`upload.py=d4524ef2970f54e674e6f03c33d16198f13700f34cd9a37a96c20757f6cdaea3`、`ops/deploy.py=8f0896486ace52ffb78fcab3e5e32af54e2abefaff3a04be64c83a328be80a6c`。静态检查未发现 `healthz`、HTTP POST 或 Nginx mutation；deploy probe 为 GET。证据：[`terra-script-static-check.json`](../output/release/xyy-20261020-14/luna/terra-script-static-check.json)。

Regression coverage：完整 typecheck、lint、maintainability、assets/cache checks、Vitest 148/1046、Chromium E2E 桌面/手机、formal contract、最终 build、loopback CMS fallback、Node egress guard、容量 preflight、冻结 source hash 前后核对，以及 14 路径桌面/手机页面矩阵。没有重复访问生产或真实表单。

Remaining risks：R1 runner 曾漏设候选 cwd，实际 `/proc/157301/cwd` 为主工作区 `/home/yj/data/website`，该轮 exit `130` 已保留并明确作废；R2 在候选 cwd 内的 exit `0` 才是本次 PASS 依据，见 [`verify-release-r1-environment-error.log`](../output/release/xyy-20261020-14/luna/verify-release-r1-environment-error.log)。Luna 未执行 production build、部署或上线后浏览器检查，Sol/Nova 门禁仍适用；未执行真实 CMS/数据库、`/healthz`、真实 POST、外部依赖或生产写入；浏览器为 Chromium 桌面/手机模拟，未覆盖真机、Safari/Firefox。GitHub `f9bcf467` CI 的 Lighthouse median artifact ENOENT 属独立 CI 报告，不改变本地候选门禁结论。

最终结构化结果：[`final-result.json`](../output/release/xyy-20261020-14/luna/final-result.json)。

#### XYY-20261020-14 R-live — 上线后只读浏览器验收

Task ID：`XYY-20261020-14`；Result：**PASS**。

Tests performed：

- 对已部署 `https://56xyy.com` 的 `/`、`/about`、`/cases`、`/en/cases`、`/news`、`/en/news`、`/supply-chain-whitepapers/`、`/en/supply-chain-whitepapers` 做 Chromium 只读检查；桌面 `1440×900` 与手机 `390×844` 共 **16/16 组通过**。每组 HTTP `200`、单一 H1、无横向溢出、首屏可见 Hero 图片在 5 秒有界解码检查内完成且 `naturalWidth>0`、可见控件数大于 0；无 console/page error、HTTP 失败或坏响应。
- 浏览器 `page.route('**/*')` 实际拦截规则仅允许 `56xyy.com` 的 GET 以及 `data:`/`blob:` 资源，拒绝非 GET、`/healthz` 和外部/旧地址；本次请求无被拦截项，未发起禁止请求。未登录 `GET /admin/` 两视口均 HTTP `200`，未登录、未提交表单。
- `GET /version` 两视口均 HTTP `200`，精确匹配 `gitSha=c5ca1e4f7c8ada095c32acfeefb3a42609591c91`、`gitShortSha=c5ca1e4`、`releaseId=20261020T083310Z-c5ca1e4`、`environment=production`。
- 重点桌面/手机 news 与 whitepaper 截图已实际读图；全部 16 张截图、原始 CLI 输出和有限解码脚本见 [`live/`](../output/playwright/xyy-20261020-14/live/)、[`desktop-r3-matrix.raw`](../output/playwright/xyy-20261020-14/live/desktop-r3-matrix.raw)、[`mobile-r3-matrix.raw`](../output/playwright/xyy-20261020-14/live/mobile-r3-matrix.raw)。结构化结果见 [`live-result.json`](../output/release/xyy-20261020-14/luna/live-result.json)。
- 结束后仅清理本任务的 desktop/mobile 浏览器会话；确认 4321/PID 98418 仍监听，未触碰主预览。

Regression coverage：8 个指定中英文入口的桌面/手机首屏、HTTP/H1/布局宽度、Hero 图片解码、可见控件、错误响应与页面错误、同源 GET 策略、production `/version` 身份和未登录 `/admin/` 可达性；未重复完整 E2E 或扩展矩阵。

Remaining risks：验证限 Chromium 桌面/手机模拟，未覆盖真机、Safari/Firefox；按上线后只读边界未执行登录、POST、`/healthz`、CMS/数据库或外部地址请求。路由拦截规则实际启用且本次零拦截，禁止请求行为未通过人为发起来测试。

#### XYY-20261020-15 — 英文品牌搜索关联独立验证

Task ID：`XYY-20261020-15`；Result：**PASS**。

Tests performed：

- `npx vitest run tests/unit/brand-identity.test.ts tests/unit/english-about-ui.test.ts` exit `0`：2 files、4 tests passed。
- `PLAYWRIGHT_PORT=4321 PLAYWRIGHT_ARTIFACTS_DIR=output/seo/xyy-20261020-15/luna/home-product-e2e npx playwright test tests/e2e/home-product.spec.ts --project=chromium` exit `0`：5/5 passed，覆盖既有首页品牌文案回归。
- `PLAYWRIGHT_PORT=4321 PLAYWRIGHT_ARTIFACTS_DIR=output/seo/xyy-20261020-15/luna/brand-e2e-r3 npx playwright test tests/e2e/brand-identity.spec.ts --project=chromium --workers=1` exit `0`：12/12 passed。四页 `/`、`/en`、`/about`、`/en/about` 均覆盖 `1440×900`、`390×844`、`360×800`。
- `npm run typecheck` exit `0`：747 files，0 errors、0 warnings、5 hints；相关 11 文件 ESLint exit `0`、Prettier check exit `0`、`npm run check:maintainability` exit `0`（912 files）、scoped `git diff --check` exit `0`。
- Sol `frozen-candidate.json` 的 10 个冻结源/测试文件哈希全部匹配（hash check exit `0`）。Luna 新增 [`brand-identity.spec.ts`](../tests/e2e/brand-identity.spec.ts) SHA-256：`e6bc3ef193710e27fa47215db5711bbaeebd20458f1726d41f5023f7a4b95fa9`。
- Playwright CLI 独立访问 4321 主预览并记录中文首页桌面、中文关于页手机的真实 title/brand/overview/canonical 与宽度；原始结果见 [`browser-evidence.md`](../output/seo/xyy-20261020-15/luna/browser-evidence.md) 及 [`cli/`](../output/seo/xyy-20261020-15/luna/cli/)。重点截图为 [`cli-home-zh-1440.png`](../output/seo/xyy-20261020-15/luna/cli-home-zh-1440.png)、[`cli-about-zh-390.png`](../output/seo/xyy-20261020-15/luna/cli-about-zh-390.png)、[`home-zh-brand.png`](../output/seo/xyy-20261020-15/luna/home-zh-brand.png)、[`about-zh-overview.png`](../output/seo/xyy-20261020-15/luna/about-zh-overview.png)；四页三视口完整截图在同一 Luna 目录。

Regression coverage：真实 DOM 品牌可见性与中英文 UI、标题/语言、四页唯一 Organization、统一 `/#organization` 与根 URL、中文法定名称、真实中英 aliases/logo、无 `sameAs`、根页唯一 WebSite 与英文 aliases、canonical、双向 hreflang、桌面/手机文字滚动后无遮挡和 `scrollWidth === clientWidth`；相关单测、首页产品 E2E、类型、Lint、格式、维护预算和冻结候选哈希均已复核。未访问真实 CMS、数据库、生产或外部依赖。

Remaining risks：验证限本地 Chromium 与 4321 loopback 主预览，未覆盖真机、Safari/Firefox；按本轮合同未运行 full `npm run verify`、build 或 `verify:release`，未提交、推送、部署或执行 CMS/数据库/外部写入。主预览 PID 98418 保持运行。实现文件未由 Luna 修改；本任务仅新增 `tests/e2e/brand-identity.spec.ts`、Luna 日志和 `output/seo/xyy-20261020-15/luna/` 证据。

#### XYY-20261020-15 R2 — 双 project 截图隔离独立复测

Task ID：`XYY-20261020-15`；Result：**PASS**。

Tests performed：

- 沿用可信 `http://127.0.0.1:4321/` 主预览（PID `98418`），未停止或替换服务。测试文件 SHA-256 为 `3b4c7423f3643bf0011a8a8c6b34a104f2dfd599a6c9dcc07a10d93039935f34`。
- 按合同执行 `PLAYWRIGHT_PORT=4321 PLAYWRIGHT_ARTIFACTS_DIR=output/seo/xyy-20261020-15/luna/brand-e2e-r2-dual npx playwright test tests/e2e/brand-identity.spec.ts --workers=2`，exit `0`；默认 Chromium 12/12、mobile 12/12，共 24/24 passed。
- R2 截图隔离核对 exit `0`：共 28 PNG；Chromium 14、mobile 14；每 project 各 12 张常规截图及 `home-zh-brand.png`、`about-zh-overview.png` 两张额外截图；所有完整路径唯一。两 project 14 个 basename 的重合是预期的，实际目录路径分别含 `-chromium` / `-mobile`，无覆盖。
- Sol 冻结的 10 个文件 SHA-256 复核 exit `0`，全部保持匹配。R2 期间未修改源码或测试。

Regression coverage：复测完整双 project 的四页品牌身份 E2E、三种视口、标题/语言、Organization 与 WebSite JSON-LD、canonical/hreflang、品牌可见性和无横溢/遮挡；重点截图路径隔离问题已被 `testInfo.outputPath` 修正并实证通过。

Remaining risks：本轮仅复测双 project E2E 与截图/冻结哈希，不重复 full verify、build 或无关检查；验证仍限本地 Chromium/mobile 模拟，未覆盖真机、Safari/Firefox、真实 CMS、数据库、生产或外部写入，未提交、推送或部署。证据见 [`r2-dual-evidence.md`](../output/seo/xyy-20261020-15/luna/r2-dual-evidence.md) 与 [`png-paths.txt`](../output/seo/xyy-20261020-15/luna/brand-e2e-r2-dual/png-paths.txt)。

#### XYY-20261020-16 — Lighthouse CI 容量基线路径独立验证

Task ID：`XYY-20261020-16`；Result：**PASS**。

Tests performed：

- 在候选 `/home/yj/data/xyy-ci-fix-20261020-16` 中显式 `cd` 并断言 `pwd`，4400/4401 启动前无监听。Luna 仅改进 [`tests/unit/lighthouse-config.test.ts`](../../xyy-ci-fix-20261020-16/tests/unit/lighthouse-config.test.ts) 的测试约束：按 named step 提取实际 workflow 文本，精确断言 Lighthouse step 的外部 `CAPACITY_BASELINE_FILE`、专用 `TMPDIR`、Chrome 环境、唯一 `npm run test:lhci:all`，并分别核对 desktop/mobile artifact glob；未新增依赖。
- 定向回归 exit `0`：3 files、26 tests。容量包裹的最终 `npm run verify` exit `0`：typecheck 745 files、0 errors/0 warnings/5 hints；Vitest 146 files/1042 tests；维护性、assets/cache 与 build 全部通过。基线由本次 `capacity-baseline.mjs` 真实生成至证据目录，测量时未设置 `CAPACITY_BASELINE_FILE`；候选默认 `output/capacity-baseline.json` 保持不存在。
- 真实 `npm run test:lhci:all` exit `0`，loopback `127.0.0.1:4400` 完成 desktop/mobile 各 8 路径×3 次，共 **48 LHR**；两端 summary 均 `routeCount=8`、`runCount=3`、`aggregation=median`，report glob `output/lighthouse/*/desktop/` 与 `.../mobile/` 均各匹配 24 份 JSON/HTML。`run.json` 为 `failure=null`、`workspaceRemoved=true`、`cleanupFailures=[]`，临时 workspace 无残留。
- 独立 boundary probe 实际拒绝 baseline 目录与符号链接，且 workspace 根为空；非法 JSON 经真实 `check-capacity.mjs` exit `1`。冻结清单 1700 tracked files 前后 mismatch `0`；7 个候选文件最终 SHA 与证据已记录。
- LHR 中所有 network-request 主机仅 `127.0.0.1`，runtime error/HTTP error 均为 0。父 Node egress guard 记录并阻断 1 次非关键 `telemetry.astro.build` TLS 尝试；runner 的 `isolatedEnvironment` 明确不传递 `NODE_OPTIONS`，因此 LH 子进程 guard 不宣称为全链覆盖。未访问真实 CMS、数据库、生产或外部写入。

Regression coverage：容量基线默认/相对路径/外部绝对路径、缺失/空值、环境隔离、失败传播、workspace 清理、`.env`/dist/cache/外部 symlink 隔离；workflow named step 的实际 env/命令/artifact glob；完整 verify；真实 48 份 Lighthouse 报告、8 路由、桌面/手机中位数汇总与 loopback 网络主机核对。

Remaining risks：GitHub Actions workflow 未推送或真实运行，本轮证据为本地 workflow 合同解析与 loopback 执行；LHCI observe 模式有已记录性能告警（所有页面 SEO 0.69，mobile about 还有 performance/LCP），未改阈值；验证限指定 Chromium/Lighthouse 版本，未覆盖真机、Safari/Firefox、真实 CMS/数据库或生产环境。Terra 实施前 5 个失败仅有 implementation.md 摘要，没有独立原始日志。

结构化结果：[`final-result.json`](../output/ci-lighthouse/xyy-20261020-16/luna/final-result.json)。

#### XYY-20261020-17 — Git 同步候选隔离门禁独立验证

Task ID：`XYY-20261020-17`；Result：**PASS**。

Tests performed：

- 候选 `/home/yj/data/xyy-git-sync-20261020-17` 基于 `f9bcf4675b07e1639af888f54c093216ceeb8c17`。R1 因候选 `node_modules` 共享符号链接使 `http-cache-semantics` 解析至主工作区 vendor，`npm run verify` exit `1`（`runtime_does_not_resolve_local_patch`）；`npm run format:check` exit `0`。按 Sol 授权仅在候选复制依赖目录，R2 运行时解析已指向候选 `scripts/vendor`，未改主仓库依赖或业务/测试代码。
- R2 完整 Vitest 为 147 files、1043 tests 中 144 files/1040 passed，3 个既有 5 秒超时：`cms-initial-case-content`、`cms-initialization-acceptance-cli`、`local-dev-port`。三文件随后用单 worker 定向复测 30/30 passed，且 R3 maxWorkers=4 的完整 1043 tests 通过；这些结果与并行资源压力相容，但未证明唯一因果。R2 原始失败日志保留。
- R3 在 loopback 假 Directus/Xiansuo、清洁环境并设置 `VITEST_MAX_WORKERS=4` 下重新执行容量包装的原始 `npm run verify`，exit `0`：typecheck 747 files（0 errors/0 warnings/5 hints）、147 files/1043 tests、维护性 912 files、资源/缓存检查和 Astro server build 全部通过。真实容量基线峰值为 device `66310` 的 `406425600` bytes、`1177` inodes。最终 `npm run format:check` exit `0`。
- 候选源码 18 路径及主工作区对应 18 路径验证前后 SHA-256 均无漂移；候选 `git diff --check` exit `0`。Task15 品牌 24 路 E2E 与 Task16 Lighthouse 48 报告按 18/18 精确哈希一致复用历史验收证据，本次未重复浏览器/LHCI。

Regression coverage：完整 typecheck、Lint、维护性预算、public assets、cache patch、Vitest 147/1043、server build、Prettier format check、候选依赖解析、真实容量测量、18 路候选/主工作区源码哈希稳定性；未读取真实 `.env`，未访问真实 CMS、数据库、生产或旧远程环境，未停止 `127.0.0.1:4321`/PID98418。

Remaining risks：GitHub Actions 未在本地验证中运行；浏览器/Lighthouse 证据为 Task15/16 精确哈希一致时的历史结果，未覆盖新的 CI runner 行为。R1/R2 失败原件保留，最终 R3 PASS 使用 `VITEST_MAX_WORKERS=4` 控制并发；R2 默认并发的超时与并行资源压力相容，但未证明唯一因果。未提交、推送或部署。

证据：[`final-result.json`](../output/git-sync/xyy-20261020-17/luna/final-result.json)、[`verify-r3.log`](../output/git-sync/xyy-20261020-17/luna/verify-r3.log)、[`format-final.log`](../output/git-sync/xyy-20261020-17/luna/format-final.log)、[`source-hashes-final.diff`](../output/git-sync/xyy-20261020-17/luna/source-hashes-final.diff)、[`main-hashes-final.diff`](../output/git-sync/xyy-20261020-17/luna/main-hashes-final.diff)。

#### XYY-20261020-18 — 原生发布候选完整独立门禁

Task ID：`XYY-20261020-18`；Result：**PASS（R2 有效）**。

Tests performed：

- 在冻结候选 `/home/yj/data/xyy-native-update-20261020-18` 显式 `cd` 并断言 cwd，候选 HEAD 为 `c5ca1e4f7c8ada095c32acfeefb3a42609591c91`，`MERGE_HEAD`/最新 main 为 `984461e17dfcae7e7d1324a9fa530fb742133b2c`；候选保持 `INTEGRATED_NO_COMMIT`，Luna 未提交、推送或部署。
- R1 原始结果保留但不计入结论：`verify-release.exit=1`，Vitest `149 files / 1037 passed / 16 failed`；16 项均由 wrapper 在容量文件生成前预设 `CAPACITY_BASELINE_FILE` 引起，首个根因为 `lighthouse_workspace_capacity_baseline_missing`。证据见 [`verify-release-r1.log`](../output/release/xyy-20261020-18/luna/verify-release-r1.log)。
- R2 按 CI 时序在 `capacity-baseline.mjs` 测量期间 unset `CAPACITY_BASELINE_FILE`，生成基线后再执行 preflight；完整 `npm run verify:release` exit `0`，`verify-release.exit=0`，`capacity-preflight.exit=0`。Vitest **149 files / 1053 tests passed**；Chromium desktop/mobile E2E **411 passed / 17 existing configured skipped**（共 428）；formal contract **6 passed**；最终 Astro server build 完成。原始命令与输出见 [`verify-release.log`](../output/release/xyy-20261020-18/luna/verify-release.log)。
- 本次容量真实测量峰值为 device `66310` 的 **1,547,059,200 bytes / 12,749 inodes**，见 [`capacity-baseline.json`](../output/release/xyy-20261020-18/luna/capacity-baseline.json)。网络 guard 安装 580 次、blocked 0 次；仅允许 loopback。桌面/手机 E2E 产出 36 张截图和 Playwright report，见 [`output/playwright/xyy-20261020-18/e2e/`](../output/playwright/xyy-20261020-18/e2e/)。
- 源冻结身份无漂移：before/after 均 **1707 files**、冻结 manifest **1707**、mismatch **0**、`frozenManifestPass=true`；冻结清单 SHA-256 为 `e6b9c96f79a378e1886e7645cefe32cbe3185d9e86fe498a67ba820af26d176a`，见 [`source-before.json`](../output/release/xyy-20261020-18/luna/source-before.json)、[`source-after.json`](../output/release/xyy-20261020-18/luna/source-after.json)。4399/4401/4402 收尾后均无监听；4321/PID98418 主预览保持运行。
- 已准备上线后只读脚本 [`run-live-readonly.mjs`](../output/playwright/xyy-20261020-18/live/run-live-readonly.mjs) 与运行说明 [`README.md`](../output/playwright/xyy-20261020-18/live/README.md)，脚本使用 ESM `import`、`createRequire(import.meta.url)`，并通过 direct-execution guard 避免 import 时启动浏览器；`node --check` 与无网络 ESM import/bootstrap 均 exit `0`。脚本从 Terra `artifact.json` 读取版本身份，覆盖 8 路由×2 视口、同源 GET-only guard、品牌/Organization/WebSite 契约与 16 张截图；本轮未执行公网请求，等待 Sol 发布完成后单独指令。

Regression coverage：typecheck、lint、maintainability、public/deployment assets、cache patch、149/1053 Vitest、双语品牌 24 E2E（纳入完整 428-case matrix）、桌面/手机布局与 CMS fallback、formal production-origin 6-case contract、两次生产 Astro build、容量 preflight、候选 cwd/依赖解析和 1707 源哈希前后核对；未扩大到无关 Lighthouse 或实站矩阵。

Remaining risks：未执行生产构建上传、部署或上线后浏览器检查，Sol/Nova 发布门禁仍适用；未访问真实 CMS、数据库、`healthz`、外部依赖或真实 POST；浏览器证据限配置 Chromium desktop/mobile，未覆盖真机、Safari/Firefox；候选仍为未提交集成工作树。

结构化结果：[`final-result.json`](../output/release/xyy-20261020-18/luna/final-result.json)。

#### XYY-20261020-18 R-live — 上线后只读浏览器验收

Task ID：`XYY-20261020-18`；Result：**PASS**。

Tests performed：

- 对已部署 `https://56xyy.com` 的 `/`、`/en`、`/about`、`/en/about`、`/cases`、`/en/cases`、`/news`、`/en/news`，以 Chromium 桌面 `1440×900` 与手机 `390×844` 执行唯一一次严格 16 组复测，exit `0`，**16/16 passed**，`failures=[]`。每组 HTTP `200`、单一 H1、无横向溢出、首屏可见图片在有界时限内完成解码、可见控件存在；无 console/page error、坏响应或 route 级 failed request。
- 每条路由均使用独立 browser context/page；在 context 关闭前冻结请求事件，关闭阶段事件单独记录为 `teardownFailedRequests`/`teardownBlockedRequests`。最终 16 组两类数组均为空，因此未过滤 `ERR_ABORTED` 或降低失败断言。R1 的跨路由取消原件与过滤版无效复测均保留，分别见 [`live-result-r1.json`](../output/playwright/xyy-20261020-18/live/live-result-r1.json) 与 [`live-result-r2-filtered-invalid.json`](../output/playwright/xyy-20261020-18/live/live-result-r2-filtered-invalid.json)，不作为通过依据。
- `GET /version` 桌面/手机均 HTTP `200`，精确匹配 `gitSha=7d7cdabcd3cea1e0e26fe7fc207fc49da08041d5`、`releaseId=20261020T102057Z-7d7cdab`、`environment=production`。首页及四个品牌页的品牌可见性/中英文标题、Organization/WebSite JSON-LD 契约均通过。
- 路由守卫实际保持同源 GET-only，`healthz`、POST 与外部请求均禁止；16 组 `blockedRequests=[]`，未操作表单、CMS、数据库或真实 POST。每组截图共 16 张，原始日志、退出码和结构化结果见 [`live/`](../output/playwright/xyy-20261020-18/live/)。

Regression coverage：生产版本身份、8 路由桌面/手机首屏、HTTP/H1、canonical、无横溢、首屏图片解码、可见控件、console/page/bad-response/failed-request、品牌与结构化数据契约、同源 GET-only 策略及 16 张截图。

Remaining risks：验证限 Chromium 桌面/手机模拟，未覆盖真机、Safari/Firefox；按上线后只读边界未执行登录、表单提交、`/healthz`、CMS/数据库或外部地址请求。R1 失败和过滤版复测证据已保留，但最终结论仅采用独立 context 的严格复测；未修改业务/测试源码、未提交、推送或再次部署。

结构化结果：[`live-result.json`](../output/playwright/xyy-20261020-18/live/live-result.json)。
### XYY-20261021-01 — 英文文章独立后台集合独立 QA（R1）

Task ID：`XYY-20261021-01`；Result: **FAIL**。

Expected：`english_news` 作为独立文章集合可通过迁移/权限流程安全接入；相关回归、维护性门禁和迁移边界验证通过后，再执行本地 English fixture 的桌面/移动端 E2E。真实 Directus 后台 UI、Schema、权限和 CMS 写入仍需准确目标授权，本轮不操作。

Actual：

- 定向 Vitest 为 **6 files：5 passed、1 failed；53 passed、1 failed（54 total）**。唯一失败为 `tests/unit/cms-setup.test.ts > CMS setup domains > keeps collection definitions declarative and uniquely named`：实现集合列表已包含 `english_news`，测试仍要求旧的 19 项列表。
- 隔离环境 `DEPLOY_ENVIRONMENT=ci`、Directus/Xiansuo loopback、假 token、`PUBLIC_SITE_URL=http://127.0.0.1:4399` 下，`npm run verify` 在 `check:maintainability` 退出 **1**；此前 typecheck 为 **754 files / 0 errors / 0 warnings / 5 hints**，lint 通过。维护性门禁报告 `src/lib/directus-types.ts:274 > 260` 与 `scripts/lib/english-news-separation-migration.mjs:202 > 200`，因此未运行 assets、全量 Vitest、build。
- 迁移 adversarial probe 发现 image-only legacy HTML（`<p><img src="/legacy-cover.jpg"></p>`）被报告 `incomplete_legacy_record`，目标记录为 0；这会丢失可公开的图片正文。
- 对已存在且 `hidden: true` 的 `english_news` 集合，`buildEnglishNewsSeparationPlan` 返回 `issues=[]`、`navigation=[]`；对缺少/异常 collection translation metadata 的已有集合也未报错，可能产生“计划零变更但入口仍不可见/文案不完整”。
- read-policy mock apply 使用 GET 返回错误 scope（`policy` 正确但 `collection=news`）时，CLI 仍退出 0 并 PATCH `/permissions/p1`；写入后没有 GET/readback 校验。重复匹配 2 条记录能在写入前以 `english_news_read_policy_conflict` 失败。默认 preview 为只读且输出预期 scope。

Reproduction：

```text
VITEST_MAX_WORKERS=4 npx vitest run tests/unit/english-news-separation-migration.test.ts tests/unit/news-english-adapter.test.ts tests/unit/cms-contract.test.ts tests/unit/cms-setup.test.ts tests/unit/directus-assets-security.test.ts tests/unit/public-artifacts.test.ts --maxWorkers=4
set -o pipefail; DEPLOY_ENVIRONMENT=ci DIRECTUS_URL=http://127.0.0.1:9 PUBLIC_DIRECTUS_URL=http://127.0.0.1:9 DIRECTUS_CONTENT_TOKEN=dummy DIRECTUS_TOKEN=dummy ENABLE_DOMAIN_REDIRECTS=false PUBLIC_SITE_URL=http://127.0.0.1:4399 XIANSUO_API_URL=http://127.0.0.1:9 XIANSUO_INGEST_TOKEN=dummy ASTRO_TELEMETRY_DISABLED=1 npm run verify
DIRECTUS_URL=http://127.0.0.1:9 DIRECTUS_TOKEN=dummy node scripts/sync-english-news-read-policy.mjs
```

Evidence：[`focused-vitest.log`](../output/english-news-admin/xyy-20261021-01/luna/focused-vitest.log)、[`npm-verify.log`](../output/english-news-admin/xyy-20261021-01/luna/npm-verify.log)、[`npm-verify.exit`](../output/english-news-admin/xyy-20261021-01/luna/npm-verify.exit)、[`npm-format-check.log`](../output/english-news-admin/xyy-20261021-01/luna/npm-format-check.log)、[`adversarial-migration-probes.log`](../output/english-news-admin/xyy-20261021-01/luna/adversarial-migration-probes.log)、[`adversarial-time-probes.log`](../output/english-news-admin/xyy-20261021-01/luna/adversarial-time-probes.log)、[`read-policy-preview.log`](../output/english-news-admin/xyy-20261021-01/luna/read-policy-preview.log)、[`read-policy-mock-probes.log`](../output/english-news-admin/xyy-20261021-01/luna/read-policy-mock-probes.log)、[`source-hash-diff.txt`](../output/english-news-admin/xyy-20261021-01/luna/source-hash-diff.txt)。`npm run format:check` exit 0，`git diff --check` exit 0；candidate source hashes before/after一致（diff 0 bytes）。未修改应用实现、既有测试或 Terra 文件。

Likely affected area：`tests/unit/cms-setup.test.ts` 的固定 contract 期望；`scripts/lib/english-news-separation-migration.mjs` 的 visible HTML 判断与维护性预算；`scripts/lib/english-news-separation-schema.mjs` 的既有目标集合 metadata 收敛；`scripts/sync-english-news-read-policy.mjs` 的 apply scope 校验和写后 readback。Severity：**HIGH**（完整 verify 未通过，且迁移可能丢失合法图片正文；权限 CLI 可将错误 scope 记录当作成功更新）。

Reproduction limitation：因上述实现/门禁失败，本轮未继续运行 English fixture Playwright E2E、桌面/移动截图或 `verify:release`；真实 Directus Studio 桌面/移动 UI、Schema、权限、数据库和 CMS 写入未授权且未执行，不能据此宣称后台入口已验证。

Handoff：返回 Sol → Terra 修复后沿用同一 Task ID 复测；Luna 仅追加本日志和 `output/english-news-admin/xyy-20261021-01/luna/` 证据，未提交、推送、部署或访问生产/远程环境。
### XYY-20261021-01 R2 — 英文文章独立后台集合独立 QA 复测

Task ID：`XYY-20261021-01`；Result: **FAIL**。

Expected：R1 缺陷修复后，policy CLI 的 scope/readback/幂等边界、迁移 image-only 与时间解析、完整 `npm run verify` 均通过，再运行 English fixture 的桌面/移动 E2E。真实 Directus Studio UI、CMS/数据库/权限写入仍不在授权范围内。

Actual：

- R2 定向 Vitest：**8 files / 68 tests passed**，覆盖新 read-policy CLI tests、迁移、English adapter、CMS contract/setup、asset security、public artifacts 和 publication-time parser。
- policy mock adversarial：错 `policy`、错 `action`、错 `collection` 均 `english_news_read_policy_scope_mismatch` 且 **0 writes**；嵌套 `{status: {_eq: 'draft'}}` 在写后未变为 published 时以 `english_news_read_policy_readback_failed` 失败；重复匹配以 `english_news_read_policy_conflict` 失败且 **0 writes**。迁移 image-only HTML 保留记录和 URL，隐藏集合入口 metadata（icon、hidden=false、zh-CN label）生成修复计划，裸 Shanghai 时间可解析。
- 合同环境 `DEPLOY_ENVIRONMENT=local`、Directus/Xiansuo loopback、假 token、`PUBLIC_SITE_URL=http://127.0.0.1:4399` 下，`npm run verify` **exit 1**。typecheck：**757 files / 0 errors / 0 warnings / 5 hints**；lint、maintainability（922 files）、public assets/cache checks 均通过。Vitest：**149 files，147 passed / 2 failed；1048 passed / 8 failed（1056）**。失败为 `tests/unit/ci-release-identity.test.ts` 仍期望旧 `2026-10-cms-maintenance` schema version（2 tests），以及 `tests/unit/deploy-target-gate.test.ts` 的 6 个 deploy fixture 在新的 `release_manifest_blocked: cms_schema_status=pending_release_gate` 前置门禁处退出，未到原有目标断言。
- `npm run format:check` exit 0。由于完整 verify 失败，按闸门未运行 English fixture Playwright E2E、桌面/移动 screenshot 矩阵或 `verify:release`，因此没有新的 E2E PASS/screenshot 证据。

Reproduction：

```text
VITEST_MAX_WORKERS=4 npx vitest run tests/unit/english-news-read-policy.test.ts tests/unit/english-news-separation-migration.test.ts tests/unit/news-english-adapter.test.ts tests/unit/cms-contract.test.ts tests/unit/cms-setup.test.ts tests/unit/directus-assets-security.test.ts tests/unit/public-artifacts.test.ts tests/unit/news-publication-time.test.ts --maxWorkers=4
set -o pipefail; DEPLOY_ENVIRONMENT=local DIRECTUS_URL=http://127.0.0.1:9 PUBLIC_DIRECTUS_URL=http://127.0.0.1:9 DIRECTUS_CONTENT_TOKEN=dummy DIRECTUS_TOKEN=dummy ENABLE_DOMAIN_REDIRECTS=false PUBLIC_SITE_URL=http://127.0.0.1:4399 XIANSUO_API_URL=http://127.0.0.1:9 XIANSUO_INGEST_TOKEN=dummy ASTRO_TELEMETRY_DISABLED=1 npm run verify
npm run format:check
```

Evidence：[`focused-vitest.log`](../output/english-news-admin/xyy-20261021-01/luna-r2/focused-vitest.log)、[`read-policy-adversarial-final.log`](../output/english-news-admin/xyy-20261021-01/luna-r2/read-policy-adversarial-final.log)、[`migration-adversarial.log`](../output/english-news-admin/xyy-20261021-01/luna-r2/migration-adversarial.log)、[`npm-verify.log`](../output/english-news-admin/xyy-20261021-01/luna-r2/npm-verify.log)、[`npm-format-check.log`](../output/english-news-admin/xyy-20261021-01/luna-r2/npm-format-check.log)。`source-hash-diff.txt` 仅显示并行既有保护文件 `tests/unit/public-artifacts.test.ts` 在验证期间发生变化（新增百度验证 artifact 测试）；Luna 未编辑该文件，也未修改任何应用实现或本任务测试。其余候选源码 hashes 前后保持。

Likely affected area：`tests/unit/ci-release-identity.test.ts` 的旧 schema version fixture；`tests/unit/deploy-target-gate.test.ts` 与新的 pending release gate fixture 顺序不一致。业务范围内 R2 定向 policy、迁移和时间边界未复现失败。Severity：**HIGH**（强制完整 verify 未通过，无法进入 English E2E/最终验收）。

Remaining limitation：未验证真实 Directus Studio 桌面/移动后台入口，未进行 CMS、数据库、Schema、权限、远程、部署或凭据操作；fixture 前台 E2E 与 screenshots 因 verify gate FAIL 未执行，不能将模拟前台结果称为后台 UI 验收。

Handoff：返回 Sol → Terra 修正全量 verify 的两个旧 fixture/门禁契约后，沿同一 Task ID 重新运行 verify，再执行 English fixture E2E 与截图矩阵；Luna 未提交、推送或部署。
### XYY-20261021-01 R3 — 英文文章独立后台集合最终复测

Task ID：`XYY-20261021-01`；Result: **FAIL**。

Expected：R3 测试夹具修复后，新增 17 项测试和完整 `npm run verify` 通过，再运行 English fixture 的 1440/390/360 桌面与移动浏览器矩阵并保存新截图；迁移必须把裸 Shanghai 时间写成确定的 UTC ISO 瞬间。

Actual：

- Terra R3 新增夹具回归：**2 files / 17 tests passed**（`ci-release-identity.test.ts`、`deploy-target-gate.test.ts`）；目标 Prettier 和 `git diff --check` 均通过。
- 完整 verify 在 `check:cache-patch` 后进入 Vitest 前被我停止，未获得 shell exit code，也未宣称通过。停止前实际通过：typecheck **757 files / 0 errors / 0 warnings / 5 hints**、lint、维护性 **922 files**、public assets **69 referenced / 103 deployment assets**、cache patch；之后未取得全量 Vitest 或 build 结果。
- 迁移时间严格 probe 失败：输入 `published_at=2026-10-02 08:00:00` 与 `english_published_at=2026-10-02 08:00:00` 时，parser 能比较到 `2026-10-02T00:00:00.000Z` 的瞬间，但 `buildEnglishNewsSeparationPlan(...).records[0].published_at` 仍为原始裸字符串 `2026-10-02 08:00:00`。另测中英文一方裸值时，若该裸值为较晚生效时间，同样原样输出。写入 Directus/DB 后会重新按环境时区解释，不能满足迁移保留生效时刻的 AC。
- 因上述业务语义失败，未继续全量 Vitest、build、English fixture E2E、桌面/移动截图或 `verify:release`。真实 Directus Studio UI、CMS/数据库/权限/远程/部署仍未操作。

Reproduction：

```text
VITEST_MAX_WORKERS=4 npx vitest run tests/unit/ci-release-identity.test.ts tests/unit/deploy-target-gate.test.ts --maxWorkers=4
node --input-type=module  # 脚本见 migration-time-write-probe.log，构造 bare Shanghai legacy rows 并检查 outgoing published_at
set -o pipefail; DEPLOY_ENVIRONMENT=local DIRECTUS_URL=http://127.0.0.1:9 PUBLIC_DIRECTUS_URL=http://127.0.0.1:9 DIRECTUS_CONTENT_TOKEN=dummy DIRECTUS_TOKEN=dummy ENABLE_DOMAIN_REDIRECTS=false PUBLIC_SITE_URL=http://127.0.0.1:4399 XIANSUO_API_URL=http://127.0.0.1:9 XIANSUO_INGEST_TOKEN=dummy ASTRO_TELEMETRY_DISABLED=1 npm run verify
```

Evidence：[`new-17-vitest.log`](../output/english-news-admin/xyy-20261021-01/luna-r3/new-17-vitest.log)、[`migration-time-write-probe.log`](../output/english-news-admin/xyy-20261021-01/luna-r3/migration-time-write-probe.log)、[`npm-verify.log`](../output/english-news-admin/xyy-20261021-01/luna-r3/npm-verify.log)、[`npm-verify.exit`](../output/english-news-admin/xyy-20261021-01/luna-r3/npm-verify.exit)、[`target-format.log`](../output/english-news-admin/xyy-20261021-01/luna-r3/target-format.log)、[`source-hash-diff.txt`](../output/english-news-admin/xyy-20261021-01/luna-r3/source-hash-diff.txt)。本任务候选源码哈希 before/after **0 diff**；并行 Baidu workflow 的 `.gitignore`、`scripts/check-public-artifacts.mjs`、`tests/unit/public-artifacts.test.ts` 与验证文件未纳入本任务判断，也未被 Luna 修改。

Likely affected area：`scripts/lib/english-news-separation-migration.mjs` 的 `migratedRecord` 出站时间字段；解析与比较使用了确定瞬间，但写出仍沿用旧输入字符串。Severity：**HIGH**（迁移后同一文章的公开时间可能随 Directus/DB/运行环境时区改变，阻断内容保真与发布流程 AC）。

Remaining limitation：完整 verify 未取得最终 exit，未执行全量 Vitest/build/E2E/screenshots；本轮仅 R3 新增 17 项独立测试通过。真实 Directus Studio 后台入口未授权且未验收，前台 fixture 不能替代后台 UI 验证。

Handoff：返回 Sol → Terra 修复出站时间规范化后，沿同一 Task ID 重新运行完整 verify，再运行 English fixture 桌面/移动矩阵；Luna 未提交、推送、部署或外部写入。
### XYY-20261021-01 R4 — 英文文章独立后台集合最终复测（状态元数据阻塞）

Task ID：`XYY-20261021-01`；Result: **FAIL**。

Expected：迁移出站时间统一为 canonical UTC ISO；英文独立集合应允许 published/draft/archived 独立维护；完整 verify 通过后再执行 English fixture 桌面/移动 E2E。

Actual：

- 裸 Shanghai 时间 probe 通过：`2026-10-02 08:00:00`、中英混合裸/offset 三种组合均输出 `2026-10-02T00:00:00.000Z`，probe exit 0。
- 时间+迁移定向 Vitest：**2 files / 19 tests passed**；R3 夹具定向 Vitest：**2 files / 17 tests passed**。
- 独立 metadata probe 失败：`ENGLISH_NEWS_COLLECTION_DEFINITION.fields[status].meta.options.choices` 只有 `published`、`draft`，没有 `archived`；迁移仍能生成 archived 记录，但 Directus 英文后台状态选择无法维护 archived。
- 完整 `npm run verify` 已在确认上述 metadata FAIL 后手动停止，未取得 shell exit，也未宣称通过。停止前 typecheck **757 files / 0 errors / 0 warnings / 5 hints**、lint、维护性 **922 files** 和 public artifact/precheck 的部分步骤已完成；未获得完整 assets、全量 Vitest 或 build 结果。
- 因 metadata FAIL 未运行 English fixture E2E、1440/390/360 截图或 `verify:release`。真实 Directus Studio UI、CMS/数据库/权限/远程/部署均未操作。

Reproduction：

```text
VITEST_MAX_WORKERS=4 npx vitest run tests/unit/news-publication-time.test.ts tests/unit/english-news-separation-migration.test.ts --maxWorkers=4
VITEST_MAX_WORKERS=4 npx vitest run tests/unit/ci-release-identity.test.ts tests/unit/deploy-target-gate.test.ts --maxWorkers=4
node --input-type=module  # 读取 ENGLISH_NEWS_COLLECTION_DEFINITION.status.meta.options.choices，检查 archived
set -o pipefail; DEPLOY_ENVIRONMENT=local DIRECTUS_URL=http://127.0.0.1:9 PUBLIC_DIRECTUS_URL=http://127.0.0.1:9 DIRECTUS_CONTENT_TOKEN=dummy DIRECTUS_TOKEN=dummy ENABLE_DOMAIN_REDIRECTS=false PUBLIC_SITE_URL=http://127.0.0.1:4399 XIANSUO_API_URL=http://127.0.0.1:9 XIANSUO_INGEST_TOKEN=dummy ASTRO_TELEMETRY_DISABLED=1 npm run verify
```

Evidence：[`migration-time-probe.log`](../output/english-news-admin/xyy-20261021-01/luna-r4/migration-time-probe.log)、[`time-migration-vitest.log`](../output/english-news-admin/xyy-20261021-01/luna-r4/time-migration-vitest.log)、[`r3-fixture-vitest.log`](../output/english-news-admin/xyy-20261021-01/luna-r4/r3-fixture-vitest.log)、[`english-status-metadata-probe.log`](../output/english-news-admin/xyy-20261021-01/luna-r4/english-status-metadata-probe.log)、[`npm-verify.log`](../output/english-news-admin/xyy-20261021-01/luna-r4/npm-verify.log)、[`npm-verify.exit`](../output/english-news-admin/xyy-20261021-01/luna-r4/npm-verify.exit)、[`source-hash-diff.txt`](../output/english-news-admin/xyy-20261021-01/luna-r4/source-hash-diff.txt)。本任务文件哈希 before/after **0 diff**；并行 Baidu 保护文件未纳入本任务判定且未被 Luna 修改。

Likely affected area：`scripts/data/english-news-collection-definition.mjs` 的独立英文 `status` 字段定义复用 `statusField()`，未声明 archived 选项。Severity：**HIGH**（后台编辑表单无法独立维护迁移保留的 archived 状态，阻断 AC1/AC2）。

Remaining limitation：完整 verify 未取得最终 exit，未执行全量 Vitest/build/E2E/screenshots；真实 Directus Studio 后台入口未授权且未验收，前台 fixture 不能替代后台 UI 验证。

Handoff：返回 Sol → Terra 补齐英文 status 的 archived metadata 与回归后，沿同一 Task ID 重跑完整 verify，再执行 English fixture 桌面/移动矩阵；Luna 未提交、推送、部署或外部写入。
### XYY-20261021-01 R5 — 英文文章独立后台集合最终复测（类型门禁阻塞）

Task ID：`XYY-20261021-01`；Result: **FAIL**。

Expected：英文集合 status 含 published/draft/archived、默认 draft，singleton=false；迁移/setup 回归通过，完整 `npm run verify` 通过后执行 English fixture 桌面/移动 list/detail、withdraw、中文独立和 English-only 互链验证及新截图。

Actual：

- metadata probe 通过：status choices 为 published、draft、archived，默认值为 draft；集合 metadata `singleton=false`；已有 `singleton=true` 的 English collection 计划生成 `singleton=false` 修复。
- `npx vitest run tests/unit/english-news-separation-migration.test.ts tests/unit/cms-setup.test.ts --maxWorkers=4`：**2 files / 19 tests passed**。
- 完整 `npm run verify` **exit 1**，在 `astro check` 阶段停止：**757 files / 1 error / 0 warnings / 5 hints**。唯一错误为 `tests/unit/english-news-separation-migration.test.ts:58` 直接访问联合类型的 `chineseStatus?.meta.options`，TypeScript 报 `TS2339 Property 'options' does not exist on type ...`。
- 因 typecheck FAIL，未运行 lint、维护性、assets/cache、全量 Vitest、build、English fixture E2E 或截图矩阵，也未运行 `verify:release`。

Reproduction：

```text
VITEST_MAX_WORKERS=4 npx vitest run tests/unit/english-news-separation-migration.test.ts tests/unit/cms-setup.test.ts --maxWorkers=4
node --input-type=module  # metadata-probe.log：检查 archived/default/singleton 收敛
set -o pipefail; DEPLOY_ENVIRONMENT=local DIRECTUS_URL=http://127.0.0.1:9 PUBLIC_DIRECTUS_URL=http://127.0.0.1:9 DIRECTUS_CONTENT_TOKEN=dummy DIRECTUS_TOKEN=dummy ENABLE_DOMAIN_REDIRECTS=false PUBLIC_SITE_URL=http://127.0.0.1:4399 XIANSUO_API_URL=http://127.0.0.1:9 XIANSUO_INGEST_TOKEN=dummy ASTRO_TELEMETRY_DISABLED=1 npm run verify
```

Evidence：[`metadata-probe.log`](../output/english-news-admin/xyy-20261021-01/luna-r5/metadata-probe.log)、[`metadata-vitest.log`](../output/english-news-admin/xyy-20261021-01/luna-r5/metadata-vitest.log)、[`npm-verify.log`](../output/english-news-admin/xyy-20261021-01/luna-r5/npm-verify.log)、[`npm-verify.exit`](../output/english-news-admin/xyy-20261021-01/luna-r5/npm-verify.exit)、[`source-hash-diff.txt`](../output/english-news-admin/xyy-20261021-01/luna-r5/source-hash-diff.txt)。本任务源码 hash before/after **0 diff**；并行 Baidu 保护文件和历史日志未纳入本任务判定，未被 Luna 修改。

Likely affected area：`tests/unit/english-news-separation-migration.test.ts` 的 metadata assertion 类型收窄；业务实现 metadata probe 已通过。Severity：**HIGH**（强制 verify 未通过，无法进入浏览器验收与最终交付）。

Remaining limitation：未执行完整 verify 后续阶段、English fixture 前台 E2E、桌面/移动截图或 `verify:release`；真实 Directus Studio 后台 UI、CMS、数据库、权限、远程与部署均未授权且未操作。前台 mock fixture 不能替代后台 UI 验收。

Handoff：返回 Sol → Terra 修正测试类型断言后，沿同一 Task ID 重跑完整 verify，再执行 English fixture 浏览器矩阵；Luna 未提交、推送、部署或外部写入。

### XYY-20261021-01 R6 — English fixture E2E FAIL（独立发布夹具契约不一致）

Task ID：`XYY-20261021-01`；Result：**FAIL**。

Expected：R5 类型断言修复后，完整 `npm run verify` 与 English fixture 配置下的独立英文发布、草稿/未来/归档、内容门控、中文互不依赖、撤稿/互链和响应式浏览器回归均通过；不得把前台 mock 当作 Directus Studio 后台验收。

Actual：

- 前置 metadata/time 回归：**2 files / 21 tests passed**；英文集合状态选项为 `published/draft/archived`，默认 `draft`，`singleton=false`。
- 完整 `npm run verify`：**exit 0**。typecheck **757 files / 0 errors / 0 warnings / 5 hints**；维护性 **922 files**；Vitest **149 files / 1062 tests passed**；assets/cache/build 均通过。环境使用 `DEPLOY_ENVIRONMENT=local`、`PUBLIC_SITE_URL=http://127.0.0.1:4399`、Directus/Xiansuo loopback 和 dummy token。
- English fixture Playwright：**exit 1**，共调度 9 项；**3 passed、1 failed、5 did not run**。layout 与 Unicode visibility 两个 spec 的 3 项通过。`english-news-fixture.spec.ts` 首项失败：列表中的 `Draft English insight` 期望 `toHaveCount(0)`，实际为 **1**，随后该 serial spec 的 5 项未运行。
- 夹具数据明确显示该 slug 的中文 `status=draft`，但英文 `english_status=published` 且英文发布时间已过去；当前英文前台读取 `english_news` 并仅按英文状态/时间过滤，所以会将它公开。这与该测试“中文 draft 时隐藏英文”的期望冲突；需要 Sol/Terra 先裁决 AC2 独立发布语义与 fixture 期望，Luna 未修改实现或测试夹具。

Reproduction：

```sh
VITEST_MAX_WORKERS=4 npx vitest run tests/unit/english-news-separation-migration.test.ts tests/unit/news-publication-time.test.ts --maxWorkers=4
DEPLOY_ENVIRONMENT=local PUBLIC_SITE_URL=http://127.0.0.1:4399 DIRECTUS_URL=http://127.0.0.1:9 PUBLIC_DIRECTUS_URL=http://127.0.0.1:9 DIRECTUS_CONTENT_TOKEN=dummy DIRECTUS_TOKEN=dummy ENABLE_DOMAIN_REDIRECTS=false XIANSUO_API_URL=http://127.0.0.1:9 XIANSUO_INGEST_TOKEN=dummy ASTRO_TELEMETRY_DISABLED=1 npm run verify
PLAYWRIGHT_ENGLISH_NEWS_ARTIFACTS_DIR=output/english-news-admin/xyy-20261021-01/luna-r6 npx playwright test --config=playwright.english-news.config.ts
```

Evidence：[`r6-targeted-vitest.log`](../output/english-news-admin/xyy-20261021-01/luna-r6/r6-targeted-vitest.log)、[`metadata-time-probe.log`](../output/english-news-admin/xyy-20261021-01/luna-r6/metadata-time-probe.log)、[`npm-verify.log`](../output/english-news-admin/xyy-20261021-01/luna-r6/npm-verify.log)、[`english-news-playwright.log`](../output/english-news-admin/xyy-20261021-01/luna-r6/english-news-playwright.log)、[`failure-summary.md`](../output/english-news-admin/xyy-20261021-01/luna-r6/failure-summary.md)、失败截图/trace（`test-results/english-news-fixture-Engli-4f71e-h-reciprocal-language-links-chromium/`）、[`source-hash-diff.txt`](../output/english-news-admin/xyy-20261021-01/luna-r6/source-hash-diff.txt)。任务源码哈希 before/after 无差异；HEAD before/after 均为 `984461e17dfcae7e7d1324a9fa530fb742133b2c`。本轮 layout 产生 1440/390 的 list/detail 四张截图；360 几何断言执行但既有测试没有输出 360 截图。

Likely affected area：`tests/fixtures/english-news-records.json` 与 `tests/e2e/english-news-fixture.spec.ts` 的状态夹具/期望，和独立 `english_news` 读取契约之间不一致；若产品决定中文 draft 必须阻止英文，则影响 `src/lib/directus-news-english.ts` 的发布过滤。Severity：**HIGH**（强制 E2E 门禁失败，无法最终验收）。

Remaining limitation：真实 Directus Studio 桌面/移动后台 UI、真实 CMS/数据库/权限、远程环境、部署和凭据均未操作；本次浏览器只验证本地 mock CMS 前台，不能宣称后台入口已验收。完整 verify 通过不抵消 E2E FAIL。

Handoff：返回 Sol 先裁决独立发布 AC 与该 fixture 的矛盾；如需修复后沿同一 Task ID 重新执行 E2E。Luna 未提交、推送、部署或外部写入。

### XYY-20261021-01 R7 — 英文新闻独立 fixture 最终复测

Task ID：`XYY-20261021-01`；Result：**PASS（R7 夹具/测试回归；R6 完整 verify 作为独立证据引用）**。

Tests performed：

- 当前 R7 `npx astro check`：**exit 0**，757 files、0 errors、0 warnings、5 hints。
- R7 目标 Prettier、ESLint、`npm run check:maintainability`（922 files）及 `git diff --check`：均 **exit 0**。
- `VITEST_MAX_WORKERS=4 npx vitest run tests/unit/news-english-adapter.test.ts tests/unit/directus-assets-security.test.ts --maxWorkers=4`：**2 files / 25 tests passed，exit 0**。
- `PLAYWRIGHT_ENGLISH_NEWS_ARTIFACTS_DIR=output/english-news-admin/xyy-20261021-01/luna-r7 npx playwright test --config=playwright.english-news.config.ts`：**9/9 passed，exit 0**。覆盖 English-only 发布、中文 draft 时英文仍独立公开、英文撤下而中文保持公开、撤下后移除语言配对、future/archived/无效正文、sitemap、empty/unavailable/401/403/非法响应、Unicode 和响应式 list/detail。
- 另行以本地 mock fixture 生成 360×844 list/detail 截图，exit 0；本轮共有 **6 张截图**：1440、390、360 各自 list/detail。

Regression coverage：R6 已实际完成的完整 `npm run verify` 单独记录为 **exit 0、149 files / 1062 tests、build 通过**，证据见 [`luna-r6/npm-verify.log`](../output/english-news-admin/xyy-20261021-01/luna-r6/npm-verify.log)；R7 未把复用证据误报为本轮重新执行，也未对未变业务重复全量单测/build。

Evidence：[`pass-summary.md`](../output/english-news-admin/xyy-20261021-01/luna-r7/pass-summary.md)、[`typecheck.log`](../output/english-news-admin/xyy-20261021-01/luna-r7/typecheck.log)、[`targeted-vitest.log`](../output/english-news-admin/xyy-20261021-01/luna-r7/targeted-vitest.log)、[`english-news-playwright.log`](../output/english-news-admin/xyy-20261021-01/luna-r7/english-news-playwright.log)、六张 list/detail 截图、[`app-hash-diff.txt`](../output/english-news-admin/xyy-20261021-01/luna-r7/app-hash-diff.txt)、[`test-hash-diff.txt`](../output/english-news-admin/xyy-20261021-01/luna-r7/test-hash-diff.txt)。18 个应用文件冻结清单包含之前遗漏的 `src/lib/news-english-types.ts`；应用与 R7 测试/夹具 before/after hash 均无差异，HEAD before/after 均为 `984461e17dfcae7e7d1324a9fa530fb742133b2c`。

Remaining risks：真实 Directus Studio 桌面/移动后台 UI、真实 CMS/Schema/权限、数据库、远程环境、部署和真机/Safari/Firefox 未获授权且未验证。本轮浏览器是本地 Chromium + mock CMS 前台，不能等同后台 UI 验收；R7 PASS 不改变该限制。

Handoff：R7 独立复测交 Sol → Nova Review；Luna 未修改业务实现、未提交/推送/部署、未进行任何外部写入。

### XYY-20261021-01 R8 — fresh verify FAIL（contract test 类型门禁）

Task ID：`XYY-20261021-01`；Result：**FAIL**。

Expected：R8 Nova 三项缺陷修复后，必须重新执行 fresh `npm run verify`，再执行 English fixture Playwright 9/9 与 1440/390/360 list/detail 截图；不可复用 R6 full verify 作为 R8 fresh 结果。

Actual：

- fresh `npm run verify` **exit 1**，在 `astro check` 停止，尚未进入 lint、维护性、assets/cache、全量 Vitest、build 或 E2E。结果：**760 files / 6 errors / 0 warnings / 5 hints**。
- 6 个错误全部来自 `tests/unit/english-news-separation-contract.test.ts` 的异构 collection-definition union 类型访问：第 42 行 `field.schema`、`field.meta.required`，第 97–98 行 `status/category.meta.options` 及嵌套 `choices`，均为 TS2339。
- 应用文件 22 个（含 `src/lib/news-english-visibility.mjs`、`src/lib/sanitize-core.mjs`、`scripts/lib/content-policy-sync.mjs`）before/after hash 无漂移；相关测试/夹具 hash 也无漂移；HEAD before/after 均为 `984461e17dfcae7e7d1324a9fa530fb742133b2c`。
- 并行 Baidu 保护四文件 hash diff 为空；未触真实 CMS、数据库、权限、远程、部署或凭据。

Reproduction：

```sh
VITEST_MAX_WORKERS=4 DEPLOY_ENVIRONMENT=local PUBLIC_SITE_URL=http://127.0.0.1:4399 DIRECTUS_URL=http://127.0.0.1:9 PUBLIC_DIRECTUS_URL=http://127.0.0.1:9 DIRECTUS_CONTENT_TOKEN=dummy DIRECTUS_TOKEN=dummy ENABLE_DOMAIN_REDIRECTS=false XIANSUO_API_URL=http://127.0.0.1:9 XIANSUO_INGEST_TOKEN=dummy ASTRO_TELEMETRY_DISABLED=1 npm run verify
```

Evidence：[`failure-summary.md`](../output/english-news-admin/xyy-20261021-01/luna-r8/failure-summary.md)、[`npm-verify.log`](../output/english-news-admin/xyy-20261021-01/luna-r8/npm-verify.log)、[`npm-verify.exit`](../output/english-news-admin/xyy-20261021-01/luna-r8/npm-verify.exit)、[`app-hash-diff.txt`](../output/english-news-admin/xyy-20261021-01/luna-r8/app-hash-diff.txt)、[`test-hash-diff.txt`](../output/english-news-admin/xyy-20261021-01/luna-r8/test-hash-diff.txt)。

Likely affected area：R8 新增 contract test 对 CMS collection-definition 异构 union 的类型收窄不足；这是测试/typecheck 门禁问题，尚未证明 R8 业务运行时失败。Severity：**HIGH**（fresh verify 未通过，无法进入浏览器验收）。

Remaining limitation：因 fresh verify FAIL，未执行或宣称 English Playwright、截图、E2E/业务运行时 PASS；真实 Directus Studio UI、CMS、数据库、权限、远程和部署仍未授权且未验证。

Handoff：返回 Sol → Terra 修复测试类型门禁后，沿同一 Task ID 重新执行 fresh verify，再由 Luna 执行 E2E 与截图；Luna 未修改实现或测试。

### XYY-20261021-01 R9 — Nova 缺陷修复最终独立复测

Task ID：`XYY-20261021-01`；Result：**PASS**。

Tests performed：

- fresh `npm run verify`（local loopback、dummy token、`VITEST_MAX_WORKERS=4`）：**exit 0**。typecheck **760 files / 0 errors / 0 warnings / 5 hints**；维护性 **925 files**；Vitest **150 files / 1070 tests passed**；assets、cache、build 均通过。
- Nova 定向回归：`sanitize`、英文 adapter、publication time、migration、contract、content-policy-sync、cms-setup 共 **7 files / 62 tests passed，exit 0**。
- 独立 visibility probe：零宽字符、soft hyphen、实体不可见正文在迁移写前产生 `incomplete_legacy_record` 且 **0 writes**；image-only 和 ZWJ emoji 内容有效。
- 独立 policy probe：`english_news` 始终为 `{ status: { _eq: 'published' } }`；中文 `news` 保持 `permissions: null`。
- 独立 schema probe：status/category choices 漂移和新增人工 required 字段均在写前报 issue，拒绝 apply **0 writes**；API 归一化形状可通过。
- English fixture Playwright：**9/9 passed，exit 0**，覆盖独立英文发布、中文 draft 独立公开、英文撤稿后中文仍公开及语言配对移除、future/archived/content/error、Unicode、sitemap 和响应式布局。
- `npm run format:check`、`git diff --check`：均 **exit 0**。
- 1440、390、360 三视口各生成 list/detail，共 **6 张截图**。

Evidence：[`pass-summary.md`](../output/english-news-admin/xyy-20261021-01/luna-r9/pass-summary.md)、[`npm-verify.log`](../output/english-news-admin/xyy-20261021-01/luna-r9/npm-verify.log)、[`r8-focused-vitest.log`](../output/english-news-admin/xyy-20261021-01/luna-r9/r8-focused-vitest.log)、[`nova-three-probes.log`](../output/english-news-admin/xyy-20261021-01/luna-r9/nova-three-probes.log)、[`english-news-playwright.log`](../output/english-news-admin/xyy-20261021-01/luna-r9/english-news-playwright.log)、六张截图、[`pending-gate-probe.log`](../output/english-news-admin/xyy-20261021-01/luna-r9/pending-gate-probe.log)。

Freeze：22 个应用文件（含 `src/lib/news-english-types.ts`、`src/lib/news-english-visibility.mjs`、`src/lib/sanitize-core.mjs`、`scripts/lib/content-policy-sync.mjs`）before/after hash 无差异；相关测试/夹具 hash 无差异；并行 Baidu 四文件 hash 无差异；HEAD before/after 均为 `984461e17dfcae7e7d1324a9fa530fb742133b2c`。`config/cms-contract.mjs` 仍保留 `pending_release_gate`。

Remaining risks：真实 Directus Studio 桌面/移动后台 UI、真实 CMS/schema/权限/数据库、远程部署及真机/Safari/Firefox 未获授权且未验证。本轮浏览器是本地 Chromium + mock CMS，不能等同后台 UI 验收；未执行任何外部写入。

Handoff：R9 PASS 交 Sol → Nova R2；Luna 未修改实现、未提交/推送/部署。

### XYY-20261021-01 R10 — 本地 Directus Studio 后台独立验收

Task ID：`XYY-20261021-01`；Result：**PASS（R10 本地 Studio UI 范围）**。

Tests performed：

- 目标为专用本地 `xyy-english-news-preview` Directus 12.1.1 + SQLite，地址 `http://127.0.0.1:8055/admin/`；使用提供的演示账号完成真实网页登录，未记录凭据。
- 桌面与移动浏览器均验证导航：内容组中 `文章` 下方紧邻 `英文文章管理`。
- 中文列表只显示 `中文文章草稿示例`；英文列表只显示 `English article draft example`。
- 中文/英文已有编辑表单和新建表单均独立展示完整字段：状态、标题、URL 标识、内容分类、内容摘要、正文内容、封面图片、发布时间。中文快照无 `title_en`、`summary_en`、`content_en`、`english_status`、`english_published_at`；英文快照无中文专属/旧配对字段。英文状态菜单精确显示 `已发布`、`草稿`、`已归档`。
- 1440×900 与 390×844 均完成列表、新建、编辑检查，共 **12 张截图**；未点击保存。

Regression coverage：R9 已实际完成的 fresh `npm run verify`（150 files / 1070 tests、exit 0）和 English fixture 9/9 证据保持不变；本轮针对真实本地 Studio 进行登录、菜单、列表隔离、四种表单和状态选项验收，不把前台 mock E2E 当作后台 UI 证据。

Evidence：[`ui-observation.md`](../output/english-news-admin/xyy-20261021-01/local-preview/luna/ui-observation.md)、[`chinese-create-final.snapshot.txt`](../output/english-news-admin/xyy-20261021-01/local-preview/luna/chinese-create-final.snapshot.txt)、[`chinese-edit.snapshot.txt`](../output/english-news-admin/xyy-20261021-01/local-preview/luna/chinese-edit.snapshot.txt)、[`english-create-390.snapshot.txt`](../output/english-news-admin/xyy-20261021-01/local-preview/luna/english-create-390.snapshot.txt)、[`english-edit.snapshot.txt`](../output/english-news-admin/xyy-20261021-01/local-preview/luna/english-edit.snapshot.txt)、[`english-status-options.snapshot.txt`](../output/english-news-admin/xyy-20261021-01/local-preview/luna/english-status-options.snapshot.txt)、[`console-final.log`](../output/english-news-admin/xyy-20261021-01/local-preview/luna/console-final.log)；截图位于同一 `local-preview/luna/` 目录，共 12 张。

Freeze：本地 Studio 验收前后 22 个应用文件 hash 无差异；并行 Baidu 四文件 hash 无差异；HEAD 为 `984461e17dfcae7d1324a9fa530fb742133b2c`；`config/cms-contract.mjs` 仍为 `pending_release_gate`。本轮未修改应用实现、测试、schema、文章或用户配置。

Remaining risks：本轮未触生产 CMS、数据库、权限、远程、部署或真实发布；真机/Safari/Firefox 未验证。控制台仍有本地 Directus 启动噪声（初始 `/auth/refresh` 400、favicon 404、WebGPU fallback 和 `Unexpected token '<'`），但未形成可见阻塞 UI；证据中已单列，未伪报“零 console error”。

Handoff：R10 本地 Studio UI PASS 交 Sol → Nova R2；Luna 未提交、推送、部署或外部写入。

### XYY-20261021-02 — 首页主标题文案独立验收

Task ID：`XYY-20261021-02`；Result：**PASS**。

Tests performed：

- 静态范围核对通过：`src/i18n/home-ui-zh.ts` 除 `hero.title` 与 `hero.titleAria` 外逐字保持；英文 `src/i18n/home-ui-en.ts` 无差异；本任务仅看到中文文案文件和既有首页标题断言文件的预期差异。
- 新标题精确为 `专注规模型鞋服品牌的仓配一体化解决方案。`；既有标题 E2E 核心断言使用相同精确 accessible name。
- `npx prettier --check src/i18n/home-ui-zh.ts tests/e2e/home-product.spec.ts`：exit 0；目标 `git diff --check`：exit 0。
- `PLAYWRIGHT_PORT=4321 PLAYWRIGHT_ARTIFACTS_DIR=output/home-headline/xyy-20261021-02/playwright npx playwright test tests/e2e/home-product.spec.ts --grep "homepage loads the shoe-apparel fulfillment message and primary CTA" --project=chromium`：**1 passed，exit 0**。
- 真实本地首页 `http://127.0.0.1:4321/` 返回 HTTP 200；1440×900 与 390×844 浏览器检查均读取到精确标题及 accessible name。两视口 `document.documentElement.scrollWidth` 分别为 1440、390，与 viewport 相等；标题两行子节点均完整落在标题边界内，未见裁切或横向溢出。

Evidence：[`home-1440.png`](../output/home-headline/xyy-20261021-02/home-1440.png)、[`home-390.png`](../output/home-headline/xyy-20261021-02/home-390.png)、[`desktop-snapshot.txt`](../output/home-headline/xyy-20261021-02/desktop-snapshot.txt)、[`mobile-snapshot.txt`](../output/home-headline/xyy-20261021-02/mobile-snapshot.txt)、[`desktop-geometry.json`](../output/home-headline/xyy-20261021-02/desktop-geometry.json)、[`mobile-geometry.json`](../output/home-headline/xyy-20261021-02/mobile-geometry.json)、[`home-product-targeted.log`](../output/home-headline/xyy-20261021-02/home-product-targeted.log)、[`static-checks.log`](../output/home-headline/xyy-20261021-02/static-checks.log)、[`diff-scope.json`](../output/home-headline/xyy-20261021-02/diff-scope.json)。

Remaining risks：按任务合同未运行完整 `npm run verify`、build 或无关 E2E；本地 4321 服务为已有预览，未启动、替换或修改。后台 8055、CMS、数据库、部署、推送和提交均未操作。本轮 Luna 未修改实现或测试，只新增本目录证据并追加本日志。

Handoff：XYY-20261021-02 首页主标题独立验收 PASS 交 Sol；当前任务仍未提交、推送或部署。

### XYY-20261021-03 — 公开新闻正文图片匿名浏览器独立复现

Task ID：`XYY-20261021-03`；Result：**FAIL（匿名 Chromium 公共渲染路径）**。

Expected：公开文章 `https://56xyy.com/news/morning-star-phase-2` 的封面与正文 6 张同源图片均应在滚动触发懒加载后正常解码显示。

Actual：

- 匿名 Playwright Chromium 390×844：封面 `/api/cms-assets/{uuid}` 返回 HTTP 200、`image/jpeg`，`naturalWidth=1080`；正文 6 张 `/assets/{uuid}.jpeg|png?...` 全部返回 HTTP 403、`application/json; charset=utf-8`，滚动后均为 `naturalWidth=0`。
- 匿名 Chromium 1440×900 复现同样结果：正文 **6/6 HTTP 403、0/6 解码**。
- 403 是 HTTP 响应而非 requestfailed；每次加载控制台记录 6 条 403，完整移动截图显示正文破图占位而封面和文字正常。

Reproduction：打开公开 URL，设置 390×844 或 1440×900，reload 后依次将每个 `article img` 滚入视口，等待懒加载，再记录 `currentSrc`、`naturalWidth`、响应 status/content-type。全程匿名、无 cookie/凭据，仅 GET。

Evidence：[`failure-summary.md`](../output/mobile-news-images/xyy-20261021-03/luna/failure-summary.md)、[`chromium-image-evidence.json`](../output/mobile-news-images/xyy-20261021-03/luna/chromium-image-evidence.json)、[`chromium-desktop-image-evidence.json`](../output/mobile-news-images/xyy-20261021-03/luna/chromium-desktop-image-evidence.json)、[`chromium-full-page-390.png`](../output/mobile-news-images/xyy-20261021-03/luna/chromium-full-page-390.png)、[`chromium-390.png`](../output/mobile-news-images/xyy-20261021-03/luna/chromium-390.png)、[`chromium-1440.png`](../output/mobile-news-images/xyy-20261021-03/luna/chromium-1440.png)、[`chromium-console.log`](../output/mobile-news-images/xyy-20261021-03/luna/chromium-console.log)、[`engine-availability.txt`](../output/mobile-news-images/xyy-20261021-03/luna/engine-availability.txt)。

Likely affected area：可观察边界是匿名资源交付路径差异：封面通过应用 `/api/cms-assets` 代理成功，正文 HTML 直接指向 `/assets` 并收到 Directus 403 JSON。初步指向匿名资产授权/交付路径不一致；精确修复归 Terra 源码追踪与原始 HTTP 证据判断。

Severity：**HIGH**，因公开文章正文 6 张图片对匿名 Chromium 用户全部不可用，符合用户反馈症状。

Remaining limitation：本机 Playwright WebKit 未安装，未下载依赖；无法控制真实 iPhone Safari 或 WiFi/4G。Chromium 结果不能冒充真实 Safari 结论。未操作 CMS、数据库、SSH、服务器、部署或实现；目标源码脏状态属于并行任务，Luna 未修改或回退。

Handoff：FAIL 返回 Sol，交 Terra 处理；待修复后沿同一 Task ID 复测。

### XYY-20261021-03 R1 — 本地修复 fresh verify FAIL（origin fixture 契约）

Task ID：`XYY-20261021-03`；Result：**FAIL**。

Expected：在指定 loopback/dummy 环境下 fresh `npm run verify` 通过后，继续安全定向回归与匿名 1440/390 正文 6 图 fixture E2E。

Actual：

- fresh `npm run verify` exit 1；typecheck **765 files / 0 errors / 0 warnings / 5 hints**，lint、维护预算 **929 files**、public assets/cache 检查完成。
- Vitest 达到 **151 files / 1075 tests**，其中 **1 failed**：`tests/unit/directus-assets-security.test.ts` 的 `authorizes inline body images only from published, canonical, already-visible articles`，第136行首个 inline asset 期望 `true`、实际 `false`。
- 因 fresh verify 失败，未继续宣称 build、相关安全门禁或新 Playwright 2 项通过。

Reproduction：

```sh
VITEST_MAX_WORKERS=4 DEPLOY_ENVIRONMENT=local PUBLIC_SITE_URL=http://127.0.0.1:4399 DIRECTUS_URL=http://127.0.0.1:9 PUBLIC_DIRECTUS_URL=http://127.0.0.1:9 DIRECTUS_CONTENT_TOKEN=dummy DIRECTUS_TOKEN=dummy ENABLE_DOMAIN_REDIRECTS=false XIANSUO_API_URL=http://127.0.0.1:9 XIANSUO_INGEST_TOKEN=dummy ASTRO_TELEMETRY_DISABLED=1 npm run verify
```

归因确认：失败单测 fixture 固定使用 `https://56xyy.com/assets/...`，而 required loopback verify 使 `news-rich-text` 默认 `SITE_URL` 为 `http://127.0.0.1:4399`，严格 origin allowlist 因此不收集该 ID。仅将同一 focused test 的 `PUBLIC_SITE_URL` 改为 `https://56xyy.com` 做无网络 probe 后，**1 file / 11 tests passed，exit 0**；证据见 `directus-assets-security-production-origin.log`。这是测试/environment contract mismatch，未修改测试或实现。

Evidence：[`failure-summary.md`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r1/failure-summary.md)、[`npm-verify.log`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r1/npm-verify.log)、[`npm-verify.exit`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r1/npm-verify.exit)、[`directus-assets-security-production-origin.log`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r1/directus-assets-security-production-origin.log)、[`hash-diff.json`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r1/hash-diff.json)。

Likely affected area：`tests/unit/directus-assets-security.test.ts` 的 production-origin fixture 与 loopback verify 环境不一致；新严格 parser 按当前站点 origin 拒绝该 hardcoded URL。Severity：**HIGH**（fresh verify 红灯，无法完成最终修复验收）。

Freeze：`fix-baseline/protected-hashes.json` 25 个保护文件及本任务 5 个业务 + 6 个测试/配置文件 before/after 均无差异；HEAD 未漂移。Luna 未修改实现/测试，未执行 CMS、数据库、SSH、部署、推送或外部写入。

Remaining limitation：R1 未运行新 Playwright 2 项及完整后续安全定向，不能宣称代理修复 PASS；WebKit/真机限制沿用此前记录。

Handoff：FAIL 返回 Sol → Terra，待 origin fixture/allowlist 契约明确修正后，沿同一 Task ID 重跑 fresh verify 与剩余门禁。

### XYY-20261021-03 R2 — 本地修复非字符串中文正文契约回归

Task ID：`XYY-20261021-03`；Result：**FAIL**。

Expected：已发布中文文章的 CMS `content` 若为非字符串非法响应，应在写入页面前明确拒绝/报错；不能被转换为空正文后继续渲染。按仓库规则，非法响应和契约错误不能由空值或回退静默隐藏。

Actual：`getNewsArticle()` 的 `isPublicNewsArticle()` 只校验 status、canonical slug 和发布时间，没有运行时校验 `content` 类型。对象正文可被接受；中文详情页随后调用 `rewriteNewsRichTextAssets(article.content)`，该 helper 对所有非字符串直接传 `''`，结果为长度 0 的空正文。对同一对象直接调用旧 `sanitizeRichText` 会抛 `TypeError: this.buffers[0].slice is not a function`，因此新路径改变了非法响应语义并隐藏了错误。

Reproduction：临时 Vitest probe（运行后已删除，未留下测试变更）`tests/unit/.luna-r2-non-string-content-probe.test.ts`：**1 file / 1 test passed，exit 0**，断言 `rewriteNewsRichTextAssets({ blocks: [...] }) === ''` 且 `sanitizeRichText(object)` 抛 `TypeError`。源代码行证据见 `non-string-content-source-lines.txt`；原始 probe 记录见 `non-string-content-vitest.log`。

Evidence：[`failure-summary.md`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r2/failure-summary.md)、[`non-string-content-vitest.log`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r2/non-string-content-vitest.log)、[`non-string-content-source-lines.txt`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r2/non-string-content-source-lines.txt)、[`npm-verify.exit`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r2/npm-verify.exit)。R2 fresh `npm run verify` 本身为 **exit 0**（typecheck 765 files / 0 errors / 0 warnings / 5 hints；Vitest 151 files / 1076 tests；build 完成），但该新增 adversarial probe 暴露现有测试未覆盖的内容契约缺口，不能据此宣称整体 PASS。

Likely affected area：`src/lib/directus-queries.ts` 的中文公开文章运行时验证、`src/lib/news-rich-text.ts` 的 route input handling，以及 `src/pages/news/[slug].astro` 的正文渲染边界。Severity：**HIGH**，因为合法发布时间的非法 CMS 正文可能在公开页面静默变为空白。

Freeze：Luna 未修改业务实现或持久测试；临时 probe 已删除。25 个 protected 文件与 11 个 R2 任务文件 before/after hash 均无差异，见 [`hash-diff.json`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r2/hash-diff.json)。已完成的 R2 fresh verify 结果仅作证据保留，后续格式、资产定向和 Playwright 未继续执行。未触 CMS、数据库、远程、部署或生产；WebKit/真机限制沿用此前记录。

Handoff：FAIL 返回 Sol → Terra，需实现侧明确非法中文 `content` 的拒绝策略并补回归后，沿同一 Task ID 重新复测。

### XYY-20261021-03 R3 — 非字符串正文修复与匿名图片代理最终独立复测

Task ID：`XYY-20261021-03`；Result：**PASS（R3 冻结范围）**。

Tests performed：

- R3 helper 定向回归：`tests/unit/news-rich-text.test.ts`、`tests/unit/sanitize.test.ts`、`tests/unit/directus-assets-security.test.ts`、`tests/unit/directus-assets-abort.test.ts`、`tests/unit/directus-assets.test.ts` 共 **5 files / 32 tests passed，exit 0**。对象、数组、数字均抛固定 `TypeError: news rich text content must be a string`；空字符串仍返回空内容；`collectNewsRichTextAssetIds(unknown)` 行为保持不变。
- fresh loopback/dummy `npm run verify`：**exit 0**；typecheck **765 files / 0 errors / 0 warnings / 6 hints**，lint 通过，维护性预算 **929 files**，public assets/cache 检查通过，Vitest **151 files / 1080 tests passed**，Astro server build 完成。
- `npm run format:check`、R3 目标文件 Prettier（含 `sanitize-core.mjs`、`news-rich-text.ts`、`config/public-site.mjs`）及目标 `git diff --check`：均 **exit 0**。
- `playwright.news-images.config.ts` 隔离 fixture：**2/2 passed，exit 0**。Chromium 1440 与 390 两个 viewport 各验证 6 张正文图经 `/api/cms-assets` 解码；匿名直接 `/assets` 为 403；proxy 为 200；draft/future 均 404 且未请求上游。
- `config/cms-contract.mjs` 仍为 `pending_release_gate`。

Evidence：[`focused-vitest.log`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r3/focused-vitest.log)、[`npm-verify.log`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r3/npm-verify.log)、[`npm-format-check.log`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r3/npm-format-check.log)、[`target-format-check.log`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r3/target-format-check.log)、[`news-images-playwright.log`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r3/news-images-playwright.log)、[`hash-diff.json`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r3/hash-diff.json)、[`pending-gate-check.log`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r3/pending-gate-check.log)。

Freeze：25 个 protected 文件 hash before/after 无差异；R3 预期的 `src/lib/news-rich-text.ts` 与 `tests/unit/news-rich-text.test.ts` 两项变更与 Terra 冻结一致，其余 R2 任务文件无差异；HEAD before/after 均为 `984461e17dfcae7e7d1324a9fa530fb742133b2c`。Luna 未修改实现或持久测试，未触 CMS、数据库、权限、远程、部署、提交或推送。

Remaining risks：WebKit 未安装且未下载，未验证真实 iPhone Safari/WiFi/4G；Playwright 仅为本地 Chromium mock CMS fixture，不能替代真机或生产验证。生产站点此前匿名 `/assets` 403 的实际修复部署状态仍未验证。

Handoff：R3 PASS 返回 Sol，交 Nova Review；无实现级失败待返工。

### XYY-20261021-03 R4 — srcset/English fields fresh gate FAIL

Task ID：`XYY-20261021-03`；Result：**FAIL**。

Expected：R4 的 srcset 选择、外链 fallback、English `id` 字段投影和匿名图片代理修复须通过 fresh loopback `npm run verify` 及后续格式/E2E 门禁。

Actual：定向回归先通过 **6 files / 49 tests，exit 0**，包含 srcset-only、foreign-src fallback、data URL/带逗号描述符、严格 query/token 清理、外链保留、draft/future 过滤，以及 `news`/`english_news` 显式字段投影和 `id` 校验；`parse-srcset` 根直接依赖为 **1.0.2**。但 fresh `npm run verify` 在维护性门禁失败，exit 1：`tests/unit/directus-assets-security.test.ts` 为 **221 行**，超过预算 **220 行**；维护性扫描 930 files 后停止，未进入完整 Vitest/build。

Reproduction：使用 R4 合同指定的 loopback/dummy 环境运行命令，原始结果见 [`npm-verify.log`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r4/npm-verify.log) 与 [`npm-verify.exit`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r4/npm-verify.exit)。

Evidence：[`failure-summary.md`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r4/failure-summary.md)、[`focused-vitest.log`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r4/focused-vitest.log)、[`parse-srcset-version.log`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r4/parse-srcset-version.log)、[`security-test-line-count.txt`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r4/security-test-line-count.txt)。

Likely affected area：`tests/unit/directus-assets-security.test.ts` 的测试文件预算；不应通过削弱断言或跳过门禁解决。Severity：**HIGH**，因为合同要求 fresh verify 完整通过。

限制与交接：Luna 未修改实现或测试；fresh verify 失败后未继续格式、E2E 或截图，也未触 CMS、数据库、权限、远程、部署、提交或推送。返回 Sol → Terra，待预算范围内的最小测试调整后沿同一 Task ID 重跑。

### XYY-20261021-03 R5 — 维护预算修复后最终独立复测

Task ID：`XYY-20261021-03`；Result：**PASS（R5 冻结范围）**。

Tests performed：

- 预算快检：`npm run check:maintainability` **930 files / exit 0**；`tests/unit/directus-assets-security.test.ts` 当前 **219 行**。R4→R5 非空内容 SHA-256 保持 `79755a796c7de733ba231c975b7e007f7509bf4ffcad191848a6651f36eb6b82`，仅空白收敛。
- Fresh loopback/dummy `npm run verify`：**exit 0**；typecheck **766 files / 0 errors / 0 warnings / 6 hints**，lint 通过，维护性 **930 files**，public assets/cache 检查通过，Vitest **151 files / 1082 tests passed**，Astro server build 完成。
- 单次 verify 日志中 Vitest 运行期间出现一行中间 `Terminated`，同一进程随后继续完成 151/1082、build 并 exit 0；没有重试或第二次运行，详见 `termination-observation.md`。
- `npm run format:check`、目标 Prettier（含 `.mjs`、`package.json`、`package-lock.json`、config、parse-srcset 类型声明）及目标 `git diff --check`：均 **exit 0**。
- `playwright.news-images.config.ts` 隔离图片 fixture：**2/2 passed，exit 0**；Chromium 1440/390 两视口各 6 图经 proxy 解码，直接 `/assets` 403，draft/future 404 且不请求上游。
- R4 已通过的 6 files / 49 focused tests 按合同复用，未重复运行。

Regression coverage：R4 focused evidence 覆盖 srcset-only、foreign-src fallback、规范 `parse-srcset` 选择、data URL/逗号描述符、严格 UUID/origin、query/token 清理、外链保留、中文/英文公开字段及 `id` 投影、draft/future gating；R5 fresh verify 覆盖全量回归与 build。

Evidence：[`npm-verify.log`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r5/npm-verify.log)、[`termination-observation.md`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r5/termination-observation.md)、[`npm-format-check.log`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r5/npm-format-check.log)、[`target-format-check.log`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r5/target-format-check.log)、[`news-images-playwright.log`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r5/news-images-playwright.log)、[`hash-diff.json`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r5/hash-diff.json)、[`package-direct-dependency-diff.txt`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r5/package-direct-dependency-diff.txt)、[`pending-gate-check.log`](../output/mobile-news-images/xyy-20261021-03/fix-luna-r5/pending-gate-check.log)。

Freeze：25 个 protected 文件与本轮 **14 个任务文件** before/after hash 均无差异；R5 预期仅测试空白调整，非空代码 hash 保持；`parse-srcset` 仅以 1.0.2 作为 package/package-lock 根直接依赖，未见其他依赖树变更；HEAD before/after 均为 `984461e17dfcae7e7d1324a9fa530fb742133b2c`；`config/cms-contract.mjs` 仍为 `pending_release_gate`。Luna 未修改实现、测试或依赖，未触 CMS、数据库、权限、远程、部署、提交或推送。

Remaining risks：WebKit 未安装且未下载，未验证真实 iPhone Safari/WiFi/4G；Playwright 为本地 Chromium mock CMS fixture，不能替代真机或生产验证。生产站点此前匿名 `/assets` 403 的部署后状态仍未验证。

Handoff：R5 PASS 返回 Sol，交 Nova Review。

### XYY-20261021-04 — GitHub 同步前 Luna 独立门禁

Task ID：`XYY-20261021-04`；Result：**PASS（推送前验证范围）**。

Tests performed：

- 以合同指定 loopback/dummy 环境执行 fresh `npm run verify`：**exit 0**。typecheck **766 files / 0 errors / 0 warnings / 6 hints**，lint 通过，维护性 **930 files**，public assets/cache 检查通过，Vitest **151 files / 1082 tests passed**，Astro server build 完成。
- `npm run format:check`：**exit 0**。
- 候选新增/敏感格式目标（`config`/`scripts` `.mjs`、`package.json`/`package-lock.json`、Playwright config、`src/types/parse-srcset.d.ts`、新闻资产/英文分离测试与 fixtures）Prettier：**exit 0**。
- 候选 scoped `git diff --check`：**exit 0**。
- 既有英文 9 项、首页及图片 2 项浏览器证据按合同复用，未重复运行无关 E2E 或下载浏览器依赖。

Freeze and scope：合同候选清单 **63 files**，与 baseline 清单精确一致；baseline before/after hash **0 mismatches**，非 docs 文件也为 **0 mismatches**。HEAD before/after 均为 `984461e17dfcae7e7d1324a9fa530fb742133b2c`。`config/cms-contract.mjs` 仍为 `pending_release_gate`。本轮单次 verify 日志有 Vitest 期间中间 `Terminated` 行，但同一进程随后完成 151/1082、build 并 exit 0，未重试；详见 `termination-observation.md`。

Evidence：[`scope-summary.md`](../output/git-sync/xyy-20261021-04/luna/scope-summary.md)、[`hash-scope-before.json`](../output/git-sync/xyy-20261021-04/luna/hash-scope-before.json)、[`hash-scope-after.json`](../output/git-sync/xyy-20261021-04/luna/hash-scope-after.json)、[`npm-verify.log`](../output/git-sync/xyy-20261021-04/luna/npm-verify.log)、[`npm-format-check.log`](../output/git-sync/xyy-20261021-04/luna/npm-format-check.log)、[`target-format-check.log`](../output/git-sync/xyy-20261021-04/luna/target-format-check.log)、[`diff-check.log`](../output/git-sync/xyy-20261021-04/luna/diff-check.log)、[`pending-gate-after.log`](../output/git-sync/xyy-20261021-04/luna/pending-gate-after.log)。

Remaining risks：Luna 未执行 GitHub fetch、commit、push 或远端回读；未验证 hosted CI 运行结果。Sol 仍需在 Nova Review 后核对准确远端、提交范围、普通 push 及 GitHub 状态。未触生产站点、CMS、数据库、权限或部署。

Handoff：推送前独立门禁 PASS 返回 Sol，交 Nova 审阅；Luna 未修改实现或测试。

### XYY-20261022-02 — PDF SEO 等值验证准备（等待 Sol handoff）

Task ID：`XYY-20261022-02`；Result：**PREPARED / WAITING_FOR_HANDOFF**。本阶段仅冻结源 PDF 基线，未对 Terra 实施运行测试、构建或给出实现 PASS/FAIL。

Tests performed：

- `pdf-equivalence.py` 语法检查通过（`ast.parse`）。脚本固定使用 Poppler `pdfinfo`、`pdftotext`、`pdftoppm` 与 PIL；解析器兼容当前 Poppler 无括号 page-size label 的输出。
- 运行 30dpi 全页源基线命令，14 个源 PDF 共 **187 页**；逐页保存 PDF Info/XMP、页尺寸/旋转、UTF-8 layout 文本 SHA-256、RGB 像素 SHA-256 与 PNG SHA-256。
- `source-hashes.json` 共 35 条保护记录；本次源 PDF 14 条均核对且 **14/14 匹配**。每期页数为 `9,9,8,9,8,16,16,16,16,10,16,18,16,20`。
- 保存 **29 张**代表页 PNG（每期首/中间页，第14期附末页）供后续视觉复核。

Evidence：[`prep-summary.json`](../output/seo/xyy-20261022-02/luna/prep-summary.json)、[`pdf-equivalence.py`](../output/seo/xyy-20261022-02/luna/pdf-equivalence.py)、[`baseline-manifest.json`](../output/seo/xyy-20261022-02/luna/baseline/baseline-manifest.json)、[`代表页目录`](../output/seo/xyy-20261022-02/luna/baseline/representative/)。原始逐页文本、渲染图和 XMP 分别位于同一 baseline 目录下的 `text/`、`render-30dpi/`、`metadata/`。

Remaining risks：尚未核验生成客户端 PDF 的 metadata、XMP 冲突、页尺寸/文本/像素等值或 URL 下载产物；这些必须在 Sol 明确 Terra 完成交接后执行。未触 CMS、数据库、远程、部署、提交或推送。

Handoff：基线准备完成，返回 Sol，等待实现交接后再运行 compare。

### XYY-20261022-02 — PDF SEO 构建与等值独立验收

Task ID：`XYY-20261022-02`；Result：**PASS**。

Tests performed：

- Fresh loopback/dummy `npm run verify`：**exit 0**；`astro check` 768 files、0 errors/0 warnings/6 hints，维护性、资产与 cache patch 检查通过；Vitest **152 files / 1089 tests passed**；Astro build 完成并在实际 `dist/client/senlinqikan/pdf/` 生成 14 期 PDF。日志含一行中间 `Terminated`，同一进程随后完成全部测试并正常构建退出 0，原样保留在证据中。
- 目标 Prettier（含 `package.json`、`package-lock.json`）、ESLint 与 `git diff --check` 均 exit 0；定向 `whitepaper-pdf-metadata.test.ts` 为 **1 file / 7 tests passed**。
- 独立 `pdf-equivalence.py compare`：14/14 期、187/187 页 PASS；逐页页数、尺寸、旋转、UTF-8 layout 文本和 30dpi RGB 像素哈希一致。14 期 PDF Info Title/Author/Subject 均精确符合 JSON，XMP 均为空且无冲突；29 张生成代表页已保存供视觉 QA。
- 非默认第二输出目录独立生成后，14/14 文件与首次 Astro build 制品字节及 SHA-256 一致。
- 保护清单 **35/35** 哈希无漂移；源 PDF、JSON、OCR/审阅来源未改。
- 独立负例 PASS：源/目标 symlink 目录重叠拒绝、hardlink 目标原子替换且源文件保持、非法 JSON 拒绝；定向单测另覆盖目标 PDF symlink、缺失源、坏 hash、非法 PDF、签名 PDF 拒绝。
- 本地静态 HTTP 夹具 `GET /senlinqikan/pdf/14.pdf`：HTTP 200、`application/pdf`，21,241,218 bytes，下载 SHA-256 与构建制品一致。

Regression coverage：构建 hook/client 输出路径、14 期元数据与 XMP 清理、源保护、页级内容/几何/渲染等值、确定性双输出、路径隔离、原子替换、坏输入 fail-closed 及匿名 loopback 下载均已覆盖；未执行页面 UI/移动端 E2E，符合合同排除项。

Evidence：[`final-summary.json`](../output/seo/xyy-20261022-02/luna/final-summary.json)、[`npm-verify.log`](../output/seo/xyy-20261022-02/luna/npm-verify.log)、[`comparison-result.json`](../output/seo/xyy-20261022-02/luna/compare-first/comparison-result.json)、[`determinism-result.json`](../output/seo/xyy-20261022-02/luna/determinism-result.json)、[`protected-hash-result.json`](../output/seo/xyy-20261022-02/luna/protected-hash-result.json)、[`independent-negative.log`](../output/seo/xyy-20261022-02/luna/independent-negative.log)、[`http-pdf-result.json`](../output/seo/xyy-20261022-02/luna/http-pdf-result.json)。生成代表页位于 [`compare-first/representative/`](../output/seo/xyy-20261022-02/luna/compare-first/representative/)。

Remaining risks：验证仅限本地 loopback/dummy 环境，未验证生产部署、外部 CMS/数据库或真实下载链路；verify 中间 `Terminated` 行虽未影响最终 exit 0，仍保留为运行观察。

Handoff：Luna 独立验收 PASS 返回 Sol，交 Nova Review；Luna 未修改实现、测试或生产环境。

### XYY-20261022-03 — 联系表单国家或地区独立验证准备

Task ID：`XYY-20261022-03`；Result：**PREPARED / WAITING_FOR_FREEZE**。Terra 尚未冻结，本阶段只完成合同、基线和验证命令准备，未对未冻结源码运行验收。

准备内容：

- 以 [`output/contact-country/xyy-20261022-03/sol/baseline.json`](../output/contact-country/xyy-20261022-03/sol/baseline.json) 为冻结基线，SHA-256 为 `325e63ff468162c455f50b7f1351315d38fc72ddd0a2a91f18b62dc5db762d9a`，记录 HEAD `3111bd37a76a80f73a5780c084d40017c2b434c8` 与 11 个既有脏路径 hash。
- 保留 Task02 的 35 条来源哈希与五个实现文件 hash；当前只读核对为 **35/35 来源匹配、0 mismatch**，未修改 Sol 基线或 Task02 证据。
- 准备 fresh `npm run verify` 的 loopback/dummy CMS、Xiansuo、origin 环境，遥测关闭、`VITEST_MAX_WORKERS=3`；准备 contact 目标单测、双语 contact E2E、1440/390 视口、空 country 无请求且聚焦、有效 country payload、失败保留/成功重置、无横溢断言。
- 记录命令与禁止条件于 [`commands.txt`](../output/contact-country/xyy-20261022-03/luna/commands.txt)，准备摘要于 [`prep-summary.json`](../output/contact-country/xyy-20261022-03/luna/prep-summary.json)。

限制：未运行 `npm run verify`、contact 单测、Playwright/浏览器、真实 POST、CMS/数据库、远程、提交、推送或部署；待 Sol 明确 Terra 冻结交接后再开始独立验收。

Handoff：准备完成，返回 Sol，等待冻结交接。

补充准备：已写入独立浏览器 probe [`contact-country-browser-probe.mjs`](../output/contact-country/xyy-20261022-03/luna/contact-country-browser-probe.mjs)，SHA-256 为 `901de093e141f7f0ff53d6e7cef88acac97024bbd67e3acce09939f96d835fa1`。脚本固定要求 loopback base URL，覆盖 zh/en × 1440/390 截图、country 必填/autocomplete/maxlength 属性、空值无 POST 且聚焦、有效 POST 带 `countryOrRegion`、mock 503 保留、mock 200 重置、无横溢与 console/pageerror，并拦截全部非 loopback 请求；脚本**尚未运行**。同时将 `EnglishPrivacy.astro`、`ContactPrivacyConsent.astro`、`contact-enquiry.ts` 与 `consultation-service-finder.spec.ts` 加入冻结后复核清单。

### XYY-20261022-03 — 联系表单国家或地区独立验收

Task ID：`XYY-20261022-03`；Result：**PASS**。

Tests performed：

- 冻结核对：EnglishPrivacy hash `571ee7b20a3998cf5d98c65a10dd23efe5d75487e8922b7d9850cfe5ef9c4e2c`、contracts hash `3bd29aad466b4757404434eee7356d28e8b81f90e5de129b8083fa77134c5a90` 均与 Terra 新 freeze 一致；Task03 Terra freeze 23/23 无漂移。
- Fresh loopback/dummy `npm run verify`：最终 `VITEST_MAX_WORKERS=4` exit 0；typecheck 769 files、0 errors/0 warnings/6 hints，153 test files/1102 tests passed，lint、维护性、资产/cache 检查和 Astro build 完成。首轮 workers=3 因无关既有 `cms-initial-case-content` 5 秒测试超时 exit 1（152/153 files、1101/1102 tests），原始日志保留；未改断言、超时或实现，workers=4 复核完成完整 gate。
- Contact 目标单测：**12 files / 111 tests passed，exit 0**，含新增 `contact-country-region.test.ts`。
- 相关 E2E：contact mobile/recovery/conversion/English、consultation service finder、contracts 共 **150 passed、4 skipped、0 failed，exit 0**。4 个 skip 是 `contracts.spec.ts` 明确限定 Chromium 的语义/依赖/SSR 场景，在 mobile project 条件跳过；Chromium 已执行这些场景。
- 独立 browser probe：**20/20 PASS**，覆盖 zh/en × 1440/390；验证 country required/autocomplete/maxlength、空值无 POST 且聚焦、有效 POST 带 `countryOrRegion`、mock 503 保留、mock 200 重置、无横溢、console/pageerror。共 0 个外部请求；4 条 503 resource console 均为受控 `expectedConsole`，其他 console/pageerror 为 0。截图已保存 4 张：zh/en 各 1440 与 390。
- 全量 `npm run format:check`、`git diff --check`：均 exit 0。
- Task02 保护核对：35/35 来源 hash、5/5 核心实现 hash 匹配；0 mismatch。

Regression coverage：中英文客户端字段与服务端校验、country trim/边界、storage 六字段白名单与 message 组装、隐私必填信息、失败保留/成功重置、模板 1100 限制与历史 1200 断言、桌面/移动布局、无横溢及受控 loopback 请求均已覆盖。

Evidence：[`final-summary.json`](../output/contact-country/xyy-20261022-03/luna/final-summary.json)、[`npm-verify-w4.log`](../output/contact-country/xyy-20261022-03/luna/npm-verify-w4.log)、[`npm-verify.log`](../output/contact-country/xyy-20261022-03/luna/npm-verify.log)、[`contact-unit.log`](../output/contact-country/xyy-20261022-03/luna/contact-unit.log)、[`contact-e2e.log`](../output/contact-country/xyy-20261022-03/luna/contact-e2e.log)、[`browser-probe/result.json`](../output/contact-country/xyy-20261022-03/luna/browser-probe/result.json)、[`hash-check.json`](../output/contact-country/xyy-20261022-03/luna/hash-check.json)、[`format-check.log`](../output/contact-country/xyy-20261022-03/luna/format-check.log)、[`diff-check.log`](../output/contact-country/xyy-20261022-03/luna/diff-check.log)。截图位于 [`browser-probe/screenshots/`](../output/contact-country/xyy-20261022-03/luna/browser-probe/screenshots/)。

Remaining risks：验证仅限本地 loopback/dummy 环境，未执行真实询盘、生产、CMS、数据库、部署、提交或推送；浏览器使用本地 Chromium，未声称真实设备 Safari 行为。首轮 workers=3 的超时仍作为环境观察保留，最终 workers=4 完整通过。

Handoff：Luna 独立验收 PASS 返回 Sol，交 Nova Review；Luna 未修改实现、持久测试或生产环境。

### XYY-20261022-05 — 联系表单字段可见性验证准备

Task ID：`XYY-20261022-05`；Result：**PREPARED / WAITING_FOR_FREEZE**。Terra 尚未冻结，本阶段未访问本地预览、未运行 E2E/格式/diff/verify，也未修改实现。

已准备独立 probe [`contact-visible-browser-probe.mjs`](../output/contact-visible/xyy-20261022-05/luna/contact-visible-browser-probe.mjs)，SHA-256：`4cc6102607cd0bacb17a3bd1788ee4abc93355961497aee7220f2a219fa5ba54`。冻结后使用 4 个独立 context 覆盖 zh/en × 1440/390，断言公司/次联系字段默认可见且唯一、无 `details` 折叠区、字段 DOM 顺序在 service/message 之前、locale-specific required/optional 语义、缺 country 无 POST 且聚焦、mock 503 保留、mock 200 重置、无横溢、全部非 loopback 请求拦截及 4 张截图。所有 POST 均由 probe mock，base URL 强制 loopback。路由按实时 mode getter 切换 missing/failure/success，并保留原始 locator 让重复字段触发严格失败；本次仅修改 ignored probe，未运行验证。

证据：[prep-summary.json](../output/contact-visible/xyy-20261022-05/luna/prep-summary.json)、[commands.txt](../output/contact-visible/xyy-20261022-05/luna/commands.txt)。

Handoff：准备完成，返回 Sol，等待 Terra freeze。

### XYY-20261022-08 — Nova 脚本 guard 最小返测

Task ID：`XYY-20261022-08`；Result：**PASS_GUARD_RETEST_WITH_CMS_APPLY_BLOCKED**。

针对 Nova 指出的脚本问题完成独立最小返测，未重复源包、迁移单测或全套 release 检查。最终 `stage-cms-runtime.py` SHA-256 为 `830676d153c5bde120a14b2ccf38a703f04752c43a6021be2c82d3a5f0fda051`，`cms-operation.py` 为 `3a247bd3b1c09fe1138072c3030d1abbd1f82f36fbea15bad2c1745911d9665c`，新增 `run-cms-operation.py` 为 `f18c57bfd77e60e956a7a4372366cc54e36d7d4fa2b36148e5b793f07bd68d59`；私有 helper 为 `3df8a4ea3226d2fd3d2fefe70d790ac93ac8f3cced33d22d8f66afd0daf5b22e`，目录/文件权限 0700/0600。四个脚本 AST 与临时目录 `py_compile` 均 PASS。

`-O` 与 `-OO` 下 stage、operator、runner、helper 均在读文件、写证据、subprocess 或远程操作前以 exit 1 拒绝。stage 的 archive/manifest 字节篡改、manifest/archive 不一致、helper hash 篡改、helper 0644、helper 父目录 0755 五个临时 fixture 均拒绝，mock subprocess 调用均为 0。runner 的 Luna 仅 `verify`、固定 manifest/helper/operator、证据 `open('x')` 不覆盖/不自动重试等 guard 通过；无效 owner/mode 入口拒绝。operator 的 renderer `create/update/delete/share` 四项均要求无权限或 `access: none`，负向 guard 静态复核通过，并保留 NoRedirect。

本轮未执行真实 stage、CMS preview/apply/verify、远程、数据库、真实询盘、部署或 `verify:release`；CMS status 继续 pending，交 Nova 重审 runtime-stage 与 CMS preview。证据：[`retest-summary.json`](../output/release/xyy-20261022-08/luna/retest-summary.json)、[`scripts-compile-ast.json`](../output/release/xyy-20261022-08/luna/scripts-compile-ast.json)、[`optimized-guard.log`](../output/release/xyy-20261022-08/luna/optimized-guard.log)、[`stage-guard-harness.json`](../output/release/xyy-20261022-08/luna/stage-guard-harness.json)、[`permission-runner-guard-check.json`](../output/release/xyy-20261022-08/luna/permission-runner-guard-check.json)。

Handoff：Nova 修复的脚本 guard 返测通过，CMS apply 仍未获 Luna 放行。

### XYY-20261022-08 — CMS stage R3 最小静态复核

Task ID：`XYY-20261022-08`；Result：**PASS_STAGE_ONLY_STATIC_R3**。

R2 的 `scp exit255` 原因与 Sol 证据一致：`yanjiang` 无法穿过已有 root:root 0750 的 `/data/xyy/ops`；R2 incoming 为空、目标目录不存在、current 未变、CMS 请求/写入为 0，未 cleanup 或自动重试。R3 当前 `stage-cms-runtime.py` SHA-256 为 `d3b37ebce2e4386044b62fd59e88c8eb4a55822191953f2fa8f099943173c4a8`，与 R2 `830676d...` 的唯一内容差异是 `INCOMING` 从 `/data/xyy/ops/english-news-20261022-08-incoming` 改为 `/data/xyy/upload-english-news-20261022-08`。

本地 AST/临时 `py_compile`、`-O/-OO` 显式拒绝、硬绑定 archive/manifest/helper SHA、嵌入 remote optimize guard 均通过。只读回读的 R2 父路径证据显示 `/data/xyy` root 0755 可供上传用户 traversing，`/data/xyy/ops` root 0750 仍由 root helper 保护。结论是 **可供 Nova 批准后执行 stage-only 尝试**；Luna 未重新连接远程、未执行 scp/stage、CMS preview/apply/verify、数据库或部署，因此不代表远程或 release PASS。

证据：[`cms-stage-r3-summary.json`](../output/release/xyy-20261022-08/luna/cms-stage-r3-summary.json)、[`stage-r3-check.json`](../output/release/xyy-20261022-08/luna/stage-r3-check.json)、[`stage-r3-optimized.log`](../output/release/xyy-20261022-08/luna/stage-r3-optimized.log)、[`stage-r3-parent-evidence.json`](../output/release/xyy-20261022-08/luna/stage-r3-parent-evidence.json)、[`cms-stage-r2-failure.json`](../output/release/xyy-20261022-08/sol/cms-stage-r2-failure.json)。Web ops `deploy.py` 缺少 `sys` 导入的 HIGH FAIL 仍见 [`web-ops-summary.json`](../output/release/xyy-20261022-08/luna/web-ops-summary.json)。

Handoff：返回 Sol，等待 Nova 对精确 R3 stage-only 脚本批准；不解除 CMS/release 闸门。

### XYY-20261022-08 — Web ops 执行器独立前置复核

Task ID：`XYY-20261022-08`；Result：**FAIL**。

本轮仅复核 Web ops 执行器与离线合同测试，未执行最终构建、远程上传、远程部署、CMS 操作或 `verify:release`。`ops-freeze.json` 中 9 项文件哈希逐项匹配；实际基线 inventory 为 1044 文件，额外百度验证页保留且哈希匹配；GitHub main/native 两父提交追溯、artifact SHA 参数绑定、隔离 `npm ci --omit=dev`、vendor/capacity 输入、50032 smoke、非 Web 服务 PID guard、回退、tar 路径/symlink 检查、无 `/healthz` 和真实 POST 标记均通过静态复核。Terra 3 项合同测试、freeze Node syntax、`build-package.py --check-inputs` 均 exit 0；4 个 Python 文件 AST/临时 `py_compile` 通过。

发现阻断缺陷：`output/release/xyy-20261022-08/terra/ops/deploy.py` 使用 `sys.flags.optimize`，但文件没有 `import sys`。因此普通入口以及 `python3 -O`、`python3 -OO` 都在第 361 行抛出 `NameError: name 'sys' is not defined`；`-O/-OO` 没有按合同要求执行显式拒绝 guard。该缺陷影响 release runner 入口，Severity：**HIGH**。FAIL 格式的 Expected/Actual/Reproduction/Evidence/Likely affected area 已写入 [`web-ops-summary.json`](../output/release/xyy-20261022-08/luna/web-ops-summary.json)。

证据：[`web-ops-summary.json`](../output/release/xyy-20261022-08/luna/web-ops-summary.json)、[`web-ops-independent-check.json`](../output/release/xyy-20261022-08/luna/web-ops-independent-check.json)、[`web-ops-contract-tests.log`](../output/release/xyy-20261022-08/luna/web-ops-contract-tests.log)、[`web-ops-static.log`](../output/release/xyy-20261022-08/luna/web-ops-static.log)、[`deploy-entrypoint-failure.log`](../output/release/xyy-20261022-08/luna/deploy-entrypoint-failure.log)、[`web-ops-compile.json`](../output/release/xyy-20261022-08/luna/web-ops-compile.json)。

Handoff：返回 Sol；Terra 需在原 Task ID 修复/确认 `deploy.py` 的 `sys` 导入后，由 Luna 仅复测该失败项。Web ops 不得视为 release PASS。

### XYY-20261022-08 — CMS 候选前置独立验收

Task ID：`XYY-20261022-08`；Result：**PASS_PREFLIGHT_WITH_CMS_APPLY_BLOCKED**。

候选 `/home/yj/data/xyy-native-update-20261022-08` 的冻结状态为 `CANDIDATE_FROZEN_FOR_LUNA_NOVA`。独立核对 HEAD `d498d984ae4ece0e270db6b3951acf41a69ca43f`、准确 GitHub origin、14/14 冻结路径哈希、14 路暂存路径及无未暂存差异均匹配；主 main/native 兼容路径仍由冻结清单保留。候选实际执行 `npm audit --omit=dev` exit 0，输出 `found 0 vulnerabilities`。

定向迁移回归 `VITEST_MAX_WORKERS=3 npx vitest run tests/unit/news-publication-time.test.ts tests/unit/english-news-separation-migration.test.ts` 为 2 files / 21 tests passed，exit 0。独立运行包核对为 762/762 regular files、16 个依赖包，archive、manifest、候选源/依赖闭包哈希全匹配；无 symlink、hardlink、危险路径或敏感文件名。Terra 已生成的 source/runtime CLI 与 read-policy mock loopback 输出由本次脚本独立比较，migration 与 policy 均等值且四个 exit code 均为 0。

最终 Sol 脚本哈希：`stage-cms-runtime.py` 为 `1930c7a6301e0f2c99b78719a922972990cc529684e30fd900f32fbe9e55583a`，`cms-operation.py` 为 `02c4194d02f732fbd14e0f308b61844de66a45d1cf56526a28edb50608acae4b`；两者 AST 解析均 PASS。静态 guard 审阅确认固定新 ECS 目标、受限父目录、归档/manifest 全量校验、无 symlink/hardlink、root/l4/0700 运行目录、精确 loopback Directus、禁止重定向、preview/apply CAS 与权限/旧值回读断言。

真实 CMS status 仍为 pending；Luna 未执行远程连接、运行包传输、CMS preview/apply/verify、数据库、真实询盘、部署或 `verify:release`。两项需 Nova/Sol 处理的真实运行风险已记录在 [`cms-script-review.json`](../output/release/xyy-20261022-08/luna/cms-script-review.json)：apply 的 migration 与 read-policy 是分开的写操作，子步骤失败时明确不自动 rollback/retry；运行包若在逐文件写入期间中断会留下部分目标并由下次 no-existing guard 阻断，需人工清理/恢复流程。CJS top-level-await bundle 失败按冻结记录保留，验收对象为原样 `.mjs` runtime 包。

证据：[`final-summary.json`](../output/release/xyy-20261022-08/luna/final-summary.json)、[`candidate-freeze-check.json`](../output/release/xyy-20261022-08/luna/candidate-freeze-check.json)、[`candidate-npm-audit.log`](../output/release/xyy-20261022-08/luna/candidate-npm-audit.log)、[`migration-focused.log`](../output/release/xyy-20261022-08/luna/migration-focused.log)、[`runtime-equivalence-check.json`](../output/release/xyy-20261022-08/luna/runtime-equivalence-check.json)、[`runtime-equivalence-check.log`](../output/release/xyy-20261022-08/luna/runtime-equivalence-check.log)、[`cms-scripts-syntax.log`](../output/release/xyy-20261022-08/luna/cms-scripts-syntax.log)。

Handoff：候选前置证据交 Sol，供 Nova 审阅 runtime-stage 与 CMS preview；CMS apply 继续阻断，未宣称发布或生产 CMS 通过。

### XYY-20261022-06 — 中文国际电话格式独立验收

Task ID：`XYY-20261022-06`；Result：**PASS**。

Tests performed：Terra freeze 15 文件 SHA-256 逐项匹配，hash compare exit 0；相关 contact 单测 12 files / 114 tests passed；本地 `http://127.0.0.1:4321` 独立 probe 覆盖 zh/en × 1440/390，4/4 PASS。中文初始 phone 为空且无 `+86`，国内 `13800138000` 无 POST 并聚焦 phone，`+1`、`+44`、`+81` 均以原格式进入 mock payload；英文 phone 为空可提交，`+44` 可提交；country/email/phone required 语义、maxlength 40、国际 placeholder/help、Task05 默认可见字段与无横溢均通过。所有非 loopback 请求为 0，所有 loopback POST 均被拦截，只有 `/api/contact` 由 probe mock；四张截图已保存。

Regression coverage：contact recovery 缺 country/invalid focus 8 passed；English invalid 2 passed；conversion 中文提交 2 passed，实际成功提交/失败响应与 honeypot 用例双 project 4 passed；consultation template 与失败重试 4 passed。该组最小相关 E2E 合计 20 passed、0 failed。目标 Prettier check exit 0、`git diff --check` exit 0、freeze hash compare exit 0。未运行 full verify/build，符合合同范围。

证据：[`final-summary.json`](../output/contact-international/xyy-20261022-06/luna/final-summary.json)、[`contact-unit.log`](../output/contact-international/xyy-20261022-06/luna/contact-unit.log)、[`browser-probe/result.json`](../output/contact-international/xyy-20261022-06/luna/browser-probe/result.json)、[`freeze-sha256-current.txt`](../output/contact-international/xyy-20261022-06/luna/freeze-sha256-current.txt)。最终 probe SHA-256：`e978ac095c155a1268cc39583e412bf2098a91f10c6b38d248e550e9b46097f8`。

Remaining risks：receiver repository 仍为国内-only，本地 mock 仅证明页面/本地 API 保留国际格式，不证明真实接收端落库或生产兼容；未访问真实 receiver、CMS、数据库或生产环境，未运行完整 verify/build。首次 hash 提取命令因带入 freeze 后续说明文字返回 1，严格截取 15 行 hash 后 compare exit 0，未发现文件漂移。

Handoff：Luna 独立验收 PASS 返回 Sol，供 Nova Review。

### XYY-20261022-07 — GitHub 同步前独立门禁

Task ID：`XYY-20261022-07`；Result：**PASS**。

Tests performed：基于 `145581cfa1ff883ef6c59f6db3862184c44903b0` 的 23 路径范围核对通过，实际 status 为 23/23，17 个非文档文件均在合同范围。Fresh loopback/dummy `npm run verify` 使用 `VITEST_MAX_WORKERS=4`、遥测关闭，exit 0；typecheck、lint、维护性、资源/cache 检查、153 个 test files / 1105 tests 与 build 均完成。全量 `npm run format:check` exit 0，`git diff --check` exit 0。

Hash coverage：基线 22/22 文件匹配、17/17 非文档匹配；Task06 freeze 15/15 匹配；Task05 `ContactForm.astro` 与四份相关 E2E/helper 保护 hash 保持。Task05/06 已有浏览器与针对性 E2E 证据按精确 hash 条件复用，未重复无关浏览器测试。

Evidence：[`final-summary.json`](../output/git-sync/xyy-20261022-07/luna/final-summary.json)、[`npm-verify.log`](../output/git-sync/xyy-20261022-07/luna/npm-verify.log)、[`format-check.log`](../output/git-sync/xyy-20261022-07/luna/format-check.log)、[`hash-check.json`](../output/git-sync/xyy-20261022-07/luna/hash-check.json)、[`freeze-check.json`](../output/git-sync/xyy-20261022-07/luna/freeze-check.json)、[`scope-check.json`](../output/git-sync/xyy-20261022-07/luna/scope-check.json)。

Remaining risks：Luna 未执行 commit/push/deploy 或任何真实 receiver、CMS、数据库操作；本地 receiver 国内-only 限制仍是发布前兼容闸门。Sol 已报告基线 GitHub CI 的 `npm audit --omit=dev` 失败（sanitize-html 与 Vite/launch-editor advisories），本轮未修改依赖或执行 audit fix；新同步提交的 hosted CI 必须由 Sol 后续实际回读，不能以本地 verify 代替。

Handoff：Luna 独立同步前门禁 PASS 返回 Sol，交 Nova Review。

### XYY-20261022-08 — 生产发布前只读预检

Task ID：`XYY-20261022-08`；Result：**BLOCKED_PREDEPLOY**。本阶段仅做本地证据审阅与 `bash -n`，未执行远程连接、`stage-source.sh`、`verify:release`、healthz、真实 POST、CMS/数据库访问、服务切换、部署或回滚。

候选身份：Sol 证据中的 GitHub main/CI head 均为 `d498d984ae4ece0e270db6b3951acf41a69ca43f`；最新 CI `release-verification` 在 `npm audit --omit=dev` 失败，报告 1 moderate 的 sanitize-html 与 1 high 的 vite/launch-editor advisory group，不能视为 hosted CI 绿。服务器 baseline 当前仍为 `/data/xyy/releases/20261020T102057Z-7d7cdab`，当前运行源码无 `.git`；服务状态记录为 web/Directus/nginx active，未执行 healthz。

CMS metadata：loopback Directus `/collections/english_news` 只读 GET 返回 403、无 metadata；这只能证明当前 token 未获 metadata，不能证明集合不存在。真实 receiver 国际号码兼容仍是生产前闸门，本次未访问或声称已验证。

`stage-source.sh` 更新后 SHA-256 为 `c8d5c624319230f8db6b97f24321245f1797d2241c37f788e0dffa552833fb68`，`bash -n` exit 0。脚本固定准确 GitHub repo 与 expected SHA，要求 hostname `l4`、current 精确为旧 release，stage 位于独立 `/data/xyy/source-checkouts/...`，clone `main` 单分支 depth 1，校验 HEAD/clean status，并在结束复核 current 未改变；新增 `/data`、`/data/xyy`、checkout parent 的 root/不可 group-other 写校验，以及 `lexists` + `test ! -L` 拒绝悬空 symlink。临时目录模拟正常创建、已有安全目录、悬空 symlink、不安全父目录四例 4/4 通过。判断更新为 **SAFE_TO_STAGE_ONLY**；仍未执行远程 stage，真实执行须继续遵守 l4/current 断言。

运行切换当前**不可放行**：尚无独立 `verify:release` PASS，hosted CI 失败，CMS metadata gate 未满足，receiver 兼容条件未建立；正式域名与 receiver DNS 证据也显示 `xs.tomatopia.top` 指向已退出活动范围的 `47.82.105.103`，本次严格未请求。证据：[`prep-summary.json`](../output/release/xyy-20261022-08/luna/prep-summary.json)、[`stage-review.json`](../output/release/xyy-20261022-08/luna/stage-review.json)、[`guard-sim.log`](../output/release/xyy-20261022-08/luna/guard-sim.log)、[`stage-source-bash-n.log`](../output/release/xyy-20261022-08/luna/stage-source-bash-n.log)。

Handoff：返回 Sol，交 Nova 审阅；保持当前运行版本不变。

### XYY-20261022-08 — source-stage 后验独立核对

Task ID：`XYY-20261022-08`；Result：**PASS_SOURCE_SYNC_ONLY_WITH_RUNTIME_BLOCKED**。

基于 Sol 已落盘的实际 stage/postflight/GitHub 回读证据完成本地比较，未连接远程、未执行新测试或 runtime 操作。stage exit 0；source origin 为准确 GitHub repo，branch `main`，HEAD `d498d984ae4ece0e270db6b3951acf41a69ca43f`，status clean；GitHub final main 同 SHA。baseline 与 postflight 的配置 hash/mode/owner、3 个服务 PID/状态、current/version、公共环境和 release 列表均逐项一致；current/base `.git` 状态保持 absent。

runtime 仍未切换，new release 未部署，`verify:release` 为 `NOT_RUN_NO_APPROVED_RELEASE_CANDIDATE`；Sol final blockers 保持：生产依赖 audit 1 moderate/1 high、CMS manifest gate pending 且 metadata 403、receiver DNS 指向已退出/排除地址。无远程配置写入、真实询盘、CMS 或数据库操作。

证据：[`final-summary.json`](../output/release/xyy-20261022-08/luna/final-summary.json)、[`postflight-check.json`](../output/release/xyy-20261022-08/luna/postflight-check.json)。

Handoff：source sync 后验 PASS 返回 Sol，runtime gate 仍 BLOCKED，交 Nova 审阅。

### XYY-20261022-05 — 联系表单字段可见性独立验收

Task ID：`XYY-20261022-05`；Result：**PASS**。

Tests performed：Terra freeze 五文件 SHA-256 逐项比较 exit 0；loopback 独立 probe 使用 `http://127.0.0.1:4321` 覆盖 zh/en × 1440/390 四 context，exit 0、4/4 PASS。验证公司与次联系字段默认可见且唯一、无折叠 optional panel、DOM 顺序位于 service/message 前、required/optional 语义、缺 country 阻止 POST 并聚焦、mock 503 保留字段、mock 200 重置字段与 consent、无横溢；所有非 loopback 请求被拦截，所有 loopback POST 被拦截且仅 `/api/contact` 由 probe mock。四张截图已保存于 `output/contact-visible/xyy-20261022-05/luna/browser-probe/screenshots/`。

Regression coverage：`contact-mobile.spec.ts` 24 passed；`contact-mobile-recovery.spec.ts` 相关缺 country、API 400/503 保留、network failure、visible optional invalid focus 场景 20 passed；`english-acceptance-contact.spec.ts` English local invalid 场景 2 passed。目标文件 Prettier check exit 0，`git diff --check` exit 0，freeze hash compare exit 0。未运行 full verify/build，符合合同范围。

Probe 记录：首次运行仅因开发服务器精确 Vite debug 日志被旧过滤器判为 unexpected console，未出现业务断言、pageerror 或非预期 error；ignored probe 已增加精确白名单后重跑 PASS。最终 probe SHA-256：`a44d92e63e8c515c71757b3ea6e0818a094f6a4c40569f94493d5434842ada9d`。Luna 未修改实现、持久测试或生产环境。

Remaining risks：验证限于本地 loopback、Chromium 与 mock POST；未验证真实外部提交、生产环境、真实设备浏览器或部署产物。完整证据见 [`final-summary.json`](../output/contact-visible/xyy-20261022-05/luna/final-summary.json)。

Handoff：Luna 独立验收 PASS 返回 Sol，供 Nova 最终 Review。

### XYY-20261022-06 — 中文国际电话格式独立验证准备

Task ID：`XYY-20261022-06`；Result：**PREPARED / WAITING_FOR_FREEZE**。已读取合同与当前状态，Terra 尚未冻结，本阶段未运行未冻结源码、未修改实现或持久测试。

已准备独立 loopback 浏览器 probe [`contact-international-browser-probe.mjs`](../output/contact-international/xyy-20261022-06/luna/contact-international-browser-probe.mjs)，SHA-256：`21448ab315390bdcb1859c7173d150fbe170255aebf5929efe3c10de69a72426`。冻结后覆盖 zh/en × 1440/390 四 context：中文电话初始为空且无 `+86`、required、maxlength 40、国际格式 placeholder 与 `aria-describedby` 帮助；国内 138 号码拒绝且聚焦 phone；中文 `+1`/`+44` 原样提交到 mock；英文 phone 为空仍可提交、`+44` 可提交，email/country required 语义保持；公司、邮箱、电话可见且唯一、无折叠区、无横溢；503 保留、200 清空。所有非 loopback 请求及所有 POST 均由 probe 拦截，只有 loopback `/api/contact` 按实时 mode mock。

已准备针对性 contact 单测、最小既有 E2E、目标 Prettier/diff 与 Terra freeze hash 命令，见 [`commands.txt`](../output/contact-international/xyy-20261022-06/luna/commands.txt)；摘要见 [`prep-summary.json`](../output/contact-international/xyy-20261022-06/luna/prep-summary.json)。receiver 本地 schema 仍为国内-only，本轮不访问或修改真实接收端、CMS、数据库，不宣称落库或部署支持。

Handoff：准备完成，返回 Sol，等待 Terra freeze。

### XYY-20261022-08 — Web ops 入口与 CMS preview R4 独立返测

Task ID：`XYY-20261022-08`；Result：**PASS（Web ops 入口复测；PASS_READONLY_R4_REVIEW_WITH_APPLY_BLOCKED）**。

Web ops 新 freeze `ops-freeze.json` 状态为 `OPS_EXECUTORS_READY_FOR_LUNA_NOVA`，基线 inventory 为 1044；`deploy.py` SHA-256 `f9658cb42a5a18d9eb127501a3d814821f01923a68f2b4d02feb2b075faba519`、4 项合同测试 SHA-256 `da8f989e07fb9b6536d1a4b99213369a90c2e07b1f4072363c91a49f490604a4`、helper SHA/权限 `3df8a4ea...b22e` / 0600 均与 freeze 匹配。普通无参数与 `--help` 入口均返回 usage 且无 `NameError`；`python3 -O/-OO` 均 exit 1 并明确拒绝优化解释器；合同测试 **4/4 passed**。此前缺失 `sys` 导入的入口 FAIL 已由该新 freeze 复测关闭。未执行最终构建、上传、部署或 `verify:release`。

CMS R4 仅做离线证据审阅：读取实际 `cms-preview-r3-raw.json`，确认 CLI dry-run 原始结果 `issues=[]`、11 fields、`cover_image` relation、records 0、可见导航恰为 `faq_pages → homepage_content → news → english_news → service_pages → services` 六项，排序使用 `meta.sort=1..6`，隐藏 `faqs` 不在计划中。`cms-navigation-visibility.json` 实际观察到 `faqs hidden=true`；R3 的 `KeyError: sort`、exit 1、stderr、diagnosis 与 R3 脚本副本均保留，diagnosis 记录 CLI exit 0、无 CMS writes、无自动 retry/cleanup。单一 visibility 快照不能独立证明前后值相等；当前 operator 的 SIBLINGS 保留 `faqs`、ORDER 仅六项，verify 比较其完整 metadata，故本轮结论限于结构/守卫复核。

当前 R4 `cms-operation.py`（SHA-256 `79acbbc0...8441f0`）与 runner（`8bcfcdd0...97dd2f1`）通过 AST/内存 compile；`meta.sort`、六项 navigation、hidden faqs、renderer `create/update/delete/share` deny、helper/operator pin、Luna 仅 verify 等 guard 均通过。operator/runner 的 `-O/-OO` 均在读写、subprocess、远程前以 exit 1 明确拒绝。未执行 R4 preview、apply、verify、远程、CMS/数据库写入；CMS apply 仍须 Nova/Sol 审批。

证据：[`web-ops-entry-retest.json`](../output/release/xyy-20261022-08/luna/web-ops-entry-retest.json)、[`web-ops-entry-retest.log`](../output/release/xyy-20261022-08/luna/web-ops-entry-retest.log)、[`cms-preview-r4-review.json`](../output/release/xyy-20261022-08/luna/cms-preview-r4-review.json)、[`cms-preview-r4-review.log`](../output/release/xyy-20261022-08/luna/cms-preview-r4-review.log)、[`cms-preview-r4-review.py`](../output/release/xyy-20261022-08/luna/cms-preview-r4-review.py)。

Handoff：Web ops 入口缺陷复测通过；R4 仅为基于真实 R3 raw 的只读结构/guard 审阅，不等同真实 CMS preview 或 release PASS，返回 Sol 交 Nova 精确只读 preview 审批。

### XYY-20261022-08 — R4 CMS partial-state只读 verify

Task ID：`XYY-20261022-08`；Result：**FAIL**；Severity：**HIGH**。

Expected：按冻结 runner 仅执行一次 `python3 output/release/xyy-20261022-08/sol/run-cms-operation.py verify luna`，exit 0；迁移后的 schema/navigation/source/metadata 保持，且存在唯一 `english_news` published-only read permission，随后完成 renderer 空读与 create/update/delete/share deny 检查。

Actual：命令实际 exit 1，失败于 `cms-operation.py` 第 194 行：期望新增一条 permission，但实际新增数量为 0。此前已实际跑到并通过的 readback assertions 包括：`createCollection=false`、空 fields/relations/navigation/hideLegacyFields、records 全 0、legacy source rows 保持、renderer policy 保持、六个既有 sibling metadata 检查保持（五个可见旧集合执行 sort 断言，隐藏 `faqs` 作为未排序集合做完整比较）、news 字段集合及 legacy hidden/readonly 保持、原有 renderer permissions 全保持。因第 194 行失败，permission body、renderer `english_news` 空读及 content-token CRUD/share deny 检查均未到达，不能宣称通过。

Reproduction：只运行一次冻结 runner；本地 `cms-verify-r4.exit` 为 `1`，JSON 输出为空，stderr 为 line 194 `AssertionError`。前置 apply 证据显示 separation 返回 `{"applied":0}`，read-policy 的 `POST /permissions` 返回 HTTP 403：`custom_permission_rules_enabled is a restricted resource.`

Evidence：[`cms-verify-r4-summary.json`](../output/release/xyy-20261022-08/luna/cms-verify-r4-summary.json)、[`cms-verify-r4-analysis.log`](../output/release/xyy-20261022-08/luna/cms-verify-r4-analysis.log)、[`cms-verify-r4.stderr`](../output/release/xyy-20261022-08/luna/cms-verify-r4.stderr)、[`cms-apply-r4-child-logs.json`](../output/release/xyy-20261022-08/sol/cms-apply-r4-child-logs.json)、[`cms-preview-r4.json`](../output/release/xyy-20261022-08/sol/cms-preview-r4.json)。未读取原始 backup 到本地证据，未重试，Luna 未执行 CMS 写入；CMS partial 后 fresh runtime 回读仍显示 active runtime 为旧 release、未切换/未重启；证据为 [`after-cms-partial-runtime.json`](../output/release/xyy-20261022-08/sol/after-cms-partial-runtime.json)。

Likely affected area：Directus `/permissions` 权限同步与 `sync-english-news-read-policy.mjs`，服务器启用的 `custom_permission_rules_enabled` restricted-resource 限制；迁移 schema/navigation/source 保持本身未复现失败。发布前必须先解决或获准确授权处理该 permission gate，再重新完成 renderer read/CRUD/share 终检。

Handoff：返回 Sol；不修改实现、不重试、不放行 CMS/release。

### XYY-20261022-08 — isolated verify:release harness preparation

Task ID：`XYY-20261022-08`；Result：**PREPARED / BLOCKED_BY_CMS_GATE**；`verify:release` **未运行**。

已准备 [`run-verify-release-task08.sh`](../output/release/xyy-20261022-08/luna/verify-release-r1/run-verify-release-task08.sh)，固定候选 `/home/yj/data/xyy-native-update-20261022-08`、HEAD `d498d984ae4ece0e270db6b3951acf41a69ca43f`、14 路冻结路径 hash、精确 GitHub origin 和无 `.env` 要求。执行前会检查候选 status/path/hash、CMS `CMS_SCHEMA_VERSION_STATUS === 'verified'`；当前实际 status 为 `pending_release_gate`，guard-only preflight 已按预期 exit 78，因此没有触发测试、构建或 release manifest。

真正触发时的命令链会先运行 CI commit identity gate 和 `create-release-manifest`（两者均受 verified CMS status 约束），再由 `capacity-baseline.mjs` 包装 `npm run verify:release`；使用 `VITEST_MAX_WORKERS=4`、candidate-local `http-cache-semantics` resolution 检查、唯一 loopback ports `4608/4611/4612`、独立 TMP/artifact 目录、`NODE_OPTIONS` loopback-only net/http/https/dns guard、Directus/Xiansuo loopback dummy endpoints，并拒绝 candidate `.env` 与 harness 重跑覆盖。`source-manifest-task08.py` 会在前后记录 candidate git-listed source hash，漂移即失败；完成后运行 local capacity preflight。所有非 loopback 网络和真实询盘 POST 均不在授权范围内。

Preparation checks：`bash -n`、Node guard `--check`、Python AST parse 均 exit 0；guard-only preflight 真实观察到 `cmsStatusVerified=false`、14/14 hash/path 仍匹配。R4 CMS FAIL 证据保持；当前 permission 403/pending gate 未解除前，full `verify:release`、release manifest 和发布验收均不得运行或宣称通过。

证据：[`verify-release-prep.json`](../output/release/xyy-20261022-08/luna/verify-release-r1/verify-release-prep.json)、[`preparation-validation.log`](../output/release/xyy-20261022-08/luna/verify-release-r1/preparation-validation.log)、[`preflight-before.json`](../output/release/xyy-20261022-08/luna/verify-release-r1/preflight-before.json)、[`source-manifest-task08.py`](../output/release/xyy-20261022-08/luna/verify-release-r1/source-manifest-task08.py)、[`task08-release-gate.py`](../output/release/xyy-20261022-08/luna/verify-release-r1/task08-release-gate.py)。

Handoff：harness 已准备，返回 Sol；等待 CMS permission/status 决策后再由 Sol 触发完整独立验收。

### XYY-20261022-08 — English public visibility / asset-defense targeted QA

Task ID：`XYY-20261022-08`；Result：**UNIT PASS / E2E AND FINAL-BUNDLE SCAN BLOCKED BY LOCAL BUILD DEPENDENCY**。

Tests performed：对候选 `d498d984ae4ece0e270db6b3951acf41a69ca43f` 只做本地 loopback/dummy 独立验证。目标 Vitest 7 个文件、55 tests exit 0，另运行 `news-rich-text.test.ts` 11 tests exit 0，共 66 tests。覆盖英文 list/detail 的 published-only 过滤、draft/archived/future/incomplete/unknown true 404 与无 hreflang、related language pairing、sitemap state changes、仅 unavailable CMS 可回退、published canonical inline asset 引用、draft/future inline asset 404 且不请求上游、资产代理鉴权/隔离 CSP、同源 Directus image query 中 `access_token`/`token` 清理。精确测试名与输出见 [`english-public-visibility-review.json`](../output/release/xyy-20261022-08/luna/english-public-visibility-review.json)。

Regression coverage：现有 `tests/e2e/english-news-fixture.spec.ts` 的 6 个场景、`english-news-visibility.spec.ts` 的 2 个场景和 `news-body-images.spec.ts` 的 2 个场景已审阅，现有断言覆盖 list/detail/related/hreflang/sitemap、草稿/归档/未来记录与正文图片资产；本次未把它们误报为已执行。尝试用唯一 loopback 端口启动这 3 组 E2E 时，Playwright webServer build 在 `prepare:fonts` 因候选 `node_modules/cn-font-split/dist/libffi-x86_64-unknown-linux-gnu.so` 缺失退出 1，浏览器用例实际未启动；完整容量基线尝试同样保留 exit 1 原始日志。

令牌检查：源码审阅确认 `DIRECTUS_CONTENT_TOKEN` 仅由 server-side `process.env` 读取，公开资产 URL 为同源 `/api/cms-assets/<UUID>`；未发现 `PUBLIC_*TOKEN`。但因构建依赖缺失，没有最终 client bundle 可做字节扫描，因此“server token 不进入浏览器 bundle”仍是未证实限制，不能写成 PASS。未执行真实 Directus 权限读取/写入、远程 CMS、生产请求或真实 POST；R4 permission 失败证据保持。

Evidence：[`english-public-targeted-unit.log`](../output/release/xyy-20261022-08/luna/english-public-targeted-unit.log)、[`english-public-rich-text-token-unit.log`](../output/release/xyy-20261022-08/luna/english-public-rich-text-token-unit.log)、[`english-public-targeted-e2e.log`](../output/release/xyy-20261022-08/luna/english-public-targeted-e2e.log)、[`english-public-capacity-baseline.log`](../output/release/xyy-20261022-08/luna/english-public-capacity-baseline.log)、[`english-public-visibility-review.json`](../output/release/xyy-20261022-08/luna/english-public-visibility-review.json)。本次未修改实现或持久测试文件；未运行 `verify:release`，CMS gate 仍 pending。

Handoff：existing tests meaningfully cover the requested published-only and asset defenses; no mirror test was added. 返回 Sol / Nova，需在 CMS permission/status gate 解除且 fresh build 具备 native font dependency 后，再由正式 gate 复核浏览器与最终 bundle。

### XYY-20261022-08 — isolated candidate native dependency repair

Task ID：`XYY-20261022-08`；Result：**ENVIRONMENT REPAIRED / READY FOR THE APPROVED FUTURE GATE**。

候选 `/home/yj/data/xyy-native-update-20261022-08` 的 `cn-font-split` package/lock 均精确为 `7.4.3`，但候选隔离 `node_modules` 缺少其 postinstall native 文件。未执行 npm install/rebuild、未访问网络；从本机已有同版本安装复制单一 regular file `libffi-x86_64-unknown-linux-gnu.so` 到候选包目录。源与目标均为 6,145,760 bytes，SHA-256 `db4690e3b9c4b04f6dfa5965792585c389914038f6a4c90fbe73baaf16bbf19c`，目标不是 symlink。候选模块顶层与 Node FFI 实现均成功加载，exit 0。

保护核对：Terra freeze 的 14 个 staged source/package/test 文件逐项 **14/14 SHA 匹配**；候选 `package.json`、`package-lock.json` hash 与 freeze 保持；候选源码、实现和测试未改，node_modules 未使用共享 symlink。未重复 E2E/full verify，未访问 CMS、远程或生产环境。

证据：[`native-binary-repair.json`](../output/release/xyy-20261022-08/luna/native-binary-repair.json)、[`english-public-native-repair.log`](../output/release/xyy-20261022-08/luna/english-public-native-repair.log)。该修复只恢复本地测试依赖，不代表 `verify:release` 或发布通过；后续仍须按 Sol gate 运行正式 full verify。

### XYY-20261022-08 — R5 私有 Renderer 平铺读取规则独立本地复核

Task ID：`XYY-20261022-08`；Result：**PASS（本地 mock / entrypoint guard；未执行真实 CMS）**。

Tests performed：R5 freeze 状态为 `LOCAL_R5_READY_FOR_LUNA_NOVA`；4 个 Terra 文件及诊断文件在 freeze 前后 **4/4 SHA-256 匹配**。Terra 合同测试 5/5、Python compile exit 0。实际运行 frozen operator 的 `main()`（内存 HTTP mock、无远程请求）覆盖：preview 仅执行 `node scripts/migrate-english-news-separation.mjs` dry-run、要求零 schema/navigation/record action、生成分阶段日志和一次性 plan cache；apply 只产生 **1 次**精确 `POST /permissions`，body 等于未过滤 flat rule，未出现其他 mutation；preview 后 snapshot CAS 漂移在 POST 前 fail-closed，POST 数量为 0。`run-cms-policy-r5.py apply luna` 实际 exit 1 并拒绝 Luna apply；operator `-O` 与 runner `-OO` 均在 I/O/远程前 exit 1；pinned helper hash、regular-file、0600/0700 metadata 与 freeze 一致。

Regression coverage：本地 mock 保持原 14 条 Renderer permission、legacy rows、news fields、collection metadata 的比较路径；隐藏 `faqs` 与既有 siblings 的保护逻辑继续由 R5 contract assertions 覆盖。现有英文 public-only 66 项 unit PASS 与 E2E 覆盖审阅结果保持，未重复 fullverify/E2E。

Remaining risks：所有结果均为本地 mock/静态 guard，未执行真实 Directus preview/apply/verify、许可证或权限变更；平铺 private Renderer rule 允许 token 读取草稿，公开安全性仍依赖服务端 published-only 过滤。CMS/release gate 仍不可据此放行。

Evidence：[`r5-summary.json`](../output/release/xyy-20261022-08/luna/r5-summary.json)、[`actual-entrypoint-mock.json`](../output/release/xyy-20261022-08/luna/r5/actual-entrypoint-mock.json)、[`terra-contract.log`](../output/release/xyy-20261022-08/luna/r5/terra-contract.log)、[`r5-freeze-before.json`](../output/release/xyy-20261022-08/luna/r5/r5-freeze-before.json)。未修改实现或 Terra 测试文件，未执行外部写入。

Handoff：返回 Sol，交 Nova 复核；仅在其批准且 Sol 明确触发时，才可进入真实 CMS 权限流程。

### XYY-20261022-08 — Web ops executors / release harness independent readiness review

Task ID：`XYY-20261022-08`；Result：**PASS_PREPARED_OPS_RETEST / CMS GATE STILL BLOCKED**。

本次只读复核 Terra 最新 `ops-freeze.json`（SHA-256 `8431cdb9bcb5c10e1c3e26dcc3030c68aa869696337c2f1690c69a7199bece1`）：9 个 freeze 条目逐项匹配当前文件哈希。运行既有 `test_release_runner_contract.py`，4/4 tests PASS；`build-package.py`、`upload.py`、`ops/deploy.py`、合同测试 Python compile、`freeze-integration.mjs` Node syntax、release builder `--check-inputs` 及 harness bash syntax 均 exit 0。普通 deploy 入口以缺少 artifact 参数退出 1，`-O/-OO` 均在 I/O 前以 optimized Python 拒绝退出 1，无 NameError。

Harness 复核：`build-package.py` 的 Luna gate 路径与 `verify-release-r1` 一致；活动字段已从固定 `frozen14Hashes`/`frozen14` 泛化为 `frozenHashes`/`frozenFiles`，runner 改写输出到 `preflight-before-current.json`/`preflight-after-current.json`。原 pending `preflight-before.json` 未覆盖，SHA `566edc91048d5fbe8d89f98ca3111ea307661c7d33fd4c16ae040bbe89338f21`，另保存同字节 `preflight-before-pending.json`。新的 guard-only preflight 实际 exit 78，候选 14 个冻结源哈希均匹配，但 `cmsSchemaStatus=pending_release_gate`，因此 release gate 仍 fail-closed。

证据：[`ops-retest-summary.json`](../output/release/xyy-20261022-08/luna/ops-retest-summary.json)、[`harness-schema-review.json`](../output/release/xyy-20261022-08/luna/harness-schema-review.json)、[`ops-contract.log`](../output/release/xyy-20261022-08/luna/ops-retest/ops-contract.log)、[`check-inputs.log`](../output/release/xyy-20261022-08/luna/ops-retest/check-inputs.log)、[`harness-current-preflight.log`](../output/release/xyy-20261022-08/luna/verify-release-r1/harness-current-preflight.log)、[`preflight-before.json`](../output/release/xyy-20261022-08/luna/verify-release-r1/preflight-before.json)。

未运行 `verify:release`、final build、远程上传/部署或 CMS 操作；本结果是 ops executor/harness 准备通过，不是 release PASS。继续条件是 CMS status verified 及 Sol/Nova 后续明确 gate。

### XYY-20261022-08 — R5 actual CMS read-only verification

Task ID：`XYY-20261022-08`；Result：**PASS**。

按 Nova 精确批准与 Sol 授权，冻结命令仅执行一次：`python3 output/release/xyy-20261022-08/terra/run-cms-policy-r5.py verify luna`，exit 0。实际回读确认：仅新增精确 flat `english_news` read permission；原 14 条权限保持；private Renderer `english_news` 空读成功；create/update/delete/share 均拒绝；匿名 `english_news` GET 被拒绝；`realInquiryPost=false`。冻结 operator 的 verify 断言同时覆盖迁移 source dry-run 零动作、schema/relations/records/navigation/legacy fields、news/source 字段、hidden FAQ 与其他 sibling 元数据保持。

证据：[`cms-policy-r5-verify.json`](../output/release/xyy-20261022-08/luna/cms-policy-r5-verify.json)、[`cms-policy-r5-verify.exit`](../output/release/xyy-20261022-08/luna/cms-policy-r5-verify.exit)、[`summary.json`](../output/release/xyy-20261022-08/luna/cms-policy-r5-verify/summary.json)。未重试、未执行 CMS 写入、数据库操作、真实询盘、部署或 release build。

Handoff：R5 actual read-only verification PASS；可交 Terra 更新 status verified。后续 full `verify:release` 仍需以新的 freeze 和 Sol/Nova gate 为准。

### XYY-20261022-08 — full release gate R1/R2 independent verification

Task ID：`XYY-20261022-08`；Result：**FAIL / BLOCKED（harness）**。

Expected：fresh `verify:release` must reach the candidate loopback server and complete source-before/after, unit, E2E, formal contract and build gates. R1 preflight passed 15/15 freeze hashes and `cmsStatusVerified=true`; unit stage recorded 155 files/1116 tests before the capacity runner’s intermediate `Terminated` output. E2E then exposed four `content-visibility.spec.ts` cases failing before page assertions with `ERR_CONNECTION_REFUSED` at `http://127.0.0.1:4399/`. R1 runner exported `PLAYWRIGHT_PORT=4608`, while the helper fallback used 4399 because `PLAYWRIGHT_BASE_URL` was unset. This is a harness environment defect; the affected page implementation was not reached. Sol authorized termination of only the R1 process tree; R1 logs, traces and partial results remain, with no full-gate exit marker.

R2 prepared the minimal harness environment fix (`PLAYWRIGHT_BASE_URL=$PUBLIC_SITE_URL`, `LUNA_EVIDENCE_DIR=$BASE/e2e`) and static search found no other runtime helper base URL. The one R2 start attempt stopped at the runner’s own port bind preflight with `OSError: [Errno 98] Address already in use`; `verify:release` did not start. Afterward ports 4608/4611/4612 had no listeners. No automatic retry was made, and no source, assertion, CMS, remote or production action occurred.

Evidence：[`content-visibility-failure-triage.json`](../output/release/xyy-20261022-08/luna/verify-release-r1/content-visibility-failure-triage.json)、[`r1-aborted-summary.json`](../output/release/xyy-20261022-08/luna/verify-release-r1/r1-aborted-summary.json)、[`r2-harness-prep.json`](../output/release/xyy-20261022-08/luna/verify-release-r1/r2-harness-prep.json)、[`r2-start-summary.json`](../output/release/xyy-20261022-08/luna/verify-release-r1/r2-start-summary.json)、[`verify-release.log`](../output/release/xyy-20261022-08/luna/verify-release-r1/verify-release.log)。

Separate ops/caller review remains local PASS: final ops freeze 10/10 hashes, 10 contract tests, and caller mock guards passed; this does not override the blocked full release gate. Severity：HIGH release-gate blocker; a future gate requires Sol authorization after the port-preflight condition is resolved.


### XYY-20261022-08 — R4 完整独立 release gate（默认 fixture 端口）

Task ID：`XYY-20261022-08`；Result：**PASS（本地 loopback/dummy release gate；未部署）**。

R3 曾在自定义 `4638` 端口触发 `news-body-images` desktop/mobile naturalWidth 失败；trace 证明 `tests/helpers/news-image-fixture.ts` 将来源硬编码为 `127.0.0.1:4399`，而 R3 `PUBLIC_SITE_URL` 为 `4638`。该失败归类为 fixture trusted-origin 环境不匹配，未改源码、fixture、断言或超时。随后在默认 `PLAYWRIGHT_PORT=4399` 的独立定向执行中，`news-body-images.spec.ts` **4/4 passed**（六张正文图可解码、draft/future 404 且不请求上游），证据见 `verify-release-r3/targeted-default4399/` 与 `news-body-images-failure-diagnosis.json`。

按 Sol 指示使用 fresh R4 harness：`bash output/release/xyy-20261022-08/luna/verify-release-r4/run-verify-release-task08.sh`，端口 `4399/4401/4402`、Playwright 1 worker、Vitest 4 worker、显式 `PLAYWRIGHT_BASE_URL=http://127.0.0.1:4399` 和独立 `LUNA_EVIDENCE_DIR`。15/15 freeze 哈希与 `cmsStatusVerified=true` 预检通过；`verify-release.exit=0`、capacity preflight exit 0。`npm run verify` 为 155 files / 1116 tests passed；Playwright 为 438 cases 中 421 passed、0 failed、17 skipped；skipped 全为既有 mobile duplicate 条件（测试明确 `project.name !== chromium` 时 skip），formal contract **6/6 passed**；最终 Astro build 及 `whitepaper-pdf-metadata` `astro:build:done` hook 完成。

候选 source-before/source-after 均为 1739 files，HEAD `d498d984ae4ece0e270db6b3951acf41a69ca43f`、文件 hash、既有 staged status 完全一致；15/15 candidate freeze hashes 保持。Network guard 仅有 loopback 子进程安装记录，无 blocked/external 事件。对 `dist/client` 与 HTML 共 807 个文件扫描 `DIRECTUS_*TOKEN`、`PUBLIC_*TOKEN`、dummy/fixture token 标记为 0 命中；CSS 标准 `::placeholder` 仅作 benign 记录。

Ops 最小独立复核：当前 `ops-freeze.json` SHA `d363c3d82eccd78ed8e503ac0f64c6ffd5272af65e53f8843e36496c13cc359f`，build/upload/deploy/launcher hash 与 freeze 匹配；`require_luna_gate()` 实际绑定 R4 capacity baseline/guard，builder `--check-inputs` exit 0，`-O` exit 1，临时缺失 `verify-release.exit` 被 fail-closed 拒绝。既有 candidate `npm audit --omit=dev` 证据为 0 vulnerabilities，但 hosted CI 与生产 receiver 仍为独立限制。

证据：[`final-summary.json`](../output/release/xyy-20261022-08/luna/verify-release-r4/final-summary.json)、[`verify-release.log`](../output/release/xyy-20261022-08/luna/verify-release-r4/verify-release.log)、[`preflight-before-current.json`](../output/release/xyy-20261022-08/luna/verify-release-r4/preflight-before-current.json)、[`preflight-after-current.json`](../output/release/xyy-20261022-08/luna/verify-release-r4/preflight-after-current.json)、[`source-before.json`](../output/release/xyy-20261022-08/luna/verify-release-r4/source-before.json)、[`source-after.json`](../output/release/xyy-20261022-08/luna/verify-release-r4/source-after.json)、[`client-token-scan.json`](../output/release/xyy-20261022-08/luna/verify-release-r4/client-token-scan.json)、[`ops-r4-minimal.log`](../output/release/xyy-20261022-08/luna/verify-release-r4/ops-r4-minimal.log)。本轮未执行远程上传/部署、CMS/数据库写入、真实询盘 POST 或生产切换；本地 PASS 不等同已部署/生产 POST 验证。

Handoff：独立 R4 release gate 证据返回 Sol，交 Nova 最终 Review。


补充格式证据：冻结候选实际执行 `npm run format:check`，exit 0，原始日志 [`format-check.log`](../output/release/xyy-20261022-08/luna/verify-release-r4/format-check.log) 明确 `All matched files use Prettier code style!`。前后 15 路 freeze/source 快照逐项一致，见 [`format-freeze-before.json`](../output/release/xyy-20261022-08/luna/verify-release-r4/format-freeze-before.json) 与 [`format-freeze-after.json`](../output/release/xyy-20261022-08/luna/verify-release-r4/format-freeze-after.json)。R4 English public defense 的 Chromium cases 123–131 与 mobile cases 342–350 均 PASS，覆盖 published-only、相关语言链接、未发布/未来/unknown 404、sitemap、状态迁移、empty fallback、响应式与 Unicode 可见性。

### XYY-20261022-08 — post-deploy public readonly QA preparation

Task ID：`XYY-20261022-08`；Result：**PREPARED / NOT RUN（等待 Sol 明确部署成功）**。

已在独立 ignored 目录准备 [`post-deploy-readonly-qa.mjs`](../output/release/xyy-20261022-08/luna/post-deploy-qa/post-deploy-readonly-qa.mjs) 及运行说明 [`README.md`](../output/release/xyy-20261022-08/luna/post-deploy-qa/README.md)，固定目标 `https://56xyy.com`、release `release20261022T113304Z-e42b0aa` 和 Git `e42b0aadacd9b197d4004f4ced332050ec6d7dc5`。脚本含 `RUN_POST_DEPLOY_QA=1` 显式闸门，未设置时退出 78；当前只进行了 `node --check`，exit 0，未发起公网 HTTP、浏览器、表单、CMS、数据库或 receiver 请求。

准备内容覆盖 `/version` 精确 release/Git 回读、Baidu verification 保存、主要中英文路由 GET、中文/英文联系页 1440/390 截图与字段断言（country/region 唯一可见且 required、locale-specific phone/email requiredness、电话空值无 `+86`、国际号码客户端校验、company/email 位于 message 前、无横溢）、中文公开文章恰好六张正文图解码，以及英文 `/en/news` 无详情链接/文章卡的真实空结果。浏览器路由会记录并阻断所有非 GET/HEAD 请求及非 `56xyy.com` 主机请求；脚本从不提交表单或执行写入。

证据目录：[`post-deploy-qa/`](../output/release/xyy-20261022-08/luna/post-deploy-qa/)。公网验收仍未开始；不能据此宣称部署成功或生产 PASS。待 Sol 明确部署成功后，按 README 的单次只读命令运行并保存实际响应与截图。

### XYY-20261022-08 — recovery-r2 independent local mock review

Task ID：`XYY-20261022-08`；Result：**FAIL / BLOCKED（recovery runner freeze mismatch；未执行远程恢复）**。

核对 `terra/recovery-r2/freeze.json`：freeze SHA `95f0553ba4811a739a3768cb1236634a2662bdf8ec8ff59607ff507f22d68ea7`，`recover-deploy.py` SHA `8623250e40d33acd13aefd78aba17d1291dfd50022628f2b6e7ff658883ac40a`，`test_recover_deploy.py` SHA `ab4fb47970f5341cc52e3215717d1cd9b411db016dbc79cc1378510214a69b5b`，均与 freeze 一致。Terra recovery contract tests **4/4 PASS**，但它们未覆盖真实 frozen runner 与 prepared-release owner/mode guard。

Expected：recovery 入口应能加载 freeze 声明的 runner，并在 prepared release owner/group/mode 不安全时于任何 R2 marker/npm 包装器写入前拒绝。Actual：freeze 声明 runner SHA `711f7750817c323be2b876e97de234085cc9abc271d959fde492948e34e963fc`，当前 `terra/ops/deploy.py` 回读不匹配，正式入口在 runner load 阶段 fail-closed；因此成功分支、回滚分支及该权限负例没有被宣称为 PASS。静态审阅还发现 `recover-deploy.py:validate()` 对 `RELEASE` 仅检查目录/非 symlink 与 `node_modules` 非 symlink，没有 owner/group/mode 断言，属于待修复的 HIGH 风险。

独立 harness 与日志：[`recovery_r2_mock.py`](../output/release/xyy-20261022-08/luna/recovery-r2-mock/recovery_r2_mock.py)、[`run.log`](../output/release/xyy-20261022-08/luna/recovery-r2-mock/run.log)、[`terra-tests.log`](../output/release/xyy-20261022-08/luna/recovery-r2-mock/terra-tests.log)。Harness 首轮错误使用 hardlink 作为 tamper fixture，曾改写 ignored Terra `terra/ops/deploy.py`；该文件当前 hash 为 `d9a0b51b0be87ce1e09e4524408091ae72655d16f2c7da6d3e68648fdd7651a7`，不应被视为 freeze 内容，已向 Sol 报告并停止继续 recovery 测试。应用源码、测试源码、`/data`、远程、CMS、数据库和生产均未操作。

Handoff：**FAIL** 返回 Sol；先恢复并重新冻结准确 runner，且由 Terra 处理 prepared release owner/group/mode guard 后，再按原 ID重新执行独立 mock recovery review。

### XYY-20261022-08 — recovery R2 独立复测与 recovery caller mock

Task ID：`XYY-20261022-08`；Result：**PASS（本地临时副本/mock；未执行远程恢复）**。

冻结核对：新 `terra/recovery-r2/freeze.json` SHA `9f9681ba1a1dbf6137c6b962131586ce2da1ba1bdf1329b335ad87b1770aaae6`；`recover-deploy.py` SHA `4068edd5e1719673920d925d940e90d6ff4a3d86854716651d001d3273501442`；`test_recover_deploy.py` SHA `3c0a23fc06e35e5b709d142e4d94fb292b6a9e457dd79008aa683f56e0e381ca`；恢复后的原始 `terra/ops/deploy.py` 与 Sol 保存的 `recovered-original-deploy.py` 均为 SHA `711f7750817c323be2b876e97de234085cc9abc271d959fde492948e34e963fc`。Sol recovery caller `execute-recovery-r2.py` SHA `c1d76cf4473b90a3c89c4a6dc74a05dcfa68ef8a757b62d3700b7537f4aef91b`，全部与输入声明匹配。

Tests performed：Terra recovery contract tests **5/5 PASS**。独立 `recovery_r2_mock.py` 使用 `shutil.copyfile` 创建临时 regular copies，并将原始 runner 从 Sol 只读保存副本加载到临时 stage；未使用 hardlink、未改写 Terra 或真实路径，主 mock exit 0。成功分支实际观察到 remote capacity wrapper 参数包含 prepared release、`/data/xyy/npm-cache`、`/tmp`，仅删除失败 release 的临时 `node_modules`，保留旧 current 模块与原 failure log，canary 成功后切换且只重启 Web。切换后 canary 失败触发 rollback；切换前 candidate canary 失败不切换。

Regression coverage：wrong artifact/runner/inventory、current/config/non-Web drift、prepared release owner/group/mode、release symlink、node_modules symlink、missing stage、duplicate marker 均在 R2 marker/npm wrapper 前拒绝；`releaseBoundaryGuards` safe 及 6 个负例全部 PASS；重复 evidence fail-closed；`python3 -O recover-deploy.py` exit 1。Sol caller 独立 mock 通过精确 recovery bytes/flag 传递、一次性 O_EXCL evidence、artifact/helper hash mismatch、已有 evidence no-retry 与 `-O` 入口拒绝；subprocess 仅被本地拦截，无 credential loader、SSH 或远程调用。

Evidence：[`recovery-r2-final-summary.json`](../output/release/xyy-20261022-08/luna/recovery-r2-final-summary.json)、[`run-final.log`](../output/release/xyy-20261022-08/luna/recovery-r2-mock/run-final.log)、[`terra-contract-r2.log`](../output/release/xyy-20261022-08/luna/recovery-r2-mock/terra-contract-r2.log)、[`freeze-hash-check-r2.json`](../output/release/xyy-20261022-08/luna/recovery-r2-mock/freeze-hash-check-r2.json)、[`caller-mock-summary.json`](../output/release/xyy-20261022-08/luna/recovery-r2-caller-mock/caller-mock-summary.json)、[`run.log`](../output/release/xyy-20261022-08/luna/recovery-r2-caller-mock/run.log)。

Remaining risks：结果只覆盖本地临时副本与 mock/intercepted subprocess；没有执行真实 recovery、远程 SSH、生产切换、CMS/数据库写入或真实 POST，因此不等同生产恢复或部署 PASS。原先 hardlink fixture 造成的污染文件与首轮失败证据继续保留，未覆盖。

### XYY-20261022-08 — recovery R2 rollback 返工最小独立复测

Task ID：`XYY-20261022-08`；Result：**PASS（新 freeze；本地临时 regular-copy/mock，未执行远程恢复）**。

冻结核对：`terra/recovery-r2/freeze.json` SHA `aab47a4a5b23653f21c6ceec89d189b452cf2e77f155ce0c3b309e2617d59935`；新 `recover-deploy.py` SHA `dde908f794073ae9ec9e1f571745bcad45cee747b9772ceaa14b277649c0ba93`；新 Sol caller `execute-recovery-r2.py` SHA `80c6d51944e0df2ea81d517e455834fe4d1fa60dae3a1bcd49b306d9a4196d8b`；旁存旧 caller SHA `c1d76cf4473b90a3c89c4a6dc74a05dcfa68ef8a757b62d3700b7537f4aef91b`，均与实际文件匹配。

Tests performed：Terra recovery contract tests **9/9 PASS**，caller compile exit 0。独立 retest 使用 `shutil.copyfile` 临时 regular copies，未使用 hardlink、未改实现/Terra 文件或真实路径。主 mock exit 0：成功回退状态为 `VERIFIED`；pre-switch canary 失败为 `NOT_REQUIRED`；current 并发漂移、rollback restart、readiness、configuration、non-Web 任一失败均实际记录 `FAILED`，保留错误并重抛原异常。新 `-O` recovery 入口 exit 1。

Regression coverage：保留成功 recovery、pre-switch、artifact hash、runner hash、prepared release owner guard、duplicate marker 关键路径；权限/边界 guards 全部通过。caller mock 以新 recovery SHA 绑定，精确传递 recovery bytes 与 expected-artifact flag，验证一次性 evidence（O_EXCL）、artifact/helper hash mismatch、已有 evidence no-retry、`-O` fail-before-I/O；subprocess 仅被本地拦截，无 credential loader、SSH 或远程调用。

Evidence：[`recovery-r2-retest-final-summary.json`](../output/release/xyy-20261022-08/luna/recovery-r2-retest-final-summary.json)、[`recovery-r2-retest-summary.json`](../output/release/xyy-20261022-08/luna/recovery-r2-retest/recovery-r2-retest-summary.json)、[`run.log`](../output/release/xyy-20261022-08/luna/recovery-r2-retest/run.log)、[`terra-contract-r2.log`](../output/release/xyy-20261022-08/luna/recovery-r2-retest/terra-contract-r2.log)、[`caller-mock-summary.json`](../output/release/xyy-20261022-08/luna/recovery-r2-caller-retest/caller-mock-summary.json)、[`freeze-hash-check-r3.json`](../output/release/xyy-20261022-08/luna/recovery-r2-retest/freeze-hash-check-r3.json)。

Remaining risks：这仍是本地临时副本与 mock/intercepted subprocess 结果，不等同生产 recovery、部署、远程 SSH、CMS/数据库写入或真实 POST。交 Nova 复审新 freeze 与 rollback 状态证据。

### XYY-20261022-08 — 上线后公网只读 QA

Task ID：`XYY-20261022-08`；Result：**PASS（已部署候选的公网只读验收）**。

按 Sol 部署成功确认执行一次最终 probe：
`RUN_POST_DEPLOY_QA=1 EXPECTED_RELEASE_ID=20261022T113304Z-e42b0aa EXPECTED_GIT_SHA=e42b0aadacd9b197d4004f4ced332050ec6d7dc5 LUNA_EVIDENCE_DIR=output/release/xyy-20261022-08/luna/post-deploy-qa/run-20261022T2020Z-rerun2 node output/release/xyy-20261022-08/luna/post-deploy-qa/post-deploy-readonly-qa.mjs`，exit 0。`/version` 200 且精确回读 release `20261022T113304Z-e42b0aa`、Git `e42b0aadacd9b197d4004f4ced332050ec6d7dc5`；Baidu verification 200/32 bytes。

Tests performed：中文 `/`、`/about`、`/cases`、`/product`、`/contact`、`/news` 与英文 `/en`、`/en/about`、`/en/cases`、实际公开服务路由 `/en/services`、`/en/contact`、`/en/news` 全部 200。中英文联系页 1440/390 共 4 个上下文通过：country/region 唯一、可见且 required；中文 phone required、英文 phone optional、英文 email required、中文 email optional；company 唯一、可见且 optional；空 phone 无 `+86`；`+44` 国际号码客户端有效；company/email 位于 requirements/message 前；无横向溢出。英文新闻真实空结果 200、detail links 0、cards 0。中文公开文章 `/news/morning-star-phase-2` 200，正文恰好 6 张图片，6/6 naturalWidth/naturalHeight 均有效。

安全边界：`blockedWrites=[]`、`blockedExternalRequests=[]`、`pageErrors=[]`、`consoleErrors=[]`；浏览器只读 GET/HEAD，未提交表单，未写 lead、CMS、数据库或 receiver。

QA harness 记录：首轮保留 `/en/product` 404 证据；公开英文导航实际指向 `/en/services`，因此仅在 Luna 自有 probe 中替换该路由。第二轮发现 probe 的 company optional 断言逻辑写反（实际 DOM `required=false`），修正后重新执行；未改应用实现。路由诊断见 [`route-diagnosis.log`](../output/release/xyy-20261022-08/luna/post-deploy-qa/run-20261022T2020Z-rerun2/route-diagnosis.log)，最终 probe 脚本 SHA 见 [`script-hash-after.json`](../output/release/xyy-20261022-08/luna/post-deploy-qa/run-20261022T2020Z-rerun2/script-hash-after.json)。

截图：[`contact-zh-1440.png`](../output/release/xyy-20261022-08/luna/post-deploy-qa/run-20261022T2020Z-rerun2/contact-zh-1440.png)、[`contact-zh-390.png`](../output/release/xyy-20261022-08/luna/post-deploy-qa/run-20261022T2020Z-rerun2/contact-zh-390.png)、[`contact-en-1440.png`](../output/release/xyy-20261022-08/luna/post-deploy-qa/run-20261022T2020Z-rerun2/contact-en-1440.png)、[`contact-en-390.png`](../output/release/xyy-20261022-08/luna/post-deploy-qa/run-20261022T2020Z-rerun2/contact-en-390.png)。完整结果见 [`final-summary.json`](../output/release/xyy-20261022-08/luna/post-deploy-qa/run-20261022T2020Z-rerun2/final-summary.json)；英文空页和中文六图截图也保存在同目录。

Remaining risks：本次覆盖公网 GET/HEAD 与浏览器只读渲染；没有执行真实询盘 POST、CMS/数据库写入或 receiver 联通验证。部署身份与页面结果已通过，真实表单提交链路仍保持未测。

### XYY-20261023-01 — primary 等价与 Git 同步独立 harness 准备

Task ID：`XYY-20261023-01`；Result：**PREPARED / WAITING FOR TERRA 15-FILE FREEZE**。

已读取合同、Task08 e42 clean candidate 与 1,739-file source manifest。准备了 [`run-primary-verify-task01.sh`](../output/git-sync/xyy-20261023-01/luna/run-primary-verify-task01.sh)、[`primary-equivalence-task01.py`](../output/git-sync/xyy-20261023-01/luna/primary-equivalence-task01.py) 和 loopback-only [`network-guard-task01.cjs`](../output/git-sync/xyy-20261023-01/luna/network-guard-task01.cjs)。最终 harness 会在 Terra 15-file freeze 与 Sol start notice 后执行：15 个 releaseDelta 文件逐字节对比 clean e42、其余非文档 manifest 文件等价、五份状态日志 before/after 保持；在独立 ignored build copy 中用 e42 隔离依赖运行 fresh `npm run verify`、capacity baseline、全量 `npm run format:check` 和 `git diff --check`。

当前仅完成 bash/python/Node 静态语法检查，均 exit 0；`preparation-summary.json` 明确 `finalVerificationStarted=false`。未运行 `npm run verify`、format、audit、build、E2E、Git 操作、服务器/CMS/数据库/receiver 访问或外部写入。最终运行默认由 `RUN_LUNA_TASK01=1` 与 `PRIMARY_FREEZE` 双闸门控制，且会拒绝复用已有私有 build/TMP 目录。

### XYY-20261023-01 — primary Git 同步独立验证

Task ID：`XYY-20261023-01`；Result：**PASS_WITH_AUDIT_FINDING**。

Source/freeze：Terra `source-freeze.json` SHA `f4d201a51db949a63be6f493d02fdbb55c5a393c3eb8d8b2666737b3a7efb6a6`、`non-scope-source-manifest.json` SHA `d261ce392ccbb0b0c0a04a490142c7dd06c0a8b096e5a69be91ffa5f23c58e9d` 均精确匹配。primary/e42 before/after 均 1,739 文件；15 个 staged delta **15/15 逐字节一致**；Terra 1719 个 non-scope source **1719/1719 一致**，无缺失/额外/非日志漂移。五份角色日志均存在，verify 期间仅 `docs/TERRA.md` 被 Terra 维护更新，已单独记录并按合同排除。

Tests performed：独立 ignored private build copy 使用 e42 隔离依赖，未复制 primary `.env`，loopback-only network guard 无 blocked event，capacity peak `415,240,192` bytes / `2,013` inodes。`npm run verify` exit 0：155/155 test files、1116/1116 tests、build PASS；`npm run format:check` exit 0；`git diff --check` exit 0。未运行 `verify:release`/E2E。

Production audit：独立官方 registry 命令 `npm audit --omit=dev --registry=https://registry.npmjs.org/` exit 1，报告 `astro <=7.3.2` 的 moderate advisory `GHSA-98hj-9722-w3j8`（同时列出 `GHSA-mpr7-6m5w-76rw`）。未执行 `npm audit fix`，未改依赖或 lock；因此本次等价/本地验证 PASS，但 audit 不是 clean，需 Sol/Nova 将该安全发现作为同步/发布剩余风险处理。

API 备用脚本只做独立静态与 guard 检查：`sync-via-api.py` SHA `d01bf2da98545143f561210c1fb2ab18096661dd43e9d85779520321528dbbbb`，freeze SHA `c674e84abe629b554ad1231d993789ff233341a0d74f673a570c63bce0bf4092`；compile exit 0，`--check-inputs` exit 0（15 source / 20 default sync / 2 status docs），`--check-inputs --status-docs-only` 与 `--check-inputs --apply` 均 exit 1。未调用 API、未创建 request、未执行 Git 写入或 push。

Evidence：[`final-summary.json`](../output/git-sync/xyy-20261023-01/luna/run-final/final-summary.json)、[`source-before.json`](../output/git-sync/xyy-20261023-01/luna/run-final/source-before.json)、[`source-after.json`](../output/git-sync/xyy-20261023-01/luna/run-final/source-after.json)、[`source-compare.json`](../output/git-sync/xyy-20261023-01/luna/run-final/source-compare.json)、[`npm-verify.log`](../output/git-sync/xyy-20261023-01/luna/run-final/npm-verify.log)、[`format-check.log`](../output/git-sync/xyy-20261023-01/luna/run-final/format-check.log)、[`production-audit.log`](../output/git-sync/xyy-20261023-01/luna/run-final/production-audit.log)、[`api-static/`](../output/git-sync/xyy-20261023-01/luna/run-final/api-static/)。

Remaining risks：GitHub commit/push、hosted CI 和安全 advisory remediation 尚未由 Luna 执行；本结果仅是独立源等价与本地验证证据。

### XYY-20261023-02 — Astro advisory remediation independent harness preparation

Task ID：`XYY-20261023-02`；Result：**PREPARED / WAITING FOR TERRA FREEZE**。

已读取合同、`DEV_STATE.md`、基线 `26ecb95844dc82bb45b6d908d77bfc73c20ff2cb`、当前 package/lock、CI workflow 与相关 contact/news E2E。当前工作区 package 仍解析 Astro `7.2.8`，Node `v24.18.0` / npm `11.16.0`；Terra 尚未提供可供 Luna 验收的最终 freeze，未运行 `npm ci`、`npm audit`、`npm run verify`、format、build 或浏览器。

准备了 [`run-ci-fix-task02.sh`](../output/ci-fix/xyy-20261023-02/luna/run-ci-fix-task02.sh)、[`source-snapshot-task02.py`](../output/ci-fix/xyy-20261023-02/luna/source-snapshot-task02.py)、CI 同值原生资产校验 [`check-cn-font-split-task02.sh`](../output/ci-fix/xyy-20261023-02/luna/check-cn-font-split-task02.sh)、loopback-only [`network-guard-task02.cjs`](../output/ci-fix/xyy-20261023-02/luna/network-guard-task02.cjs) 与 [`README.md`](../output/ci-fix/xyy-20261023-02/luna/README.md)。运行器要求 Terra freeze 与 `RUN_LUNA_TASK02=1`，拒绝覆盖旧证据；标准 Playwright 应用使用 `4399`，应用浏览器显式使用 `PLAYWRIGHT_BASE_URL=http://127.0.0.1:4399`，不启动手工 app/CMS/receiver。fresh `npm ci` 后会在 private build 内验证固定 asset 的 size/SHA/ldd/require，再执行 audit/verify/browser；应用 verify/browser 阶段使用网络护栏，只允许 loopback；不复制 `.env`，不连接生产、真实 CMS/receiver、数据库或执行 Git 写入。

源快照基于 1,739 文件 baseline manifest，允许差异仅 `package.json`、`package-lock.json` 和 Terra 日志 `docs/TERRA.md`；其他漂移 fail-closed。冻结后计划独立执行 Node/npm 版本、capacity 包装的 fresh install/verify、`npm audit --omit=dev`、format/diff，以及默认 4399 配置下中英文 contact 桌面/移动和中文正文六图、英文 published-only/empty fallback news 回归。以上为准备记录，不构成 PASS；Task01 历史结果不复用。

静态检查：`bash -n`、Python `py_compile`、Node `--check`、JSON parse 和 `git diff --check` 均 exit 0；本地未发现 Node22 二进制，当前仅记录 Node24，不能宣称 Node22 本地通过。原始记录见 [`static-checks.txt`](../output/ci-fix/xyy-20261023-02/luna/static-checks.txt)。证据摘要：[`preparation-summary.json`](../output/ci-fix/xyy-20261023-02/luna/preparation-summary.json)。

### XYY-20261023-02 — Astro advisory remediation independent verification

Task ID：`XYY-20261023-02`；Result：**PASS（Node24 本地隔离验证；Node22 hosted CI 仍为独立闸门）**。

Terra freeze SHA `81aec1f691c670195e17221ab101d355a0d2b09f3cae110eb6e1c7357dae7526`，状态 `CANDIDATE_FROZEN_FOR_LUNA_NOVA`。`package.json` SHA `6f2cc87dd6a981ed89dab75cb0a38aabd962c26d037474a001b1eb08cd6e8c85`、`package-lock.json` SHA `dff6a8379a569f05e91bf4d849f2af493bf7174040d9dd6a5848471a706b347f` 精确匹配；解析版本 Astro `7.3.3`、Vite `8.1.6`、sanitize-html `2.18.1`、`@astrojs/node` `11.1.4`。

正式 rerun 使用新的 ignored private build，排除全部 `.env*`，并由标准 Playwright 配置管理生命周期。fresh `npm ci` exit 0，capacity 峰值 `911,155,200` bytes / `43,395` inodes；CI 同值 `cn-font-split` 固定资产 size/SHA/ldd/require exit 0；官方 registry `npm audit --omit=dev` exit 0、0 vulnerabilities。`npm run verify` exit 0：771 diagnostic files、0 errors/0 warnings/6 hints，Vitest 155/155 files、1116/1116 tests，build PASS；verify capacity `418,115,584` bytes / `2,042` inodes；format 和 `git diff --check` 均 exit 0。

独立浏览器回归均使用标准配置、4399 loopback 和网络护栏：contact 中文/英文桌面移动及 recovery/acceptance/conversion **132/132 PASS**；news body images **2/2 PASS**（桌面/移动六图、draft/future 404）；English news fixture/visibility **8/8 PASS**。source compare `changed=0, unexpected=0`，private build 环境文件数为 0。

首轮证据 `run-final` 在 verify 前发现 harness 仅排除精确 `.env`、误复制 `.env.production`；该文件内容未在工具输出或保留证据中展示，无法证明旧 npm 子进程从未读取；随后停止并保留日志。其 detached npm-ci 进程组/子进程已按精确 PID 清理；修正为排除全部 `.env*` 后使用新目录 `run-rerun-envfix` 完成正式验证。首轮问题归类为 harness 安全缺陷，不是应用或依赖测试失败。详细汇总见 [`final-summary.json`](../output/ci-fix/xyy-20261023-02/luna/run-rerun-envfix/final-summary.json)、[`freeze-check.json`](../output/ci-fix/xyy-20261023-02/luna/run-rerun-envfix/freeze-check.json) 和 [`run-final-env-copy-failure.json`](../output/ci-fix/xyy-20261023-02/luna/run-final-env-copy-failure.json)。

Remaining risks：Luna 本地运行时为 Node24，未宣称 Node22 本地通过；需 hosted Node22 CI 完成。Luna 未执行 Git push、hosted CI、生产/CMS/receiver/database 写入或真实 POST；本结果是独立本地验证 PASS。

Post-review cleanup：Nova 发现两轮已结束 private build 仍保留隐藏目录；确认无活跃本任务进程后，已删除 Luna 自建的两轮 `private-build` 与对应临时 npm/cache 目录，保留外层原始日志、manifest、source compare 和测试结果。清理后 Luna 目录无 `.env*` 文件、`.aws/.codex/.claude` 目录或 private-build。harness 已从全目录 `copytree` 改为仅复制 `git ls-files` 的普通 regular files，并排除 `.env*` 与私有目录；无 secret 临时 fixture proof exit 0，`privateContentsRead=false`。证据：[`cleanup.json`](../output/ci-fix/xyy-20261023-02/luna/cleanup.json)、[`copy-fixture-proof.json`](../output/ci-fix/xyy-20261023-02/luna/copy-fixture-proof.json)、[`copy-tracked-source-task02.py`](../output/ci-fix/xyy-20261023-02/luna/copy-tracked-source-task02.py)。

### XYY-20261023-03 — PageSpeed 本地独立验证

- PASS。仅复制获准跟踪普通源码及新增候选，排除真实环境和私有文件；隔离 fresh npm ci 解析 Astro7.3.3 / Node24.18.0 / Playwright1.61.1，锁未改变。20 候选冻结与1743隔离源码最终哈希保持。
- 完整 verify exit0：775类型文件零错/零警告/6既有hints，156文件1140单测及build、939维护预算、资源/cache检查通过。format/diff通过；9个目标E2E文件95通过、5既有mobile条件跳过、0失败，新增motion双端10项全通过。无JS首屏标题和CTA保持，CSS请求7→4，0内联执行脚本，CSP不变，8处对比度最低4.9169，双端滚动viewport无横溢。
- 69项HTTP缓存检查与13项隔离Nginx1.30.6检查通过；16原图、49旧hashURL、14其他图组保持，六新变体减小11.90%–14.30%。测试仅dummy/loopback，网络guard无外连拦截事件，测试Web进程已停止。Nginx使用本地自签证书与mock上游，不能替代实际服务器TLS/版本验证。
- 失败保留：R1真实模块变量冲突由Terra修复；R2为隔离根临时缓存被ESLint扫描，仅修harness路径；HTTP最初healthz/contact响应假设经HEAD基线对照纠正，条件304用原生HTTP避免Node fetch注入no-cache。没有改lint规则、应用断言或业务实现。完整证据 `output/pagespeed/xyy-20261023-03/luna/final-summary.json`；本条由Sol按独立交接补录。

### XYY-20261023-05 — GitHub main 发布独立验证与公网验收

- **PASS**。候选 `356a89ba7a37ee8c123c76960bc4c99aae6bd3c1`，release `20261023T091332Z-356a89b`，最终 R3 artifact SHA `c6be1073ac093c90d97e7c4d56f4979061c8095050e9ee5ec55b2c7d9ea827ad`。独立读取 hosted CI run `39924822833` 完整 success：Node22.23.3、audit零漏洞、156文件1140单测、431 E2E通过/17既有跳过、6 formal通过；仅完成后生成不可覆盖 CI gate，未触发重跑。
- 隔离 root/no-network/Python-I actual-main 21场景、调用链12场景通过；真实文件owner/mode/link/hash与原子切换执行，Git/npm/systemctl/HTTP边界模拟。1050制品文件、84 delta、79删除逐字节核验；49旧生成图、原图、Baidu保留；本任务loopback真实制品核心zh/en HTML、版本、资源/CSP通过。R1环境文件前缀边界与R2回退错误传播发现均经最小修正和独立复测，历史证据保留。
- 生产安装的esbuild内部双硬链接在切换前被保护规则拒绝；独立恢复12场景+caller6场景验证只处理精确两文件、不重复npm、外部链接与漂移修改前拒绝、失败可见。Nginx首次reload后立即探针遇旧worker而回退；独立恢复11场景验证最多5轮/15次只读GET、逐次记录、配置只替换一次及失败恢复；caller仅3字面量差分复用已测逻辑。实际执行由Sol完成，最终server读回新1050/旧1053 inventory一致，CMS与Nginx master保持，canary已停。
- 公网桌面1440×900、手机390×844各12核心路由通过；前后/version全字段精确匹配本次SHA/release/buildTime。首页CSS请求7→4，首载motion0、滚动只加载一次、无JS首屏CTA、reduced-motion、弹窗、固定header viewport、8处对比度最低4.9169均通过；无JS错误、横溢、可执行内联脚本、越界或写请求。已视读中英文双端首页、手机CTA与英文contact截图正常。
- 公网GET/HEAD：新6图精确bytes/SHA、旧49图200和一年immutable、原图7天、字体既有一年策略、HTML no-store及CSP保持；实际HTTP/2、TLS验证、HSTS604800（无includeSubDomains/preload）、308路径查询保留及403/404/CMS404/ACME404通过。
- 探针修正完整保留：容器默认tmpfs不足4GiB、HTML重复font link不等于请求数、npm --version不等于安装、html语言契约zh-Hans、字体无immutable；about流式视频使networkidle持续pending，定向证实200/load/H1/video ready4后改用load+可见H1，业务断言保持。未改实现或弱化内容契约。
- 证据：`output/release/xyy-20261023-05/luna/final-summary.json`、`ci-release-gate.json`、`pre-deploy-acceptance.json`、`recovery-acceptance.json`、`nginx-recovery-acceptance.json`、`post-deploy/2026-10-23T10-01-35-453Z/browser-result.json`、`post-http-r2/http-result.json`。Luna未读真实凭据/环境值、未执行生产写/CMS私有或DB访问/真实POST；测试服务、浏览器及专用容器已退出。未宣称新的Google PageSpeed分数；Nginx旧http2语法有deprecated提示但syntax exit0与真实协议通过。

### XYY-20261026-01 — 已部署版本公网只读独立验收

- **PASS**。未发现新候选，未执行发布、重启或任何外部写入。独立 GET `/version` 返回 `200`，精确回读 gitSha `356a89ba7a37ee8c123c76960bc4c99aae6bd3c1`、release `20261023T091332Z-356a89b`、production 与 CMS schema `2026-10-english-news-separation`。
- HTTP GET：`/`、`/about`、`/cases`、`/news`、`/contact`、`/en/contact` 均 `200`；`/supply-chain-whitepapers` 按站点 canonical 规则 `301` 至 `/supply-chain-whitepapers/`，后者 `200`。未请求 `/healthz`、receiver、CMS 后台、数据库或退役站点。
- Tests performed：Playwright CLI Chromium 仅同源 GET，首页与联系页各执行 `1440x900`、`390x844` 四组冒烟；四组标题/可见 heading、首屏图片 `complete=true` 且 natural dimensions 有效、横向溢出 `0px`、pageerror/console error 均为 0。浏览器观察到 `blockedWrites=[]`、`blockedExternalRequests=[]`；未提交表单。视觉复核首页桌面和联系页手机截图通过。
- Regression coverage：覆盖首页与联系页桌面/移动首屏、版本身份、主要公开路由 GET、同源请求边界。证据：[`final-summary.json`](../output/release/xyy-20261026-01/luna/final-summary.json)、[`http-get.json`](../output/release/xyy-20261026-01/luna/http-get.json)、[`browser-smoke.json`](../output/release/xyy-20261026-01/luna/browser-smoke.json)、[`home-1440.png`](../output/release/xyy-20261026-01/luna/home-1440.png)、[`contact-390.png`](../output/release/xyy-20261026-01/luna/contact-390.png)。
- Remaining risks：本轮是有界公网只读 smoke，不替代完整 `verify:release`；真实 POST/receiver、CMS 私有内容、数据库、SSH、healthz 与生产变更均未测。服务器 current/服务状态、DNS 与源码精确一致性采用 Sol 的独立证据，本日志不重复宣称。


### XYY-20261026-02 — 官网独立询盘与企业微信群通知独立验证

- **PASS_LOCAL**。基线 HEAD `356a89ba7a37ee8c123c76960bc4c99aae6bd3c1`；保留既有状态/角色日志及并行实施变更，Luna 未修改业务源码。新增 `tests/unit/contact-notification-pipeline.test.ts`，实际串联公开 POST 校验、模拟 Directus create-only 204 持久化与通知 worker：完整字段/白名单、关闭和历史 NULL 不补发、落库失败无任务、未知送达需人工重试共 4 项通过。所有网络边界使用 mock 或显式 loopback/dummy。
- R2 `npm run verify` exit 0：789 类型文件 0 errors / 0 warnings / 6 既有 hints，Lint、954 文件维护预算、资源/cache 检查、162 测试文件 / 1201 单测、Astro server build 全部通过。全量 `npm run format:check` 与后续唯一修复测试目标格式、最终 `git diff --check` 通过。Node v24.18.0，沿用已安装依赖；依赖未改，未执行 fresh npm ci/audit。
- 独立锁探针以临时 fake Node 运行真实 wrapper：首个实例 exit 0、持锁并发实例 exit 75、释放后再次 exit 0；锁内标记有效，未启动真实通知进程。最终 61 份冻结候选无漂移；812 个客户端构建文件未命中本次 dummy 令牌、测试 webhook key 或私有设置字段标记。
- R1 原始失败保留：全量 1200 单测通过 / 1 项失败，`contact-service-cms.test.ts` 仍要求仅 5 个历史服务选项，与已批准的 8 个当前值 + 5 个历史标签不符；原实施者精确补齐测试契约后，Luna 完整 R2 复测通过，业务源未改。原件 `verify.log`、`verify.exit`、`r1-summary.json` 未覆盖。
- 证据 `output/contact-notifications/xyy-20261026-02/luna/final-summary.json`、`verify-r2.log`、`pipeline.log`、`flock-result.json`、`freeze-check-final.json`、`client-scan.json`。未执行真实 CMS schema/权限/数据库写入、群消息、部署或 Git 操作；未测真实 CMS 管理 UI、生产网络或其他 Node 版本。前台页面未改，未运行完整浏览器/verify:release；上线仍须准确目标迁移、最小权限及单主机 worker 验证，unknown 由人工核对后补发。

#### XYY-20261026-02 — Nova P2 修复后的 R3/R4 独立复测

- 上述 R2 PASS 对应审阅前候选，原汇总保留为 `luna/final-summary-r2.json`。Nova 发现 CMS 读取缺失业务字段仍发空消息的 P2 后，原实施者新增完整字段校验；Luna 扩充跨层模拟 CMS 缺字段测试，确认保留完整已保存询盘、标记 `failed/NOTIFICATION_LEAD_DATA_INVALID`、零群发送，随后正常询盘仍可发送，pipeline 共 5/5 通过。
- 最终 **R4 PASS_LOCAL**：完整 `npm run verify` exit 0，789 类型文件 0 errors/0 warnings/6 既有 hints，162 测试文件/1218 单测、Lint、954 维护预算、资源/cache 与构建通过。R3 全量格式及后续唯一两行测试修复目标格式、最终 diff 通过；63 份最终候选冻结无漂移，812 客户端文件敏感 fixture 标记零命中。未重复不受修改影响的 flock 验证。
- R3 原件保留：新功能测试均通过，唯一失败是既有 `local-dev-port.test.ts` 未等待监听就绪，期望 occupied/command 却得到 free；单 worker 隔离同样失败，不能归因为并发负载。独立 loopback 探针明确 await listening 后 0/10/100ms 三次均得到原期望结果。经 Sol 扩权，Luna 只在该测试增加 `node:events` 的 once 导入与 await listening 两行，所有原断言和业务源保持；修后定向 3/3 与 R4 全量通过。失败日志、探针、修后结果均保留，未盲目重跑或放宽断言。
- 最终证据 `luna/final-summary.json`、`verify-r4.log`、`source-freeze-r4.json`、`pipeline-r3.log`、`r3-summary.json`、`port-r3-probe.json`、`local-dev-port-ready.log`；路径根为 `output/contact-notifications/xyy-20261026-02/`。仅模拟/loopback，本地验证限制与前述相同；无真实 CMS/数据库/群消息/部署，仍需 Nova 复审及主代理验收。


### XYY-20261026-03 — 新隔离本地全栈独立验收

- **PASS_LOCAL_STACK**。仅验收本次隔离 Directus12.1.1/PostgreSQL16.15 与 Astro7.3.3 本机服务；网站 `/`、`/contact`、`/en/contact` 与 CMS `/admin/` 均200，开发服务 `/@fs/.../backend/private/runtime.json` 403。Web4321/CMS8055仅127.0.0.1监听，数据库未发布host端口；web80927、worker锁77606与Node77615跨多轮命令持续存活。
- 经公开 `/api/contact` 仅提交一条虚构“本地联调测试 XYY-20261026-03”，id1且联系留言总数1，完整国家、电话、留言精确回读；worker实际处理后 `suppressed`、attempts0，CMS显示“通知已关闭”，此条保留给用户预览。实际settings为disabled、Webhook空、max_attempts3；未启用或发送真实企业微信群消息。修复后实际singleton存在，第二次只读schema plan为operations0/initializeSettings false，无Luna迁移写入。
- 匿名/content/contact分别读取两私有集合共6次均403；实际权限contact仅contact_leads/create，worker仅contact_leads/read,update与settings/read；content仅内容集合/files的read。Core实际为获准集合内全部字段`*`，不宣称字段级最小权限。凭据与浏览器认证state均0600，未输出secret。
- Playwright CLI实际确认“联系留言”“企业微信通知”导航、disabled/空Webhook设置及id1完整详情；中文联系页1440x1000、390x844视觉通过，横溢0，联系页console0errors/0warnings。CMS首次登录WebGPU fallback/performance警告、0错误；许可证/owner引导仅Skip/Remind Later，无接受协议或提交Owner。浏览器有loopback-only网络限制，未改用户原有会话；独立CLI会话保留供Sol复查。
- 原安装依赖Astro7.2.8与锁7.3.3不一致由Sol执行npm ci对齐，首轮证据保留。最终独立重跑通知worker/control/message与schema四文件60/60单测通过，typecheck789文件0errors/0warnings/6既有hints；未提交或部署，按本次范围未运行全verify/release。Luna未改业务源码、权限或容器。
- 证据：`output/local-fullstack/xyy-20261026-03/qa/final-summary.json`、`api-result.json`、`notification-schema-r2-tests.log`、`typecheck-r2.log`、`container-state.txt`、`process-state.txt`、`worker.log`；视觉截图在`output/playwright/xyy-20261026-03/`，包括`cms-notification-settings.png`、`cms-lead-detail.png`、`contact-1440.png`、`contact-390.png`、`contact-form-390.png`。本结果不代表生产迁移/发布或真实群投递通过，也未验证重启自动启动。


### XYY-20261026-04 — 发布前独立检查与生产 CMS 只读验收（阶段记录）

- 本轮风险HIGH，Luna只执行本地验证和获准生产只读回读，未执行Git写入、迁移、服务切换或真实群发送。初始69候选归属明确，1633应用文件冻结；R1完整verify通过：789类型文件零错/警告、162文件1228单测、954维护预算及Lint/资产/cache/build通过。独立prod audit发现body-parser/undici两项high，已返回Sol修复并保留失败证据，未弱化审计。
- Sol最小锁文件修复后，隔离`luna/runtime`只复制1763个获准普通源码文件，排除真实.env、private/output/.git、未跟踪内容与依赖；fresh npm ci及`npm audit --omit=dev` exit0，生产依赖零漏洞。安装Astro7.3.3、body-parser2.4.0、undici8.12.3及body-parser子依赖content-type2.1.0；全依赖安装提示仍有23项开发依赖漏洞，不宣称全依赖审计零问题。根node_modules和用户本地服务保持。cn-font-split本机资产按CI固定6145760字节/SHA精确核验后仅补入隔离依赖，require成功。
- 精确CMS r3a阶段SHA `7c2ab97cbcb793d652d2932d628bbca69287e093dd3c5284bd5b101ef9a3a4a7`：30个Python真实main本地边界模拟/静态场景及6个实际内嵌Node CAS场景通过。覆盖审批/目标/目录与inventory、已审完整plan、旧资料摘要/NULL、disabled、权限边界和失败停止。API/Node迁移边界模拟、主机身份及root所有权使用fixture，不将其当真实生产执行。
- 首版169文件migration包含3个graphify隐藏条目，与stage拒绝隐藏路径规则冲突，独立发现FAIL并退回Sol；修成9个必要模块后，archive/inventory/root/staged源码逐字节一致，Node模块import与CLI help、两caller语法/精确参数检查通过，未执行生产shell。harness首轮umask002以及把CLI当纯模块import的错误均保留日志，只修测试夹具/调用方式。
- Sol实际CMS执行后，独立生产GET/只读验收PASS，receipt SHA `a8338424b66440011d8a6167175700713baded6826c90838c82a007c83edcac1`。35原权限与3原策略完整保持；新增两身份仅四项获用户明确批准的集合级`*`权限，匿名/content/intake读两私有集合6次403，worker200；settings关闭、key空、最多3次，第二次schema plan零操作。原联系记录实际0条，前后摘要/计数一致且7新字段非NULL计数0，不能宣称非空历史数据迁移实测。旧release/env与Web230145/CMS259673/Nginx60141保持，worker未启。首次回读harness把无id元数据按id排序失败，改为完整对象规范化比较后通过；原失败保留。
- 最终gate改verified后同步隔离candidate，1763文件/1629应用文件冻结。`checkpoint.json`确认新依赖下完整verify子命令通过、format/diff通过、prod audit0、root/runtime应用零漂移；802客户端文件敏感fixture/私有设置标记零命中，真实env复制0，Node网络护栏无阻止事件。通用secret扫描剩一个测试常量启发式类别交Nova独立确认，未输出值。当前完整verify:release仍在标准448项E2E阶段，尚未给出fullrelease PASS或部署结论。
- 证据根`output/release/xyy-20261026-04/luna/`：`r1-summary.json`、`candidate-ready-r2.json`、`stage-r3a-result.json`、`stage-node-cas-result.json`、`migration-runtime-r1-finding.json`、`migration-runtime-check.json`、`cms-live-readback.stdout`、`source-freeze-final.json`、`checkpoint.json`、`verify-release.log`。正式生产切换及最终门禁结论待后续记录。


#### XYY-20261026-04 — 最终发布门禁与上线后独立只读验收

- **PASS_INDEPENDENT_PRODUCTION_READONLY_AND_BROWSER**。最终隔离 `npm run verify:release` 已实际 exit 0：789 类型文件零错误/警告、162 文件 1228 单测；标准 E2E 431 通过、17 配置跳过、0 失败，formal 6/6 通过，末次构建通过。format/diff 与 1629 应用文件冻结零漂移、802 客户端敏感标记零命中；生产 audit 零漏洞。Nova 已确认唯一测试常量为纯 mock。证据 `luna/final-summary.json`、`verify-release.log/.exit`；不沿用前述阶段记录的“仍运行”状态。
- 正式生产发布 `20261026T091612Z-4e4bfa5`，SHA `4e4bfa5f7b9c39456995ac87caea2b1870c1bbe1`、tree `41ad099dfae92f777e6e5657c1823a708e51527b` 与 1058 制品文件逐项哈希、源码 checkout clean 精确一致；旧 release 保留。Node22.23.2，Astro7.3.3/body-parser2.4.0/undici8.12.3 与 lock/制品一致。最终 activation receipt SHA `8856525a072ff6c94015e051064bdf2a6a15c605741173cf18cd42f00773f4ac`；Luna 只读回读 exit0，未执行部署。
- 公开域名仅解析到 8.138.148.179；11 项 HTTPS GET 含 `/version`、`/healthz`、中英联系页和 `/admin/` 均200，精确版本与 cmsContent/contactStorage 健康通过。四张1440/390中英文联系页截图实际视读通过，字段/提交控件完整，横溢0、断图0、console0错误/警告；证据导航均同源GET/HEAD护栏，64次获准请求、0写请求，未填表/提交。
- Web常驻启动器PID350927的cwd为 `/`，同一service cgroup唯一应用Node子PID350938的cwd精确为新release，process title为 `node /data/xyy/current/server.mjs`。通知flock PID351013、Node351018、UID987/GID985，单Node、独占全局锁、0700状态目录/0600锁、web UID无法读worker env文件或进程env；CMS259673/Nginx60141和配置保持。worker实际启动恢复0、错误0、重启0；无自身CMS请求的6.5秒观察窗口内rchar+1652/wchar+975、读写调用各+2，与已核验5秒轮询代码一致。空队列没有逐轮日志，不能把此观察宣称逐请求抓包。
- CMS私有集合匿名/content/intake六次403、worker200；settings关闭、Webhook空、最多3次，生产留言0、发送尝试/送达状态0。没有新增生产留言、CMS写入或真实企业微信群消息；空表不证明非空历史迁移。用户本地web80927/worker77606与77615仍存活，4321/contact和8055/server/ping均200，未重启。
- QA首三轮原件保留：MainPID cwd、进程标题argv格式及正常轮询日志可见性假设先后失败；只读诊断后修正验收识别，业务与服务不变。首次浏览器guard命令语法错误已修正，初次只读页面导航随后用护栏重载并完成四张证据。部署第一轮CHDIR失败与获批11路径权限修复由Sol/Terra另存，Luna未修改生产权限；当前只读验收绑定成功的第二轮回执，不混入旧尝试日志。
- 最终证据根 `output/release/xyy-20261026-04/luna/`：`postdeploy-final-summary.json`、`postdeploy-readback.stdout/.exit`、`postdeploy-public-http.json`、`postdeploy-browser.json`、`postdeploy-browser/{zh,en}-{1440,390}.png`、`postdeploy-local-preview-preserved.json`。本阶段未重跑全套测试，未扩大为真实投递验收。

### XYY-20261026-05 — GEOInflow tracker、回放与热图独立验收

- **PASS_AFTER_ENVIRONMENT_RECOVERY**，仅隔离工作树验证，基线 `4e4bfa5f7b9c39456995ac87caea2b1870c1bbe1`。应用三个文件、package/lock 与 R5 开始冻结字节一致，其他受跟踪测试/配置无改动。完整 `verify:release` 实际运行，原件 **exit 1**：类型 789 文件零错误/警告、162 文件 1229 单测及 verify build 通过；E2E 448 项原结果为 420 通过、16 原条件跳过、12 Chrome 启动失败。失败均为长 TMPDIR 超过 Unix socket 路径限制，非页面断言；短 TMPDIR 原两份 spec 双端定向复测 exit 0，11 通过、1 既有 mobile SSR 条件跳过。`coverage-map.json` 按 project/file/完整 title 与 ID 覆盖全部 448，最终 **431 通过、17 原条件跳过、0 未解决**；随后完整 formal **6/6** 与末尾 build exit 0。没有把原完整命令改称成功或把 448 写成全部通过。
- 最终正式 origin 编译制品 focused **7/7 PASS**：中英首页、静态 privacy 桌面/手机每页 tracker 与 recorder 各一次、精确 website ID、外链 loader、对应 CSP、无页面/CSP 错误和横向溢出；实际 bundle 在完全拦截 mock 中产生 pageview、record、heatmap。mock 采样 100% 仅为确定性验证，strict 可见文字遮罩、真实 blockSelector 对私密区域的空尺寸占位与 input 阻断通过；localhost 静态页面可加载 tracker，但零发送、零 recorder 请求。四张首页截图已视读。未据此宣称真实采样配置或生产上报完成。
- R1 因基线对齐、R2 因用户撤销官网范围、R3 因新增回放/热图范围中止；R3/R4 的早期非标准端口失败曾被末尾进度监控漏报，已保留纠正记录；R4 最终按环境失败停止。R5 初次 focused `/en/` 的 mock 301 触发 Playwright 后续 redirect 不再路由，读取了当前公网英文页，不能称该首轮零公网；本地探针确认 canonical `/en` 有 tracker。修正为 canonical `/en` 且任何 mock 3xx 直接失败，另以 loopback 断言 `/en/` 301；原失败保留，无应用代码修改。
- 发布工具隔离回归 **29/29**，输入守卫 3 组（11 tracked、14 untracked 路径及合法 docs/output/ignored 产物）通过。覆盖 delta 保留/删除、原 release 不变、完整 inventory、坏 payload/path/symlink 拒绝、canary/live 回退和只重启 Web；全为临时目录/mock，无真实 systemctl。首个祖先 symlink 缺陷经 Sol 修复后通过，错误原件保留。最终脚本 SHA 见 `delta-tested-final.sha256`。
- 证据：`output/geoinflow/xyy-20261026-05/luna/r5/final-summary.json`、`coverage-map.json`、`final-freeze.json`、`tracker-smoke.json` 与所列原始日志。Luna 未部署、推送、操作真实 CMS/数据库；后台站点设置与服务器发布由 Sol 另行验收。

### XYY-20261027-01 — robots 公共图片目录独立验收

- **PASS_LOCAL**。隔离无真实 `.env` runtime，源码对应提交 `083b76f1c05192a8ab12668c30d12503bfa4b6a3`，robots 仅两组新增 `Allow: /api/cms-assets/`。主仓及 runtime 各 1637 个冻结文件逐字节零漂移；未修改实现、测试配置或断言，未提交或部署。
- 本轮完整 `npm run verify:release` **一次实际 exit 0**（09:02:47–09:32:52）：789 类型文件零错误/警告，162 文件 1229 单测，Lint/维护/资产/cache 与 verify build 通过；标准 E2E **431 通过、17 既有条件跳过、0 失败/不稳定**，报告覆盖全部 **448 唯一 ID** 并保存每项 skip annotation；formal **6/6** 与末尾 build 通过。标准端口 4399/4401/4402 结束后无监听，现有 4321/8055 服务未操作。
- 实际 loopback GET robots 的两组公共图片 Allow、原 Disallow、text/plain 和 86400 缓存通过。Googlebot/OAI 均允许精确图片 `3d30ed11-aaa2-442e-9900-3240b91ef7c9`、其他图片目录及 Sol 提供的 64 条生产 sitemap 清单；`/api/contact`、其他 `/api/`、admin/cms/preview/search 仍禁止。本地 dummy CMS sitemap 62 条也全部允许。Luna 未访问生产图片；线上图片 HTTP200 由 Sol 发布后核验。focused 首两轮 header 大小写与 CI sitemap origin 假设错误已保留日志，仅修 harness 后真实进程 exit0。
- 发布工具隔离模拟 **33/33** 与输入守卫 **3 组**通过（11 tracked、14 untracked 拒绝，docs/output/ignored 允许）。覆盖 delta 保留/删除、旧 release 不变、base/inventory/hash/path/symlink 拒绝、request-policy payload 拒绝且保留 base、错误 robots 内容/headers 拒绝、canary/live 回退、unit ownership 和仅重启 Web；无真实 systemctl/SSH。精确工具 SHA 及日志见 `tool-test-summary.json`，Nova 已独立审阅。
- 启动前发现旧 Node 护栏对已归一化数组二次 normalize 导致 socket 检查绕过；原前检曾尝试 4321/8055/公网 TCP 连接，未发 HTTP payload，诊断进程已停止，原件保留。只修本任务护栏后 **150 个 stub socket 组合**与短 `/tmp/xyyr01-luna` 的真实 Chrome 空白页启动通过，再启动 full gate。护栏 SHA `5ac65f1c676bcafcfbdea2db0c690961fc25a090b449f0e6d986b0b9d7819b25`；完整 gate 记录 344 次安装、0 blocked 事件，这一计数不等于原生浏览器出网隔离证明。无真实 CMS/数据库写入、统计提交或生产变更。
- 证据根 `output/robots/xyy-20261027-01/luna/`：`final-summary.json`、`coverage-map.json`、`final-freeze.json`、`verify-release.log/.exit`、`robots-get-summary.json`、`tool-test-summary.json`、`guard-preflight.json`、`browser-preflight.json`。仅本地验收通过；最终制品审阅和授权发布由 Nova/Sol 处理。

### XYY-20261027-02 — 英文 About SEO 独立验证

- **PASS**。Luna 在隔离候选 `/tmp/xyy-seo02-qa.YNOOhv`、`127.0.0.1:4528`（PID 40088）独立验证；干净基线 `/tmp/xyy-seo02-base.It8Txo`、`127.0.0.1:4527`（PID 35551）保留。候选无真实 `.env`，两服务按 Sol 要求暂留给 Nova/Sol 只读复核；未操作 4321/8055。
- 英文 About title/OG/Twitter、唯一 H1、副标题、审核简介、首页/Cases About 内链可见性与导航、键盘 focus、视频暂停/播放、历史弹层开关均通过。1440/390/360 About 文字区及两处内链截图无明显裁切/横溢；Home/Cases 内链在 390/360 均可见、指向 `/en/about` 且无横溢；证据见 `output/seo/xyy-20261027-02/luna/screens/`。
- 七路由 `/`、`/about`、`/cases`、`/en`、`/en/about`、`/en/cases`、`/en/contact` 对照 Sol 基线：status、canonical、hreflang、Organization 完整属性 7/7 通过；仅 `/en/about` title 按 AC 变更，其余 title 保持。中文 `/about` H1/简介主文对照相等。完整 JSON 见 `metadata-regression.json`。
- no-JS `/en/about` 的 H1/简介可读且无横溢；`translateAboutOverview` 精确 fallback 输入返回审核英文，changed/empty 输入均返回空。定向 Vitest 2 文件 5 tests exit 0；`git diff --check` exit 0。
- 浏览器 route guard 仅在最终 reload 阶段拦截非 loopback 请求，页面 0 console errors；Node guard 的 3 条启动 DNS bind 阻断记录保留在 `luna/guard.jsonl`。这不是主机级网络隔离证明；未运行完整 `verify`/`verify:release`，Terra 证据仅为其记录的 typecheck、lint、目标单测与 24 项 E2E。
- 机器可读交付 `output/seo/xyy-20261027-02/luna/final-summary.json`，说明文档 `final-summary.md`。HEAD `547747700396a555ebe68f20f09e2cad824c544b`；候选与 workspace 的 12 个实现/测试路径逐字节匹配，Luna 未改实现或既有断言。
### XYY-20261027-03 — CMS 图片编辑独立验证

- **FAIL（P1）**：`app/src/interfaces/input-rich-text-html/drawers/image-drawer.vue:88` 仍传入 `VUpload :multiple="false"`。Directus `VUpload` 只有 `multiple === true` 才调用多文件 `uploadFiles(File[])`；当前 false 分支只上传首个文件，因此本地一次批量上传未实现。
- 官方 v12.5.0 原生定向测试独立复跑：`pnpm --filter @directus/app exec vitest run .../use-image.test.ts .../luna-image-batch.test.ts`，2 files / 24 tests，exit 0。测试覆盖注入 `File[]` 的顺序、批量插入、undo/redo、取消清空和文档切换保护，但未覆盖 Drawer 的 VUpload 属性，不能抵消上述 P1。
- 以官方 app build 产物启动 loopback `127.0.0.1:4530` 静态预览：Directus shell 可加载，但因未连接 API 在 `/admin/setup` 返回 404/Unexpected Error；未宣称真实 Studio UI、上传流程或桌面/手机交互通过。未访问真实 CMS、数据库或生产环境。
- 证据：`output/cms-editor/xyy-20261027-03/luna/fail-batch-upload.md`、`sol/luna-app-tests.log`、`sol/luna-app-tests.exit`。待 Terra 将 Drawer 改为 `multiple=true` 并重新冻结后，需重跑批量上传与浏览器验证。

#### XYY-20261027-03 — R2 浏览器与补丁独立复测

- R2 fixture 已实际在 `http://127.0.0.1:4531/admin/` 打开，挂载真实 `EditorContent`、Tiptap `editorExtensions`、`useImage`、`ImageDrawer`、`ImageBubbleMenu` 与 `VUpload`；Axios 仅替换为确定性内存 mock，文件为虚构 SVG，无 CMS/DB/外网请求。R2 live DOM 确认 `<input type=file multiple accept="image/*">`。
- 桌面长文末行真实点击后，contextual image button 通过实际 pointer click 打开真实 Drawer；实际 file chooser 一次选入 `first.svg`、`second.svg`，确认列表顺序精确为 `1. first.svg`、`2. second.svg`。保存后的 ProseMirror HTML 保留末行文字并按插入顺序含两张图；一次 Ctrl+Z 变为 0 图，Ctrl+Y 恢复 2 图。证据 `luna/page-r2-bubble-upload3.yml`、`luna/page-r2-final-line.yml`。
- 390x844 实测 `document.documentElement.scrollWidth - innerWidth = 0`、body 横溢 0；点击底部末行后 contextual button 仍在视口内，截图 `luna/mobile-r2.png`。但键盘可用性失败：Tab 聚焦到 bubble 外层 `div[tabindex=0]`，Enter/Space 均未打开 Drawer；嵌套按钮虽有 `aria-label="wysiwyg_options.image"`，不能把该场景宣称 PASS。
- 结果 **FAIL（键盘交互）**，不是 R1 多选失败：R2 `multiple=true` 的实际上传与批量插入已通过；R1 pointer-hit 失败原件仍保留，R2 pointer 已成功。机器结果 `luna/browser-r2-fixture-result.json`。
- 独立补丁探针：从干净归档 apply exit 0；对目标源注入错误 preimage 后 apply 拒绝并报告 `preimage mismatch`，前后源码未被错误补丁改写。证据 `luna/apply-results.txt`、`luna/apply-clean.log`、`luna/apply-wrong-hash.log`。未执行生产 CMS/数据库/部署/Git 操作。

#### XYY-20261027-03 — R3 最终浏览器复测与独立回归

- R3 SHA `ad2598ef5d4294f7e22f68055776cf2d2c44f9d1f7da8e923c249f6e85ee18c3` 的真实 fixture 复测：标准具名 `button[aria-label="wysiwyg_options.image"]` 中心 click、Tab→Enter、Tab→Space 均打开 Drawer；wrapper `tabIndex=-1`，焦点落在真实 button。证据 `luna/r3-standard-button-click.yml`、`r3-tab-enter.yml`、`r3-tab-space.yml`。
- 实际多选 PNG/JPEG（`fixture-batch-list.png` 与系统 JPEG 测试字节）上传并保存，HTML 按顺序含 `.png`、`.jpeg` 同源 asset URL；Ctrl+Z 一次移除两图，Ctrl+Y 恢复两图。单图编辑 alt/caption/320×180 后序列化为 `figure/figcaption`，取消未保存 alt 后旧值保留。证据 `luna/r3-raster-confirmation.yml`、`r3-single-edit-saved.yml`、`r3-single-edit-open.yml`。
- 1440×1000 与 390×844 均横溢 0，底部末行附近 contextual button 可见；截图 `luna/r3-desktop-1440.png`、`r3-mobile-390.png`。`editor.setEditable(false)` 时打开入口被门控，Drawer 不出现。
- 失败上传 mock 两文件均抛错，0 图插入；错误在 Playwright console 可见，但最小 fixture 未挂载通知 host，未将其宣称为“可见 UI 提示”。图库实际加载真实 `DrawerFiles`，两条长文件名记录多选 UUID 已进入 `TabularWrapper selection=[1111...,2222...]`；点击图库 Save 后嵌套 Drawer 卸载触发 Vue runtime `emitsOptions`、`unmountComponent type`、`remove parentNode` 异常，最终图库插入因此 **PARTIAL/FAIL**，需 Sol 修复 fixture 后复验。精确复现、PID、stack 见 `luna/r3-coverage.json` 与 `.playwright-cli/console-2026-10-27T08-16-52-908Z.log`。
- 主站 `npx vitest run tests/unit/news-rich-text.test.ts`：1 file / 11 tests exit 0。Directus 原生定向回归：8 files / 184 tests exit 0，日志 `luna/native-r3-focused.log`。全目录 native 尝试因 happy-dom 的 `https://example.com/embed` 外部 fetch 挂起而中止，保留 `native-input-rich-text-html-r3.log`，没有把该命令称通过。
- 当前结果 **PARTIAL_FAIL**：业务实现的 R3 键盘、批量 raster、单图属性、光标/撤销、门控与桌面/移动布局均有通过证据；剩余门禁是 Sol 修复 fixture 的真实 `/assets/<fixture-id>.png/jpeg` 字节响应并断言 `naturalWidth>0`、通知 host 可见失败、图库 nested Drawer runtime 错误后再独立复测。Luna 未修改实现源码。

#### XYY-20261027-03 — Sol fixture 修复后的最终独立复测

- 关闭旧 Playwright default session 后重新导航 `http://127.0.0.1:4531/admin/`；使用新浏览器 PID 90785。Sol fixture 已加入官方 `#menu-outlet`、NotificationsGroup/Dialogs、原生 directives/theme 及真实 PNG/JPEG middleware。图库流程重新通过：Open → `folder_open` → 表头 select-all（两条长文件名记录）→ 图库 Save → 外层 Save；无 runtime error，两个图片均 `complete=true`、`naturalWidth=32`、`naturalHeight=24`，且插入在末行光标之后，顺序为 Gallery first PNG → Gallery second JPEG。证据 `luna/r3-final-gallery-open.yml`、`r3-final-gallery-selected.yml`、`r3-final-gallery-inserted.yml`、`r3-final-gallery-cursor-order.yml`。
- 1440×1000 与 390×844 更新截图均横溢 0，两个真实解码图片保持 32×24，contextual button 在底部行附近可见：`luna/r3-final-desktop-gallery.png`、`luna/r3-final-mobile-gallery.png`。
- 截图语义修正：`r3-final-desktop-gallery.png` 与 `r3-final-mobile-gallery.png` 只证明 toolbar 位置/横溢，不证明插入图已在视口内。重新执行真实图库多选→图库 Save→外层 Save 后，另存 `luna/r3-gallery-inserted-1440.png`；画面同时包含 `Final insertion line.` 与两张已解码图片。DOM 断言为两图 `complete=true`、`naturalWidth=32`、`naturalHeight=24`，证据 `r3-evidence-gallery-inserted.yml`。
- 失败上传重新实测：两个 mock 上传均失败，NotificationsGroup 显示两条 `[UNKNOWN] fixture upload failure: ...`，Drawer 保持打开且编辑器 0 图插入。证据 `luna/r3-final-upload-failure-visible.yml`。
- 综合结果 **PASS_LOCAL**。覆盖表 `luna/r3-coverage.json` 已更新：标准 button click、Tab/Enter/Space、真实本地/图库批量、PNG/JPEG 解码、光标顺序、undo/redo、单图属性/figure、取消、只读门控、失败提示、1440/390 均有证据。Luna 未修改产品实现。
- Remaining risks：完整目标目录 Vitest 仍因 happy-dom 外部 `https://example.com/embed` 测试等待而未完成；8 个直接相关文件 184 tests exit 0，主站 `news-rich-text` 11 tests exit 0。浏览器 raw/comparison/normalization 页面模式未单独打开，原生回归已覆盖相应测试。

#### XYY-20261027-03 — R4 文档身份/迟到会话独立复测

- **PASS_LOCAL**。R4 四个冻结源/测试哈希均与 Sol 提供值精确一致：`input-rich-text-html.vue` `5c60fe2f724b39b21a1e24440faf2b0e8749d13600ed531b050f6bbd177005e9`、`use-image.ts` `5a8b665f3919d2df0d9244d795b1ffdfe8320b8305d68fddecee82182a2046cd`、`use-image.test.ts` `efcaa8692a74b38667a4f7d15d20e5b4a29fe265917b479d2785495c98c473a1`、`document-identity.test.ts` `f578ea42ab309e5e16ad1c26cf920e7bf7d6db50702035827038ad0fc64378db`。未修改实现或 Terra 测试文件。
- 官方 app cwd 实际命令：`pnpm --filter @directus/app exec vitest run app/src/interfaces/input-rich-text-html/document-identity.test.ts app/src/interfaces/input-rich-text-html/composables/use-image.test.ts app/src/interfaces/input-rich-text-html/editable-toggle.test.ts app/src/interfaces/input-rich-text-html/value-sync.test.ts app/src/interfaces/input-rich-text-html/dirty-on-click.test.ts app/src/interfaces/input-rich-text-html/undo-history.test.ts`，exit **0**，6 files / **33 tests passed**，耗时149.17s。日志/退出码：`output/cms-editor/xyy-20261027-03/luna/native-r4-focused.log`、`native-r4-focused.exit`。
- 实际身份覆盖：挂载 Interface 的 `collection=news`、数字 `primaryKey=1`、`version={id:'+', key:'draft-one', type:'local'}`；同身份新 version 对象不关闭抽屉。相同 HTML 切换 primary key、collection 或 draft key 时清空旧选择并关闭；旧 drawer 的迟到 select/save 被拒绝。composable 反例保持相同 HTML、将 `news|number:1|main` 切到 `news|number:2|main` 后，迟到事件未插入。相邻回归覆盖图像属性/figure/caption/link、编辑状态、外部 value/null 同步、dirty-on-click 与 undo history。
- 追加独立实际 Interface 测试：`luna-r4-interface-normal-path.test.ts`，修正无效的 version type `remote` 为 Directus 合法值 `global` 后最终单文件 exit **0**，1 file / **2 tests passed**（首次日志保留）。验证 `primaryKey` number→string、version id/type 变化均关闭并清空；旧 session 的迟到 cancel 不关闭新 drawer；带真实身份 props 选两张 File 后经 Interface save 真实 emit 含两图 HTML。随后模拟 parent 将 emitted HTML 与 `{id:'+', key:'draft-two', type:'local'}` 新 draft props 回传，正文/两图保持，editor undo 一次移除两图、redo 恢复两图。
- 机器结果：`output/cms-editor/xyy-20261027-03/luna/r4-coverage.json`。本轮未重复 R3 桌面/手机/图库视觉流程；未访问真实 CMS、数据库、API 或生产环境。完整目标目录仍不宣称通过，因历史 happy-dom `https://example.com/embed` 外部等待；本轮 focused 命令自身无外部请求并已通过。自动草稿仅以真实 Interface version props（`id='+'`、key/type 身份）覆盖，未做认证 Studio/API 草稿保存。

#### XYY-20261027-04 — 独立发布门禁复测

- **PASS_LOCAL**。在无真实 `.env`、仅 loopback fallback/mock 的隔离 runtime 实际完成 `verify:release`：typecheck 789 files/0 errors/0 warnings/6 hints；Vitest 162 files/1229 tests；lint、维护性、资产、cache patch、verify build 均通过；标准 Playwright **448 total / 431 passed / 17 skipped / 0 failed**（24.5m）；formal contract **6 passed**（47.1s）；末尾 Astro build `Complete!`。原始 R2 标题断言失败、停止日志和错误上下文保留；Terra 只修 `/en/about` 精确标题断言，修正版定向复测 1 passed/1 existing mobile skip exit0。
- R3 runner 使用 PTY session `88699`、PID `158797`；完整 stdout 绑定 `/dev/pts/4`，因此 `capacity-baseline-r3.log` 不是完整日志，未冒充完整证据。实际 stdout 摘录、命令、阶段和 capture 限制记录于 `output/release/xyy-20261027-04/luna/r3-session-capture.md`；网络守卫 R3 344 行及最终定向 17 行均无 blocked/生产主机命中。最终定向测试 stdout/exit、Prettier exit0、source hash diff 均保留。
- runtime 与当前工作树 `src/tests/scripts/cms` 逐文件 SHA 同步；CMS Task03 patch SHA `52a7bbb8ba1cefe069e8999044d1a6ac258ed36b1e5908d80b80c5f495e0af90`。本轮未 Git push、未访问 GitHub、未部署、未写真实 CMS/数据库或生产环境。
- 真实限制：CMS/API 仅是确定性 loopback fallback/mock；PTY wrapper 未返回独立 numeric runner exit 字段，结果依据所有阶段正常完成、最终 build Complete 与定向 exit0 汇总，已明确记录。工具测试/正式发布仍由 Sol/Nova 按授权流程处理。

#### XYY-20261027-04 — R7 发布后正式站独立只读验收

- **PASS（生产只读）**。收到 `GO_DEPLOYED` 后仅访问目标 `https://56xyy.com`，未登录、未提交表单、未上传/保存、未写 CMS/API/数据库或 analytics。`/version` HTTP 200，精确返回 git SHA `cd63d08be456040b8c4a67d6ab25fd0b6da26a37`、release `20261027T105026Z-cd63d08`、environment `production`。
- Playwright CLI 先打开 `about:blank`，再安装 route guard：非 GET/HEAD、外域及 `analytics`/`script.js`/`recorder.js` 全部阻止后才导航。正式 `/en/about`、`/en`、`/en/cases` 均 HTTP 200；Home/Cases 均可见并含 `/en/about` 链接，页面标题与 About H1 正确。
- 1440×1000 `/en/about`：title `About XINYIYUAN Supply Chain | Apparel Fulfilment in China`，单一 H1 `About XINYIYUAN Supply Chain`，description 存在，`scrollWidth=bodyScrollWidth=1440`、横溢 `0`。390×844 同页 title/H1 正确，`scrollWidth=bodyScrollWidth=390`、横溢 `0`。截图已人工 inspect：`output/playwright/xyy-20261027-04-luna/post/about-desktop.png`、`about-mobile.png`。
- `/admin/` 只读初始化最终到 `/admin/login`，Directus 登录表单/未认证状态可见。`GET /admin/assets/index.CMa2qZ-k.entry.js` HTTP 200，浏览器实际加载并计算 SHA-256 `beb9a9ba62d3df5cc174275f1a2edf852f223833d951e2fb630679238fcdf043`，与本地候选一致；截图 `admin-login.png`。
- Console/pageerror 分类：公开页 `pageerrors=[]`；仅有 guard 预期拦截 `https://8.138.148.179/script.js`、`recorder.js` 的 `GET net::ERR_FAILED`。后台 `POST /auth/refresh` 同样是 guard 预期阻断；未认证后台另观察到真实 `GET /translations?...` HTTP 403，但仍正常渲染 Directus 登录页，未将其伪称为零错误。其余 admin 静态资源及 `GET /server/info`、`GET /auth?sessionOnly` 成功。
- 机器证据：`output/playwright/xyy-20261027-04-luna/post/` 下的 snapshots、metrics、version、admin requests/asset hash、console/pageerror 与截图。浏览器使用 Playwright skill wrapper（通过 `bash` 调用，wrapper 文件本身无执行权限）；无真实提交/登录/上传行为。

### XYY-20261028-01 — favicon 发布候选独立验收

- **PASS_LOCAL**。冻结候选静态校验通过：`favicon.svg` SHA-256 `925a19c54ee800ed41454bc3c8d22b52e5eda8559472711e1df891c8eec183d9`；PNG `c18a0344dbb578ab95b35decf9ccde33f7ede8c81ef851bbccc5d46c5c8efe1f`、ICO `dba088b4432f7fff24fcccac2c499dd3ad8aaae568b015ed61ceb2a2422ca956`；PNG 为 49×49，ICO 包含16/32/49三帧，PNG 与 SVG 内嵌原始像素一致；`DocumentHead.astro` SHA-256 `38401c180b48fa3983167caee05caf71c41dae81ff11e505c01a78cfd9f429b4` 声明 ICO fallback 与 PNG 49×49，MIME/robots 检查通过。
- **完整 gate 实际 PASS**：独立 runtime `/tmp/xyy-favicon-luna2.Dt76YH` 运行父命令真实 exit `0`；`verify:release` 完整 stdout `/home/yj/data/xyy-favicon-verify-r3.log`。E2E **448 total / 431 passed / 17 skipped / 0 failed**，formal contract **6 passed**，末尾 Astro build `Complete!`。未读取真实 `.env`，仅使用 dummy Directus/loopback fallback；未访问 CMS、数据库或生产环境。
- **1440/390 页面 PASS**：端口 `127.0.0.1:4491` 独立站点上，1440×1000 与 390×844 均无横向溢出、无 page error；`/favicon.png`、`/favicon.ico`、`/favicon.svg` 均 HTTP 200 且 MIME 正确。证据 `output/seo/xyy-20261028-01/luna/page-favicon-qa.log`、`output/seo/xyy-20261028-01/luna/page-favicon-qa/result.json`；截图 `output/seo/xyy-20261028-01/luna/page-favicon-qa/desktop.png`、`mobile.png`。页面服务已停止，4321/8055 未操作。
- **发布工具独测 PASS**：最终 Web `ea295909…7229`、stage `a48dd32…5a99`、package `9c744d3…b1fc`、stream `756a525…5f83` 及 callers 绑定 SHA 均已核对；Web plan/check/apply/rollback、真实 base stage、错误 hash/existing 拒绝、stream normal/truncated/wrong hash/existing、dry-run 与 caller binding 均通过。详见 `release-tools-final-r3.json`。所有测试仅本地隔离 fixture，无远程写入。
- Remaining risks：本轮不证明 Google 已重新抓取或搜索结果已更新；未执行 Git push、生产部署、Search Console 操作或线上写入。生产发布及线上只读验收仍由 Sol/Nova 按授权流程处理。

- **R2 发布尝试失败证据保留**：生产 canary 因 `release-manifest.json` 的 `buildTime` 使用 6 位微秒（如 `2026-10-28T07:37:44.451208Z`）未通过 `config/release-contract.mjs` 的 `validateReleaseIdentity`（要求 `Date.toISOString()` 的 3 位毫秒），导致 `/version` 503；旧 current、Web PID、CMS、Nginx 与健康状态均未改变。R2 stage/upload/release 失败证据保留，未复用或删除；等待 Terra 提供修复后的 R3 包后独立复测。
- **R3 候选独立复测 PASS_LOCAL**：新 manifest `buildTime=2026-10-28T08:05:40.381Z` 经实际 native `validateReleaseIdentity` exit 0。使用 production dist `/home/yj/data/xyy-favicon-20261028-01/dist/client` 与新 manifest 启动隔离 server `127.0.0.1:4492`，`/version` HTTP 200 且 identity 完全一致，首页 HTTP 200，PNG/ICO/SVG 均 HTTP 200 且 MIME 正确。R3 archive SHA `117953d8f7f568ab15c80166805d4813fae7cff69e004e4356f7975089629e22`、401477 bytes；在精确 base inventory 上真实 stage 成功，错误 hash/existing stage 均拒绝。证据 `output/seo/xyy-20261028-01/luna/release-r3-summary.json`；无生产写入、未重跑完整 app gate。
- **R3 transport/callers PASS_LOCAL**：stream dry-run exit 0 且 `executed=false`，normal/truncated/wrong-hash/existing 隔离 fixture 3/3 通过；stage/web check/apply/rollback R3 caller 与 R2 逐字节归一化比较仅有 archive/release/stage/path/hash/size 固定值变化，shell/Python syntax 通过。最终工具 SHA 与证据见 `caller-binding-r3.json`；未执行 SSH、网络上传或生产写入。
- **R3 生产只读验收 PASS**：收到 `GO_DEPLOYED` 后仅访问 `https://56xyy.com`，未登录 CMS、未提交表单、未写 CMS/API/数据库或统计。`/version` HTTP 200，release `20261028T080538Z-0613d2d`、Git `0613d2d`、environment `production` 精确匹配。首页 1440×1000 与 390×844 均无横溢、无 page error；head 含 ICO fallback 与 PNG `49x49`。PNG/ICO/SVG 均 HTTP 200、MIME 与 frozen SHA 精确匹配。Route guard 阻断 4 次外域统计/回放 GET（`8.138.148.179/script.js`、`recorder.js`），未发出；临时浏览器已关闭。证据 `output/seo/xyy-20261028-01/luna/production/r3-production-summary.json`、`production/production-favicon-qa/result.json` 及桌面/移动截图。

### XYY-20261028-02 — qs 6.16.1 安全依赖独立验证

- **PASS_LOCAL**。在无真实 `.env` 的独立 runtime `/tmp/xyy-qs-security-luna.5v627n` 中，实际 `npm ci` exit 0；`package.json`/`package-lock.json` hash 前后不变；`npm ls qs --all` 显示 Express 4/5 与 body-parser 分支解析到 `qs@6.16.1`，无 `6.16.0` 残留。
- 真实 `npm audit --omit=dev` exit 0，输出 `found 0 vulnerabilities`。`npm run verify` 通过原生 capacity-baseline runner，父 exit 0：audit 0 漏洞、typecheck 789 files/0 errors/0 warnings/6 hints、Vitest 162 files/1229 tests、最终 build `Complete!`。完整 stdout 与退出码见 `output/security/xyy-20261028-02/luna/capacity-baseline-rerun.log/.exit`。
- verify 审计短路回归通过：隔离 npm wrapper 让 audit exit 23，`npm run verify` 同样 exit 23，日志显示未进入 typecheck；Express `urlencoded`、body-parser `urlencoded`、Express extended query 三路解析回归 3/3 通过。
- 首次 baseline 因 `/tmp` 仅约 1.6GB、低于原生 local 3GB floor exit 1，原始证据保留；清理仅由 Luna 创建且已取证的旧临时 runtime 后，环境调整重跑成功。npm ci 安装摘要仍报告 dev 依赖告警，但要求的 production-only audit 为零。
- 未访问生产/CMS/数据库，未部署、未 Git push；本轮不执行完整 release/E2E。机器摘要：`output/security/xyy-20261028-02/luna/final-summary.json`。

### XYY-20261029-02 — 独立图片性能回归（R3/R4）

- 当前结果 **BLOCKED / verify 未通过**，不是将部分测试结果冒充完整 PASS。R3 独立 Chromium 回归在干净 `CI=1`、workers=1、无复用 webServer 下通过 **6/6**：About 157 图布局、无 JS fallback 首图实际可见/命中、JS grid 隐藏、shell/section 视口边界，以及鼠标、Escape、键盘 dialog/focus、移动触摸预览。证据：`output/image-performance/xyy-20261029-02/luna/r3-gallery.log/.exit`，R3 截图与报告在同目录 `r3-gallery/`。
- 首页/新闻双端 loopback 截图已人工检查：桌面与 390px 移动端构图清晰、无明显裁切/横溢；`hero-screenshots.json` 记录实际 `currentSrc`、natural/rect 尺寸、MIME 与响应 Content-Length。移动首页/新闻分别为 82,604/44,874 body bytes，使用 mobile WebP 衍生图。证据：`hero-screenshots.json`、`home-{desktop,mobile}.png`、`news-{desktop,mobile}.png`。
- R2 受控弱网证据保留：本地 loopback Fast3G（150ms、96,000 B/s）与 Slow4G（150ms、209,715.2 B/s）下首页/新闻 hero 的响应 bytes 与加载耗时已记录于 `weak-network.json`；这只是可重复的本地 CDP 测量，不是生产网络速度保证。DPR1/2/3 currentSrc 与 bytes 见 `mobile-hero-dpr.json`；图库初始/滚动请求、总缩略图 bytes、失败解码不中断见 `gallery-request-budget.json`、`gallery-failure.json`。
- R1 dimensions FAIL 已由 Terra 修复并独立复测：作者 `width/height` 传递、query-only 变换参数不再伪装原图事实。当前相关 Vitest **4 files / 32 tests** 与 news Playwright **2/2** 通过；新增资源契约测试保留 16 个原始文件 hash/像素/大小校验，并显式校验 3 个 art-directed 入口到真实原图的映射，`site-images`/Directus 定向测试 **8/8** 通过。测试类型修正后 `astro check` **0 errors / 0 warnings / 6 hints**。
- `npm run verify` R3 初次真实父进程 exit **1**（gallery timer TS2322 + 两处测试 mock tuple）；R4 定时器已由 Terra 最小修正，Luna 仅修改测试。R4b 重跑已通过 audit、typecheck、lint，随后 maintainability exit **1**，唯一当前业务违规为 `src/components/news/EnglishNewsLanding.astro: 192 lines exceeds 180`。测试安全文件已拆出 variants 测试并降至 219 行，相关安全/variants Vitest 通过；仍不能宣称完整 verify 或 format:check 已通过。完整日志/退出码：`verify-r3.log/.exit`、`verify-r4.log/.exit`、`verify-r4b.log/.exit`。
- 已保留的失败/限制：R2 并行图库一次 timeout、旧 no-JS 空白截图、R3 之前复用 webServer 的 `ERR_CONNECTION_REFUSED`，均未覆盖；当前 R3 clean run 已替代其通过性结论。所有验证仅隔离 loopback，未访问生产/CMS/数据库、未部署、未提交或推送。下一 gate 条件是 Terra 处理上述 EnglishNewsLanding maintainability 违规后，Luna 重跑完整 `npm run verify`，再执行并记录 `npm run format:check`。

#### R5 — 新闻提取组件与最终门禁复测

- Terra 将新闻 hero 与英文研究库提取为 `NewsHeroImage.astro`、`EnglishNewsResearchLibrary.astro`，maintainability 检查 exit 0；loopback `npm run build` exit 0，静态产物生成完成。
- 完整 `npm run verify` 已按 Node22、专用 TMPDIR、CI loopback 环境实际运行，父进程 exit **1**，通过 audit、typecheck（796 files、0 errors、6 hints）、lint、maintainability、public assets 与 gallery thumbnails；在 `check:cache-patch` 停止，错误为 `runtime_does_not_resolve_local_patch`。原因已核实为当前 worktree 的 `node_modules` 只读 symlink 指向主工作树，`require.resolve('http-cache-semantics')` 返回 `/home/yj/data/website/scripts/vendor/...`，而脚本要求当前候选的 `scripts/vendor/...`；未修改 node_modules 或依赖。证据：`output/image-performance/xyy-20261029-02/luna/verify-r5.log/.exit`。
- `npm run format:check` 初次仅发现 Luna 新改的 `tests/unit/site-images.test.ts`，经 Prettier 最小格式化后最终 exit **0**，证据 `format-check-r5b.log/.exit`。News proxy E2E **2/2** 通过（桌面/移动正文 6 图、WebP variant、草稿/未来图片 404），证据 `r5-news.log/.exit`。
- 中英 `/news` 与 `/en/news` loopback 页面 1440/390 四种视口均 HTTP 200、无 console/page error、横溢 0；hero 桌面实际选中 1920 WebP，移动选中 768 portrait WebP，英文 Research library 可见。截图与机器结果：`r5-news-page-qa.json`、`r5-news-{zh,en}-{desktop,mobile}.png`。
- 额外独立复现发现尺寸实现回归：现有正文夹具的作者 `width=320,height=180` 图在 1440 桌面 `getBoundingClientRect()` 为 **832×468**，natural size 仍为 320×180，因 `.news-body-image { width:100% }` 覆盖作者宽度而放大。临时测试已删除，原始证据保留于 `r5-small-image-layout.log/.exit`；不得仅凭 HTML 属性仍存在就将小图尺寸 AC 判为通过。未修改 CSS，已返回 Sol/Terra。

#### R6 — 最终独立复测

- **PASS_LOCAL**。永久回归已加入 `tests/e2e/news-body-images.spec.ts`：桌面已知作者尺寸图必须为 `320×180` CSS rect；R6 重建 dist 后 News 图片 E2E **2/2** 通过，证明小图不再被放大。R5 使用旧 dist 得到 832×468 的失败日志仍保留在 `r6-news.log`（初次复测）及 `r5-small-image-layout.log`，R6 clean 证据为 `r6-news-clean.log/.exit`。
- 完整 `npm run verify` 按 Node22、专用 TMPDIR、独立依赖副本及 loopback CI 环境运行，父进程 exit **0**：audit 0 漏洞；typecheck 796 files、0 errors、6 hints；maintainability、资产检查、cache patch（候选 worktree 路径与 hash/行为核验）、Vitest **164 files / 1237 tests**、Astro build 均通过。证据：`output/image-performance/xyy-20261029-02/luna/verify-r6.log/.exit`。保留的非阻塞 type hints 为 http-cache-semantics 缺 declaration、vendor CommonJS 转换提示、language suggestion async hint、两个 require hint 与 deprecated `toThrowError` hint。
- `npm run format:check` 父进程 exit **0**，全部文件通过；证据 `format-check-r6.log/.exit`。R6 `npm run build` 亦 exit 0（`build-r6.log/.exit`）。
- R5 提取组件渲染回归已复测：中文/英文 `/news` 在 1440/390 四种视口均 HTTP 200、hero currentSrc 正确（桌面 1920 WebP，移动 768 portrait WebP）、英文 Research library 可见、横溢 0、无 console/page errors；截图与机器结果 `r5-news-page-qa.json` 及 `r5-news-{zh,en}-{desktop,mobile}.png`。受影响 News proxy E2E 2/2 通过；R3 图库及弱网/DPR矩阵沿用已通过且运行源码未变的证据。
- R5 cache-patch symlink 环境阻塞已由 Sol 提供独立依赖副本解除；未修改锁文件、版本、守卫或主目录依赖。所有 loopback 服务已停止；本轮无生产/CMS/数据库访问、部署、提交或推送。剩余风险是本地受控 fixture/loopback 不能替代真实生产网络性能测量，且完整 release/E2E 不在本次 gate 范围。

#### R7 — 真实变体、中英列表与 Hero SSR 最终独立验收

- **PASS_LOCAL**。`tests/helpers/news-image-fixture.ts` 现按 upstream 的 `width`、`quality`、`format`、`withoutEnlargement` 参数用 Sharp 实际编码；永久 `tests/e2e/news-body-images.spec.ts` 覆盖 640/960/1200 candidate 的真实 descriptor 像素、无 width original 320×180、作者 320×180 桌面 CSS rect、草稿/未来 404，以及 Hero SSR 的 width/height 单一属性与 `site-images.json` manifest 值。
- 英文列表 fixture 的最小扩展位于 `tests/helpers/english-news-fixture.ts`；新增 `tests/e2e/news-list-images.spec.ts` 覆盖中文/英文列表 1440/390 四种组合的 currentSrc、受控 API URL、WebP MIME 与实际解码尺寸。R7 当前 dist 下 News body E2E **2/2**、中英列表 **1/1**、英文既有 fixture **7/7** 通过。
- R7 prep 阶段旧 dist 的 variant 失败、JSON import 测试 harness 错误、以及 maintainability 227 行超限均保留于对应 `r7-prep-*` 日志；通过真实 Sharp fixture、manifest 文件读取和测试拆分解决，未删断言或提高预算。
- 最终完整 `npm run verify` 父进程 exit **0**：audit 0 漏洞；typecheck 797 files、0 errors、6 hints；lint、maintainability、public/deployment assets、cache patch 候选路径/hash/行为、Vitest **164 files / 1237 tests**、Astro build 全部通过。证据：`output/image-performance/xyy-20261029-02/luna/verify-r7b.log/.exit`。非阻塞 hints 为既有 http-cache-semantics 声明/CommonJS、language suggestion async、两个 require 与 deprecated `toThrowError`。
- 最终 `npm run format:check` 父进程 exit **0**，`git diff --check` exit **0**；R7 build exit **0**。证据：`format-check-r7.log/.exit`、`build-r7.log/.exit`。所有 loopback 服务已停止，未访问生产/CMS/数据库、未部署、未提交或推送；弱网结论仍仅限受控本地测量，未宣称真实生产速度收益。


### XYY-20261030-03 — R5 独立复测

Task ID：`XYY-20261030-03`

Result：**PASS_LOCAL（R5 定向范围；完整 verify 沿用 R3 实际 exit 0 证据）**。

本轮仅修改测试文件：`tests/e2e/service-redesign-crossborder.spec.ts`、`tests/e2e/service-redesign.spec.ts`、`tests/e2e/english-whitepapers-fixture.spec.ts`、新增 `tests/e2e/seo-remediation-20261030.spec.ts` 与 `tests/unit/seo-remediation-20261030.test.ts`；未修改业务实现、CMS、数据库、部署或外部环境。

验证：

- R3 真实容量 wrapper 的 `npm run verify` 父 exit `0`，证据 `/tmp/xyy-20261030-03/luna/verify-r3-with-baseline.log`、`.exit`、`capacity-baseline-r3.json`；摘要为 audit 0 vulnerabilities、Astro check 799 files/0 errors/0 warnings/6 hints、Vitest 164 files/1241 tests、build 完成。
- R5 定向 `npm run typecheck` exit `0`（801 files/0 errors/0 warnings/6 hints）、`npm run lint` 与目标 ESLint exit `0`、`npm run format:check` exit `0`；最终证据 `/tmp/xyy-20261030-03/luna/typecheck-r5-final2.log`、`lint-r5-targeted-final.log`、`format-check-r5-final.log`。
- R5 `seo-remediation-20261030.spec.ts` 在 Chromium 与 mobile 共 **6/6 passed**：首页、退货、跨境、物流数字化、contact 在 1440/390 下单一 H1、canonical、description、真实 H1 文本范围与无横溢；中文未知新闻为 HTTP 404、无 Location、`noindex,nofollow`、编码自指 canonical、无 hreflang、返回 `/news`；中英文退货 H1 在 1440/390/360 文本范围完整。证据 `/tmp/xyy-20261030-03/luna/e2e-seo-r5-final2.log`、`.exit`。
- R5 跨境定向在 Chromium 与 mobile **4/4 passed**（跨境原口号副文案可见、hero kicker 仅一次、无 JS 分支）；退货单独复测 **4/4 passed**（记录/路由/FAQ/桌面移动布局），证据 `/tmp/xyy-20261030-03/luna/e2e-r5-crossborder-final.log`、`.exit` 与 `e2e-r5-return-final.log`、`.exit`。R5 前移动 H1 截断与重复副文案失败原件保留。
- 独立旧 CMS 对象测试 **4/4 passed**：从当前 seed 重构 Git HEAD 已核实的 xiefu/east/live/south 旧 `18:00前`、`当日24:00前发出` stats，经 `getServicePageContent` → `translateReviewedService` 输出完整英文 reviewed content/FAQ，且当前输出不泄露旧固定时间。证据 `/tmp/xyy-20261030-03/luna/old-cms-baseline-vitest-final.log`、`.exit`、`git-head-old-cms-sla.txt`；四对象与 Git HEAD 逐字段等价证据由 Sol 保存于 `/tmp/xyy-20261030-03/old-cms-seed-equivalence.json`。
- 英文白皮书 loopback fixture sample **2/2 passed**（Chromium/mobile）：14 期目录、Issue 14 Article JSON-LD（Organization publisher、无伪造 author/date）、正文 3 个分散 section contextual links（`/xiefu-yuncang`、`/kuajing-yuncang`、`/huadong-xiefu-yuncang`）与原 PDF 链接。证据 `/tmp/xyy-20261030-03/luna/e2e-whitepaper-r5-final.log`、`.exit`。

截图：标准 Playwright 产物在 `/tmp/xyy-20261030-03/luna/e2e-seo-r5-final2/` 与 `/tmp/xyy-20261030-03/luna/e2e-whitepaper-r5-final/`；供 Sol 视读的副本为 `crossborder-1440.png`、`crossborder-390.png`、`return-zh-1440-final.png`、`return-zh-390-final.png`、`return-en-390-final.png`、`logistics-1440.png`、`logistics-390.png`、`whitepaper-14-1440.png`、`whitepaper-14-390.png`，均位于 `/tmp/xyy-20261030-03/luna/`。已视读退货中英文与跨境移动截图，H1/副文案完整可见。

限制：R5 未重复无新增风险的全量 `npm run verify`，完整门禁结论引用 R3 真实 exit 0；所有 CMS 仅为 loopback fixture/fallback，未访问真实 CMS、数据库、生产站或外部写入。R1/R2 失败日志以及 R4 前跨境重复副文案、R4 前退货 H1 移动截断原件均保留，不冒充当前通过。

Handoff：返回 Sol，交 Nova Review；未宣称部署或生产验收。

### XYY-20261030-03 — R6 独立复测

Task ID：`XYY-20261030-03`

Result：**PASS_LOCAL（R6 定向范围）**。

本轮仅维护测试与本日志，未修改业务实现、CMS、数据库、部署或外部环境。

验证：

- 英文鞋服 Pickup 卡片 Playwright 在 Chromium 与 mobile 共 **2/2 passed**。实际页面文案包含完整合同限定句 `Orders submitted on the same day are collected the same day, subject to the agreed contract`，并断言不存在 `Dispatch follows`、`18:00`、`24:00` 等旧固定时间。证据：`/tmp/xyy-20261030-03/luna/r6-pickup-e2e.log`、`.exit`。
- 英文白皮书 Issue 14 loopback fixture 在 Chromium 与 mobile 共 **2/2 passed**。DOM 保留有效 Article JSON-LD（Organization publisher、无伪造 author/date），按实际相关映射保留 3 个分散正文 section 链接（`/xiefu-yuncang`、`/kuajing-yuncang`、`/huadong-xiefu-yuncang`），并逐一请求验证目标 HTTP 200；编辑补充区截图为 `/tmp/xyy-20261030-03/luna/whitepaper-14-390-editorial-r6.png`。证据：`/tmp/xyy-20261030-03/luna/r6-whitepaper-e2e.log`、`.exit`。
- 相关 R6 单测 **3 files / 18 tests passed**，覆盖英文服务来源与白皮书实际映射数量/目标/section 关联；证据：`/tmp/xyy-20261030-03/luna/r6-related-vitest.log`、`.exit`。
- 定向文件 Prettier、ESLint、`npm run typecheck`（803 files，0 errors/0 warnings/6 hints）、`npm run check:maintainability`（968 files）及 `git diff --check` 均 exit 0；证据前缀为 `/tmp/xyy-20261030-03/luna/r6-{format,eslint,typecheck,maintainability,diff-check}`。

限制：未重复无新增风险的 R3 全量 `npm run verify`，完整门禁结论仍引用 R3 的真实 exit 0 证据；本轮所有页面和 CMS 均为 loopback fixture/fallback，未访问真实 CMS、数据库、生产站或执行外部写入。R6 证据不代表已部署或生产验收。

### XYY-20261102-01 — Part B（ID 7–12）独立译文审查

Task ID：`XYY-20261102-01`

Result：**FAIL（Part B 局部内容闸门；结构 PASS，语义/术语一致性未通过）**。

本轮只审查冻结 Part B ID7–12；未读取/验收尚在修复的 Part A 或最终工具，未连接远端、未写 CMS、未修改译稿/实现。证据：`output/content/xyy-20261102-01/luna/part-b-review.md`。

验证：

- 实际逐段人工核对全部标题、摘要和正文文本节点：ID7–12 分别为 30/34/38/34/44/23 段；未发现确凿数字遗漏、事实反转、摘要压缩或战略目标被译成既成排名。
- 只读 parse5 结构检查：每篇源/译文本节点数、标签及属性序列、图片序列和相对位置均一致；图片数分别为 2/9/11/10/20/7（共59），链接均为0。
- target SHA `e673d260b95ef9122f1853d975dc5184597702c9421caf997e81d3550bbe839f`，mapping SHA `e84731be940956edb32c8c703d87725e753d5119621dc1b33bf56ec16f827d3e`。

FAIL 报告：

- Expected：12篇合并候选使用统一的“启明星储备干部”项目英文名，并对“广检集团”使用可核验且统一的英文实体名。
- Actual：ID11 使用 `Morning Star Management Trainee Programme`，与 Part A ID1/4/6 的 `Morning Star Reserve Cadre Programme` / `reserve-cadre development programme` 不统一；ID8/9/12 共6处使用未有源内官方依据的 `GGI`。
- Reproduction：对比 `terra/translation-part-b/translations.json` ID11 与 `terra/translation-part-a/01-morning-star-phase-2.mjs`、`04-2026-rising-stars-launch.mjs`、`06-xinyiyuan-2026-cadre-training.mjs`；搜索 Part B `GGI` 得 ID8=3、ID9=2、ID12=1。
- Evidence：上述证据文件及当前冻结哈希；Part B结构检查及数字复核均通过，问题限于术语/实体一致性。
- Likely affected area：Part A/Part B 合并候选的统一术语表及发布前实体英文名确认。
- Severity：P2，内容一致性/实体识别风险，发布前阻断；不涉及应用实现、CMS、数据库或发布工具。

Handoff：返回 Sol；待 Terra 按官方口径统一实体名并确认全局项目名后，沿用本 Task ID 做新 hash 的增量复测。当前局部结果不可作为 Part B PASS 或整任务 PASS。

Handoff：R6 定向 PASS 返回 Sol，交 Nova Review。

### XYY-20261102-01 — A+B 内容独立复测（A1–6、B7–12）

Task ID：`XYY-20261102-01`

Result：**PASS_LOCAL（A+B 内容范围；不代表 C、最终工具、CMS 发布或整任务 PASS）**。

本轮以最新只读源 `output/content/xyy-20261102-01/sol/cms-all-fields-before.json`（15 篇 published）为准，审查 A1–6 与 B7–12；未触及 ID13–15，未连接远端、未写 CMS、未修改译稿/实现。完整证据：`output/content/xyy-20261102-01/luna/a-b-review-r2.md`。

验证：

- A1–6 全部标题、摘要和正文逐段人工核对，正文节点分别 21/4/11/8/39/16；未发现确凿遗漏、误译、数字/时效/价格漂移、人员/地点/服务事实反转或战略语气错误。
- A 图片数 5/5/5/17/25/6；图片 UUID、尺寸、query 顺序和图文相对位置保持；ID5 的 2 个 `<a>` 链接属性逐一相等。
- B 新 hash 增量复核通过：文本节点 30/34/38/34/44/23，图片数 2/9/11/9/20/6，标签/属性及图片序列逐篇相等；ID10/12 正文首图删除与最新源一致。
- 项目名已统一为 `Morning Star Management Trainee Programme`；`GGI` 已清零，广检集团统一为 `Guangzhou Inspection Testing and Certification Group`。A5/B8/B9/B12 的对应实体出现次数与源节点一致。
- A target SHA `7f7188d53aed73da9a1547e2079da83b9e7aaa959f8d6eb9249a84e240af12a7`；A map SHA `1366617fd0ab2cb1bb2a28abbf7a20ba8dd4df7aaafd3de231153c42417bab0b`；B target SHA `5df772613c9b24b74a107ea9678f715a724968cccbf838bb55b3b3014ff5cafe`；B map SHA `5114c61e8e10b2439805b16b2bf06aebd31fd54c6364874964f307b63c55723b`。

限制：A1/A2/A5/A6 部分图片 src 从绝对 URL 规范化为相同 UUID、尺寸和 query 的站内相对 URL；图片身份/顺序/位置和链接未漂移。本轮不代替最终发布契约对 URL 形式的确认，也不覆盖 ID13–15、最终 manifest、工具、CMS 回读和桌面/移动网页验收。

Handoff：A+B 内容交 Sol/Nova；待 C13–15 冻结后进行同口径全文审查。

### XYY-20261102-01 — C 内容独立审查（ID 13–15）

Task ID：`XYY-20261102-01`

Result：**PASS_LOCAL（C13–15 内容范围）**。

本轮只审查最新源 `sol/cms-all-fields-before.json` 的 ID13–15 与 C 冻结译文，未连接远端、未写 CMS、未修改译稿/实现。证据：`output/content/xyy-20261102-01/luna/c-review.md`。

验证：

- ID13–15 标题、摘要和正文逐段人工核对通过；ID13 Question 1–20 及每项判断标准完整对应，六组标题、三轮筛选建议和新亦源参照样本均保留。
- 历史日期、融资/仓网/人员/品牌/门店/SKU、AQL、效率、时效、准确率、成本等数字未发现遗漏或替换。
- parse5 结构检查：文本节点 31/16/15 对齐，标签签名一致；三篇正文均无图片/链接，未发生位置漂移。
- C target SHA `889b7e64c86d57e7dcd2c90b4993418934b588b52cee8fd2bcc59d3898428c9d`；map SHA `aaa041b33586f38944bb5d170308c6b329089e4792af2886780f7620e210bff3`；structure handoff SHA `9ae25dbdbd03e6e61b491f0c0e8d9dea1cbb8187efceaf7728365ac40beeb739`。

限制：本结果仅覆盖 C 内容；最终 15 篇 manifest、发布工具、CMS 回读和网页双端验收仍未完成。

Handoff：C 内容 PASS_LOCAL 返回 Sol，进入 publisher 工具独立审查。

### XYY-20261102-01 — publisher 工具独立审查 R1

Task ID：`XYY-20261102-01`

Result：**FAIL（publisher 工具 R1；未执行远端 dry-run）**。

验证：publisher 主/测试脚本 `py_compile` 通过，Terra 自测 6/6 通过；Luna 独立离线 harness 对最终 15 候选 manifest、host/source drift、duplicate source/slug、未授权 apply、mode、multiple target、一次 uncertain POST readback、secret-output 和 remote-script mode 均通过。最终 manifest 本地 `validate_inputs` 及逐候选 source hash/date/cover/译文绑定通过。

FAIL 报告：

- Expected：远端 env 变量可靠注入；Actual：`render_remote_script()` source env 后未 `set -a` 或显式 export，普通 shell assignments 可能不进入 Python `os.environ`；Likely affected area：真实 dry-run/apply Directus URL/token；Severity：P1。
- Expected：远端临时 Python 文件清理；Actual：`trap ... EXIT` 后 `exec python3 "$tmp"` 替换 shell，EXIT trap 可能不执行并遗留 `/tmp/xyy-english-publisher.*.py`；Likely affected area：候选内容残留；Severity：P1。
- Expected：中途失败仍保留此前成功 receipt；Actual：`publish()` 仅在 candidates loop 完成后写 receipt，第二条 SSH/parse 异常会丢失第一条结果；Likely affected area：CMS 高风险操作审计与断点判断；Severity：P1。

Evidence：`output/content/xyy-20261102-01/luna/publisher-review-r1.md`；未连接远端、未发送 GET/POST、未修改 publisher 或应用实现。等待 Terra R2 后沿用本 Task ID 复测。

### XYY-20261102-01 — 最终 15 篇 manifest 独立绑定审计

Task ID：`XYY-20261102-01`

Result：**PASS_LOCAL（manifest/content binding only）**。

验证：

- `source-snapshot-15.json` SHA `97808f1898e73531d2157a7f945c810da5d3d1fe36d0a068166144b4fa0150cc`；`final-english-news-manifest.json` 文件 SHA `2549be11d988ccb512388eb8f7021cdd5e4a7597dcc1145a88b9fc0d049dbae6`；内部 manifest SHA `f49937547d0ce54077c009c0e5c23ab07da8716773b0290137355a1f588dcd04`。
- publisher `validate_inputs` 对候选/源快照、状态、数量、字段、唯一 ID/slug 和内部 hash 绑定通过；15 个 target 的 title/summary/content 逐字等于已审 A/B/C 冻结译文。
- source 九字段（`id/slug/status/published_at/title/summary/content/category/cover_image`）逐字来自 `sol/cms-all-fields-before.json`；slug、日期、cover 保留，无 `legacy_news_id`；15 项均 published。
- 分类映射正确：`新亦源动态 → xinyiyuan-news` 12 篇，`行业资讯 → industry-news` 3 篇；正文内联图共 120 张（A 63、B 57、C 0）。

Evidence：`output/content/xyy-20261102-01/luna/manifest-binding-audit.md`。

限制：本轮未连接远端、未执行 CMS GET/POST；publisher R2 需独立复测。manifest 中 `APPROVED_FOR_PUBLICATION` 仅为工具契约状态字符串，不等同 Sol/Nova 实际审批。

### XYY-20261102-01 — publisher 工具独立复测 R2

Task ID：`XYY-20261102-01`

Result：**PASS_LOCAL + PASS_REMOTE_DRY_RUN（publisher dry-run 范围；非整任务 PASS）**。

验证：

- R2 主脚本 SHA `ff656015be048e900cb37f260942e983934d0172391b5619181c77a2b58fc3d0`；tests SHA `c949dadc92084f060069a24a81219a9fba9c66030dac859f7cd8462c467ef1aa`；README SHA `14f09672a20ac6fefb53189028e68dd425b8e10b4886a46351c655d95d65d359`；固定 wrapper `0600` 且 pin hash 正确。
- `py_compile` 通过；Terra 离线测试 9/9 通过；Luna 独立 harness 通过 dry-run 零写入、source drift、冲突/重复、uncertain POST 单次回读不重试、env export、stdin 无远端临时程序、hostname/secret 边界及逐条 receipt 保留。
- 真实命令不带 `--apply`，15/15 远端 dry-run 成功，15 个唯一 slug，结果均 `would_create`，`write_performed: false` 共 15；无失败项、无 secret 字段。

证据：`output/content/xyy-20261102-01/luna/publisher-review-r2.md`；`output/content/xyy-20261102-01/luna/publisher-dry-run-receipt-r2.json`（SHA `ccb4105775afccbab0ab70873b85ca9649b32b14851ff8394efb0e96fae8caa8`）。

限制：未执行真实 CMS POST/apply、数据库、部署或网页双端验收；该结果不替代 Sol/Nova 审批，不代表整任务 PASS。

### XYY-20261102-01 — 发布后生产只读验收

Task ID：`XYY-20261102-01`

Result：**PASS（生产只读验收；非写入）**。

验证：

- 通过固定 pinned helper 重新执行只读 CMS 回读（仅 Directus GET）；`news`/`english_news` 均 15 条。15 条英文 CMS 记录（实际 ID 2–16）八字段与最终 manifest 精确一致；中文全部 16 字段与 `cms-all-fields-before.json` 逐条完全一致，零差异。证据：`output/content/xyy-20261102-01/luna/cms-readonly-after-r2.json`，SHA `391dca4f4c64096db00a77741ec3aaa660299bcc2211d4d82b1dd7b3b1db9359`。
- Chromium 真实导航 `/en/news?all=1` 显示 15 篇；15 个详情均 HTTP 200、英文标题/正文非空、`lang=en`、自指 canonical、`en/zh-CN/x-default` hreflang 正确。
- 1440/390 列表滚动触发懒加载后 15/15 卡片封面图解码；ID5 两端 26/26 图解码、无横溢；ID13 两端 Question 1–20 与 20 条 Evaluation criterion 完整、封面解码、无横溢。手机列表截图为 hero/header 视口，15 卡片及封面解码由程序化滚动检查支持；ID5/ID13 截图显示文章 header/正文。详细结果见 `output/content/xyy-20261102-01/luna/production-readonly-acceptance-r2.md`。
- 干净浏览器上下文预先拦截 `https://8.138.148.179/**` 后，最终请求仅 GET（统计 origin 返回 mock 204），无 POST/PUT/PATCH/DELETE、无 CMS 写入或无关跨源请求。

限制/风险：首轮 QA 在安装拦截前加载页面，实际观察到 1 次 analytics POST（目标 `8.138.148.179/api/send`）；这是本次 QA 执行边界偏差，未删除或隐去，后续干净上下文先拦截后复验为 GET-only。页脚 WeChat QR 图在列表探测未解码，但不属于 15 篇文章卡片/抽样正文；解码证据仅覆盖 15 张列表封面及抽样 ID5/ID13 文章图，不外推为 15 篇正文图全量解码。未登录后台、提交表单、修改 CMS、配置、数据库或部署。
### XYY-20261102-04 — 文章封面与英文列表布局优化

Task ID：`XYY-20261102-04`

Result：`PASS_LOCAL`

独立验证使用 `/tmp/xyy-news-ui04`：基于任务 HEAD，仅叠加 Terra 三个组件改动、测试文件与合同；三组件及 `tests/e2e/news-presentation.spec.ts` SHA 与主目录逐项一致。主目录容量门禁真实 exit 1（3,146,285,056 bytes < 3,221,225,472 bytes），故未在主目录构建；独立副本 `node scripts/check-capacity.mjs` 和 `node scripts/verify-http-cache-semantics-patch.mjs` 均 exit 0。未连接生产、未访问真实 CMS、未部署。首轮只在新增展示测试中有导航前 guard；旧英文/正文图片回归首轮没有统一 guard，后续仅在临时副本插入 guard-only diff 后重跑，详见本节末尾修正记录。

验证命令与结果：

- 独立副本 `CI=1 ... npm run build`：exit 0，Astro server build 完成。
- 独立副本 `npx playwright test tests/e2e/news-presentation.spec.ts --config=playwright.news-ui.config.ts --project=chromium`：3/3 passed；覆盖中英文详情自动封面移除、正文手动图片保留、OG image/JSON-LD 封面保持、1440/768 行式左图右文、390/360 上图下文、无横溢、无封面回退和空列表。
- 独立副本展示回归组合（`news-presentation`、既有 `english-news-layout`、`news-list-images`）：5/5 passed；其中列表封面受控 WebP 变体与中英文路由均通过。
- `playwright.news-images.config.ts`：2/2 passed，正文六张图片代理、original/640/960/1200 变体和草稿/未来 ID 404 回归通过。
- `playwright.english-news.config.ts`：9/9 passed，英文独立 CMS 可见性、404/hreflang、sitemap、fallback、布局回归通过。
- `vitest run tests/unit/news-rich-text.test.ts tests/unit/news-english-adapter.test.ts`：29/29 passed。
- 主目录 `npx eslint tests/e2e/news-presentation.spec.ts`、`npx prettier --check tests/e2e/news-presentation.spec.ts`、`git diff --check`：均 exit 0。

证据：`output/news-ui/xyy-20261102-04/luna/english-list-1440.png`、`english-list-390.png`；临时副本 Playwright 报告在 `/tmp/xyy-ui04-artifacts/`。截图显示英文列表桌面为横向图文行、手机为上图下文。未运行 `npm run verify` / `verify:release`，原因是本任务不提交/部署且主目录容量低于门禁；本地构建和范围相关回归已独立完成。

Remaining risks：截图与浏览器证据来自 Chromium loopback fixture；未覆盖真实 Directus 数据差异、非 Chromium 浏览器和生产网络。主目录容量仍低于本地门槛，Sol 验收前需保留该阻塞事实，不能将其解释为实现或测试失败。

补充验证（同一 Task ID）：新增 `tests/e2e/news-presentation-navigation.spec.ts`，补齐长标题无裁切、相邻卡片行距、中文/英文无封面详情、12 条记录 View all 和分类筛选的实际行为；新增断言让正文同图滚动后 `naturalWidth > 0`。补充用例首次因分类链接选择器未限定导航而出现 strict mode 测试错误，未触及业务断言；收窄到 `nav[aria-label="Insight categories"]` 后在同步副本第二次运行 3/3 PASS。准确命令、exit code、runner 拦截机制、首次失败证据与最终报告见 `output/news-ui/xyy-20261102-04/luna/verification.md`。本次未重跑构建和既有回归。

Nova 证据修正（同一 Task ID）：首次补充运行的 strict-mode 工具输出被后续通过运行复用默认 `outputDir` 覆盖，原始失败文件并未保存；`verification.md` 已删除虚假失败路径，仅保留真实输出说明。此前 `english-news` 9 项和 `news-body-images` 2 项首轮未统一拦截远端请求；在 `/tmp/xyy-news-ui04` 临时插入 guard-only diff（主目录旧 spec 未改）后，用独立输出目录重跑为 9/9 与 2/2 PASS。guard 只允许 loopback 的 GET/HEAD；正文图片 guard 注册在每个新 browser context 的导航前。长标题截图已在滚动到文章卡片后重跑并更新 `english-long-title-390.png`，不再使用只有 Hero 的旧图。主目录既有 `contact.test.ts` 222 行维护预算问题与本任务无关，未归因于本次 UI 变更。

Nova 最终补充（同一 Task ID）：`news-list-images.spec.ts` 旧回归也在 `/tmp/xyy-news-ui04` 临时插入同一 `page.route` guard，主目录旧 spec 保持不变；独立命令 exit 0，1/1 PASS，报告已复制到 `output/news-ui/xyy-20261102-04/luna/guarded-list-report/index.html`。`guard-only-diff.patch` 已追加该旧 spec 差异；因此旧英文 9 项、正文图片 2 项、列表图片 1 项均有独立 guard 后证据。未改实现、未重跑 build/unit。
# XYY-20261104-06 — 合作报道接入官网

Task ID：`XYY-20261104-06`

Result：**PASS_LOCAL**。

Luna 独立新增 `tests/e2e/external-reports.spec.ts`，覆盖 `/about` 三篇来源卡片、两服务页的来源隔离与咨询入口、首页两个内部锚点、英文页面中文模块隔离、SSR 文本/原文链接、外链安全属性、内部锚点到达、桌面/手机响应式及 loopback GET/HEAD 请求边界。首次 R1 只发现测试断言问题：关于页没有指向自身的内部链接，且咨询入口使用 ContactLink 生成带来源信息的链接；测试已修正为直接访问内部 hash，并检查可见 `[data-conversion-cta]` 链接，未改实现。

独立命令：

- `npx prettier --write tests/e2e/external-reports.spec.ts`：exit 0。
- `npx eslint tests/e2e/external-reports.spec.ts`：exit 0。
- `git diff --check`：exit 0。
- 最终 R8 显式固定 `DIRECTUS_URL`/`PUBLIC_DIRECTUS_URL` 到 `http://127.0.0.1:1` 的 Playwright：Chromium + mobile 共 6/6 PASS，约1.4m；使用 CI=1、单 worker、独立端口4463。所有浏览器请求由导航前 guard 限制为 loopback GET/HEAD，未访问三篇外部原文。R1/R2发现的截图时序问题已通过等待标题/摘要动画完成并确认 `data-service-detail-reveal` 清理关闭，最终服务页截图文字完整可见。
- `npx vitest run tests/unit/service-redesign-content.test.ts`：2/2 PASS，覆盖既有 fixture/逻辑中的 CMS 成功返回空内容分支；不是实时 CMS 成功响应验证。

证据：`output/external-reports/xyy-20261104-06/luna/verification.md`、`output/external-reports/xyy-20261104-06/luna/playwright-r8/report/index.html` 及项目命名截图。R8覆盖三种宽度的实际卡片入视口、动画结束后的标题/摘要与 pending 属性清理、无虚构数字化日期、首页两个锚点 click 后目标卡片入视口、键盘 focus、英文首页/关于/退货路由 200 与隔离检查。测试文件 182 行，未超过 tests/ts 220 行维护预算。

Remaining risks：本轮按合同使用 Directus 不可用的静态回退，未覆盖 CMS 成功返回和真实生产网络；未执行 `npm run verify`/`verify:release`，未连接生产、写 CMS、数据库、部署或推送。Terra 已独立报告 typecheck/build/lint/维护预算通过，需由 Nova 进行最终只读 Review。

### XYY-20261104-06 — 首页桌面/360 补充证据

同一 Task ID，仅补合同首页入口视口覆盖，未修改冻结 spec 或实现。复用现有 `127.0.0.1:4321` dev server（PID 88161，未停止），执行 `node output/external-reports/xyy-20261104-06/luna/home-viewport-check.mjs | tee output/external-reports/xyy-20261104-06/luna/home-viewport-check.json`，exit 0。导航前 guard 仅允许 loopback GET/HEAD，无违规请求。

结果：1440×900 与 360×844 的两个首页内部入口均在滚动后等待动画稳定，文字非空、opacity=1、尺寸有效且实际入视口；两端 `scrollWidth === innerWidth`，无横向溢出。1440 截图：[home-entries-1440.png](../output/external-reports/xyy-20261104-06/luna/home-entries-1440.png)，原始几何结果：[home-viewport-check.json](../output/external-reports/xyy-20261104-06/luna/home-viewport-check.json)。仅验证本地 dev，不代表生产环境或实时 CMS。

### XYY-20261104-08 — 新增物流进化行业报道独立验证

Task ID：`XYY-20261104-08`

Result：**PASS_LOCAL**。

仅增量更新 `tests/e2e/external-reports.spec.ts` 与本任务证据，未修改实现。测试现为 219 行，保留原三条来源回归并新增 `industry-profile` 的精确标题、摘要、分类、发布方、ISO `time[datetime]`、显示日期、URL、唯一锚点、外链安全属性、键盘 focus；断言 `/about` 恰有 4 卡，1440 为两列两行，390/360 为单列且无横溢。服务页原绑定、咨询 CTA、首页两入口和英文隔离继续覆盖。

验证：初次 6 项相关浏览器运行结果 4/6 PASS、2 项因测试把显示日期 `2026.10.09` 口径误用于 ISO datetime 而失败；无产品断言失败。修正测试为 ISO 属性比较后，仅重跑受影响 about 用例：`env -u CI PLAYWRIGHT_PORT=4321 PLAYWRIGHT_ARTIFACTS_DIR=output/external-reports/xyy-20261104-08/luna/playwright-r2 npx playwright test tests/e2e/external-reports.spec.ts --config=playwright.config.ts --grep 'about page exposes all four sources' --project=chromium --project=mobile --workers=1`，**2/2 PASS，18.1s**；首轮其余服务页/首页 **4/4 PASS** 复用。Prettier、定向 ESLint、`git diff --check` 均 exit 0，spec 219 行。

证据：`output/external-reports/xyy-20261104-08/luna/verification.md`、`playwright-r2/report/index.html`、`chromium-about-1440.png`、`chromium-about-390.png`、`chromium-about-360.png`、`mobile-about-390.png`、`mobile-about-360.png`。复用现有 `127.0.0.1:4321` dev server（PID 152428，未停止/重构建），导航前 guard 仅允许 loopback GET/HEAD，违规请求 0；未导航新外部原文。

Remaining risks：仅本地 dev 证据，未覆盖实时 CMS 成功响应、生产网络、外部原文导航、CMS/数据库、部署或推送；截图中的固定浮动工具为既有页面 chrome，卡片几何、文字和横溢断言通过。

### XYY-20261104-09 — 外部报道卡片 logo 独立验收

Task ID：`XYY-20261104-09`

Result：**PASS_LOCAL**（R1 缺陷修复后的 R2 定向复测）。

仅更新 `tests/e2e/external-reports.spec.ts` 的学院全称、无日期断言和 Task09 证据路径；最终 210 行。既有相关浏览器回归命令使用 `env -u CI PLAYWRIGHT_PORT=4321 ... --project=chromium --project=mobile --workers=1`，**6 passed，53.4s**；覆盖四卡内容/锚点/外链、无 `time`、服务与首页绑定、英文隔离、响应式和横溢。

R1 曾发现真实实现缺陷：TransLog 图片 rect `112×57.359375` 超出 `112×44` logo 容器，R1 JSON/截图保留。Terra 修复后新增四边包含断言，执行 `LOGO_ARTIFACT_DIR=output/external-reports/xyy-20261104-09/luna/r2 node output/external-reports/xyy-20261104-09/luna/logo-check.mjs | tee output/external-reports/xyy-20261104-09/luna/r2/logo-check.json`，exit 0。R2 在 1440/390/360 验证四图 HTTP 200、自然尺寸解码、明确 src/alt/width/height、logo 位于分类左侧、学校蓝底、四边不越界、四卡无 `time`、服务/首页无 logo、无横溢；R2 截图临时隐藏固定导航/已知开发工具栏，不改实现。

证据：[verification.md](../output/external-reports/xyy-20261104-09/luna/verification.md)、`luna/r2/logo-check.json`、`luna/r2/logo-about-1440.png`、`luna/r2/logo-about-390.png`、`luna/r2/logo-about-360.png`、`asset-integrity.txt`。四个 logo SHA 与合同核实原件一致，SVG 仅保留根命名空间，无脚本或外部加载。Prettier、定向 ESLint、`git diff --check` 均 exit 0。

Remaining risks：仅本地 dev 验证，未覆盖实时 CMS 成功响应、生产网络、外部原文、CMS/数据库、部署或推送；R1 失败证据保留用于审计，R2 为修复后有效 logo 证据。

### XYY-20261105-01 — 发布前独立验证与工具绑定检查

Task ID：`XYY-20261105-01`

Result：**BLOCKED（环境终止，非产品断言失败）**。

候选目录为 `/home/yj/data/xyy-release-20261105-01`，验证脚本显式固定 `DIRECTUS_URL`/`PUBLIC_DIRECTUS_URL` 到 `http://127.0.0.1:1`、CI 假 token、禁遥测/更新，并使用独立端口 4399/4401/4402；未停止既有 4321，未连接生产或真实 CMS。容量包裹的完整 `npm run verify` 阶段已通过并保存 `verify-stage-pass.json`：audit 0 vulnerabilities、typecheck 827 files/0 errors/0 warnings/6 hints、Vitest 173 files/1292 tests、维护性 993 files、资产检查通过、构建完成；13 个冻结应用源文件 SHA 与合同完全一致。

独立完整命令由 `/bin/bash -lc 'bash output/release/xyy-20261105-01/luna/verify-release.sh'` 启动（exec process/session `66358`；session 首次回传 `2026-11-05T01:00:52.927Z`，终止记录 `2026-11-05T01:24:52.336Z`，约 24 分钟），父进程以 exit **143** 在移动端 E2E 第 318/604 项后被终止。脚本中的 `capacity-baseline.mjs` 无时间限制；保留日志无 `capacity_baseline_floor_blocked`、测试失败、正式汇总或 `verify-release.exit`，因此不宣称完整发布门禁通过。Luna 未向当前 `66358` 发送 signal；此前 `kill -TERM -- -199525` 只针对更早的直接运行进程组，已单独保留，不能归因给本次。`Terminated` 是容量负例单测的预期子进程输出，完整 `verify` 阶段仍为 exit 0。可用代理证据最符合外层执行/session 限时，但主机 earlyoom/OOM 归因留给 Sol 核对；原始日志未覆盖。

工具独验不连接远端：`run-tool-self-test.py` exit 0，Terra 18 项离线反例/动态提交、旧 current、canary、web env、不可覆盖输出、wrapper 静态约束及 upload dry-run 检查全部 PASS；`tool-binding-check.py` exit 0，10 个工具与 8 个 caller SHA、生产包 390252419 bytes/SHA、commit `4c38c63959386fc966a81bee786857c5167a8c18`、source tree、5 个新旧路由 canary/rollback 绑定均匹配。`stream-upload.py --dry-run` exit 0 且 `executed:false`，远端动作 0。

证据：`output/release/xyy-20261105-01/luna/verify-stage-pass.json`、`verify-release.log`、`verify-termination-investigation.json`、`tool-self-test-release01.json`、`tool-binding-check.json`、`audit-package.json`、`uploader-dryrun-r2.json` 及对应 exit 文件；由于外层终止发生在容量 wrapper 返回前，`verify-release-baseline.json` 与 `verify-release.exit` 未生成。包审计 exit 0，逐字节核验 1077 inventory files、1079 tar members、1881 clean Git blobs、source-proof 四项 hash、8 caller hashes。Remaining risks：完整 E2E 及 formal-contract 尚未完成，生产 GET-only 验收未由 Luna 执行；在 Sol 决定如何处理运行时终止并完成完整门禁前，不应将本任务标为发布通过。

### XYY-20261105-01 — CI 与发布后只读脚本静态复核（追加）

同一 Task ID，未重跑本地全量、未执行远端调用。`gh run view 41946827084 --repo AIyj-cmd/XYY-WEB --json databaseId,status,conclusion,headSha,workflowName,jobs` exit 0；观察到 CI head `4c38c63959386fc966a81bee786857c5167a8c18`、job `126981019947` 仍 `in_progress`，已完成格式、候选身份、依赖审计、生产依赖审计，当前在 `Measure first full release verification capacity`，因此尚无完整 CI PASS 结论。

对 Sol 的 `post-inventory-readonly.sh` 仅做静态兼容审计，未在生产执行：`python3 output/release/xyy-20261105-01/luna/audit-post-inventory.py` exit 0。脚本 SHA `cff3f5cf0e8c8cdfd1f1587fe7e26b3824317d4c791ca7d3c57ddfb2f6b574aa` 与合同一致；其 exact release ID、commit/source tree、inventory SHA、`full-pinned-release.py` SHA、l4/root、current→candidate、runtime inventory、receipt、旧 release 保留门禁均与发布材料匹配，静态检查未发现网络/进程调用或文件变更动作。证据：`output/release/xyy-20261105-01/luna/ci-check-r1.json`、`audit-post-inventory.json`。CI 完整门禁和生产 GET/HEAD QA 仍待 Sol 的后续调度，当前不改变 BLOCKED 判定。

追加只读复核（同一 Task ID）：2026-11-05 09:39（Asia/Shanghai）再次执行上述 `gh run view`，exit 0；CI `41946827084` 仍以精确 head `4c38c63959386fc966a81bee786857c5167a8c18` 运行中，job `126981019947` 当前仍在 `Measure first full release verification capacity`，formal/full E2E、final build 与 Lighthouse 尚无结论。证据：`output/release/xyy-20261105-01/luna/ci-check-r2.json`。

已准备但未执行生产浏览器验收脚本：`output/release/xyy-20261105-01/luna/production-qa.mjs`。脚本强制要求 Sol 明确设置 `QA_RUN_PRODUCTION=1` 和 `TARGET_ORIGIN`，导航/资源 guard 只放行目标 origin 的 GET/HEAD，阻断 CMS API、WebSocket、外部统计及外链原文；覆盖 1440/390/360 的四卡、logo 解码与本地 src、发布方全称、无 `time`、外链属性、服务绑定/咨询 CTA、首页两内部锚点、英文隔离及横向溢出，并仅保存截图/JSON，不提交表单、不访问外部原文。当前未连接生产，脚本无执行结果。

QA 脚本修正（同一 Task ID）：修复 hash 比较为完整 `URL(...).hash`，锚点 click 后等待精确 URL 与卡片稳定；动画检查改为自然轮询 opacity、visibility、文字和 `data-service-detail-reveal` 清理，服务页同时检查 h2/摘要；logo 滚入后等待自然解码并核验 44px 容器四边及分类左侧关系；`routeWebSocket`、pageerror、外部第三方 GET 阻断分别记录，非读取请求/WS 单独失败，预期第三方 GET 不再误判为请求违规；首页截图停留在入口视口。`node --check`、Prettier check、`git diff --check` 均 exit 0，脚本仍未执行。

补充独立审核：`python3 output/release/xyy-20261105-01/luna/audit-post-inventory.py` exit 0，`audit-post-inventory.json` 为 `PASS_STATIC_POST_INVENTORY_AUDIT`，且 `executed:false`；已核对脚本 SHA、l4/root/current→候选、release/source tree、inventory/runtime receipt、旧版本保留和无网络/进程/变更调用。CI 后续观察（2026-11-05 09:45）exit 0：同一 head/job 的 step 11、12 已 success，当前 step 13 Lighthouse 运行中，仍不构成完整发布 PASS。证据：`ci-check-r3.json`。

QA 脚本最终小修（同一 Task ID）：`context.routeWebSocket(...)` 改为 `await`，确保 WebSocket guard 注册完成后才创建页面并导航；`node --check output/release/xyy-20261105-01/luna/production-qa.mjs` exit 0。仍未联网或执行生产 QA。

CI 最终独立审计（同一 Task ID）：`gh run view 41946827084 --repo AIyj-cmd/XYY-WEB --json databaseId,status,conclusion,headSha,workflowName,createdAt,updatedAt,jobs` exit 0，run/job 均 completed/success，head 精确为 `4c38c63959386fc966a81bee786857c5167a8c18`。另执行 `gh run view 41946827084 --repo AIyj-cmd/XYY-WEB --log` exit 0；实时完整日志 SHA 与 Sol 保存的 `sol/ci-final.log` 均为 `ce94d5bb8f2b2e4dfe46a524001daac8bbcfa38cb84dfe7ac43116920f70b90a`，无 `##[error]` 注解。日志核对：`npm run verify:release` 的 173 files/1292 unit、604 E2E 中 586 passed/18 skipped、formal contract 6/6、final build、capacity budget 均成功；desktop/mobile Lighthouse 各 8 routes×3 runs 且 artifact upload 成功。Lighthouse 保留 18 条非阻断阈值警告（桌面9、手机9；best-practices root 0.81<0.9，SEO 各路由 0.69<0.9），不宣称所有 Lighthouse 指标达标。CI 发布门禁独立结果为 **PASS（带已记录 Lighthouse warnings）**，证据：`output/release/xyy-20261105-01/luna/ci-final-audit.json`。该轮未执行生产 QA。

生产只读验收（Sol 已明确授权，同一 Task ID）：先执行 `curl --fail --silent --show-error --max-time 20 https://56xyy.com/version` 与 `/healthz`，均 exit 0；返回精确 `gitSha=4c38c63959386fc966a81bee786857c5167a8c18`、`releaseId=20261105T012008Z-4c38c63`、health `200/status=ok`。随后执行 `QA_RUN_PRODUCTION=1 TARGET_ORIGIN=https://56xyy.com QA_ARTIFACT_DIR=.../luna/production-qa-r2 node .../production-qa.mjs`，`node --check` exit 0，QA 父 exit 0。覆盖 1440/390/360 的 about、首页、两中文服务页和四个英文页；四卡/四 logo 解码、容器边界与分类左侧、学院全称、无 `time`、准确原文 href/安全属性、服务绑定与 CTA、首页两个锚点真实 click/入视口、英文隔离、无横溢均通过。请求违规、外部非读取、WebSocket、pageerror 均 0；浏览器拦截第三方统计 GET **72** 次（`8.138.148.179/script.js`/`recorder.js`），clean 截图辅助另阻断 2 次；未打开任何外部原文，未提交表单。结果：`output/release/xyy-20261105-01/luna/production-qa-final.json`、`production-qa-r2/result.json`。

首轮 R1 的真实父 exit 为 **1**，具体失败为 `home@390: target card not in viewport`：click 后锚点滚动尚未稳定，脚本立即做几何断言，属于测试时序问题；失败记录为 `production-qa-r1-failure.json`。R1 没有单独 stdout/exit 文件，不能虚构日志路径；R1 截图仍保留。最小增加自然视口轮询后 R2 全矩阵 exit 0。原 R2 截图中固定导航遮挡手机卡片，未改变产品，仅以 Task09R2 已知 selector 临时隐藏固定 header/contact/dev toolbar，并逐卡滚动等待 lazy logo `complete/naturalWidth/decode` 后补 clean 390 图：`production-qa-r2/about-390-clean-r2.png`；旧图改存 `about-390-clean-r1.png`、`about-360-clean-r1.png`。clean helper exit 0，guard violations 0。

独立 GET logo 核验 exit 0：四图均 HTTP 200（PNG/ SVG 类型正确），证据 `production-logo-get-r1.json`。独立重算 `protected-before.json` 与 `protected-after.json`：web env、CMS 615 文件/包/dist、规范化 web 文件、web runtime settings、Directus/通知/nginx 非 Web 服务均保持；current/manifest/web PID 仅为上线预期变化，cwd 保持既有 `/`（不采用错误的“必须等于 release”假设），disk free 仅记录环境漂移。证据 `protected-comparison-independent.json`。未执行远端保护脚本、CMS、数据库或其他写操作。

### XYY-20261105-02 — 新闻正文语义排版独立验证

Task ID：`XYY-20261105-02`。Result：**PASS_LOCAL**。基线 `470a1d6d9af287ae900a056a232656947b2ae0e1`；主目录与 `/tmp/xyy-typography02-luna` 的 CSS/import/测试四文件哈希一致，正文 CSS SHA 为 `8c26dacd3dc8d457e8f79e0e8fed279c99e678259e17eeab804773b980f54213`。Luna 仅新增/完善 `tests/e2e/news-typography.spec.ts`、`tests/helpers/news-typography-fixture.ts` 和本日志，未改产品实现。

既有原始新闻图片2、展示3、表格12共 **17/17 PASS**；最终新排版/公开样本 **8/8 PASS，17.0s，exit 0**，覆盖中英文1440/390/360和公开正文样本1440/390。验证标题字重/大小、段间距、列表/缩进、链接/引用/代码、无整页横溢；原表格滚动/单元格与六图尺寸/懒加载保持。公开样本全文及表格文本保持，截图使用 fixture 记录头“中文 related article”和本地蓝色 mock 图片，仅代表已清洗公开正文复现，不代表当前 CMS 原文或完整线上文章。Luna目视桌面/手机关键图通过，Sol另行目视样本两图。

R1 英文错误字符串断言、235行超220预算，以及 new spec/遗留 probe 的 `routeWebSocket` 类型错误均保留证据；只修测试，按 Sol 授权将隔离临时 probe 带SHA保留后移出 tests。最终 spec202行；类型829文件0错误0警告6既有提示，维护预算996文件、定向格式/Lint/diff检查均exit0。R2 8/8通过后，`--list` 检查覆盖了同配置报告，原stdout保留；R3仅重跑新8项生成最终JSON/HTML，无代码变化。未重复17项已通过旧回归。早前CSP图片失败未确定根因；本轮未改原图片套件且2/2通过，不把历史失败改写为PASS。

证据：`output/cms-diagnosis/xyy-20261105-02/repair/luna-final/verification.md`、`final-result.json`、`r3/report/index.html`、`r3/screenshots/`、`r2/typecheck.log`；失败与环境调整记录同目录保留。新测试/样本在导航前限制loopback GET/HEAD并阻断WS，旧图片套件保持原样使用本地mock，未新增其请求计数证明。仅本地隔离构建/模拟CMS验证，无真实CMS/数据库操作、提交、推送、部署；未运行完整verify/verify:release。Nova审查与Sol最终验收仍由各角色完成。

### XYY-20261105-03 — 新闻正文排版发布前独立验证

Task ID：`XYY-20261105-03`。第一阶段 Result：**PASS_FOR_COMMIT**。独立候选 `/home/yj/data/xyy-release-20261105-03` 基于 `470a1d6d9af287ae900a056a232656947b2ae0e1`，10 个候选文件逐项 SHA 与 Sol 冻结基线一致；运行后再次匹配，无应用/测试修改。未复制真实 `.env`；Node 22.23.4、npm 10.9.8，CMS 固定 `127.0.0.1:1`、站点 `127.0.0.1:4399`、假令牌、禁用遥测。

本次 `npm ci` 父 exit 0：791 包安装、793 包审计、零漏洞；cn-font-split 原生库按 CI 固定 SHA `db4690e3b9c4b04f6dfa5965792585c389914038f6a4c90fbe73baaf16bbf19c`、6145760 bytes 核对后复制，ldd 与 Node 加载通过。本次完整 `npm run verify` 父 exit 0：audit 零漏洞；类型 829 文件零错误/零警告、6 既有提示；Lint、维护预算996文件、73引用/103部署资源、缓存补丁检查通过；173文件1292单测全部通过；最终 Astro build 完成。容量 wrapper 保持原门槛，verify 峰值436506624 bytes/2297 inodes。单测子进程曾输出 `Terminated`，但单测总结果和父命令最终正常 exit 0，原日志保留。

独立 `npm run format:check` 父 exit 0；候选 `git diff --check` exit 0。证据：`output/release/xyy-20261105-03/luna/verify-stage-pass.json`、`candidate-baseline-check.json`、`verify.log`（SHA `f6c4cdd64c0b6efab5e75f518cf9cf98aeb02fc44204fc2e66da6d27f9537ea7`）、各 exit/capacity/context 文件。当前仅完成提交前门禁；未本地运行完整verify:release、未连接生产或真实CMS、未提交推送部署。精确推送SHA的CI发布门禁、工具/制品独验及生产GET-only验收按Sol后续调度完成。

同一 Task ID 本地工具独验：`run-tool-self-test.py` 父 exit 0，18 项动态提交/current/canary/容量/运行时/web.env/不可覆盖输出/固定wrapper与upload dry-run检查通过，临时fixture仅写Luna目录；`run-rebound-self-test.py` 父 exit 0，原生caller生成、manifest反例与env link身份检查通过。`tool-freeze-check.json` 校验10个工具SHA与preflight/protected-before/wrapper三份固定输入，Python语法与Shell语法通过；与Task01归一比较仅任务路径、新闻candidate routes及rollback路由隔离变化，未执行远端脚本。结论 **PASS_LOCAL_TOOL_FREEZE**，`remoteActions: 0`；尚不包含后续精确提交制品与真实callers审计。

同一Task03精确制品/调用者独验：`audit-package.py` 父 exit 0，应用SHA `13bd2c3e5cb18c3b733eaf61862367fe35d41b4c`、tree `c3c294ae61f7d5b9b24adb89e9c0c522e755473f`、release `20261105T064756Z-13bd2c3`；390253058 bytes归档SHA `58ec75ce78550b43c94c74bf34c6da35c7a86d9c33c06b4e5bbc2e8d7cd39e43`，1077清单文件、1079tar条目、1886个clean source Git blobs逐项匹配，manifest/source proof与全部构建输出一致。

`audit-callers.py` 父 exit 0：10工具/11执行冻结文件SHA正确；独立本地再生成8份caller，7核心文件逐字节相同，第8份计划仅本地输出目录路径归一后相同；5候选新闻路由与5旧版rollback路由明确分离。实际`stream-upload.py --dry-run`父exit0、`executed:false`，未执行wrapper或SSH。生产build证据文件SHA匹配，父exit0，12个guard安装记录、0网络尝试。`audit-post-inventory.py`父exit0，仅静态核验l4/root/current→精确新release、inventory、runtime工具、receipt/env link、保留旧`20261105T012008Z-4c38c63`；未执行生产脚本。结论**PASS_PACKAGE_SOURCE_AUDIT / PASS_EXACT_CALLERS_AND_BUILD_PROOF**，证据为本任务luna下同名JSON/log/exit。

精确SHA CI `41982619702`观察r1/r2均仍在完整verify:release步骤，尚未判CI通过。已准备`luna/production-qa.mjs`并通过Node语法检查和缺失授权env时的预期拒绝测试（exit1、未创建浏览器/生产输出）；脚本限定56xyy.com GET/HEAD、预拦非读取/外域/CMS API/WS，比较公开中文/英文基线正文、链接、表格及图片来源，并覆盖1440/390/360。英文基线15段、无正文heading/table/image，中文9个H2/25段/12表格cell/1图，按实际结构验收。当前仍未执行生产QA。

生产QA脚本准备阶段补正（尚未联网）：按Sol静审增加主标题自然轮询，待非空、可见、opacity≥0.99且尺寸非零后才采样，保留严格可读性断言；避免fonts.ready早于入场动画结束造成时序误报。`node --check` exit0，脚本SHA `d0dc021a258192d3f7b9076ca2ab69c8d1e0f1a3270042d1c476eba94a2193ae`。原图保留，若需clean补图另存。

同一Task03精确SHA CI最终独立审计：`gh run watch 41982619702 --interval 60 --exit-status`、`gh run view ... --json`及`--log`父exit均0。Run `41982619702`/job `127095961726`所有步骤completed/success，head精确`13bd2c3e5cb18c3b733eaf61862367fe35d41b4c`。完整日志SHA `176f2b9d3a973eb32957fb472f524726d0f7af80caf481aa27937dbe22b76e0a`，无`##[error]`；完整`npm run verify:release`包含173文件1292单测、620 E2E中598通过/22跳过、formal6及两次完整build（verify内及发布末尾），容量复核成功。22跳过由18既有条件项与4个缺少`NEWS_ARTICLE_SAMPLE_HTML`的可选公开样本项构成；12个中英文语义排版project cases实际通过。未将skip冒称通过。

桌面/手机Lighthouse各8路由×3次完成且报告上传成功；保留18条非阻断阈值warning（首页best-practices0.81、SEO0.69，目标0.9），另保留Actions Node20弃用/被强制Node24运行提示，不宣称所有Lighthouse指标达标。结论 **PASS_EXACT_SHA_CI_RELEASE_GATE**。证据`luna/ci-final-audit.json`、`ci-final-run.json`、`ci-final.log`及对应exit；生产GET-only验收尚未执行。

发布前fresh快照独立复算：`luna/preupload-protection-independent.json`为PASS，16个非容量preflight字段、排除diskFree后的12个保护字段与初始快照全等，空间仍≥20GiB。R1 helper按口述误将保护项期望为13而发生本地数量断言；实际13顶层含diskFree，修正为12受保护项后原逐项等值断言全部保留并通过。原误报记录`preupload-protection-r1-failure.json`，不属于产品或快照漂移；未执行远端脚本。精确build中的4业务/测试文件仍匹配Task02冻结SHA，见`application-source-freeze-check.json`。

同一Task03生产只读验收（Sol明确调度后）：运行固定SHA脚本`production-qa.mjs`，`QA_RUN_PRODUCTION=1 TARGET_ORIGIN=https://56xyy.com QA_RELEASE_ID=20261105T064756Z-13bd2c3 QA_ARTIFACT_DIR=.../luna/production-qa-r1`，父exit0，首轮6/6 **PASS_PRODUCTION_READONLY**。独立GET `/version`精确`13bd2c3e5cb18c3b733eaf61862367fe35d41b4c`/新版release，`/healthz`为ok且两个dependency为ok；中英文指定文章各1440/390/360全文、标题、heading/paragraph、表格cell、图片src/srcset/alt及链接href/text与发布前公开HTML基线一致。

中文9个H2、25段、12表格cell、1张正文图在三宽度均保留/自然解码；英文15段，原本无正文heading/table/image且保持。桌面正文18px/33.3px行高/22.5px段距，手机16px/29.6px行高/20px段距；heading加粗层级清晰。390/360表格内部scrollLeft分别187/217，末列可见；六场景整页scrollWidth等于viewport，无横溢。共81个放行GET，外域统计GET预拦12次；非读取请求、WS、CMS API违规和pageerror均0，浏览器已关闭，未提交表单、写CMS/数据库或执行SSH。

Luna目视六张正文起点图、两张表格末列图及两张手机全文图通过，14张原图全部保留；固定导航/联系UI未妨碍目标核验，按Sol指示不补clean或重复浏览器检查。Sol另已目视4关键原图。独立`compare-protected.py`父exit0：web.env、615个CMS静态文件/packages/dist、runtime、规范化webFiles及非Web服务身份/PID保持；仅current和web PID为预期切换，cwd仍`/`，canary端口释放，容量仍≥20GiB。另核对post-inventory的1077文件PASS、APPLIED/RUNTIME_VERIFIED receipt、旧`20261105T012008Z-4c38c63`保留，manifest与构建/保护后快照/独立公开version四源完全一致。

最终Luna结果 **PASS_PRODUCTION_ACCEPTANCE**，证据`luna/production-qa-final.json`、`production-qa-r1/result.json`、原始PNG/log/exit、`protected-comparison-independent.json`、`post-inventory-independent.json`。仅覆盖指定两篇公开样本的Chromium六矩阵，不外推为全站逐页验收；保护结论基于Sol保存的只读前后快照，未由Luna执行远端脚本。Nova最终审查与Sol整任务验收由各角色完成。


### XYY-20261105-05 — 无 CDN 性能基线与 WP0 独立验收

Luna 第一阶段结果 **PASS_WP0_LOCAL_CANDIDATE**。基线 `9677007136c1777d97478ab108d7fdf15957214b`，独立 worktree `/tmp/xyy-perf-05-baseline`，无真实 `.env`，CMS 明确固定不可用 loopback 静态回退；Node 24.18.0 / npm 11.16.0。原依赖 symlink 在本人 worktree 替换为私有 reflink 副本，未改主目录依赖；没有生产访问、Git 提交/推送或部署。

原样基线 `npm run test:lhci:all` 父 exit 0（741.2 秒），桌面/手机各 8 路由 × 3 次，原始报告、命令、summary 保存 `output/xyy-performance-20261105-05/baseline/lighthouse/`。保留 observe 阈值及 SEO 0.69 等警告，未将父 exit 0 声称全部指标达标；浏览器非 loopback 请求由本机拒绝代理阻断，Chrome 背景外联尝试另存。独立生产 build exit 0 后，冻结 WP0 R4 工具测得实际 fallback sitemap 62 页 × 3=186/186 成功（不是生产100页）；首次中位6.14ms、后续中位4.45ms、整体P95 11.40ms、最慢34.72ms。核心三页20次Brotli共60/60成功且编码全br。first仅本轮首次，进程已由ready请求预热，不能冒称冷进程或生产CMS性能。

固定1440×900/390×844、DPR1、新context、无网络限速的首页/中英文关于页6场景及两页手机无JS，共8场景完成，无pageerror、请求失败或横溢。桌面首页已完成资源传输1,045,990B、字体文件体693,500B；手机首页191,130B、字体0。中文关于HTML250,714B/raw img335，英文247,242B/raw img331；首屏图库src0，进入图库后157图完成；无JS两页均157图可见、JS网格隐藏、首图解码。R1 ResourceTiming会漏未完成媒体流，R2补CDP后确认关于页load前视频正文已接收3,145,728B，原R1仍保留。已目视手机首页、桌面关于页基线截图；数据与限制见 `baseline/SUMMARY.md`、`baseline-summary.json`、`resources-r2/resource-audit.json`。

WP0 R1独立纯函数探测发现二次URL构造将合法loopback下双斜杠路径重解释为外域，零网络请求，FAIL证据 `luna/wp0-r1-boundary-failure.json`。经Sol回派Terra修复R4后，双斜杠/反斜杠反例保持loopback；R4定向15/15。随后Nova发现尾点历史域名及私有路径歧义，Sol切换R5；已开始的R4完整verify仅终止本人隔离进程树（exit -15），保留superseded记录，不计PASS。R5七路径逐一核对Terra manifest并冻结；十个独立历史域名尾点、重复/反斜杠、编码路径反例全拒绝，未发网络。

最终R5隔离候选只含基线HEAD+准确七个WP0文件，不含WP1或后续变更。定向3文件16测试通过；完整 `npm run verify` 父 exit 0（106.8秒）：audit0、836类型文件0错误/0警告/6既有提示、Lint、1003文件维护预算、资产/cache检查、176文件1308单测及最终build全部通过。七文件Prettier及git diff检查通过，执行后七SHA仍逐一匹配R5。证据 `luna/wp0-r5-final-result.json`、`wp0-r5-verify-commands.json`、`wp0-r5-verify.log`、`wp0-r5-frozen/`。本步骤未执行完整verify:release、未验证生产Node22/真实CMS，也未声明后续包或发布通过；Nova及Sol继续各自闸门。

### XYY-20261105-05 — WP1 独立缓存验收

- 范围：隔离副本保留 WP0 R5，精确加入 Terra WP1 R4 的 9 文件；新增 `tests/e2e/performance-cache.spec.ts`、`tests/helpers/performance-cache-fixture.ts`、`tests/helpers/performance-cache-cms.ts`，未混入 WP2/3。来源与最终 12 路径 SHA-256：`output/xyy-performance-20261105-05/luna/wp1/candidate-sha256-r2.json`。
- R1 完整 verify 通过；HTTP E2E 5/6，中文分类测试因新夹具遗漏 Directus category 筛选而失败。R2 仅修正 Luna 所有 helper，保持应用及断言不变；失败报告保留。
- R2 实测：HTTP E2E 6/6 PASS；首页/新闻 MISS→HIT、Brotli/gzip 编码与正文一致、Age、分类/all/UTM 键、错误 Host/Origin/凭据/未知参数/联系路径/POST 穿透；CMS 空值保持空、503 可回退、401/403/非法响应 500 且不缓存，过期后错误不返回陈旧页面。
- 最终 `npm run verify` exit 0，111.72 秒；847 类型文件 0 errors/0 warnings/6 既有 hints，180 单测文件/1334 项通过，审计/lint/可维护性/资源/缓存/构建检查通过。新增三文件格式及 diff check 通过，验证后源码 hash 一致。
- 同脚本 loopback 62 URL×3：186/186 成功；热轮 TTFB 中位数 4.445→1.824ms，P95 9.245→4.117ms，max 11.746→5.221ms。首轮中位数 6.142→7.488ms，未改善，不声称缓存改善冷渲染；首轮仍非进程冷启动。119 HIT、58 MISS、6 BYPASS（联系页）、3 静态响应；三核心页 Brotli 60/60 HIT 成功。
- 证据：`luna/wp1/result-r2.json`、`commands-r2.json`、`verify-r2.log`、`e2e-r1/`、`e2e-r2/`、`http/`、`core-br/`。仅本地隔离 CMS fixture/不可用回退，不能替代真实 CMS 或公网性能；无远程操作、提交、推送或部署。WP1 独立测试 PASS，交 Sol/Nova 验收。

### XYY-20261105-05 — WP2 隔离夹具修正与阶段证据（待累计候选）

- R1 浏览器测试环境 FAIL：虚拟生产 Host 请求被本地应用 301 到 HTTPS，浏览器跟随 fulfill 的 Location 未再次经过 route；trace 确认 82 个对 `56xyy.com` 的实际只读 GET（页面/静态资源）。统计和录制脚本均由本地 stub 返回，未见统计 API、回放回传或非 GET。已立即停测并报告 Sol；清单 `luna/wp2/r1-network-isolation-failure.json`，原四项 FAIL 与 trace 保留，不能作为本地候选行为证据。
- 修正仅在 Luna 新测试：独立 loopback 子进程配置可信本机代理，发送 `Host: 56xyy.com` 与 `X-Forwarded-Proto: https`；所有 APIRequestContext 请求禁止重定向，3xx 立即 abort、不透传 Location。浏览器强制关闭的 loopback 代理、禁 QUIC 与 Service Worker，为 route 之外流量提供拒绝兜底。生产配置与实现未改。
- 先跑隔离负例：桌面/手机共4项通过；未拦截域名导航报 `ERR_PROXY_CONNECTION_FAILED`，故意本地302被拒绝且未发出 Location 请求。随后四项录制正例通过：桌面/手机 × idle/timer fallback；普通 defer 统计执行一次、load 前不请求 recorder、load 后再 idle/定时加载且仅执行一次。
- R2 trace 清点：82 次 loopback GET、90 次虚拟 URL 全部 fulfill；没有未 fulfill 的外部响应；实际加载候选 `Layout...3Bj7Wfv3.js`。测试仅放行两个被 stub 的脚本 CSP，不等价于生产 CSP 验收。
- Sol 随后发现现网 X-Forwarded-Host 导致 WP1 R4 全 BYPASS 的部署兼容性问题；先前 WP1 PASS 仅代表明确列出的本地场景，不代表线上可用。已停止 WP2 的旧累计候选完整 verify，标记 SUPERSEDED_NOT_PASS；待 Sol 下发新 WP1 manifest 后重新验证缓存兼容性及最终 verify。阶段结果 `luna/wp2/behavior-result-r2.json`，当前不作 WP2 最终验收。

### XYY-20261105-05 — WP1 R5 代理兼容返工独立复测

- Sol/Nova 基于现网 nginx 配置指出 R4 对全部 X-Forwarded-Host 穿透，导致真实代理路径无法命中缓存。Luna 用新增第7项纯 loopback E2E 独立复现 R4：可信代理+规范 Host 返回 BYPASS，预期 MISS；`luna/wp1/xfh-repro-r4.log` 与 trace 保留。这是应用部署兼容性 FAIL，区别于前次分类夹具错误。
- R5 精确9实现/单测路径按 Terra manifest 冻结，加入 Luna 三测试文件；保留 WP0 R5，不包含 WP2/3。最终12路径清单 `luna/wp1/candidate-sha256-r5.json`。
- `npm run verify` exit 0，107.58秒；847 类型文件 0 errors/0 warnings/6 既有 hints，180 单测文件/1339项通过。HTTP E2E 7/7 PASS：可信 loopback+规范 XFH MISS→br/gzip HIT，安全/缓存/Age/正文保持；非可信、异值、逗号多值与重复 raw XFH 均 BYPASS，原6项缓存/CMS/过期回归保留。格式、diff 与验证后 hash 对照通过。
- 代理测试以 HTTP loopback 构建与同协议 XFP 模拟可信 nginx 请求形状，无生产连接；真实生产验收由 Sol 负责。先前 R4 62页数据保留原来源，最终累计性能另测，不把旧数据换标为 R5。结果 `luna/wp1/result-r5.json`，WP1 R5 独立测试 PASS，交 Nova/Sol。

### XYY-20261105-05 — WP2 最终累计候选独立验收

- 在 WP0 R5 + 已独立通过的 WP1 R5 上恢复 WP2 精确5文件（3实施/单测 + Luna `tests/e2e/performance-recorder.spec.ts`、`tests/helpers/performance-recorder-harness.ts`），未混入 WP3。单包清单 `luna/wp2/candidate-sha256-r2.json`；累计24路径清单 `luna/wp2/cumulative-sha256-r3.json`。
- 最终 `npm run verify` exit 0，107.52秒；851 类型文件 0 errors/0 warnings/6 既有 hints，181 单测文件/1350项 PASS，审计/lint/可维护性/资源/缓存/构建检查通过。主目录与隔离副本验证后24路径 hash 均一致，新增两文件格式和 diff 检查通过。
- 按 Sol 指令复用源码/测试 hash 完全不变的 R2 浏览器证据：4项隔离负例 + 4项桌面/手机 idle/fallback 行为 PASS；只有累计 WP1 代理兼容修正发生变化，录制源码/测试未变。原 R1 隔离错误与82次实际只读 GET 均保留，不覆盖、不作为候选结果；R2没有未 fulfill 的外部响应。
- 结果 `luna/wp2/result-r3.json`。普通统计保持 defer、录制保持100%抽样但推迟到 load 后空闲；短访问仍可能在加载前离开，不能宣称回放量不变。此为本地独立验证，不等价于真实生产 CSP/TLS 或部署验收。WP2 独立测试 PASS，交 Nova/Sol；Luna 未执行 Git提交/推送/部署。

### XYY-20261105-05 — WP4 本地最终缓存与压缩只读复测

- 精确候选 WP0 R5 + WP1 R5 + WP2（不含 WP3），复用已构建产物，无 build/全量verify重复；24路径 hash 测后保持一致。只向127.0.0.1:4410 GET，CMS不可用回退，Node24.18.0；无真实CMS/公网请求。测量结束已停服务并通知 Sol，未与后续LHCI窗口并行。
- 与原基线同口径：62 sitemap URL×3=186/186成功，核心 `/`、`/about`、`/en/about` 各20次 Brotli=60/60成功。62页热轮 TTFB 中位4.445→1.801ms，P95 9.245→5.371ms，max 11.746→8.222ms；119次HIT中位1.772ms。首轮中位6.142→7.716ms、P95 13.811→17.282ms，未改善；全部样本P95 11.399→11.996ms，不能概括为每种指标都改善。首轮不是冷进程，首页已被 readiness 预热。
- 核心 Brotli 60次全部HIT，中位6.043ms、P95 9.501ms、max18.403ms；不冒称冷启动或公网/美国测点结论。
- HTML/CSS/JS × identity/br/gzip 9项PASS，解压SHA-256各自一致，Vary含Accept-Encoding；HTML HIT且Age随时间递增，静态资源不伪造Age。样本未压缩/Br/gzip字节：HTML 86012/21813/23149；CSS 14965/5698/5839；JS 2168/891/952。现有依赖已支持Brotli，无需为该能力换库。
- 压缩探针R1选中211B小JS，因低于既有512B阈值而失败；原脚本/日志保留，R2改选实际引用且超过阈值的JS，编码/正文断言不降低，9项通过。最终页面/字体重量由WP3独立证据负责。
- 证据 `output/xyy-performance-20261105-05/luna/wp4/summary.json`、`http/`、`core-br/`、`text-compression.json`、`resource-commands.json`、`compression-commands-r2.json`；WP4本地缓存/压缩检查PASS，不含发布验收。

### XYY-20261105-05 — 生产只读验收准备（未执行）

- 仅在 `output/xyy-performance-20261105-05/luna-production/` 准备10个脚本/说明/无效绑定示例；不改实现、现有测试或他人证据。当前最终 app SHA/release 尚未提供，没有启动生产验收、浏览器、SSH、caller或真实材料检查。
- 浏览器准备覆盖8路由GET/HEAD及前后版本/健康；中英文首页/关于 ×1440/390/360，另两种语言390无JS，共14场景。检查缓存HIT/联系BYPASS、初始图库≤24、滚入157、键盘/弹窗/关闭焦点、无JS157、横溢、LCP属性、实际字体请求与截图。字体150KB只记录实际是否达到，字形仍须人工目视；脚本不会自动宣称最终视觉PASS。
- 网络边界：准确56xyy.com公开GET/HEAD，API仅UUID cms-assets图片；HTTPS客户端固定8.138.148.179、保留域名SNI/证书校验，拒绝重定向/私有路由/凭据/非读取；浏览器请求全部桥接，原CSP保持，普通统计和recorder JS在真实请求前stub，WS与回传阻断，关闭本机代理额外兜底。记录请求失败，不以回退/取消掩盖错误。受控桥接计时不作为公网性能基准。
- 本地验证：6份JS语法、2份Python AST、43个URL/方法边界、4次mock传输、材料合成1正例/4反例通过；缺少开关与未绑定示例均准确触发网络前拒绝，12项命令/检查完成。无实际网络或浏览器。材料自测R1发现caller路径误用任务短名而非当前目录，已改为resolved当前任务根包含检查，原FAIL日志保留；未检查任何真实CI/制品/caller。
- 准备状态 `PREPARED_NOT_PRODUCTION_EXECUTED`；`preparation-summary.json`、`static-checks.json`、`source-freeze.json` 与 README提供证据及未来调用。最终准确绑定、适用Review和Sol上线后明确派发到位前不执行生产；详细制品清单/source blob/caller安全核对另等精确材料，当前本地hash绑定脚本不能替代该审查。

### XYY-20261105-05 — 精确提交 CI 独立审计开始（PENDING）

- 当前精确应用 `0a35cdf92bd4f7683f5f2f0c8e1f225c4a25c702`，GitHub push/main run `42013609522`、attempt1、job `127198487972`。本地HEAD独立核对一致；工作区仅既有角色日志及结果文档变更，未改实现。
- GitHub插件 jobs/steps 与单命令代理下的只读gh run元数据一致，初始为in_progress。格式/身份/依赖审计完成，完整verify:release容量步骤仍进行中；尚不判断CI通过。后续插件状态轮询间隔至少60秒，原始快照逐次保留于 `luna-release-final/`。
- 已从精确Git提交保存package/workflow，并准备 `audit-method.md`：完整CI日志与实际verify/E2E/formal/build/capacity、桌面/手机各8×3 Lighthouse及skip/warnings逐项核对；最终制品/source blobs/工具/caller和本地upload dry-run等准确材料到达后再审，不读取不存在材料或复用旧caller。
- 当前仅只读CI与本地证据写入，无caller/SSH/生产浏览器/上传/部署。精确CI最终状态及实际门禁结果待后续独立记录。

### XYY-20261105-05 — 精确发布材料独验与 QA 工具 R2（CI 仍待完成）

- 应用 `0a35cdf92bd4f7683f5f2f0c8e1f225c4a25c702` / release `20261105T110033Z-0a35cdf` 的本地材料独验 PASS：clean source 1925 Git blobs、44候选路径、1124 payload+2 metadata、390335292B归档SHA逐项一致；21冻结材料与10工具hash一致，工具匹配独立R2。没有env/deps、路径穿越、链接或高置信秘密标记；秘密扫描范围有限，不承诺排除任意未识别秘密。构建12 guard安装/0连接记录与成功构建身份一致，未重复构建。
- 独立重生7份caller/绑定文件逐字节一致；第8计划仅 `/command/5` 本地输出目录及 `generator` JSON `/binding` 差异。按Sol明确口径只规范化这两个已验证字段，其余全等；原diff与两份文件保留，不宣称8份原始字节一致。仅执行上传脚本 `--dry-run` exit0、executed:false；未执行wrapper、SSH、上传或stage/check/apply/rollback。37保护比较/发布后脚本静态绑定检查PASS；本地材料状态MATERIALS_PASS_PENDING_CI。
- Nova发现QA工具R1并发预算与URL日志脱敏缺陷后，Terra修复R2，本次独立复验PASS：冻结SHA `99e5be9e776d7da913b17041d1a70c5039af244b141533b7d41ddc97f0810286` 的10路径前后相同；43既有URL/方法+7回归组4018 fake全过，另独立8002 fake验证3999+12仅1、4000/4001拒绝、4000并发峰6/队3994、成功与异步错误均排空、六种敏感URL脱敏及原始编码目标保持。两轮底层网络拒绝guard均0尝试；6 JS语法、2 PythonAST、材料synthetic通过。未启动浏览器/生产入口。
- 证据 `output/xyy-performance-20261105-05/luna-release-final/MATERIALS_REPORT.md`、`material-audit.json`、`caller-audit.json`、`postchecks-and-protection-audit.json` 与 `qa-r2/verification.json`、`qa-r2/REPORT.md`。CI exact run42013609522尚未完成，生产功能与截图仍为未来上线后闸门；本次不宣称CI通过或已部署。

### XYY-20261105-05 — exact CI attempt1 FAIL（发布闸门未通过）

- run42013609522 / attempt1 / job127198487972，push/main，准确SHA `0a35cdf92bd4f7683f5f2f0c8e1f225c4a25c702`，2026-11-05T11:18:39Z completed failure。轮询快照及完整日志留存，停止轮询这个已结束attempt；不重跑、不改测试、不部署。
- `npm run verify`已通过：866类型文件0err0warn/6hints、187单测文件1385项PASS，verify内部build成功。E2E 664总：640PASS/22SKIP/2FAIL，27.5m。Chromium about-cases.spec.ts:57 未滚图库即断言157 img收到0；language-suggestion-layout.spec.ts:85 的/contact headerUnderStrip为false，原因待隔离复现，不称flaky。已向Sol回报，未自行修复。
- E2E之后formal-contract与最终再次build未到达；capacity预算及LHCI收集SKIPPED。两个LHCI上传步骤仅因无文件警告完成，artifacts为空，不构成LHCI通过。失败截图/trace仅有日志路径，未上传可下载artifact。22原skip与警告单独保留，不用本地结果拼接CI成功。
- `luna-release-final/ci-final-attempt1.json`、`CI_REPORT-attempt1.md`、`ci-job-attempt1.log`（SHA256 `91a7e3c4fcba12f1e79336a4f7777ddde234140b322ce96be87abe1c0091f81a`）记录实际结果。先前材料PASS仍有效，但当前总状态FAIL_RELEASE_GATE；未执行生产浏览器或任何发布动作。

### XYY-20261105-05 — CI返工B只读诊断（未定性为偶发）

- 在自有luna-ci-r2/candidate隔离准确0a35cdf源码/私有reflink依赖/Node22.23.4，CI环境纯loopback生产构建通过，无真实.env或CMS。原完整language-suggestion-layout.spec.ts hash不变，chromium重复3次6/6通过；未编辑应用或持久tests。
- 12次自然/contact访问共84个字体wait/RAF/100ms/500ms样本全部无重叠：strip.bottom76.578125、header.top82.578125、offset76.578125px。人工扣住语言条ResizeObserver时，页面complete且fonts loaded仍offset0/header.top6；放行后首RAF及500ms恢复。已目视自然稳定/人工扣住截图。该实验只证明字体ready不保证offset同步，不证明本次CI真实根因，未称flaky/已解决。
- 建议有限expect.poll等待原headerUnderStrip条件后读取完整state，保留所有原几何断言和容差；Sol已同意交Terra实施，Luna等待准确候选再独验。源码逻辑无持续布局故障证据，不改应用。
- 首次诊断build缺少capacity-baseline包装而前置拒绝，保留build-r1；按原capacity wrapper重测exit0。browser禁止非loopback外流、探针禁非GET/HEAD/WS；探针denied/pageerror0。自有4436服务已SIGTERM停止，端口无监听。证据luna-ci-r2/DIAGNOSIS.md、diagnosis.json、layout-probe.json及截图/命令。原CI无trace上传且本地调度不同，准确CI根因仍未证实。

### XYY-20261105-05 — CI返工两测试累计独验 PASS

- 精确0a35cdf基线隔离候选仅about-cases.spec.ts与language-suggestion-layout.spec.ts差异；两冻结SHA分别5dc047ae00e6af922332cefed790219fddb1fdf47b1623e53aae14ed3ece971f、4d2ad88acdc5072a54c515da1b8360d250349ad1b96d716b405e538bf893df50。测前后1925 Git blobs核对仅这两差异，44原冻结路径/CI/依赖/产品字节不变。Node22.23.4、私有依赖、无实际.env；未改应用或持久tests。
- Diff独验：A初始<=24→scroll→157并decode，顺序/链接/尺寸/背景/重载及后续业务断言保留，加载后属性改为当前eager/src且新增全部thumbnail源映射；B仅两处有限poll原headerUnderStrip，原几何断言/容差/5000ms边界保留，没有固定sleep。Terra受控poll负例只作为实施者补充，不称Luna执行。
- 完整npm run verify一次，既有capacity wrapper父exit0，130.9s：866类型0err0warn/6hints、187文件1385单测、1033维护及audit0/lint/assets/cache/build通过。6份完整相关spec跨chromium/mobile父exit0，126.8s，38总31PASS/7既有skip/0FAIL；覆盖两个修正、gallery157/noJS/键盘焦点/鼠标触摸和language contact360/390/430/1440稳定性。7条原skip逐条保留。
- 准备R1复用4436构建启动4437被既有origin守卫拒绝，浏览器未运行；原日志保留，随后先跑必需verify形成4437正确构建后E2E通过，不把夹具错误当候选缺陷。自有4437服务停止且无监听。仅npm audit读取公共registry，其余网站/CMS/browser loopback，未生产/SSH/提交/推送。
- 机器结果luna-ci-r2/acceptance/result.json=PASS_LOCAL_CI_R2_CANDIDATE；46路径candidate-sha256-final.json SHAceac7dd724d0915b330b97cdc8af496388e00fe2042bfffcaa5e23684213d15d；完整命令/日志/skip见acceptance/REPORT.md。已交Sol供Nova顺序审阅。原CI attempt1真实FAIL及B原因未证实的限制保持；新准确提交仍须完整release CI，不用本地PASS替代。

### XYY-20261105-05 — CI返工新准确提交跟踪开始

- 新应用07853b502a20de59c21ef0ddf446707e9a8e228d，tree0a8a92584f221bb20a5914c228bc6bda3ec0b8c3；独立逐个核对46验收文件Git blobs匹配，仅两测试相较0a变化。新push/main run42021180175 attempt1/job127224048879为in_progress。旧run42013609522 FAIL记录保持。
- 只读插件jobs与gh run元数据保存于luna-ci-r2/ci；initial-record.json/accepted-source-commit-binding.json绑定准确SHA和验收manifest。按>=60秒轮询，阶段变化与终态及时向Sol报告；当前不判断完整CI通过，不重跑CI或重复本地重型检查。新精确制品核对等Sol准确材料，未生产/SSH/GitHub写入。

### XYY-20261105-05 — 新准确R2发布材料独验 PASS，等待CI

- app07853b502a20de59c21ef0ddf446707e9a8e228d/tree0a8a92584f221bb20a5914c228bc6bda3ec0b8c3/release20261105T114642Z-07853b5；23冻结材料SHAeaff7761fe25134aa493fb213cdd1519019b55d9905ca1f45f1218d8f6503b99核对，1925 clean Git blobs/46验收路径/生产manifest和source proof一致。390337275B归档SHA1b7f5bb6f7d60421e113278f10bff426b89a8e30bc653abaed61cec603047fd5，1124payload+2metadata逐项size/hash/mode安全且与clean构建目录一致，无env/deps/链接/越界或高置信秘密标记；扫描范围限制保持。
- caller独立重生7文件逐字节一致，第8计划仅/command/5与generator JSON/binding的准确本地输出路径差异，原diff保留，限定字段正规化后相同。仅执行stream-upload --dry-run exit0/executed:false；没有wrapper/SSH/上传/stage/check/apply/rollback。37保护快照比较和后验脚本静态绑定/语法通过，非Luna实时远端检查。
- 独立postbuild依赖比较首次FAIL保留，全部差异定位唯一1967B node_modules/.vite/deps/_metadata.json：36707其余普通文件hash相同、全部36708身份私有、51链接目标/模式相同；package/lock/native一致，无可执行依赖差异且该cache不入tar。prebuild冻结记录36708相同与postbuild36707+1缓存差异分开报告，不写当前全相等。Vite代码和不同root可解释7个JSON缓存hash字段差异，但未记录精确写入时间线，不将历史因果当直接观察。Sol接受唯一非payload缓存分类，无需改依赖/重构建；原失败和完整差异保留。
- 10发布工具/10QA源hash与先前独立R2一致，未重做重型自测。luna-ci-r2/materials/result.json=PASS_MATERIALS_WAITING_CI，REPORT.md及各详细审计已交Sol供Nova。run42021180175仍进行中，材料PASS不替代CI或发布授权；未改冻结材料或应用。

### XYY-20261105-05 — 新准确CI完整独立审计 PASS

- 准确app07853b502a20de59c21ef0ddf446707e9a8e228d，push/main run42021180175 attempt1/job127224048879最终success。独立核完整原始job日志：866类型0err0warn/6hints、187文件1385单测、完整E2E642PASS/22原skip/0FAIL（26.8m）、formal6PASS（26.4s）、formal后的末尾build与独立容量预算通过。22skip逐条规范化身份与旧run一致；旧run42013609522 FAIL保留，不拼接结果。
- GitHub插件实际下载桌面/手机两ZIP，byte size/digest与API一致且ZIP CRC/安全路径检查通过；各24JSON+24HTML+manifest+summary，8路由×3共48报告，formFactor/origin/fetchTime匹配本次CI，全部median由samples重算一致。18非阻断LHCI警告（16SEO+2首页best-practices）、Actions Node20弃用提示与6类型hints均保留。poll11只读API断连记录保留，poll12恢复，没有触发CI重跑。
- 机器结论luna-ci-r2/ci/result.json=PASS_EXACT_CI_AUDIT；完整日志job-full.log SHA256c3b8f573bef73ee1eb21f875a37648194ab62aba0da89bf2dc8b9b55d116c322；报告REPORT.md、artifact-audit.json、下载ZIP/48报告、原skip/warnings齐备。已第一时间交Sol供Nova最终执行Review。
- supplied fresh preexecute快照独验28字段相同/current13bd/最低96389029888B可用，23材料/10工具hash保持，证据materials/preexecute-fresh-audit.json。两新本地汇总脚本只读审阅和AST语法通过，未执行无after数据，证据post-summary-static-audit.json。未Luna SSH/生产请求/上传/部署；CI与材料PASS不等同生产验收，真实CMS/公网/上线后UI仍须独立证据。

### XYY-20261105-05 — 正式只读 QA R1 真实 FAIL

- Sol 明确部署后派发，准确 07853b502a20de59c21ef0ddf446707e9a8e228d / 20261105T114642Z-07853b5；binding SHA7538c361a175146d00bf920aaa4686e9c6e94bea8936646421809dcface584d9 与10冻结QA源前后匹配。原入口仅一次，12:46:52Z–12:48:20Z，父exit1/88.444秒；14场景8自动通过、6失败，原result.json及截图保留，未改工具或重跑。
- 六中英关于JS场景均已通过初始0≤24、滚入157唯一解码、键盘预览/弹窗/关闭焦点/滚动解锁，但各因 gallery-128.webp 一次非teardown net::ERR_ABORTED 而FAIL；相应上游均200/169288B。缺事件时间/DOM触发者证据，不能自动定为正常取消或忽略失败，已立即返Sol。两无JS157/无横溢通过。
- 前后version/health精确一致；8路由200/br、6二访HIT+2联系BYPASS；中英about HTML147087/140249B。全部home hero高优先级/非lazy/解码通过，实际LCP并非总是主图。1607固定同源上游（1599GET+8HEAD，1601×200+6×206），24统计/录制JS本地stub，12录制均load后；deny/upstream/pageerror为0，浏览器cancel6真实保留，无真实统计回传/非读取/WS/CMS写入。
- 生产中文桌面首页字体18片/366616B未达150KB；英文首页140380、中文about116720、英文about75532B。手机记录0font requests/0loaded custom faces且CDP系统字体，不推断缓存原因。桌面标题同样记录系统fallback，仍需Sol目视，桥接耗时不作公网性能结论。
- 仅对Sol保存快照独立重算：21保护项、615CMS文件、1124inventory/runtime/旧release保持，48前+48后同机统计一致；Node中位24.7025→3.398ms、nginxTLS33.6415→10.6155ms。两汇总脚本静审/AST通过但未执行，无额外SSH。证据luna-production/run-01/{REPORT.md,summary.json,saved-postchecks-audit.json,parent-process.json,result.json}；原result SHA3e141304ee37df4b7319e429d0d5316de2b9966c3c33fd2d3c494c21f6d7f1b2，截图准确路径已交Sol。

### XYY-20261105-05 — 生产最小诊断 R2 完成，原 QA FAIL 保留

- Sol 追加仅两个上下文授权，准确078/release绑定保持；diagnosis-r2/probe.mjs一次运行/about1440→/1440，父exit0/18.042秒，226GET≤400、225×200+1视频206，固定8.138.148.179；4统计/录制本地stub、deny/upstream/pageerror0，仅复现1浏览器ERR_ABORTED。10冻结QA工具前后hash保持，未改应用/阈值/工具，未SSH或新增CMS请求。
- 原focus→Tab链有时间戳直接证据：preview128请求epoch7302ms；Tab后src128→144于7310.4，144请求7312；128取消7402，7403.5失败DOM已指向144/弹窗开；144完成7608，7713.9确认preview/dialog完整decode自然宽1280。前缀epoch1793883360000；128/144上游分别200/169288B、200/206930B，最终Escape关闭/焦点回144/解锁通过。由共享preview src被新焦点替换解释本次旧请求取消；不能泛化所有ERR_ABORTED或逐条追认原另外5事件，R1真实FAIL不覆盖。
- 首页重复18唯一字体366616B。400=12片255348B、900=6片111268B；公开rendered字形626/399与冻结manifest逐片相交，预测与实际18URL集合精确相同。原offline-home语料仅6片140380B，新增字形触发12片226236B（400 about+remaining1–8，900 remaining1–3）。每片响应字节与manifest一致/localSHA核对；未采远端字体bodySHA，不假称远端逐字节hash。公开glyph inventories排除表单，未采CMS编辑历史，因果止于rendered字形→分片需求，不断言具体CMS编辑；150KB仍未达。
- diagnosis-r2/REPORT.md、summary.json、font-analysis.json、完整result时间线/DOM/账本、父退出和证据hash已交Sol；没有追加网络或自行分类放宽。原14场景失败与字体未达标仍在run-01，后续验收由Sol决定。

### XYY-20261105-05 — QA 工具 R3 独立本地 PASS

- 精确十工具manifest SHA f91d6d69355676f8b5f0a6064c20fd648548242edfdaff3b783e905fd6d3fba8；page-checks9e2b25aea993aa66480504079c75804c7f03a92f455f76ab7f49f59728598db0、README5b0964d9fa628b093c698d439b021b2f7976328d64b5d7ea928e1551b7378e3d，其余8文件hash保持。独立反向移除新增helper/截止声明/两调用后，原page-checks逐字节相同，157/唯一/解码/键盘/焦点/noJS等不弱化，网络requestFailures严判、HTTP边界和字体阈值不变。两精确src+decode等待共用45秒deadline，无取消豁免。
- 当前Terra最小fixture逐字节复制至自有qa-r3-validation，只用显式新输出argv，独跑5个真实Chromium机制例父exit0/1.862秒：正常0cancel；首/第二坏图和500均拒绝并停止后续Tab/Enter，500采用与transport一致的HTTP失败abort语义。循环仅loopbackGET/禁WS/closed proxy/SW，生产/外网请求0。测试导出private helper副本验证精确等待，不冒称完整157图库生产复验。
- 两node语法与Prettier检查PASS；src/tests/CI/依赖/服务/构建源码相对准确078 diff exit0。旧新fixture Node及headless/已知旧profile进程均无残留，只读核对未kill。最初准备期输出行替换断言失败（fixture增加output argv）在浏览器前发生并保留，随后最新fixture无修改运行；原full fixture两deadline退出及生产R1 FAIL仍不计PASS。
- 证据luna-production/qa-r3-validation/{result.json,REPORT.md,precheck.json,browser-parent.json,browser.log,minimal/result.json,format-syntax.json}，机器PASS已先交Sol送Nova。未跑生产或应用verify/CI；真实首页字体366616B未达150KB保持，下一生产原14场景需Sol另行明确派发。

### XYY-20261105-05 — 正式只读 QA R2 全14自动通过，待目视与Review

- Sol/Nova批准准确R3工具后，只跑一次原入口到新run-02，13:17:09Z–13:18:52Z，父exit0/102.274秒；14/14 AUTOMATED_PASS_PENDING_VISUAL_REVIEW、0fail。准确应用07853b502a20de59c21ef0ddf446707e9a8e228d / release20261105T114642Z-07853b5无再部署；binding7538c3、十工具manifest f91d6d69355676f8b5f0a6064c20fd648548242edfdaff3b783e905fd6d3fba8前后保持。
- 前后version/health精确一致、依赖ok；8路由200/br、6二访HIT+2contactBYPASS，中英about HTML147087/140249B。6图库初始0≤24→157唯一decode、两预览decode后键盘/弹窗/关闭焦点/滚动解锁全部通过；两无JS157/fallback grid/零横溢通过。中英home/about1440/390/360正常，首页hero高优先级/非lazy/解码通过，真实LCP元素如实保留。
- 1613固定同源请求（1605GET+8HEAD、1607×200+6video206），24本地统计/录制stub；12录制均load后且complete。deny/upstream/browser requestfailure/pageerror全0，无取消豁免。独立只读账本复核所有URL/peer/4000预算/最多6并发通过，不额外联网。
- 中文桌面首页字体再次18片366616B，150000B目标明确未达；英文首页140380/中文about116720/英文about75532，手机0请求仍系统字体口径，不称缓存。功能QA通过不等于全部性能目标达成，bridge耗时不作公网测速。原run01 FAIL、diagnosis及本地fixture失败保持，不覆盖。
- run-02/{REPORT.md,summary.json,result.json,parent-process.json,parent.log,ledger-recheck.json}齐备，原result SHAbbafebfb8989219c022fadba4e4c8b4d6e472ebe10383e5bce85d18c84f98e34；本次7关键截图准确路径已交Sol。当前自动通过，仍待Sol目视/Nova最终生产验收，不提前宣称其批准。
### XYY-20261106-01 — 首页合作案例响应式修复 R2 独立复测

- R1 真实失败已保留：1025×844 中文首页 hover 首卡后，ROMI STUDIO 收起标签右边界超出卡片 11.53125px，证据 `output/playwright/xyy-20261106-01/luna/1025-overflow-fail.txt`。Terra 随后补充共享标签的左右边界和可换行规则，未改案例事实或交互脚本。
- R2 真实浏览器矩阵命令 `node output/playwright/xyy-20261106-01/luna/r2/responsive-r2.mjs` exit 0：中英文首页 × 320/360/390/582/768/769/800/900/901/1024/1025/1440 共24场景 PASS；每场景真实断言六卡、文档无横溢、所有卡可横向到达、长中文/英文说明的3/4行 clamp、卡片/名称几何边界、≤768名称/类别/查看入口且 hover/focus 不恢复正文/指标/标签、桌面展开。截图在 `output/playwright/xyy-20261106-01/luna/r2/{zh,en}-{390,800,1024,1440}-long.png`，R2机器结果 `r2/result.json`。
- 补充关键边界命令 `node output/playwright/xyy-20261106-01/luna/r2/hover-1025-supplement.mjs` exit 0：中英文 1025px 对六个 hover 状态逐一检查其余五张卡的真实 DOM Range 是否在卡片内，共12状态；实际 Tab 后 `:focus-visible`、详情 opacity 和品牌名可见均 PASS。详细逐卡几何 `r2/hover-1025-supplement.json`。
- 既有回归命令 `PLAYWRIGHT_PORT=4321 npx playwright test tests/e2e/home-cases-pointer-scroll.spec.ts tests/e2e/home-product.spec.ts --project=chromium --workers=1 --reporter=line` exit 0，8/8 PASS。并发4 workers首跑为7/8，唯一超时为既有鼠标横滑等待；同一用例随后单独workers=1通过，最终串行8/8通过，未放宽断言。无 JS 390px 案例链接、点击弹窗/Escape、页面错误和外域请求均在R2脚本中分别阻断/检查通过。
- 最终源码SHA：`HomeCases.astro` `04d5cf630976b48ff00914c58cc70ae6721e2386d6ed7635a91e24cf11039c34`；`gallery-detail.css` `64d4151fa28dab68ea3cbfff4d692458ea35efb56a25531dec4e17748b1319aa`；`gallery-panel.css` `de26e0b7c03d37212085cff729c800f0d4f4120343dbb6c766661c95fe88110f`；`responsive.css` `3be94b9534199aad6451a7b596ed176eecf3ef4ef163df4e46580ed8f716b1c2`。仅 loopback 4321、未写CMS/数据库、未提交/推送/部署、未运行完整verify/verify:release。

### XYY-20261106-02 — 发布前独立完整 verify

- 按合同仅执行本地发布前门禁，准确环境为 loopback Directus `127.0.0.1:1`、dummy tokens、CI origin `http://127.0.0.1:4399`；未读取真实 env、未访问远端/CMS/数据库、未提交/推送/部署。命令及原始证据：`output/release/xyy-20261106-02/luna/verify.stdout.log`、`verify.stderr.log`、`verify-summary.json`。
- `npm run verify` 父进程 exit 0，耗时 135025ms：`npm audit` 0 vulnerabilities；Astro check 866 files、0 errors、0 warnings、6 hints；ESLint 通过；maintainability 通过；73 referenced + 103 deployment assets across 584 source files；cache patch `status=ok`；Vitest 187 files / 1385 tests passed；Astro server build完整到 `Complete!`。stderr 保留真实一行 `Terminated`，但父进程仍 exit 0、build日志完整，未将该行隐藏或改写为失败。
- 额外 `npm run format:check` exit 0、耗时 18067ms，Prettier 输出 `All matched files use Prettier code style!`；证据 `format-check.stdout.log`、`format-check.stderr.log`、`format-check-summary.json`。
- 验证前后四份 Task01 展示源码 SHA 一致：`source-hashes-before.txt` 与 `source-hashes-after.txt` 均为 `HomeCases.astro 04d5cf630976b48ff00914c58cc70ae6721e2386d6ed7635a91e24cf11039c34`、`gallery-detail.css 64d4151fa28dab68ea3cbfff4d692458ea35efb56a25531dec4e17748b1319aa`、`gallery-panel.css de26e0b7c03d37212085cff729c800f0d4f4120343dbb6c766661c95fe88110f`、`responsive.css 3be94b9534199aad6451a7b596ed176eecf3ef4ef163df4e46580ed8f716b1c2`。

### XYY-20261106-02 — 发布工具独立复算与首页生产 QA 准备

- 复算 `release-tools/tool-freeze.json` 列出的10个工具 SHA 全部 PASS，逐项结果见 `luna/tool-validation/tool-sha-recheck.txt`。为避免原 Terra self-test 固定输出目录冲突，完整工具复制到等效 `luna/tool-validation/task-root/release-tools`，并把 Sol preflight JSON 放到对应 `sol/`；两套离线 self-test 父 exit 均 0，耗时 611ms，`remoteActions: 0`。原工具与原证据未覆盖。
- 复用旧生产 QA 的 `transport.mjs`、`policy.mjs`、`browser-guard.mjs`、`page-checks.mjs`、`production-acceptance.mjs` 和 zero-network `self-test.mjs`，逐字节复制到 `luna/production-home-cases/`；旧 self-test 重新运行 exit 0，43 URL/method cases、4018 fake transport calls、7 regression cases PASS、`realNetworkRequests: 0`。复用工具 SHA、语法和日志见该目录。
- 新增本 Task02 精确入口 `production-home-cases.mjs`，只准备中英文首页 390/800/1025/1440、前后 `/version`/`/healthz`、真实页面文案的 DOM 长摘要夹具（不写 CMS）、名称/摘要 Range、六卡横滑、hover/键盘 focus-visible、弹窗/Escape、无 JS 详情链接和截图；底层 transport/browser guard 仍固定 `8.138.148.179` + `56xyy.com` SNI/证书、GET/HEAD、统计/录制 stub、WS/外域阻断。入口要求准确 Task02 binding、`QA_RUN_PRODUCTION=1`、`--run-production` 和新输出目录；`binding.example.json` 故意不可执行。
- 新入口 self-test/Node syntax PASS，`self-test-home-cases.mjs` exit 0、`realNetworkRequests: 0`；缺少显式运行开关时入口 exit 1，未访问生产。当前只准备工具和本地 mock 证据，没有生产请求、SSH、CMS/数据库、提交、推送或部署。生产 QA 等 Sol 提供准确应用 SHA/release manifest 并另行精确派发。

### XYY-20261106-02 — 精确生产材料独立复核（MATERIALS_PASS_WAITING_CI）

- 精确应用 `9bec478ffe97bcc66041b29744197f3399403e0b`、tree `9b1faa24fdb664141ca5244bbe7923ea2e653cf1`、release `20261106T075347Z-9bec478`、source `/home/yj/data/xyy-build-20261106-02` 独立核对：HEAD/tree准确、source clean、四个首页案例源码 SHA 与 Task01 最终值一致。生产 build proof 为 exit0、cleanSource=true、11 次 guard 安装、0 network connection attempts；r1 首次容量基线失败作为历史字段保留。
- 制品 `production-package.tar.gz` 独立 SHA/bytes PASS：`390335826`、`f1894af3ef373c60270b7c1333758f02bc9bb05a34823a7fe183055342859afd`。release inventory 1124 个 app-root 条目与归档 `app/` 条目逐项 bytes/SHA 完全匹配；归档额外 metadata 仅 `metadata/release-inventory.json`、`metadata/source-proof.json`，共1126成员。无 `node_modules`、`.env`、绝对路径或 `..` 路径；初次审计把 `app/` 前缀和 metadata 错当路径差异的 R1 失败保留，修正口径后的 `material-audit.json` PASS，原始 `material-audit-r1-prefix-check.json` 保留。
- `production-callers` 7文件 SHA 与 `release02-caller-plan.json` 全部匹配；wrapper SHA、0600/单硬链接、静态 AST 单一 subprocess 调用、`StrictHostKeyChecking=yes`、`ControlMaster=no`、`ControlPath=none`、`ConnectTimeout=15`、固定 `yanjiang@8.138.148.179`、`pass_fds` 与 stdin 密码通道均独立通过。env SHA/bytes/uid/gid/mode、Node/npm 路径与版本、xyy-web 身份、20GiB容量、50031端口、expectedCurrent、rollback pages 全部与 caller binding 一致。
- 使用准确 package/preflight/wrapper 重新生成 callers 到 `luna/materials-01/regenerated-callers/`：7文件中6个逐字节一致，`release02-caller-plan.json` 唯一差异仅为本地 Sol 输出目录和 generator binding 路径，已逐行保存并限定为 `only_known_local_output_path_difference=true`；没有宽泛忽略。重新生成的 `stream-upload.py --dry-run` exit0，`executed=false`、`wrapper_executed=false`、`remoteActions=0`，与 Sol upload-dry-run 一致。
- 证据根 `output/release/xyy-20261106-02/luna/materials-01/`：`material-audit.json`、`material-controls-audit.json`、`archive-safety.json`、`caller-regeneration-compare.json`、`dry-run-summary.json` 及原始日志。CI `42183721076` 仍在运行，本复核状态严格为 `MATERIALS_PASS_WAITING_CI`，不能宣称 ready/deploy。此次未执行 wrapper、SSH、上传、stage、check、apply、rollback 或任何生产请求。

### XYY-20261106-02 — 后验材料脚本重绑定只读补充

- 独立命令 `PYTHONDONTWRITEBYTECODE=1 python3 output/release/xyy-20261106-02/luna/materials-01/postchecks-audit.py` 父 exit 0，结果 `PASS`。静态反向归一化后，`post-inventory-readonly.sh` 与 `compare-protected.py` 均逐字节回到冻结 Task05 源，仅包含本任务/路径、app SHA、release/previous、installer SHA、inventory SHA 及对应 manifest/输出目录绑定；生成脚本 SHA 分别为 `3dfb447206311cbc8801986f6674f0e0272d6410ebb547079d1a141c0fe90620`、`5ad9053555184dfb297a6096a7ecc566422fa9707b60775ae143817c5b11803b`，均匹配 `postchecks-freeze.json`。冻结源路径及本地映射、逐行 diff 见 `materials-01/postchecks-audit.json` 与两个 `.unified.diff`。
- 当前 `full-release-binding.json`、`release-manifest.json`、`archive-binding.json`、`source-proof.json` 与 `protected-before.json` 的 task/app SHA/tree/release/expectedCurrent/installer/inventory/previous 交叉绑定全部 PASS；`production-execution-freeze.json` 当前 SHA `eaf78a2d16489721a9253b75ab1780fb31a667d0dd3a0a093adabbaa4e658c46` 保持。Shell/Python syntax 均 PASS，脚本静态无远端调用关键词。
- `compare-protected.py` 仅在 `materials-01/virtual/{positive,negative}` 隔离副本运行：正例父 exit 0；只改保护快照 `webEnv.sha256` 的负例父 exit 1，断言拒绝变化。未执行生产 after 快照、wrapper、SSH、remote caller 或任何网络/生产动作。
- 结果仍为 `MATERIALS_PASS_WAITING_CI`；没有本地生产 after 数据，因此不宣称生产后验或 ready/deploy。

### XYY-20261106-02 — 首页案例 QA R2 独立 loopback 复验

- 以最终 `terra/qa-r2/source-freeze.json` 为准，三份 QA 源 SHA 独立核对并逐字节复制到自有 runner：`production-home-cases.mjs` `7cda741165fcad5919fa18c8572c0a5fa78247fae4e181bbc28f6fed672b858f`、`self-test-home-cases.mjs` `1e10494528d78f34503704c8dd6ff5c75eaf825fd5a35f554f52fbb90e8503f4`、`local-production-home-cases.mjs` `8da43fca59a3e41f5bf261c8e75cec4f0c585ebfa18f73e8ae611e30450472fd`。复用的 `policy.mjs`、`transport.mjs`、`browser-guard.mjs` 与既有 `reused-tool-sha256.txt` 完全一致。
- 独立语法/自测命令：`node --check` 三脚本均 exit 0；`node self-test-home-cases.mjs` exit 0，`PASS_LOCAL_MOCK_SELF_TEST`、5 binding guards/6 layout assertions、0 real network；缺少运行开关的 production 入口拒绝 exit 1。原始日志和命令结果见 `output/release/xyy-20261106-02/luna/qa-r2-validation/syntax-selftest.{stdout,stderr}.log` 及 `syntax-selftest-summary.txt`。
- 独立 loopback 主流程命令 `node output/release/xyy-20261106-02/luna/qa-r2-validation/runner/local-production-home-cases.mjs` 父 exit 0；本轮 PID 目录 `runner/local-loopback-596588/`，结果 `AUTOMATED_PASS_PENDING_VISUAL_REVIEW`，8 个 JS 页面（中英文 × 390/800/1025/1440）+ 2 个 no-JS，357 个 GET，0 denied/request error/request failure/page error/failure。真实名称 DOM Range、卡片边界、移动摘要隐藏/名称类别 CTA、800 三行/1025/1440 四行密度、桌面 hover/Tab、390 hover/Tab/modal image decode/Escape URL/focus/scroll、六卡横滑、no-JS `/cases/` 与 `/en/cases/` 前缀均由主流程断言并通过；version/health before/after 均稳定为 app `9bec478ffe97bcc66041b29744197f3399403e0b` / release `20261106T075347Z-9bec478` / production / health ok。
- loopback 边界由当前源码交叉检查：CMS/app 均绑定 `127.0.0.1:4508/4507`，fetch 使用 `redirect:'error'`、`x-forwarded-proto: https`，浏览器 route 只接受固定公开 origin，外部 production transport 未启用；运行后 4507/4508 均无监听。请求账本中的 `peerIp=127.0.0.1` 是 loopback transport 在本地 fetch 完成后写入的字段，未单独冒称底层 socket 证明；强边界证据是源码 guard、完整请求结果及进程/端口收尾。
- 四张独立目视截图已检查：`runner/local-loopback-596588/{zh-390-real.png,en-390-real.png,zh-1025-real.png,en-1440-real.png}`；截图 hash/几何与逐页结果见 `qa-r2-ledger.json`。本轮只写 `luna/qa-r2-validation/`，未执行真实 production transport、wrapper、SSH、CMS/DB、部署或外部请求。
- R1 原入口字节按 source-freeze 标记为 unavailable，未重造或冒称归档；旧失败结果保留且不计本轮 PASS。早期 `542508` 仅能证明消费旧 `07853b5` 身份，且其 `peerIp` 为测试结构字段、没有 response URL/socket 目标，不据此断言早期是否外联；当前最终 run 使用严格 `redirect:error`，结论仅限本轮 loopback。
- 结构化独立结果：`output/release/xyy-20261106-02/luna/qa-r2-validation/qa-r2-ledger.json`，状态 `PASS_LOCAL_QA_R2`。这不是生产可用/已部署结论，仍需 Nova 复审及 Sol 最终验收。
- 同 Task CI `42183721076` 的发布门禁另有性能预算失败（字体预算超限；其余已知阶段结果由 Sol 记录），本 QA 结果不覆盖、不抵消该失败，不能据此宣称应用可发布。

### XYY-20261106-02 — CI 字体预算 R2 独立验证准备（等待 Terra 两源冻结）

- 已只读审阅 Terra `ci-font-r1/diagnose-fonts-r1.mjs` 与 `local-font-diagnostic.json`：中文桌面首页实际字体 `161156B`，合同预算 `150000B`；额外 regular slice `fd7730055b91aed0d790bdc9a0d76bda.woff2` 为 `20776B`，about/en-about 为 `77908B/94504B`，页面无横溢。预期只允许 `gallery-detail.css`/`responsive.css` 按实际 line-height 使用 4/3 行 `max-height`，不改变150KB阈值或原断言，其他两份案例源保持。
- 当前四份保护基线已记录：`gallery-detail.css` `64d4151fa28dab68ea3cbfff4d692458ea35efb56a25531dec4e17748b1319aa`、`responsive.css` `3be94b9534199aad6451a7b596ed176eecf3ef4ef163df4e46580ed8f716b1c2`、`HomeCases.astro` `04d5cf630976b48ff00914c58cc70ae6721e2386d6ed7635a91e24cf11039c34`、`gallery-panel.css` `de26e0b7c03d37212085cff729c800f0d4f4120343dbb6c766661c95fe88110f`。等待 Sol 确认 Terra 最终两源 freeze/hash 后再执行，不提前验证实验版本。
- 已准备隔离命令与端口计划于 `output/release/xyy-20261106-02/luna/font-r2/README.md`、`preparation-summary.json`：完整 loopback/dummy-CMS `npm run verify`、`format:check`、仅 desktop/mobile 的 `performance-page-budget.spec.ts` + `home-cases-pointer-scroll.spec.ts` + `home-product.spec.ts`，以及后续 cold-context 实际字体/line-height/max-height/Range/截图探针。使用 Playwright 4539，避开 Terra 4511/4512/4513。
- 本阶段 `executed:false`：未运行 verify、E2E、font probe，未启动/停止 Terra 诊断端口，未访问真实外部 origin/CMS/DB，未改实现或既有测试。

### XYY-20261106-02 — CI 字体预算 R2 独立验证（最终两 CSS freeze）

- 以 Terra 最终 freeze 核对四个展示源，并在完整复跑后再次核对得到相同 SHA：`HomeCases.astro` `04d5cf630976b48ff00914c58cc70ae6721e2386d6ed7635a91e24cf11039c34`、`gallery-detail.css` `f6819a30f6954791efa4e8b291008a78e6ba9fd23fe54669b62efe3c102f7a00`、`gallery-panel.css` `de26e0b7c03d37212085cff729c800f0d4f4120343dbb6c766661c95fe88110f`、`responsive.css` `db13cab21df448703f7e2222607cccd7750c4ed252029049f4b9f9c39c3f9c60`；after 证据 `font-r2/source-hashes-after-taskset.txt`，freeze 对照见 `source-hashes-after-verify.txt`。Luna 未修改应用代码或既有测试。
- 首次完整 `npm run verify` 在高负载下父 exit 1、218219ms：4 个单测因各自 5000ms 超时（非业务断言不一致），187 文件中 183 通过、1385 中 1381 通过；完整失败原始 stdout/stderr 保留于 `font-r2/verify.stdout.log`、`verify.stderr.log`。按 Sol 要求同一 loopback/dummy-CMS 环境以 `taskset -c 0,1` 复跑完整命令，父 exit 0、204598ms：187/187 文件、1385/1385 单测通过，类型/ESLint/维护性/资产/cache/capacity/字体准备与 Astro build 均到 `Complete!`；`verify-taskset.stdout.log`、`verify-taskset.stderr.log`、`verify-taskset-summary.json` 为本次证据。stderr 中真实 `Terminated` 行保留；父进程 exit 0 且构建完成，不将该行推断为业务失败。
- 相关桌面/移动回归一次串行运行父 exit 0、126046ms，22/22 通过：`performance-page-budget.spec.ts`、`home-cases-pointer-scroll.spec.ts`、`home-product.spec.ts`，覆盖现有桌面/移动字体预算及案例横滑/产品案例交互；证据 `font-r2/targeted-e2e.{stdout,stderr}.log`、`targeted-e2e-summary.json`。此前 CI `42183721076` 的真实 161156B 超预算失败仍保留，本地结果不覆盖 CI 终态。
- 独立 cold loopback 字体探针父 exit 0、8616ms，6 路由（中英文 × 390/800/1440）及截图全部完成，`result.json` 具备实际 DOM Range/卡片边界/横溢/移动隐藏/摘要高度断言：390px 字体请求 0 且摘要 `display:none`；800px 字体 `140380B`、摘要 `55.28125px <= 3×18.432px`；1440px 字体 `140380B`、摘要 `73.71875px <= 4×18.432px`，均无横溢、六卡名称 Range 在卡内。桌面预算 `140380B <= 150000B`，未改变原阈值。证据 `font-r2/probe-output/result.json`、`probe-r3-summary.json`；截图为 `probe-output/{zh,en}-{390,800,1440}.png`。探针只使用 `127.0.0.1:4539`、dummy CMS、`redirect:error`/外部代理阻断，不访问生产。
- 本轮范围结论：`PASS_LOCAL_FONT_R2`（完整 verify 受限 CPU 复跑、相关 E2E、冷页面字体/摘要几何均通过）；format:check 由 Sol 当前同一阶段独立运行，待其摘要为最终格式门禁依据。真实 CI `42183721076` 仍因性能字体预算失败，formal/finalbuild/LHCI 未执行；因此不得把本地 PASS 写成 CI/release/deploy ready。未运行 QA R3、生产入口、wrapper、SSH、CMS/DB 或任何外部写入。

### XYY-20261106-02 — QA R3 c1a5492 独立 loopback 复验：冻结工具兼容性 FAIL

- 独立复制 Terra R3 三源与安全模块，冻结 production/self-test/security hash 均逐项一致；local harness 只替换新 clean build 的 `appRoot=/home/yj/data/xyy-build-20261106-02-r2` 与 `sol/r2/release-manifest.json` 两个绑定常量，完整 unified diff 见 `output/release/xyy-20261106-02/luna/qa-r3-validation/local-harness-two-constant.diff`。未修改原工具、应用或既有测试。
- `node runner/local-production-home-cases.mjs` 父 exit 1、8157ms；准确 c1a5492/release `20261106T085913Z-c1a5492` 的 `/version` 与 `/healthz` before 已通过，zh/en 390 两页通过，至 zh-800 停止。真实失败为冻结 `assertClamp()` 强制 `webkitLineClamp === "3"`，而新 CSS 合同允许按实际高度裁切，应用实际 `webkitLineClamp=none`；应改为断言摘要高度 ≤ 3×lineHeight（桌面 ≤4×），不是应用实现失败。详见 `qa-r3-validation/R3-REPORT.md` 与 `runner/local-loopback-788830/result.json`。部分截图保留。
- 独立 `node identity-probe.mjs` 父 exit 0：4547 loopback 上 before/after version-health 完全稳定，app SHA `c1a5492920cbb8fb0578f4d9be8aaa2b36320517`、release `20261106T085913Z-c1a5492`、production、health `ok`、CMS/contact 依赖均 `ok`，无外部请求。`node negative-cases.mjs` 父 exit 0：4 个身份漂移负例均拒绝；浏览器坏图 error/decode rejection/naturalWidth=0 负例通过，原工具 modal error-rejection hook 静态存在。两者完整命令与父 exit 见对应 `*-summary.json`。
- 当前结果是 `FAIL_QA_TOOL_COMPATIBILITY_PENDING_R4`，不得把主编排称 PASS，也不据此定性应用缺陷。Terra 需按 Sol 调度更新临时工具的实际高度断言及有界 decode 等待；R4 新 freeze 后由 Luna 重新独验。全程未访问生产、wrapper、SSH、CMS/DB 或外网；4507/4508/4547 均为本地自有端口并已关闭。

### XYY-20261106-02 — R3 记录更正

- 上一节 R3 失败记录使用了 `qa-r3-validation` 中误复制的 R2 源（`7cda...` / `1e104...`），并非 R3 freeze 的 `4b830...` / `835792...`；因此其“R3 工具兼容性 FAIL”结论已撤回，原始运行与文件仅作审计保留，不得作为 R3 或应用失败证据。R3 freeze 未在该次错误副本上完成独立验证。

### XYY-20261106-02 — QA R4 c1a5492 独立 loopback PASS

- 从 `luna/production-home-cases/` 按 R4 freeze 逐字节复制真正 R4 主脚本、自测和三个安全模块至 `luna/qa-r4-validation/runner/`：主 `69853ab1d5e92ca1c1cca10690d8c79f042e7bb6aff5ea07746246e374fff0bd`、自测 `dd6eb6ce509a9552d77296c15195e0eef7e4ab0f61c66d1fa0dbeb2b87008798`、policy `71678e...`、transport `4bcd0a...`、browser-guard `f5ce47...`；local harness 保持 `8da43f...` 仅作两常量替换，diff 已保存。最终 hash 见 `qa-r4-validation/source-hashes-after-patch.txt`。
- R4 syntax/self-test 父 exit 0、1917ms：6 个 Node syntax 检查通过；`PASS_LOCAL_MOCK_SELF_TEST`，含身份负例、Node/browser decode rejection、incomplete image rejection、decode 永不 resolve 的 20ms 超时负例；无运行开关入口按预期 exit 1。完整日志 `qa-r4-validation/syntax-selftest.*`。
- 新 c1a5492 clean build 的完整 loopback 主流程父 exit 0、38618ms：8 个 JS 页面（中英文 × 390/800/1025/1440）+ 2 个 no-JS，351 个 GET，0 denied/request error/request failure/page error/failure；before/after version-health identity 完全稳定，c1a5492/release `20261106T085913Z-c1a5492`、production、health/CMS/contact 均 `ok`。实际摘要高度：390 为隐藏；800 为 `55.28125 <= 3×18.432`；1025/1440 为 `73.71875 <= 4×18.432`。六卡真实名称 Range、横滑可达、移动 hover/focus 隐藏约束、桌面 hover/Tab、弹窗 decode/Escape/URL/focus/scroll、no-JS 链接均由主流程断言通过。
- 结果与截图：`qa-r4-validation/runner/local-loopback-790491/result.json`、`{zh,en}-{390,800,1025,1440}-real.png`、`{zh,en}-390-nojs.png`。本轮仅 loopback 4507/4508，代理/redirect guard 保持，未访问生产、wrapper、SSH、CMS/DB 或外网。结论 `PASS_LOCAL_QA_R4`，仍不等于生产已部署或 CI 完成。

### XYY-20261106-02 — 精确 c1a5492 生产材料 R2 独立复核

- 以 `sol/r2/production-execution-freeze.json` 的 32 项新 freeze 为准，`materials-audit.py` 最终父 exit 0：c1a5492/tree8157ddb/release20261106T085913Z-c1a5492、包 `390335997` bytes / SHA `61b90b...f6d6a`、inventory 1124 条 / SHA `782d7e...8564`，全部冻结文件 size/SHA、manifest/archive/source-proof/preflight/binding/wrapper/tool/capacity/port/current-previous 交叉绑定通过。归档精确为1124 `app/`条目+2 metadata，逐条 size/SHA 与 inventory 对应；无 `.env`、node_modules、绝对或 `..` 路径。四展示源码 hash 也通过。结果 `materials-audit-r2-pass.json`、命令/父 exit `materials-audit-r2-pass.summary.json`。
- 独立 Git 源审计：`/home/yj/data/xyy-build-20261106-02-r2` HEAD `c1a5492920cbb8fb0578f4d9be8aaa2b36320517`、tree `8157ddb727109d81d65906f112645ca2f526ad48`、status clean、`git ls-tree` 1928 paths，证据 `git-source-audit.json`。
- 使用新 package binding/preflight/wrapper 精确重新生成 caller 到 `regenerated-callers-final/`，命令父 exit 0；7 caller 文件逐字节一致，`release02-caller-plan.json` 仅本地输出/绑定目录差异，归一化后完全一致，证据 `caller-regeneration-compare.json`。`stream-upload.py --dry-run` 父 exit 0、`executed:false`，证据 `dry-run-r2.*`；未执行 wrapper/SSH/远端 caller/上传。
- 新 postchecks 绑定静审及隔离正负快照父 exit 0：仅预期绑定差异、bash/python syntax 通过、正例 exit0、保护字段变更负例 exit1，证据 `postchecks-audit.json` / `postchecks-audit-summary.json` / `virtual/`。材料状态严格为 `PASS_MATERIALS_WAITING_CI`，CI `42191519585` 尚未完成，不能称 ready/deploy。
- R1 材料审计原始 stdout/JSON 曾在未归档前被修正版覆盖，未伪造恢复；`materials-r2/r1/README.md` 记录缺失和三个首轮误报的精确原因。修正版保留严格 archive allowlist 与 caller 安全约束，未放宽规则。全程 `remoteActions: 0`，无生产、CMS/DB、SSH 或外部网络动作。

### XYY-20261106-02 — 精确 CI R2 独立审计准备

- 当前只读准备绑定准确 GitHub run `42191519585`、job `127804443151`、push/main attempt 1、app SHA `c1a5492920cbb8fb0578f4d9be8aaa2b36320517`；旧失败 run `42183721076` 明确排除，不混入任何结果。
- 复用前轮完整 CI/LHCI 审计方法到 `output/release/xyy-20261106-02/luna/ci-r2/audit-method-reference.md`，README 明确终态后需核对完整 `verify:release`、1385 单测基线、全 E2E、formal 6 项、final build、capacity，以及本 run 产生的两 LHCI artifact/48 报告和原始 skip/warning 分类。尚未独立高频 poll、下载日志或制品，当前不能写 CI PASS。
- 本阶段无 workflow rerun/cancel、代码/阈值修改、wrapper/SSH/upload/deploy、CMS/DB 或外部写入；等待 Sol 通知终态后再执行一次性精确审计。

### XYY-20261106-02 — About hero restore-width CI attempt1 独立复现（FAIL）

- 按 Sol 派发，仅运行未修改的 `tests/e2e/about-hero-reveal.spec.ts` Chromium 单规格重复3次：`PLAYWRIGHT_PORT=4559 PLAYWRIGHT_ARTIFACTS_DIR=output/release/xyy-20261106-02/luna/ci-about-r1/playwright CI=1 npx playwright test tests/e2e/about-hero-reveal.spec.ts --project=chromium --workers=1 --repeat-each=3 --reporter=line`。父 exit `1`、耗时 `131159ms`；结果 `1 failed / 2 passed`。
- 本地失败真实落在原断言 `about-hero-reveal.spec.ts:183`，Expected `<=1`、Actual `2.03125`；失败 trace 从首个源码顺序矩阵项 `/about`（1440px）开始，后两次重复完成。CI attempt1 原始失败 `2.5625px>1px` 保留，未被本地结果覆盖，不能称 CI 通过。
- 证据根 `output/release/xyy-20261106-02/luna/ci-about-r1/`：`REPORT.md`、`repro-summary.json`、完整 `repro.stdout.log`/`repro.stderr.log`、Playwright `error-context.md`/`trace.zip`/failure screenshot 及中英文 1440/768/390/360 截图。直接日志保留 Directus loopback fallback；本次仅 `127.0.0.1:4559`、dummy CMS，未访问生产/CMS/DB/SSH/外网。
- 本次运行输入字节保持：`tests/e2e/about-hero-reveal.spec.ts` SHA `bb86c1e921790fd2d508383823b242c652a82cfc71b9a5afae05234e986c367a`、`playwright.config.ts` SHA `60e73a001bc1a8de535cd67869afb07562426ac4e89064993f955390263e1d87`、`src/pages/about.astro` SHA `aeb1657fbd2734da5e5d306fb8ed6ba23ea46ffd09078a42f2dbcfe5d2c0ddf0`；复现时未改断言、阈值、等待或应用实现。复现结束后 Terra 按 Sol 新授权提交恢复等待候选，当前 spec SHA 为 `d5ade71bfd4e7820cbcaa0cfc19e2f791422c9896120e0a9f682e39bc73037c0`，该候选尚未由 Luna 复测；app/config 保持不变。局限与单测试内矩阵首失败短路见 `ci-about-r1/REPORT.md`。

### XYY-20261106-02 — About hero restore-width 候选 R2 独立门禁

- 完整 `taskset -c 0,1 npm run verify` 在自有 4561 loopback/dummy CMS 环境父 exit `0`、`201567ms`：187/187 测试文件、1385/1385 Vitest、类型/lint/assets/cache/capacity 与 Astro build 均完成；完整 stdout/stderr 与 `verify-summary.json` 在 `output/release/xyy-20261106-02/luna/ci-about-r2/`。格式检查父 exit `0`、`19629ms`。
- 候选 spec SHA `d5ade71bfd4e7820cbcaa0cfc19e2f791422c9896120e0a9f682e39bc73037c0`，正确 dummy 变量 `DIRECTUS_CONTENT_TOKEN`/`DIRECTUS_CONTACT_TOKEN`，原 Chromium 矩阵 `--repeat-each=3 --workers=1` 父 exit `0`、`177232ms`、3/3 PASS。中文/英文 × 1440/768/390/360 的恢复宽度、radius、视频源、介绍布局和无横溢断言全部完成；证据 `ci-about-r2/spec-summary.json`、完整日志与截图。
- 完整 verify 的摘要显式传入了旧变量名 `DUMMY_CMS_TOKEN`/`DIRECTUS_TOKEN`，但 PUBLIC/Directus URL 均明确为 loopback；未读/输出 `.env`，不重跑已通过的完整 verify。定向 spec 与负例改用当前正确 dummy 变量，Directus fallback 日志保留。
- 自有 config 的永久宽度负例父 exit `1`，1 test 被正确发现并因固定 `+4px` 合成测量残差收到 `4`、Expected `<=1` 而失败；它验证断言敏感性，不冒称真实 DOM 被改宽。证据 `negative-r2-summary.json`、`negative-r2.stdout.log`/stderr、trace/screenshot；此前 evidence-dir `No tests found` 的 `negative-summary.json` 原样保留，未覆盖。
- 四首页案例源与 About/config hash 未漂移：HomeCases `04d5cf63...1039c34`、gallery-detail `f6819a30...f7a00`、gallery-panel `de26e0b7...81110f`、responsive `db13cab2...3f9c60`、About spec `d5ade71b...73037c0`、Playwright config `60e73a00...1d87`、about page `aeb1657f...ddf0`。Terra 的 spec 候选和本日志是相关脏路径，Luna 未改应用实现、正式 config、正式断言或门槛。
- 结果 `PASS_LOCAL_WITH_CI_PENDING`：原 R1 本地 1/3 FAIL 与 CI attempt1 `2.5625px>1px` 保留在 `ci-about-r1/`；attempt2 已取消，候选新 push 的精确 CI 尚未取得，不能宣称 CI/release/deploy ready。全程仅 loopback 4561、无生产/CMS DB/SSH/外网写入。

### XYY-20261106-02 — 新候选 materials-r3 审计准备

- 只读绑定新候选 `b7f51581c18e540ca4b87e6efcb57590e46a5092` / tree `8b673e937a1a6c8dbc2419e3f709e86412272f16`，source `/home/yj/data/xyy-build-20261106-02-r3`、release `20261106T100059Z-b7f5158`、manifest `sol/r3/release-manifest.json`，精确 CI `42199281507`（job 待提供）。源 root HEAD/tree 一致且 `git status --short` 为空。
- 复用已成功 materials-r2 的独立 Git/source、32-file freeze、archive/inventory、caller regenerate/byte compare、dry-run `executed:false`、postcheck 正负虚拟快照方法；R2 audit scripts/hash 已在 `materials-r3/PREPARED.md` 记录。未复制/改写旧材料，未执行任何 caller、wrapper、SSH、上传、CMS/DB 或远端动作。
- 等 Sol 提供最终 R3 32-file freeze 后才绑定 archive bytes/SHA、inventory/installer/expected-current 参数并执行新目录审计；当前状态 `PREPARED_WAITING_FOR_32_FILE_FREEZE`，不混用 R2 失败或 PASS，也不宣称材料/CI/部署 ready。证据 `output/release/xyy-20261106-02/luna/materials-r3/PREPARED.md`。

### XYY-20261106-02 — CI local-dev-port R4 独立验证

- Terra 候选仅改 `tests/unit/local-dev-port.test.ts` 夹具：两场景使用 `listen(0)` 获取自有端口，occupied/free 原三断言保持，finally 关闭自有 listener。候选 SHA 测前后均为 `88c389ad860e5a7a993373adcab7ef4ad152d09374b56c1defc2612461359e51`；四首页源、About spec、config 与 about page hash 均未漂移。
- 定向 Vitest 修正命令父 exit `0`、2244ms，1文件/3测试全通过；首次误传不支持的 `--minWorkers` 的 CLI exit1 原始日志另保留，不计测试结果。4个独立 Vitest 进程并发重复，均父 exit0、各3/3通过，总2499ms，stderr均空，无固定45138冲突。
- 证据-only fixture 触发断言失败后由 finally 关闭 listener，再绑定同一端口成功：`assertionFailureObserved:true, portReused:true`、父 exit0；旧错误探针版本原样保留，不计结论。
- 正确 distinct dummy `DIRECTUS_CONTENT_TOKEN=ci-content-r4` / `DIRECTUS_CONTACT_TOKEN=ci-contact-r4`、Directus `127.0.0.1:1`、本地 4571 环境下 `taskset -c 0,1 npm run verify` 父 exit0、214301ms：187/187文件、1385/1385单测、审计/type/lint/维护性/assets/cache/capacity及构建 Complete。`npm run format:check` 父 exit0、22606ms。原 CI b7 固定45138 EADDRINUSE 日志及 SHA `6b204f47437e0a1c247c0a27c406fd121241d1d68a23963c4943cda9cb5e7588` 保留。
- 结果 `PASS_LOCAL_VERIFY_PENDING_CI`，完整报告及原始 stdout/stderr、父摘要、并发日志、释放 fixture 均在 `output/release/xyy-20261106-02/luna/ci-port-r4/REPORT.md`。stderr 中单行 `Terminated` 与 Directus fallback 原样保留；4571/45138 无残留监听，未访问生产/CMS DB/SSH、未提交/推送/部署。

### XYY-20261106-02 — R4 生产材料独立复核（PASS_MATERIALS_WAITING_CI）

- 精确绑定 app `cc4e730dba81b0c8ae51d96cdf39f4e1676db755` / tree `dd3f05e98b52ed00ea15770481f34084b57c62e5` / release `20261106T113428Z-cc4e730`，source `/home/yj/data/xyy-build-20261106-02-r4`；freeze `e8df5d66044e4bd62d88ed84c189e6500ae5d96c88ef24bb5596c660858cee38` 的32文件全部逐项 size/SHA 通过。Git HEAD/tree/status/`ls-tree` 独验父 exit0、152ms，clean、1928 paths。
- 独立 materials audit 父 exit0、4468ms：18 checks PASS，archive `390335925` bytes / SHA `36464de9...06b3bc`、inventory 1124 SHA `40356ec4...5d8b4e`，精确 `1124 app + 2 metadata`、path safety/no env/node_modules、四应用源、preflight、dry-run、caller safety/binding 均通过，`remoteActions:0`。
- 复用 R2 最终 generator 仅重绑定 R4 输入，重新生成7 caller后逐字节全等；plan 仅 `/command/5` 与 generator binding 本地输出路径差异。生成父 exit0；`stream-upload.py --dry-run` 父 exit0、478ms、`executed:false`，未使用 `--execute`。
- postchecks 首轮父 exit0、435ms、16 checks PASS，但 limitations 首句继承过时模板措辞；原输出保留。复制脚本仅修正该文案和独立输出路径后重跑 `postchecks-audit-r2.py` 父 exit0、387ms、16 checks PASS，明确 R4 sourcePaths 是本 Task02 `sol/r2` 文件；正例 exit0/负例 exit1、无 remoteActions。
- 证据根 `output/release/xyy-20261106-02/luna/materials-r4/MATERIALS-R4-REPORT.md`；状态严格 `PASS_MATERIALS_WAITING_CI`，CI `42211180017` / job `127869908748` 仍未作为通过，未执行 wrapper/SSH/upload/生产 caller/CMS/DB/部署。

### XYY-20261106-02 — 精确 CI R4 审计准备（等待 Sol 通知终态）

- 只读准备已绑定准确候选 `cc4e730dba81b0c8ae51d96cdf39f4e1676db755`、GitHub `push/main`、run `42211180017`、attempt 1、job `127869908748`；证据目录为 `output/release/xyy-20261106-02/luna/ci-r4/`。
- Sol 正独占监视该次 `npm run verify:release`；Luna 本阶段未轮询、重跑、取消、下载或混入旧结果。`42199281507`、`42191519585`、`42183721076` 等旧候选均明确排除。
- `ci-r4/README.md` 固定终态审计清单：实际 run/head/event/ref/attempt/job/completion/conclusion、verify:release 各阶段与真实 1385 单测/E2E skip-pass-fail、formal 6、final build/capacity、当前两个 LHCI artifact 的 48 报告及摘要/警告核验。旧 642 pass/22 skip 基线只作对照，不可代替当前证据；完整结果到达前不写 CI PASS。
- 已记录复用方法与旧基线文件 SHA；本阶段未改应用、测试、CI 门槛或发布工具，未执行 wrapper/SSH/upload/deploy/CMS/DB。

### XYY-20261106-02 — 精确 CI R4 独立审计（PASS_EXACT_CI_AUDIT）

- 精确 GitHub run 42211180017 / attempt1 / job 127869908748 已 completed/success，head cc4e730dba81b0c8ae51d96cdf39f4e1676db755、push/main 严格匹配；job 时间 2026-11-06T11:33:52Z–12:16:28Z。当前完整日志 490,829 bytes，SHA 1767c4bf375291b705d4f4e8bf7472eb2aad26ef5e4e07d699c9d095b2dd5a7d，保存于 luna/ci-r4/job-full.log。
- 当前 npm run verify:release 实际完成：format/identity/dependency 与 production dependency audit 通过；866 typecheck files 为0 errors/0 warnings/6 hints；lint、1033文件 maintainability、assets/cache、187/187 unit files 与1385/1385 tests、主 build、capacity 均通过。完整 E2E 为642 PASS/22 SKIP/0 FAIL，22项实际skip身份保存并与旧基线归一化 diff exit0；formal contract 6/6、formal后最终build与capacity均通过。
- 两个本次 run 的 LHCI artifact 均由当前 artifact ID 下载并复核：desktop 13501841171 9,610,473B/SHA 7f39005c...e3098fb4，mobile 13500938058 7,651,772B/SHA d707865f...1224dd；各含24 JSON+24 HTML+manifest+summary，合计48报告，8 routes×3 samples，median重算无差异。独立 checker 32/32 checks、父 exit0；详细证据 luna/ci-r4/REPORT.md、artifact-audit.json。
- 当前日志实际保留18个非阻断 Lighthouse warnings（SEO16、best-practices2）、6 type hints、Node20 action deprecation及既有 Node punycode/url.parse deprecation；未将 warning 冒称失败或达标。CI显式使用 loopback Directus/public URL 与 ENABLE_DOMAIN_REDIRECTS=false，不作“全网络零访问”断言。
- 结果仅为 PASS_EXACT_CI_AUDIT，不是生产部署/生产验收；Luna未执行 wrapper、SSH、upload、CMS/DB写入或部署。旧失败/cancelled runs不混入，仍由 Nova/Sol 进行后续发布决策。

### XYY-20261106-02 — 部署后首页案例生产只读 QA R4（PASS_AUTOMATED_PENDING_VISUAL_REVIEW）

- 先核对 sol/r4/qa-production-binding.json：origin https://56xyy.com、固定 8.138.148.179、app cc4e730dba81b0c8ae51d96cdf39f4e1676db755、release 20261106T113428Z-cc4e730，binding SHA bfcf5ad72782dd2ca790027b5ab2dca1a829f27a0322fb9e0d477bd97ed367f6。六个冻结 QA 工具 hash 全部匹配，未改工具、断言或生产文件。
- 按合同以 env -u QA_RUN_LOCAL_LOOPBACK -u QA_LOCAL_ORIGIN QA_RUN_PRODUCTION=1 node ... --run-production ... production-r4 执行原入口，父 exit0、38,906ms，stderr 0 bytes。结果 AUTOMATED_PASS_PENDING_VISUAL_REVIEW，证据 luna/production-home-cases/production-r4/result.json、stdout/stderr 与 luna/production-r4-report.md。
- 自动覆盖中英文 × 390/800/1025/1440 的8个 JS场景与中英文390的2个 no-JS场景；六卡全部可横向到达，真实中英文名称 DOM Range 在卡内，390摘要隐藏且名称/类别/CTA保留，800摘要 55.28125 <= 3×18.432，1025/1440摘要 73.71875 <= 4×18.432。hover、keyboard focus-visible、modal decode/Escape、URL/focus/scroll restore、no-JS链接前缀均通过。
- 真实请求账本：387次、全部GET/200，peer IP全为 8.138.148.179、origin全为 56xyy.com；analytics/recorder仅16次本地stub；denied/requestErrors/requestFailures/pageErrors/failures均0。before/after version-health身份稳定且匹配部署SHA/release，CMS/contact依赖均ok。
- 生成10张场景截图（8 real + 2 no-JS）；Sol负责单独目视复核，故本记录不把自动化结果升级为最终 PASS_PRODUCTION_ACCEPTANCE。全程未写CMS/DB、提交表单、SSH、wrapper或执行其他生产变更。


### XYY-20261107-02 — 案例页动效修改前基线

- 已在隔离预览 http://127.0.0.1:4321（identityVerified=true，pid14969，loopback CMS回退）采集中英文案例与首页×390/768/1024/1440，32张截图及交互trace；新动画尚未实施。外域请求本地空响应，未操作生产。
- 案例卡片hover、品牌展开、FAQ键盘操作有trace；无pageerror，各场景overflow记录见 baseline/measurements.json。两案例路由×390/1440×3次性能前测已保存 performance.json，dev环境有热缓存波动与既有CLS，不代表公网性能。
- 证据 output/playwright/xyy-20261107-02/baseline/。CLI脚本console输出未回传，使用trace中的实际evaluate返回提取测量；未伪造丢失值。待实施后独立复验。


### XYY-20261107-02 / 02-01 — 案例列表独立后验

- PASS_LOCAL_FUNCTIONAL_WITH_PERFORMANCE_LIMITATIONS：案例中英文×4宽度及首页两语言×390/1440，共12场景无横溢/pageerror；实际opacity曲线4场景、播放中清理8场景、降级8场景、按需加载/失败4场景通过。既有cases-overview/home-motion-loading定向8/8 PASS（54.6秒）。
- 记录本地功能通过，性能不冒称全达标：同context英文1440 LCP180→360ms超排查线；fresh诊断160ms但context不同。重复QA observer造成CLS翻倍的原无效测量保留，fresh单observer CLS与基线完全一致；81–102ms偶发长任务与dev噪声限制保留。
- 仅output测试工具/证据及本日志；无应用/生产改动。完整报告 output/playwright/xyy-20261107-02/luna-report.md；准确最终行为数据见post/*-final.json。Sol最终视觉验收及Nova Review待执行。


### XYY-20261107-02 / 02-02 — 案例详情修改前基线

- 本地fresh context/单observer采集UR中英文×390/768/1024/1440，romi-studio中英文×390/1440，共12场景全部200、无横溢/pageerror，24截图及trace。主/次样本正文长度中文113/96，英文307/272字符；CTA键盘进入对应联系页case参数与contact-form，再返回概况可见。
- 两语言非法slug404，空正文/数字为明确DOM模拟，标题和CTA可用；不冒称真实CMS空内容测试。主样本双语×390/1440×3性能前测保存detail/baseline/result.json。基线完成已通知Sol，未修改应用；等待实现后独立验证。


### XYY-20261107-02 / 02-02 — 案例详情独立后验

- PASS_LOCAL_FUNCTIONAL_WITH_PERFORMANCE_LIMITATIONS。详情12场景全200、无overflow/pageerror，正文/运营数字/CTA与baseline逐值一致；8降级模式确认CTA真实淡入而hero/正文/数字保持opacity1。列表提取后双语曲线及8播放中清理回归通过；既有详情/列表定向5/5 PASS（54.8秒）。
- 同trace12采样zh390 LCP648→724ms(+11.7%)保留为排查限制，其余中位下降；CLS处于原基线范围，存在偶发53/92ms长任务。trace-off首轮仅诊断，未冒充同条件改善。初始GSAP请求为0，仍不宣称生产性能达标。
- noJS测试工具rAF等待失败已保留并修工具，未改应用。报告 output/playwright/xyy-20261107-02/detail/luna-report.md；Sol/Nova验收待执行。


### XYY-20261107-02 / 02-03 — 物流数字化基线

- 两语言×390/768/1024/1440共8场景全200、无横溢/pageerror；32张首屏/模块/链路/CTA截图、390两语言代表trace。6能力卡、3步链路、咨询/报道链接属性记录，CTA键盘进入本地联系页再返回可用。
- 性能两语言×390/1440×3，freshcontext单observer且性能阶段无trace，后验将保持相同条件。证据 digital/baseline/result.json；未修改应用，基线已完成待Sol放行实施。


### XYY-20261107-02 / 02-03 — 物流数字化独立后验

- PASS_LOCAL_FUNCTIONAL_WITH_PERFORMANCE_LIMITATIONS。两语言×4宽度8场景全200/无横溢pageerror，内容/6模块/3链路/链接/CTA结果与baseline完全相同；8动画与降级模式通过，中文23/英文20静态目标实际播放，hero/图/链接保持opacity1，结束无残留且不重播。语言切换既有回归1/1 PASS（7.9秒）。
- 相同无trace12采样桌面LCP+6.5%/+16.3%保留，均无长任务。中文1440一条CLS增量经3次source归因：未加载GSAP前hero几何变化0.04513，另有语言条main/header49px移动；不是新opacity播放时移位，首屏波动限制仍保留。
- 完整证据与报告 output/playwright/xyy-20261107-02/digital/luna-report.md；仅QA工具/证据及本日志，无应用改动。待Nova/Sol验收。


### XYY-20261107-02 / 02-04 — 智能寄件零修改验证

- 建议ZERO_CHANGE_ACCEPTED。两语言×4宽度普通场景及两语言390reduce/noJS，共12场景全部200/无横溢/无隐藏检查项/pageerror。每个普通场景实际观测hero媒体/文案、signature、operations外层、detail、FAQ、CTA七组opacity变化；reduce/noJS可读。
- 6流程、3场景、5静态问答完整，4图片加载，CTA真实键盘进入正确联系页；没有新增helper请求。17受保护源码前后SHA一致，未改应用。
- 原4321进程消失导致首次连接拒绝已保留，安全重启后identityVerified=true/pid31992完成验证；非页面故障。报告smart-shipping/luna-report.md，32截图及两代表trace。无性能重复测试或外部操作，待Sol最终验收。


### XYY-20261107-02 / 02-05 — 联系页基线

- 两语言×390/768/1024/1440八场景，32截图和两代表trace；电话/隐私/国际咨询/表单字段、空表校验及焦点已记录，query鞋服云仓来源预选双语核验，12无tracefreshcontext单observer性能样本。所有api/contact有本地stub保护，基线没有有效提交。
- 原Luna子任务服务回收导致首次连接拒绝保留为环境失败；Sol主会话重新启动pid33481 identityVerified=true后完成采集。未修改应用；证据contact/baseline/result.json，待Sol放行实施。


### XYY-20261107-02 / 02-05 — 联系页独立后验

- PASS_LOCAL。双语4宽度8场景与baseline字段/链接/空表校验/focus/query逐值一致，无横溢/pageerror；代表390×650八模式证明离屏地址纯文案实际动画，表单/控件/链接及祖先全程未被淡入，noJS/reduce/失败可读。常见高视口已见文案按策略静态，不强行回闪。
- 四次模拟POST全部context route截获：双语503保留输入再200成功清空；没有后端提交。既有表单关键3/3PASS（15秒）。12同条件无trace性能LCP最大增加1.8%，CLS逐值一致、前后无长任务；仅本地测量。
- 报告contact/luna-report.md；仅QA证据与本日志，无应用/生产改动，待Nova/Sol验收。

### XYY-20261107-02 / 02-06 — 新闻列表基线

- 4321真实空态双语×4视口8场景：200、无横溢/pageerror；分类/研究入口、中文FAQ与CTA可用。12性能采样各freshcontext/单observer/无trace，供同条件后验；本地CMS无文章，不冒充线上内容。
- 经Sol明确批准，loopback环境本地build成功，复用既有SSR fixture，仅内存注入双语各12条发布样本/第二条缺封面。真实SSR双语4视口8场景全200/无横溢pageerror，查看全部10→12卡、分类与阅读链接可用；双语390/1440实际hover为translate 0px -2px、cover scale1.03。初次工具只读transform=none保留，补采独立CSS属性；未改应用。
- 证据news-list/baseline：空态和SSR结果、60截图、4代表trace及12性能；DOM模拟仅辅助原始记录，不作为SSR验收。基线完成，待Sol放行Terra。

### XYY-20261107-02 / 02-06 — 新闻列表独立后验

- PASS_LOCAL_FUNCTIONAL_WITH_PERFORMANCE_LIMITATIONS。空态8+真实SSR有内容8视口全部200/无横溢pageerror，内容/链接/交互前后逐值一致；真实有图/缺图、分类/all10→12/阅读可用，原hover仍translate -2px与scale1.03。
- 空态/SSR双语16动画与降级模式通过，中文8/10、英文4目标实际淡入、无transform或inline残留；hero/卡片/控件/链接保护失败0，初始GSAP0。既有图片与英文响应式2/2PASS（8.4秒），原测试未改。
- 同freshcontext单observer无trace性能12样本LCP中位+2.63%至15.94%（绝对12–48ms）如实保留；CLS未超原范围、后验无长任务，不宣称生产性能达标。SSR FAQ空数据导致一次工具等待超时，原日志保留、只修工具，不改应用/fixture。
- 报告news-list/luna-report.md；共享helper哈希未变，loopback前后build成功。仅QA证据/工具与本日志，待Nova/Sol验收。

### XYY-20261107-02 / 02-07 — 新闻详情基线

- 复用02-06精确post构建，未重复build。原loopback新闻fixture主样本双语/news/qa-long：8节长正文、正文未设尺寸图片、3条related；双语4宽度8场景全部200，无横溢/pageerror，正文/图片/署名/脚本状态、related hover、语言/返回/阅读入口已记录。
- 双语390无图单篇qa-no-related及未知slug404共4分支：中文related区不存在、英文相关标题与空提示保留，返回可用。36截图、2代表trace；性能双语390/1440×3各freshcontext单observer无trace，后验按同构建SSR条件比较。
- 主/单篇fixture均仅loopback内存样本，不修改CMS、应用或fixture源码；图片已加载且既有news-images移除unsized类。证据news-detail/baseline/result.json，基线完成待Sol放行实施。

### XYY-20261107-02 / 02-07 — 新闻详情独立后验

- PASS_LOCAL_FUNCTIONAL_WITH_PERFORMANCE_LIMITATIONS。8主视口与4无图/related空/404分支状态正确，无横溢pageerror；全文HTML/文本/图片/署名/链接/hreflang/旧hover与交互前后逐值一致。两标题分别38个opacity采样，645/661ms清理、transform none；正文与图片/链接/卡片保护链0。
- 8动画降级模式+4guard分支通过：zh无目标与双语404滚动后GSAP0，en空related保留标题在离屏时实际淡入。6受保护源码哈希不变；既有semantic body6/6PASS（14.0秒）。后验当前源码loopback build通过，原应用/测试/fixture源码未改。
- 同freshcontext单observer无trace12采样LCP中位下降1.22%–8.42%，但中文CLS中位升高至既有高值，最大值未超baseline；原有长任务仍在（最大269ms，baseline270）。两次额外来源诊断发现语言条移动、GSAP0，390高值未复现不外推；保留真实性能限制，不刷绿。
- 报告news-detail/luna-report.md；36×2截图、两阶段各2trace、完整原样本与诊断。待Nova/Sol验收。

### XYY-20261107-02 / 02-08 — 白皮书目录基线

- 4321双语真实14期回退内容×4宽度8场景全200、无横溢pageerror；卡片原hover/封面状态、#issues锚点、FAQ/CTA、英文指向中文HTML阅读、所有PDF href/target/rel记录。无斜线目录与senlinqikan均301并保留query；本地14.pdf HEAD200/application/pdf、Range206/%PDF-1.5可读。
- 12性能各freshcontext单observer无trace已完成；复用02-07精确dist与原whitepapers fixture再做双语390成功空数组目录/FAQ：0卡/0FAQ、CTA可用，无隐藏/横溢错误，不用DOM模拟替代CMS契约。
- 42截图、2代表trace，证据whitepapers-directory/baseline。只修改QA工具/证据与本日志；临时fixture关闭，基线完成待Sol放行实施。

### XYY-20261107-02 / 02-08 — 白皮书目录独立后验

- PASS_LOCAL_FUNCTIONAL_WITH_PERFORMANCE_LIMITATIONS。双语4宽度8场景14卡/14封面/全文/链接属性/hover/FAQ/CTA/HTML阅读前后逐值保持；#issues落点差≤1px，两个301保query与本地PDF HEAD200/Range206一致，无横溢pageerror。
- 双语8模式通过，各10纯文案目标真实淡入、transform none、完成清理；hero/统计/卡片/封面/下载阅读链接及祖先保护失败0，noJS/reduce/依赖失败可用。4保护源码哈希不变。
- post当前源码loopback build通过，原fixture双语成功空数组分支前后逐值相同；既有目录/空数组2/2PASS（7.8秒），未改应用/测试/fixture源码。
- 同freshcontext单observer无trace12样本英文1440 LCP416→448ms(+7.69%)；中文CLS逐值相同、英文未超基线范围，后验新观察54/63/101ms单次长任务如实保留，不称纯噪声或生产性能达标。报告whitepapers-directory/luna-report.md，待Nova/Sol验收。

### XYY-20261107-02 / 02-09 — 白皮书详情零修改验证

- 建议ZERO_CHANGE_ACCEPTED，保留快速程序化focus/Enter时序限制。第12期长文4宽度、第1期短文2宽度及12期390noJS/reduce，共8阅读场景200/无横溢隐藏pageerror，正文一致/图片已载；真实404、PDF与图表大图HEAD200/Range206通过。23源码前后SHA完全一致，无补齐script/helper请求或正文opacity变化。
- 全14期均10–18节且table block0，没有真实无目录或HTML横滑表格分支；未伪造数据。第12期真实六行图表以图片及大图入口验证。44截图、1代表trace，报告whitepapers-detail/luna-report.md。
- 原900ms锚点记录存在未到达；有界4s诊断排除图片位移/页尾上限，390快速focus+Enter可能仅更新hash。5代表真实点击均可达，最后真实Tab到末链接并焦点可见后Enter亦可达；原证据全部保留，不宣称所有触发方式通过、不改旧逻辑。
- 仅QA工具/证据与本日志；按零修改合同未做前后性能/build/全站回归。待Sol验收。


### XYY-20261107-02 / 02-10 — 关于页基线

- 本地4321双语四视口40截图/双语1440代表trace，旧视频舞台实际缩放圆角、视频键盘按钮、4 explorer、history/honors/FAQ、图库hover/dialog和焦点返回已记录。intro与stage独立；中文品牌在h1内排除，英文独立品牌可候选。
- 图库保留24一批、等待图片后120ms；冷图原15s完成等待超时证据保留，后来157/157成功无失败，续测未重跑中文矩阵。中文早期结构化汇总因原异常未返回，恢复trace数值且保留截图，不补造丢失布尔值。30s只为有界ready等待。
- 12freshcontext单observer、load+700ms无trace性能基线完成；中文CLS原值0.122362/0.035941保留，性能仅dev比较。源码保护hash、完整边界与原始证据见about/baseline/baseline-summary.md。未改应用/数据/原测试，等实现后验。


### XYY-20261107-02 / 02-10 — 关于页独立后验

- 功能/保护约束PASS_LOCAL，性能尚不能判通过。双语4宽全8数值、40截图/2trace；新8模式15真实opacity曲线，h1/数字长p保持opacity1，禁区0、无溢出/非预期pageerror；31受保护旧文件hash一致。双语原video/explorer/history/honors/FAQ/gallery/focus正常，157图全成功/0失败、24增量/120ms机制不变。原3定向tests通过22.3s。
- 同条件12性能LCP中位+91.7%至+133.9%，post20个52–131ms长任务，CLS完全相同；原始退化保留。仅独立1次诊断LCP556ms、longtask0、首屏GSAP0，不替代原12；资源压力只是线索，未证明原采样原因，不称噪声/性能通过。等Sol/Nova判断。
- 基线中文聚合缺失/原15s冷图库等待失败与截图trace证据边界持续明示；未改应用/原测试/数据，未外部写入。所有QA临时context及专属CLI浏览器已关闭，未动其它进程。报告about/luna-report.md、post/acceptance.json。


### XYY-20261107-02 / 02-10 — 有界同环境 A/B 诊断

- 完成指定12样本（中文390/英文1440各3对，A/B、B/A、A/B），freshcontext单observer、load+700ms无trace/输入。B仅精确about-copy-motion.ts返回空合法module；旧9个模块URL保持、GSAP0、h1/hero可读、pageerror/overflow0。未改应用。
- 中文A/B中位1136/980ms，配对差-624/+72/+328；英文1020/1004ms，配对差+120/-16/+192。B仍832–1064ms与54–162ms长任务，不能把全部退化归因新入口，但4/6 A较慢、样本少且差值不稳定，不能排除部分开销或判原性能通过。
- 原首A356ms后因“同URL只能请求1次”工具断言中止（实际2次），原记录保留；仅修精确URL计数并复用首A续11。首对中间浏览器关闭重开/时间中断是限制，未替换样本或额外采样。原+92–134%和单556ms全保留。专属新session已关闭；报告about/performance-ab/report.md。


### XYY-20261107-02 / 02-10 — 中文390图库最终视觉补证

- 原gallery-intro图为滚入180ms加载过程，390数值30loaded；157/157仅原双语1440完成场景，不以汇总覆盖截图状态。原图保留。
- 单独同390×900补1张gallery-ready.png，拍前157张全部complete/naturalWidth>0且galleryLoaded=true；ready.json记录失败0/overflow false/pageerror0。已目视完整56XYY马赛克无broken-image占位。未重采性能/矩阵，QA专属浏览器已关闭。


### XYY-20261107-02 / 02-11 — 产品总览基线

- BASELINE_READY：双语4宽8场景、52截图/2trace；390真实click、1440真实Enter独立新页01→09，返回08/Footer隐藏正常；候选9/nested rect裁剪与数字卡/视频/links禁区0，16旧源hash保持。原data-reveal无本页消费。
- 12性能先于矩阵完成，freshcontext单observer/load+700ms/no trace/input；LCP中位zh390288/1440412、en390408/1440472ms，CLS及6个50–72ms长任务原值保留。
- 旧保障顶部180ms观察08仍attached，Footer全8场景均已释放；如实保留，不声称顶部已释放、不改旧媒体。应用/数据/原tests零改，专属浏览器已关闭；证据product/baseline/report.md。


### XYY-20261107-02 / 02-11 — 产品总览独立后验

- 新功能/保护AC满足，Review候选而非全部测试/性能PASS。8矩阵、12模式、双语click/Enter36真实曲线，nested首次交集>0、一次播放/opacity清理/数字卡视频links保护正常；16旧源hash同、helper去3处新增与accepted基线逐字等价。8旧消费者双语16真实目标回归全通过，case/news本次精确SSR fixture有实际内容，非404。
- 原tests3PASS/1FAIL：1440数字卡Range四strong顶端超article10px（原容差5px）。只一对准确空新entry A/B，fonts即时loaded及ready后都相同失败，旧源同；保留既有/环境Range结果，不改CSS/原断言、不循环跑绿。
- 同条件12性能LCP变化−11.1/+9.7/+6.9/−12.7%，后longtask0/首屏GSAP0；en1440 CLS0.006151由功能场景source定位旧首屏h1/p/link尺寸位移，LCP+40/+28ms未精确归因，不称性能全过。
- fixture来源env、详情内容选择器、CLS Text-node采集器3项工具错误原证据保留，仅补缺项。fixture/browser已关闭，精确dist及4app hash在product/post/build-manifest.json可复用。报告product/luna-report.md、post/acceptance.json，等待Sol/Nova判断。


## XYY-20261107-02 / 02-12 鞋服页零修改独验

结论建议 ZERO_CHANGE_ACCEPTED。双语四宽与双语 390 reduce/noJS 共 12 场景，288 条旧动画实际曲线；阶段点击/方向键/Home/End/焦点、FAQ、双语 CTA 真点击与返回通过，原 2 项 footwear spec 通过。34 保护文件 hash 不变。证据：`output/playwright/xyy-20261107-02/service-detail-audit/02-12-footwear/luna-report.md` 与 `final-result.json`。原 dev 504、中断与工具语法失败保留；Sol 重启自有 4321 后仅补英文降级两项，模块均 200、无新错误。只覆盖标准 fallback；不宣称成功空/替代 CMS 分支覆盖，不追加性能/build。专属 browser 已关闭，等待 Sol 验收后推进下一页。


## XYY-20261107-02 / 02-13 退货质检零修改独验

12场景、93条双语代表旧动画实际曲线，27源hash不变；字段/等级/检查/证据/统计、FAQ/CTA及双语修复入口通过。原测试dev工具栏h1严格匹配失败保留，最终built4399同原断言1/1通过。**英文1440统计长数字与标签重叠既有问题OPEN**：fonts.ready后仍侵入49.64px；没有修改应用/CSS/原测试。建议保持零修改并交Sol带限制判断，不能宣称视觉全通过。报告与证据 `output/playwright/xyy-20261107-02/service-detail-audit/02-13-returns/luna-report.md`、`result.json`、`local-diagnostic.json`。仅标准fallback，成功空/替代CMS未测；无新性能/build，自有browser关闭。


## XYY-20261107-02 / 02-14 后整修复零修改独验

建议 ZERO_CHANGE_ACCEPTED_WITH_EXISTING_VISUAL_ISSUE。built4399双语12场景、82条代表真实旧曲线，32源hash不变；工坊3tab点击/6键/焦点/面板opacity、noJS三图、9专区/流程/统计和FAQ/CTA通过。2原spec通过，含增强模块不可用分支。英文1440年度统计长数字与相邻标签重叠既有问题保留，未修CSS；只标准fallback，不宣称全部CMS条件分支覆盖。报告 `output/playwright/xyy-20261107-02/service-detail-audit/02-14-repair/luna-report.md`，raw `result.json`，64PNG。自有browser关闭，无build/性能轮次，等待Sol验收。


## XYY-20261107-02 / 02-15 跨境云仓零修改独验

建议 ZERO_CHANGE_ACCEPTED。built4399双语12场景、78条代表旧动画真实曲线，25源hash不变；3边界/3单据/6功能/4统计/Urbanic及仓内时效排除范围完整，FAQ/双语来源CTA通过。1原spec通过；无错误、残留或整体横溢。证据 `output/playwright/xyy-20261107-02/service-detail-audit/02-15-crossborder/luna-report.md` 与 `result.json`，64图。仅标准fallback，成功空/替代CMS未测；自有browser关闭，无build/性能。


## XYY-20261107-02 / 02-16 华南云仓零修改独验

建议 ZERO_CHANGE_ACCEPTED_WITH_EXISTING_VISUAL_ISSUE。built4399双语12场景、104条旧代表曲线、29源hash不变；4城9仓/未公开地址/时效合同限定/FAQ/CTA通过，原1spec通过。英文1440仓库分布区介绍列过窄近逐词换行既有排版问题保留，地址卡自身正常，未修CSS。报告及raw `output/playwright/xyy-20261107-02/service-detail-audit/02-16-south/luna-report.md`、`result.json`，64图。仅标准fallback，无虚构地图交互，成功空未测；自有browser关闭，无build/性能。


## XYY-20261107-02 / 02-17 华东云仓零修改独验

建议 ZERO_CHANGE_ACCEPTED。built4399双语12场景/70代表旧曲线、33源hash不变。三仓长地址与协作内容完整，原hover变色/-2px及移出恢复、FAQ/双语CTA通过；原1spec通过（含三宽媒体播放/地址/schema），无错误/残留/整体overflow。证据 `output/playwright/xyy-20261107-02/service-detail-audit/02-17-east/luna-report.md`、`result.json`，66图。仅标准fallback，成功空/替代CMS未测；browser关闭，无build/性能。


## XYY-20261107-02 / 02-18 直播仓配零修改独验

建议保持零修改并交Sol带EXISTING_INTERACTION_ISSUE判断：英文390第三tab被clip、正常click30s失败、横向滚轮仍不可达；End可选中面板但焦点按钮不可见，不称全功能通过。12场景（原6+续6）、77代表曲线、33源hash不变，其他fade清理/方向760断点/reduce/noJS/FAQ/CTA与条件内容通过，原1中文spec通过。证据 `output/playwright/xyy-20261107-02/service-detail-audit/02-18-live/luna-report.md`、`final-result.json`、diagnostic；66图。未改应用/原测试，无build/性能，自有browser关闭，仅标准fallback。


## XYY-20261107-02 / 02-19 B2B零修改独验

建议 ZERO_CHANGE_ACCEPTED。built4399双语12场景、87代表曲线、32源hash不变；货品纸箱收货/补货运输/3库存静态标签/正文及实际英文supplement/费用/FAQ/CTA通过，无错误残留整体overflow。原B2B主spec mobile项目通过，原3宽循环与断言保持；避免chromium分支写旧截图目录。证据 `output/playwright/xyy-20261107-02/service-detail-audit/02-19-b2b/luna-report.md`、`result.json`，64图。仅当前fallback，成功空未测；自有browser关闭，无build/性能。


## XYY-20261107-02 / 02-20 隐私/真实404零修改独验

建议 ZERO_CHANGE_ACCEPTED。built4399四类×6=24场景，200/200/404/404；隐私全文5节日期/lang配对、错误noindex、中文7/英文2恢复链接键盘往返/原hover及focus、隐私语言切换通过。2原spec通过。11本页+42首页+finalverify35源及entry保持，记录100项构建文件前后无差异。证据 `output/playwright/xyy-20261107-02/static-pages/luna-report.md`、`result.json`、`hashes-after.json`，24图。预期404console保留，pageerror0；非导航样本无新补齐/GSAP脚本。无build/应用变更/外部动作，自有browser关闭，等待Sol验收。


## XYY-20261107-02 / 02-21 最终回归

建议 PASS_LOCAL_FINAL_REGRESSION_WITH_PRIOR_LIMITATIONS。built4399双语首页12场景/54图，原服务曲线、案例横滑/展开/弹窗Escape焦点恢复与代表导航/页脚/浮动咨询往返通过；原home-motion-loading和home-cases-pointer-scroll共8/8通过。首次GSAP/新补齐请求0；42首页、finalverify35、零修改服务并集166源及100构建文件保持，git diff check通过。报告 `output/playwright/xyy-20261107-02/final-regression/luna-report.md`、`acceptance.json`，完整旧性能/Range失败/视觉/直播交互OPEN与工具失败索引保留，不称全站全部指标通过。自有browser关闭，root预览保留，无build/性能重测/应用变更/外部动作，交Nova/Sol最终Review。


## XYY-20261107-02 / R2观感独验准备

仅准备，尚未启动browser或build。读取R2合同与前版top780提前播放证据；准备案例双语390/1440、900高的底部pending/60%区真实位移与opacity曲线、五关键帧采集工具，node语法检查通过；复用前期loopback真实SSR fixture启动脚本并重定向本目录证据，未运行。计划与工具在 `output/playwright/xyy-20261107-02/perception-r2/qa-plan.md`、`pilot.js`；42首页、排除获准helper后的34应用源、166零修改服务源当前保持。等待Terra交付信号后先样板，Sol统一build后再18消费者；不重复旧性能/布局诊断，不改应用/原tests，不再委派。


## XYY-20261107-02 / R2样板与边界

PASS_LOCAL_PILOT：4321案例双语390/1440共4样板，top780等待900ms不播放，进入约530后16/24px上移与opacity真实曲线、终态原inline恢复；20关键帧。12必要边界与产品click/Enter嵌套2场景通过（9/9新目标播放清理），42+34+166保护保持。证据 `output/playwright/xyy-20261107-02/perception-r2/pilot-report.md`、pilot/boundary/nested.json。导入失败预期console与合成pagehide/QA focus/实际页底分支边界明确；没有build或复查旧问题。专属browser关闭，待Sol统一构建后18消费者。


## XYY-20261107-02 / R2首轮built消费者与工具修正

Sol第一轮R2构建36源上执行16消费者，真实SSR case/news同dist夹具。10原PASS，白皮书2例真实曲线/恢复正常，因style末尾分号被QA严格字符串误判，原数据CSS属性值/priority语义复核通过，不重跑；案例详情2例旧不存在class探针、About2例误将获准overview h2包含在长p保护祖先中提前停止，保留原6结果。工具仅修正确DOM/长p范围。当前12有效证据与4待续分清，`consumers.json`、`whitepapers-semantic-review.json`、`consumers-phase1-summary.json`、第一轮`consumers-build-manifest.json`保留。自有fixture/browser均关闭；wrapper npx关闭停在包解析，终止仅自有npm后用同版缓存CLI成功关闭。等Sol高度resize最小修正最终build，只补4+product2/home2/height增量，不重复原12或性能/旧问题。


## XYY-20261107-02 / R2最终独验

建议 PASS_LOCAL_R2_SCOPE_WITH_RECORDED_LIMITATIONS。4案例观感样板/20关键帧、必要12边界+产品真实nested通过；9类型双语18消费者完整证据（首R2构建12、最终height构建6，明确分版本），最终首页2首屏和height/width增量通过。height保持/新60%阈值再播放与width恢复分开验证，不沿用旧任意resize停止结论。最终36源/entry、42首页、166零修改源保持，两个构建仅resize回调差异、另35源不变。原工具失败、白皮书CSSOM语义复核、About静态保护补证、height错误几何假设均保留，未改app/原tests或重跑18。报告 `output/playwright/xyy-20261107-02/perception-r2/luna-report.md`、`acceptance.json`。自有browser/fixture全部关闭，root两预览保留；无build/性能/旧问题扩查，交Nova/Sol。


## XYY-20261107-03 当前完整门禁与工具冻结独验

HIGH发布任务本地阶段PASS：当前36 R2应用/42初始保护hash前后一致；CI loopback显式假token运行npm run verify父0/117.652s、format:check父0/15.410s，877类型0错0警告6既有hint、audit0、187文件1385单测/构建通过。原Terminated stderr保留，其后本次完整单测汇总、build完成与父0真实记录，不推定原因；旧Range/perf OPEN不被覆盖。证据 `output/release/xyy-20261107-03/luna/local-gates-result.json` 与日志/hash。

release-tools冻结SHA 5d6ba57f69a51d66bf98f3a31b2e836045676efc76d29d5acff7d9071bfebffa及11文件匹配；自有逐字离线副本两套selftests父0（基础PASS、Task03 20项PASS），10文件语法PASS。独立Python审计guard9进程，网络/transport0尝试，无真实wrapper读取/生产访问。`frozen-tools-review.json`。工具级PASS不代表精确制品执行批准。准确应用7d9dffb566acbc42e82628053c718f3a2e7731a6的CI42339290528现监督中；生产QA仅本地工具准备，等待Sol精确部署绑定后执行。


## XYY-20261107-03 精确制品材料独验

PASS_LOCAL_MATERIALS：7d9dffb566acbc42e82628053c718f3a2e7731a6/tree d68ff196196dd39c6343ca7a739b25a57d5d9067、release20261107T043839Z-7d9dffb；34材料freeze be25ab…c0a4、390341244B归档3f9255…cbd4、1154清单/1156归档文件逐项匹配clean源码。7调用者独立离线重生逐字相同，36R2/42保护、预检/env/runtime/615CMS静态绑定通过。wrapper仅stat/hash，无文本读取/执行。比较器1正5负本地夹具通过。原环境字典模式格式假阴性保留并按完整元数据语义复核；最终21检查 `luna/exact-materials-audit-final.json`、报告 `materials-report.md`。工具仅USAGE增量更新到freeze62b7…e541，10实现不变，不重复selftests。无生产动作，CI42339290528尚独立监控，不提前批准执行。


## XYY-20261107-03 生产只读QA工具准备

PREPARED_NOT_EXECUTED：production-motion/tool-freeze.json SHA 9bd254f78c86e9fd414cd1c0dc09795976dbdecf1db0c11f7fda7a179050a6a6，8文件冻结；复用transport/guard逐字、policy增量白名单和真实DOM详情发现。43 URL/method、4018 fake call与7 guard回归零网络PASS，Task03精确绑定负例/路由测试通过，无绑定执行父1拒绝。计划22代表context含案例双语390/1440观感关键帧、真实详情/产品嵌套与首页保护，完整manifest/health前后匹配；未访问生产，待Nova工具Review与Sol部署绑定。详见luna/production-motion/PREPARED.md，首个源格式正则工具失败保留。


## XYY-20261107-03 精确CI门禁独审

PASS_EXACT_CI_WITH_RECORDED_WARNINGS：run42339290528/attempt1准确7d9dffb全流程success，完整verify:release、capacity及LHCI通过。877type0错0警告6hint、187文件1385单测、642E2E通过/22跳过、6formal通过；22跳过与18LHCI SEO/best-practices warning原样保留。完整日志12检查与两归档32独审通过，48报告=双设备8路由×3，hash/size/loopback/manifest/median一致。报告luna/ci-report.md；旧Range/perf/英文既有问题未宣称解决，无取消/重跑/生产动作。待Sol精确部署后只读QA。


## XYY-20261107-03 生产只读独验及有界媒体诊断

准确7d9dffb/release20261107T043839Z-7d9dffb完整version/health前后恒定，22页面断言通过、40截图；18copy真实16/24px与opacity轨迹、产品双语9/9清理、首页首屏GSAP0。928GET固定IP全200/206，44stats本地stub；原冻结runner因产品18MP4 ERR_ABORTED父1/FAIL保留，不能称自动全绿。经Sol/Nova批准仅新增双语390诊断2context父0，16abort关联4明确卸载+9下一片段预加载ready暂停+3切换已请求但尚未playing；八片皆playing且media error0，首片时间正常推进。84GET全成功，原18缺时序不能逐条追溯的边界保留，不全局豁免abort。当前fonts.ready/四卡静态确认中文当日两行和英文Agreed contract既有排版问题仍在，16旧产品源不变。36应用/42保护保持，自有browser/transport关闭。报告luna/production-report.md及逐条correlation.json，建议Nova/Sol限定范围验收，旧PERF/Range/英文问题OPEN；无应用/原断言修改或22重跑。

## XYY-20261107-04 新闻批量发布接口移除独立验证

PASS_LOCAL_HIGH_SCOPE。`npm run verify` 在显式 loopback/CI 假环境（`DIRECTUS_URL=http://127.0.0.1:1`，未提供新闻写入或调用方令牌）下父进程 exit 0：audit 0 vulnerabilities、Astro check 868 files/0 errors/0 warnings/6既有 hints、Vitest 183 files/1318 tests、构建完成。新闻读取、英文新闻及联系表单相关回归包含在完整单测内通过。`git diff --check` exit 0；`src/`、README、两份 env 模板中无 `news/batch`、`NEWS_PUBLISH_API_TOKEN`、`getDirectusNewsWriteToken` 或 `news-publishing` 悬空引用。

使用本次 build 在隔离 loopback `127.0.0.1:4321` 启动 server（启动前 `ss` 无监听，从空临时 cwd 启动，未加载仓库 `.env`）；对旧 endpoint 的 POST（无 Authorization 与伪 Authorization）均实测返回 `HTTP/1.1 404 Not Found`。探测期间端口仅由该隔离 server 监听，随后发送 SIGINT 退出 130，停止后端口无监听。构建输出未生成该 API 路由；未安装 CMS 写入计数器，因此“未触发 CMS 写入”是由 404 路由行为得出的推断，不是网络拦截计数。证据：`output/qa/xyy-20261107-04/luna/verification.json`。

补充独立可重放探测：`node output/qa/xyy-20261107-04/luna/route-probe.mjs` 自选空闲 loopback 端口 36167，Node `fetch` headers 对象明确发送无 Authorization 与 `authorization: Bearer test-token` 两个 POST，均返回 404；原始输出保存在 `route-probe.raw.json`。子进程收到 SIGINT 后按信号退出，stderr 为空，已清理。

本次未修改应用实现、原有测试或生产环境，未访问外部 CMS/数据库，未部署、推送或运行 `verify:release`。`npm run verify` 产生的本地构建/资源生成属于现有验证流程；既有 6 条 typecheck hints 保留，不构成失败。

## XYY-20261107-05 发布前本地门禁独立验证

PASS_LOCAL_GATES_WITH_RECORDED_STDERR。按发布合同使用 `PUBLIC_SITE_URL=http://127.0.0.1:4399`、`PUBLIC_DIRECTUS_URL=http://127.0.0.1:1`、`DIRECTUS_URL=http://127.0.0.1:1`、`DEPLOY_ENVIRONMENT=ci` 和假 contact/content token；`DIRECTUS_NEWS_WRITE_TOKEN`、`NEWS_PUBLISH_API_TOKEN`、`DIRECTUS_TOKEN` 均从环境移除。完整 `npm run verify` 父 exit 0：audit 0 vulnerabilities，Astro check 868 files/0 errors/0 warnings/6 hints，Vitest 183 files/1318 tests，build Complete。`npm run format:check` 父 exit 0，全部文件通过 Prettier。

本次将 stdout/stderr 原样落盘：`output/release/xyy-20261107-05/luna/verify.stdout`（6215 bytes）、`verify.stderr`（96 bytes）、`format-check.stdout`（483 bytes）和 `format-check.stderr`（0 bytes）。verify stderr 实际包含 `Terminated` 与 `[directus:fallback] collection=site_settings operation=read_singleton reason=network`；父 exit 0，且测试/构建摘要完整通过，未将该现象隐藏或改判为失败。证据汇总 `output/release/xyy-20261107-05/luna/local-gates-result.json`。

Task04 业务 diff 精确 SHA256 为 `8941a91cbcbc6df0b287d63eb491f75321bd1190f8f640b2d27b4f3ea72ae45b`，与 Nova 已批准 SHA 一致；`git diff --check` exit 0，当前源码/说明/env 模板无已删除批量接口或专用令牌残留。Luna 未修改实现，无外部访问；本证据仅覆盖本地提交前门禁，后续精确提交 CI、制品和生产 QA 仍按合同顺序执行。
