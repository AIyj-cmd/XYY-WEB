# XYY-20261107-02 全站动画补齐执行合同

日期：2026-11-07。用户明确授权按 XYY-20261107-01 方案实施。本合同记录当时的本地实施和验收范围，不含提交、推送、部署或 CMS 写入。

后续发布已完成：用户随后在Task03明确授权发布，应用 `7d9dffb` 已部署为 `20261107T043839Z-7d9dffb`，完成限定范围验收。最新发布/CI/生产验证及遗留限制见 [发布记录](xyy-20261107-03-motion-release.md)。下文保留逐页实施与R2阶段的实际过程、当时的本地状态和失败证据。

## 基线与所有权

基线 HEAD 615a00d；既有改动为 docs/SOL.md 和未跟踪方案文件，全部保留。风险 MEDIUM（新增动画运行时及交互生命周期）。首页与现有动画冻结。

Sol：合同、状态、最终验收。Terra：每页明确列出的页面/组件/脚本及 docs/TERRA.md。Luna：独立测试与 output/playwright/xyy-20261107-02/ 证据及 docs/LUNA.md。Nova：只读审查与 docs/NOVA.md。禁止子代理再委派。当前工具可用模型与旧角色型号不同，使用继承模型，角色职责不变。

## 执行方式

按原计划逐页顺序执行，每页先记录模块缺口与准确文件清单，再采集基线，再实施、自测、Luna验证、Nova审查及Sol验收。未通过当前页不得扩展到下一页。相同模板中英文同轮。覆盖完整的模块零修改验收。

首个单元 02-01：/cases、/en/cases。允许新增页面专属脚本和页面入口、必要列表专属组件。禁止影响首页共享卡片或全局布局、动画helper默认值、CMS数据、依赖和生产。准确缺口与文件列表由Terra调查后追加。

## 验收标准

- 仅白名单静态缺口新增首页节奏的淡入，650ms、power3.out、同组100ms且延迟最多300ms；已有动画对象及参与动画的父子链不叠加。
- 默认HTML可见；JS禁用、模块失败、减少动画、动态切换减少动画、深链接、快速滚动、返回页面仍可读可操作。
- 中英文390/768/1024/1440无新增溢出，原hover/focus/FAQ/展开/锚点等保持。
- 首页源码和动画加载策略保持，运行基线对照；无全站新引擎/平滑滚动/依赖升级。
- 前后截图、trace或录屏、控制台及至少3次同环境性能采样；超过5% LCP退化作排查，开发预览不冒充生产性能。
- 每页运行相关验证，独立测试和review完成再验收；完整收尾跑适当集成检查。任何提交前必须npm run verify，部署前必须verify:release且需准确环境授权。

## 本地实施阶段状态（历史）

- 02-01 案例列表：LOCAL_ACCEPTED，Luna功能通过且性能限制保留，Nova APPROVED_LOCAL_CANDIDATE，Sol验收。
- 02-02 案例详情：LOCAL_ACCEPTED，Luna功能通过/性能限制保留，Nova批准，Sol验收。
- 02-03 物流数字化：LOCAL_ACCEPTED，功能通过/性能限制保留，Nova批准，Sol验收。
- 02-04 智能寄件：ZERO_CHANGE_ACCEPTED，已有七组动画完整，Sol零修改验收。
- 02-05 联系页：LOCAL_ACCEPTED，Luna PASS_LOCAL、Nova批准、Sol验收。
- 02-06 新闻列表：LOCAL_ACCEPTED，Luna功能通过/性能限制保留，Nova批准，Sol验收。
- 02-07 新闻详情：LOCAL_ACCEPTED，功能通过/性能限制保留，Nova批准，Sol验收。
- 02-08 白皮书目录：LOCAL_ACCEPTED，功能通过/性能限制保留，Nova批准，Sol验收。
- 02-09 白皮书详情：ZERO_CHANGE_ACCEPTED，阅读保持；快速程序化focus/Enter时序限制保留。
- 02-10 关于页：LOCAL_FUNCTION_ACCEPTED_PERF_OPEN，功能验收、Nova批准；性能未通过且保留有界排查证据。
- 02-11 产品总览：LOCAL_FUNCTION_ACCEPTED_WITH_LIMITATIONS，Nova批准新增功能；原Range测试失败与性能限制保留。
- 02-12 鞋服云仓：ZERO_CHANGE_ACCEPTED，原动效/交互保留；预览缓存错误及真实数据分支限制保留。
- 02-13 退货质检：ZERO_CHANGE_ACCEPTED_WITH_EXISTING_VISUAL_ISSUE，动效保护通过，英文桌面旧数字重叠保留。
- 02-14 后整修复：ZERO_CHANGE_ACCEPTED_WITH_EXISTING_VISUAL_ISSUE，工坊/原动画保持，英文旧统计重叠保留。
- 02-15 跨境云仓：ZERO_CHANGE_ACCEPTED。
- 02-16 华南云仓：ZERO_CHANGE_ACCEPTED_WITH_EXISTING_VISUAL_ISSUE，原动效保持，英文桌面标题窄列问题OPEN。
- 02-17 华东云仓：ZERO_CHANGE_ACCEPTED。
- 02-18 直播仓配：ZERO_CHANGE_ACCEPTED_WITH_EXISTING_INTERACTION_ISSUE；英文390第三tab鼠标不可达/键盘焦点不可见FAIL、OPEN。
- 02-19 B2B门店仓配：ZERO_CHANGE_ACCEPTED。
- 02-20 隐私与错误页：ZERO_CHANGE_ACCEPTED。
- 02-21 最终首页/跨页回归：LOCAL_ACCEPTED，12场景/8原测试通过，Nova最终范围审查批准、Sol验收。
- 队列01–21本轮范围已完成：LOCAL_SCOPE_COMPLETE_WITH_LIMITATIONS；性能及既有问题OPEN，不代表全站功能/性能全通过。

