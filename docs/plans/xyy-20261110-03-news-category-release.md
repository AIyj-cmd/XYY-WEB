# XYY-20261110-03 新闻分类 Git 同步与正式发布

## 授权与范围

- HIGH。用户明确要求先推送 GitHub，再同步本地 Git 状态，随后部署服务器；准确目标为 `AIyj-cmd/XYY-WEB/main` 和正式 `8.138.148.179` 的现有 Web 服务 `/data/xyy`。
- 发布 Task02 已验收的 13 个业务/测试文件、Task02 合同和三份角色日志、本发布合同与记录。准确实现哈希来自 `output/seo/xyy-20261110-02/sol/terra-freeze.json`。
- 排除既有 `AGENTS.md` 归档规范差异、`DEV_STATE.md` / `docs/SOL.md` 中 Task09-02 的既有差异及并行 `public/BingSiteAuth.xml`。保留这些本地修改，不能以同步 Git 为由清除或一并发布。
- 不修改业务实现、CMS 内容/扩展/权限/数据库、DNS/TLS/Nginx、生产环境变量或无关服务。部署只沿用现有 Web 发布切换/重启及必要的本次失败回退。
- 基线 HEAD `f5c45520f10a8a8751f273a74956646322ed871f`，工作区基线保存在 `output/release/xyy-20261110-03/sol/baseline.json`。

## 所有权与流程

- Sol：本合同、DEV_STATE 和 docs/SOL.md 的本任务记录、`output/release/xyy-20261110-03/sol/`；唯一提交、推送和远程执行者。
- Terra：本任务 `terra/`、`release-tools/` 与 `docs/TERRA-xyy-20261110-03.md`，准备源自准确提交的生产包、发布调用者和可回退方案；禁止远程执行或业务改动。
- Luna：本任务 `luna/`、`docs/LUNA-xyy-20261110-03.md`，独立验证候选、准确提交 CI/release gate、包与调用者及发布后只读验收；禁止实现与远程写入。
- Nova：本任务 `nova/`、`docs/NOVA-xyy-20261110-03.md`，在 Luna 验证后审查准确 Git/发布候选、证据和权限边界。
- 不再委派，不覆盖他人修改；工具准备与独立前置验证可并行，正式执行依次经过 Terra → Luna → Nova → Sol。

## 验收条件

1. 13 个业务/测试文件与已验收哈希一致；本次完整 `npm run verify` 通过，暂存范围和文档检查通过，没有 Secret、env、node_modules、输出产物或并行 Bing 文件。
2. 普通推送 main 成功，fresh fetch 后本地 HEAD 与 origin/main 相同、ahead/behind 为 0/0，保留的工作区差异如实记录。
3. 准确应用提交的 `npm run verify:release` 和 GitHub CI 通过；生产包来自干净准确提交，构建仅使用隔离 loopback 数据，发布包/清单/调用者经 Luna 独验和 Nova 审查。
4. 重新只读核对正式主机、current、服务/配置保护基线后执行准确 Web 发布；新 version/health 和文件身份正确，旧 release 保留，CMS/环境配置及无关服务保持。
5. 五分类、旧参数 301、四个主网址、sitemap/canonical/hreflang 在固定正式源站 TLS 的只读检查通过；桌面和手机代表页面可见且无页面横溢，不提交表单或内容。
6. 区分 Git 同步、生产部署和 Google 收录，保留真实失败与证据限制。完成后归档新增工作树，原用户查看用本地预览保持。

## 工具与证据

- 本任务证据使用仓库既有 `output/release/xyy-20261110-03/`。新工作树仅在 `/home/yj/data/新亦源测试/工作区/XYY-20261110-03/`，收尾归档到 `/home/yj/data/新亦源测试归档/2026-11/XYY-20261110-03/`。
- Task09 Web 发布工具仅作已验证模板，必须按本次提交/包/当前正式状态重新绑定；禁止执行旧调用者。Task09 的 CMS 更新授权不适用于本任务。

## CI R1 返工范围

- 准确应用 `6bb16a8` 的 CI42774704747 发布闸门失败：628 passed、6 failed、22 skipped、30 did not run。Luna 依据原始日志确认三种旧预期各在桌面/手机重复：新增分类 sitemap 被误算为文章、旧分类查询已 301 却仍断言正文/200。生产未写入，原始 CI 证据保留。
- Terra 仅新增所有权 `tests/e2e/english-news-seo-release.spec.ts`、`tests/e2e/performance-cache.spec.ts`，按已批准分类行为更新回归契约；不改业务、缓存策略、测试超时、重试或 CI 流程。
- 验收：15 篇文章仍须严格完整匹配，分类 URL 独立准确校验；旧 URL 精确 301/Location 且不得错误复用缓存，新分类正文/分类隔离/展开行为和实际缓存策略均有断言，原 overview 的 all/UTM 缓存语义、成功空和仅不可用回退的保护继续验证。
- Terra 自测后由 Luna 独立完整 verify、两份 spec 双端回归及 Nova Review；形成新的准确提交、推送同步并通过完整 CI，再重新绑定发布包与 QA 版本身份。旧 `6bb16a8` 包/调用者只保留为证据，禁止用于最终部署。

## 最终结果

- `DEPLOYED_ACCEPTED`：应用 `9e1ed2b6c8b2aba94fd88475f02d79035fbbbbdd` 已普通推送并 fresh fetch 同步 0/0；正式 release `20261110T083256Z-9e1ed2b` 已上线，旧 `aa49230` release 保留。
- 本次完整 verify、format、两 spec 双端 48 项与准确 CI42783221061 通过；CI 实测 1352 单测、666 E2E/22 条条件跳过、formal6、容量、双端48份LH报告通过。16 SEO minScore非阻断警告与Actions环境提示保留。
- upload/stage/check/apply 全部 exit0；R3后验1173文件匹配，29保护项与最终稳定性通过。真实Web env、CMS615文件与非Web服务保持。
- Luna生产只读10场景、36链接及重定向/SEO/sitemap/version/health通过，零策略违规/非读取请求/页面错误；20遥测请求预阻，10图hash通过，Sol目视四图；Nova最终批准，Sol范围验收。
- 仅post-check工具修正mode类型期待，原失败、Sol cwd假设错误与hash转录错误保留；未重部署或修改真实配置。归档两个本次工作树，原本地预览继续运行，未提交的治理/归档/Bing差异保持。
- 最终仅同步本任务记录；生产应用SHA与收尾文档SHA不同。原始证据及最终Git回执位于 `output/release/xyy-20261110-03/`。此结论不代表Google已抓取、收录或排名变化。
