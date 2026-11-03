# XYY-20261102-07 — SEO 实施、Git 同步与正式发布

## 授权与基线

用户明确要求修复Task06复核后的问题，推送GitHub、同步本地Git并部署既有正式服务器。风险HIGH。准确应用目标：AIyj-cmd/XYY-WEB/main、/home/yj/data/website、56xyy.com / 8.138.148.179 /data/xyy。起始HEAD6449c232f12a1dc09b454ea9bb08ebc0e555133c，15个既有脏/未跟踪路径已冻结SHA，禁止混入或丢失。独立候选/tmp/xyy-seo07；证据/tmp/xyy-seo07-evidence。生产现行应用ae1049d，仍须新鲜核对。

明确授权：本地实现、测试、Git提交/普通推送/同步、精确应用制品发布和必要网站重启/失败回退。HSTS远程Nginx精确两处修改、六个案例真实CMS写入属于独立动作：先准备并验证具体候选，再按AGENTS外部写入边界取得准确确认；本地候选准备不受此影响。不得修改DNS/TLS证书、数据库/Schema/权限、无关CMS内容、环境变量、通知服务或历史环境。

## 实施范围与所有权

- Terra应用：server.mjs及新的server/public-html-cache.mjs；英文SEO相关src/lib/seo、src/data/seo、src/components/en/EnglishLayout.astro、src/pages/en/news/[slug].astro、src/layouts/ServiceLanding.astro及必要英文metadata配置；src/pages/sitemap.xml.ts及必要news日期读取；相关新/已有测试。排除所有case实现/数据、Nginx、发布工具和原九个contact脏文件。
- Terra案例：src/components/cases/CaseDetailOverview.astro，src/data/brand/case-details.ts、src/data/cases/、src/i18n/cases-copy.ts、src/i18n/case-sources.ts、src/i18n/cases.ts及必要局部新案例文案模块，case相关测试；六案例CMS候选写入证据目录。不得放宽English stale-source判定，不得在CMS成功空/错误时以静态文本覆盖。需要更多文件先返回Sol。
- Terra发布工具：deploy/production/web/nginx-56xyy-native.conf、HSTS-ROLLOUT.md、精确HSTS更新工具及对应测试；证据目录release-tools内Task05发布工具的Task07适配及自测。不得执行Git、SSH、部署、CMS或Nginx真实写入，不修改应用或案例文件。
- Sol：合同、基线保护、Git、现网只读/最终受控执行、HSTS本地候选与部署工具派发、DEV_STATE和SOL记录。
- Luna：实现完成后独立定向测试、桌面/手机及完整verify:release，发布工具测试、上线只读验收；实现文件只读。
- Nova：实现与证据Review、精确远程执行候选Review及发布后Review；不重写实现。
- 所有子代理不可再委派，不是唯一工作者，不得回退他人变更。任务日志只写各自docs/task-logs/xyy-20261102-07-*.md。依赖实现→独立测试→Review顺序执行；独立模块可并行。

所有权补充：Terra应用可最小修改英文About元description（原166字符）；Terra案例可最小修改英文案例UR的SEO标题（原含品牌后缀66字符）。完整H1/正文与既有事实保持，OG/Twitter采用相同SEO文字。

发布工具补充：Terra发布可修改tests/unit/pagespeed-delivery.test.ts中的两处HSTS值预期，资源缓存604800预期保持；证据目录cms-tools内新增六案例description精准更新工具及离线测试，仅准备不执行。工具固定生产host/CMS地址/六ID/单字段，绑定旧快照与候选SHA，写前读回比对、单次PATCH、回读并记录部分结果，不把读后写称数据库原子CAS，不重试不确定写入。任何真实CMS写入仍按前述准确授权边界。

验证工具补充：Luna拥有tests/e2e/seo-release.spec.ts、tests/e2e/english-news-seo-release.spec.ts两份独立回归；Terra应用拥有证据目录public-seo-tools内的公开GET/HEAD验收工具及离线测试，默认不联网，实际执行由Sol限定至已发布版本。案例英文新增模块限定src/i18n/case-description-candidates.ts，保留原cases-copy.ts的基线内容。

R3测试适配补充：Luna可在tests/e2e/contracts.spec.ts将旧首页no-store预期更新为本任务明确的短公开缓存，同时保留健康/版本失败关闭与私有响应验证；可在tests/e2e/english-whitepapers-fixture.spec.ts的连续CMS状态切换场景禁用本地浏览器缓存，确保每步取得新HTTP响应，保留空结果、未知issue与陈旧FAQ的全部业务断言。页面缓存能力另有真实HTTP和E2E独立覆盖，不修改产品实现来迎合旧夹具。

Cache R5补充：Terra应用拥有server/static-asset-cache.mjs及tests/unit/public-resource-cache-policy.test.ts，只修复本次策略对既有公开资源的回归。可信静态资源在带Cookie/Auth时保持原公开缓存；精确UUID的CMS公共文件GET/HEAD保留既有public缓存；可信公开资源304重验证保持缓存，私有HTML、其他API、错误、Set-Cookie、private/no-cache/no-store仍禁止共享。Luna独立真实HTTP复测后重新执行完整发布门禁。