### 02-01 盘点确定

准确实现文件：`src/pages/cases.astro`、`src/pages/en/cases.astro`（专属脚本入口），新增 `src/scripts/cases-overview-motion.ts`。无共享组件/CSS修改。

保留：首屏LCP图片及标题直接显示；hero按钮hover、案例卡片图片hover、Logo details、FAQ和CTA交互。卡片及其父容器排除。静态候选：列表区标题/数据说明、Logo标题及无旧效果首批项、价值区标题/静态项、FAQ标题、本页CTA纯文案/准备项。最终以基线核验为准。

实现采用显式选择器和逐目标一次触发；按需加载现有GSAP，仅opacity，保留首页精确ease。已在视口或快速滚入的内容不得因延迟加载再次隐藏；动态reduce、焦点、hash、pagehide/pageshow均需可读性验证。

02-01 触发适配：新效果在目标首次进入视口时触发（IO threshold 0 / rootMargin 0），不强套首页 top 60%，避免默认可见内容进入视口后再被隐藏；仍保持650ms/power3.out/100ms错峰。导入完成时已见目标直接跳过，快速滚过目标直接可读。此为按模块适配，不改首页既有触发点。


### 02-01 本地验收

应用仅两页入口与新增cases-overview-motion.ts。Luna：8/8既有定向测试、12后验视口、4真实曲线、8播放中清理、8降级及4加载/失败场景通过。Nova无P0/P1/P2，42保护文件哈希一致，独立目视8张前后图。Sol目视中文390基线、英文390后验与中文1440后验，布局正常；差异及证据报告复核通过。

限制：本地开发预览英文1440同context LCP中位180→360ms；fresh诊断160ms但上下文不同，不覆盖原退化记录。重复observer造成的原后测CLS无效并保留；fresh单observer与基线一致。未发现可归因新动画的稳定首屏退化，不代表生产性能达标。仅Chromium模拟视口；pagehide/pageshow合成验证不冒称真实BFCache驻留。

证据：output/playwright/xyy-20261107-02/luna-report.md、nova-review.md及对应原始数据。未提交推送部署。

### 02-02 案例详情合同

风险MEDIUM。所有权Terra：新src/scripts/motion/supplemental-reveal.ts；src/scripts/cases-overview-motion.ts等价调用提取；新src/scripts/case-detail-motion.ts；src/pages/cases/[slug].astro和src/pages/en/cases/[slug].astro入口；src/components/cases/CaseDetailOverview.astro精确静态标记；Terra日志。Luna：detail证据目录/独立测试及日志。Nova只读审查与日志。Sol合同/状态。

仅补概况眉题/标题、服务范围标题、运营数据标签/来源说明、CTA静态文字与准备事项。首屏、正文段落和所有数字保持直接显示。旧图像透明度、链接、共享动画默认值、CMS/数据不改。详情CaseDetailContact的service reveal属性只有标记，基线需确认无现有控制器，不能仅凭属性判缺失或已动。

AC沿用样板的清理/失败/按需加载/无回闪；主样本两语言390/768/1024/1440，次样本长短内容/缺省数据及非法slug；列表因新helper提取必须回归。先基线后改。新helper仅服务本轮新消费者，不替换旧动画系统。


