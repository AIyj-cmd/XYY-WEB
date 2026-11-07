# XYY-20261107-04 — 删除新闻批量发布接口

- 风险：HIGH（移除鉴权保护的 CMS 写入入口）；用户授权本地删除批量发布接口，未授权部署、推送或真实 CMS/数据库/权限/环境写入。
- 基线：HEAD `653af2454314ccc5c3be616993dcf10f755b7d94`，初始 `git status --short` 为空。
- Scope：删除 `/api/integrations/news/batch` 路由、仅该路由使用的 `src/lib/news-publishing/`、专用 Directus writer getter/导出，删除对应过时单测，更新 README、英文编辑交接和 `.env.example` 中的当前接口说明。历史诊断/权限脚本与历史任务证据保留，不扩大为脚本或数据库清理。
- Terra 文件所有权：上述路由和四份 helper、`src/lib/directus-client.ts`、`src/lib/directus.ts`、`tests/unit/news-publishing-{api,errors,body-stream}.test.ts`、`tests/unit/news-revision-capacity.test.ts`、`tests/unit/news-controlled-acceptance.test.ts`（仅移除路由依赖及其场景，保留独立脚本测试）、`README.md`、`docs/english-news-editorial.md`、`.env.example`、`docs/TERRA.md`。
- Luna 所有权：必要的移除接口回归测试、任务证据 `output/qa/xyy-20261107-04/luna/` 和 `docs/LUNA.md`；不得修改实现。
- Terra 补充所有权：`deploy/production/web/web.env.example` 中该接口的两项空令牌示例及专用注释一并删除；仅模板，不读取或修改真实环境。联系表单/worker 中旧 writer 名称的令牌隔离保护及相应测试保留。
- Nova 所有权：`output/qa/xyy-20261107-04/nova/`、`docs/NOVA.md`，只审阅不重写实现。
- Sol 所有权：本合同、`DEV_STATE.md`、`docs/SOL.md` 和本任务 Sol 证据目录。
- 排除：新闻公开查询/定时逻辑/中英文页面、表单通知、真实 env、CMS、数据库、生产服务、Git 提交/推送和部署；不重写历史日志。
- AC1：构建路由不再注册 `/api/integrations/news/batch`；loopback 实际 POST 返回 404，不能发出 CMS 写入。
- AC2：`src/` 不再有专用发布模块、writer getter 或批量发布 API token 使用；当前文档说明接口已移除，模板不再建议配置其令牌。
- AC3：中英文新闻读取和联系表单相关现有单测通过；无悬空 import；相关格式、类型、lint、构建通过。
- 顺序：Terra 实施 → Luna 独立测试 → Nova 独立 Review → Sol 验收。输入为本合同、AGENTS、相关实现与最近角色日志；不得再委派。
- 预期证据：准确 diff、实际测试命令/退出码、隔离 loopback POST/构建路由证据、Review 结论及真实限制。无页面实现变更，不要求无关桌面/手机截图；未提交时不强制完整 verify，但可由 Luna 运行以一次覆盖门禁。

## 完成结果

- `LOCAL_ACCEPTED`：Terra 实施、Luna `PASS_LOCAL_HIGH_SCOPE`、Nova `APPROVED_LOCAL_CANDIDATE`，Sol 核对后验收；AC1–AC3 达成。
- `npm run verify` exit 0，183文件1318单测及构建通过，类型无错误/警告但保留6既有提示。业务差异绑定见 Nova review；证据在 `output/qa/xyy-20261107-04/`。
- 权威接口证据为 Luna `route-probe.mjs` / `route-probe.raw.json`，显式无认证/伪Bearer均404；首次curl转录header不完整不再作为权威证据。完整verify raw未落盘，仅有当次捕获摘要。Sol隔离CMS fixture补测请求计数0仅覆盖这两次POST。
- 未提交/推送/部署或操作真实CMS/数据库/Secret/权限/远端配置；本地删除不代表线上已移除。

上述为Task04本地实施阶段的完成状态。用户后续授权Git同步与正式发布，接口移除已随应用 `9701ffa`、release `20261107T074126Z-9701ffa` 部署到 `8.138.148.179` 并验收；线上旧路径无认证/伪Bearer POST均404。后续准确门禁、限制和Git状态见 [Task05发布记录](xyy-20261107-05-news-batch-release.md)。