## 验收条件

1. 匿名公开成功HTML GET/HEAD可短时缓存（建议browser60秒/shared300秒上限，最终按正确性确定）；认证/携带Cookie/preview/admin/API及非GET/HEAD、非成功响应保持no-store；响应Set-Cookie必须不可共享。图片hash缓存保持。CMS成功空及错误分类/回退规则保持，禁止缓存隐藏401/403/契约错误。测试实际Express/SSR响应行为。
2. 英文资讯/服务可见SEO标题约60字符内、description70–160字符，语义独特可读，不机械截断完整H1/正文。现有15篇新闻meta有明确对应内容；未来CMS文章有安全通用处理。OG/Twitter同步SEO，Article事实/封面/日期不失真，canonical/hreflang/404保持。CMS原始文章不写入。
3. 六中文案例独特正文至少400汉字，分段可读，说明真实项目背景/服务边界与运作重点；只用已批准CMS/claims/资料，不能编造成果、SOP、比较值或客户评价。英文对应审校文本及精确source digest匹配，过渡旧新两种已审核源不得误下架，未知源仍失败/省略。CMS正文候选需明确字段、旧值绑定、只更新该六case_description的差异；不写真实CMS直到准确确认。
4. sitemap用可信date_updated/published_at输出新闻lastmod，不制造静态页日期，不添加不存在的英文白皮书或无谓改URL。装饰alt保留，只有经证据确认信息图片缺文本才改。联系页现有NAP/LocalBusiness保持。
5. HSTS候选主域/www从604800改15552000，不添加includeSubDomains/preload，不改HTTP跳转或其他Nginx规则；真实执行前新鲜配置比对、备份、nginx -t、精确批准与授权、重载及公开HEAD验收。
6. 依AGENTS区分Git同步与生产发布闸门：提交/普通push前必须npm run verify成功、格式通过、Luna相关定向验证PASS和Nova精确Git阶段APPROVED。生产部署前必须本次完整verify:release父exit0、Luna完整发布PASS、精确GitHub CI成功及Nova制品/caller冻结APPROVED。本地完整回归可与GitHub CI并行，但任何失败均须修正后完成对应复测，不得用Git同步替代生产验收。使用Node22，容量/审计/测试门槛不放宽。
7. 主目录main与origin/main同步，15个既有脏路径逐字节保留；生产精确应用release及公开SEO/缓存/HTTP/页面两端通过，真实CMS与HSTS独立动作如执行须分别回读验收。不宣称排名/CWV效果已实现。

## 环境约束

主目录磁盘不足3GiB，使用/tmp隔离候选，禁止降低容量门槛。node_modules是与已完成Task05候选同锁版本的硬链接副本，仅供读取；禁止在此共享副本执行安装/更新/patch写入，若需依赖修改先通知Sol隔离。构建仅loopback/dummy CMS，不读主目录.env。浏览器导航前拦截统计回放与非GET/HEAD，禁止Node侧fetch绕过拦截。

## 2026-11-03 续行授权与最小前置修复

用户“继续”承接此前准确的CMS/HSTS确认稿。Sol先重述准确目标和两项动作，随后将其作为六条案例 `case_description` 及主域/www两处HSTS从7天至180天的续行授权；不扩大至其他业务字段、数据库、DNS、证书或既有权限。六条CMS已唯一一次apply并由Luna独立只读回验通过。

HSTS首次在创建备份目录时失败，尚未改配置。只读证据确认服务器缺少 `/var/backups`。授权动作所需的最小前置准备限定为：在固定root/l4及原Nginx SHA下，仅创建缺失的 `/var/backups` 为root:root0700；既有路径权限不改，非安全父链/配置漂移拒绝。Terra只拥有证据目录 `hsts-precondition-20261103/` 中一次性工具、自测、固定caller及其角色日志；原HSTS工具和caller保持。Luna离线独测、Nova精确Review后由Sol执行，并继续原HSTS备份/语法/重载/实际双域响应头验收。子代理不执行生产写入。

最终验收仍须新CMS的完整公开SEO检查与Browser R5 new-CMS两视口验证通过；应用已验收的release及所有原脏文件继续保护。收尾只更新任务记录，不能将文档推送描述为再次部署。

## 最终结果

`DEPLOYED_ACCEPTED`。应用6f31680已推送并部署为20261102T121540Z-6f31680，六条CMS正文和两域180天HSTS已生效。完整verify:release、精确CI41439394182、独立CMS/HSTS回验、104公开请求及Browser R5 new-CMS 24案例检查加2英文样本通过；Nova最终APPROVED_COMPLETE_TASK07_PRODUCTION_ACCEPTANCE，Sol验收。旧release与原Nginx备份保留，无需回退。收尾仅文档普通推送/本地同步，所有原未提交工作继续保留；详见Task07 Sol日志和output/release/xyy-20261102-07证据。