### 02-02 本地验收

六文件按白名单完成，运行时提取机械等价，正文/数字/样式保持。Luna：12视口、8动画/降级、列表曲线/播放中清理回归及5/5既有测试通过；Nova无P0/P1/P2，42保护文件一致。Sol目视中文UR1440、英文romi390咨询区与差异/报告后验收。证据detail/luna-report.md及nova-review.md。

性能限制：同trace中文390 LCP648→724ms（+11.7%），其他组合下降，保留未确定归因的dev波动；trace关闭的中间采样不作为同条件对比，noJS动画帧等待工具错误已修并保留失败。未宣称生产性能达标。

### 02-03 物流数字化合同

MEDIUM。Terra仅新src/scripts/digital-operations-motion.ts及src/pages/wuliu-shuzihua.astro、src/pages/en/digital-operations.astro入口和日志；旧helper/样式/数据/链接保持。Luna仅digital证据目录、独立测试和日志，Nova只读审查/日志，Sol合同/状态。

补齐白名单：静态section标题、六能力卡、三步链路、中文报道非链接说明、CTA静态文案/准备项。首屏、密集文字架构图、所有链接及其祖先保持直接显示；英文不新增中文报道模块。两语言四视口；真实动画和noJS/reduce/失败验证；同条件12性能采样。复用已验收runtime不改行为，无需重复无关完整生命周期矩阵。先基线后实现，验收后下一页。


### 02-03 本地验收

三文件完成；8视口矩阵与基线内容/链接一致，8动画降级场景及1/1语言回归通过，Nova无P0/P1/P2。helper与02-02一致且42保护哈希保持。Sol目视中文390模块与英文1440链路，核对差异/报告后验收。

性能保留：桌面中文LCP124→132ms（+6.5%）、英文196→228（+16.3%）。CLS额外0.04513归因未动画首屏figure/lead/CTA，基础约0.03594来自语言条使main/header下移49px；诊断中GSAP请求0。仅可判断不是新opacity播放造成，不称生产性能达标。证据digital/luna-report.md与nova-review.md。

### 02-04 智能寄件零修改合同

LOW只读验证。两语言classic ServiceLanding已由service-page加载hero与sections；unique slot外层visual覆盖整个YundaoOperations，详情/FAQ/CTA另有copy覆盖，feature marker旧hover保留。新增补齐会叠加父子链，故不改源码。

Luna所有权smart-shipping证据目录与日志；两语言四视口、代表真实播放、FAQ/CTA与noJS/reduce阅读验证。Sol核对后零修改验收。没有实现差异，不重复前后性能测量，不触发MEDIUM代码Review闸门；有真实问题则先报告，不擅自修旧动画。


### 02-04 零修改验收

Luna12场景全200/无隐藏项/溢出/pageerror，8普通场景均有hero媒体/文案、signature、operations外层、detail、FAQ、CTA七组实际opacity动画；4noJS/reduce可读，六流程三场景五问答四图片完整，CTA键盘导航正确。17源码哈希前后一致，无新补齐脚本请求。Sol核对哈希及英文390运营图、报告后验收。预览进程曾退出，连接拒绝原日志保留；用原隔离脚本恢复4321并验证身份，未改应用。证据smart-shipping/luna-report.md。

### 02-05 联系页合同

MEDIUM。Terra仅新src/scripts/contact-copy-motion.ts、src/pages/contact.astro与en/contact.astro独立入口、src/components/contact/ContactInfo.astro静态标记及日志。六标记：联系标题、电话小标题、国际咨询小标题、地址小标题、总部名、address；按组显式选择，复用helper不改。Luna所有权contact证据/独立测试及日志；Nova只读审查/日志。

表单、输入、校验反馈、提交状态、按钮与其所有祖先不新增动画；电话和国际咨询链接链不动画。首屏/表单标题直接显示。内容/CMS/预选/联系来源/数据不改。两语言四视口、同条件12性能；新目标曲线与表单可操作/noJS/reduce/故障验证；提交行为仅loopback浏览器桩，不产生真实线索。先基线后改。


### 02-05 本地验收

四文件完成，ContactInfo仅纯文本data标记。Luna8视口/query与基线一致、8模式/表单排除通过，4模拟POST均浏览器route拦截，503保留输入→200成功清空，既有3/3通过。中文高视口初始目标全见按合同跳过，短视口仅用于证明离屏目标播放。性能LCP最大+1.8%、CLS一致、无长任务。Nova无P0/P1/P2，helper及42保护文件一致，Sol目视中文390信息和英文1440表单后验收。证据contact/luna-report.md与nova-review.md。

