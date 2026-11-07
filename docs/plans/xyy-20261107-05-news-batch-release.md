# XYY-20261107-05 — 批量发布接口移除 Git 同步与正式发布

## 授权和范围

用户本轮明确要求“推送到github上，然后再同步一下本地git状态信息，然后再部署到服务器上”。准确目标为既有 origin `AIyj-cmd/XYY-WEB/main` 和唯一活动正式服务器 `8.138.148.179` 的 `/data/xyy` Web release；风险 HIGH。基线 HEAD `653af2454314ccc5c3be616993dcf10f755b7d94`，22个既有工作区路径仅来自已验收 `XYY-20261107-04` 删除接口及记录，无其他脏文件。

仅提交/推送/部署 Task04 已验收实现和配套记录，复用已审核原生 systemd release 方式，保留旧版本。本轮发布授权包括制品传输、候选准备、现有 Web release 切换及必要 Web 重启，不包含 CMS/数据库/Schema/权限、DNS/TLS/Nginx/PM2/生产环境变量或其他服务变更、真实 Secret 清理、旧 release 清理。历史目标禁止访问。业务实现已经 Terra/Luna/Nova/Sol 验收，本轮略过重复业务实施。

## 所有权和顺序

- Sol：本合同、DEV_STATE、docs/SOL.md、`output/release/xyy-20261107-05/sol/`；Git 提交推送/同步、唯一远程预检/写入与最终验收。私有 transport 仅 Sol 使用，不输出或入包。
- Sol 收尾普通文档所有权补充：`README.md` 顶部发布表/本次结果、`deploy/production/README.md` 与 `deploy/production/web/README.md` 的当前发布索引；仅在实际部署验收后更新记录，不改历史模板命令或业务说明。Task04合同仅追加后续Task05发布结果引用，保留原本地实施历史。
- Terra：`output/release/xyy-20261107-05/release-tools/`、`terra/`、docs/TERRA.md；从 Task03 克隆并绑定 Task05/current 的本地发布工具，不改已验收业务，无远程动作。
- Luna：本任务 `luna/`、docs/LUNA.md；当前完整 verify/格式检查、精确提交 release 门禁/CI、制品独验，以及 Sol 精确派发后的生产只读 QA。不改实现。
- Nova：本任务 `nova/`、docs/NOVA.md；本地工具、精确候选/调用者和生产验收审阅，不改实现。

生产QA工具R1返工所有权：Nova发现示例binding错误地满足deployed状态及说明/伪认证日志不一致；Sol将 `luna/production-qa/binding.example.json` 与 `luna/production-qa/production-qa.mjs` 的这两处最小修正交Terra（其余仍归Luna）。示例必须在 `QA_RUN_PRODUCTION=1` 时仍因非deployed状态在请求前拒绝；报告仅记 absent/fake-bearer 场景标记，不输出Authorization值。Terra修正→Luna离线独测→Nova复审，沿用Task05，应用制品/callers不变，禁止提前生产执行。

角色保留他人修改，不再委派。独立门禁与离线工具准备可并行；准确制品独验 → Nova执行批准 → Sol远程发布 → Luna生产独验 → Nova审查 → Sol验收依次进行。未经派发不访问生产。

## Acceptance Criteria

1. 当前 Task04 业务 diff 保持已审批准内容，完整 `npm run verify` 和格式通过；提交只含本任务和Task04文件，无 Secret/真实 env/构建证据入Git。
2. main普通推送成功，fresh fetch后本地HEAD与origin/main一致、ahead/behind=0/0；先完成该同步，再执行部署。
3. 精确应用提交 `npm run verify:release`（本地或准确提交CI）通过，CI整体成功。干净精确源码构建与制品/source SHA/tree/归档/清单、wrapper和当前release绑定一致，Luna独验PASS及Nova准确材料批准后才生产写入。
4. 生产version/health匹配准确应用SHA/release/production且依赖正常；无认证及伪Bearer的 `POST /api/integrations/news/batch` 均404。该移除路径无CMS写入口，禁止真实CMS/数据库/表单提交。生产探测仅此被删除路由允许POST，其他QA仅GET/HEAD。
5. 中英文首页/新闻列表/联系入口代表页面正常，现有新闻读取和表单隔离保持；CMS静态文件、web.env内容/属性和非Web服务身份前后保持，旧release保留。
6. 既有6条类型提示、历史CI skip/warning与性能/视觉限制据实保留，不扩修旧问题。失败先归因，必要最小修复另派，不降低门槛或伪造PASS。

