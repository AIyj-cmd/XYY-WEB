# XYY-20261107-05 — 批量发布接口移除 Git 同步与正式发布

## 授权和范围

用户本轮明确要求“推送到github上，然后再同步一下本地git状态信息，然后再部署到服务器上”。准确目标为既有 origin `AIyj-cmd/XYY-WEB/main` 和唯一活动正式服务器 `8.138.148.179` 的 `/data/xyy` Web release；风险 HIGH。基线 HEAD `653af2454314ccc5c3be616993dcf10f755b7d94`，22个既有工作区路径仅来自已验收 `XYY-20261107-04` 删除接口及记录，无其他脏文件。

仅提交/推送/部署 Task04 已验收实现和配套记录，复用已审核原生 systemd release 方式，保留旧版本。本轮发布授权包括制品传输、候选准备、现有 Web release 切换及必要 Web 重启，不包含 CMS/数据库/Schema/权限、DNS/TLS/Nginx/PM2/生产环境变量或其他服务变更、真实 Secret 清理、旧 release 清理。历史目标禁止访问。业务实现已经 Terra/Luna/Nova/Sol 验收，本轮略过重复业务实施。

## 所有权和顺序

- Sol：本合同、DEV_STATE、docs/SOL.md、`output/release/xyy-20261107-05/sol/`；Git 提交推送/同步、唯一远程预检/写入与最终验收。私有 transport 仅 Sol 使用，不输出或入包。
- Terra：`output/release/xyy-20261107-05/release-tools/`、`terra/`、docs/TERRA.md；从 Task03 克隆并绑定 Task05/current 的本地发布工具，不改已验收业务，无远程动作。
- Luna：本任务 `luna/`、docs/LUNA.md；当前完整 verify/格式检查、精确提交 release 门禁/CI、制品独验，以及 Sol 精确派发后的生产只读 QA。不改实现。
- Nova：本任务 `nova/`、docs/NOVA.md；本地工具、精确候选/调用者和生产验收审阅，不改实现。

角色保留他人修改，不再委派。独立门禁与离线工具准备可并行；准确制品独验 → Nova执行批准 → Sol远程发布 → Luna生产独验 → Nova审查 → Sol验收依次进行。未经派发不访问生产。

## Acceptance Criteria

1. 当前 Task04 业务 diff 保持已审批准内容，完整 `npm run verify` 和格式通过；提交只含本任务和Task04文件，无 Secret/真实 env/构建证据入Git。
2. main普通推送成功，fresh fetch后本地HEAD与origin/main一致、ahead/behind=0/0；先完成该同步，再执行部署。
3. 精确应用提交 `npm run verify:release`（本地或准确提交CI）通过，CI整体成功。干净精确源码构建与制品/source SHA/tree/归档/清单、wrapper和当前release绑定一致，Luna独验PASS及Nova准确材料批准后才生产写入。
4. 生产version/health匹配准确应用SHA/release/production且依赖正常；无认证及伪Bearer的 `POST /api/integrations/news/batch` 均404。该移除路径无CMS写入口，禁止真实CMS/数据库/表单提交。生产探测仅此被删除路由允许POST，其他QA仅GET/HEAD。
5. 中英文首页/新闻列表/联系入口代表页面正常，现有新闻读取和表单隔离保持；CMS静态文件、web.env内容/属性和非Web服务身份前后保持，旧release保留。
6. 既有6条类型提示、历史CI skip/warning与性能/视觉限制据实保留，不扩修旧问题。失败先归因，必要最小修复另派，不降低门槛或伪造PASS。

## 输入和证据

输入：AGENTS、Task04合同和Luna/Nova结果、Task03原生工具和既有release记录；初始expected-current仅为待回读的 `/data/xyy/releases/20261107T043839Z-7d9dffb`。Sol先只读核实才绑定；漂移必须审查，不得自动改绑。证据含本次实际命令/退出码/原始日志、准确CI、制品及冻结清单、前后保护快照、部署回执、生产QA和最终Git同步。状态：进行中，未提交/推送/部署。