联系基线前子代理预览进程被回收导致连接拒绝，原日志保留；由Sol主会话启动4321并验证identity，pid33481/session60510，避免后续逐页中断。没有应用环境配置改动。

### 02-06 新闻列表合同

MEDIUM。Terra仅新src/scripts/news-list-motion.ts、src/pages/news/index.astro与en/news/index.astro入口、src/components/news/NewsGrid.astro和EnglishNewsLanding.astro列表眉题data标记、EnglishNewsResearchLibrary.astro两段纯p标记及日志。helper不改。Luna仅news-list证据/独立测试与日志，Nova只读审查/日志。

白名单为列表眉题/标题、英文研究纯文案、中文FAQ标题与CTA静态文字。卡片/封面旧hover、分类/查看全部/分页/中文研究入口及动画父子链完全保留。首屏、计数、空状态直接可读；CMS/文案/数据/参数均不改。两语言四视口、原交互、代表缺图/空内容、noJS/reduce/故障和真实新动画；同条件12性能。先基线后实施。


### 02-06 本地验收

六文件完成。空态与真实loopbackCMS SSR有文章共16视口前后内容/链接一致；16动画/降级模式通过，旧hover保持translate 0px -2px/scale1.03，分类/all/阅读正常，既有2/2通过。baseline/post各按精确源码隔离build，DOM注入展示记录不作为SSR依据。Nova无P0/P1/P2，helper与42保护文件保持，Sol目视SSR中文390/英文1440卡片后验收。

性能限制保留：LCP中位增加12–48ms（2.63%–15.94%），CLS未超基线且post无长任务、首屏GSAP0，不称生产达标。mockCMS的FAQ成功空数据引起测试工具等待超时，修为如实记录无问答；原错误与hover最初只读transform的工具误采保留。证据news-list/luna-report.md与nova-review.md。

### 02-07 新闻详情合同

MEDIUM，Terra仅新src/scripts/news-detail-motion.ts及src/pages/news/[slug].astro、src/pages/en/news/[slug].astro入口与日志。只对白名单#related-heading、#related-insights-heading两个h2接入，至少一个存在才初始化。helper不改。Luna仅news-detail证据/独立测试与日志，Nova只读审查与日志。

首屏、正文、图片加载尺寸处理、署名/审核、返回链接、相关文章卡片及其旧hover保持；页面无CTA，不新增。中文无related或404不存在目标时不初始化。用现有loopback新闻fixture实际SSR验证长正文/有图、无图、related空和404。主样本两语言四视口、同条件12性能，后验新build，不以主dev404或旧dist假验成功内容。先基线后实现。


### 02-07 本地验收

三文件只两相关文章h2，guard无目标不初始化。真实SSR8视口+4分支内容/图片/署名/链接/hover完全保持，8降级+4guard及semantic6/6通过，实际淡入约645/661ms、transform不变、完成清理；保护链0。Nova无P0/P1/P2，helper和42保护哈希一致；Sol目视中文390/英文1440相关文章区后验收。

LCP四中位下降；中文CLS中位升至基线既有高值、旧约250ms长任务仍出现，post最大269ms未超baseline270ms。诊断1440复现语言条推动main/header49px，390高值未复现，不外推覆盖原记录。仅本地SSR，不称生产性能达标。证据news-detail/luna-report.md与nova-review.md。

### 02-08 白皮书目录合同

MEDIUM。Terra仅新src/scripts/whitepapers-directory-motion.ts、src/pages/supply-chain-whitepapers.astro和en/supply-chain-whitepapers.astro入口、PublicationsDirectory.astro及EnglishPublicationsDirectory.astro眉题data标记与日志。Luna仅whitepapers-directory证据/测试及日志；Nova只读Review/日志。helper保持。

补目录眉题/#issues-heading、FAQ标题、两语言CTA静态文案准备项；已有article hover、封面、HTML/PDF/锚点链接及动画祖先链、出版统计、首屏保持。数据/CMS/文案不改，英文仍读中文原文；中文尾斜杠及senlinqikan旧301保持。两语言四视口、原hover/锚点/本地下载/阅读、空目录容错、新效果降级和同条件12性能，先基线后实施。


### 02-08 本地验收

