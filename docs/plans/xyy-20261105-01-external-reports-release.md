# XYY-20261105-01 — 外部报道优化 GitHub 同步与正式发布

## 授权、基线与风险

用户明确要求“推送到github上，然后同步一下本地信息，然后再部署到服务器上”。本次授权覆盖会话已完成的Task06–09外部报道功能，目标GitHub `AIyj-cmd/XYY-WEB` 的main分支及唯一正式服务器 `8.138.148.179`（l4，`/data/xyy` 原生release/systemd `xyy-web`）。HIGH，Terra → Luna → Nova → Sol；用户授权已具备，不重复索取。

初始HEAD `9901d68275e3d77d412880ac9aa402137906fb56`，fresh fetch后main/origin main相同、ahead/behind0/0。现有待提交文件均为本会话已验收工作，完整列表、字节副本及SHA见 `output/release/xyy-20261105-01/sol/baseline.json`、`sol/candidate-paths.json` 和 `before/`。保留其内容，仅负责本任务可归属增量。

## Scope 与排除项

- 将外部报道数据/组件/页面入口/样式/四个官方Logo/回归测试及相应完成记录归档提交并普通推送main；同步本地Git及DEV_STATE/SOL；精确已推送提交构建并发布到已核实的唯一正式环境。
- 复用已验证原生发布流程，固定新Git SHA、制品SHA、当前release与配置身份；候选canary健康检查后原子切换，保留旧release可回退。网站服务重启包含在本次发布动作内。
- 完整执行提交前 `npm run verify`、部署前 `npm run verify:release`；同次完整verify:release内先完成的verify可满足提交门禁，未完成部分不得宣称通过。精确SHA CI完成后才发布。
- 排除CMS内容/权限、数据库查询写入或迁移、DNS/TLS/Nginx/PM2/环境配置变更、历史release清理、非Web服务变更；不纳入Secret/.env/备份/构建产物。不访问历史环境。
- 若门禁发现真实范围内缺陷，返回Sol安排最小修复并重走适用验证，不降低门槛；其余新问题不顺手重构。

## 所有权与流程

- Sol：本合同、DEV_STATE.md、docs/SOL.md及本任务 `sol/`；准备隔离候选、核对Git/生产现状、构建精确包、唯一执行提交/推送/上线及最终验收。主目录本地预览继续保留。
- Terra：本任务 `terra/` 发布工具适配/自测及 docs/TERRA.md 本任务记录；基于Task05工具最小适配新任务和fresh输入，禁止连接生产或执行Git/部署。业务实现默认冻结；需要改动先返Sol派发具体文件。
- Luna：本任务 `luna/`、隔离验证工作区 `/home/yj/data/xyy-release-20261105-01` 与 docs/LUNA.md 本任务记录；完整发布验证、工具独立自测、精确包/调用者核验和生产GET-only验收；不改业务实现。
- Nova：本任务 `nova/` 和 docs/NOVA.md 本任务记录；只读审阅源码增量、验证证据、精确工具/包/调用材料与生产验收，分别给出提交和发布判断，不重写实现。
- 所有Agent不独占工作区、不回退其他角色修改、不再委派。已冻结应用的独立全量验证可与本地发布工具适配并行；依赖工具/制品的独立验证、Review和实际发布依次进行。

## Acceptance Criteria

1. 所有已验收功能及授权记录提交到main，精确提交已普通push；本地主分支与origin/main同步，无任务遗漏文件。保留任何新出现的无关并行改动并如实报告。
2. 本次完整verify和verify:release真实通过；Nova提交审阅通过，精确SHA CI成功；制品从clean精确提交构建，source-tree/manifest/inventory/hash一致，Luna独验、Nova发布执行批准。
3. fresh预检确认l4/8.138.148.179及/data/xyy既有release身份；部署后公开version/health返回新SHA，运行时/文件清单正确；旧release保留，env配置、CMS静态文件及非Web服务保持。
4. 生产关于我们四卡包含正确Logo、全称、原文链接且无右上角日期；1440/390（必要时360）页面无横溢、图片完整；中文首页/两个服务页来源入口正确，英文隔离保持。只做GET/HEAD浏览，不提交表单或写CMS。
5. Luna生产验收PASS、Nova最终批准、Sol目视关键截图并同步真实部署记录。最终明确应用SHA/文档SHA和线上release身份，不把本地修改或CI开始当作上线。

## 当前状态

COMMIT_READY。Luna前置完整verify已通过：827类型文件0错误/0警告、173文件1292单测、audit0、Lint/维护预算/资产/cache检查与build通过；13冻结文件与主目录/隔离候选一致。604项E2E及后续formal/最终build仍在运行，不计作已完成。

Nova `APPROVED_FOR_LOCAL_COMMIT`，P0/P1/P2=0；仅为提交阶段判断，生产执行仍待完整发布门禁、精确SHA CI和包/caller审阅。Sol依用户明确授权在本地提交后普通push，以触发精确SHA CI，不提前切换生产。Terra本地10工具冻结、自测通过，实际统一diff和独立验证材料均留档。
