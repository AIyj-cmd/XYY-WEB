# XYY-20261028-04 — 开发工具依赖安全修复

- 风险 HIGH。用户授权修复开发依赖告警、推送 GitHub/main、同步本地 Git，并追加授权最后部署正式服务器8.138.148.179。仅网站发布及其必需依赖，不包含CMS/数据库/权限/基础设施独立变更。
- 基线 efcc5bbd5b57258c6343c30a352cb60b15f71d60。主工作区有并行联系表单与 TERRA 日志修改，保留且不纳入本任务。实现/验证使用隔离 worktree `/home/yj/data/xyy-devdeps-20261028-04`。
- Scope：修复当前全量 npm audit 报告的23项开发工具依赖记录；定向升级、必要兼容补丁或替换不再维护的受影响传递依赖；将本地 verify 与 CI 审计范围覆盖开发依赖，保留生产单独审计能力。
- 所有权：Terra 仅隔离 worktree 的 package.json/package-lock.json/.github/workflows/ci.yml、必要 scripts/vendor 下开发工具补丁及检查器、docs/task-logs/xyy-20261028-04-terra.md；新增实现文件先回 Sol 限定。Luna 仅必要测试与 docs/task-logs/xyy-20261028-04-luna.md；Nova 仅 docs/task-logs/xyy-20261028-04-nova.md；Sol 合同、DEV_STATE.md、docs/SOL.md 与 Git 操作。证据分别写主仓 output/security/xyy-20261028-04/ 对应角色目录。
- 排除：业务页面/API/表单功能、生产依赖无关升级、CMS/数据库/权限/基础设施配置变更、自动合并、抑制告警、仅更改版本号伪装修复、盲目 audit fix --force 或降级 Lighthouse 至0.1.0。
- AC：干净 npm ci 后全量及生产 audit exit0，受影响物理包与来源/完整性核验；audit失败实际阻止verify且CI全量门禁同强度；完整verify:release通过，Vitest/ESLint/类型检查/构建可用，Lighthouse桌面和移动真实loopback验证通过；有补丁时必须恶意输入回归并与原包对照。
- AC：Luna独立PASS、Nova APPROVED后精确应用提交推送，GitHub完整CI success；fetch后main与origin一致。并行主工作区差异保持，不将其提交或宣称工作区干净；正式发布后读取实际release身份/健康检查/依赖版本，保留旧release可回退。部署工具与实际执行须经过Luna/Nova适用闸门。
- 工作流程 Terra → Luna → Nova → Sol；不再委派。共享库不是独占，保留他人修改。返工沿用ID，失败/阻塞真实记录。
- 输入：/tmp/xyy-dev-audit-20261028.json、当前package与CI、上轮qs修复/独立测试证据。主要LHCI链，另有Vitest/ESLint/Astro检查链；具体修复以上游公告和实际包为准。
- 日志必须区分本地候选、独立验证、Git提交/推送和CI结果。未来新漏洞仍可能出现；全量审计用于提前发现，不承诺永久零漏洞。

## 续作与发布边界（2026-10-29）

- 沿用原 Task ID。恢复时 main、origin/main 均为上述基线，10 个既有脏文件与原始 SHA 均保持；独立 worktree 承载本任务，不合入联系表单改动。
- R2 以 Node 22.23.3 / npm 10.9.9 定向生成兼容锁文件；Luna 可直接在隔离 worktree 做全新 npm ci，避免复制整个工作区，但必须等待 Sol 冻结并记录源码 SHA。不得在实现尚未冻结时并行安装。
- 发布工具仅位于主仓 ignored 的 `output/security/xyy-20261028-04/release-tools/`。Terra 实现；Luna 对封包、暂存、安装、切换、回退及上传调用独立验证；Nova 审阅，Sol 核对精确提交、CI、生产预检与制品后执行。
- 生产使用现有 systemd 与 `/data/xyy`。必须在新候选目录以其自身 lockfile 安装生产依赖并验证实际解析路径，禁止原地更新当前或共享 node_modules；仅切换 current 与重启网站。生产 Node 已满足候选要求，无需升级运行环境。
- 解析路径判据：普通直接依赖与 qs 必须位于候选自身 node_modules；现有 `http-cache-semantics` 是已审核的 `file:scripts/vendor/http-cache-semantics`，仅该精确候选内目录可作为例外，且源码必须与发布 inventory 一致。不得允许父目录共享依赖或任意外部 file 链接。`lenis` 不导出 package.json，验证须按实际入口找到对应包清单，而不能把合法 exports 限制误判为缺包。