五文件完成，两Directory仅静态眉题标记。14期8视口与2真实空数组分支前后一致，8模式20曲线保护链0、原2/2测试通过，本地PDF HEAD200/Range206与两个301query保持。Nova无P0/P1/P2，helper与42保护文件一致，Sol目视中文390最新卡片/英文1440CTA后验收。

性能保留：英文1440 LCP416→448ms（+32ms/+7.69%），post54/63/101ms单次长任务（基线无），不称纯噪声、无回退或生产达标。首屏GSAP0、CLS不超基线。证据whitepapers-directory/luna-report.md与nova-review.md。

### 02-09 白皮书详情零修改合同

LOW只读。WhitepaperArticle仅用于中文动态详情，内容为标题/来源/PDF、阅读提示、目录、正文、图表与编辑补充链接、页尾下载/返回；没有独立推广区或CTA。首屏/目录/正文/图表属于立即阅读内容，链接旧hover保持，故零新增。

Luna仅whitepapers-detail证据与日志；代表长文目录图表四视口、次期次/无目录情况、noJS/reduce及404、锚点/表格横滑/本地PDF大图入口和源码哈希；不创造英文详情、不访问外域、不做无改动前后性能。Sol核对后零修改验收，真实既有问题报告不擅自改旧代码。


### 02-09 零修改验收

8阅读场景、真实404、本地PDF/大图HEAD200及Range206、23源码前后哈希保持，无补齐script或正文opacity变化。14期实际均10–18节有目录，HTML table block为0；主12期长文图表、次1期短文，未伪造无目录/横滑表格。Sol目视12期390图表及报告后零修改验收。

时序限制：900ms首次采样及快速程序化focus立即Enter部分位置停在目录，4s有界诊断保留；真实鼠标五样本均正确，最后真实Tab焦点可见后Enter亦成功（h2约87.89px/header64px）。不覆盖原失败、不宣称所有触发方式通过，未改原阅读逻辑。证据whitepapers-detail/luna-report.md。

### 02-10 关于页合同

MEDIUM。Terra仅新src/scripts/about-copy-motion.ts、src/pages/about.astro与en/about.astro独立入口及日志；所有旧About组件/scripts/CSS、新helper、图库渐进加载及数据保持。Luna仅about证据/独立测试与日志；Nova只读Review/日志。

白名单：video之后独立about-introduction纯眉题/品牌/副标题、overview h2、gallery intro眉题/h2/纯说明、中文external-reports heading纯文案。h1和含数字overview长p直接可见；图库操作提示、所有图片/链接、hero frame/字幕、explorer/dialog、history/honors、仓网/FAQ对话框内容及动画父子链排除。先源码与运行基线确认独立性；两语言四视口、旧交互/焦点与图库24批120ms机制、同条件12性能，新增效果降级与旧定向回归通过后验收。先基线后实施。

### 02-11 产品总览合同（02-10 验收后启动）

MEDIUM。Terra仅新src/scripts/product-assurance-motion.ts、src/pages/product.astro与en/services.astro入口、src/scripts/motion/supplemental-reveal.ts的可选容器滚动加载钩子及日志。Luna仅product证据/独立测试与日志，Nova只读Review/日志。旧视频/导航/样式和所有组件保持。

仅保障区9个静态文案目标：#assurance-heading、直属intro两p、mechanisms标题、五个mechanism article内div。四数字卡片、8视频文案/链接、9分区导航不动画。helper只新增第三可选HTMLElement参数及该容器scroll监听注册/移除，默认两参数路径机械等价；不改IO根/阈值/节奏，不发送合成window事件。真实鼠标和Enter导航触发容器滚动，提前加载新效果；慢加载已见内容跳过。

先基线后改。双语四宽度、点击与Enter独立全新页面导航至保障区实际播放、嵌套裁剪/一次播放、8视频/9分区/snap/首尾/Footer导航隐藏和媒体释放保持；降级与helper生命周期验证，八个旧消费者定向冒烟（动态内容必须真实fixture）。前后同条件12性能样本。不得并行性能与build/其他浏览器测试。

### 02-10 功能验收与性能限制

三文件实现，8视口/8模式15曲线及3原测试通过，31About与42原始保护文件保持。Nova批准本地功能候选P0/P1/P2为0，Sol目视英文简介与中文390最终157图就绪截图后验收功能。原390图库图为滚入180ms加载过程，不能当157最终就绪；补图及JSON明确157成功/失败0。