## 输入和证据

输入：AGENTS、Task04合同和Luna/Nova结果、Task03原生工具和既有release记录；初始expected-current仅为待回读的 `/data/xyy/releases/20261107T043839Z-7d9dffb`。Sol先只读核实才绑定；漂移必须审查，不得自动改绑。证据含本次实际命令/退出码/原始日志、准确CI、制品及冻结清单、前后保护快照、部署回执、生产QA和最终Git同步。初始材料准备时未提交/推送/部署；最终状态见下节。

## 最终结果

`DEPLOYED_ACCEPTED_WITH_RECORDED_WARNINGS`。应用9701ffa已推送并部署，正式current为 `20261107T074126Z-9701ffa`，旧7d9dffb保留。Luna生产独验PASS、Nova `APPROVED_PRODUCTION_ACCEPTANCE` 后Sol验收，AC1–AC6达成。

- 精确CI42352305448/attempt1整体success：1318unit、642E2E/22原skip、formal6、容量和双设备48份LHCI报告通过；16中位数组无误，19项非阻断LHCI警告及action/runner提示保留，不宣称全指标达标。
- 准确33材料及1152清单/1154归档项独验通过，Nova绑定准确源/包/current/CI/freeze批准后，Sol upload/stage/check/apply四命令均exit0，08:35:26Z完成APPLIED。inline controller尾部误取receipt顶层releaseId而KeyError/exit1已保留，未重跑部署；按实际receipt current/gitSha及准确manifest后验复核通过，不冒称controller父0。
- 冻结post-inventory1152项/runtime/receipt及21保护检查通过，CMS615静态、web.env与非Web服务保持，旧版本保留。最终Web PID269019、版本/健康稳定，after→final只有磁盘余量变化。
- QA工具初版REJECT及R1修复/独测/复审批准可追溯。Sol部署后签发真实binding，Luna固定源站HTTPS父0：六中英代表页200，两个旧接口POST404，version/health前后准确、依赖ok。真实12请求、输出10条记录；末两身份校验未序列化且无CMS写入计数器，限制均保留。本次无浏览器视觉或多点性能测量，无表单/CMS/数据库/生产配置/权限写入。
- 收尾仅同步README发布表、状态、两任务记录、角色日志和历史模板索引，不再部署或清理旧release；提交前完整verify父0/131.77秒、1318单测与构建通过，10文档diff/格式和9新增相对链接检查通过，应用/测试/配置diff为空。最终Git同步证据在本任务sol目录。应用提交与后续记录提交区分。

## 发布准备阶段（历史）

- Luna当前完整verify/format通过，业务diff保持Task04批准值；Nova `APPROVED_GIT_ONLY` 后提交23路径。应用 `9701ffa36ab40d1ce801f3511fe07f3da3da813e` / tree `cdea9f1ac4fb32dc17035a0513d87983be50d631` 已普通推送；fresh fetch后HEAD=origin/main、0/0、当时工作区clean，见sol/git-push-sync.json。
- CI `42352305448` 为准确应用提交，当前运行中。干净生产构建网络连接尝试0，release `20261107T074126Z-9701ffa`、390337199B归档SHA `562219137b18151c3b59eff349d03ce4f89e26f8b80ee6ead907cdc0fe9561dc` 与33材料冻结SHA `9189d210a3174f8c712723079fe3421dc85f730aea8665ca1eed3d0d9d6586fb` 已生成；独验/执行批准仍待完成，无生产写入。
