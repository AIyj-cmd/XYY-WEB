# XYY-20261107-08 — 内容维护功能 Git 同步与发布准备

## 范围、授权与基线

- 风险：HIGH。用户要求先推送 GitHub，再同步本地 Git 状态，最后部署服务器。
- 准确 Git 目标：既有 `origin` 的 `AIyj-cmd/XYY-WEB/main`；Web 部署目标：唯一活动正式服务器 `8.138.148.179` 的 `/data/xyy` 原生 systemd release。
- 初始 HEAD：`57e117f4e857b9d96d09f798c6de9294ad982bd3`。工作区已有 Task07 本地验收的源码、测试及记录；以其最终 50 份实现源清单及实际 diff 区分归属，不覆盖并行修改。
- 本轮授权：提交并普通推送 Task07 候选及配套记录；fresh fetch 核对 Git；准备并在全部前置条件满足后发布现有 Web、必要重启与只读验收，保留旧版本。
- 发布授权不自动覆盖真实 CMS 字段/内容迁移、扩展安装启用、权限、数据库、DNS/TLS/Nginx/生产环境变量或其他服务变更。不得在缺少必需 CMS 字段时直接上线会失败的网站，也不得以放宽失败/回退契约绕过前置条件。
- 先完成可独立推进的 Git/测试/材料工作；若实际部署必须先做尚未授权的 CMS 动作，完成准确计划和证据后向用户请求该独立授权。

## 所有权和顺序

### 本轮追加明确授权

用户随后选择“允许上述 CMS 配套变更并继续部署”，授权准确目标 `8.138.148.179`：确认 18 个文案字段全部缺失后，新增字段及 4 个分组、初始化审核原文案；安装启用已审核 Word 模块，重启 CMS，失败时仅回退该新模块；使用最多 1 篇测试 draft 和 1 张图片验证后按准确 ID 清理，再继续网站部署。现有内容和权限不改。执行仍须确认 published singleton、无 partial state，遵循 Terra 工具实施 → Luna 独验 → Nova Review → Sol 执行；新增授权不覆盖其他 CMS 内容、权限、数据库直接操作或其他服务变更。

Word 包冻结为应用 `a2162c5799dc13b497d653cf35b4303b7848a736` 的两文件：`package.json` SHA-256 `7216503611ffea1c853b75c0d4cd0a492b91fada3913ed0ad7f3af43eef46a19`；`dist/index.js` SHA-256 `6a811ca5e6cb709e3421dba7dd0d3e2134c26a58c1c124b46075a4d97fe204d7`。唯一安装目标 `/data/xyy/extensions/directus-extension-xyy-word-import`。Luna 本地包独验 PASS，Nova 批准用于准确授权提案；这不代替准确执行材料审查。

- Sol：本合同、DEV_STATE、docs/SOL.md、必要普通收尾说明与 `output/release/xyy-20261107-08/sol/`；唯一 Git 提交推送、远程只读预检和最终授权核对/部署执行者。私有 transport 不打印、不入 Git 或制品。
- Terra：本任务 `release-tools/`、`terra/` 与独立任务日志；仅准备任务绑定的本地发布工具、准确 CMS 前置计划及必要离线验证，不运行外部动作。原 Task07 业务保持，真实故障最小修复另行派发。
- Luna：本任务 `luna/` 与独立任务日志；当前完整 verify/format、扩展 gate、精确 SHA CI/release gate、制品独验及后续明确派发的生产只读验证；只改被派发测试，不改实现。
- Nova：本任务 `nova/` 与独立任务日志；部署前置条件诊断、Git 候选及准确发布材料/结果审查，不改实现。
- 不再委派，保留其他人的改动。独立准备可并行；实施工具 → Luna 独验 → Nova 批准 → Sol 执行的依赖顺序保持。

## Acceptance Criteria

1. 当前 Task07 实现与已批准清单匹配；本次提交前 `npm run verify` 与格式通过，扩展独立验证保持。只提交明确文件，无 Secret、真实 env、node_modules、生成包或证据入 Git。
2. `main` 普通推送成功；随后 fresh fetch，本地 HEAD 与 origin/main 一致、ahead/behind 为 0/0，实际工作区状态明确记录。
3. 准确应用提交的 `npm run verify:release`（本地或准确 SHA CI）与 CI 整体通过；生产制品来自干净准确源码，构建不访问真实 CMS。制品、调用者、当前 release 绑定经独验与 Review 后才执行发布。
4. 在执行 Web 切换前，确认首页 CMS 文案读取前置条件。若缺字段、权限或契约不满足，明确阻断该切换并提供准确最小计划；不得宣称功能已上线。
5. 如前置条件和授权全部齐备：正确版本/健康、中英文首页/新闻/联系代表页正常；旧 release 保留，生产 CMS 文件、环境和无关服务保持。无真实表单提交/新闻发布/数据库操作。
6. 清楚区分已推送、Git 已同步、已准备制品、实际已部署与功能已启用；扩展构建链 3 项 low、已有 CI skips/warnings 和真实 CMS 验证限制均保留。