性能未通过：原12样本LCP中位+91.7–133.9%、20长任务保留，单556ms不得替换。12次精确模块空响应A/B中B仍832–1064ms且有长任务，但4/6A较慢，无法排除部分增量成本；首对浏览器中断限制保留。已按5%排查线完成有界调查，无高置信可定位代码缺陷，不盲改旧图库/hero。状态LOCAL_FUNCTION_ACCEPTED_PERF_OPEN，不宣称生产或性能达标。证据about/luna-report.md、performance-ab/report.md、nova-review.md。

### 02-12～02-19 服务详情逐页零修改合同（依次启动）

LOW只读。八页两语言精确路由、组件、原动画/交互及验收点见service-detail-audit/terra-inventory.md。Sol接受以下静态例外：后整九专区为含编号目录，B2B三标签为库存关系图；所在模块标题/说明已有原动效，图示和编号保持同时可读，不增加包装或拆开阅读。不能称每个文本节点都有动画。

Luna仅service-detail-audit各页面证据和日志。按02-12→19逐页采集并交Sol验收，已有页面不改源码、无需同页前后性能。每页双语四宽度，真实旧动画播放/末态、FAQ/CTA及独有交互、noJS/reduce与源码保护；重点鞋服与直播tab、后整工坊动态tabpanel初始化、华东hover。未知/空数据不写真实CMS、不伪造fixture完成；已有测试按页运行必要代表项。既有问题报告，不擅改旧动画；发现真正遗漏先回Sol。产品验收后才启动本段运行测试。

### 02-20 隐私与错误页零修改合同（02-19 后启动）

LOW只读，Luna仅static-pages证据及日志。/privacy、/en/privacy预期200，中文未匹配探针和/en/未匹配探针预期404；英文真实实现en/[...path].astro，不用直开404.html代替状态码断言。隐私标题/正文/日期和错误反馈即时可读，原hover/返回入口保持；没有需要补齐的独立宣传模块，零修改。双语四宽度、noJS/reduce、真实返回/快捷入口、错误状态码与源码哈希验证。保留中文7入口/英文2入口的既有区别，不虚构同构页面。

### 02-11 新增功能本地验收

四文件完成，helper除可选第三参数/监听注册与移除外机械等价。Luna8矩阵/12模式36正常曲线/16旧消费者真实内容回归通过，42+16保护hash保持；Nova批准新增功能P0/P1/P2为0，Sol目视中文390与英文1440保障区后验收。真实鼠标/Enter驱动nested scroll加载，无视频/数字卡/链接动画叠加。

原测试3PASS/1FAIL：1440数字strong的Range顶部超article10px，原容差5px；关闭精确新entry后以及fonts.ready后同样失败，新entry不是必要触发原因，不证明字体根因或历史全绿，原测试后续390/360未执行不冒称通过。旧CSS/断言保持。性能LCP两组+9.7%/+6.9%、CLS来源为旧hero而非保障区，保留归因限制。状态LOCAL_FUNCTION_ACCEPTED_WITH_LIMITATIONS，不称全指标PASS。product/luna-report.md及nova-review.md；历史build-manifest不冒充最终verify重建产物。

### 初版最终源码工程验证（R2之前）

Sol隔离loopback运行npm run verify，父exit0。876文件typecheck0错误/0警告6既有提示，audit0漏洞、Lint/预算/资源/cache通过，187文件1385单测通过，build完成。35应用文件及dist/server/entry.mjs哈希记录sol/final-verify-result.json，日志final-verify.log。此结果不覆盖产品E2E原Range失败和各页性能限制；若后续应用更改须相应复核。未提交发布。

### 02-12 零修改验收

双语4宽及双语390reduce/noJS共12场景，8普通场景288旧曲线，末态/不可读/溢出0；三阶段鼠标/六键、FAQ/CTA跳转返回、原2测试通过，34保护hash一致。Sol目视英文1440履约图后验收。原10场景Vite504与英文中断保留；Sol仅重启自有dev（新pid91671/session1352），identity验证后续2英文场景及3旧模块200无错误。标准fallback覆盖，成功空CMS/替代分支未测，不泛称全分支。证据service-detail-audit/02-12-footwear/。

### 02-13 零修改验收与既有视觉问题

12场景、双语93代表旧曲线、27源hash保持，五字段四等级三检查四统计完整，FAQ/CTA/B-修复入口通过。原returns spec在dev因toolbar额外h1严格匹配失败，在当前最终build4399不改断言1/1通过；原失败保留。Sol启动仅loopback built preview pid97226/session58628，35source与distentry和最终verify匹配，后续零修改运行验证统一built。

