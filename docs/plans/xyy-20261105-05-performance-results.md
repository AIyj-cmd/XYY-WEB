# XYY-20261105-05 性能优化对比

状态：07853b5已推送、部署并通过发布及功能验收；并非全部性能目标达成。生产中文桌面首页字体366,616B未达150KB，原美国/多节点速度尚未复测，其他未改善项如下明确列出。

## 测量口径

用户提供的美国出口约秒级延迟、偶发长等待，以及国内多节点报告，仍作为外部问题基线。本次本地 loopback 数据用于比较代码变化，不能替代美国出口或国内跨运营商复测。

本地原始版本为 `9677007136c1777d97478ab108d7fdf15957214b`，Node 24.18.0、npm 11.16.0、隔离生产构建、不可用 loopback CMS 的审核静态回退，无真实 `.env`。sitemap 实际为62页；不能把它称为100个生产页面。每页3次，首次只表示该轮第一次访问，不是冷进程。浏览器使用新上下文、DPR1、1440×900或390×844、无网络限速；未完成的视频流另用CDP计入。

## 已完成的改动

| 工作包 | 行为                                                                          | 本地验证                                                                                           |
| ------ | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| WP0    | 增加只读 sitemap 性能脚本，输出逐页 CSV 和 JSON                               | 完整 verify；URL/外域/私有路径边界测试通过                                                         |
| WP1    | 匿名公开 HTML 进程内缓存，TTL60秒、32MiB payload、有界单飞与LRU，过期同步刷新 | 完整 verify、1339单测、7项HTTP集成测试；真实Nginx头形状可命中                                      |
| WP2    | recorder 在 load 后空闲加载，保留100%抽样及普通统计                           | 完整 verify、1350单测、4项浏览器行为和4项隔离检查                                                  |
| WP3    | 图库只保留一份无JS标记并按接近视口增强；视频延迟；400/900字体按实际字符分片   | 最终累计 verify、1385单测；生命周期及相关浏览器回归32通过、2个既有条件跳过，独立字形及资源检查通过 |
| WP4    | 检查现有文本压缩、前后对比、发布和运维记录                                    | 现有 Brotli/gzip 可用，不更换压缩方案                                                              |

## 浏览器资源对比

以下是同环境独立资源审计结果，来自 `baseline/resources-r2/` 与 `luna-wp3/lifecycle-r1/resources/`（汇总 `resource-result.json`），不是公网下载速度。

| 指标                                 |      优化前 |      候选 |
| ------------------------------------ | ----------: | --------: |
| 桌面首页 load 时已完成资源传输       | 1,045,990 B | 502,063 B |
| 桌面首页字体正文                     |   693,500 B | 140,380 B |
| 中文关于页解码 HTML                  |   250,714 B | 146,947 B |
| 英文关于页解码 HTML                  |   247,242 B | 140,575 B |
| 中文关于页字体正文                   |   693,500 B |  77,908 B |
| 英文关于页字体正文                   |   693,500 B |  75,532 B |
| 中文关于页 HTML 内 img（含无JS兜底） |         335 |       178 |
| 英文关于页 HTML 内 img（含无JS兜底） |         331 |       174 |
| JS图库首屏节点                       |         157 |         0 |
| 滚入后完整图库 / 无JS图库            |   157 / 157 | 157 / 157 |
| 关于页视频 load 前正文传输           | 3,145,728 B |       0 B |
| 手机字体正文                         |         0 B |       0 B |

原图库157个JS节点初始也没有图片src，不能把原始335个img标签称为335个首屏下载请求。现在复用单份无JS内容，接近图库后生成节点，图片每批最多24个加载；布局顺序、原图链接、键盘预览与无JS兜底保持。