## 输入和证据

Task07 合同与 Luna/Nova 最终记录、最终实现清单；Task05 已审核的原生 release 工具仅作为待重新绑定模板。预计当前为 `20261107T074126Z-9701ffa`，必须实际只读回读后确认，不能照搬历史绑定。证据放 `output/release/xyy-20261107-08/`，记录命令/退出码、Git 同步、准确 CI、前置诊断、制品与审查，以及授权覆盖时的部署回执和后验。

## 已完成事实

- `GIT_SYNCED_WEB_BLOCKED`：88 文件提交 `a2162c5799dc13b497d653cf35b4303b7848a736` 已普通推送至 GitHub main；fresh fetch 后 HEAD/origin/main 相同、ahead/behind 0/0、工作区当时干净。准确树 `3b26d32e5236e897bb28d6e21a1f58e5c3ac14fb` 经 Nova `APPROVED_GIT_ONLY`，未扩大为发布批准。
- Luna 提交前完整 verify、format 与扩展 verify 均 exit 0，主站 1343 测试、扩展 39 测试与构建通过。11 个发布工具冻结文件独验通过，caller-binding 21/21，离线测试没有远程动作。
- 准确干净应用提交已构建生产包 `20261107T120221Z-a2162c5`，构建与打包 exit 0，11 次网络 guard 加载、0 次连接尝试。准确 [CI42370656316](https://github.com/AIyj-cmd/XYY-WEB/actions/runs/42370656316) 正在执行，尚无完整 release gate 通过结论。
- 生产只读证据：既有 Web token 的首页 id/status 投影 HTTP 200，新增 18 字段投影 HTTP 403/FORBIDDEN，尚不能区分 schema 与字段权限原因；Word 扩展目录为空。新首页严格读取会在该条件下失败，保持原线上版本 `20261107T074126Z-9701ffa`，未执行部署或真实 CMS 写入。
- 单独 CMS 授权前置计划见 `output/release/xyy-20261107-08/terra/cms-activation-prerequisite-plan.md`；需要明确批准准确目标上的字段/首次内容、扩展安装启用与服务重启等动作。Git 同步与发布材料就绪不代表功能已上线。

## 后续核查与 CI 返工

- 上述 CMS 变更已获用户明确授权（见追加授权段落）。只读管理员 API 确认 18 字段/4 分组全缺失，singleton id=1、status=published、key=main；现有 runtime token 已有首页 read 字段权限，无需修改任何权限。扩展目录为空，module_bar=null；实际 CMS 入口 `/admin/`、API 根路径，现有 CSP 支持 Blob Worker/预览。
- 用户问“18篇文章都要清除掉吗”时，Sol明确解释：18 是首页文案字段，现有文章一篇也不删；只清理本次新建的最多 1 篇测试草稿和 1 张测试图片，按准确 ID 操作。当时真实 CMS 写入和文章删除均未执行。
- CI42370656316 最终 failure，644 E2E passed、22 skipped、2 failed；`home-product.spec.ts` 桌面和手机均因标题 aria-label 丢失中文逗号失败，formal/LHCI 未执行。原 a2162c5 Web 包和调用者禁止执行并保留证据。
- 最小返工仅恢复 `HomeHero.astro` 中文非空标题之间的全角逗号，英文空格及单/双空行处理保持；不降低测试断言。Terra 定向检查通过，Luna 双项目 6/6 E2E、完整 verify/format 均通过（1343 单测，883 类型文件零错零警告）；后续须经 Nova Review 建立新准确提交及 CI。首页迁移定义、seed 和 Word 扩展内容均未改变，原源码来源与新 Web 提交须按文件哈希区分。verify/format 完整 stdout 未持久化，保存的是实际工具结果摘要；E2E 另有实际 HTML 报告和 last-run 证据。

### 正式 CMS 分组回读失败与限定恢复

0829 精确 CI 已整体成功（1343 单测、646 E2E/22 既有跳过、formal6、48 Lighthouse 报告；18 项 minScore 警告保留）。经 R6/流式传输独验与复审，上传、stage、Sol 审批绑定成功。原大脚本因本地 ARG_MAX 在 SSH 启动前失败，未产生远程动作；原失败证据保留。

首次 schema 阶段完成 18 字段、4 分组与 18 初始文案写入，但 GET 字段列表不含四个分组，阶段按 UNKNOWN/FAILED 保留且禁止重跑。只读单字段接口确认分组已存在、类型 alias、special 仅 group；Directus 12.5 列表读取仅认可 alias 等标记。18 初始值、首页 id/status/key 与 stats SHA 均保持。

本次返工仅修 `scripts/data/homepage-copy-fields.mjs` 的四分组标记及对应回归测试，并准备只 PATCH 这四个本次新增分组 `meta.special` 的恢复工具；不重复 POST 字段、写文案、改权限或触及文章。该操作完成用户原先明确授权的四分组创建，未扩大目标或内容范围。恢复工具独验/复审后方可执行，随后继续原 R6 module 阶段。已保存原有 27 篇文章的 ID 基线；目前一篇未改未删，尚未创建测试草稿或图片。

0829 Web 包暂停使用；包含修正分组定义的新提交需先完成 verify、Git 推送/同步、新准确 CI 和制品独验，再部署。

## 正式实施与部署结果

- 应用 `66b739a8124740eb141fb971c6ca0c5966de55c0` 已普通推送 main，fresh fetch 确认 0/0 且当时工作区干净。四分组 `alias,no-data,group` 定义修复已包含在此提交；此前 a216/0829 包未发布。
- 准确 CI42381115561/job128428739911 整体 success：1343 单测、646 E2E/22 既有跳过、formal6、构建与容量通过。Luna 独立核对两个 ZIP 的 CRC/大小/SHA、48 份 Lighthouse 报告，保留 18 项 minScore 警告。此前失败不被新结果覆盖。
- CMS 首次 schema 部分成功后的四分组恢复只修改新分组的 special；18 初始文案不重复写入。Word 扩展安装、启用、模块栏追加与 CMS 重启成功；已有内容、权限和首页 id/status/key/stats 保持。原 schema 回读失败与传输 ARG_MAX 失败保留。
- R4/R6 真实尝试均在内容写入前因初始化提示停止；R7 经精确 Cookie 提示关闭后，一次创建草稿 32 与图片 22ade35e-0ef7-4799-8101-4beb17c92069，两个请求均先记 UNKNOWN、合法 ID 回来后持久 CONFIRMED，无不确定写入或重试。草稿未发布，正文/图片/标题回读正确。只读补查确认编辑页就绪、标题可编辑；正文存在 Directus 格式兼容的只读提示，未转换或保存正文，不宣称 WYSIWYG 正文编辑通过。
- 准确 ID 清理经 Luna 22 项绑定核对和 Nova 批准后执行一次：先删除新闻 32，再删除上述唯一图片；两次过滤回读均 HTTP200 空数组。原有 27 篇文章的 ID 清单完全一致；测试会话均退出。没有批量删除、权限变更、项目负责人/许可证设置或直接数据库操作。
- Web 生产包 390343445 bytes，SHA `4d7d0fc1930b49cd1eb001627723b144cc75ba724ed21fcea63a9c07b898b47e`。upload/stage/check/apply 均 exit0，应用已切换至 `20261107T142037Z-66b739a`；1158 文件后验和 23 项保护检查通过，CMS 615 静态文件、环境与非 Web 服务保持，旧 9701ffa 保留。Luna 最终线上验收 PASS：6 路线、4 首页桌面/移动上下文、18 文案/顺序/无横溢与版本/健康通过；无意外外域、非读、WS、页面错误或 Cookie，16 次既有统计脚本仅本地 stub。Nova APPROVED_PRODUCTION_ACCEPTANCE，Sol 验收 DEPLOYED_ACCEPTED_WITH_RECORDED_LIMITATIONS。
- 验收工具早期存在不完整断言、截图过早和 Playwright API transport 未继承浏览器解析规则等问题，均保留具体失败。Word 受保护写入最终使用固定 IP/TLS/SNI 的 Node HTTPS；公开页面最终使用浏览器固定解析，两个已知统计脚本只在本地替换为空脚本。一次隔离 fixture 的错误映射实际访问了生产只读页面，已明确记为失败，未发生凭据使用、内容写入或部署。

证据位于 `output/release/xyy-20261107-08/`：精确 CI/制品/部署在 `sol/r3/`，CMS 在 `sol/cms-execution/`，真实 Word 在 `sol/real-cms-qa-r7/`，加载完成的编辑页在 `sol/editor-ready/`，清理及原文章核对在 `sol/cleanup-r7/`。扩展构建链 3 项 low、非管理员权限未验证及正文编辑器格式限制保留；无新授权或扩大范围。

最终截图限制：标为 `*-cta` 的视口截图实际拍到页脚，不作为专用 CTA 视口证明；CTA 证据来自全页截图及文案 DOM 断言。首次线上 runner 在目录保护检查时退出，未发生产请求，纠正后一次实际验收通过。应用与随后普通文档提交分开记录，无须为文档重新部署。