Sol目视英文1440统计区：153,000,000与右标签相交约49.64px，fonts.ready后仍在，本页源码未改。动效保护验收，既有局部视觉问题OPEN，不扩修CSS、不以页面无横溢称无重叠。证据service-detail-audit/02-13-returns/。

### 02-14 零修改验收与既有视觉问题

built4399双语12场景、82代表旧曲线、32保护hash保持；三工位点击/六键/focus/选中面板一致，load时tabpanel抽样无旧detail叠加，切换后opacity1无残留。noJS三图及九专区可读，FAQ/CTA和原2spec通过，无页面/控制台/HTTP错误或整页横溢。Sol目视中文390工坊后动效保护验收；英文1440年度统计旧重叠OPEN，不扩修。证据service-detail-audit/02-14-repair/。

### 02-21 最终回归合同（02-20 后启动）

LOW只读集成核验，Luna仅final-regression证据及日志；Nova最终只读核对汇总/范围，Sol最终验收。应用源以sol/final-verify-result.json的35文件及42原始保护hash为准，零修改页源码也保持。built4399双语首页390/800/1025/1440：原服务动效、案例横滑/展开/弹窗Escape焦点恢复、导航/页脚/悬浮联系与双语跳转，首屏不请求新补齐script或提前新增GSAP；初始原加载策略按首页基线。只跑必要home-motion-loading/home-cases-pointer-scroll既有回归，不重复全部页面矩阵或性能。noJS/reduce按代表验证，已完成的逐页证据不扩大为真机/生产结论。

完整verify已父0，应用未变则不重复。最终核对源码hash、git diff/check及无CSS/数据/依赖/旧动画修改，整理35文件清单、9类新增和零修改页面，所有性能/既有视觉/原测试限制单列。未授权提交/部署保持不执行。

### 02-15 零修改验收

built4399双语12场景/78代表旧曲线，25hash保持，三边界/三单据/6功能/4统计及Urbanic规模可读，时效排除跨境运输/报关/清关原文保持。FAQ/CTA往返、reduce/noJS、原1spec通过，页面/console/HTTP错误、残留与整页横溢0。Sol目视英文1440单据图后验收。仅标准fallback，不冒称成功空CMS分支。证据service-detail-audit/02-15-crossborder/。

### 02-16 零修改验收与既有视觉问题

built4399双语12场景/104代表旧曲线/原1spec通过，29保护hash保持；四城九仓长地址/未公开提示/时效合同限定、FAQ/CTA完整，无页面/console/HTTP错误、残留和整页横溢。Sol目视英文1440仓网区确认旧标题介绍被挤为极窄列、近逐词换行，地址卡自身正常；未做因果A/B，不能确定CSS根因。动效保护验收，旧排版问题OPEN，源码不改。证据service-detail-audit/02-16-south/。

### 02-17 零修改验收

built4399双语12场景/70代表旧曲线，33hash保持，三仓地址/业务协作服务说明完整；1440两语旧hover背景和translateY(-2px)及移出恢复实测保持，地址不独立动画。FAQ/CTA/reduce/noJS、原1spec通过，错误/残留/整页横溢0。Sol目视英文1440仓库hover后验收。标准fallback分支限制保留，证据service-detail-audit/02-17-east/。

### 02-18 零修改范围验收与既有交互失败

built4399双语12场景/77代表旧曲线、33hash保持、原1中文spec通过；阶段180ms清理、reduce/noJS、760/761方向、内容/FAQ/CTA保持。原英文390普通/reduce第三tab真实click超时保留：x413.89–589超出视口且被clip，自然横滚600px后scrollLeft0；键盘End可选第三面板，但焦点仍不可见，不能替代鼠标通过。Sol目视keyboard/horizontal-wheel两图后仅验收零修改动效保护范围，既有交互FAIL/OPEN，不称全功能通过，不扩修。证据service-detail-audit/02-18-live/。

### 02-19 零修改验收

built4399双语12场景/87代表旧曲线、32hash保持；货品/纸箱/明细、补货运输、6功能、3库存标签、费用限定与实际supplement保留。FAQ/CTA/reduce/noJS通过，错误/残留/横溢0。原主spec以mobile项目运行1/1通过（原三宽循环与全部断言保持，避免其chromium硬编码向旧任务目录写图），非改测试绕过断言。Sol目视英文1440收货说明后验收。标准fallback覆盖限制保留；证据service-detail-audit/02-19-b2b/。

### 02-20 零修改验收