字体保留400/900字重和 `font-display: optional`，不删除原语料中的可用字形。独立比较源字体支持的2365/2363个字形，轮廓和advance一致；源字体原本不支持的3/5个码点明确记录。新增CMS文案可能触发更多分片，应按实际页面复测，不能保证任意未来内容都维持当前下载量。多分片CSS和调度代码略增，手机首页已完成传输由191,130 B增加到199,123 B，没有把它写作下降。

## 缓存与压缩

最终累计候选在新进程中按相同方式预热就绪后，62页×3请求全部成功。后续请求TTFB中位数由4.445ms降到1.677ms，P95由9.245ms降到3.457ms，最慢由11.746ms降到6.842ms。首次请求中位数由6.142ms变为6.210ms，没有改善；全部请求P95由11.399ms降到10.008ms。缓存不被描述为冷渲染提速。原分包及前候选报告保留，最终比较使用 `luna-wp3/lifecycle-r1/resource-result.json` 及其原始HTTP报告。

缓存保存未压缩HTML，逐请求协商 br/gzip/identity。三种文本类型×三种编码共9项检查，解压正文一致，Vary正确，HTML命中及Age递增通过。早期探针误选211B脚本低于512B压缩阈值，其失败保留；改为实际页面引用的2168B脚本后通过。没有修改压缩阈值或依赖。

缓存只接受公开完整200 HTML，身份、Cookie、私有策略、API、预览、联系路径及未知查询绕过。新闻分类参数纳入键，已审核UTM不增加键。既有浏览器60秒/共享300秒策略保留，Age延续原响应时间；源站TTL60秒不等于所有浏览器或CMS内容都保证60秒内更新。

原建议中的“仓库no-store与线上public不一致”已有代码依据：`server/public-html-cache.mjs` 在请求开始设置no-store，提交最终响应头时才对匿名公开成功HTML改为 `public, max-age=60, s-maxage=300`。这是原有应用策略，不能只看到初始no-store就判断最终HTML不缓存。本轮整页缓存接在该策略之后，未用历史Nginx模板推断或修改现网配置。

现网Nginx向127.0.0.1:50031传递X-Forwarded-Host。R4未接受该组合，曾被Review拒绝；R5只接受既有可信代理且准确单值规范Host，非可信/异值/多值/重复头仍绕过。已有web.env的可信CIDR覆盖127.0.0.1，未改生产配置。发布后源站与独立公开请求均已验证普通页面HIT、联系页BYPASS。

录制保持100%抽样，但提前离开页面的短访问可能不再录制。测试的早期隔离夹具因重定向产生82次生产只读GET，原失败与网络记录保留；修复后浏览器请求均在本地接管，没有将该失败写作通过。

生命周期复审发现并修复了两项问题：persisted pagehide曾永久取消视频控件和待加载录制任务。旧实现新增测试9项失败，修复后定向30项通过，独立32项浏览器回归通过。现在仅暂停待执行任务，恢复后重新等待空闲；控件和字幕保持，用户主动暂停的视频不会自行播放。真实历史返回尝试发生了重新加载，没有命中BFCache，记录为NOT_EXERCISED；恢复证明来自真实编译模块的显式persisted事件测试，不冒称真实BFCache命中。

## Lighthouse 最终候选对比

原样 `npm run test:lhci:all` 完成，父exit0、728.07秒，桌面/手机各8路由×3，共48个样本。以下每格为对应3次中位数，原observe阈值和警告均保留。

