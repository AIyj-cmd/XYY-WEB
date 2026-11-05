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

DEPLOYED_ACCEPTED。22个授权路径已普通提交/推送为 `4c38c63959386fc966a81bee786857c5167a8c18`，source tree `d64672fbfa87aacb6b81109b392e77d774866e88`；应用提交后fresh fetch main/origin相同、0/0。正式服务器8.138.148.179/l4已运行 `20261105T012008Z-4c38c63`，Luna生产独立验收及Sol桌面/手机目视通过，Nova APPROVED_PRODUCTION_ACCEPTANCE，Sol最终验收。

本地完整verify通过：827类型文件0错误/0警告（6既有提示）、173文件1292单测、audit0、Lint/维护预算/资产/cache检查与build通过。完整本地verify:release在E2E318/604被外层session终止（约24分钟、exit143），无正式完成回执，formal/最终build未执行；不计本地全发布PASS。终止取证保留，未认定OOM。

验证执行位置调整后，同一精确SHA的[CI41946827084](https://github.com/AIyj-cmd/XYY-WEB/actions/runs/41946827084) completed/success，Luna独立实时日志SHA核对一致：完整npm run verify:release包含1292单测、604 E2E中的586通过/18既有条件skip、formal6、最终build与容量全部通过；不是拼接本地部分结果或删除测试。Lighthouse桌面/手机各8路由×3次完成并上传；18条非阻断warning（首页best-practices0.81、各路由SEO0.69）如实保留，不承诺全指标达标。

精确clean提交在Node22/loopback假CMS构建成功，网络guard12次安装且无连接。制品390252419bytes、SHA `31064a2b5456ae7a767f2a567c9fdbc73f86de5471b70f2ab371b7ea9ea070ba`；Luna和Nova独立核对1077文件清单、1079tar条目、1881源Git blobs、10工具与8caller，源tree/manifest/inventory/hash闭合。Nova先提交审阅、后APPROVED_FOR_PRODUCTION_EXECUTION；用户授权与Sol执行决定独立核对。

Sol唯一执行冻结upload→stage→check→apply，父exit均0；02:07Z正式版本已切换。冻结post-inventory父exit0，运行时npm ci/audit/ls均0，旧c667 release保留。公开version为精确4c38c63、health200且依赖ok；web.env、615CMS静态文件/packages及非Web服务/PID保持。Sol首轮错误假设web.cwd应等于release，前后实际均/；更正为既有runtimeSettings保持，原错误证据留存，未为测试修改服务配置。

Luna生产浏览器R2已PASS：1440/390/360、关于我们四卡/Logo/学院全称/无日期/原文href、两服务绑定与自然动画、首页实际锚点跳转、英文隔离、无横溢；非读取/WS尝试和pageerror均0。四Logo独立GET均200；保护状态独立复算通过。原R1在home390锚点滚动未稳定时即时检查导致exit1，保存限制如实记录；改为等待自然稳定后R2父exit0。72外域统计GET预拦截，补clean图另2；首轮clean图下方懒加载未触发，保留原图，逐卡自然解码后clean390-r2完整可读。Sol已目视桌面/手机，Nova最终生产验收批准。

本轮无CMS/数据库、DNS/TLS/Nginx/PM2/环境配置或非Web服务变更；未清理历史release。本地4321预览保持且/about GET200。最终收尾仅同步发布文档，应用SHA与记录提交SHA明确区分；同步状态以sol/final-git-sync.json为准。