built4399四类页面24场景、2原spec通过；真实/privacy与/en/privacy200、双语未知探针404，隐私五节/日期/lang/配对canonical、错误页noindex及中7/英2返回入口保持。真实键盘Enter本地往返、focus与旧hover恢复；初始可读，main无动画、新motion/GSAP请求0。11页源+42首页+35最终应用hash及100构建文件保持。Sol目视英文390404/隐私后验收，预期404console单列，无pageerror/外部发送。证据static-pages/。

### 02-21 最终范围验收

Luna双语首页12场景/54图、原8项E2E全部通过；首屏无新增GSAP/补齐模块，原服务曲线、390/800横滑、1025/1440展开、弹窗Escape/焦点和代表外壳跳转正常。两次QA菜单隐藏副本定位失败原证据保留，修的是测试工具，非应用。42初始保护、35最终应用、166服务源、11静态页源及100构建文件保持。Sol目视英文1440案例与中文390弹窗，核对final-scope-check后验收。

Nova最终APPROVED_LOCAL_CANDIDATE，新代码P0/P1/P2为0；结果汇总已补标准fallback分支边界、静态标签例外及产品性能数字。最终LOCAL_SCOPE_COMPLETE_WITH_LIMITATIONS：仅本轮动画补齐/保护范围完成，About PERF_OPEN、产品原Range FAIL/性能和英文服务旧视觉/交互问题仍OPEN，不能称全站全绿或发布批准。初版本地验收时HEAD仍615a00d，当时未提交/推送/部署或操作真实CMS；两个root本地预览保持。后续发布结果见本文开头的Task03链接。

### R2 用户观感反馈修复（2026-11-07，授权实施）

用户在4399感到没有变化，解释后明确要求修复。沿用本Task ID，风险MEDIUM；上一轮技术范围验收不再代替视觉感知验收。Sol合同/状态/4399构建刷新；Terra仅新supplemental-reveal.ts及必要同目录supplemental-reveal-state.ts辅助、output临时自测与TERRA日志；Luna独立perception-r2证据/测试与日志；Nova只读Review及日志。保留全部既有脏文件；原HEAD615a00d，前版runtime与manifest保存在perception-r2/sol。

修正新增动效：GSAP就绪后仅对尚未进入视口的白名单做渐进增强预备，约可见区域60%处播放，650ms/power3.out/100ms错峰cap300ms；增加桌面24px/手机16px轻上移归位以确保可辨。首页、旧动画/CSS、内容、数字/控件/既有动画父子链和九消费者选择器保持。不得全站隐藏、首屏提前加载GSAP、永久ticker或引入新依赖。

AC：案例样板在视口底部尚未播放，移到阅读区后真实opacity/位置轨迹可见、结束恢复原inline状态；快速滚过、页底、resize、产品嵌套容器click/Enter均可读。noJS/reduce/导入失败默认可见；focus/hash/pagehide/动态reduce和加载中停止恢复pending及active全部状态；不能以永久透明换取晚触发。独立先验案例双语桌面/手机，再九类型双语定向代表回归；保留原保护hash。只补必要生命周期和触发边界验证，不重复整站数百场景、旧问题诊断或无关性能循环。最后统一构建并重启用户指定4399，确认精确新版本，再交付。无提交、发布或真实CMS操作。

### R2 最终验收

R2仅修改新supplemental-reveal.ts并新增state辅助，原34应用源、首页/旧CSS/数据/消费者白名单保持。Sol目视英语桌面early/final关键帧，4案例样板确认视口底部尚未播、阅读区出现实际16/24px归位与淡入；独验18消费者证据通过（首build12+最终6），最后2首页首屏及实际高度/宽度增量通过。首版12边界中任意resize停止的旧断言被height/width分流增量替代；两个build间精确仅resize差异，旧快照hash匹配，不覆盖前版证据。

最终23行为自测、format/Lint、877type0错误/0警告6既有提示、1044预算和build父0通过；R2未重跑全verify/旧性能。Nova APPROVED_LOCAL_CANDIDATE，新代码P0/P1/P2为0；Sol验收LOCAL_ACCEPTED。36源+42首页+166服务及dist入口一致。原About PERF_OPEN/productRange/英文旧问题继续保留，BFCache合成、真机未认证及实际近底分支覆盖限制详见Luna报告。

用户4399已更新最终构建（pid138635/session95478，cases脚本BI0xhck2）；开发4321亦重新启动（pid138636/session12575，identity确认）。该步骤当时仅本地刷新，未提交推送发布或操作真实CMS；后续Task03已发布。R2结果见docs/plans/xyy-20261107-02-motion-r2.md，证据perception-r2/。