| 设备    | 路由                 | 性能分 前→后 | LCP ms 前→后 | TBT ms 前→后 |     CLS 前→后 |    资源 B 前→后 |
| ------- | -------------------- | -----------: | -----------: | -----------: | ------------: | --------------: |
| desktop | /                    |       100→99 |      504→498 |    50.5→84.5 | 0.0021→0.0021 |  1061589→519748 |
| desktop | /product             |        95→97 |    1412→1109 |    11.0→35.0 | 0.0474→0.0474 | 2730995→2442167 |
| desktop | /about               |        95→99 |     1284→699 |    30.0→41.0 | 0.0388→0.0388 | 4270526→4307293 |
| desktop | /xiefu-yuncang       |      100→100 |      579→697 |    33.0→61.0 | 0.0021→0.0021 | 4356278→4068248 |
| desktop | /b2b-mendian-cangpei |       97→100 |     1169→541 |    28.0→44.0 | 0.0388→0.0388 | 3299959→2991437 |
| desktop | /houzheng-xiufu      |      100→100 |      569→596 |    30.0→54.0 | 0.0388→0.0388 | 2797898→2593524 |
| desktop | /contact             |      100→100 |      497→497 |    15.0→24.0 | 0.0021→0.0021 |   914481→713268 |
| desktop | /en/contact          |      100→100 |      502→496 |      5.0→9.0 | 0.0000→0.0000 |   913985→296510 |
| mobile  | /                    |        99→99 |    1733→1753 |    21.5→63.5 | 0.0125→0.0125 |   205320→213547 |
| mobile  | /product             |        82→82 |    3921→3921 |     28.0→7.0 | 0.1455→0.1455 | 2039241→2044190 |
| mobile  | /about               |        85→87 |    3166→3099 |  177.0→145.0 | 0.1312→0.1032 | 3509434→4563224 |
| mobile  | /xiefu-yuncang       |        96→97 |    2443→2414 |   103.0→62.0 | 0.0125→0.0125 | 3661246→3669475 |
| mobile  | /b2b-mendian-cangpei |        93→93 |    2421→2420 |    45.0→70.0 | 0.1312→0.1312 | 2604927→2613156 |
| mobile  | /houzheng-xiufu      |        93→92 |    2495→2492 |    49.0→94.0 | 0.1312→0.1312 | 2102866→2111089 |
| mobile  | /contact             |        98→98 |    2268→2268 |    47.0→50.0 | 0.0125→0.0125 |   219449→227675 |
| mobile  | /en/contact          |        98→99 |    2414→2267 |    77.0→62.0 | 0.0008→0.0008 |   218953→227174 |

桌面首页100→99、手机后整修复93→92，两处性能评分回退如实保留，没有达成最初外部建议“所有关键指标均无回退”的强目标。桌面首页TBT增加34ms、后整修复手机TBT增加45ms；CLS前者不变，其他改善不能抹掉这些回退。桌面首页字体请求由2增加至6，聚合报告显示样式/布局时间增加、脚本启动CPU没有增加，现有证据不能把回退唯一归因某一源码修改，不通过重跑挑选更好样本。

此处“资源B”是Lighthouse采集窗口内累计流量，不等于前文load时首屏传输。关于页视频在load后仍会自动加载，Lighthouse手机关于页窗口流量由约3.51MB增加到4.56MB，不能宣称整页后续流量全部减少。视频文件未新增或扩大，实际后续请求与样本完整保留。

## 范围和剩余验证

本轮保留SSR及现有CMS契约，不全站静态化，不重做图片生成管线，不引入CDN。现网由systemd管理，所以没有套用PM2模板或增加实例。CMS图片物化、带宽及服务隔离只进入[运维清单](./xyy-20261105-05-ops-checklist.md)，没有操作真实CMS/数据库、DNS、TLS或Nginx配置。

首页主视觉原本已使用picture/img和 `fetchpriority="high"`，保留并由浏览器回归验证；没有把已存在的优化记作本轮新增。

原应用0a35cdf曾推送，但CI42013609522失败，未使用其制品部署。两项测试修正后的07853b5已通过精确CI42021180175并上线；版本、健康、HIT和14场景验收均完成。原始失败、警告和未改善项保留。

全部本次证据：`output/xyy-performance-20261105-05/`。原 `output/performance` 是历史悬空链接，未修改。

## 首次完整CI与返工

精确0a35cdf的CI42013609522真实失败，完整verify部分通过，E2E共664项中640通过、22既有跳过、2失败。图库原测试仍要求首屏已有157个节点，与本轮延迟增强冲突；联系页语言提示条下的header位置失败尚在独立诊断，未预判为偶发。formal、发布链末尾build及容量/LHCI步骤没有执行，不能拼接本地结果宣称该CI通过。

0a35cdf的制品、冻结caller、原日志和失败报告保留。独立材料核验和QA工具返工已通过，但Nova明确BLOCKED_BY_CI_FAILURE；未上传、stage或切换生产。修正继续沿用同Task ID，保持原布局和图库契约断言，新的准确提交必须重新通过完整发布检查。

返工R2只修改两份E2E测试：图库等待进入视口后验证完整157张及所有业务契约；语言提示条在完整快照前有限轮询原header条件，几何阈值和持续重叠失败保持。独立完整verify父exit0、1385单测；六份相关浏览器spec31通过、7既有跳过。准确两路径Nova批准后提交07853b5并推送，fresh同步0/0；新CI42021180175随后完整成功。应用和依赖字节不变，因此保留原资源/LHCI实测，并明确未把它们冒称新SHA重新测量。

## 文件与提交范围

应用及测试累计提交范围为 `9677007..07853b5`，共55条路径；完整差异可在[GitHub比较页](https://github.com/AIyj-cmd/XYY-WEB/compare/9677007136c1777d97478ab108d7fdf15957214b...07853b502a20de59c21ef0ddf446707e9a8e228d)查看。收尾状态/角色日志与本报告另行提交，不改变已验收的应用版本。

| 范围       | 主要文件                                                                                                                           |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 基线工具   | `scripts/perf-baseline.mjs`、`scripts/lib/perf-{http,report,sitemap}.mjs`                                                          |
| HTML缓存   | `server.mjs`、`server/page-cache{,-capture,-policy,-store}.mjs`                                                                    |
| 录制延迟   | `src/layouts/Layout.astro`、`src/scripts/recorder-loader.ts`                                                                       |
| 图库与视频 | `src/components/about/AboutScrollGallery.astro`、`AboutHeroMedia.astro`；`src/scripts/about/`相关图库/视频模块、图库数据及两份样式 |
| 字体分片   | `scripts/prepare-fonts.mjs`及`font-cmap/corpus/generator/page-corpus/ranges/segments.mjs`                                          |
| 验证       | 对应`tests/unit/`、`tests/e2e/`与测试helper；CI返工仅两原E2E测试                                                                   |
| 计划与运维 | `docs/plans/xyy-20261105-05-performance-release.md`、`xyy-20261105-05-ops-checklist.md`                                            |

完整路径清单：

```text
docs/plans/xyy-20261105-05-ops-checklist.md
docs/plans/xyy-20261105-05-performance-release.md
scripts/lib/font-cmap.mjs
scripts/lib/font-corpus.mjs
scripts/lib/font-generator.mjs
scripts/lib/font-page-corpus.mjs
scripts/lib/font-ranges.mjs
scripts/lib/font-segments.mjs
scripts/lib/perf-http.mjs
scripts/lib/perf-report.mjs
scripts/lib/perf-sitemap.mjs
scripts/perf-baseline.mjs
scripts/prepare-fonts.mjs
server.mjs
server/page-cache-capture.mjs
server/page-cache-policy.mjs
server/page-cache-store.mjs
server/page-cache.mjs
src/components/about/AboutHeroMedia.astro
src/components/about/AboutScrollGallery.astro
src/data/about/gallery-mosaic.ts
src/layouts/Layout.astro
src/scripts/about/gallery-hydration.ts
src/scripts/about/gallery-preview.ts
src/scripts/about/video-loading.ts
src/scripts/about/video.ts
src/scripts/recorder-loader.ts
src/styles/about-gallery-responsive.css
src/styles/about-gallery.css
tests/e2e/about-cases.spec.ts
tests/e2e/about-hero-accessibility.spec.ts
tests/e2e/helpers/about-gallery.ts
tests/e2e/language-suggestion-layout.spec.ts
tests/e2e/performance-cache.spec.ts
tests/e2e/performance-lifecycle.spec.ts
tests/e2e/performance-page-budget.spec.ts
tests/e2e/performance-recorder.spec.ts
tests/helpers/performance-cache-cms.ts
tests/helpers/performance-cache-fixture.ts
tests/helpers/performance-lifecycle.ts
tests/helpers/performance-recorder-harness.ts
tests/unit/about-video-controls-lifecycle.test.ts
tests/unit/about-video-loading.test.ts
tests/unit/font-cmap.test.ts
tests/unit/font-generator.test.ts
tests/unit/font-ranges.test.ts
tests/unit/gallery-hydration.test.ts
tests/unit/page-cache-limits.test.ts
tests/unit/page-cache-security.test.ts
tests/unit/page-cache-store.test.ts
tests/unit/page-cache.test.ts
tests/unit/perf-baseline-cli.test.ts
tests/unit/perf-baseline-http.test.ts
tests/unit/perf-baseline.test.ts
tests/unit/recorder-loader.test.ts
```

## 新提交完整发布验证

[CI42021180175](https://github.com/AIyj-cmd/XYY-WEB/actions/runs/42021180175)对应准确07853b5，于2026-11-05 12:25:40 UTC完成成功。独立实际日志确认：1385单测、642浏览器回归通过，22项既有条件跳过与失败旧run逐项相同；6项正式域名契约检查、最终构建及容量预算通过。桌面和手机各8路由×3，共48份实际Lighthouse报告及两个ZIP的digest、采样时间、median重算通过。保留18项非阻断警告（16 SEO、2 best-practices）与Actions Node20提示，未降低阈值或隐藏跳过。

精确生产构建无真实.env、网络guard记录0连接。23份材料及1124文件清单独立核验通过，制品390,337,275 B；release为20261105T114642Z-07853b5。12:25 UTC只读保护复核保持当前13bd2c3、配置/CMS文件/其他服务不变；执行审阅通过后12:33 UTC开始上传，随后完成切换和上线验收，见下文。

## 生产发布和源站同机结果

Sol使用准确冻结材料顺序完成upload、stage、check、apply，全部父退出码0；12:42 UTC已切换至 `20261105T114642Z-07853b5`，旧 `20261105T064756Z-13bd2c3` 保留。公开 `/version` 与 `/healthz` 返回200，准确应用SHA及依赖正常。1124文件清单、runtime回执通过；21项保护检查确认环境文件、615个CMS静态文件、CMS包及非Web服务身份保持。

前后都在应用所在服务器测量8个主要路由、每路由3次，两种传输分开比较；优化后共48次HTTP200。这是源站测量，不能替代美国出口或跨运营商实测；各轮第一次请求也不是冷进程。

| 传输               |   TTFB中位数 前→后 |   最慢TTFB 前→后 |
| ------------------ | -----------------: | ---------------: |
| Node loopback      |   24.7025→3.398 ms |  34.09→33.176 ms |
| Nginx/TLS loopback | 33.6415→10.6155 ms | 41.782→19.832 ms |

Node测量中，首页、中英文关于、英文首页、产品、中英文新闻首请求MISS，后两次HIT；随后的TLS测量均HIT。联系页三次均BYPASS。原Node首轮308记录保留并排除有效对比，使用正确Host/X-Forwarded-Proto的R2基线；没有删去失败证据。逐页原始结果与汇总在 `sol/r2/origin-after.json` 和 `origin-comparison.json`。

线上中英文首页/关于的桌面、手机、无JS和图库交互验收已完成，实际字体字节及截图结果见下文。未接入CDN或调整带宽、Nginx、PM2、环境变量、CMS与数据库；美国同测点和国内多节点复测仍未完成。

## 生产页面实测与首轮验收限制

首轮14场景中8项自动通过；6个中英文关于页场景在157图唯一解码、键盘预览、弹窗、焦点和滚动恢复均通过后，因为预览原图的 `net::ERR_ABORTED` 被严格请求检查判为失败，原始FAIL不改写。随后两上下文、226次只读GET的最小诊断记录了精确时间线：首项focus请求128，Tab把预览src从128切为144，128取消时预览/弹窗都已指向144；144完整加载并解码、关闭后焦点恢复。该证据只解释这条主动替换预览的取消，不泛化为所有网络错误可忽略。随后对验收脚本补充加载等待，保持所有错误断言和网络边界；该修正经独立本地验证和Review后用于原完整场景复验。

生产字体结果与离线测量不同，以下为独立新上下文中实际请求的唯一woff2文件体字节：

| 桌面页面 |          字体下载 | ≤150KB目标 |
| -------- | ----------------: | ---------- |
| 中文首页 | 366,616 B（18片） | 未达标     |
| 英文首页 |         140,380 B | 达标       |
| 中文关于 |         116,720 B | 达标       |
| 英文关于 |          75,532 B | 达标       |

中文首页400字重12片255,348B，900字重6片111,268B。生产实际渲染字形集合与冻结字体manifest逐片求交，预测18个文件与实际请求完全一致；原离线home语料只触发6片140,380B，额外12片226,236B由该语料之外的字形触发。没有CMS编辑历史证据，不能进一步推断是哪次CMS修改造成。此处366,616B才是本次生产值，不能引用离线140,380B宣称线上达标。

手机场景没有请求woff2，也没有loaded fontFace；CDP标题使用Noto/Liberation系统字体。这不是缓存命中的证明，也不代表字体没有任何系统资源成本。静态截图中的文字可读、未见替换框；截图不能证明全过程没有瞬态字体变化。已目视中英首页、关于图库、无JS和视频共7幅关键截图，视觉检查与最终14/14自动通过分别留证，不互相替代。

## 最终线上验收与交付

R3工具只在第一张预览图成功解码后按Tab、第二张成功解码后按Enter，两次图像等待共用45秒截止时间。原157图/唯一性/键盘/弹窗/焦点/无JS检查以及所有网络失败断言均保持；没有取消白名单。正常、首/第二坏图、首/第二HTTP500共5个独立本地用例通过。原完整本地fixture两次超时、500夹具语义修正过程及生产R1 FAIL全部保留。

最终 `run-02` 父退出码0、102.274秒，原14/14场景自动通过；8路由中6个普通页面二次HIT、2个联系页BYPASS，Brotli保持。6个JS图库初始0节点、滚入后157图唯一解码及键盘交互通过，两个无JS图库157图通过。1613次实际读取请求全部固定目标IP（1605 GET、8 HEAD；1607个200及6个视频206），24次统计/录制脚本本地stub；denied、requestErrors、requestFailures、pageErrors全部0，12个录制请求均在load之后。前后版本/健康均准确07853b5，10个QA工具哈希保持。

Sol实际查看本轮中英桌面/手机首页、关于图库、无JS及视频七幅截图，文字与布局正常。最终只读保护快照与首次上线后12个非volatile字段全部一致，包含Web进程身份；未触发回退。Nova最终 `APPROVED_PRODUCTION_ACCEPTANCE`，Sol验收本轮已授权发布与功能；该结论明确不代表所有性能目标都达成。

收尾提交只涉及状态、合同、报告和角色日志，应用46个已验收路径与生产07853b5保持一致；完整应用verify和精确CI已通过，普通Markdown收尾只做本次diff/格式检查，不重复无关应用测试。最终文档提交及本地/远端同步身份保存于 `output/xyy-performance-20261105-05/sol/final-git-sync.json`，生产应用版本仍为07853b5。
